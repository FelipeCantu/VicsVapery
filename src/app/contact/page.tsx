import type { Metadata } from 'next';
import Link from 'next/link';
import { Fact } from '@/components/Fact';
import { store } from '@/data/site';

export const metadata: Metadata = { title: 'Contact', description: "Call, email or visit Vic's Vapery. Questions about products, orders and age verification." };

export default function Contact() {
  const a = store.address;
  return (
    <div className="page page--contact">
      <header className="page__head">
        <h1 className="h1">Talk to the counter</h1>
        <p className="page__lede">Questions about a flavor, a device, an order or age verification. A person answers.</p>
      </header>
      <dl className="contact" data-reveal>
        <div className="contact__row"><dt>Phone</dt><dd><Fact fact={store.phone} /></dd></div>
        <div className="contact__row"><dt>Email</dt><dd><Fact fact={store.email} /></dd></div>
        <div className="contact__row"><dt>Visit</dt><dd className="contact__addr"><Fact fact={a.street} /><Fact fact={a.city} /><Fact fact={a.region} /><Fact fact={a.postal} /></dd></div>
        <div className="contact__row"><dt>Hours</dt><dd><Fact fact={store.hours} /></dd></div>
      </dl>
      <p className="contact__note">
        Bring a valid government ID when you visit: we card everyone. For order questions, have your order reference ready. See <Link className="link" href="/shipping">shipping and age verification</Link> and <Link className="link" href="/returns">returns</Link>.
      </p>
    </div>
  );
}
