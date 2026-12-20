'use client';
// Cart in localStorage: one line per product + flavor. Prices stored here are for display only;
// the checkout server reprices everything from Sanity.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type CartLine = {
  slug: string;
  title: string;
  flavor: string | null;
  qty: number;
  unitPrice: number;
  image: string | null;
  category: string;
};

const KEY = 'vv-cart-v1';
export const MAX_QTY = 10;

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (line: CartLine) => void;
  setQty: (slug: string, flavor: string | null, qty: number) => void;
  remove: (slug: string, flavor: string | null) => void;
  clear: () => void;
  lastAdded: number;
};

const CartContext = createContext<Cart | null>(null);
const same = (a: { slug: string; flavor: string | null }, slug: string, flavor: string | null) => a.slug === slug && a.flavor === flavor;

function read(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(v)) return [];
    return v
      .filter((l) => l && typeof l.slug === 'string' && Number.isFinite(l.qty))
      .map((l) => ({ ...l, qty: Math.max(1, Math.min(MAX_QTY, Math.round(l.qty))) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [lastAdded, setLastAdded] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Reading storage after hydration keeps server and client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(read());
    setLoaded(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setLines(read()); };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const add = useCallback((line: CartLine) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => same(l, line.slug, line.flavor));
      if (i < 0) return [...prev, { ...line, qty: Math.min(MAX_QTY, line.qty) }];
      const next = [...prev];
      next[i] = { ...next[i], ...line, qty: Math.min(MAX_QTY, next[i].qty + line.qty) };
      return next;
    });
    setLastAdded(Date.now());
  }, []);
  const setQty = useCallback((slug: string, flavor: string | null, qty: number) => {
    setLines((prev) => prev.map((l) => (same(l, slug, flavor) ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)));
  }, []);
  const remove = useCallback((slug: string, flavor: string | null) => {
    setLines((prev) => prev.filter((l) => !same(l, slug, flavor)));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Cart>(() => ({
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + Math.round(l.unitPrice * 100) * l.qty, 0) / 100,
    ready: loaded,
    add, setQty, remove, clear, lastAdded,
  }), [lines, loaded, add, setQty, remove, clear, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}
