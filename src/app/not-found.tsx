import Link from 'next/link';
import { PoolWater } from '@/components/PoolWater';
import { CallButtons } from '@/components/CallButtons';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="hero hero--404" aria-labelledby="nf-title">
      <PoolWater src="/photos/pool-floor.webp" srcSmall="/photos/pool-floor-900.webp" srcPhone="/photos/pool-floor-phone.webp" className="hero__water" />
      <div className="hero__content">
        <p className="hero__kicker">Error 404</p>
        <h1 id="nf-title" className="hero__title hero__title--404">This page drained.</h1>
        <p className="hero__lede">The page you wanted has moved or never existed. The water is still nice, though.</p>
        <div className="nf__links">
          <Link href="/" className="btn btn--ghost-dark"><span className="btn__label">Back to home</span></Link>
        </div>
        <CallButtons tone="onDark" size="m" />
      </div>
    </section>
  );
}
