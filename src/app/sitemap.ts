import type { MetadataRoute } from 'next';
import { SITE_URL, services } from '@/data/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/services', ...services.map((s) => `/services/${s.slug}`), '/service-area', '/about', '/quote'];
  return pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : p === '/quote' ? 0.9 : 0.7 }));
}
