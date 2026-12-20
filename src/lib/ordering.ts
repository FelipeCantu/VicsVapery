// The single switch for online ordering. Ordering is on ONLY when both the age verification
// service and the payment provider are fully configured through env vars. While it is off, the
// shop, product pages, cart and checkout summary still work, but checkout shows "Online ordering
// opens soon" and the server refuses every order.
import 'server-only';
import { ageChecker } from './age/agechecker';
import type { AgeVerifier } from './age/types';
import { authorizeNet } from './payments/authorize-net';
import type { PaymentProvider } from './payments/types';

export const paymentProvider: PaymentProvider = authorizeNet;
export const ageVerifier: AgeVerifier = ageChecker;

export function isOrderingEnabled() {
  return paymentProvider.isConfigured() && ageVerifier.isConfigured();
}
