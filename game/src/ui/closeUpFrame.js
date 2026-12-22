// The close-up: leaning in to one thing (a lock, a page, the moths under the loupe)
// while the room stays dimly visible behind it. One frame for all of them.

import { INK, FONT, VIEW, inkBox, hatchBox, writeText } from '../render/inkStyle.js';

export const CLOSE_UP_PANEL = { x: 240, y: 92, w: 800, h: 524 };

export function closeButtonBox() {
  const p = CLOSE_UP_PANEL;
  return { x: p.x + p.w - 168, y: p.y + 14, w: 152, h: 42 };
}

export function isOnCloseButton(x, y) {
  const b = closeButtonBox();
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

export function isInsidePanel(x, y) {
  const p = CLOSE_UP_PANEL;
  return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h;
}

export function drawCloseUpFrame(ctx, title, subtitle, fill = INK.wainscot) {
  const p = CLOSE_UP_PANEL;
  ctx.fillStyle = 'rgba(5,9,9,0.66)';
  ctx.fillRect(0, VIEW.hudBottom, VIEW.width, VIEW.roomBottom - VIEW.hudBottom);
  inkBox(ctx, p.x + 8, p.y + 10, p.w, p.h, INK.night, 0, INK.night, 14);
  inkBox(ctx, p.x, p.y, p.w, p.h, fill, 6, INK.brass, 14);
  hatchBox(ctx, p.x + 6, p.y + 70, p.w - 12, p.h - 76, 14, INK.night, 0.25, 2);
  writeText(ctx, title, p.x + 28, p.y + 34, 30, INK.bone, 'left', FONT.display);
  if (subtitle) writeText(ctx, subtitle, p.x + 28, p.y + 76, 21, INK.sick, 'left');
  const b = closeButtonBox();
  inkBox(ctx, b.x, b.y, b.w, b.h, INK.blood, 3, INK.night, 8);
  writeText(ctx, 'CLOSE  (Esc)', b.x + b.w / 2, b.y + b.h / 2 + 1, 19, INK.bone, 'center');
}
