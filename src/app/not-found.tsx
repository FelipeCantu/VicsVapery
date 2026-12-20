import Link from 'next/link';
import { FoggedGlass } from '@/components/FoggedGlass';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="hero hero--404" aria-labelledby="nf-title">
      <FoggedGlass
        src="/photos/night-window.webp"
        srcSmall="/photos/night-window-960.webp"
        alt=""
        width={2048}
        height={1536}
        focus={[0.3, 0.5]}
        wipes={[[0.55, 0.3, 0.85, 0.36]]}
        className="hero__glass"
      />
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__content">
        <p className="hero__kicker">Error 404</p>
        <h1 id="nf-title" className="h1 nf__title">Nothing behind this pane</h1>
        <p className="hero__lede">The page you wanted has moved or never existed. Wipe the glass if you like, then head back in.</p>
        <div className="hero__ctas">
          <Link href="/shop" className="btn btn--solid"><span className="btn__label">Go to the shop</span></Link>
          <Link href="/" className="btn btn--ghost"><span className="btn__label">Home</span></Link>
        </div>
      </div>
    </section>
  );
}
