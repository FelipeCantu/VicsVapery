'use client';
import { useEffect, useMemo, useState } from 'react';
import type { CategoryId, Product } from '@/lib/products';

type Cat = 'all' | CategoryId;

export function ShopGrid({ products, cards, categories }: {
  products: Pick<Product, 'slug' | 'category' | 'inStock'>[];
  /** Server-rendered cards, keyed by slug (keeps images and markup on the server). */
  cards: Record<string, React.ReactNode>;
  categories: { id: CategoryId; label: string }[];
}) {
  const [cat, setCat] = useState<Cat>('all');
  const [inStock, setInStock] = useState(false);

  // Read ?c= and ?stock= after hydration (keeps the page static and cacheable).
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const c = q.get('c');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c && categories.some((x) => x.id === c)) setCat(c as CategoryId);
    if (q.get('stock') === '1') setInStock(true);
  }, [categories]);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (cat === 'all') q.delete('c'); else q.set('c', cat);
    if (inStock) q.set('stock', '1'); else q.delete('stock');
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}`);
  }, [cat, inStock]);

  const visible = useMemo(
    () => products.filter((p) => (cat === 'all' || p.category === cat) && (!inStock || p.inStock)),
    [products, cat, inStock],
  );
  const count = (id: Cat) => products.filter((p) => (id === 'all' || p.category === id) && (!inStock || p.inStock)).length;

  return (
    <>
      <div className="filters" role="group" aria-label="Filter products">
        <div className="seg" role="group" aria-label="Category">
          {([{ id: 'all', label: 'All' }, ...categories] as { id: Cat; label: string }[]).map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              className="seg__btn"
              onClick={() => setCat(c.id)}
            >
              {c.label} <span className="seg__n">{count(c.id)}</span>
            </button>
          ))}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
          <span className="toggle__track" aria-hidden="true"><span className="toggle__dot" /></span>
          In stock only
        </label>
        <p className="filters__count" aria-live="polite">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
      </div>
      <h2 className="sr-only">Products</h2>
      {visible.length > 0 ? (
        <ul className="grid" role="list">
          {visible.map((p) => <li key={p.slug}>{cards[p.slug]}</li>)}
        </ul>
      ) : (
        <p className="empty">Nothing in this category right now. Try another category or show out of stock items.</p>
      )}
    </>
  );
}
