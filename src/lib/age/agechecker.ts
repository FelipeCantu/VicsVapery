// Age verification adapter STUB for an AgeChecker.Net / Veratad style service
// (data-match on name + DOB + address, with an ID-upload fallback).
//
// Env vars (see .env.example):
//   AGE_VERIFY_PROVIDER     "agechecker" | "veratad" (informational; pick the matching mapping below)
//   AGE_VERIFY_API_URL      the provider's server-to-server verification endpoint
//   AGE_VERIFY_API_KEY      account key            (server-only secret)
//   AGE_VERIFY_API_SECRET   account secret         (server-only secret)
//
// STATUS: the request/response mapping below is a documented placeholder. Before turning ordering
// on, a developer must replace `toProviderRequest` and `fromProviderResponse` with the exact
// payloads from the provider's API docs and test them in the provider's sandbox. Until then this
// adapter FAILS CLOSED: any response it cannot read as an explicit pass is treated as rejected,
// so no order can reach payment without a verified 21+ result.
//
// Provider notes:
// - AgeChecker.Net: usually runs as a popup on the checkout page that returns a verification UUID;
//   the server then confirms that UUID through their API. If you use that flow, collect the UUID
//   on the client, pass it in AgeCheckInput, and confirm it here instead of sending PII.
// - Veratad (AgeMatch): server-to-server data match; a "PASS" result is the only success.
import type { AgeCheckInput, AgeCheckResult, AgeVerifier } from './types';

const env = () => ({
  url: process.env.AGE_VERIFY_API_URL || '',
  key: process.env.AGE_VERIFY_API_KEY || '',
  secret: process.env.AGE_VERIFY_API_SECRET || '',
});

// TODO(developer): replace with the provider's documented request body.
function toProviderRequest(input: AgeCheckInput, key: string, secret: string) {
  return {
    key,
    secret,
    reference: input.orderId,
    minimum_age: 21,
    person: {
      first_name: input.firstName,
      last_name: input.lastName,
      dob: input.dob,
      address: input.address1,
      city: input.city,
      state: input.state,
      zip: input.zip,
      email: input.email,
      phone: input.phone,
    },
  };
}

// TODO(developer): replace with the provider's documented response fields.
function fromProviderResponse(json: unknown): AgeCheckResult {
  const r = (json || {}) as { status?: string; result?: string; uuid?: string; reference?: string; review_url?: string; reason?: string };
  const ref = r.uuid || r.reference || null;
  const verdict = String(r.status || r.result || '').toLowerCase();
  if ((verdict === 'accepted' || verdict === 'pass' || verdict === 'verified') && ref) return { status: 'verified', reference: ref };
  if ((verdict === 'pending' || verdict === 'review') && ref && r.review_url) return { status: 'needs_review', reference: ref, url: r.review_url };
  return { status: 'rejected', reference: ref, reason: r.reason || 'Age could not be verified' };
}

export const ageChecker: AgeVerifier = {
  id: 'agechecker',

  isConfigured() {
    const e = env();
    return Boolean(e.url && e.key && e.secret);
  },

  async verify(input) {
    const e = env();
    if (!e.url || !e.key || !e.secret) throw new Error('Age verification is not configured');
    const res = await fetch(e.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(toProviderRequest(input, e.key, e.secret)),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Age verification service answered ${res.status}`);
    return fromProviderResponse(await res.json());
  },
};
