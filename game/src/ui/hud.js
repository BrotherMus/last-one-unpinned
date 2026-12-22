// The strip over the room: the game's name, the three locks and whether each has
// given way, the clock, and the hint button that only opens once you have stalled.
// The narration line under the room is drawn here too.

import { INK, FONT, VIEW, inkBox, inkCircle, writeText, measureText } from '../render/inkStyle.js';
import { locksOpened, countLocksOpened, formatClock, TOTAL_LOCKS } from '../state/gameState.js';
import { isHintReady, secondsUntilHint, STALL_SECONDS } from '../hints/stallHint.js';

export const LOCK_NAMES = ['1 DIAL', '2 KEYPAD', '3 MOTH LATCH'];
export const HINT_BUTTON = { x: 1090, y: 13, w: 176, h: 44 };

function drawPadlock(ctx, x, y, open) {
  ctx.lineWidth = 4;
  ctx.strokeStyle = open ? INK.night : INK.bone;
  ctx.beginPath();
  if (open) ctx.arc(x + 9, y - 9, 8, Math.PI, Math.PI * 2);
  else ctx.arc(x, y - 7, 8, Math.PI, Math.PI * 2);
  ctx.stroke();
  inkBox(ctx, x - 11, y - 6, 22, 17, open ? INK.night : INK.bone, 0, INK.night, 3);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = INK.night;
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudBottom);
  ctx.fillStyle = INK.brass;
  ctx.fillRect(0, VIEW.hudBottom - 4, VIEW.width, 4);
  writeText(ctx, 'LAST ONE UNPINNED', 16, 26, 24, INK.bone, 'left', FONT.display);
  writeText(ctx, 'escape the moth collector’s study', 18, 52, 15, INK.sick, 'left');

  const opened = locksOpened(state);
  let x = 338;
  writeText(ctx, `LOCKS ${countLocksOpened(state)}/${TOTAL_LOCKS}`, x, 36, 25, INK.sick, 'left');
  x += 140;
  LOCK_NAMES.forEach((name, i) => {
    const width = measureText(ctx, name, 18) + 58;
    inkBox(ctx, x, 14, width, 42, opened[i] ? INK.sick : INK.blood, 3, INK.bone, 10);
    drawPadlock(ctx, x + 23, 38, opened[i]);
    writeText(ctx, name, x + 44, 36, 18, opened[i] ? INK.night : INK.bone, 'left');
    x += width + 10;
  });

  writeText(ctx, formatClock(state.playSeconds), 1068, 36, 24, INK.bone, 'right', 'Consolas, "Courier New", monospace');
  drawHintButton(ctx, state);
}

function drawHintButton(ctx, state) {
  const b = HINT_BUTTON;
  const ready = isHintReady(state);
  inkBox(ctx, b.x, b.y, b.w, b.h, ready ? INK.sick : INK.wainscot, 3, ready ? INK.bone : INK.brassDark, 10);
  if (ready) {
    writeText(ctx, 'HINT (H)', b.x + b.w / 2, b.y + b.h / 2 + 1, 21, INK.night, 'center');
    return;
  }
  // a ring that fills while the room stalls; the hint opens when it closes
  const wait = secondsUntilHint(state);
  const share = 1 - wait / STALL_SECONDS;
  inkCircle(ctx, b.x + 24, b.y + b.h / 2, 12, null, 3, INK.brassDark);
  ctx.beginPath();
  ctx.arc(b.x + 24, b.y + b.h / 2, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
  ctx.strokeStyle = INK.sick;
  ctx.lineWidth = 4;
  ctx.stroke();
  writeText(ctx, state.room.doorOpen ? 'no hint needed' : `hint if stalled ${Math.ceil(wait)}s`, b.x + 44, b.y + b.h / 2 + 1, 14, INK.boneDim, 'left');
}

export function isOnHintButton(x, y) {
  const b = HINT_BUTTON;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

// One line of narration across the bottom of the room.
export function drawCaption(ctx, state) {
  const remaining = state.caption.until - state.clock;
  if (remaining <= 0 || !state.caption.text) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, remaining * 2);
  const isHint = state.caption.text.startsWith('HINT');
  inkBox(ctx, 16, 590, VIEW.width - 32, 44, isHint ? INK.sick : 'rgba(10,17,16,0.9)', 3, isHint ? INK.night : INK.brass, 8);
  let size = 21;
  while (size > 14 && measureText(ctx, state.caption.text, size, FONT.display, 'italic bold') > VIEW.width - 64) size -= 1;
  writeText(ctx, state.caption.text, VIEW.width / 2, 613, size, isHint ? INK.night : INK.bone, 'center', FONT.display, 'italic bold');
  ctx.restore();
}

// The name of whatever the pointer is over, so nothing clickable is a guess.
export function drawHoverName(ctx, state, name) {
  if (!name || state.closeUp) return;
  const width = measureText(ctx, name, 17) + 22;
  // above the pointer, or beside it when the pointer is too near the top of the room
  const nearTop = state.pointer.y < 170;
  const wantedX = nearTop ? state.pointer.x - width - 64 : state.pointer.x - width / 2;
  const x = Math.min(VIEW.width - width - 8, Math.max(8, wantedX));
  const y = nearTop ? state.pointer.y - 12 : state.pointer.y - 44;
  inkBox(ctx, x, y, width, 30, INK.bone, 3, INK.night, 6);
  writeText(ctx, name, x + width / 2, y + 16, 17, INK.night, 'center');
}
