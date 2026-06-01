import { P, css, type RGB } from '../art/palette';

type Draw = (ctx: CanvasRenderingContext2D, x: number, y: number) => void;

// Each icon draws inside a 20x20 inventory slot anchored at (x,y).
// Keep them chunky and high-contrast so they read at tiny sizes.
// Add an entry here for every item your rooms can grant.
export const ITEMS: Record<string, { name: string; draw: Draw }> = {
  moneda: {
    name: 'la moneda',
    draw: (ctx, x, y) => {
      ctx.fillStyle = css(P.stoneShadow);
      ctx.beginPath(); ctx.arc(x + 10, y + 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = css(P.winLit);
      ctx.beginPath(); ctx.arc(x + 10, y + 10, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = css(P.sunCore);
      ctx.fillRect(x + 8, y + 8, 2, 2);
    },
  },
  llave: {
    name: 'la llave',
    draw: (ctx, x, y) => {
      const gold: RGB = P.winLit;
      ctx.strokeStyle = css(gold); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + 6, y + 8, 3, 0, Math.PI * 2); ctx.stroke(); // bow
      ctx.fillStyle = css(gold);
      ctx.fillRect(x + 8, y + 7, 9, 2);                       // shaft
      ctx.fillRect(x + 15, y + 9, 2, 3); ctx.fillRect(x + 12, y + 9, 2, 2); // teeth
      ctx.fillStyle = css(P.stoneShadow); ctx.fillRect(x + 5, y + 7, 1, 2);
    },
  },
};

export function makeItem(id: string) {
  const it = ITEMS[id];
  return { id, name: it ? it.name : id, draw: it ? it.draw : undefined };
}
