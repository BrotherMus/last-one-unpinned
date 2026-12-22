// The light in the room, which is also the last puzzle. Three lights: the moon in
// the window, the violet lamp, the door lantern. Darkness is one sheet laid over
// the room with a hole cut for each light that is on, so drawing the curtain or
// switching the lamp changes what you can see at once.

import { INK, VIEW } from '../render/inkStyle.js';
import { SPOTS } from './roomLayout.js';

let shadeCanvas = null;

function shadeSheet() {
  if (!shadeCanvas) {
    shadeCanvas = document.createElement('canvas');
    shadeCanvas.width = VIEW.width;
    shadeCanvas.height = VIEW.roomBottom - VIEW.hudBottom;
  }
  return shadeCanvas;
}

function cutLight(sheet, x, y, radius, strength) {
  const hole = sheet.createRadialGradient(x, y, 0, x, y, radius);
  hole.addColorStop(0, `rgba(0,0,0,${strength})`);
  hole.addColorStop(0.55, `rgba(0,0,0,${strength * 0.6})`);
  hole.addColorStop(1, 'rgba(0,0,0,0)');
  sheet.fillStyle = hole;
  sheet.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// How dark the room is with the lights as they stand, 0 (lit) to 1 (black).
export function roomDarkness(state) {
  const moon = 1 - state.slide.curtain;
  const lamp = state.slide.lamp;
  return Math.min(0.66, 0.62 - moon * 0.52 + lamp * 0.14);
}

export function drawMoonbeam(ctx, state) {
  const moon = 1 - state.slide.curtain;
  if (moon < 0.03) return;
  const w = SPOTS.window;
  ctx.save();
  ctx.globalAlpha = 0.13 * moon;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = INK.moon;
  ctx.beginPath();
  ctx.moveTo(w.x + 20, w.y);
  ctx.lineTo(w.x + w.w, w.y);
  ctx.lineTo(560, VIEW.roomBottom);
  ctx.lineTo(210, VIEW.roomBottom);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawRoomLight(ctx, state) {
  const top = VIEW.hudBottom;
  const sheet = shadeSheet().getContext('2d');
  sheet.globalCompositeOperation = 'source-over';
  sheet.clearRect(0, 0, VIEW.width, VIEW.roomBottom - top);
  sheet.fillStyle = `rgba(4,8,9,${roomDarkness(state)})`;
  sheet.fillRect(0, 0, VIEW.width, VIEW.roomBottom - top);
  sheet.globalCompositeOperation = 'destination-out';
  const moon = 1 - state.slide.curtain;
  if (moon > 0.03) cutLight(sheet, SPOTS.window.x + 88, SPOTS.window.y + 86 - top, 250, 0.9 * moon);
  if (state.slide.lamp > 0.03) cutLight(sheet, 800, 300 - top, 330, 0.85 * state.slide.lamp);
  if (state.room.lanternOn) cutLight(sheet, 1090, 150 - top, 250, 0.95);
  ctx.drawImage(shadeCanvas, 0, top);
  // the violet lamp stains the whole room
  if (state.slide.lamp > 0.03) {
    ctx.save();
    ctx.globalAlpha = 0.2 * state.slide.lamp;
    ctx.fillStyle = INK.violet;
    ctx.fillRect(0, top, VIEW.width, VIEW.roomBottom - top);
    ctx.restore();
  }
}
