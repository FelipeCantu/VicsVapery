// Server-side order validation. Every price comes from Sanity at request time; anything the
// browser sends about money is only compared, never trusted.
import { shipping } from '@/data/shipping';
import type { Customer, OrderLine } from './payments/types';
import type { Product } from './products';

export type CheckoutLineInput = { slug: string; flavor: string | null; qty: number; unitPrice?: number };
export type CheckoutInput = { lines: CheckoutLineInput[]; customer: Customer; shippingRate: string };

export class CheckoutError extends Error {
  constructor(public code: string, message: string, public status = 400, public detail?: unknown) {
    super(message);
  }
}

const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Shape-check untrusted JSON. Throws CheckoutError(400). */
export function parseCheckoutInput(body: unknown): CheckoutInput {
  const b = (body || {}) as Record<string, unknown>;
  if (!Array.isArray(b.lines) || b.lines.length === 0) throw new CheckoutError('empty_cart', 'Your bag is empty.');
  if (b.lines.length > shipping.maxLines) throw new CheckoutError('too_many_lines', 'Too many items in one order.');
  const lines = b.lines.map((raw) => {
    const l = (raw || {}) as Record<string, unknown>;
    const qty = Number(l.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > shipping.maxQtyPerLine) throw new CheckoutError('bad_quantity', `Quantities must be between 1 and ${shipping.maxQtyPerLine}.`);
    const slug = str(l.slug, 96);
    if (!/^[a-z0-9-]+$/.test(slug)) throw new CheckoutError('bad_item', 'An item in your bag is not valid.');
    const unitPrice = l.unitPrice === undefined ? undefined : Number(l.unitPrice);
    return { slug, flavor: l.flavor == null ? null : str(l.flavor, 160), qty, unitPrice };
  });
  const c = (b.customer || {}) as Record<string, unknown>;
  const customer: Customer = {
    firstName: str(c.firstName, 50),
    lastName: str(c.lastName, 50),
    email: str(c.email, 254),
    phone: str(c.phone, 25),
    dob: str(c.dob, 10),
    address1: str(c.address1, 100),
    address2: str(c.address2, 100) || undefined,
    city: str(c.city, 60),
    state: str(c.state, 2).toUpperCase(),
    zip: str(c.zip, 10),
  };
  const missing = (['firstName', 'lastName', 'email', 'phone', 'dob', 'address1', 'city', 'state', 'zip'] as const).filter((k) => !customer[k]);
  if (missing.length) throw new CheckoutError('missing_fields', 'Some shipping details are missing.', 400, { missing });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) throw new CheckoutError('bad_email', 'Check the email address.');
  if (!/^\d{5}(-\d{4})?$/.test(customer.zip)) throw new CheckoutError('bad_zip', 'Check the ZIP code.');
  return { lines, customer, shippingRate: str(b.shippingRate, 40) || shipping.rates[0].id };
}

/**
 * Reprice the order from live Sanity products. Rejects unknown, out-of-stock or unpriced items,
 * flavors that do not exist, and any client price that differs from the server price.
 */
export function priceOrder(input: CheckoutInput, products: Product[]) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const lines: OrderLine[] = input.lines.map((l) => {
    const p = bySlug.get(l.slug);
    if (!p) throw new CheckoutError('unknown_item', 'An item in your bag is no longer sold.', 409, { slug: l.slug });
    if (!p.inStock) throw new CheckoutError('out_of_stock', `${p.title} is out of stock.`, 409, { slug: l.slug });
    if (p.price == null) throw new CheckoutError('no_price', `${p.title} has no price yet.`, 409, { slug: l.slug });
    if (p.flavors.length > 0 && (!l.flavor || !p.flavors.includes(l.flavor))) throw new CheckoutError('bad_flavor', `Choose a flavor for ${p.title}.`, 409, { slug: l.slug });
    if (l.unitPrice !== undefined && Math.round(l.unitPrice * 100) !== Math.round(p.price * 100)) {
      throw new CheckoutError('price_mismatch', `The price of ${p.title} has changed. Review your bag.`, 409, { slug: l.slug, price: p.price });
    }
    return { slug: p.slug, title: p.title, flavor: p.flavors.length ? l.flavor : null, qty: l.qty, unitPrice: p.price };
  });
  const rate = shipping.rates.find((r) => r.id === input.shippingRate);
  if (!rate) throw new CheckoutError('bad_shipping', 'Choose a shipping option.');
  const cents = (n: number) => Math.round(n * 100);
  const subtotalC = lines.reduce((s, l) => s + cents(l.unitPrice) * l.qty, 0);
  const shippingC = cents(rate.price);
  return { lines, subtotal: subtotalC / 100, shipping: shippingC / 100, total: (subtotalC + shippingC) / 100 };
}
