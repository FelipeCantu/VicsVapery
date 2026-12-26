import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { PoolWater } from '@/components/PoolWater';
import { CallButtons } from '@/components/CallButtons';
import { Waterline } from '@/components/Waterline';
import { business, pending, services, steps } from '@/data/site';

export default function Home() {
  const maintenance = services[0];
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <PoolWater
          src="/photos/pool-floor.webp"
          srcSmall="/photos/pool-floor-900.webp"
          srcPhone="/photos/pool-floor-phone.webp"
          touch={{ desktop: [0.74, 0.5], phone: [0.66, 0.84] }}
          className="hero__water"
        />
        <div className="hero__content">
          <p className="hero__kicker" data-reveal="up" data-intro>Pool and spa service in the 772</p>
          <h1 id="hero-title" className="hero__title" data-split="lines" data-intro>Clear water, every visit.</h1>
          <p className="hero__lede" data-reveal="up" data-intro data-delay="0.2">
            Maintenance, cleaning, repair and spa care from {business.owner}, who runs Saltglass Pool & Spa himself. Call or text for a free quote.
          </p>
          <div data-reveal="up" data-intro data-delay="0.3">
            <CallButtons tone="onDark" sms="Hi Marco, I would like a free quote for my pool." />
          </div>
        </div>
        <p className="hero__hint" aria-hidden="true"><span className="hero__hint-fine">Move across the water</span><span className="hero__hint-touch">Tap the water</span></p>
      </section>

      <Waterline />

      <section className="deck" aria-labelledby="services-title">
        <div className="deck__head">
          <h2 id="services-title" className="h2" data-split="lines">Four things, done properly.</h2>
          <Link href="/services" className="arrow-link">All services<span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <ol className="deck__list" role="list">
          {services.map((s) => (
            <li key={s.slug} className="deck__item" data-reveal="up">
              <Link href={`/services/${s.slug}`} className="deck__link">
                <span className="deck__name">{s.name}</span>
                <span className="deck__line">{s.line}</span>
                <span className="deck__more" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="visit" aria-labelledby="visit-title">
        <figure className="visit__media" data-reveal="rise">
          <Photo src="/photos/palm-pool.webp" small="/photos/palm-pool-900.webp" alt="A backyard pool edged in brick, with palms, a lawn and an automatic pool cleaner hose in the water" />
        </figure>
        <div className="visit__text">
          <h2 id="visit-title" className="h2" data-split="lines">What a regular visit covers</h2>
          <p className="visit__intro">The same careful routine every time, so small problems get caught while they are still small.</p>
          <ul className="checks" role="list">
            {maintenance.included.map((i) => (
              <li key={i.title} className="checks__item" data-reveal="up"><strong>{i.title}.</strong> {i.text}</li>
            ))}
          </ul>
          <Link href="/services/maintenance" className="arrow-link">Maintenance plans<span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="h2" data-split="lines">How it works</h2>
        <ol className="steps__list">
          {steps.map((s, i) => (
            <li key={s.title} className="steps__item" data-reveal="up" data-delay={String(i * 0.06)}>
              <span className="steps__n" aria-hidden="true">{i + 1}</span>
              <h3 className="h3">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="owner" aria-labelledby="owner-title">
        <div className="owner__inner">
          <h2 id="owner-title" className="h2" data-split="lines">One owner. One number.</h2>
          <div className="owner__text">
            <p>Saltglass Pool & Spa is owned and run by {business.owner}. When you call, you talk to the person who will be looking after your pool, not a call center.</p>
            <p>
              Serving homes in the 772 area code on Florida&apos;s Treasure Coast. {pending.serviceArea.placeholder ? 'The full list of neighborhoods is coming soon, so ask when you call.' : pending.serviceArea.value}
            </p>
            <Link href="/about" className="arrow-link arrow-link--light">About Marco<span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="closer" aria-labelledby="closer-title">
        <h2 id="closer-title" className="closer__title" data-split="lines">Call today for a free quote.</h2>
        <p className="closer__phone"><a href={business.tel} data-no-transition>{business.phone.value}</a></p>
        <CallButtons tone="onLight" size="m" sms="Hi Marco, I would like a free quote for my pool." />
        <p className="closer__alt">Prefer to write it down? <Link className="link" href="/quote">Use the quote form</Link>.</p>
      </section>
    </>
  );
}
