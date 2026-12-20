// All store facts and site copy in one place. Vic's Vapery is an online store only: there is no
// physical shop, so there is deliberately no street address or opening hours here.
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
  /** Support line for order and product questions. */
  phone: todo('Support phone'),
  /** Support inbox; shown as a mailto link once filled in. */
  email: todo('Support email'),
  /** How fast a person replies, e.g. 'Within one business day'. */
  responseTime: todo('Reply time'),
} as const;

export const site = {
  url: SITE_URL,
  name: store.name,
  title: "Vic's Vapery | Online vape shop for adults 21+",
  description:
    "An online vape shop for adults 21+: Elf Bar, Lost Mary, HQD, SnowWolf and Juice Head, age verified at checkout and signed for on delivery.",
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
