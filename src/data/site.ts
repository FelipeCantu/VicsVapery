// All store facts and site copy in one place.
// Anything marked `placeholder: true` is NOT real yet: the owner must supply it before launch.
// The site shows those fields with a quiet "details coming soon" treatment instead of inventing them.

/** The one domain constant. Used for metadata, canonical URLs, sitemap and JSON-LD. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://vics-vapery.vercel.app').replace(/\/$/, '');

export type Fact = { value: string; placeholder: boolean };
const todo = (hint: string): Fact => ({ value: hint, placeholder: true });

export const store = {
  name: "Vic's Vapery",
  short: "Vic's",
  /** Legal entity that operates the store (e.g. "Vic's Vapery LLC"). */
  legalEntity: todo('Legal business name'),
  /** State tobacco / vapor retailer license or permit number. */
  licenseNumber: todo('Retailer license number'),
  address: {
    street: todo('Street address'),
    city: todo('City'),
    region: todo('State'),
    postal: todo('ZIP'),
  },
  phone: todo('Phone number'),
  email: todo('Order and support email'),
  hours: todo('Opening hours'),
} as const;

export const site = {
  url: SITE_URL,
  name: store.name,
  title: "Vic's Vapery | Disposables and e-liquids for adults 21+",
  description:
    "Disposables and e-liquids from Elf Bar, Lost Mary, HQD, SnowWolf and Juice Head. Adults 21+ only, ID verified at checkout.",
  nav: [
    { href: '/shop', label: 'Shop' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ],
  legal: [
    { href: '/shipping', label: 'Shipping & age verification' },
    { href: '/returns', label: 'Returns' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
  ],
} as const;

/** FDA required statement (21 CFR 1143.3). Do not edit the wording. */
export const NICOTINE_WARNING = 'WARNING: This product contains nicotine. Nicotine is an addictive chemical.';

export const AGE_COOKIE = 'vv_age_ok';
export const AGE_COOKIE_DAYS = 30;

export const hasAnyPlaceholder = (...facts: Fact[]) => facts.some((f) => f.placeholder);
