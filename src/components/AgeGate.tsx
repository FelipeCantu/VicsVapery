'use client';
// 21+ gate on every route. Server-rendered as an overlay (crawlers still get the page under it);
// a head script hides it before paint when the cookie exists. Not dismissible: Escape and clicks
// outside do nothing, the page behind is inert, and the only ways out are the two answers.
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { AGE_COOKIE, AGE_COOKIE_DAYS } from '@/data/site';
import { holdIntro, releaseIntro } from '@/engine';

const hasCookie = () => document.cookie.split('; ').some((c) => c.startsWith(`${AGE_COOKIE}=1`));
const BACKGROUND = ['#main', '.site-header', '.site-footer', '.skip-link'];

export function AgeGate() {
  const ref = useRef<HTMLDivElement>(null);
  const yes = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (hasCookie()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(false);
      return;
    }
    document.documentElement.classList.remove('age-ok');
    holdIntro();
    BACKGROUND.forEach((s) => document.querySelector(s)?.setAttribute('inert', ''));
    yes.current?.focus({ preventScroll: true });
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>('button, a[href]')];
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', trap);
    return () => document.removeEventListener('keydown', trap);
  }, []);

  const confirm = () => {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${AGE_COOKIE}=1; Max-Age=${AGE_COOKIE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
    BACKGROUND.forEach((s) => document.querySelector(s)?.removeAttribute('inert'));
    const done = () => {
      setOpen(false);
      document.documentElement.classList.add('age-ok');
      releaseIntro();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ref.current) return done();
    gsap.timeline({ onComplete: done })
      .to(ref.current.querySelector('.gate__inner'), { autoAlpha: 0, filter: 'blur(10px)', y: -12, duration: 0.5, ease: 'power3.in' })
      .to(ref.current, { autoAlpha: 0, duration: 0.7, ease: 'power2.inOut' }, '-=0.15');
  };

  const leave = () => {
    location.replace('https://www.google.com/');
  };

  if (!open) return null;
  return (
    <div ref={ref} className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-text">
      <div className="gate__inner">
        <p className="gate__mark" aria-hidden="true">21+</p>
        <p id="gate-title" className="gate__title">Are you 21 or older?</p>
        <p id="gate-text" className="gate__text">
          Halfmoon Vapor sells nicotine products to adults 21 and over only. Orders are ID checked at checkout and need an adult signature on delivery.
        </p>
        <div className="gate__actions">
          <button ref={yes} type="button" className="btn btn--solid" onClick={confirm}>
            <span className="btn__label">I am 21 or older</span>
          </button>
          <button type="button" className="btn btn--ghost" onClick={leave}>
            <span className="btn__label">I am under 21</span>
          </button>
        </div>
        <p className="gate__fine">We remember your answer on this device for {AGE_COOKIE_DAYS} days.</p>
        <noscript>
          <p className="gate__fine">Turn on JavaScript to confirm your age and enter the shop.</p>
        </noscript>
      </div>
    </div>
  );
}
