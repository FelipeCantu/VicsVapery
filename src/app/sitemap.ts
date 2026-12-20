import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/data/site';
import { getProducts } from '@/lib/products';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ['', '/shop', '/about', '/contact', '/shipping', '/returns', '/privacy', '/terms'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${SITE_URL}/shop/${p.slug}`, lastModified: p.publishedAt || undefined, changeFrequency: 'weekly' as const, priority: 0.8 })),
  ];
}
