import type { Metadata } from 'next';
import { CartView, type Catalog } from '@/components/cart/CartView';
import { getProducts } from '@/lib/products';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Your bag', description: "Review the products in your bag at Halfmoon Vapor before checkout.", robots: { index: false } };

export default async function CartPage() {
  const products = await getProducts();
  const catalog: Catalog = Object.fromEntries(products.map((p) => [p.slug, { price: p.price, inStock: p.inStock, flavors: p.flavors, title: p.title }]));
  return (
    <div className="page page--bag">
      <header className="page__head page__head--tight">
        <h1 className="h1">Your bag</h1>
      </header>
      <CartView catalog={catalog} />
    </div>
  );
}
