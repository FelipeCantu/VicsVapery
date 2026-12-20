import Link from 'next/link';
import { VaporSmoke } from '@/components/VaporSmoke';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="hero hero--404" aria-labelledby="nf-title">
      <VaporSmoke
        src="/photos/smoke-hero.webp"
        srcSmall="/photos/smoke-hero-960.webp"
        alt=""
        width={2400}
        height={1350}
        focus={[0.3, 0.5]}
        density={0.8}
        className="hero__vapor"
      />
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__content">
        <p className="hero__kicker">Error 404</p>
        <h1 id="nf-title" className="h1 nf__title">Nothing behind the smoke</h1>
        <p className="hero__lede">The page you wanted has moved or never existed. Push the smoke around if you like, then head back to the shop.</p>
        <div className="hero__ctas">
          <Link href="/shop" className="btn btn--solid"><span className="btn__label">Go to the shop</span></Link>
          <Link href="/" className="btn btn--ghost"><span className="btn__label">Home</span></Link>
        </div>
      </div>
    </section>
  );
}
