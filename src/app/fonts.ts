import { Fraunces, Instrument_Sans } from 'next/font/google';

// Halfmoon Vapor: a soft, slightly wonky serif for display (the curve of a crescent, set at night)
// and a quiet grotesk for text and UI. Instrument Sans keeps a width axis, so the UI stays a touch narrow.
export const fraunces = Fraunces({ subsets: ['latin'], axes: ['SOFT', 'WONK', 'opsz'], variable: '--font-fraunces', display: 'swap' });
export const instrument = Instrument_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-instrument', display: 'swap' });
