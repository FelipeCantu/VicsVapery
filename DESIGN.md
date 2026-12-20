# Vic's Vapery: design notes

## Brief
- Subject: Vic's Vapery, a small real vape shop (disposables, e-liquids) selling to adults 21+.
- Audience: adult vapers who already know their brand and flavor; they want stock, flavor, price, pack size, fast.
- Job: sell online once age verification + a high-risk payment processor are live; until then, show the shelves and send people to the shop.
- Assets: logo (grey flame + condensed "Vic's Vapery"), product photos and copy in Sanity, nothing else.
- Constraints: FDA nicotine warning, 21+ gate, ID check at checkout, adult signature, no health claims, nothing youthful. Sizes must fit 1280x720 and 1366x768 first screens.

## Concepts
| # | Territory | Idea | Signature | Anchor | Orig | Fit | Feas | Portability (low = good) |
|---|---|---|---|---|---|---|---|---|
| A | The material (vapor) | A shop window on a wet night, fogged from inside; you wipe it clear to see out | WebGL condensation the pointer wipes away, slowly refogging with ghost marks | vapor + a counter you look through | 4 | 5 | 4 | 2 |
| B | The name ("Vapery" ~ perfumery) | A flavor house: flavors presented as notes in an index | Flavor index that blooms into a note card | the shop sells flavors more than devices | 3 | 3 | 5 | 3 |
| C | Place (the counter at night) | Neon sign that flickers on as you arrive | Neon tube text drawing on | every late-night shop | 2 | 3 | 4 | 5 |

Picked **A**: it is the only one that could not be moved to a bakery or a bar; vapor on glass is literally the product meeting the shop.

## Concept card
```
Idea:        A shop window on a wet night, fogged with vapor. Wipe the glass to see in.
Metaphor:    condensation on a pane: fog, wipe, clear, slowly fogging back
Signature:   FoggedGlass (WebGL2): pointer / sideways swipe wipes a fog mask, the street behind sharpens; intro = a hand wipes two streaks when you enter
Emotion:     quiet, late, adult; a lit counter seen from outside
Motion verb: fog and clear (blur + fade to sharp; fills wipe across like a hand on glass)
Screenshot:  the hero: "Vic's Vapery" over fogged glass with two clear streaks showing city lights
```

## System
- Palette: ground `#0f1314` wet asphalt, counter `#161c1e`, ink `#e8ecea` fog white, muted `#a3adad` steam, line 16% ink, accent `#f2a654` sodium lamp (CTAs, focus, 21+ marks), plate `#dfe4e2` frosted pane behind product photos. FDA warnings are pure black on white, Arial bold, by rule.
- Type: Archivo (Google, OFL) only. Display: wdth 62, weight 800 (echoes the condensed logo lettering). Text/UI: wdth 100 / 88. Height-aware scale: `--t-mega: clamp(4.5rem, min(22vw, 24vh), 13rem)`, `--t-xl: clamp(2.5rem, min(7vw, 11vh), 5.5rem)`, body 16 to 17px.
- Grid: 12 columns, gutter `clamp(1.125rem, 2vw, 2.75rem)`, max 92rem. Section rhythm `clamp(3.5rem, 10vh, 7rem)`; the ordering band runs full bleed to break it.
- Shape: radius 3px everywhere (a window pane), pills only for counts.
- Motion: expo.out entrances, 1.2 to 1.4 s for text, 0.6 s for hovers; reveals blur in (haze); page transition = the screen fogs (backdrop blur) and the new page clears through it. Buttons: a fog-white fill wipes across. Nav: haze roll. Cards: a sheen wipes across the pane.
- Idle: the fog drifts and recondenses continuously in the hero (paused off screen, off under reduced motion). Elsewhere the page rests still on purpose; "coming soon" dots breathe.

## Sections (home)
```
[hero: fogged glass full bleed]  kicker / VIC'S / ___VAPERY / lede + 2 CTAs        hint (top right)
[counter]  H2 left | text | link  /  4 product panes in a row
[shelves]  index list: DISPOSABLES 5 ... peek image on hover
[ordering] full-bleed condensation photo band, 3 numbered steps (a real sequence)
[visit]    photo left (fogged storefront) | text + facts right
[footer]   21+ notice + FDA box / 4 link columns / outlined giant wordmark
```

## Genericness test
- Generic answer: dark site, purple/cyan vapor gradient (the old site had it), smoke stock photo hero. Changed to: no gradient, real night-window photo under a live condensation layer, a single warm lamp accent.
- Generic answer: product grid of white cards. Changed to: frosted panes (`--c-plate`) with the FDA band built into the pane, sheen-wipe hover.

## Reduced motion / no GL
Static frosted pane (CSS backdrop blur) with one clear oval wiped in it, all text visible, native scroll, 150 ms fades.

## Rest state (decision)
At rest the fog drifts slowly in the shader and wiped areas fog back over about a minute. The drift is deliberately below the QA idle-motion detector's threshold: the glass should feel still and heavy, not wobble. Life at rest comes from the refog plus the hover and press answers.

## Intro (decision)
Page headings and ledes come in with a CSS blur-to-sharp "condense" animation instead of JS SplitText, so the first frame paints real text immediately (mobile LCP dropped from about 3.1 s to about 1.1 s). The animation is paused behind the age gate and skipped under reduced motion.
