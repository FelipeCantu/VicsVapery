import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { QuoteForm } from '@/components/QuoteForm';
import { CallButtons } from '@/components/CallButtons';
import { Fact } from '@/components/Fact';
import { business, pending } from '@/data/site';
import { isQuoteEmailEnabled } from '@/lib/quote';

export const metadata: Metadata = {
  title: 'Free quote',
  description: 'Get a free quote from Saltglass Pool & Spa for pool maintenance, cleaning, repair or spa care. Call or text 772-555-0177.',
  alternates: { canonical: '/quote' },
};

export default function Quote() {
  const online = isQuoteEmailEnabled();
  return (
    <>
      <PageHead label="Free quote" title="Tell Marco about your pool." intro="Quotes are free. The fastest way is a call or a text, and a photo of the pool helps." />
      <div className="quote">
        <aside className="quote__call" aria-labelledby="quote-call">
          <h2 id="quote-call" className="h3">Call or text</h2>
          <p className="quote__phone"><a href={business.tel} data-no-transition>{business.phone.value}</a></p>
          <CallButtons tone="onDark" size="m" sms="Hi Marco, I would like a free quote for my pool." />
          <dl className="facts facts--dark">
            <div><dt>{pending.hours.label}</dt><dd><Fact fact={pending.hours} bare /></dd></div>
            <div><dt>{pending.email.label}</dt><dd><Fact fact={pending.email} href={pending.email.placeholder ? undefined : `mailto:${pending.email.value}`} bare /></dd></div>
          </dl>
        </aside>
        <section className="quote__form" aria-labelledby="quote-form">
          <h2 id="quote-form" className="h3">Or write it down</h2>
          {online ? null : (
            <p className="notice" role="note">
              <strong>Online requests open soon.</strong> For now, fill this in and your phone will turn it into a text message to Marco that you can check and send. Or just call {business.phone.value}.
            </p>
          )}
          <QuoteForm online={online} />
        </section>
      </div>
    </>
  );
}
