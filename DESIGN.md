# Saltglass Pool & Spa: design notes

## Brief
- Subject: Saltglass Pool & Spa, an owner-operated pool service run by Marco Reyes. Phone 772-555-0177.
- Services (from the original brief): maintenance, cleaning, repair, spa. Offer: free quote.
- Audience: homeowners with a pool or spa in the 772 area code (Treasure Coast, Florida); cities not
  confirmed. They want one trustworthy person who shows up and keeps the water clear.
- Job: get a call or a text. Every page has the phone number within one tap.
- Unknowns (service area, email, hours, license, insurance, prices, years, reviews, Facebook) live in
  `src/data/site.ts` as `placeholder: true` and render as "coming soon", never invented.
- Scale: a local service business. Real craft in type, layout, imagery, one signature moment.

## Concepts considered
| # | Territory | Idea | Signature | Anchor | Orig | Fit | Feas | Port (low=good) |
|---|---|---|---|---|---|---|---|---|
| A | The material | **Clear to the floor**: the site is the view down into a well-kept pool at noon. Light nets (caustics) dance on the tiled floor; your pointer or finger drops ripples that bend the light. | WebGL caustics on pool tile, pointer ripples | Clear water is literally the product Marco sells | 4 | 5 | 4 | 2 |
| B | Process metaphor | Clean vs green: scroll turns a green pool blue | scroll-scrubbed color/clarity shader | Cleaning service | 3 | 4 | 4 | 3 |
| C | Name / flyer | The waterline tile band from the flyer becomes a running "waterline" through the site | tile band that fills like a pool | The flyer's tile pattern and wave | 3 | 4 | 5 | 3 |

Picked **A**, with C's waterline tile band as the section seam: A is the product itself (clear water you
can see the floor through), and C ties it to the owner's own flyer.

## Concept card
```
Idea:        Clear to the floor: the site looks down into a pool Marco takes care of.
Metaphor:    A residential pool at midday: deep blue water, a mosaic tile waterline, white coping, deck.
Signature:   Hero water surface (WebGL) throwing caustic light on the pool floor; the pointer or a finger
             drops ripples that bend the light. Still fallback: a graded photo of real caustics.
Emotion:     Cool, calm, clear. "That's what my pool should look like."
Motion verb: Fill and settle. Things rise like a water level and settle flat.
Screenshot:  The hero at 1366: deep blue water with light nets, "Clear water, every visit." and the
             phone number as a big white button, the mosaic waterline under it.
```

## Art direction
Palette (roles):
- `--c-deck` #F6F8F7 coping white (ground)
- `--c-ink` #0B2540 deep end navy (text, dark sections)
- `--c-muted` #4A5F72 (7.0:1 on deck)
- `--c-line` #D3E0E6
- `--c-blue` #1667C2 flyer blue (links, focus, primary on light) 5.6:1 on deck
- `--c-aqua` #8FE3EE light aqua (accent on dark only; never text on light)
- `--c-water` #0A3D6E hero water base

Type: Bricolage Grotesque (Google, variable opsz/wdth/wght) for display and UI; Figtree for body text.
Yellowtail (Google) only for the script "Saltglass" in the wordmark. No other script use.
Display tracking -0.02 to -0.035em; leading 0.95 to 1.05. Body 16 to 18 px, 1.55 leading.
Height-aware clamps: display sizes are min(vw, vh) so the heading and call button fit at 1280x720.

Grid: 12 columns, gutter clamp(1.125rem..2.5rem), max 84rem. Text aligns to column 1; images bleed to
the right edge on alternating sections.

Shape: radius 6px on buttons and images (pool tile corners are softened, not round). Pills nowhere.

Waterline: a 10 px mosaic tile band (two rows of small squares in blue tones) marks where water meets
the deck: under the hero, at the top of the footer, on the 404.

Motion language: ease `expo.out` for entrances, `expo.inOut` for the curtain. Reveals rise like a water
level (clip from the bottom plus 12 px lift). Page transition: the water fills the screen from the
bottom with a gentle wave edge, then drains down. CTA hover: the fill rises from the bottom like a level
(water filling a button). Nav hover: a small wave underline draws in. Arrows nudge.

Idle: the film plays and the drop breathes on the GSAP ticker, paused off screen, off
under reduced motion. The rest of the site is still at rest by decision; hovers carry the life.

## Composition plan
```
HOME
[header: wordmark | Services Service-area About | Call 772-555-0177]
[HERO water (GL) ---------------------------------------------]
[ kicker: Pool service · Serving the 772                       ]
[ H1  Clear water, every visit.                               ]
[ lede                                                         ]
[ (Call 772-555-0177)  (Text Marco)   Free quotes               ]
[== mosaic waterline ==========================================]
[deck: 4 services as an index row: Maintenance / Cleaning / Repair / Spa, each with one line]
SPLIT  big photo left bleeding | "What a weekly visit looks like" checklist right
STEPS  How it works: 4 numbered steps on a horizontal line (a real sequence)
BAND   Owner-operated: Marco's note (dark navy section, palm photo)
AREA   Serving the 772 (placeholder treatment) + call
CTA    big phone number set in display type

SERVICES overview: H1, 4 rows alternating image/text, each linking to its page
SERVICE page: hero photo + title, "What's included" list in two columns, "Good to know", call band
SERVICE AREA: H1, honest note, what to tell Marco when you call
ABOUT: Marco, how he works (facts only), colophon/credits
QUOTE: form left, call/text card right
404: water hero: "This page drained."
```

## Genericness test
- A generic model would ship a stock-photo hero with a centered headline and three equal cards.
  Changed: the hero is the water itself with a live, touchable surface; services sit on the "deck" as a
  four-item index row, not cards; sections are seamed by the flyer's tile waterline.
- Generic copy ("crystal clear oasis", "elevate your backyard") is banned; copy names real tasks.

## One drop (home page, December 2026)
Felipe asked for the level of the ModeSavvy opening, with an idea that belongs to a pool. The home page follows one drop of water:
1. **Opening** (`Opening.tsx`, once per visit, `/?intro` replays it): a glass drop with the pool inside it hangs over deep
   water while "Saltglass" writes itself across. The drop falls and its splash opens the film. Any click, key or scroll skips ahead.
2. **Film** (`PoolFilm.tsx`): a real backyard pool from above. Ripples follow the pointer or finger, only in the water.
3. **Wash** (`DropLayer.tsx`): scrolling shrinks the film into the "regular visit" frame while a wave climbs the screen and drains.
4. **Drop** (`DropLayer.tsx`): one drop stays behind, travels down the page behind the text (`data-drop` marks its stops),
   fills the four steps, and lands in the last section, which fills into a bright shallow pool.

Every position comes from scroll, so it runs backwards. Reduced motion and no JavaScript get the still picture, the
visit photo and a plain aqua last section. No custom cursor, on purpose. The older caustics hero (`PoolWater.tsx`) now serves the 404 page.
