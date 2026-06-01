# Data model

The whole game is data: rooms hold hotspots, NPCs, and exits; flags track
progress; dialogue trees branch on flags. The TypeScript contract lives in
`src/engine/types.ts` (read it — it's annotated). This file explains how to
*use* each piece to build puzzles, with copy-ready examples.

## Room

```ts
export const PLAZA: Room = {
  id: 'plaza',                       // unique; exits reference this
  build: buildPlazaScene,            // () => HTMLCanvasElement, 320×144 (cached)
  overlays: plazaOverlays,           // optional (ctx,t) animated glows/flicker
  dynamic: (ctx, state) => { if (!state.flags.took_moneda) drawCoin(ctx); }, // pickable props
  hotspots: HOTSPOTS,
  npcs: NPCS,
  exits: EXITS,
  walk: { minX: 16, maxX: 300, minY: 120, maxY: 140 }, // where the player may stand
  start: { x: 40, y: 135 },          // default spawn (used if no exit `entry`)
};
```

Register every room in `src/rooms/index.ts` (`ROOMS` map + `START_ROOM`).

The **walk polygon** is a simple rectangle of standable ground. Click-to-walk
clamps the destination into it. Keep it on the visible floor (roughly
`minY ≈ where the ground starts + a margin`, `maxY ≈ 140`).

## Hotspot

A rectangle the player can examine or interact with. Variants by which fields
you set:

**Look-only** (flavour, scenery):
```ts
{ id: 'fuente', name: 'la fuente', x: 124, y: 82, w: 52, h: 48,
  walkTo: { x: 150, y: 138 }, look: 'Una fuente de piedra…' }
```

**Pick-up** (grants an item; raises flag `took_<id>`; the hotspot then removes
itself). Pair with a `dynamic` draw so the prop disappears once taken:
```ts
{ id: 'moneda', name: 'la moneda', x: 88, y: 124, w: 16, h: 12,
  walkTo: { x: 96, y: 138 }, look: 'Una moneda de plata…',
  pickup: { id: 'moneda', name: 'la moneda' } }
```

**Gated pick-up** (only collectable after a flag is set):
```ts
{ …, pickup: { id: 'clau3', name: 'la llave' },
  pickupIf: 'architect_left',
  pickupBlocked: 'El arquitecto la vigila. Mejor espero.' }
```

**Locked object** (needs items to open → fires the ending/transition). This is
how a puzzle resolves. `Abrir`/`Usar` consume the `needs`, raise `flag`, and
show the `card`:
```ts
{ id: 'cofre', name: 'el cofre', x: 118, y: 110, w: 56, h: 26,
  walkTo: { x: 146, y: 140 }, look: 'Un cofre con cerradura de hierro.',
  needs: ['llave'],
  needsBlocked: 'Cerrado. Necesito la llave.',
  responses: { Abrir: 'Giro la llave y la tapa cede…' },
  flag: 'win',
  card: ['FIN', '', 'Has terminado la aventura.', '', 'Gracias por jugar.'],
  goto: undefined }   // omit for a terminal ending; set to a room id to continue
```

**Custom verb responses** — any verb can have a line via `responses`:
```ts
{ …, responses: { Abrir: 'No se abre.', Empujar: 'Ni se inmuta.' } }
```

How verbs resolve in `runAction` (see `src/main.ts`):
- `Coger` + `pickup` → collect (respecting `pickupIf`).
- `Abrir`/`Usar` + `needs` → if all items held, consume them, raise `flag`,
  show `card`; else say `needsBlocked`.
- `Mirar` → say `look`.
- anything else → `responses[verb]`, else a generic default line.

## NPC

```ts
{
  id: 'posadero', name: 'el posadero',
  x: 224, y: 84, w: 26, h: 50,        // click area
  feet: { x: 238, y: 128 },           // where the sprite stands (speech anchors here)
  walkTo: { x: 214, y: 140 },         // where the player walks to interact
  facing: 'left', color: [220, 200, 170], // speech-bubble colour
  look: 'Robusto y bigotudo, secando una jarra.',
  draw: drawInnkeeper,                // your sprite fn (ctx,fx,fy,facing,t)
  dialogue: POSADERO_DIALOGUE,        // optional talk tree
  accepts: { /* give-rules, below */ },
  // hideIf: 'flag'  — stop drawing/interacting once a flag is set
  // showIf: 'flag'  — only appears once a flag is set (e.g. a villain at the finale)
}
```

**Give-rules (`accepts`)** — what happens when the player `Dar`s an item to the
NPC. Keyed by item id:
```ts
accepts: {
  moneda: {
    line: 'Plata de la buena. Aquí tienes la llave.',
    give: 'llave',          // grant this in return
    remove: ['moneda'],     // consume these (defaults to the given item)
    flag: 'got_llave',      // optional flag
    // needAlso: 'otra',    // also require this item; else say `missing`
    // missing: 'Te falta algo.',
    // win: true,           // trigger a default ending
    // card: [...], goto: 'nextRoom',  // show a card / transition (like a hotspot)
  },
}
```

A `card` (with optional `goto`) on either a hotspot or a give-rule is the
universal "ending or episode transition" mechanism. With `goto` it shows the
card, waits for a tap, then switches rooms; without `goto` it's a terminal
ending.

## Exit

```ts
{ id: 'toPosada', name: 'la posada',
  x: 284, y: 56, w: 28, h: 40,        // clickable region (often a doorway)
  walkTo: { x: 286, y: 138 },         // walk here first
  to: 'posada',                       // destination room id
  entry: { x: 60, y: 135 },           // SPAWN point in the destination room
  arrow: 'right',                     // 'left' | 'right' | 'up' hover hint
  // showIf / hideIf: '<flag>' — optional. Gate the exit on a flag, e.g. to reuse
  // one room across episodes (an exit that only appears once a key is obtained).
}
```

`entry` is the single most error-prone field: it's where the player appears in
the *destination*. Put it just inside that room's matching door so the player
doesn't spawn on the exit (instant re-trigger) or in a wall. Make the two
rooms' exits agree spatially (left door ↔ right door).

## Dialogue trees

`src/content/dialogues.ts`. A tree is a map of nodes; each node is an NPC line
plus the player's response options. `to: 'end'` closes the conversation.

```ts
export const POSADERO_DIALOGUE: Dialogue = {
  start: {
    npc: '¡Bienvenido a la posada! ¿Una jarra o una cama?',
    options: [
      { text: '¿Qué guardas en ese cofre?', to: 'cofre' },
      { text: '¿Necesitas algo?', to: 'moneda' },
      { text: '¿Quién eres?', to: 'quien', once: true },   // hides after use
      { text: 'Nada, gracias. (Salir)', to: 'end' },
    ],
  },
  moneda: {
    npc: 'Una moneda de plata y la llave es tuya.',
    options: [{ text: 'La buscaré.', to: 'end', set: 'goal_moneda' }], // raises a flag
  },
  // …
};
```

Option fields: `text`, `to` (next node or `'end'`), `set` (raise a flag),
`give` (grant an item — handy for "ask the bird-seller for seed"), `if` / `ifNot`
(show only when a flag is/ isn't set), `once` (hide after chosen).

Use dialogue to **hint the next puzzle link** and to set `goal_*` flags you can
reference elsewhere. Don't give the solution away — make the player connect it.

## Flags & state conventions

- `state.flags` is a plain `Record<string, boolean>`. Anything you set becomes
  true; absent = false.
- **`took_<itemId>`** is raised automatically when a `pickup` is collected — use
  it in `dynamic` to stop drawing the prop.
- **`goal_*`** are your own hint/progress flags from dialogue `set`.
- Custom flags from a hotspot `flag` or give-rule `flag` (e.g. `vault_open`,
  `got_llave`) drive `hideIf`/`showIf` and gated pickups (`pickupIf`).
- `state.inventory` is an array of `{id,name,draw}`; `state.ending` holds the
  active card; `state.selectedItem` is the item armed for `Dar`/`Usar`.
- Saving serialises `flags` + `inventory` + current room (key = `CONFIG.saveKey`).
