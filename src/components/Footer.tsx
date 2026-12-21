import Link from 'next/link';
import { site, store } from '@/data/site';
import { shipping } from '@/data/shipping';
import { Fact } from './Fact';

export function Footer() {
  const year = 2026;
  return (
    <footer className="site-footer">
      <div className="footer__notice" role="note">
        <p className="footer__age">
          <span className="footer__21" aria-hidden="true">21+</span>
          <span>
            Sales only to adults {shipping.minimumAge} and over. Every order is ID verified at checkout, and an adult must sign for the package on delivery.
          </span>
        </p>
        <p className="footer__warn"><strong>WARNING:</strong> Our products contain nicotine. Nicotine is an addictive chemical.</p>
      </div>
      <div className="footer__grid">
        <div className="footer__col">
          <h2 className="footer__h">Shop</h2>
          <ul>
            <li><Link className="link" href="/shop">All products</Link></li>
            <li><Link className="link" href="/shop?c=disposables">Disposables</Link></li>
            <li><Link className="link" href="/shop?c=e-liquids">E-liquids</Link></li>
            <li><Link className="link" href="/cart">Your bag</Link></li>
          </ul>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Help</h2>
          <ul>
            <li><Link className="link" href="/about">About</Link></li>
            <li><Link className="link" href="/contact">Contact and FAQ</Link></li>
            <li><Fact fact={store.email} href={store.email.placeholder ? undefined : `mailto:${store.email.value}`} /></li>
            <li><Fact fact={store.phone} /></li>
          </ul>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Policies</h2>
          <ul>
            {site.legal.map((l) => <li key={l.href}><Link className="link" href={l.href}>{l.label}</Link></li>)}
          </ul>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Licensing</h2>
          <ul>
            <li><Fact fact={store.legalEntity} /></li>
            <li><Fact fact={store.licenseNumber} /></li>
            <li><Link className="link" href="/about#colophon">Photo credits</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer__base">
        <p className="footer__word" aria-hidden="true">Halfmoon Vapor</p>
        <p className="footer__copy">© {year} Halfmoon Vapor. Online store, shipping within the US to adults 21+. All product names belong to their makers.</p>
        <p className="footer__copy footer__study">Halfmoon Vapor is a made-up brand: a design study by <a className="link" href="https://felipecantujr.com">Felipe Cantu Jr</a>. Nothing here can be ordered.</p>
      </div>
    </footer>
  );
}
