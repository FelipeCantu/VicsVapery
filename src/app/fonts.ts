import { Bricolage_Grotesque, Figtree, Yellowtail } from 'next/font/google';

// Display and UI: Bricolage Grotesque (optical size + width axes, so headlines can tighten).
export const bricolage = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz', 'wdth'], variable: '--font-display', display: 'swap' });
// Body text: Figtree, friendly and very legible at 16 to 18 px.
export const figtree = Figtree({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
// Script only for "Saltglass" in the wordmark.
export const yellowtail = Yellowtail({ subsets: ['latin'], weight: '400', variable: '--font-script', display: 'swap', preload: true });
