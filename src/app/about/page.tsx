import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { WipeSequence } from '@/components/about/WipeSequence';
import { DoorstepArt, IdCheckArt, PlainBoxArt } from '@/components/about/StepArt';
import { credits } from '@/data/credits';
import { shipping } from '@/data/shipping';
import { getBrands, getProducts } from '@/lib/products';
import { isOrderingEnabled } from '@/lib/ordering';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'About',
  description: "Halfmoon Vapor is an online vape shop for adults 21+: a short list of disposables and e-liquids, age checked at checkout and signed for on delivery.",
};

export default async function About() {
  const products = await getProducts();
  const brands = getBrands(products);
  const sold = products.filter((p) => p.category !== 'more');
  const flavorCount = sold.reduce((s, p) => s + p.flavors.length, 0);
  const ordering = isOrderingEnabled();
  const age = shipping.minimumAge;

  const steps = [
    {
      title: 'Checked before you pay',
      art: <IdCheckArt />,
      body: <>At checkout an age verification service matches your name, date of birth and address against identity records. If it cannot confirm you are {age} or older, it asks for a photo of your ID. Unverified orders are cancelled and never charged.</>,
    },
    {
      title: 'Packed plain',
      art: <PlainBoxArt />,
      body: <>Your order ships in a plain outer box with no product branding on the outside, labeled only as federal law requires for tobacco products.</>,
    },
    {
      title: 'Signed for at the door',
      art: <DoorstepArt />,
      body: <>The carrier hands the box only to an adult {age} or older who shows a valid ID and signs. Nothing is left on a porch or in a mailbox.</>,
    },
  ];

  return (
    <div className="about-page">
      <section className="ab-hero" aria-labelledby="about-title">
        <div className="ab-hero__text">
          <p className="ab-hero__kicker">About Halfmoon Vapor</p>
          <h1 id="about-title" className="ab-hero__title">
            <span>A vape shop</span> <span>that lives online</span>
          </h1>
          <p className="ab-hero__lede">
            A short list of disposables and e-liquids, sold on the web and shipped across the US to adults {age} and over. Every order is placed here, checked here and signed for at your door.
          </p>
          <div className="ab-hero__ctas">
            <Link href="/shop" className="btn btn--solid" data-magnetic="0.15"><span className="btn__label">Browse the shop</span></Link>
            <a href="#how" className="btn btn--ghost" data-no-transition><span className="btn__label">How shipping works</span></a>
          </div>
        </div>
        <figure className="ab-hero__pane">
          <Image className="ab-hero__bg" src="/photos/smoke-plume.webp" alt="" width={1000} height={1260} sizes="(max-width: 899px) 100vw, 40vw" priority />
          <span className="ab-hero__smoke" aria-hidden="true"><span className="ab-hero__plume" /></span>
          <Image className="ab-hero__product" src="/photos/lineup-bc.webp" alt="Three Elf Bar BC5000 disposables standing in warm-lit vapor" width={700} height={728} sizes="(max-width: 899px) 60vw, 24vw" />
        </figure>
      </section>

      <section className="ab-story" aria-labelledby="story-title">
        <h2 id="story-title" className="ab-story__title" data-split="lines">Fewer lines, known well.</h2>
        <div className="ab-story__cols">
          <div className="ab-story__col" data-reveal>
            <h3 className="ab-story__h">Who it’s for</h3>
            <p>Adult vapers, {age} and over, who know what they like and would rather have it delivered than go looking for it.</p>
          </div>
          <div className="ab-story__col" data-reveal data-delay="0.06">
            <h3 className="ab-story__h">What it carries</h3>
            <p>Multi-packs of disposables and bottled e-liquid: {sold.length} products and {flavorCount} flavors right now. Every product page lists each flavor, its strength and its pack size, so there is no guessing about what arrives.</p>
          </div>
          <div className="ab-story__col" data-reveal data-delay="0.12">
            <h3 className="ab-story__h">How ordering works</h3>
            <p>
              Your bag lives in your browser until you check out. Payment happens on a secure hosted page, after the age check.
              {ordering ? '' : ' Online ordering opens soon; until then you can browse everything.'} We don’t make health claims about any product.
            </p>
          </div>
        </div>
      </section>

      <section className="ab-how" id="how" aria-labelledby="how-title">
        <div className="ab-how__head">
          <h2 id="how-title" className="h2" data-split="lines">From checkout to your door</h2>
          <p className="ab-how__lede" data-reveal>Three steps between your bag and your door. Scroll, and each one pushes a little more of the smoke aside.</p>
        </div>
        <WipeSequence steps={steps} />
        <Link href="/shipping" className="arrow-link"><span className="roll" data-text="Full shipping and age verification policy">Full shipping and age verification policy</span><span className="arrow" aria-hidden="true">→</span></Link>
      </section>

      {brands.length > 0 && (
        <section className="ab-brands" aria-labelledby="brands-title">
          <h2 id="brands-title" className="h3 ab-brands__title">Brands we carry</h2>
          <ul className="ab-brands__list" role="list">
            {brands.map((b) => (
              <li key={b.name}>
                <Link href={b.href} className="ab-brand">
                  <span className="ab-brand__name"><span className="roll" data-text={b.name}>{b.name}</span></span>
                  <span className="ab-brand__meta">{b.categories.join(', ')} · {b.count} {b.count === 1 ? 'product' : 'products'} · {b.flavors} {b.flavors === 1 ? 'flavor' : 'flavors'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="ab-cta" aria-labelledby="cta-title">
        <h2 id="cta-title" className="ab-cta__title" data-split="lines">The smoke has cleared. Have a look.</h2>
        <Link href="/shop" className="btn btn--solid" data-magnetic="0.15"><span className="btn__label">See what’s in stock</span></Link>
      </section>

      <section className="colophon ab-colophon" id="colophon" aria-labelledby="colophon-title">
        <h2 id="colophon-title" className="ab-colophon__h">Colophon</h2>
        <p>Set in Archivo by Omnibus-Type. Product photos come from the shop’s own library. Smoke photos are free-license from Wikimedia Commons, cropped and graded warm, used with thanks:</p>
        <ul>
          {credits.map((c) => (
            <li key={c.file}>
              <a className="link" href={c.source} rel="noopener noreferrer" target="_blank">{c.subject}</a>, by {c.author}, <a className="link" href={c.licenseUrl} rel="noopener noreferrer license" target="_blank">{c.license}</a>.
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
