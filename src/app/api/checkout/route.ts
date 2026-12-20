// POST /api/checkout
// 1. refuse everything while ordering is off (no unpaid or unverified order can exist)
// 2. shape-check the request, refuse restricted states
// 3. reprice every line from live Sanity data (stock, flavor, price; tampered prices are refused)
// 4. verify the buyer is 21+ through the AgeVerifier (fails closed)
// 5. create a hosted payment session through the PaymentProvider
// The response only ever contains a hosted-page session or an error. Orders are confirmed by the
// payment provider's webhook (TODO in lib/payments/authorize-net.ts), never by this response.
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { shipping } from '@/data/shipping';
import { isAdult } from '@/lib/age/types';
import { CheckoutError, parseCheckoutInput, priceOrder } from '@/lib/checkout';
import { ageVerifier, isOrderingEnabled, paymentProvider } from '@/lib/ordering';
import { getProductsLive } from '@/lib/products';
import { SITE_URL } from '@/data/site';

export const dynamic = 'force-dynamic';

const fail = (code: string, message: string, status: number, detail?: unknown) =>
  NextResponse.json({ ok: false, code, message, detail }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  if (!isOrderingEnabled()) {
    return fail('ordering_disabled', 'Online ordering opens soon. No order was placed.', 503);
  }
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return fail('bad_request', 'Send JSON.', 415);
  }

  try {
    const input = parseCheckoutInput(await request.json().catch(() => null));
    const { customer } = input;
    if ((shipping.restrictedStates as readonly string[]).includes(customer.state)) {
      throw new CheckoutError('restricted_state', 'We cannot ship vapor products to that state.', 422);
    }
    if (!isAdult(customer.dob, shipping.minimumAge)) {
      throw new CheckoutError('underage', 'Orders are only for adults 21 and over.', 403);
    }

    let products;
    try {
      products = await getProductsLive([...new Set(input.lines.map((l) => l.slug))]);
    } catch {
      return fail('catalog_unavailable', 'We could not confirm prices right now. Try again shortly.', 503);
    }
    const priced = priceOrder(input, products);
    const orderId = `VV-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;

    let age;
    try {
      age = await ageVerifier.verify({ orderId, ...customer });
    } catch (e) {
      console.error('Age verification error', e);
      return fail('age_check_unavailable', 'Age verification is unavailable right now. No order was placed.', 502);
    }
    if (age.status === 'needs_review') {
      return NextResponse.json({ ok: false, code: 'age_review', message: 'Finish verifying your age to continue.', next: { method: 'GET', url: age.url, fields: {} } }, { status: 202 });
    }
    if (age.status !== 'verified') {
      return fail('age_rejected', 'We could not verify that you are 21 or older. No order was placed.', 403);
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
    try {
      const session = await paymentProvider.createPayment({
        orderId,
        ...priced,
        customer,
        returnUrl: `${origin}/checkout/return?order=${encodeURIComponent(orderId)}`,
        cancelUrl: `${origin}/checkout`,
      });
      // TODO(developer): persist { orderId, priced, customer, age.reference } before returning.
      return NextResponse.json({ ok: true, orderId, total: priced.total, next: session }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (e) {
      console.error('Payment session error', e);
      return fail('payment_unavailable', 'Payment is unavailable right now. You were not charged.', 502);
    }
  } catch (e) {
    if (e instanceof CheckoutError) return fail(e.code, e.message, e.status, e.detail);
    console.error('Checkout error', e);
    return fail('server_error', 'Something went wrong. No order was placed.', 500);
  }
}

export function GET() {
  return fail('method_not_allowed', 'Use POST.', 405);
}
