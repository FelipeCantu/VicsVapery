import type { Metadata, Viewport } from 'next';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Motion } from '@/components/Motion';
import { StickyCall } from '@/components/StickyCall';
import { business, pending, services, site } from '@/data/site';
import { bricolage, figtree, yellowtail } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  robots: { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#0B2540', colorScheme: 'light' };

// Before first paint: JS + motion flags, and `is-opening` for the home page's first view of a visit
// (`/?intro` replays it). The timer is a safety net: if the scripts never arrive, the page still opens.
const flags = `(function(){var h=document.documentElement;h.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;h.classList.add('motion');if(location.pathname!=='/'||location.hash)return;try{if(sessionStorage.getItem('sg-opened')&&!/[?&]intro/.test(location.search))return;sessionStorage.setItem('sg-opened','1')}catch(e){return}h.classList.add('is-opening');setTimeout(function(){if(!document.querySelector('.opening.is-live')){h.classList.remove('is-opening');dispatchEvent(new Event('sg:opened'))}},6000)})()`;

// LocalBusiness with what the owner has confirmed: name, phone, owner and services. No address
// (none given) and no areaServed until the service area is confirmed.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${site.url}/#business`,
  name: business.name,
  url: site.url,
  description: site.description,
  telephone: '+1-772-555-0177',
  image: `${site.url}/opengraph-image`,
  founder: { '@type': 'Person', name: business.owner },
  ...(pending.serviceArea.placeholder ? {} : { areaServed: pending.serviceArea.value }),
  ...(pending.email.placeholder ? {} : { email: pending.email.value }),
  ...(pending.facebook.placeholder ? {} : { sameAs: [pending.facebook.value] }),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Pool and spa services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, url: `${site.url}/services/${s.slug}` },
    })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable} ${yellowtail.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel">
            <svg className="curtain__wave" viewBox="0 0 1440 40" preserveAspectRatio="none" focusable="false"><path d="M0 22C120 6 240 6 360 22s240 16 360 0 240-16 360 0 240 16 360 0V40H0z" fill="currentColor" /></svg>
          </div>
        </div>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <StickyCall />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Motion />
      </body>
    </html>
  );
}
