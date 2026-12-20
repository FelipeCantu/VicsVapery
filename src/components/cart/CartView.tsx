'use client';
import Link from 'next/link';
import { MAX_QTY, useCart, type CartLine } from './CartProvider';
import { money, parseFlavor } from '@/lib/products';
import { SanityImage } from '../SanityImage';

export type CatalogEntry = { price: number | null; inStock: boolean; flavors: string[]; title: string };
export type Catalog = Record<string, CatalogEntry>;

/** Check a stored line against the current catalog (prices in localStorage are only a memory). */
export function lineStatus(l: CartLine, catalog: Catalog) {
  const c = catalog[l.slug];
  if (!c) return { ok: false, price: l.unitPrice, note: 'No longer sold' };
  if (!c.inStock) return { ok: false, price: c.price ?? l.unitPrice, note: 'Out of stock' };
  if (c.price == null) return { ok: false, price: l.unitPrice, note: 'No price yet' };
  if (c.flavors.length && (!l.flavor || !c.flavors.includes(l.flavor))) return { ok: false, price: c.price, note: 'Flavor no longer available' };
  return { ok: true, price: c.price, note: c.price !== l.unitPrice ? `Price updated from ${money(l.unitPrice)}` : '' };
}

export function useRepriced(catalog: Catalog) {
  const cart = useCart();
  const lines = cart.lines.map((l) => ({ line: l, ...lineStatus(l, catalog) }));
  const subtotal = lines.filter((l) => l.ok).reduce((s, l) => s + Math.round(l.price * 100) * l.line.qty, 0) / 100;
  return { ...cart, priced: lines, subtotal, blocked: lines.some((l) => !l.ok) };
}

export function CartView({ catalog }: { catalog: Catalog }) {
  const { priced, subtotal, ready, setQty, remove, blocked, count } = useRepriced(catalog);

  if (!ready) return <p className="empty" aria-busy="true">Opening your bag…</p>;
  if (priced.length === 0) {
    return (
      <div className="empty empty--bag">
        <p>Your bag is empty. Everything in stock is waiting in the shop.</p>
        <Link href="/shop" className="btn btn--solid"><span className="btn__label">Browse the shop</span></Link>
      </div>
    );
  }

  return (
    <div className="bagview">
      <ul className="lines" role="list">
        {priced.map(({ line: l, ok, price, note }) => {
          const f = l.flavor ? parseFlavor(l.flavor) : null;
          return (
            <li key={`${l.slug}|${l.flavor}`} className={`line${ok ? '' : ' is-blocked'}`}>
              <div className="line__img">
                {l.image ? <SanityImage src={l.image} alt="" width={160} height={160} sizes="80px" /> : null}
              </div>
              <div className="line__info">
                <h2 className="line__title"><Link className="link" href={`/shop/${l.slug}`}>{l.title}</Link></h2>
                {f && <p className="line__flavor">{f.name}{f.pack ? ` / ${f.pack} pack` : ''}{f.strength ? ` / ${f.strength}` : ''}</p>}
                {note && <p className={`line__note${ok ? '' : ' is-error'}`}>{note}</p>}
              </div>
              <div className="qty qty--sm" role="group" aria-label={`Quantity of ${l.title}`}>
                <button type="button" className="qty__btn" aria-label="One less" disabled={l.qty <= 1} onClick={() => setQty(l.slug, l.flavor, l.qty - 1)}>−</button>
                <output className="qty__val" aria-live="polite">{l.qty}</output>
                <button type="button" className="qty__btn" aria-label="One more" disabled={l.qty >= MAX_QTY} onClick={() => setQty(l.slug, l.flavor, l.qty + 1)}>+</button>
              </div>
              <p className="line__price">{money(price * l.qty)}</p>
              <button type="button" className="line__remove link" onClick={() => remove(l.slug, l.flavor)} aria-label={`Remove ${l.title} from bag`}>Remove</button>
            </li>
          );
        })}
      </ul>
      <aside className="summary" aria-label="Bag summary">
        <dl>
          <div><dt>Items</dt><dd>{count}</dd></div>
          <div className="summary__total"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        </dl>
        <p className="summary__note">Shipping and tax are added at checkout. Prices are confirmed against the shop at checkout.</p>
        {blocked && <p className="summary__err" role="alert">Remove the items marked above to continue.</p>}
        {blocked ? (
          <span className="btn btn--solid is-disabled" aria-disabled="true"><span className="btn__label">Go to checkout</span></span>
        ) : (
          <Link href="/checkout" className="btn btn--solid"><span className="btn__label">Go to checkout</span></Link>
        )}
      </aside>
    </div>
  );
}
