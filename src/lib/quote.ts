// Free quote requests. Online sending turns on only when an email provider is configured:
//   RESEND_API_KEY   API key from resend.com (a verified sending domain is needed for QUOTE_FROM_EMAIL)
//   QUOTE_TO_EMAIL   where requests go (Marco's inbox)
//   QUOTE_FROM_EMAIL optional sender, defaults to Resend's test sender
// Without them the API answers 503 "not_configured" and the form offers a prefilled text message instead.

export const isQuoteEmailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.QUOTE_TO_EMAIL);

export const WATER = ['Pool', 'Spa or hot tub', 'Pool and spa'] as const;
export const NEEDS = ['Maintenance plan', 'One-time cleaning', 'Green or cloudy water', 'Equipment repair', 'Spa care', 'Not sure yet'] as const;

export type QuoteInput = { name: string; phone: string; email: string; water: string; need: string; message: string };
export type QuoteErrors = Partial<Record<keyof QuoteInput, string>>;

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');

/** Shared by the browser (instant feedback) and the server (the check that counts). */
export function validateQuote(raw: Record<string, unknown>): { data: QuoteInput; errors: QuoteErrors } {
  const data: QuoteInput = {
    name: clean(raw.name, 80),
    phone: clean(raw.phone, 30),
    email: clean(raw.email, 120),
    water: clean(raw.water, 40),
    need: clean(raw.need, 40),
    message: clean(raw.message, 2000),
  };
  const errors: QuoteErrors = {};
  if (data.name.length < 2) errors.name = 'Please enter your name.';
  const digits = data.phone.replace(/\D/g, '');
  if (!(digits.length === 10 || (digits.length === 11 && digits.startsWith('1')))) errors.phone = 'Please enter a 10-digit phone number.';
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = 'That email address does not look right. It is optional, so you can leave it empty.';
  if (!(WATER as readonly string[]).includes(data.water)) errors.water = 'Please choose pool, spa, or both.';
  if (!(NEEDS as readonly string[]).includes(data.need)) errors.need = 'Please choose the service you need.';
  return { data, errors };
}

export const quoteText = (d: QuoteInput) =>
  [`Free quote request for Saltglass Pool & Spa`, `Name: ${d.name}`, `Phone: ${d.phone}`, d.email ? `Email: ${d.email}` : '', `Water: ${d.water}`, `Needs: ${d.need}`, d.message ? `Details: ${d.message}` : '']
    .filter(Boolean)
    .join('\n');
