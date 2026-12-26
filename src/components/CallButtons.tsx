import { business, smsHref } from '@/data/site';

type Props = { sms?: string; tone?: 'onDark' | 'onLight'; size?: 'l' | 'm'; className?: string; textLabel?: string };

/** The primary action everywhere: call Marco, or text him. */
export function CallButtons({ sms, tone = 'onLight', size = 'l', className = '', textLabel = 'Text Marco' }: Props) {
  return (
    <div className={`calls calls--${tone} calls--${size} ${className}`}>
      <a className="btn btn--call" href={business.tel} data-no-transition>
        <svg className="btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor" /></svg>
        <span className="btn__label">Call <span className="nowrap">{business.phone.value}</span></span>
      </a>
      <a className="btn btn--text" href={smsHref(sms)} data-no-transition>
        <svg className="btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 3.5V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        <span className="btn__label">{textLabel}</span>
      </a>
    </div>
  );
}
