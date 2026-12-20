// Age verification contract. Every online nicotine order must be verified as 21+ against
// commercial records BEFORE payment (PACT Act, plus state law). Delivery adds a second check:
// adult signature with ID at the door (see src/data/shipping.ts).

export type AgeCheckInput = {
  orderId: string;
  firstName: string;
  lastName: string;
  dob: string; // YYYY-MM-DD
  address1: string;
  city: string;
  state: string;
  zip: string;
  email: string;
  phone: string;
};

export type AgeCheckResult =
  /** Verified 21+ by the service. `reference` is stored with the order for audits. */
  | { status: 'verified'; reference: string }
  /** The service needs more from the customer (ID photo upload, selfie). Send them to `url`. */
  | { status: 'needs_review'; reference: string; url: string }
  /** Under 21, mismatched identity, or the service said no. Never fall through to payment. */
  | { status: 'rejected'; reference: string | null; reason: string };

export interface AgeVerifier {
  readonly id: string;
  isConfigured(): boolean;
  /** Must fail closed: throw (or return rejected) whenever the answer is not a clear "verified". */
  verify(input: AgeCheckInput): Promise<AgeCheckResult>;
}

/** Local sanity check before calling the paid service: the stated DOB must already be 21+. */
export function isAdult(dob: string, minAge = 21, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const birth = new Date(Date.UTC(y, mo - 1, d));
  if (birth.getUTCFullYear() !== y || birth.getUTCMonth() !== mo - 1 || birth.getUTCDate() !== d) return false;
  let age = now.getUTCFullYear() - y;
  if (now.getUTCMonth() < mo - 1 || (now.getUTCMonth() === mo - 1 && now.getUTCDate() < d)) age--;
  return age >= minAge && age < 120;
}
