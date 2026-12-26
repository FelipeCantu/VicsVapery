import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { CallButtons } from '@/components/CallButtons';
import { Waterline } from '@/components/Waterline';
import { pending, services } from '@/data/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.title, description: s.description, alternates: { canonical: `/services/${s.slug}` } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const others = services.filter((x) => x.slug !== s.slug);

  return (
    <>
      <section className="svc-hero" aria-labelledby="svc-title">
        <div className="svc-hero__text">
          <nav aria-label="Breadcrumb" className="crumbs" data-reveal="up" data-intro>
            <Link href="/services" className="link-quiet">Services</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{s.name}</span>
          </nav>
          <h1 id="svc-title" className="h1" data-split="lines" data-intro>{s.title}</h1>
          <p className="lede" data-reveal="up" data-intro data-delay="0.15">{s.intro}</p>
          <div data-reveal="up" data-intro data-delay="0.25">
            <CallButtons tone="onLight" size="m" sms={s.smsText} textLabel="Text for a quote" />
          </div>
        </div>
        <figure className="svc-hero__media">
          <Photo src={s.photo.src} small={s.photo.small} alt={s.photo.alt} priority />
        </figure>
      </section>

      <Waterline />

      <section className="included" aria-labelledby="inc-title">
        <h2 id="inc-title" className="h2" data-split="lines">What&apos;s included</h2>
        <ul className="included__list" role="list">
          {s.included.map((x) => (
            <li key={x.title} className="included__item" data-reveal="up">
              <h3 className="h3">{x.title}</h3>
              <p>{x.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="know" aria-labelledby="know-title">
        <h2 id="know-title" className="h3 know__title">Good to know</h2>
        <ul role="list" className="know__list">
          {s.notes.map((n) => <li key={n}>{n}</li>)}
          {pending.pricing.placeholder ? <li>Published prices are coming soon. Until then every quote is free and given before work starts.</li> : null}
        </ul>
      </section>

      <section className="band" aria-labelledby="svc-cta">
        <h2 id="svc-cta" className="h2">Get a free quote for {s.name.toLowerCase()}.</h2>
        <p>Call or text Marco. A photo of the pool or equipment helps him quote faster.</p>
        <CallButtons tone="onDark" size="m" sms={s.smsText} />
      </section>

      <nav className="others" aria-label="Other services">
        <h2 className="h3">Other services</h2>
        <ul role="list">
          {others.map((o) => (
            <li key={o.slug}><Link className="others__link" href={`/services/${o.slug}`}><span>{o.name}</span><span className="arrow" aria-hidden="true">→</span></Link></li>
          ))}
        </ul>
      </nav>
    </>
  );
}
