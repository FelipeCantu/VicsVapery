// Every business fact and all site copy in one place.
// Facts marked `placeholder: true` are NOT confirmed by the owner yet. The site shows them with a
// quiet "coming soon" note instead of inventing a value. Fill in `value` and set `placeholder: false`.

/** The one domain constant. Used for metadata, canonical URLs, sitemap and JSON-LD. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://saltglass-pool-spa.vercel.app').replace(/\/$/, '');

export type Fact = { label: string; value: string; placeholder: boolean };
const known = (label: string, value: string): Fact => ({ label, value, placeholder: false });
const todo = (label: string, value = ''): Fact => ({ label, value, placeholder: true });

const PHONE_DIGITS = '7725550177';

/** A made-up business: the owner's name is invented and 555-01xx numbers are reserved for fiction. */
export const business = {
  name: 'Saltglass Pool & Spa',
  owner: 'Marco Reyes',
  phone: known('Phone', '772-555-0177'),
  tel: `tel:+1${PHONE_DIGITS}`,
  sms: `sms:+1${PHONE_DIGITS}`,
  offer: 'Call today for a free quote',
} as const;

/** Not confirmed yet. Each shows as "coming soon" until the owner fills it in. */
export const pending = {
  /** The 772 area code covers Florida's Treasure Coast, but the owner has not confirmed which cities. */
  serviceArea: todo('Service area', 'Cities and neighborhoods'),
  email: todo('Email'),
  hours: todo('Hours'),
  /** Florida contractor license number, if one applies to the work Marco does. */
  license: todo('Florida license number'),
  insurance: todo('Insurance'),
  pricing: todo('Pricing'),
  yearsInBusiness: todo('Years in business'),
  /** The owner's personal profile. Confirm he wants it linked (or give a business page URL), then set placeholder: false. */
  facebook: todo('Facebook', ''),
} as const;

/** Builds an sms: link with a prefilled message (works on iOS and Android). */
export const smsHref = (body?: string) => (body ? `${business.sms}?&body=${encodeURIComponent(body)}` : business.sms);

export const site = {
  url: SITE_URL,
  name: business.name,
  title: 'Saltglass Pool & Spa | Pool maintenance, cleaning, repair and spa care',
  description:
    'Owner-operated pool service by Marco Reyes in the 772. Maintenance, cleaning, equipment repair and spa care. Call or text 772-555-0177 for a free quote.',
  nav: [
    { href: '/services', label: 'Services' },
    { href: '/service-area', label: 'Service area' },
    { href: '/about', label: 'About Marco' },
  ],
} as const;

export type Service = {
  slug: 'maintenance' | 'cleaning' | 'repair' | 'spa';
  name: string;
  /** One line for lists. */
  line: string;
  title: string;
  description: string;
  intro: string;
  photo: { src: string; small: string; alt: string };
  included: { title: string; text: string }[];
  notes: string[];
  smsText: string;
};

export const services: Service[] = [
  {
    slug: 'maintenance',
    name: 'Maintenance',
    line: 'Regular visits that keep the water balanced and the equipment running.',
    title: 'Pool maintenance plans',
    description: 'Regular pool maintenance visits from Saltglass Pool & Spa: skimming, brushing, vacuuming, water testing, chemical balancing and equipment checks. Call 772-555-0177.',
    intro:
      'A pool in Florida sun and rain changes every week. A maintenance plan means Marco comes by on a set schedule, does the same careful routine every time, and tells you early when something needs attention.',
    photo: { src: '/photos/pool-cover.webp', small: '/photos/pool-cover-900.webp', alt: 'A kidney-shaped pool with a rolled-up blue solar cover on its reel at the edge of a brick deck' },
    included: [
      { title: 'Skim and empty baskets', text: 'Leaves and bugs off the surface, skimmer and pump baskets emptied so water keeps moving.' },
      { title: 'Brush walls, steps and tile', text: 'Brushing loosens algae and film before it can take hold, including the waterline tile.' },
      { title: 'Vacuum the floor', text: 'Settled dirt and debris vacuumed out as needed.' },
      { title: 'Test and balance the water', text: 'Chlorine, pH and alkalinity checked every visit and adjusted so the water stays clear and comfortable.' },
      { title: 'Check the equipment', text: 'A look at the pump, filter pressure, heater and salt cell, with a heads-up if anything sounds or reads wrong.' },
      { title: 'Filter cleaning', text: 'Filters cleaned on a schedule that fits your filter type and how hard the pool works.' },
    ],
    notes: [
      'Visit frequency and what is in each visit are set when Marco quotes your pool.',
      'Plan prices are quoted per pool. Call or text for yours.',
    ],
    smsText: 'Hi Marco, I would like a free quote for a pool maintenance plan.',
  },
  {
    slug: 'cleaning',
    name: 'Cleaning',
    line: 'One-time and catch-up cleans, from a messy week to a pool that turned green.',
    title: 'Pool cleaning',
    description: 'One-time and catch-up pool cleaning from Saltglass Pool & Spa: debris out, brushing, vacuuming, filter cleaning, and green or cloudy water cleared. Call 772-555-0177.',
    intro:
      'After a storm, a long trip, or a stretch when nobody had time, a pool can get away from you fast. Marco does the heavy cleaning and gets the water back to clear, then you decide whether you want regular visits.',
    photo: { src: '/photos/kidney-pool.webp', small: '/photos/kidney-pool-900.webp', alt: 'A clean kidney-shaped backyard pool with clear blue water, a stamped concrete deck and flower beds' },
    included: [
      { title: 'Debris out', text: 'Leaves, branches and storm mess cleared from the water, the floor and the baskets.' },
      { title: 'Full brush and vacuum', text: 'Walls, floor, steps and benches brushed and vacuumed.' },
      { title: 'Tile line', text: 'The scum line at the waterline scrubbed back.' },
      { title: 'Filter cleaned', text: 'A dirty filter undoes a clean pool, so it gets cleaned too.' },
      { title: 'Cloudy or green water', text: 'Testing and treatment to bring algae-green or cloudy water back to clear. Bad cases can take more than one visit.' },
      { title: 'Water balanced', text: 'Chemistry left in a good range so the clean holds.' },
    ],
    notes: [
      'Green-to-clean work depends on how far the water has gone. Marco will tell you what to expect before starting.',
      'Moving in to a house with a neglected pool? This is the place to start.',
    ],
    smsText: 'Hi Marco, I would like a free quote for a pool cleaning.',
  },
  {
    slug: 'repair',
    name: 'Repair',
    line: 'Pumps, filters, heaters and salt cells checked, fixed or replaced.',
    title: 'Pool equipment repair',
    description: 'Pool equipment repair from Saltglass Pool & Spa: pumps, motors, filters, heaters, salt cells and leaks at the equipment pad. Call or text 772-555-0177 for a free quote.',
    intro:
      'When the pump hums but nothing moves, the filter pressure climbs, or the heater stays cold, the water starts to slip within days. Marco finds what is wrong at the equipment pad and tells you the options before he fixes it.',
    photo: { src: '/photos/return-jet.webp', small: '/photos/return-jet-900.webp', alt: 'A strong stream of water from a return jet in the wall of a bright blue pool' },
    included: [
      { title: 'Pumps and motors', text: 'No flow, loud bearings, leaks at the seal, a motor that trips or will not start.' },
      { title: 'Filters', text: 'High pressure, cracked parts, worn grids or cartridges, sand that needs changing.' },
      { title: 'Heaters and heat pumps', text: 'Not heating, error codes, or not turning on.' },
      { title: 'Salt cells', text: 'Cleaning scaled cells, checking output, and replacement when a cell is worn out.' },
      { title: 'Valves, timers and plumbing', text: 'Leaking valves, failed timers and drips at the equipment pad.' },
      { title: 'Straight answers', text: 'Repair or replace, explained in plain words with the price before the work.' },
    ],
    notes: [
      'Some jobs need parts ordered. Marco will say so up front.',
      'Not sure what is wrong? Send a photo or a short video of the equipment pad by text.',
    ],
    smsText: 'Hi Marco, I have a pool equipment problem and would like a quote. Here is what is happening:',
  },
  {
    slug: 'spa',
    name: 'Spa',
    line: 'Care for hot tubs and spas, built-in or standalone.',
    title: 'Spa and hot tub care',
    description: 'Spa and hot tub care from Saltglass Pool & Spa: water balance, filter cleaning, drain and refill, and checks on heaters, jets and pumps. Call 772-555-0177.',
    intro:
      'A spa holds a small amount of very warm water, so it goes off faster than a pool. Marco keeps the water balanced and the filters clean, and looks after built-in spas attached to a pool and standalone hot tubs.',
    photo: { src: '/photos/stone-spa.webp', small: '/photos/stone-spa-900.webp', alt: 'A round in-ground spa with a stone surround and mosaic tile, set in a tropical garden' },
    included: [
      { title: 'Water testing and balance', text: 'Sanitizer, pH and alkalinity checked and adjusted for hot water.' },
      { title: 'Filter cleaning', text: 'Spa filters clog quickly. Clean filters keep the water clear.' },
      { title: 'Drain, clean and refill', text: 'A fresh start when the water gets old, foamy or hard to balance.' },
      { title: 'Jets, heater and pump', text: 'Checks on the parts that make a spa a spa, and repair when something fails.' },
      { title: 'Pool and spa together', text: 'If your spa shares equipment with your pool, both are looked after on the same visit.' },
    ],
    notes: ['Tell Marco the type of spa you have when you call: built-in with the pool, or a standalone hot tub.'],
    smsText: 'Hi Marco, I would like a free quote for spa or hot tub care.',
  },
];

export const steps = [
  { title: 'Call or text', text: 'Tell Marco about your pool or spa and what you need. A photo helps.' },
  { title: 'Free quote', text: 'Marco looks at the job and gives you a clear price. No charge for the quote.' },
  { title: 'Pick a day', text: 'Set a start date, and a regular visit day if you want ongoing service.' },
  { title: 'Clear water', text: 'Marco does the work and keeps you posted on anything that needs attention.' },
];

export type Photo = { file: string; also?: string[]; subject: string; author: string; source: string; license: string; licenseUrl?: string; changes?: string };

/** Mirrors public/credits.json. Free-license photos from Wikimedia Commons and a film from Pexels, used as placeholders until the owner has photos of his own work. */
export const credits: Photo[] = [
  { file: '/film/pool.mp4', also: ['/film/pool-m.mp4', '/film/pool.webp', '/film/pool-m.webp'], subject: 'Man swimming in a home pool, from above (home film)', author: 'African Creator', source: 'https://www.pexels.com/video/top-view-of-a-man-swimming-in-a-luxury-home-pool-15556052/', license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/', changes: 'mirrored, cropped, graded, looped' },
  { file: '/photos/pool-floor.webp', also: ['/photos/pool-floor-900.webp', '/photos/pool-floor-phone.webp'], subject: 'Light reflections on a pool floor (hero still)', author: 'Benoît Prieur', source: "https://commons.wikimedia.org/wiki/File:Reflets_de_la_lumi%C3%A8re_sur_la_surface_d%27une_piscine.JPG", license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', changes: 'cropped, darkened' },
  { file: '/photos/kidney-pool.webp', also: ['/photos/kidney-pool-900.webp'], subject: 'Backyard pool (cleaning)', author: 'Vic Brincat', source: 'https://commons.wikimedia.org/wiki/File:Backyardpool.jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', changes: 'cropped, resized' },
  { file: '/photos/palm-pool.webp', also: ['/photos/palm-pool-900.webp'], subject: 'Backyard pool with palms (home, service area)', author: 'Kgbo', source: 'https://commons.wikimedia.org/wiki/File:The_backyard_with_a_swimming_pool_of_a_house_in_Corinda,_Queensland.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: 'cropped, resized' },
  { file: '/photos/pool-cover.webp', also: ['/photos/pool-cover-900.webp'], subject: 'Pool with a solar cover reel (maintenance)', author: 'SMC at English Wikipedia', source: 'https://commons.wikimedia.org/wiki/File:Poolcover.jpg', license: 'Public domain', changes: 'cropped, resized' },
  { file: '/photos/stone-spa.webp', also: ['/photos/stone-spa-900.webp'], subject: 'Small hot tub (spa)', author: 'Kirt Edblom', source: 'https://commons.wikimedia.org/wiki/File:Small_hot_tub_(8952293354).jpg', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', changes: 'cropped, resized' },
  { file: '/photos/return-jet.webp', also: ['/photos/return-jet-900.webp'], subject: 'Water flowing into a pool (repair)', author: 'Shixart1985', source: 'https://commons.wikimedia.org/wiki/File:Water_flowing_steadily_into_a_vibrant_blue_swimming_pool_during_a_sunny_day.jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', changes: 'cropped, resized' },
  { file: '/photos/still-pool.webp', also: ['/photos/still-pool-900.webp'], subject: 'Backyard pool in a garden (about, quote)', author: 'Kgbo', source: 'https://commons.wikimedia.org/wiki/File:Backyard_swimming_pool_in_Queensland.JPG', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changes: 'cropped, resized' },
];
