import { isQuoteEmailEnabled, quoteText, validateQuote } from '@/lib/quote';

export const dynamic = 'force-dynamic';

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: Request) {
  let raw: Record<string, unknown>;
  try {
    const type = req.headers.get('content-type') || '';
    raw = type.includes('application/json') ? await req.json() : Object.fromEntries((await req.formData()).entries());
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('bad body');
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  // Honeypot: people never see or fill this field. Pretend nothing happened, send nothing.
  if (typeof raw.company === 'string' && raw.company.trim() !== '') return json({ ok: false, error: 'rejected' }, 400);

  const { data, errors } = validateQuote(raw);
  if (Object.keys(errors).length) return json({ ok: false, error: 'invalid', errors }, 422);

  if (!isQuoteEmailEnabled()) {
    return json({ ok: false, error: 'not_configured', message: 'Online requests open soon. Call or text 772-555-0177.' }, 503);
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.QUOTE_FROM_EMAIL || 'Saltglass Pool & Spa website <onboarding@resend.dev>',
      to: [process.env.QUOTE_TO_EMAIL],
      reply_to: data.email || undefined,
      subject: `Quote request: ${data.need} (${data.name})`,
      text: quoteText(data),
    }),
  }).catch(() => null);

  if (!res || !res.ok) return json({ ok: false, error: 'send_failed', message: 'The request did not go through. Please call or text 772-555-0177.' }, 502);
  return json({ ok: true });
}

export function GET() {
  return json({ ok: false, error: 'method_not_allowed' }, 405);
}
