import type { Metadata } from 'next';
import { ProductCard } from '@/components/shop/ProductCard';
import { ShopGrid } from '@/components/shop/ShopGrid';
import { CATEGORY_LIST, getProducts } from '@/lib/products';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Shop disposables and e-liquids',
  description: "Every product at Vic's Vapery: Elf Bar, Lost Mary, HQD and SnowWolf disposables in multi-packs, Juice Head e-liquids, and more. Adults 21+ only.",
};

export default async function Shop() {
  const products = await getProducts();
  const cards = Object.fromEntries(products.map((p, i) => [p.slug, <ProductCard key={p.slug} p={p} priority={i < 4} />]));
  return (
    <div className="page page--shop">
      <header className="page__head">
        <h1 className="h1">The shop</h1>
        <p className="page__lede">
          {products.length} products across three shelves. Prices are per box or bottle; pack sizes are on each card.
        </p>
      </header>
      {products.length > 0 ? (
        <ShopGrid
          products={products.map(({ slug, category, inStock }) => ({ slug, category, inStock }))}
          cards={cards}
          categories={CATEGORY_LIST.map((c) => ({ id: c.id, label: c.label }))}
        />
      ) : (
        <p className="empty">The shelves are being restocked. Check back shortly.</p>
      )}
    </div>
  );
}
