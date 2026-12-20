import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isOrderingEnabled } from '@/lib/ordering';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Payment submitted', robots: { index: false } };

// Where the hosted payment page sends the customer back. This page does NOT confirm the order:
// only the payment provider's webhook does (see lib/payments/authorize-net.ts). So it says exactly that.
export default async function CheckoutReturn({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  if (!isOrderingEnabled()) notFound();
  const { order } = await searchParams;
  return (
    <div className="page page--prose">
      <header className="page__head">
        <h1 className="h1">Thanks. We’re confirming your payment.</h1>
        <p className="page__lede">
          {order ? <>Your reference is <b>{order.slice(0, 40)}</b>. </> : null}
          You’ll get an email once the payment clears and the order is packed. If no email arrives within a day, contact the shop with your reference.
        </p>
      </header>
      <Link href="/shop" className="btn btn--ghost"><span className="btn__label">Back to the shop</span></Link>
    </div>
  );
}
