import Link from 'next/link';
import Image from 'next/image';
import { VaporSmoke } from '@/components/VaporSmoke';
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
  const ranges = CATEGORY_LIST.map((c) => {
    const items = products.filter((p) => p.category === c.id);
    return { ...c, count: items.length, peek: items.find((p) => p.image)?.image || null, names: items.slice(0, 3).map((p) => p.title) };
  });
  const flavorCount = products.reduce((s, p) => s + p.flavors.length, 0);
  const ordering = isOrderingEnabled();

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <VaporSmoke
          src="/photos/smoke-hero.webp"
          srcSmall="/photos/smoke-hero-960.webp"
          alt=""
          width={2400}
          height={1350}
          focus={[0.62, 0.45]}
          light={[0.74, 0.86]}
          density={0.62}
          stir={{ desktop: [0.72, 0.36], phone: [0.5, 0.22] }}
          className="hero__vapor"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero__lineup"
            src="/photos/lineup.webp"
            srcSet="/photos/lineup-800.webp 800w, /photos/lineup.webp 1600w"
            sizes="(max-width: 767px) 92vw, 52vw"
            width={1600}
            height={529}
            alt="Lost Mary, Elf Bar, HQD and SnowWolf disposables lined up on a dark display"
            decoding="async"
          />
        </VaporSmoke>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__content">
          <p className="hero__kicker">Online vape shop, for adults 21 and over</p>
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line">Halfmoon</span> <span className="hero__line hero__line--2">Vapor</span>
          </h1>
          <div className="hero__foot">
            <p className="hero__lede">
              Disposables and e-liquids from Elf Bar, Lost Mary, HQD, SnowWolf and Juice Head, in {flavorCount} flavors. {ordering ? 'Ordered online, shipped in plain boxes, signed for by an adult.' : 'Browse the full range now; online ordering opens soon.'}
            </p>
            <div className="hero__ctas">
              <Link href="/shop" className="btn btn--solid" data-magnetic="0.15"><span className="btn__label">Browse the shop</span></Link>
              <a href="#ordering" className="btn btn--ghost" data-no-transition><span className="btn__label">How ordering works</span></a>
            </div>
          </div>
        </div>
        <p className="hero__hint" aria-hidden="true">
          <span className="hint--pointer">Move through the smoke to clear it</span>
          <span className="hint--touch">Swipe to push the smoke aside</span>
        </p>
      </section>

      {featured.length > 0 && (
        <section className="picks" aria-labelledby="picks-title">
          <div className="picks__head">
            <h2 id="picks-title" className="h2" data-split="lines">Through the haze this week</h2>
            <p className="picks__text" data-reveal>Multi-packs of the disposables people reorder, priced per box. Every flavor in stock is listed on the product page.</p>
            <Link href="/shop?c=disposables" className="arrow-link"><span className="roll" data-text="All disposables">All disposables</span><span className="arrow" aria-hidden="true">→</span></Link>
          </div>
          <ul className="picks__grid" role="list">
            {featured.map((p, i) => (
              <li key={p.slug} data-reveal data-delay={String(i * 0.06)}>
                <ProductCard p={p} sizes="(max-width: 767px) 50vw, 25vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="ranges" aria-labelledby="ranges-title">
        <h2 id="ranges-title" className="sr-only">Shop by category</h2>
        <ul className="ranges__list" role="list">
          {ranges.map((s) => (
            <li key={s.id} className="range">
              <Link href={`/shop?c=${s.id}`} className="range__link">
                <span className="range__name"><span className="roll" data-text={s.label}>{s.label}</span></span>
                <span className="range__count">{s.count} {s.count === 1 ? 'product' : 'products'}</span>
                <span className="range__names">{s.names.join(', ')}</span>
                {s.peek && (
                  <span className="range__peek" aria-hidden="true">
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
          <Image src="/photos/smoke-ribbon.webp" alt="" fill sizes="100vw" />
        </div>
        <div className="ordering__inner">
          <h2 id="ordering-title" className="h2" data-split="lines">How an order reaches you</h2>
          <ol className="steps">
            <li className="step" data-reveal>
              <span className="step__n" aria-hidden="true">1</span>
              <h3 className="step__h">Choose your flavor</h3>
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

      <section className="online" aria-labelledby="online-title">
        <h2 id="online-title" className="online__title" data-split="lines">Online only. Shipped to adults {shipping.minimumAge}+.</h2>
        <div className="online__text">
          <p data-reveal>Halfmoon Vapor is a web shop and nothing else: every order is placed here, age checked here and shipped to a US address. Questions about a flavor, a puff count or an order go to a real person.</p>
          <dl className="facts">
            <div><dt>Email</dt><dd><Fact fact={store.email} href={store.email.placeholder ? undefined : `mailto:${store.email.value}`} /></dd></div>
            <div><dt>Phone</dt><dd><Fact fact={store.phone} /></dd></div>
            <div><dt>Replies</dt><dd><Fact fact={store.responseTime} /></dd></div>
          </dl>
          <Link href="/contact" className="arrow-link"><span className="roll" data-text="Contact support">Contact support</span><span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}
