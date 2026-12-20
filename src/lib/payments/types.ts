// Payment provider contract. Vape sales need a high-risk merchant account (mainstream card processors and
// PayPal prohibit them). Any processor that offers a hosted payment page fits this interface:
// the customer's card never touches this server.

export type OrderLine = {
  slug: string;
  title: string;
  flavor: string | null;
  qty: number;
  /** Server-side unit price from Sanity, never the client's. */
  unitPrice: number;
};

export type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string; // YYYY-MM-DD
  address1: string;
  address2?: string;
  city: string;
  state: string; // two-letter code
  zip: string;
};

export type PaymentRequest = {
  orderId: string;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  customer: Customer;
  /** Where the hosted page sends the customer back. */
  returnUrl: string;
  cancelUrl: string;
};

/** The browser posts `fields` to `url` (a hosted payment page), or simply navigates there. */
export type PaymentSession = {
  provider: string;
  method: 'POST' | 'GET';
  url: string;
  fields: Record<string, string>;
};

export interface PaymentProvider {
  readonly id: string;
  /** True when every env var the adapter needs is present. */
  isConfigured(): boolean;
  /** Create a hosted payment session for a verified, repriced order. Throws on failure. */
  createPayment(req: PaymentRequest): Promise<PaymentSession>;
}
