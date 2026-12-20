'use client';
import Link from 'next/link';
import { useId, useState } from 'react';
import { MAX_QTY, useCart } from '../cart/CartProvider';
import { parseFlavor } from '@/lib/products';

type Props = {
  slug: string;
  title: string;
  price: number | null;
  inStock: boolean;
  flavors: string[];
  image: string | null;
  category: string;
};

export function ProductBuy({ slug, title, price, inStock, flavors, image, category }: Props) {
  const { add } = useCart();
  const id = useId();
  const [flavor, setFlavor] = useState<string | null>(flavors.length === 1 ? flavors[0] : null);
  const [qty, setQty] = useState(1);
  const [query, setQuery] = useState('');
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const canBuy = inStock && price != null;
  const shown = query ? flavors.filter((f) => f.toLowerCase().includes(query.toLowerCase())) : flavors;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canBuy || price == null) return;
    if (flavors.length > 0 && !flavor) {
      setError('Choose a flavor first.');
      document.getElementById(`${id}-flavors`)?.querySelector<HTMLInputElement>('input')?.focus();
      return;
    }
    setError('');
    add({ slug, title, flavor: flavors.length ? flavor : null, qty, unitPrice: price, image, category });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  };

  return (
    <form className="buy" onSubmit={submit} noValidate>
      {flavors.length > 1 && (
        <fieldset className="flavors" aria-describedby={error ? `${id}-err` : undefined}>
          <legend className="flavors__legend">
            Flavor <span className="flavors__n">{flavors.length} options</span>
            {flavor && <span className="flavors__pick">{parseFlavor(flavor).name}</span>}
          </legend>
          {flavors.length > 10 && (
            <label className="flavors__search">
              <span className="sr-only">Search flavors</span>
              <input type="search" placeholder="Search flavors" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          )}
          <div className="flavors__list" id={`${id}-flavors`} data-lenis-prevent>
            {shown.map((f) => {
              const p = parseFlavor(f);
              return (
                <label key={f} className="chip">
                  <input type="radio" name={`${id}-flavor`} value={f} checked={flavor === f} onChange={() => { setFlavor(f); setError(''); }} />
                  <span className="chip__label">{p.name}</span>
                </label>
              );
            })}
            {shown.length === 0 && <p className="flavors__none">No flavor matches “{query}”.</p>}
          </div>
        </fieldset>
      )}
      {flavors.length === 1 && <p className="flavors__single">Flavor: <b>{parseFlavor(flavors[0]).name}</b></p>}

      <div className="buy__row">
        <div className="qty" role="group" aria-label="Quantity">
          <button type="button" className="qty__btn" aria-label="One less" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <output className="qty__val" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</output>
          <button type="button" className="qty__btn" aria-label="One more" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>+</button>
        </div>
        <button type="submit" className={`btn btn--solid buy__add${added ? ' is-added' : ''}`} disabled={!canBuy}>
          <span className="btn__label">{!inStock ? 'Out of stock' : price == null ? 'Price coming soon' : added ? 'Added to bag' : 'Add to bag'}</span>
        </button>
      </div>
      <p className="buy__status" role="status" aria-live="polite">
        {error ? <span id={`${id}-err`} className="buy__err">{error}</span> : added ? <>In your bag. <Link className="link" href="/cart">View bag</Link></> : null}
      </p>
    </form>
  );
}
