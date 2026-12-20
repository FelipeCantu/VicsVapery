import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { credits } from '@/data/credits';

export const metadata: Metadata = {
  title: 'About the shop',
  description: "Vic's Vapery is a small vape shop for adults 21+: a short list of disposables and e-liquids from brands we stock and know, sold with real age checks.",
};

export default function About() {
  return (
    <div className="page page--about">
      <div className="about">
        <header className="about__head">
          <h1 className="h1">A short list, kept behind the glass</h1>
          <p className="page__lede">
            Vic’s Vapery is a small shop for adult vapers. We would rather stock a few lines we know well than a wall of everything.
          </p>
        </header>
        <figure className="about__img">
          <Image src="/photos/night-condensation.webp" alt="Condensation beading on a window at night, a street light glowing through it" width={1200} height={1600} sizes="(max-width: 899px) 100vw, 38vw" priority />
        </figure>
        <div className="about__body prose">
          <h2>What’s on the counter</h2>
          <p>Multi-packs of disposables from Elf Bar, Lost Mary, HQD and SnowWolf, and bottled e-liquid from Juice Head. Every product page lists each flavor we carry, its strength and its pack size, so there is no guessing about what arrives.</p>
          <h2>How we sell</h2>
          <p>Only to adults 21 and over. Online orders go through an age verification check before payment and ship with adult signature delivery. In the shop, we check ID at the counter, every time, whatever your age looks like.</p>
          <p>We don’t make health claims about any product and we won’t tell you vaping is good for you. If you have questions about a device, a flavor or an order, ask us.</p>
          <p><Link className="arrow-link" href="/shop"><span className="roll" data-text="See what’s in stock">See what’s in stock</span><span className="arrow" aria-hidden="true">→</span></Link></p>
        </div>
      </div>
      <section className="colophon" id="colophon" aria-labelledby="colophon-title">
        <h2 id="colophon-title" className="h3">Colophon</h2>
        <p>Set in Archivo by Omnibus-Type. Product photos are the shop’s own. Atmosphere photos are free-license, used with thanks:</p>
        <ul>
          {credits.map((c) => (
            <li key={c.file}>
              {c.subject}, by {c.author}. <a className="link" href={c.source} rel="noopener noreferrer" target="_blank">Source</a>, <a className="link" href={c.licenseUrl} rel="noopener noreferrer license" target="_blank">{c.license}</a>.
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
