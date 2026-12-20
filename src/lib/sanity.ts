// Read-only Sanity access. The dataset is public: no token, never write from this app.
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '9la5iz9r',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2023-08-01',
};

/** Cached CDN reads for pages (ISR handles freshness). */
export const sanity = createClient({ ...sanityConfig, useCdn: true, perspective: 'published' });

/** Uncached reads for anything money-related (checkout repricing). */
export const sanityLive = createClient({ ...sanityConfig, useCdn: false, perspective: 'published' });

const builder = createImageUrlBuilder({ projectId: sanityConfig.projectId, dataset: sanityConfig.dataset });
export type SanityImageSource = Parameters<typeof builder.image>[0];
export const urlFor = (source: SanityImageSource) => builder.image(source).auto('format');
