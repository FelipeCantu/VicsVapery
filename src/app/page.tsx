import Link from 'next/link';
import Image from 'next/image';
import { FoggedGlass } from '@/components/FoggedGlass';
import { Fact } from '@/components/Fact';
import { ProductCard } from '@/components/shop/ProductCard';
import { SanityImage } from '@/components/SanityImage';
import { CATEGORY_LIST, getProducts } from '@/lib/products';
import { store } from '@/data/site';
import { shipping } from '@/data/shipping';
import { isOrderingEnabled } from '@/lib/ordering';

export const revalidate = 300;

export default async function Home() {
  const products = await getProducts();
  const featured = products.filter((p) => p.inStock && p.category === 'disposables' && p.price != null).slice(0, 4);
  const shelves = CATEGORY_LIST.map((c) => {
    const items = products.filter((p) => p.category === c.id);
    return { ...c, count: items.length, peek: items.find((p) => p.image)?.image || null, names: items.slice(0, 3).map((p) => p.title) };
  });
  const flavorCount = products.reduce((s, p) => s + p.flavors.length, 0);
  const ordering = isOrderingEnabled();

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <FoggedGlass
          src="/photos/night-window.webp"
          srcSmall="/photos/night-window-960.webp"
          alt="City lights at night seen through a rain-speckled shop window"
          width={2048}
          height={1536}
          focus={[0.62, 0.55]}
          className="hero__glass"
        />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__content">
          <p className="hero__kicker">Disposables and e-liquids, for adults 21 and over</p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line">Vic’s</span> <span className="hero__line hero__line--2">Vapery</span>
          </h1>
          <div className="hero__foot">
            <p className="hero__lede">
              A small shop with a long counter. Elf Bar, Lost Mary, HQD, SnowWolf and Juice Head, in {flavorCount} flavors. {ordering ? 'Shipped in plain boxes, signed for by an adult.' : 'Browse every shelf now; online ordering opens soon.'}
            </p>
            <div className="hero__ctas">
              <Link href="/shop" className="btn btn--solid" data-magnetic="0.15"><span className="btn__label">Shop the counter</span></Link>
              <a href="#ordering" className="btn btn--ghost" data-no-transition><span className="btn__label">How ordering works</span></a>
            </div>
          </div>
        </div>
        <p className="hero__hint" aria-hidden="true">
          <span className="hint--pointer">Move across the glass to clear it</span>
          <span className="hint--touch">Swipe sideways to clear the glass</span>
        </p>
      </section>

      {featured.length > 0 && (
        <section className="counter" aria-labelledby="counter-title">
          <div className="counter__head">
            <h2 id="counter-title" className="h2" data-split="lines">On the counter tonight</h2>
            <p className="counter__text" data-reveal>Multi-packs of the disposables people come back for, priced per box. Every flavor in stock is listed on the product page.</p>
            <Link href="/shop?c=disposables" className="arrow-link"><span className="roll" data-text="All disposables">All disposables</span><span className="arrow" aria-hidden="true">→</span></Link>
          </div>
          <ul className="counter__grid" role="list">
            {featured.map((p, i) => (
              <li key={p.slug} data-reveal data-delay={String(i * 0.06)}>
                <ProductCard p={p} sizes="(max-width: 767px) 50vw, 25vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="shelves" aria-labelledby="shelves-title">
        <h2 id="shelves-title" className="sr-only">Shop by shelf</h2>
        <ul className="shelves__list" role="list">
          {shelves.map((s) => (
            <li key={s.id} className="shelf">
              <Link href={`/shop?c=${s.id}`} className="shelf__link">
                <span className="shelf__name"><span className="roll" data-text={s.label}>{s.label}</span></span>
                <span className="shelf__count">{s.count} {s.count === 1 ? 'product' : 'products'}</span>
                <span className="shelf__names">{s.names.join(', ')}</span>
                {s.peek && (
                  <span className="shelf__peek" aria-hidden="true">
                    <SanityImage src={s.peek.src} alt="" width={s.peek.width} height={s.peek.height} sizes="200px" />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="ordering" id="ordering" aria-labelledby="ordering-title">
        <div className="ordering__bg" aria-hidden="true">
          <Image src="/photos/condensation-macro.webp" alt="" fill sizes="100vw" />
        </div>
        <div className="ordering__inner">
          <h2 id="ordering-title" className="h2" data-split="lines">How an order reaches you</h2>
          <ol className="steps">
            <li className="step" data-reveal>
              <span className="step__n" aria-hidden="true">1</span>
              <h3 className="step__h">Pick it off the shelf</h3>
              <p>Choose a flavor and quantity on any product page. Your bag stays on this device until you check out.</p>
            </li>
            <li className="step" data-reveal data-delay="0.08">
              <span className="step__n" aria-hidden="true">2</span>
              <h3 className="step__h">Show you’re {shipping.minimumAge}</h3>
              <p>At checkout your name, date of birth and address are matched against identity records by an age verification service before any payment is taken.</p>
            </li>
            <li className="step" data-reveal data-delay="0.16">
              <span className="step__n" aria-hidden="true">3</span>
              <h3 className="step__h">Sign at the door</h3>
              <p>The carrier hands the box only to an adult {shipping.minimumAge} or older who signs and shows ID. No porch drops.</p>
            </li>
          </ol>
          <Link href="/shipping" className="arrow-link"><span className="roll" data-text="Shipping and age verification policy">Shipping and age verification policy</span><span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="visit" aria-labelledby="visit-title">
        <figure className="visit__img" data-reveal="clip">
          <Image src="/photos/fogged-storefront.webp" alt="A brightly lit storefront at night, its windows fogged with condensation" width={1800} height={1350} sizes="(max-width: 767px) 100vw, 50vw" />
        </figure>
        <div className="visit__text">
          <h2 id="visit-title" className="h2" data-split="lines">Come in out of the weather</h2>
          <p data-reveal>Vic’s is a counter you can lean on. Ask which flavors run sweet or icy, compare puff counts, or have us hold a multi-pack for pickup.</p>
          <dl className="facts">
            <div><dt>Address</dt><dd><Fact fact={store.address.street} /></dd></div>
            <div><dt>Hours</dt><dd><Fact fact={store.hours} /></dd></div>
            <div><dt>Phone</dt><dd><Fact fact={store.phone} /></dd></div>
          </dl>
          <Link href="/contact" className="arrow-link"><span className="roll" data-text="Contact the shop">Contact the shop</span><span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}
