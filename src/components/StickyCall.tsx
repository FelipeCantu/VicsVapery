import { business, smsHref } from '@/data/site';

/** Phones only: Call and Text always one thumb away. */
export function StickyCall() {
  return (
    <nav className="sticky-call" aria-label="Call or text Marco">
      <a href={business.tel} className="sticky-call__btn sticky-call__btn--call" data-no-transition>Call Marco</a>
      <a href={smsHref('Hi Marco, I would like a free quote for my pool.')} className="sticky-call__btn" data-no-transition>Text Marco</a>
    </nav>
  );
}
