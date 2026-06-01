# Art conventions

The look is **MI2-era VGA**: a 320×200 internal canvas upscaled with
nearest-neighbour (`image-rendering: pixelated`), a small warm palette, ordered
(Bayer) dithering for gradients, chunky outlined sprites, and a hand-built
bitmap font. Everything is drawn with the Canvas 2D API — no image files.

Coordinates everywhere are **internal** pixels: the play area is 320×144, and
the SCUMM panel occupies y=144–200.

## Palette — `src/art/palette.ts`

Pull **every colour** from `P` so scenes stay cohesive. Helpers:

- `css(c: RGB)` → `'rgb(r,g,b)'` for `fillStyle`.
- `mix(a, b, t)` → blend two palette colours.

Add or retune entries per game (a jungle game wants greens; a spooky game wants
desaturated blues), but keep the set small and harmonious. `RGB = [r,g,b]`.

## Dithering — `src/art/dither.ts`

For skies, seas, glows, and any gradient — flat fills look cheap; dithering is
what sells the VGA feel.

- `new Pixels(imageData, w, h)` then `px.set(x, y, color)` — fast per-pixel
  writes into an `ImageData` you `putImageData` once.
- `rampPick(ramp: RGB[], t: 0..1, x, y)` → a Bayer-dithered colour along a
  multi-stop ramp. Use for gradient bands.
- `ditherPick(a, b, t, x, y)` → Bayer dither between two colours by `t`. Use for
  glows/highlights layered over a base.

Sky band recipe (from `plaza.ts`):
```ts
const img = ctx.createImageData(320, 60);
const px = new Pixels(img, 320, 60);
const sky: RGB[] = [P.skyTop, P.skyUpper, P.skyMid, P.skyHorizon];
for (let y = 0; y < 60; y++)
  for (let x = 0; x < 320; x++) px.set(x, y, rampPick(sky, y / 60, x, y));
ctx.putImageData(img, 0, 0);
```

## Bitmap font — `src/art/font.ts`

- `drawText(ctx, text, x, y, color, scale = 1, shadow?, spacing = 1)` — draws
  with a built-in 8-direction outline so it stays legible on any background.
  Pass `P.black` as `shadow` for the outline.
- `textWidth(text, scale, spacing)` — for centring (`x = 160 - textWidth/2`).

**Glyph set:** A–Z, a–z, 0–9, accented vowels `á à é è í ï ó ò ú ü ñ ç`, `¿ ¡ Ï`,
and `. , ! ? - : ( ) · " /`. **Missing:** `«` `»`, em-dash `—`, `&`, `;` —
these render as `?`/blank. Use `"` and `...` instead, or add the glyph to
`font.ts` (each glyph is a small array of pixel rows; copy a similar one).

Scale guide: body text scale 1, headings 2, the title logo word 3–4.

## Sprites — `src/art/actor.ts`

Characters are ~50px tall, drawn **from the feet up** at `(fx, fy)` (feet
centre). Define two local helpers per file:

```ts
function px(ctx, x, y, w, h, c)            // flat rect
function blk(ctx, x, y, w, h, c, o = P.black) // rect with a 1px outline (readable on any bg)
```

Recipe (copy `drawInnkeeper`):
1. `ctx.save()`; if `facing === 'left'` do `ctx.translate(cx*2,0); ctx.scale(-1,1)`
   to mirror, then draw everything facing right.
2. Build bottom-up: legs/boots, torso, arms, neck, head — using `blk` for the
   silhouette so it has a dark edge, `px` for interior shading.
3. For the **player** walk cycle, offset legs/arms by `Math.sin(t*11)` while
   moving and add a 1px idle bob; NPCs can do a tiny `Math.sin(t*1.6)` breathe.
4. `ctx.restore()`.

Keep proportions chunky and features minimal (a 1–2px eye, a shading stripe).
Resist detail — the charm is in the economy. Reference the player `drawActor`
and `drawInnkeeper` side by side to see the pattern.

## Room backgrounds — `src/rooms/*.ts`

`build()` returns a **320×144** canvas (cached once). Layer back-to-front:

1. **Sky / far background** — a dithered gradient band (recipe above) or a flat
   interior wall.
2. **Midground** — buildings, hills, furniture, the silhouette of the setting.
   Give surfaces a 1px lit edge on top and a shadow band at the bottom.
3. **Ground** — a band with a simple repeating texture (cobbles, planks):
   alternate two palette shades on a grid so it reads as a surface, not a fill.
4. **Props & set-pieces** — the fountain, the chest, the forge. These anchor the
   puzzle; make interactable ones visually distinct.

`overlays(ctx, t)` runs every frame over the cached background — use it for
flicker and glows (torch/candle/fire/fountain). Build a `createRadialGradient`
with an alpha that pulses on `Math.sin(t * …)`.

`dynamic(ctx, state, t)` draws **pickable props** that must vanish once taken:
`if (!state.flags.took_coin) drawCoin(ctx)`.

**Fill the whole 320×144.** The engine clears every frame to black before
drawing the cached background, so any region your `build()` leaves untouched
shows up as a black gap (and, before that fix, smeared stale scenery). Start
`build()` with a full-canvas base fill in a sky/ground tone, then layer on top —
never rely on a partial sky band covering the scene.

## Item icons — `src/content/items.ts`

Each icon draws inside a **20×20** slot anchored at `(x, y)`. Keep them bold and
high-contrast — they're tiny in the inventory. Outline silhouettes with a dark
palette colour, add one highlight. See the coin and key in the example.

## Title art — `src/screens/title.ts`

`buildTitleScene()` returns a full **320×200** scene (the title text is drawn
over it from `CONFIG` by `main.ts`). Repaint it for your setting — a skyline, a
jungle canopy, a ship at sea — using the same dithering and palette. Keep the
upper third uncluttered so the logo reads.
