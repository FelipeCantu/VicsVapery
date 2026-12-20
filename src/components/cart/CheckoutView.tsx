'use client';
import Link from 'next/link';
import { useState } from 'react';
import { money, parseFlavor } from '@/lib/products';
import { US_STATES } from '@/data/shipping';
import { useRepriced, type Catalog } from './CartView';

type Rate = { id: string; label: string; price: number; note: string };

export function CheckoutView({ catalog, enabled, rate, restrictedStates, closed }: {
  catalog: Catalog;
  enabled: boolean;
  rate: Rate;
  restrictedStates: string[];
  /** Rendered on the server: the "opens soon" panel with store contact details. */
  closed: React.ReactNode;
}) {
  const { priced, subtotal, ready, blocked } = useRepriced(catalog);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!ready) return <p className="empty" aria-busy="true">Opening your bag…</p>;
  if (priced.length === 0 && !enabled) return <div className="checkout checkout--solo"><div className="checkout__main">{closed}</div></div>;
  if (priced.length === 0) {
    return (
      <div className="empty empty--bag">
        <p>Your bag is empty, so there is nothing to check out yet.</p>
        <Link href="/shop" className="btn btn--solid"><span className="btn__label">Browse the shop</span></Link>
      </div>
    );
  }

  const total = Math.round((subtotal + rate.price) * 100) / 100;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const customer = Object.fromEntries(['firstName', 'lastName', 'email', 'phone', 'dob', 'address1', 'address2', 'city', 'state', 'zip'].map((k) => [k, String(form.get(k) || '')]));
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lines: priced.map(({ line, price }) => ({ slug: line.slug, flavor: line.flavor, qty: line.qty, unitPrice: price })),
          customer,
          shippingRate: rate.id,
        }),
      });
      const json = await res.json();
      if (!json.next) throw new Error(json.message || 'Checkout failed. No order was placed.');
      // Hand off to the hosted page (payment, or the age service asking for an ID photo).
      const f = document.createElement('form');
      f.method = json.next.method;
      f.action = json.next.url;
      Object.entries(json.next.fields as Record<string, string>).forEach(([k, v]) => {
        const i = document.createElement('input');
        i.type = 'hidden'; i.name = k; i.value = v;
        f.appendChild(i);
      });
      document.body.appendChild(f);
      f.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. No order was placed.');
      setBusy(false);
    }
  };

  const summary = (
    <aside className="summary" aria-label="Order summary">
      <h2 className="summary__h">Your order</h2>
      <ul className="summary__lines" role="list">
        {priced.map(({ line: l, price, ok, note }) => (
          <li key={`${l.slug}|${l.flavor}`} className={ok ? '' : 'is-error'}>
            <span className="summary__name">{l.qty} × {l.title}{l.flavor ? <small>{parseFlavor(l.flavor).name}</small> : null}{!ok && <small>{note}</small>}</span>
            <span>{money(price * l.qty)}</span>
          </li>
        ))}
      </ul>
      <dl>
        <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        <div><dt>{rate.label}</dt><dd>{money(rate.price)}</dd></div>
        <div className="summary__total"><dt>Estimated total</dt><dd>{money(total)}</dd></div>
      </dl>
      <p className="summary__note">Sales tax and any state vapor excise tax are added on the payment page where they apply.</p>
      <Link href="/cart" className="link summary__edit">Edit bag</Link>
    </aside>
  );

  if (!enabled) {
    return (
      <div className="checkout">
        <div className="checkout__main">{closed}</div>
        {summary}
      </div>
    );
  }

  return (
    <div className="checkout">
      <form className="checkout__main form" onSubmit={submit}>
        <fieldset disabled={busy}>
          <legend className="form__legend">Shipping details</legend>
          <p className="form__hint">Use your legal name, date of birth and home address. We check them with an age verification service before payment, and the carrier checks ID again at the door.</p>
          <div className="form__grid">
            <Field name="firstName" label="First name" autoComplete="given-name" />
            <Field name="lastName" label="Last name" autoComplete="family-name" />
            <Field name="email" label="Email" type="email" autoComplete="email" />
            <Field name="phone" label="Phone" type="tel" autoComplete="tel" />
            <Field name="dob" label="Date of birth" type="date" autoComplete="bday" />
            <Field name="address1" label="Street address" autoComplete="address-line1" wide />
            <Field name="address2" label="Apartment, suite (optional)" autoComplete="address-line2" required={false} wide />
            <Field name="city" label="City" autoComplete="address-level2" />
            <label className="field">
              <span className="field__label">State</span>
              <select name="state" required autoComplete="address-level1" defaultValue="">
                <option value="" disabled>Choose</option>
                {US_STATES.map(([code, name]) => (
                  <option key={code} value={code} disabled={restrictedStates.includes(code)}>
                    {name}{restrictedStates.includes(code) ? ' (we cannot ship here)' : ''}
                  </option>
                ))}
              </select>
            </label>
            <Field name="zip" label="ZIP code" autoComplete="postal-code" inputMode="numeric" pattern="\d{5}(-\d{4})?" />
          </div>
          <p className="form__hint">An adult 21 or older must sign for the package and show ID on delivery.</p>
          {error && <p className="form__err" role="alert">{error}</p>}
          <button type="submit" className="btn btn--solid" disabled={blocked || busy}>
            <span className="btn__label">{busy ? 'Verifying age…' : 'Verify age and continue to payment'}</span>
          </button>
        </fieldset>
      </form>
      {summary}
    </div>
  );
}

function Field({ name, label, type = 'text', autoComplete, required = true, wide, inputMode, pattern }: {
  name: string; label: string; type?: string; autoComplete?: string; required?: boolean; wide?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; pattern?: string;
}) {
  return (
    <label className={`field${wide ? ' field--wide' : ''}`}>
      <span className="field__label">{label}</span>
      <input name={name} type={type} autoComplete={autoComplete} required={required} inputMode={inputMode} pattern={pattern} />
    </label>
  );
}
