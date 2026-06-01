# Audio, screens, mobile & deploy

## Music — `src/audio/engine.ts`

A small Web Audio "iMUSE-lite" engine: a look-ahead scheduler plays synth voices
(pluck / marimba / bass / perc / reed) over a chord progression, in one of three
musical **styles**. No audio files.

**Themes** (`ThemeName`): `town`, `gate`, `title`, `sardana`, `medieval`. Each is
a row in the `THEMES` record:
```ts
town: { bpm: 104, style: 'andalusian', prog: ['Am','G','F','E'],
        scale: [57,59,60,62,64,65,67,69], gain: 0.9 }
```
- `style` picks the instrumentation/feel: `andalusian` (Mediterranean, warm),
  `sardana` (brighter, Catalan-folk), `medieval` (open-fifth drone).
- `prog` is the chord loop; `scale` is the set of MIDI notes melodies pick from;
  `bpm` and `gain` tune pace and loudness.

**To add or retune music:** add a `ThemeName` to the union and a matching
`THEMES` entry, then map rooms to it in `CONFIG.roomTheme` (per-scene music). To
expose it in the in-game **song selector**, add to the `SONGS` list (label →
theme key). The selector defaults to "Automática" (per-room) plus
Mediterránea / Sardana / Medieval.

**API:** `start()`, `setTheme(name)`, `setSong(key)`, `toggleMute()`,
`isMuted()`, and `sfx(name)` where name ∈ `pickup | give | door | win | ui`.
`main.ts` already wires per-room themes and the selector — you mostly just edit
`CONFIG.roomTheme` and (optionally) the `THEMES` table.

**You cannot hear the audio** in a headless session. Don't claim it sounds good
— build it, then ask the user to judge it. Tune `bpm`/`scale`/`prog` based on
their feedback.

## Screens — already built in `main.ts`

You generally don't edit these; you feed them via `CONFIG`:
- **Title** — `drawTitle` renders `CONFIG.titleSmall / title / subtitle /
  credit` over `screens/title.ts` art. Click / Enter / Space starts the game.
- **Settings** (gear icon, top-left, next to the mute speaker) — song selector,
  sound toggle, and Save / Load / Erase with an (i) note explaining saves are
  cookie-like and per-browser.
- **About** (from Settings) — renders `CONFIG.aboutTitle` + `CONFIG.about`
  lines. Keep your copyright / fan-disclaimer here.
- **Endings / transitions** — the `card` arrays you set on hotspots and
  give-rules (see `data-model.md`).

## Saving

`localStorage` under `CONFIG.saveKey` (make it unique per game). Autosaves on
room change, plus manual Save/Load/Erase. State saved: flags + inventory +
current room. It's per-browser and survives reload; a different browser /
private window / cleared storage starts fresh. A PWA install uses the same
`localStorage`, so saves persist there too.

## Mobile & PWA — `index.html` + `main.ts`

Already handled; customise the names only:
- Pointer events (touch), a responsive `fit()` upscale, and a "rotate to
  landscape" prompt on portrait phones.
- Fullscreen-on-start on mobile where the browser allows it.
- **iOS audio** is routed through a `MediaStreamDestination` → `<audio
  id="audiosink">` so it plays on the *media* channel (honouring the volume
  buttons) instead of the ringer, and isn't killed by the silent switch.
- **PWA**: `public/manifest.webmanifest` + apple-mobile-web-app meta + an icon,
  so iOS users can "Add to Home Screen" for real fullscreen (Safari can't force
  it otherwise). A one-time hint banner shows on iOS Safari when not installed.

Per game: edit `index.html` (`<title>`, `apple-mobile-web-app-title`,
`theme-color`), `public/manifest.webmanifest` (name/short_name), and rerun
`scripts/makeicon.py` after editing the icon shape.

## Deploy — GitHub Pages

`.github/workflows/deploy.yml` builds and publishes on every push to `main`. It
sets `BASE_PATH=/<repo>/` automatically so a **project site**
(`https://<user>.github.io/<repo>/`) resolves assets correctly. For a user/root
site (`<user>.github.io`), change it to `/`.

First-time setup (the user does the git/`gh` steps; give them exact commands and
confirm before any push):
1. Create the repo and push.
2. Repo Settings → Pages → Source = **GitHub Actions**.
3. If the first run fails at `configure-pages` with "Get Pages site failed",
   enable Pages via the API once, then re-run the workflow:
   ```bash
   gh api -X POST repos/<owner>/<repo>/pages -f build_type=workflow
   ```

`vite.config.ts` reads `BASE_PATH` for builds and uses `/` in dev, so local
`npm run dev` always works at the root regardless.

## The painted-background swap-seam (advanced, usually skip)

The `Room` type has an optional `bgImage` and `main.ts` will draw it over the
code-drawn `build()`. This exists so a game *could* use AI/photo-painted VGA
backgrounds (via a separate `art-src/` pipeline you'd add). In practice painted
backdrops **clash** with the cartoon code-drawn
sprites unless the sprites are upgraded to match. Default to fully code-drawn art
for cohesion; only reach for `bgImage` if you're also restyling the cast.
