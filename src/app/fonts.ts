import { Archivo } from 'next/font/google';

// One family, two personalities: condensed heavy display (echoes the condensed logo lettering)
// and normal-width text. Archivo's width axis does both from one file.
export const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
