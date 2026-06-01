import { P, css, type RGB } from '../art/palette';
import { drawInnkeeper } from '../art/actor';
import { POSADERO_DIALOGUE } from '../content/dialogues';
import type { Room, NPC, Hotspot, Exit } from '../engine/types';

// ----------------------------------------------------------------
//  EXAMPLE ROOM 2 — the inn interior.
//  Shows: an NPC with a dialogue tree + a `Dar` (give) rule that
//  trades the coin for the key, and a chest that `needs` the key
//  to open — opening it triggers the ending card. This is the full
//  give -> gate -> win puzzle chain in miniature.
// ----------------------------------------------------------------

const WALL: RGB = [74, 58, 46];
const WALL_D: RGB = [58, 44, 34];
const FLOOR: RGB = [98, 80, 62];
const FLOOR_D: RGB = [80, 64, 48];
const BEAM: RGB = [52, 40, 30];

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: RGB) {
  ctx.fillStyle = css(c);
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

export function buildPosadaScene(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 144;
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // walls + floor
  r(ctx, 0, 0, 320, 104, WALL);
  r(ctx, 0, 0, 320, 3, WALL_D);
  r(ctx, 0, 104, 320, 40, FLOOR);
  r(ctx, 0, 104, 320, 1, [128, 106, 82]);
  for (let y = 110; y < 144; y += 7) for (let x = ((y / 7) % 2) * 10; x < 320; x += 20) r(ctx, x, y, 18, 1, FLOOR_D);
  // ceiling beams
  for (let x = 24; x < 320; x += 56) r(ctx, x, 0, 6, 104, BEAM);

  // fireplace (left)
  r(ctx, 14, 40, 56, 64, [44, 36, 30]);
  r(ctx, 20, 60, 44, 44, [20, 16, 14]);     // hearth opening
  r(ctx, 14, 36, 56, 5, [90, 74, 58]);      // mantel
  r(ctx, 26, 86, 32, 14, [60, 30, 18]);     // logs
  r(ctx, 30, 80, 6, 8, P.roof); r(ctx, 40, 78, 6, 10, P.roofLit); r(ctx, 48, 82, 6, 6, P.roof); // flames (overlay animates glow)

  // bar / counter (right)
  r(ctx, 196, 96, 116, 12, [92, 64, 42]);
  r(ctx, 196, 96, 116, 2, [128, 92, 60]);
  r(ctx, 196, 108, 116, 26, [70, 48, 32]);
  // shelf of bottles behind the bar
  r(ctx, 210, 30, 96, 4, [60, 44, 32]);
  const bottle: RGB[] = [[90, 130, 90], [120, 90, 60], [80, 110, 140], [140, 120, 70]];
  for (let i = 0; i < 9; i++) { const bx = 214 + i * 10; r(ctx, bx, 18, 5, 12, bottle[i % 4]); r(ctx, bx + 1, 20, 1, 8, P.cloud); }

  // the chest (centre-left on the floor)
  r(ctx, 120, 112, 52, 22, [104, 78, 48]);
  r(ctx, 120, 112, 52, 3, [140, 108, 70]);
  r(ctx, 120, 120, 52, 3, [70, 50, 30]);        // iron band
  r(ctx, 142, 118, 8, 8, [60, 50, 40]);         // lock plate
  r(ctx, 145, 120, 2, 4, P.winLit);             // keyhole glint
  r(ctx, 120, 110, 52, 2, [60, 44, 30]);

  return cv;
}

export function posadaOverlays(ctx: CanvasRenderingContext2D, t: number) {
  // fireplace glow
  const f = 0.7 + 0.3 * Math.sin(t * 9);
  const g = ctx.createRadialGradient(42, 88, 4, 42, 88, 40);
  g.addColorStop(0, 'rgba(255,150,60,' + (0.4 * f).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = g; ctx.fillRect(2, 50, 80, 60);
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'cofre', name: 'el cofre', x: 118, y: 110, w: 56, h: 26, walkTo: { x: 146, y: 140 },
    look: 'Un cofre de roble con cerradura de hierro. Lo que vine a buscar duerme dentro.',
    needs: ['llave'],
    needsBlocked: 'Cerrado a cal y canto. Necesito la llave que guarda el posadero.',
    responses: { Abrir: 'Meto la llave, giro... y la tapa cede con un crujido de siglos. Dentro, un resplandor.' },
    flag: 'win',
    card: ['FIN', '', 'Dentro del cofre, sobre un cojín gastado,', 'descansa el secreto que tu historia decida.', '', 'Has terminado la aventura de ejemplo.', '', 'Gracias por jugar. — pointclick-kit'],
  },
  { id: 'chimenea', name: 'la chimenea', x: 14, y: 36, w: 56, h: 68, walkTo: { x: 84, y: 140 },
    look: 'El fuego crepita. Calienta los huesos y las conversaciones por igual.' },
  { id: 'barra', name: 'la barra', x: 196, y: 92, w: 116, h: 16, walkTo: { x: 230, y: 140 },
    look: 'Una barra pegajosa de roble. Podría contar mil historias, casi todas falsas.' },
];

const NPCS: NPC[] = [
  {
    id: 'posadero', name: 'el posadero', x: 224, y: 84, w: 26, h: 50,
    feet: { x: 238, y: 128 }, walkTo: { x: 214, y: 140 }, facing: 'left', color: [220, 200, 170],
    look: 'El posadero, robusto y bigotudo, secando una jarra que no se va a limpiar sola.',
    draw: drawInnkeeper, dialogue: POSADERO_DIALOGUE,
    accepts: {
      moneda: {
        line: 'Plata de la buena. Un trato es un trato: aquí tienes la llave del cofre. Que aproveche.',
        give: 'llave',
        remove: ['moneda'],
        flag: 'got_llave',
      },
    },
  },
];

const EXITS: Exit[] = [
  { id: 'toPlaza', name: 'la plaza', x: 0, y: 104, w: 16, h: 40, walkTo: { x: 22, y: 138 }, to: 'plaza', entry: { x: 264, y: 135 }, arrow: 'left' },
];

export const POSADA: Room = {
  id: 'posada',
  build: buildPosadaScene,
  overlays: posadaOverlays,
  hotspots: HOTSPOTS,
  npcs: NPCS,
  exits: EXITS,
  walk: { minX: 16, maxX: 300, minY: 122, maxY: 140 },
  start: { x: 44, y: 135 },
};
