import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckoutView } from '@/components/cart/CheckoutView';
import type { Catalog } from '@/components/cart/CartView';
import { Fact } from '@/components/Fact';
import { getProducts } from '@/lib/products';
import { isOrderingEnabled } from '@/lib/ordering';
import { shipping } from '@/data/shipping';
import { store } from '@/data/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout', description: "Checkout at Vic's Vapery: age verification, then secure payment.", robots: { index: false } };

export default async function CheckoutPage() {
  const products = await getProducts();
  const catalog: Catalog = Object.fromEntries(products.map((p) => [p.slug, { price: p.price, inStock: p.inStock, flavors: p.flavors, title: p.title }]));
  const enabled = isOrderingEnabled();

  const closed = (
    <section className="soon" aria-labelledby="soon-title">
      <p className="soon__tag">Checkout is closed for now</p>
      <h2 id="soon-title" className="soon__title">Online ordering opens soon</h2>
      <p>
        We are finishing the age verification and payment setup that every online vape order needs. Until it is live, no order can be placed or paid for here. Your bag is saved on this device.
      </p>
      <p>To order today, contact the shop directly:</p>
      <dl className="facts facts--soon">
        <div><dt>Phone</dt><dd><Fact fact={store.phone} /></dd></div>
        <div><dt>Email</dt><dd><Fact fact={store.email} /></dd></div>
        <div><dt>Hours</dt><dd><Fact fact={store.hours} /></dd></div>
        <div><dt>Address</dt><dd><Fact fact={store.address.street} /></dd></div>
      </dl>
      <div className="soon__ctas">
        <Link href="/contact" className="btn btn--solid"><span className="btn__label">Contact the shop</span></Link>
        <Link href="/shop" className="btn btn--ghost"><span className="btn__label">Keep browsing</span></Link>
      </div>
    </section>
  );

  return (
    <div className="page page--checkout">
      <header className="page__head page__head--tight">
        <h1 className="h1">Checkout</h1>
        <p className="page__lede">Age verification first, then payment on a secure hosted page. Adult signature on delivery.</p>
      </header>
      <CheckoutView catalog={catalog} enabled={enabled} rate={shipping.rates[0]} restrictedStates={[...shipping.restrictedStates]} closed={enabled ? null : closed} />
    </div>
  );
}
