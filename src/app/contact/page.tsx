import type { Metadata } from 'next';
import Link from 'next/link';
import { Fact } from '@/components/Fact';
import { store } from '@/data/site';
import { shipping } from '@/data/shipping';

export const metadata: Metadata = {
  title: 'Contact and FAQ',
  description: "Email or call Halfmoon Vapor support about products, orders, age verification, shipping and mail-in returns. Online store, adults 21+.",
};

const faq: { q: string; a: React.ReactNode }[] = [
  {
    q: 'Is there a shop I can buy from in person?',
    a: <>No. Halfmoon Vapor is an online store only. Every order is placed on this site and shipped to a US address.</>,
  },
  {
    q: 'How does the age check work?',
    a: <>At checkout an age verification service checks your name, date of birth and address against identity records before any payment is taken. If it cannot confirm you are {shipping.minimumAge} or older, it may ask for a photo of your ID. Orders that cannot be verified are cancelled and never charged.</>,
  },
  {
    q: 'Do I have to be home for the delivery?',
    a: <>Yes, or another adult {shipping.minimumAge}+ with ID must be. Every package needs an adult signature and is never left at the door. See <Link className="link" href="/shipping">shipping and age verification</Link>.</>,
  },
  {
    q: 'What does the package look like?',
    a: <>A plain outer box with no product branding on the outside, labeled only as federal law requires.</>,
  },
  {
    q: 'Can I return something?',
    a: <>Unopened products can come back by mail within 14 days, and damaged or wrong items are replaced or refunded. Contact us first for a return reference. Details are on the <Link className="link" href="/returns">returns page</Link>.</>,
  },
  {
    q: 'Which flavors are in stock?',
    a: <>Each product page lists every flavor we carry for that device or bottle, with strength and pack size. Out of stock products are marked in the <Link className="link" href="/shop">shop</Link>.</>,
  },
];

export default function Contact() {
  const mail = store.email.placeholder ? undefined : `mailto:${store.email.value}`;
  return (
    <div className="page page--contact">
      <header className="page__head">
        <h1 className="h1">Ask a person</h1>
        <p className="page__lede">Questions about a flavor, a device, an order or the age check. Halfmoon Vapor is online only, so support happens by email and phone.</p>
      </header>
      <div className="contact-wrap">
        <dl className="contact" data-reveal>
          <div className="contact__row"><dt>Email</dt><dd><Fact fact={store.email} href={mail} /></dd></div>
          <div className="contact__row"><dt>Phone</dt><dd><Fact fact={store.phone} /></dd></div>
          <div className="contact__row"><dt>Replies</dt><dd><Fact fact={store.responseTime} /></dd></div>
        </dl>
        <p className="contact__note">For an order, include your order reference (it starts with VV). Never send a photo of your ID by email: the age check at checkout handles that securely.</p>
      </div>
      <section className="faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="h2">Before you ask</h2>
        <div className="faq__list">
          {faq.map((f) => (
            <details key={f.q} className="faq__item">
              <summary className="faq__q"><span>{f.q}</span><span className="faq__icon" aria-hidden="true" /></summary>
              <div className="faq__a"><p>{f.a}</p></div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
