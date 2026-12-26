import type { Metadata } from 'next';
import { Photo } from '@/components/Photo';
import { PageHead } from '@/components/PageHead';
import { CallButtons } from '@/components/CallButtons';
import { Fact } from '@/components/Fact';
import { pending } from '@/data/site';

export const metadata: Metadata = {
  title: 'Service area',
  description: 'Saltglass Pool & Spa serves homes in the 772 area code on Florida’s Treasure Coast. Call or text 772-555-0177 to check whether your address is on the route.',
  alternates: { canonical: '/service-area' },
};

export default function ServiceArea() {
  return (
    <>
      <PageHead
        label="Service area"
        title="Serving the 772."
        intro="Saltglass Pool & Spa works in the 772 area code on Florida’s Treasure Coast. The exact list of cities and neighborhoods is being finalized, so the quickest way to know is to ask."
      />
      <section className="area" aria-labelledby="area-check">
        <figure className="area__media">
          <Photo src="/photos/palm-pool.webp" small="/photos/palm-pool-900.webp" alt="A backyard pool with palms and a wide lawn beyond a garden fence" priority />
        </figure>
        <div className="area__text">
          <h2 id="area-check" className="h2">Is my home on the route?</h2>
          <p>Call or text with your city or nearest cross streets. Marco will tell you straight away whether he can take your pool on.</p>
          <p className="area__soon"><Fact fact={pending.serviceArea} /></p>
          <h3 className="h3">Helpful to mention</h3>
          <ul className="dash-list" role="list">
            <li>Your city or neighborhood</li>
            <li>Pool, spa, or both</li>
            <li>Screened enclosure or open to the yard</li>
            <li>Salt or chlorine, if you know</li>
            <li>What you need: regular service, a one-time clean, or a repair</li>
          </ul>
          <CallButtons tone="onLight" size="m" sms="Hi Marco, do you service my area? I am in:" textLabel="Text your area" />
        </div>
      </section>
    </>
  );
}
