import Link from 'next/link';
import { business, pending, services, site, smsHref } from '@/data/site';
import { Fact } from './Fact';
import { Waterline } from './Waterline';
import { Wordmark } from './Wordmark';

export function Footer() {
  return (
    <footer className="site-footer">
      <Waterline />
      <div className="footer__inner">
        <div className="footer__lead">
          <Wordmark className="wordmark--footer" />
          <p className="footer__offer">{business.offer}.</p>
          <p className="footer__phone"><a className="footer__tel" href={business.tel} data-no-transition>{business.phone.value}</a></p>
          <p className="footer__text"><a className="link" href={smsHref()} data-no-transition>Or send a text</a></p>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Services</h2>
          <ul role="list">
            {services.map((s) => <li key={s.slug}><Link className="link-quiet" href={`/services/${s.slug}`}>{s.name}</Link></li>)}
            <li><Link className="link-quiet" href="/services">All services</Link></li>
          </ul>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Saltglass Pool & Spa</h2>
          <ul role="list">
            {site.nav.filter((n) => n.href !== '/services').map((n) => <li key={n.href}><Link className="link-quiet" href={n.href}>{n.label}</Link></li>)}
            <li><Link className="link-quiet" href="/quote">Free quote</Link></li>
            {pending.facebook.placeholder ? null : <li><a className="link-quiet" href={pending.facebook.value} rel="noopener">Find us on Facebook</a></li>}
          </ul>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Details</h2>
          <ul role="list" className="footer__facts">
            <li><Fact fact={pending.hours} /></li>
            <li><Fact fact={pending.email} href={pending.email.placeholder ? undefined : `mailto:${pending.email.value}`} /></li>
            <li><Fact fact={pending.license} /></li>
            <li><Fact fact={pending.insurance} /></li>
          </ul>
        </div>
      </div>
      <div className="footer__base">
        <p>© 2026 {business.name}. Owner-operated by {business.owner}. Serving the 772.</p>
        <p><Link className="link-quiet" href="/about#colophon">Photo and film credits</Link></p>
      </div>
    </footer>
  );
}
