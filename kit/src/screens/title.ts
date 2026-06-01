import { P, css, type RGB } from '../art/palette';
import { Pixels, rampPick, ditherPick } from '../art/dither';

const HOR = 132;
const SUN_X = 160, SUN_Y = 112;

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: RGB) {
  ctx.fillStyle = css(c);
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

// A full-screen 320x200 sunset over an anonymous harbour town.
// This is generic on purpose — repaint the silhouette to match your
// game's setting (a city skyline, mountains, a jungle, a spaceport...).
export function buildTitleScene(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 200;
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const img = ctx.createImageData(320, 168);
  const px = new Pixels(img, 320, 168);
  const sky: RGB[] = [[34, 26, 64], [78, 44, 84], [148, 70, 82], [226, 128, 84], [250, 198, 128]];
  const sea: RGB[] = [[206, 152, 112], [122, 96, 108], [70, 64, 92], [42, 46, 70]];
  const glow: RGB = [255, 224, 150], core: RGB = [255, 246, 214];
  for (let y = 0; y < 168; y++) {
    for (let x = 0; x < 320; x++) {
      if (y < HOR) {
        let c = rampPick(sky, y / HOR, x, y);
        const dx = x - SUN_X, dy = (y - SUN_Y) * 1.4;
        const d = Math.sqrt(dx * dx + dy * dy);
        const g1 = 1 - d / 78; if (g1 > 0) c = ditherPick(c, glow, g1, x, y);
        const g2 = 1 - d / 26; if (g2 > 0) c = ditherPick(c, core, g2, x, y);
        px.set(x, y, c);
      } else {
        const t = (y - HOR) / (168 - HOR);
        let c = rampPick(sea, t, x, y);
        const adx = Math.abs(x - SUN_X), w = 8 + (y - HOR) * 1.4;
        if (adx < w) {
          const sh = Math.sin(y * 0.7 + x * 0.3) * 0.5 + 0.5;
          c = ditherPick(c, glow, sh * (1 - adx / w) * 0.7, x, y);
        }
        px.set(x, y, c);
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  // a low town skyline in silhouette across the horizon
  const dk: RGB = [40, 34, 52], dkLit: RGB = [60, 50, 68];
  const roofs = [0, 18, 8, 28, 12, 22, 6, 30, 14, 20, 4, 24, 10];
  for (let i = 0; i < roofs.length; i++) {
    const bx = i * 26 - 6, h = 18 + roofs[i];
    r(ctx, bx, HOR - h, 24, h, dk);
    r(ctx, bx, HOR - h, 24, 2, dkLit);
    // a few lit windows
    if (i % 2 === 0) { r(ctx, bx + 6, HOR - h + 6, 3, 4, P.winLit); r(ctx, bx + 14, HOR - h + 12, 3, 4, P.winLit); }
  }
  // a tower poking above the rest (a landmark to repaint per game)
  r(ctx, 222, HOR - 64, 16, 64, dk);
  r(ctx, 222, HOR - 64, 16, 2, dkLit);
  ctx.fillStyle = css(dk);
  ctx.beginPath(); ctx.moveTo(220, HOR - 64); ctx.lineTo(230, HOR - 78); ctx.lineTo(240, HOR - 64); ctx.closePath(); ctx.fill();
  r(ctx, 229, HOR - 84, 2, 8, dk); r(ctx, 227, HOR - 86, 3, 4, P.flagRed);

  // foreground quay silhouette + a lantern
  r(ctx, 0, 168, 320, 32, [22, 20, 32]);
  r(ctx, 0, 166, 320, 3, [34, 30, 42]);
  r(ctx, 34, 150, 2, 18, [22, 20, 32]);
  r(ctx, 31, 144, 8, 7, [40, 34, 40]);
  r(ctx, 33, 146, 4, 4, P.winLit);

  return cv;
}
