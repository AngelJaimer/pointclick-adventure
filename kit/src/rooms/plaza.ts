import { P, css, type RGB } from '../art/palette';
import { Pixels, rampPick } from '../art/dither';
import type { Room, Hotspot, Exit } from '../engine/types';

// ----------------------------------------------------------------
//  EXAMPLE ROOM 1 — a town square at midday.
//  Shows: a dithered sky, code-drawn buildings, a pickable item
//  (the coin, drawn in `dynamic` and removed once collected), and
//  an exit to the posada. Copy this file to start a new room.
// ----------------------------------------------------------------

const COBBLE: RGB = [120, 108, 92];
const COBBLE_D: RGB = [96, 84, 70];

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: RGB) {
  ctx.fillStyle = css(c);
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

function house(ctx: CanvasRenderingContext2D, x: number, w: number, top: number, body: RGB, roof: RGB) {
  r(ctx, x, top, w, 96 - top, body);
  r(ctx, x, top, 2, 96 - top, P.stoneLit);
  r(ctx, x, top, w, 6, roof);          // roof band
  r(ctx, x, top - 4, w + 4, 5, roof);  // eave overhang
  r(ctx, x, top - 4, w + 4, 2, P.roofLit);
  // windows
  for (let wy = top + 14; wy < 90; wy += 22) {
    for (let wx = x + 6; wx < x + w - 8; wx += 16) {
      r(ctx, wx, wy, 8, 12, P.woodShadow);
      r(ctx, wx + 1, wy + 1, 6, 10, P.winLit);
      r(ctx, wx + 3, wy + 1, 1, 10, P.woodShadow);
    }
  }
}

export function buildPlazaScene(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 144;
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  r(ctx, 0, 0, 320, 144, [126, 140, 150]); // base fill so there are never transparent gaps

  // sky (dithered gradient)
  const img = ctx.createImageData(320, 60);
  const px = new Pixels(img, 320, 60);
  const sky: RGB[] = [P.skyTop, P.skyUpper, P.skyMid, P.skyHorizon];
  for (let y = 0; y < 60; y++) for (let x = 0; x < 320; x++) px.set(x, y, rampPick(sky, y / 60, x, y));
  ctx.putImageData(img, 0, 0);

  // townhouses across the back
  house(ctx, -4, 96, 30, [150, 120, 96], P.roof);
  house(ctx, 96, 86, 22, [170, 140, 110], [150, 70, 56]);
  house(ctx, 188, 136, 26, [156, 128, 100], P.roof);   // right house holds the posada door

  // posada doorway (the exit) on the right house
  r(ctx, 286, 60, 22, 36, [40, 30, 24]);
  r(ctx, 284, 56, 26, 5, P.woodDark);
  r(ctx, 285, 58, 24, 2, P.roofLit);
  // little hanging sign
  r(ctx, 270, 60, 12, 8, P.woodDark);
  r(ctx, 271, 61, 10, 6, P.parchment);
  r(ctx, 276, 56, 1, 5, P.woodShadow);

  // ground / cobbles
  r(ctx, 0, 96, 320, 48, COBBLE);
  r(ctx, 0, 96, 320, 1, [150, 136, 116]);
  for (let y = 100; y < 144; y += 6) {
    for (let x = ((y / 6) % 2) * 6; x < 320; x += 12) r(ctx, x, y, 5, 2, ((x + y) % 5 < 2) ? COBBLE_D : COBBLE);
  }

  // central fountain
  const fx = 150;
  r(ctx, fx - 26, 104, 52, 26, [110, 116, 122]);   // basin
  r(ctx, fx - 26, 104, 52, 3, [150, 156, 162]);
  r(ctx, fx - 22, 108, 44, 16, [70, 110, 132]);    // water
  r(ctx, fx - 4, 86, 8, 22, [120, 126, 132]);      // central column
  r(ctx, fx - 8, 82, 16, 5, [140, 146, 152]);      // top bowl

  return cv;
}

export function plazaOverlays(ctx: CanvasRenderingContext2D, t: number) {
  // fountain water shimmer
  const f = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.fillStyle = 'rgba(200,225,240,' + (0.15 + 0.1 * f).toFixed(3) + ')';
  ctx.fillRect(150 - 20, 110, 40, 2);
  ctx.fillRect(150 - 2, 86, 4, 20 + Math.round(f * 2)); // spout
}

// The coin sits on the cobbles until collected. `dynamic` runs every frame.
export function drawCoin(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = css(P.stoneShadow);
  ctx.beginPath(); ctx.ellipse(96, 130, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = css(P.winLit);
  ctx.beginPath(); ctx.arc(95, 129, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = css(P.sunCore);
  ctx.fillRect(94, 128, 1, 1);
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'moneda', name: 'la moneda', x: 88, y: 124, w: 16, h: 12, walkTo: { x: 96, y: 138 },
    look: 'Una moneda de plata, medio escondida entre los adoquines. El destino, a veces, brilla.',
    pickup: { id: 'moneda', name: 'la moneda' },
  },
  { id: 'fuente', name: 'la fuente', x: 124, y: 82, w: 52, h: 48, walkTo: { x: 150, y: 138 },
    look: 'Una fuente de piedra. El agua sabe a monedas de los deseos de otros. No pienso comprobarlo.' },
  { id: 'cartel', name: 'el cartel', x: 268, y: 58, w: 16, h: 12, walkTo: { x: 264, y: 138 },
    look: 'Un cartel desgastado: "LA POSADA DEL ANCLA". Debajo, alguien ha tachado los precios. Mala señal.' },
];

const EXITS: Exit[] = [
  { id: 'toPosada', name: 'la posada', x: 284, y: 56, w: 28, h: 40, walkTo: { x: 286, y: 138 }, to: 'posada', entry: { x: 60, y: 135 }, arrow: 'right' },
];

export const PLAZA: Room = {
  id: 'plaza',
  build: buildPlazaScene,
  overlays: plazaOverlays,
  dynamic: (ctx, state) => { if (!state.flags.took_moneda) drawCoin(ctx); },
  hotspots: HOTSPOTS,
  npcs: [],
  exits: EXITS,
  walk: { minX: 16, maxX: 300, minY: 120, maxY: 140 },
  start: { x: 40, y: 135 },
};
