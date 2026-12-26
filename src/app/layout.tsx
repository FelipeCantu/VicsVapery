import type { Metadata, Viewport } from 'next';
import { AgeGate } from '@/components/AgeGate';
import { CartProvider } from '@/components/cart/CartProvider';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Motion } from '@/components/Motion';
import { AGE_COOKIE, site, store } from '@/data/site';
import { archivo } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_US', images: [{ url: '/og.png', width: 1200, height: 630, alt: "Halfmoon Vapor, an online vape shop for adults 21+, wrapped in vapor" }] },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0f1314', colorScheme: 'dark' };

// Before first paint: JS + motion flags, and hide the age gate for visitors who already answered.
const flags = `(function(){var h=document.documentElement;h.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('motion');if(document.cookie.split('; ').some(function(c){return c.indexOf('${AGE_COOKIE}=1')===0}))h.classList.add('age-ok');})()`;

// Online store only: an OnlineStore with a support contact point, no street address or hours.
const contactPoint = {
  '@type': 'ContactPoint',
  contactType: 'customer support',
  url: `${site.url}/contact`,
  areaServed: 'US',
  availableLanguage: 'en',
  ...(store.email.placeholder ? {} : { email: store.email.value }),
  ...(store.phone.placeholder ? {} : { telephone: store.phone.value }),
};
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  name: site.name,
  url: site.url,
  description: site.description,
  logo: `${site.url}/brand/halfmoon-logo.png`,
  ...(store.legalEntity.placeholder ? {} : { legalName: store.legalEntity.value }),
  contactPoint,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="curtain" aria-hidden="true"><div className="curtain__panel" /></div>
        <CartProvider>
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
        </CartProvider>
        <AgeGate />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Motion />
      </body>
    </html>
  );
}
