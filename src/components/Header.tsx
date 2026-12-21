'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { site } from '@/data/site';
import { useCart } from './cart/CartProvider';
import { onScroll } from '@/engine';

export function Header() {
  const path = usePathname();
  const { count, ready, lastAdded } = useCart();
  const [menu, setMenu] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const isCurrent = (href: string) => path === href || path.startsWith(href + '/');

  useEffect(() => {
    if (!lastAdded || !badge.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(badge.current, { scale: 1.6, filter: 'blur(4px)' }, { scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out', clearProps: 'filter' });
  }, [lastAdded]);

  useEffect(() => {
    // Close the phone menu whenever the route changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenu(false);
  }, [path]);

  // Solid once the page scrolls; steps aside while scrolling down, returns on scroll up.
  useEffect(() => {
    let lastY = 0;
    const off = onScroll(({ y }) => {
      const el = bar.current;
      if (!el) return;
      el.classList.toggle('is-solid', y > 24);
      if (Math.abs(y - lastY) > 6) {
        el.classList.toggle('is-hidden', y > lastY && y > 240 && !el.classList.contains('is-open'));
        lastY = y;
      }
    });
    return () => { off(); };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <header ref={bar} className={`site-header${menu ? ' is-open' : ''}`}>
      <Link href="/" className="brand" aria-label="Halfmoon Vapor, home">
        <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M21.5 4.2A12.5 12.5 0 1 0 27.8 21 10 10 0 0 1 21.5 4.2Z" /></svg>
        <span className="brand__name">Halfmoon <b>Vapor</b></span>
      </Link>
      <nav className="nav" id="site-nav" aria-label="Main">
        <ul>
          {site.nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="nav__link" aria-current={isCurrent(n.href) ? 'page' : undefined}>
                <span className="roll" data-text={n.label}>{n.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link href="/cart" className="bag" aria-current={isCurrent('/cart') ? 'page' : undefined}>
        <span className="roll" data-text="Bag">Bag</span>
        <span className="sr-only">, {ready ? count : 0} {count === 1 ? 'item' : 'items'}</span>
        <span ref={badge} className="bag__count" aria-hidden="true">{ready ? count : 0}</span>
      </Link>
      <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((m) => !m)}>
        {menu ? 'Close' : 'Menu'}
      </button>
    </header>
  );
}
