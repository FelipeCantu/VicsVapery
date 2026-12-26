'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { business, site } from '@/data/site';
import { onScroll } from '@/engine';
import { Wordmark } from './Wordmark';

export function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const isCurrent = (href: string) => path === href || path.startsWith(href + '/');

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
    <header ref={bar} className={`site-header${path === '/' ? ' site-header--film' : ''}${menu ? ' is-open' : ''}`}>
      <Link href="/" className="brand">
        <Wordmark />
      </Link>
      <nav className="nav" id="site-nav" aria-label="Main">
        <ul>
          {site.nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="nav__link" aria-current={isCurrent(n.href) ? 'page' : undefined}>
                {n.label}
                <svg className="nav__wave" viewBox="0 0 60 8" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1 4c5-4 9-4 14 0s9 4 14 0 9-4 14 0 9 4 14 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </Link>
            </li>
          ))}
          <li className="nav__quote">
            <Link href="/quote" className="nav__link" aria-current={isCurrent('/quote') ? 'page' : undefined}>
              Free quote
              <svg className="nav__wave" viewBox="0 0 60 8" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1 4c5-4 9-4 14 0s9 4 14 0 9-4 14 0 9 4 14 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </Link>
          </li>
        </ul>
      </nav>
      <a className="header-call btn btn--call" href={business.tel} data-no-transition>
        <span className="btn__label"><span className="header-call__pre">Call </span><span className="nowrap">{business.phone.value}</span></span>
      </a>
      <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((m) => !m)}>
        {menu ? 'Close' : 'Menu'}
      </button>
    </header>
  );
}
