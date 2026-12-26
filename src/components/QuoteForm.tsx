'use client';
import { useRef, useState } from 'react';
import { business, smsHref } from '@/data/site';
import { NEEDS, WATER, quoteText, validateQuote, type QuoteErrors, type QuoteInput } from '@/lib/quote';

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent' }
  | { kind: 'composed'; text: string }
  | { kind: 'failed'; message: string };

/**
 * Online (email provider configured): posts to /api/quote and confirms only on a real 200.
 * Not configured: never pretends to send. It writes the request into a text message to Marco that the
 * visitor checks and sends from their own phone, with the details shown to copy on a computer.
 */
export function QuoteForm({ online }: { online: boolean }) {
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);

  const read = () => Object.fromEntries(new FormData(form.current!).entries()) as Record<string, string>;

  const focusFirstError = (errs: QuoteErrors) => {
    const first = (Object.keys(errs) as (keyof QuoteInput)[])[0];
    if (!first) return;
    const el = form.current?.querySelector<HTMLElement>(first === 'water' ? 'input[name="water"]' : `[name="${first}"]`);
    el?.focus();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = read();
    if (raw.company) return; // honeypot
    const { data, errors: errs } = validateQuote(raw);
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirstError(errs); return; }

    if (!online) {
      const text = quoteText(data);
      setState({ kind: 'composed', text });
      requestAnimationFrame(() => status.current?.focus());
      location.href = smsHref(text);
      return;
    }

    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(raw) });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) setState({ kind: 'sent' });
      else if (res.status === 422 && body.errors) { setErrors(body.errors); setState({ kind: 'idle' }); focusFirstError(body.errors); return; }
      else if (body.error === 'not_configured') setState({ kind: 'composed', text: quoteText(data) });
      else setState({ kind: 'failed', message: body.message || `The request did not go through. Please call or text ${business.phone.value}.` });
    } catch {
      setState({ kind: 'failed', message: `The request did not go through. Please call or text ${business.phone.value}.` });
    }
    requestAnimationFrame(() => status.current?.focus());
  };

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch { setCopied(false); }
  };

  const err = (k: keyof QuoteInput) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `${k}-err` } : {});
  const msg = (k: keyof QuoteInput) => (errors[k] ? <p id={`${k}-err`} className="field__err">{errors[k]}</p> : null);

  if (state.kind === 'sent') {
    return (
      <div className="form-status form-status--ok" ref={status} tabIndex={-1} role="status">
        <h3 className="h3">Request sent.</h3>
        <p>Marco has your details and will get back to you. If it is urgent, call {business.phone.value}.</p>
      </div>
    );
  }

  return (
    <form ref={form} className="qform" onSubmit={onSubmit} noValidate>
      <div className="qform__grid">
        <div className="field">
          <label htmlFor="q-name">Name</label>
          <input id="q-name" name="name" type="text" autoComplete="name" required maxLength={80} {...err('name')} />
          {msg('name')}
        </div>
        <div className="field">
          <label htmlFor="q-phone">Phone</label>
          <input id="q-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} {...err('phone')} />
          {msg('phone')}
        </div>
        <div className="field field--wide">
          <label htmlFor="q-email">Email <span className="field__opt">(optional)</span></label>
          <input id="q-email" name="email" type="email" autoComplete="email" maxLength={120} {...err('email')} />
          {msg('email')}
        </div>
        <fieldset className="field field--wide choice" {...(errors.water ? { 'aria-describedby': 'water-err' } : {})}>
          <legend>Pool or spa</legend>
          <div className="choice__opts">
            {WATER.map((w, i) => (
              <label key={w} className="choice__opt">
                <input type="radio" name="water" value={w} defaultChecked={i === 0} />
                <span>{w}</span>
              </label>
            ))}
          </div>
          {msg('water')}
        </fieldset>
        <div className="field field--wide">
          <label htmlFor="q-need">Service needed</label>
          <select id="q-need" name="need" defaultValue="" required {...err('need')}>
            <option value="" disabled>Choose one</option>
            {NEEDS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {msg('need')}
        </div>
        <div className="field field--wide">
          <label htmlFor="q-message">Anything Marco should know <span className="field__opt">(optional)</span></label>
          <textarea id="q-message" name="message" rows={4} maxLength={2000} placeholder="Pool size, screened or open, salt or chlorine, what you are seeing." />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="q-company">Company</label>
          <input id="q-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>
      <div className="qform__actions">
        <button type="submit" className="btn btn--call" disabled={state.kind === 'sending'}>
          <span className="btn__label">{state.kind === 'sending' ? 'Sending…' : online ? 'Send my request' : 'Write it as a text to Marco'}</span>
        </button>
        <p className="qform__fine">{online ? 'Your details go only to Marco, to answer your request.' : 'Nothing is sent from this page. Your messages app opens with the details for you to send.'}</p>
      </div>

      <div ref={status} tabIndex={-1} className="form-status-wrap" aria-live="polite">
        {state.kind === 'composed' ? (
          <div className="form-status">
            <h3 className="h3">Your message is ready.</h3>
            <p>If your messages app did not open (on a computer, for example), call or text {business.phone.value} and read this out, or copy it:</p>
            <pre className="form-status__text">{state.text}</pre>
            <div className="form-status__actions">
              <button type="button" className="btn btn--ghost" onClick={() => copy(state.text)}><span className="btn__label">{copied ? 'Copied' : 'Copy the details'}</span></button>
              <a className="btn btn--ghost" href={business.tel} data-no-transition><span className="btn__label">Call {business.phone.value}</span></a>
            </div>
          </div>
        ) : null}
        {state.kind === 'failed' ? (
          <div className="form-status form-status--err" role="alert">
            <p>{state.message}</p>
          </div>
        ) : null}
      </div>
    </form>
  );
}
