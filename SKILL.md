---
name: pointclick-adventure
description: >-
  Build a complete, playable point-and-click adventure mini-game in the classic
  90s LucasArts / Monkey Island 2 VGA style — from a story the user gives you.
  Use this skill WHENEVER the user wants to make, build, or spin off a game,
  mini-game, adventure game, point-and-click, "SCUMM"-style game, or a Monkey
  Island / LucasArts-style game, OR says "turn this story into a game", even if
  they don't name the style. Also use it to add rooms, puzzles, characters, or
  episodes to a game already built with pointclick-kit. The output is a
  TypeScript + Canvas web game (code-drawn pixel art, synthesized music, mobile
  + PWA, GitHub Pages deploy) that the user can play and share.
---

# Point-and-click adventure builder

You turn a **story** (and optional reference images for mood) into a finished,
winnable point-and-click adventure in the Monkey Island 2 VGA style: 320×200,
dithered painterly pixel art, the 9-verb SCUMM interface, adaptive Web Audio
music, save games, and mobile/PWA support. **Everything is code-drawn** — there
are no image or audio asset files, so you author the whole game in TypeScript.

This is built on **pointclick-kit**, a ready-made engine + example game bundled
with this skill at:

```
~/.claude/skills/pointclick-adventure/kit
```

The kit ships a small finished example game (a plaza + an inn, with a
coin→innkeeper→key→chest puzzle) — read it as your reference for how a complete
game is structured.

The engine is generic and you rarely touch it. A game is almost entirely
**content**: a config file, room files, items, dialogues, and sprites. Your job
is to design a coherent puzzle and express it in that content.

## Workflow

Work through these phases. Don't over-plan on paper — scaffold early and verify
often, because a running game tells you more than a design doc.

### 1. Understand the story and design the puzzle

Read what the user gave you. Extract: setting & tone, the protagonist's goal,
the locations (→ rooms), the characters (→ NPCs), and the obstacle between the
player and the goal (→ the puzzle chain).

Then design a **puzzle chain**. This is the heart of the genre and the thing
most worth getting right:

- The classic shape is **lock-and-key**: the goal is locked; opening it needs
  item(s); each item has a *source* (pick it up, or get it from an NPC) and the
  source may itself be gated by another item. Chain 2–4 of these.
- **Every item has a source and a sink.** No item the player can't obtain; no
  item with no use. No dead ends — the player should always have a next step.
- NPCs give hints in dialogue that point at the next link, without handing over
  the answer. The friction is the fun.
- Keep episode 1 small: 2–4 rooms, 1 main chain, a satisfying ending card. You
  can always add rooms/episodes later (the engine supports room→room
  transitions and multi-key finales).

Sketch the chain as a few lines (e.g. *"coin (plaza floor) → give to innkeeper →
key → opens chest = win"* — that's literally the shipped example) and confirm
the shape with the user if the story is ambiguous. Otherwise proceed.

### 2. Scaffold

Copy the bundled kit to a new folder named for the game (build it wherever the
user likes — their home, the current directory, etc.):

```bash
SRC="$HOME/.claude/skills/pointclick-adventure/kit"
DST="$HOME/pointclick-games/<game-name>"   # change to taste
rsync -a --exclude node_modules --exclude dist --exclude .git "$SRC/" "$DST/"
cd "$DST" && npm install
```

Read the example content first — it's commented as a walkthrough:
`src/rooms/plaza.ts`, `src/rooms/posada.ts`, `src/config.ts`,
`src/content/items.ts`, `src/content/dialogues.ts`, `src/art/actor.ts`.
And read `src/engine/types.ts` — the data model is documented there.

### 3. Implement the content

Replace the example with your game. Edit, in roughly this order:

1. **`src/config.ts`** — title/subtitle/credit, About box text (keep a fan
   disclaimer if you reference an existing IP), per-room music map, save key.
2. **`src/content/items.ts`** — one entry per inventory item, each with a 20×20
   code-drawn icon.
3. **`src/art/actor.ts`** — keep `drawActor` (the player) or restyle it; add a
   sprite function per NPC (copy `drawInnkeeper` and restyle).
4. **`src/content/dialogues.ts`** — a branching tree per talking NPC.
5. **`src/rooms/*.ts`** — one file per scene: a code-drawn background plus the
   hotspots, NPCs, and exits. This is where the puzzle lives (`needs`,
   `pickup`, `accepts`). Copy `plaza.ts`/`posada.ts` as starting points.
6. **`src/rooms/index.ts`** — register every room and set `START_ROOM`.
7. **`src/screens/title.ts`** — repaint the title background for your setting.
8. **`index.html`** — app `<title>` and PWA names; rerun `scripts/makeicon.py`
   (edit the shape) to regenerate the home-screen icon.

The data model and the art/audio techniques are detailed in the references —
**read the relevant one before writing that kind of content**:

- `references/data-model.md` — Hotspot / NPC / Exit / Room / dialogue contract,
  with the exact fields for pickups, locked objects, give-rules, endings,
  transitions, and flag conventions. Read before writing rooms or dialogues.
- `references/art.md` — palette, dithering, the bitmap font (and which glyphs
  exist), the sprite-drawing recipe, the room-background recipe, item icons,
  and title art. Read before drawing anything.
- `references/audio-screens-deploy.md` — music themes & how to add/tune one,
  the title/settings/about/save screens, mobile/PWA, and GitHub Pages deploy.

### 4. Verify it's winnable (always do this)

Type-check and build:

```bash
npx tsc --noEmit && npm run build
```

Then **play it headlessly** — the game can't be clicked through the preview
(it's one canvas), so use the `window.__game` debug hook. Start the dev server
(add a config to `.claude/launch.json` and use the `preview_*` tools), then in
`preview_eval` drive it:

- `window.__game.state` — full state (`.flags`, `.inventory`, `.ending`, …).
- `window.__game.room` — current room id.
- `window.__game.onClick(x, y)` — click at **internal** 320×200 coords. To
  trigger a verb on a hotspot, set `state.verb` (e.g. `'Coger'`, `'Abrir'`)
  first; to give an item, set `state.selectedItem` to an inventory entry then
  click the NPC.
- `window.__game.settle()` — teleport the player to the pending target and
  execute the queued action immediately (skips the walk animation).
- `switchRoom(id, entry)`, `addItem(id)`, `selectOption(i)`, `dlgOptions()`.

Walk the **whole** puzzle chain this way and assert `state.flags` /
`state.inventory` / `state.ending` at each step — confirm the win triggers and
that nothing is reachable out of order. (See this skill's origin session for a
worked example, or just mirror the chain in `plaza`→`posada`.)

**Run the chain in ONE eval on a freshly-loaded page.** Picking an item up
*splices it out of the room's module-level hotspot array*, and `state.used`
(dialogue `once` options) persists — so a second eval, or a half-finished prior
run, sees a mutated world (missing pickups, vanished options) and the chain
"fails" for no real reason. Don't trust `location.reload()` to reset it either:
it can leave two live documents so that `preview_eval` and `preview_screenshot`
hit *different* ones. The reliable reset is `preview_stop` + `preview_start`
(fresh single page), then one self-contained eval that drives the entire chain
and **guards** its start (`if (g.room !== START || s.inventory.length) return
{abort:'stale'}`) so it can never silently run on a polluted page.

For visual proof, set the viewport explicitly (`preview_resize` to 1280×800 —
it can otherwise read as 2px) and screenshot the title and each room. You
**cannot hear** the music; tell the user that and let them judge the audio.

### 5. Deploy & share

The kit ships `.github/workflows/deploy.yml` for GitHub Pages (it sets the base
path to the repo name automatically). Typical flow: the user creates a repo and
sets Pages source = "GitHub Actions"; you push; it's live at
`https://<user>.github.io/<repo>/`. The user runs git/`gh` commands themselves —
hand them the exact commands rather than running them, and confirm before any
push/deploy. (See `references/audio-screens-deploy.md` for the first-time Pages
enablement gotcha.)

## Working principles & gotchas

- **Verify, don't ask the user to check.** The headless playthrough is how you
  know it works. Report results honestly — if a chain link is broken, say so.
- **The room canvas is 320×144** (top); the SCUMM panel owns y=144–200. Put
  hotspots, NPCs, and the walk polygon on the visible ground. An exit's `entry`
  is where the player **spawns in the destination room** — set it just inside
  that room's door, not on top of the exit or in a wall, or the player teleports
  oddly or immediately re-triggers the exit.
- **All colours come from the palette** (`src/art/palette.ts`). That's what
  keeps scenes cohesive. Add palette entries rather than scattering raw RGBs.
- **The bitmap font is limited.** It has A–Z, a–z, 0–9, accented vowels (á à é è
  í ï ó ò ú ü ñ ç), ¿ ¡ Ï and `. , ! ? - : ( ) · " /`. It does **not** have
  `«` `»`, em-dash `—`, or `&` — use `"` and `...` instead, or they render as
  `?`/blank. If you need a new glyph, add it to `src/art/font.ts`.
- **A pickup raises the flag `took_<itemId>`.** Use a room's `dynamic` callback
  to stop drawing a loose prop once it's been collected (see the coin in
  `plaza.ts`).
- **A locked object** is a hotspot with `needs: [ids]` + `responses.Abrir` +
  `flag` + `card`. The `card` (with `goto`) is your ending or episode
  transition. Omit `goto` for a terminal ending.
- **Don't re-pitch photo/AI-painted backgrounds** lightly: code-drawn art is the
  cohesive choice because it matches the cartoon sprites. A `bgImage` swap-seam
  exists in the `Room` type, but painted backgrounds clash unless the sprites
  are upgraded to match too.
- **Scope honestly.** A tight, winnable 2–3 room game beats a sprawling broken
  one. Ship episode 1, then grow.

## Copyright

Author only original code, art, and music — never ship copyrighted assets, and
don't reproduce sprites, audio, or text from existing games. A SCUMM-style
*homage* is fine; keep the fan-project disclaimer in the About box (it's
pre-written in `config.ts`) whenever the game references an existing IP, and
make sure the game presents as unofficial and unaffiliated.
