import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { PageHead } from '@/components/PageHead';
import { CallButtons } from '@/components/CallButtons';
import { Fact } from '@/components/Fact';
import { business, credits, pending } from '@/data/site';

export const metadata: Metadata = {
  title: 'About Marco',
  description: 'Saltglass Pool & Spa is owned and run by Marco Reyes. Pool maintenance, cleaning, repair and spa care in the 772, with free quotes at 772-555-0177.',
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <>
      <PageHead label="About" title="Owner-operated, start to finish." intro={`Saltglass Pool & Spa is ${business.owner}'s business. He answers the phone, gives the quote and does the work.`} />
      <section className="about" aria-labelledby="about-how">
        <figure className="about__media">
          <Photo src="/photos/still-pool.webp" small="/photos/still-pool-900.webp" alt="A calm, dark-tiled pool reflecting two deck chairs and a tropical garden" priority />
        </figure>
        <div className="about__text">
          <h2 id="about-how" className="h2">How Marco works</h2>
          <ul className="dash-list" role="list">
            <li>You deal with one person, from the first call to every visit after.</li>
            <li>Every quote is free and comes before any work.</li>
            <li>Maintenance, cleaning, repair and spa care, so one call covers the whole pool.</li>
            <li>If something on the equipment pad is starting to fail, you hear about it early.</li>
          </ul>
          <h2 className="h3 about__facts-title">Business details</h2>
          <dl className="facts">
            <div><dt>Owner</dt><dd>{business.owner}</dd></div>
            <div><dt>Phone</dt><dd><a className="link" href={business.tel} data-no-transition>{business.phone.value}</a></dd></div>
            <div><dt>{pending.yearsInBusiness.label}</dt><dd><Fact fact={pending.yearsInBusiness} bare /></dd></div>
            <div><dt>{pending.license.label}</dt><dd><Fact fact={pending.license} bare /></dd></div>
            <div><dt>{pending.insurance.label}</dt><dd><Fact fact={pending.insurance} bare /></dd></div>
          </dl>
          <CallButtons tone="onLight" size="m" sms="Hi Marco, I would like a free quote for my pool." />
        </div>
      </section>

      <section className="colophon" id="colophon" aria-labelledby="colophon-title">
        <h2 id="colophon-title" className="h3">Photo and film credits</h2>
        <p>The photos and film on this site are free-license stand-ins from Wikimedia Commons and Pexels until Marco has photos of his own work. They are not photos of his customers’ pools. The logo is a typeset placeholder.</p>
        <ul role="list" className="colophon__list">
          {credits.map((c) => (
            <li key={c.file}>
              {c.subject}: <a className="link" href={c.source} rel="noopener">{c.file.startsWith('/film') ? 'film' : 'photo'}</a> by {c.author},{' '}
              {c.licenseUrl ? <a className="link" href={c.licenseUrl} rel="noopener license">{c.license}</a> : c.license}
              {c.changes ? `, ${c.changes}` : ''}.
            </li>
          ))}
        </ul>
        <p>Machine-readable list: <Link className="link" href="/credits.json" prefetch={false}>credits.json</Link>.</p>
      </section>
    </>
  );
}
