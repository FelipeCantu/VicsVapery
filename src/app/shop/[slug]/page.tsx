import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText } from '@portabletext/react';
import { NicotineWarning } from '@/components/NicotineWarning';
import { ProductCard } from '@/components/shop/ProductCard';
import { ProductBuy } from '@/components/shop/ProductBuy';
import { ProductGallery } from '@/components/shop/ProductGallery';
import { getProduct, getProducts, money, productSpecs } from '@/lib/products';
import { shipping } from '@/data/shipping';
import { site } from '@/data/site';

export const revalidate = 300;

const ogImage = (src: string) => {
  const u = new URL(src);
  u.searchParams.set('w', '1200');
  u.searchParams.set('h', '630');
  u.searchParams.set('fit', 'fill');
  u.searchParams.set('bg', 'dfe4e2');
  u.searchParams.set('fm', 'jpg');
  u.searchParams.delete('auto');
  return u.toString();
};

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: 'Product not found' };
  const price = p.price != null ? ` ${money(p.price)}.` : '';
  return {
    title: p.title,
    description: `${p.title} at Vic's Vapery.${price} ${p.flavors.length > 1 ? `${p.flavors.length} flavors. ` : ''}Adults 21+ only; ID verified at checkout.`.slice(0, 160),
    openGraph: p.image ? { images: [{ url: ogImage(p.image.src), width: 1200, height: 630 }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await getProducts();
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const spec = productSpecs(p);
  const related = all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  const specs = [
    spec.puffs ? ['Puffs', `About ${spec.puffs.toLocaleString('en-US')} per device`] : null,
    spec.pack ? ['Pack', `${spec.pack} devices per box`] : null,
    spec.strength ? ['Nicotine', `${spec.strength} (${(parseInt(spec.strength, 10) / 10).toFixed(1)}%)`] : null,
    spec.volume ? ['E-liquid', `${spec.volume} per device`] : null,
  ].filter(Boolean) as [string, string][];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    image: p.image?.src,
    category: p.categoryLabel,
    offers: p.price != null ? {
      '@type': 'Offer',
      price: p.price.toFixed(2),
      priceCurrency: 'USD',
      availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${site.url}/shop/${p.slug}`,
    } : undefined,
  };

  return (
    <div className="page page--product">
      <div className="pdp">
        <ProductGallery title={p.title} image={p.image} />
        <div className="pdp__info">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link className="link" href="/shop">Shop</Link></li>
              <li><Link className="link" href={`/shop?c=${p.category}`}>{p.categoryLabel}</Link></li>
            </ol>
          </nav>
          <h1 className="pdp__title">{p.title}</h1>
          <p className="pdp__price">
            {p.price != null ? money(p.price) : 'Price coming soon'}
            <span className={`pdp__stock${p.inStock ? '' : ' is-out'}`}>{p.inStock ? 'In stock' : 'Out of stock'}</span>
          </p>
          <NicotineWarning />
          <ProductBuy
            slug={p.slug}
            title={p.title}
            price={p.price}
            inStock={p.inStock}
            flavors={p.flavors}
            image={p.image?.src || null}
            category={p.categoryLabel}
          />
          <p className="pdp__ship">ID verified at checkout. Ships by adult signature delivery to adults {shipping.minimumAge}+.</p>
        </div>
      </div>

      <section className="pdp__more" aria-labelledby="details-title">
        <h2 id="details-title" className="h3">Details</h2>
        <div className="pdp__details">
          {specs.length > 0 && (
            <dl className="specs">
              {specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          )}
          <div className="prose">
            {p.body.length > 0 ? <PortableText value={p.body} /> : <p>A full description is on its way. Ask the shop about this product any time.</p>}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title" className="h3">{p.category === 'more' ? 'More on the shelf' : `More ${p.categoryLabel.toLowerCase()}`}</h2>
          <ul className="grid grid--related" role="list">
            {related.map((r) => <li key={r.slug}><ProductCard p={r} /></li>)}
          </ul>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </div>
  );
}
