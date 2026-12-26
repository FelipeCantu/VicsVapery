import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { PageHead } from '@/components/PageHead';
import { CallButtons } from '@/components/CallButtons';
import { services } from '@/data/site';

export const metadata: Metadata = {
  title: 'Pool and spa services',
  description: 'Pool maintenance plans, pool cleaning, equipment repair and spa care from Saltglass Pool & Spa, owner-operated by Marco Reyes. Free quotes at 772-555-0177.',
  alternates: { canonical: '/services' },
};

export default function Services() {
  return (
    <>
      <PageHead
        label="Services"
        title="Pool and spa care, from weekly visits to repairs."
        intro="Pick the one you need, or call and describe the pool. Marco will tell you what makes sense and what it costs before any work starts."
      />
      <div className="svc-rows">
        {services.map((s, i) => (
          <section key={s.slug} className={`svc-row${i % 2 ? ' svc-row--flip' : ''}`} aria-labelledby={`svc-${s.slug}`}>
            <div className="svc-row__media" {...(i === 0 ? {} : { 'data-reveal': 'rise' })}>
              <Photo src={s.photo.src} small={s.photo.small} alt="" priority={i === 0} />
            </div>
            <div className="svc-row__text">
              <p className="svc-row__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
              <h2 id={`svc-${s.slug}`} className="h2"><Link href={`/services/${s.slug}`} className="title-link">{s.name}</Link></h2>
              <p className="svc-row__line">{s.line}</p>
              <ul className="svc-row__tags" role="list">
                {s.included.slice(0, 4).map((x) => <li key={x.title}>{x.title}</li>)}
              </ul>
              <Link href={`/services/${s.slug}`} className="arrow-link">What&apos;s included<span className="sr-only"> in {s.name.toLowerCase()}</span><span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </section>
        ))}
      </div>
      <section className="band" aria-labelledby="svc-cta">
        <h2 id="svc-cta" className="h2">Not sure which one you need?</h2>
        <p>Describe what you see, or send a photo of the pool or the equipment pad. Marco will sort it out.</p>
        <CallButtons tone="onDark" size="m" sms="Hi Marco, I am not sure which service I need. Here is my pool:" />
      </section>
    </>
  );
}
