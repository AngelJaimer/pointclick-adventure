import { P, css, type RGB } from './palette';

// Tiny pixel helpers shared by every character drawer.
// `px` = a flat rect; `blk` = a rect with a 1px dark outline (reads on any bg).
function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: RGB) {
  ctx.fillStyle = css(c);
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}
function blk(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: RGB, o: RGB = P.black) {
  ctx.fillStyle = css(o);
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  ctx.fillStyle = css(c);
  ctx.fillRect((x | 0) + 1, (y | 0) + 1, Math.max(0, (w | 0) - 2), Math.max(0, (h | 0) - 2));
}

// ----------------------------------------------------------------
//  HOW TO DRAW A CHARACTER
//  Characters are ~50px tall, drawn from the feet up at (fx,fy)
//  where (fx,fy) is the centre of the feet on the ground.
//  `facing` mirrors the sprite horizontally; `t` (seconds) drives
//  the walk cycle / idle bob. To add an NPC, copy drawInnkeeper,
//  restyle the colours and silhouette, then point a room's
//  npc.draw at your new function.
// ----------------------------------------------------------------

// The player character — puffy-shirt adventurer with a walk cycle.
export function drawActor(
  ctx: CanvasRenderingContext2D, fx: number, fy: number,
  facing: 'left' | 'right' = 'right', moving = false, t = 0, idleBob = 0,
) {
  const cx = Math.round(fx);
  const fyR = Math.round(fy);
  ctx.save();
  if (facing === 'left') { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }

  const swing = moving ? Math.round(Math.sin(t * 11) * 2) : 0;
  const aswing = moving ? Math.round(Math.sin(t * 11) * 1.5) : 0;
  const bob = moving ? (Math.sin(t * 11) > 0 ? 1 : 0) : Math.round(idleBob);

  // legs + boots
  blk(ctx, cx - 6 + swing, fyR - 20, 5, 16, P.pants);
  blk(ctx, cx + 1 - swing, fyR - 20, 5, 16, P.pants);
  px(ctx, cx - 5 + swing, fyR - 19, 2, 14, P.pantsShadow);
  px(ctx, cx + 2 - swing, fyR - 19, 2, 14, P.pantsShadow);
  blk(ctx, cx - 7 + swing, fyR - 5, 7, 5, P.boots);
  blk(ctx, cx + 0 - swing, fyR - 5, 7, 5, P.boots);

  // torso (puffy shirt) + belt
  const ty = fyR - 38 + bob;
  blk(ctx, cx - 7, ty, 14, 19, P.shirt);
  px(ctx, cx - 6, ty + 1, 3, 17, P.shirtShadow);
  px(ctx, cx + 4, ty + 1, 2, 17, P.shirtShadow);
  px(ctx, cx - 7, ty + 16, 14, 2, P.belt);

  // arms
  blk(ctx, cx - 10, ty + 2 + aswing, 4, 13, P.shirt);
  blk(ctx, cx + 6, ty + 2 - aswing, 4, 13, P.shirt);
  px(ctx, cx - 10, ty + 13 + aswing, 4, 3, P.skin);
  px(ctx, cx + 6, ty + 13 - aswing, 4, 3, P.skin);

  // neck + head
  px(ctx, cx - 2, ty - 2, 4, 3, P.skin);
  const hy = fyR - 50 + bob;
  blk(ctx, cx - 5, hy, 10, 11, P.skin);
  px(ctx, cx - 4, hy + 1, 3, 9, P.skinShadow);
  px(ctx, cx - 5, hy - 1, 11, 3, P.hair);
  px(ctx, cx - 6, hy, 3, 7, P.hair);
  px(ctx, cx - 6, hy - 1, 4, 2, P.hairShadow);
  px(ctx, cx + 1, hy + 4, 1, 2, P.black);   // eye
  px(ctx, cx + 1, hy + 8, 3, 1, P.skinShadow); // mouth

  ctx.restore();
}

// Example NPC — a stout innkeeper in an apron, arms crossed.
// This is the template to copy for your own characters.
export function drawInnkeeper(ctx: CanvasRenderingContext2D, fx: number, fy: number, facing: 'left' | 'right' = 'left', t = 0) {
  const cx = Math.round(fx);
  const fyR = Math.round(fy);
  const bob = Math.sin(t * 1.6) > 0.96 ? 1 : 0;
  ctx.save();
  if (facing === 'left') { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
  const APRON: RGB = [206, 198, 178];
  const VEST: RGB = [110, 70, 60];
  // legs + shoes
  blk(ctx, cx - 6, fyR - 16, 6, 14, [74, 62, 54]);
  blk(ctx, cx + 1, fyR - 16, 6, 14, [74, 62, 54]);
  blk(ctx, cx - 7, fyR - 4, 7, 4, P.black);
  blk(ctx, cx + 0, fyR - 4, 7, 4, P.black);
  // body + apron
  const ty = fyR - 34 + bob;
  blk(ctx, cx - 8, ty, 16, 20, VEST);
  px(ctx, cx - 6, ty + 6, 12, 13, APRON);
  px(ctx, cx - 6, ty + 6, 12, 1, [150, 144, 128]);
  px(ctx, cx - 8, ty + 7, 16, 1, P.black);   // crossed-arms line
  px(ctx, cx - 5, ty + 9, 3, 2, P.skin);
  px(ctx, cx + 3, ty + 9, 3, 2, P.skin);
  // head
  const hy = fyR - 44 + bob;
  blk(ctx, cx - 5, hy, 11, 11, P.skin);
  px(ctx, cx - 4, hy + 1, 3, 9, P.skinShadow);
  px(ctx, cx - 4, hy + 7, 10, 2, [150, 130, 110]); // moustache
  px(ctx, cx - 2, hy + 4, 1, 2, P.black);
  px(ctx, cx + 3, hy + 4, 1, 2, P.black);
  px(ctx, cx - 5, hy - 1, 11, 2, [120, 96, 70]);   // hair
  ctx.restore();
}
