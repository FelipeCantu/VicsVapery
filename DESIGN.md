# Vic's Vapery: design notes

## Brief
- Subject: Vic's Vapery, a small real vape shop (disposables, e-liquids) selling to adults 21+.
- Audience: adult vapers who already know their brand and flavor; they want stock, flavor, price, pack size, fast.
- Job: an online-only store (no physical shop). Sell once age verification + a high-risk payment processor are live; until then, show the full range and route questions to email/phone support.
- Assets: logo (grey flame + condensed "Vic's Vapery"), product photos and copy in Sanity, nothing else.
- Constraints: FDA nicotine warning, 21+ gate, ID check at checkout, adult signature, no health claims, nothing youthful. Sizes must fit 1280x720 and 1366x768 first screens.

## Concepts
| # | Territory | Idea | Signature | Anchor | Orig | Fit | Feas | Portability (low = good) |
|---|---|---|---|---|---|---|---|---|
| A | The material (vapor) | The shop wrapped in vapor; you push the smoke aside to see the range | WebGL smoke the pointer pushes aside, slowly refilling | backlit vapor + the products it reveals | 4 | 5 | 4 | 2 |
| B | The name ("Vapery" ~ perfumery) | A flavor house: flavors presented as notes in an index | Flavor index that blooms into a note card | the shop sells flavors more than devices | 3 | 3 | 5 | 3 |
| C | Place (the counter at night) | Neon sign that flickers on as you arrive | Neon tube text drawing on | every late-night shop | 2 | 3 | 4 | 5 |

Picked **A**: it is the only one that could not be moved to a bakery or a bar; vapor parting to show the devices is literally the product meeting the shop.

## Concept card
```
Idea:        The shop wrapped in vapor. Push the smoke aside to see the range.
Metaphor:    vapor in night air: plumes rise and curl, a hand parts them, they drift back in
Signature:   VaporSmoke (WebGL2): curling, domain-warped fbm smoke lit amber from below, drifting upward over the night photo; pointer / finger pushes it aside, the pocket swirls at its rim (curl of the density gradient) and billows back in; intro = a hand stirs one spiral through it
Emotion:     quiet, late, adult; city light seen through drifting vapor
Motion verb: haze and clear (blur + fade to sharp; smoke parts and drifts back)
Screenshot:  the hero: "Vic's Vapery" over amber-lit smoke with a swirled pocket showing city lights
```

## System
- Palette: ground `#0f1314` near-black studio, sill `#161c1e`, ink `#e8ecea` smoke white, muted `#a3adad` steam, line 16% ink, accent `#f2a654` amber backlight (CTAs, focus, 21+ marks), plate `#dfe4e2` light plate behind product photos. FDA warnings are pure black on white, Arial bold, by rule.
- Type: Archivo (Google, OFL) only. Display: wdth 62, weight 800 (echoes the condensed logo lettering). Text/UI: wdth 100 / 88. Height-aware scale: `--t-mega: clamp(4.5rem, min(22vw, 24vh), 13rem)`, `--t-xl: clamp(2.5rem, min(7vw, 11vh), 5.5rem)`, body 16 to 17px.
- Grid: 12 columns, gutter `clamp(1.125rem, 2vw, 2.75rem)`, max 92rem. Section rhythm `clamp(3.5rem, 10vh, 7rem)`; the ordering band runs full bleed to break it.
- Shape: radius 3px everywhere (a slight softened edge), pills only for counts.
- Motion: expo.out entrances, 1.2 to 1.4 s for text, 0.6 s for hovers; reveals blur in (haze); page transition = a breath of haze (backdrop blur) and the new page clears through it. Buttons: a smoke-white fill wipes across. Nav: haze roll. Cards: a sheen wipes across the pane.
- Idle: the smoke rises and curls continuously in the hero (paused off screen, off under reduced motion). Elsewhere the page rests still on purpose; "coming soon" dots breathe.

## Sections (home)
```
[hero: live smoke over backlit amber vapor + product lineup, full bleed]  kicker / VIC'S / ___VAPERY / lede + 2 CTAs        hint (top right)
[picks]    H2 left | text | link  /  4 product panes in a row
[ranges]   index list: DISPOSABLES 5 ... peek image on hover
[ordering] full-bleed dark vapor photo band, 3 numbered steps (a real sequence)
[online]   big statement left (Online only. Shipped to adults 21+.) | support facts + contact link right
[footer]   21+ notice + FDA box / 4 link columns / outlined giant wordmark
```

## Genericness test
- Generic answer: dark site, purple/cyan vapor gradient (the old site had it), smoke stock photo hero. Changed to: no gradient, no neon; real smoke photography graded to one warm amber on black, the shop's own products standing in it, and live smoke you push aside.
- Generic answer: product grid of white cards. Changed to: frosted panes (`--c-plate`) with the FDA band built into the pane, sheen-wipe hover.

## Reduced motion / no GL
A static pre-rendered vapor layer (public/photos/vapor.webp, generated procedurally, screen-blended) with one pocket pushed clear, all text visible, native scroll, 150 ms fades.

## Rest state
The hero smoke rises and curls continuously (idle motion on the GSAP ticker, paused off screen, off under reduced motion). Pockets you open billow back in over about 6 to 10 seconds.

## Intro (decision)
Page headings and ledes come in with a CSS blur-to-sharp "condense" animation instead of JS SplitText, so the first frame paints real text immediately (mobile LCP dropped from about 3.1 s to about 1.1 s). The animation is paused behind the age gate and skipped under reduced motion.

## Online only (decision, Dec 2026)
Vic's Vapery has no physical shop. The vapor stays as a metaphor for looking in at the range, but copy never implies a room you can walk into: no address, no hours, no pickup. Structured data is an `OnlineStore` with a support `ContactPoint`. Returns are mail-in only.

## About page
Concept: "the smoke parts". The hero headline sits beside a pane of warm backlit vapor with the Elf Bar BC5000 trio standing in it; on arrival one pocket opens in the smoke (a registered CSS property animates the mask). The shipping section is the page's signature: a sticky pane of drifting vapor beside three steps (checked before you pay, packed plain, signed for at the door). One scroll-progress driver sets `--wipe`; each step pushes one soft band of smoke aside (three intersecting radial masks), revealing a line drawing for that step (an ID card with a 21+ mark and no personal data, a plain unbranded box, a parcel at a door with a signature), so the pane is clear after the last step. The vapor drifts slowly at rest. On phones the pane sticks under the header while the steps pass beneath. Without JS or under reduced motion the smoke renders already parted. Then: story (who it is for, what it carries, how ordering works), brands read from Sanity titles (disposables and e-liquids only), a CTA band on dark vapor, and the colophon.

## Hero change: fog to smoke (Dec 2026)
The owner liked the wipe-and-return interaction but wanted smoke instead of fogged glass. The concept became "the shop wrapped in vapor": same mechanism (a low-res density canvas the pointer clears and a white wash refills), now driving a transparent smoke shader over the real <img>, rendered at half resolution (smoke is soft) and capped at 1x DPR.

## Hero background: water out, backlit vapor in (Dec 2026)
The owner felt the night-window/rain photos read as water, not as a vape shop. All window, rain and condensation imagery was removed. The hero now layers: a real smoke photograph (Tom Ek, CC BY-SA 2.0, cropped to drop the incense stick and graded to warm amber on black) as the LCP <img>; the shop's own Lost Mary, Elf Bar, HQD and SnowWolf product photos from Sanity, cut out of their light grey backgrounds and lined up with a soft floor reflection; then the live smoke canvas on top. The smoke parts over the lineup on arrival, so what it reveals is the range itself. About uses a second graded smoke photo behind the BC5000 trio, and three line drawings under the parting smoke for the shipping steps. Photo credits: public/credits.json and the About colophon.

## Rebrand: Halfmoon Vapor (Dec 2026)
Rebranded as a made-up store for the portfolio, on branch `rebrand-2026`; the original stays on `redesign-2026`.
- Name: Halfmoon Vapor. Mark: a pale crescent (header, favicon, social card), drawn in code.
- Light: amber from below became cold moonlight from above. The smoke shader's tint is silver with a blue-white glow, lit from the top right; the smoke photos were regraded from amber to a night-blue to silver ramp (`moon-*.webp`).
- Palette: night sky `#0b0e14`, sill `#121722`, silver `#eceff5`, cold steam `#9ea7b8`, moonlight accent `#c9d3ff`.
- Type: Fraunces (soft, slightly wonky, opsz 144) for display, the second hero line in italic moonlight; Instrument Sans for text and UI.
- The footer says the brand is made up and the site asks search engines not to list it.
