// The two screens that are not the room: the title card you start from and the
// ESCAPED card with what the escape cost you (time, moves, hints).

import { INK, FONT, VIEW, inkBox, hatchBox, writeText, softGlow } from '../render/inkStyle.js';
import { drawMoth, SPECIMENS } from '../clues/pinnedMoths.js';
import { formatClock, TOTAL_LOCKS } from '../state/gameState.js';
import { TOTAL_ITEMS } from '../inventory/inventory.js';

export const START_BUTTON = { x: 440, y: 560, w: 400, h: 82 };
export const AGAIN_BUTTON = { x: 440, y: 664, w: 400, h: 76 };

export function isOnButton(button, x, y) {
  return x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

function drawCardBackground(ctx) {
  ctx.fillStyle = INK.wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  hatchBox(ctx, 0, 0, VIEW.width, VIEW.height, 22, INK.night, 0.5, 4);
}

export function drawTitleScreen(ctx, state) {
  drawCardBackground(ctx);
  softGlow(ctx, 640, 250, 420, INK.sick, 0.16);
  const flap = 0.82 + 0.18 * Math.sin(state.clock * 2.2);
  drawMoth(ctx, 640, 226, 190, { ...SPECIMENS[2], wing: INK.bone }, flap);
  writeText(ctx, 'LAST ONE UNPINNED', 640, 404, 78, INK.bone, 'center', FONT.display);
  writeText(ctx, 'An escape room in one frame: the moth collector’s study.', 640, 464, 27, INK.sick, 'center');
  writeText(ctx, 'Three locks. A dial, a keypad, and a door that only opens for wings.', 640, 504, 23, INK.bone, 'center');
  const b = START_BUTTON;
  inkBox(ctx, b.x + 6, b.y + 8, b.w, b.h, INK.night, 0, INK.night, 14);
  inkBox(ctx, b.x, b.y, b.w, b.h, INK.blood, 5, INK.bone, 14);
  writeText(ctx, 'ENTER THE STUDY', b.x + b.w / 2, b.y + b.h / 2 + 2, 36, INK.bone, 'center', FONT.display);
  writeText(ctx, 'Mouse: click to look, take and use.   Keys: 1-5 hold an item, arrows turn the dial, digits type the keypad, H hint, Esc close.', 640, 694, 18, INK.boneDim, 'center');
  writeText(ctx, 'Press Enter or click to begin', 640, 734, 20, INK.bone, 'center', FONT.display, 'italic');
}

export function drawEscapedScreen(ctx, state) {
  drawCardBackground(ctx);
  softGlow(ctx, 640, 300, 560, INK.sick, 0.3);
  drawMoth(ctx, 1136, 118, 92, { ...SPECIMENS[1], wing: INK.bone }, 0.8 + 0.2 * Math.sin(state.clock * 6));
  drawMoth(ctx, 140, 130, 70, { ...SPECIMENS[0], wing: INK.bone }, 0.8 + 0.2 * Math.cos(state.clock * 5));
  writeText(ctx, 'ESCAPED', 640, 170, 128, INK.sick, 'center', FONT.display);
  writeText(ctx, 'The last one unpinned was never the moth. It was you.', 640, 268, 29, INK.bone, 'center', FONT.display, 'italic bold');
  const stats = [
    ['LOCKS OPENED', `${TOTAL_LOCKS} / ${TOTAL_LOCKS}`],
    ['ITEMS FOUND', `${state.everFound.length} / ${TOTAL_ITEMS}`],
    ['TIME', formatClock(state.playSeconds)],
    ['MOVES', String(state.moves)],
    ['HINTS USED', String(state.hintsUsed)],
  ];
  stats.forEach(([name, value], i) => {
    const x = 70 + i * 232;
    inkBox(ctx, x, 330, 212, 150, INK.night, 4, INK.brass, 12);
    writeText(ctx, value, x + 106, 388, 50, INK.bone, 'center', FONT.display);
    writeText(ctx, name, x + 106, 448, 20, INK.sick, 'center');
  });
  const chain = 'journal → moths’ eyes → DIAL → violet bulb → flight path → KEYPAD → jar + crank → one light → MOTH LATCH';
  inkBox(ctx, 70, 512, 1140, 60, INK.bone, 4, INK.night, 10);
  writeText(ctx, chain, 640, 543, 20, INK.night, 'center');
  writeText(ctx, state.hintsUsed === 0 ? 'No hints: you read the room yourself.' : 'Hints only opened when the room had stalled.', 640, 614, 24, INK.bone, 'center');
  const b = AGAIN_BUTTON;
  inkBox(ctx, b.x, b.y, b.w, b.h, INK.blood, 5, INK.bone, 14);
  writeText(ctx, 'PLAY AGAIN  (Enter)', b.x + b.w / 2, b.y + b.h / 2 + 2, 30, INK.bone, 'center', FONT.display);
}
