import type { PortableTextBlock } from '@portabletext/react';
import { sanity, sanityLive, urlFor } from './sanity';

/** Sanity document types that hold products, mapped to the shop's three categories. */
export const CATEGORIES = {
  disposablepost: { id: 'disposables', label: 'Disposables' },
  eliquidpost: { id: 'e-liquids', label: 'E-liquids' },
  post: { id: 'more', label: 'More' },
} as const;
export type SanityProductType = keyof typeof CATEGORIES;
export type CategoryId = (typeof CATEGORIES)[SanityProductType]['id'];
export const CATEGORY_LIST = Object.values(CATEGORIES);

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: CategoryId;
  categoryLabel: string;
  price: number | null;
  inStock: boolean;
  flavors: string[];
  image: { src: string; width: number; height: number; lqip?: string } | null;
  body: PortableTextBlock[];
  /** Plain-text first paragraph, for cards and meta descriptions. */
  summary: string;
  publishedAt: string | null;
};

type Raw = {
  _id: string;
  _type: SanityProductType;
  title?: string | null;
  slug?: string | null;
  price?: number | null;
  inStock?: boolean | null;
  flavors?: (string | null)[] | null;
  mainImage?: { asset?: { _ref?: string } } | null;
  dims?: { width: number; height: number } | null;
  lqip?: string | null;
  body?: PortableTextBlock[] | null;
  text?: string | null;
  publishedAt?: string | null;
};

const TYPES = Object.keys(CATEGORIES) as SanityProductType[];
const PROJECTION = `{
  _id, _type, title, "slug": slug.current, price, inStock, flavors, mainImage, publishedAt, body,
  "dims": mainImage.asset->metadata.dimensions{width, height},
  "lqip": mainImage.asset->metadata.lqip,
  "text": pt::text(body)
}`;

// Body copy that is obviously a CMS test entry is not shown to customers.
const PLACEHOLDER_COPY = /lorem ipsum|hello world|something for something/i;

function normalize(r: Raw): Product | null {
  const slug = r.slug?.trim();
  const title = r.title?.trim();
  if (!slug || !title) return null;
  const cat = CATEGORIES[r._type];
  const text = (r.text || '').trim();
  const usable = text.length >= 40 && !PLACEHOLDER_COPY.test(text);
  return {
    id: r._id,
    slug,
    title,
    category: cat.id,
    categoryLabel: cat.label,
    price: typeof r.price === 'number' && Number.isFinite(r.price) && r.price > 0 ? r.price : null,
    inStock: r.inStock !== false,
    flavors: (r.flavors || []).map((f) => (f || '').trim()).filter(Boolean),
    image: r.mainImage?.asset?._ref
      ? {
          src: urlFor(r.mainImage).url(),
          width: r.dims?.width || 1200,
          height: r.dims?.height || 1200,
          lqip: r.lqip || undefined,
        }
      : null,
    body: usable ? r.body || [] : [],
    summary: usable ? text.split(/\n+/).find((l) => l.trim().length > 30)?.trim().slice(0, 220) || '' : '',
    publishedAt: r.publishedAt || null,
  };
}

const ORDER = ['disposables', 'e-liquids', 'more'];
const sort = (list: Product[]) =>
  list.sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || a.title.localeCompare(b.title));

/** All products for pages. Cached through ISR (the route's revalidate decides freshness). */
export async function getProducts(): Promise<Product[]> {
  try {
    const raw = await sanity.fetch<Raw[]>(`*[_type in $types && !(_id in path("drafts.**"))]${PROJECTION}`, { types: TYPES }, { next: { revalidate: 300, tags: ['sanity'] } });
    return sort(raw.map(normalize).filter((p): p is Product => p !== null));
  } catch (e) {
    console.error('Sanity fetch failed', e);
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) || null;
}

/** Uncached, authoritative lookup for checkout. Throws if Sanity is unreachable (fail closed). */
export async function getProductsLive(slugs: string[]): Promise<Product[]> {
  const raw = await sanityLive.fetch<Raw[]>(
    `*[_type in $types && slug.current in $slugs && !(_id in path("drafts.**"))]${PROJECTION}`,
    { types: TYPES, slugs },
    { cache: 'no-store' },
  );
  return raw.map(normalize).filter((p): p is Product => p !== null);
}

/** Price shown everywhere: one formatter. */
export const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

/** Flavor strings in Sanity carry pack size and strength ("10 Pack Grape Ice 50MG 13ml"). */
export function parseFlavor(f: string) {
  const pack = f.match(/^(\d+)\s*Pack\s+/i);
  const spec = f.match(/\s+(\d+\s*MG)\s+([\d.]+\s*ml)\s*$/i);
  let name = f;
  if (pack) name = name.slice(pack[0].length);
  if (spec) name = name.slice(0, name.length - spec[0].length);
  return {
    name: name.trim() || f,
    pack: pack ? Number(pack[1]) : null,
    strength: spec ? spec[1].replace(/\s+/g, '').toLowerCase() : null,
    volume: spec ? spec[2].replace(/\s+/g, '') : null,
  };
}

/** Shared facts across all flavors of a product (pack size, strength, volume), if consistent. */
export function productSpecs(p: Product) {
  const parsed = p.flavors.map(parseFlavor);
  const same = <K extends 'pack' | 'strength' | 'volume'>(k: K) => {
    const v = parsed[0]?.[k];
    return v != null && parsed.every((x) => x[k] === v) ? v : null;
  };
  const puffs = p.title.match(/([\d,]+)\s*puff/i)?.[1]?.replace(/,/g, '');
  return { pack: same('pack'), strength: same('strength'), volume: same('volume'), puffs: puffs ? Number(puffs) : null };
}

/** Brand names, read from product titles (Sanity has no brand field). Only disposables and e-liquids. */
const BRAND_RULES: [RegExp, string][] = [
  [/^elf ?bar/i, 'Elf Bar'],
  [/^lost ?mary/i, 'Lost Mary'],
  [/^hqd/i, 'HQD'],
  [/^snow ?wolf/i, 'SnowWolf'],
  [/^juice ?head/i, 'Juice Head'],
];
export type Brand = { name: string; count: number; flavors: number; categories: string[]; href: string };
export function brandOf(title: string) {
  for (const [re, name] of BRAND_RULES) if (re.test(title)) return name;
  const w = title.trim().split(/\s+/)[0] ?? title;
  return w.charAt(0).toUpperCase() + w.slice(1);
}
export function getBrands(products: Product[]): Brand[] {
  const map = new Map<string, Brand>();
  for (const p of products) {
    if (p.category === 'more') continue;
    const name = brandOf(p.title);
    const b = map.get(name) ?? { name, count: 0, flavors: 0, categories: [], href: `/shop?c=${p.category}` };
    b.count += 1;
    b.flavors += p.flavors.length;
    if (!b.categories.includes(p.categoryLabel)) b.categories.push(p.categoryLabel);
    map.set(name, b);
  }
  return [...map.values()];
}
