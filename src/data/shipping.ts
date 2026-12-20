// Shipping rules for nicotine products. The owner must review every value marked TODO.
//
// Context for the owner (not legal advice; confirm with counsel and your carrier):
// - Federal PACT Act: online sellers of vapor products must register with the ATF and the states
//   they ship to, verify age at checkout, use a delivery service that checks ID and collects an
//   adult signature (21+), and file monthly reports.
// - USPS does not carry vapor products for consumers. UPS, FedEx and DHL generally refuse them too,
//   so most shops use a specialist carrier that offers adult signature delivery.
// - Several states ban shipping vapor products to consumers, and some ban flavored products or
//   cap nicotine strength. Fill `restrictedStates` below before ordering is turned on.

export type ShippingRate = { id: string; label: string; price: number; note: string };

export const shipping = {
  /**
   * TODO(owner): two-letter codes of states you will NOT ship to (e.g. state shipping bans,
   * flavor bans, states where you are not registered). Checkout refuses addresses in these states.
   * Left empty on purpose: the owner must decide this with their compliance advisor.
   */
  restrictedStates: [] as string[],

  /** TODO(owner): replace with your carrier's real rates. `placeholder` stays true until then. */
  rates: [
    { id: 'standard', label: 'Adult signature delivery', price: 14.99, note: '3 to 6 business days after the order ships' },
  ] satisfies ShippingRate[],
  placeholder: true,

  /** Every package needs an adult (21+) to sign and show ID at the door. */
  adultSignatureRequired: true,
  minimumAge: 21,

  /** Hard limits the server enforces on every order. */
  maxQtyPerLine: 10,
  maxLines: 20,
} as const;

export const US_STATES: [string, string][] = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
  ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
  ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
  ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
  ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
  ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
];
