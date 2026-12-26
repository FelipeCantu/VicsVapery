// Authorize.net "Accept Hosted" adapter (hosted payment page, card data never touches this server).
// Authorize.net works with many high-risk merchant banks that accept vapor merchants; the owner
// gets the gateway through that bank. Any other gateway with a hosted page can implement
// PaymentProvider the same way (NMI Collect Checkout, PaymentCloud, Durango, Easy Pay Direct...).
//
// Env vars (see .env.example):
//   AUTHORIZE_NET_API_LOGIN_ID      API Login ID         (Account > Settings > API Credentials & Keys)
//   AUTHORIZE_NET_TRANSACTION_KEY   Transaction Key      (same page; server-only secret)
//   AUTHORIZE_NET_ENV               "sandbox" (default) or "production"
//
// Flow: getHostedPaymentPageRequest returns a token; the browser POSTs it to the hosted page.
// Transactions are created as authOnly: the owner captures after packing the order, so a failed
// delivery age check can be voided instead of refunded.
//
// TODO(developer) before going live:
//   1. Add a Silent Post / webhook receiver (net.authorize.payment.authorization.created) that
//      records the paid order. Never treat the customer's return to /checkout/return as proof of payment.
//   2. Persist orders (orderId, lines, customer, age-verification reference) in a database.
//   3. Run end-to-end tests in the Authorize.net sandbox before switching AUTHORIZE_NET_ENV.
import type { PaymentProvider, PaymentRequest, PaymentSession } from './types';

const ENDPOINTS = {
  sandbox: { api: 'https://apitest.authorize.net/xml/v1/request.api', page: 'https://test.authorize.net/payment/payment' },
  production: { api: 'https://api.authorize.net/xml/v1/request.api', page: 'https://accept.authorize.net/payment/payment' },
} as const;

const env = () => ({
  login: process.env.AUTHORIZE_NET_API_LOGIN_ID || '',
  key: process.env.AUTHORIZE_NET_TRANSACTION_KEY || '',
  mode: process.env.AUTHORIZE_NET_ENV === 'production' ? 'production' : 'sandbox',
} as const);

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const amt = (n: number) => n.toFixed(2);

export const authorizeNet: PaymentProvider = {
  id: 'authorize-net',

  isConfigured() {
    const e = env();
    return Boolean(e.login && e.key);
  },

  async createPayment(req: PaymentRequest): Promise<PaymentSession> {
    const e = env();
    if (!e.login || !e.key) throw new Error('Authorize.net is not configured');
    const c = req.customer;
    const address = { firstName: cut(c.firstName, 50), lastName: cut(c.lastName, 50), address: cut([c.address1, c.address2].filter(Boolean).join(', '), 60), city: cut(c.city, 40), state: c.state, zip: c.zip, country: 'US' };
    const body = {
      getHostedPaymentPageRequest: {
        merchantAuthentication: { name: e.login, transactionKey: e.key },
        refId: req.orderId.slice(0, 20),
        transactionRequest: {
          transactionType: 'authOnlyTransaction',
          amount: amt(req.total),
          order: { invoiceNumber: req.orderId.slice(0, 20), description: "Halfmoon Vapor order" },
          lineItems: {
            lineItem: req.lines.slice(0, 30).map((l, i) => ({
              itemId: String(i + 1),
              name: cut(l.title, 31),
              description: cut(l.flavor || l.title, 255),
              quantity: String(l.qty),
              unitPrice: amt(l.unitPrice),
            })),
          },
          shipping: { amount: amt(req.shipping), name: 'Adult signature delivery' },
          customer: { email: c.email },
          billTo: { ...address, phoneNumber: c.phone },
          shipTo: address,
        },
        hostedPaymentSettings: {
          setting: [
            { settingName: 'hostedPaymentReturnOptions', settingValue: JSON.stringify({ showReceipt: false, url: req.returnUrl, urlText: 'Return to the shop', cancelUrl: req.cancelUrl, cancelUrlText: 'Cancel' }) },
            { settingName: 'hostedPaymentButtonOptions', settingValue: JSON.stringify({ text: 'Pay' }) },
            { settingName: 'hostedPaymentBillingAddressOptions', settingValue: JSON.stringify({ show: true, required: true }) },
            { settingName: 'hostedPaymentCustomerOptions', settingValue: JSON.stringify({ showEmail: true, requiredEmail: true }) },
          ],
        },
      },
    };

    const res = await fetch(ENDPOINTS[e.mode].api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    // Authorize.net prefixes its JSON with a byte-order mark.
    const json = JSON.parse((await res.text()).replace(/^\uFEFF/, '')) as {
      token?: string;
      messages?: { resultCode?: string; message?: { code: string; text: string }[] };
    };
    if (json.messages?.resultCode !== 'Ok' || !json.token) {
      const m = json.messages?.message?.[0];
      throw new Error(`Authorize.net refused the payment session${m ? `: ${m.code} ${m.text}` : ''}`);
    }
    return { provider: 'authorize-net', method: 'POST', url: ENDPOINTS[e.mode].page, fields: { token: json.token } };
  },
};
