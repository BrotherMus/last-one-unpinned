// Draws the shell of the one room: papered wall, wainscot, floorboards, the blood-red
// rug, the tall window with its curtain and moon, and the handleless door with its
// crank lantern. Furniture, light and clues are layered on by their own files.

import { INK, VIEW, inkBox, inkCircle, hatchBox, softGlow, brassTag } from '../render/inkStyle.js';
import { SPOTS } from './roomLayout.js';
import { drawLatchEye } from '../locks/mothLatch.js';

const DOOR_WOOD = '#66412d';

// Darkened corners pull the eye to the middle of the room, and keep it uneasy.
function drawVignette(ctx) {
  const top = VIEW.hudBottom;
  const height = VIEW.roomBottom - top;
  for (const [x0, x1] of [[0, 150], [VIEW.width, VIEW.width - 150]]) {
    const edge = ctx.createLinearGradient(x0, 0, x1, 0);
    edge.addColorStop(0, 'rgba(5,9,9,0.5)');
    edge.addColorStop(1, 'rgba(5,9,9,0)');
    ctx.fillStyle = edge;
    ctx.fillRect(Math.min(x0, x1), top, 150, height);
  }
  const ceiling = ctx.createLinearGradient(0, top, 0, top + 70);
  ceiling.addColorStop(0, 'rgba(5,9,9,0.45)');
  ceiling.addColorStop(1, 'rgba(5,9,9,0)');
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, top, VIEW.width, 70);
}

function drawWall(ctx) {
  ctx.fillStyle = INK.wall;
  ctx.fillRect(0, VIEW.hudBottom, VIEW.width, VIEW.floorY - VIEW.hudBottom);
  // wallpaper: pale stripes and a small repeated moth, the collector's own pattern
  ctx.fillStyle = INK.wallStripe;
  for (let x = 0; x < VIEW.width; x += 64) ctx.fillRect(x, VIEW.hudBottom, 30, 380);
  ctx.strokeStyle = 'rgba(234,223,194,0.09)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    for (let x = 15 + (row % 2) * 32; x < VIEW.width; x += 64) {
      const y = 104 + row * 76;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 13, y - 13, x - 15, y + 2);
      ctx.quadraticCurveTo(x - 9, y + 9, x, y + 3);
      ctx.quadraticCurveTo(x + 9, y + 9, x + 15, y + 2);
      ctx.quadraticCurveTo(x + 13, y - 13, x, y);
      ctx.stroke();
    }
  }
  // picture rail and wainscot
  ctx.fillStyle = INK.night;
  ctx.fillRect(0, 86, VIEW.width, 5);
  inkBox(ctx, -4, 450, VIEW.width + 8, 70, INK.wainscot, 4);
  hatchBox(ctx, 0, 454, VIEW.width, 64, 12, INK.night, 0.5, 2);
  for (let x = 40; x < VIEW.width; x += 124) inkBox(ctx, x, 462, 96, 46, INK.wainscot, 2.5);
}

function drawFloor(ctx) {
  ctx.fillStyle = INK.woodDark;
  ctx.fillRect(0, VIEW.floorY, VIEW.width, VIEW.roomBottom - VIEW.floorY);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 3;
  for (let i = -6; i <= 20; i += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + (i - 7) * 86, VIEW.floorY);
    ctx.lineTo(640 + (i - 7) * 150, VIEW.roomBottom);
    ctx.stroke();
  }
  ctx.fillStyle = INK.night;
  ctx.fillRect(0, VIEW.floorY - 3, VIEW.width, 6);
  // the rug
  ctx.beginPath();
  ctx.ellipse(690, 588, 300, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK.blood;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK.night;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(690, 588, 262, 30, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 9]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWindow(ctx, state) {
  const w = SPOTS.window;
  const closed = state.slide.curtain;
  inkBox(ctx, w.x - 8, w.y - 8, w.w + 16, w.h + 16, INK.woodDark, 4);
  // night sky and moon
  inkBox(ctx, w.x, w.y, w.w, w.h, '#0d1f2b', 3);
  hatchBox(ctx, w.x, w.y, w.w, w.h, 10, '#17364a', 0.8, 2);
  softGlow(ctx, w.x + 88, w.y + 86, 90, INK.moon, 0.45);
  inkCircle(ctx, w.x + 88, w.y + 86, 36, INK.moon, 3);
  inkCircle(ctx, w.x + 76, w.y + 78, 7, '#b4c9bd', 0);
  inkCircle(ctx, w.x + 100, w.y + 98, 5, '#b4c9bd', 0);
  // moths gathered on the outside of the glass
  ctx.fillStyle = INK.night;
  for (const [mx, my] of [[30, 150], [128, 40], [140, 176], [52, 206]]) {
    ctx.beginPath();
    ctx.moveTo(w.x + mx, w.y + my);
    ctx.lineTo(w.x + mx - 9, w.y + my - 7);
    ctx.lineTo(w.x + mx - 7, w.y + my + 5);
    ctx.lineTo(w.x + mx, w.y + my + 2);
    ctx.lineTo(w.x + mx + 7, w.y + my + 5);
    ctx.lineTo(w.x + mx + 9, w.y + my - 7);
    ctx.closePath();
    ctx.fill();
  }
  // mullions
  ctx.fillStyle = INK.woodDark;
  ctx.fillRect(w.x + w.w / 2 - 4, w.y, 8, w.h);
  ctx.fillRect(w.x, w.y + w.h / 2 - 4, w.w, 8);
  // the curtain: bunched at the left when open, drawn right across when closed
  const curtainWidth = 34 + (w.w - 22) * closed;
  ctx.save();
  ctx.beginPath();
  ctx.rect(w.x - 10, w.y - 12, w.w + 24, w.h + 30);
  ctx.clip();
  inkBox(ctx, w.x - 8, w.y - 6, curtainWidth, w.h + 18, '#3d1512', 3.5);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 2.5;
  const folds = Math.max(3, Math.floor(curtainWidth / 16));
  for (let i = 1; i < folds; i += 1) {
    const fx = w.x - 8 + (curtainWidth * i) / folds;
    ctx.beginPath();
    ctx.moveTo(fx, w.y - 6);
    ctx.quadraticCurveTo(fx + 5, w.y + w.h / 2, fx - 2, w.y + w.h + 12);
    ctx.stroke();
  }
  ctx.restore();
  // rail
  inkBox(ctx, w.x - 18, w.y - 20, w.w + 36, 9, INK.brass, 2.5, INK.night, 4);
}

function drawDoor(ctx, state) {
  const d = SPOTS.door;
  const open = state.slide.door;
  inkBox(ctx, d.x - 14, d.y - 14, d.w + 28, d.h + 14, INK.woodDark, 4);
  // what is beyond the door: a sick bright morning
  inkBox(ctx, d.x, d.y, d.w, d.h, open > 0.02 ? '#e9e8a6' : INK.night, 3);
  if (open > 0.02) {
    hatchBox(ctx, d.x, d.y, d.w, d.h, 16, INK.sick, 0.55, 3);
    softGlow(ctx, d.x + d.w / 2, d.y + d.h / 2, 300, INK.sick, 0.35 * open);
  }
  // the door leaf, hinged on the right, narrowing as it swings in
  const leaf = d.w * (1 - 0.72 * open);
  const lx = d.x + d.w - leaf;
  inkBox(ctx, lx, d.y, leaf, d.h, DOOR_WOOD, 4);
  hatchBox(ctx, lx, d.y, leaf, d.h, 18, INK.woodDark, 0.5, 3);
  const panelW = leaf - 44;
  if (panelW > 20) {
    inkBox(ctx, lx + 22, d.y + 96, panelW, 110, DOOR_WOOD, 3);
    inkBox(ctx, lx + 22, d.y + 226, panelW, 122, DOOR_WOOD, 3);
    hatchBox(ctx, lx + 22, d.y + 226, panelW, 122, 9, INK.night, 0.3, 1.5);
  }
  // iron straps with rivets where a handle should be
  inkBox(ctx, lx, d.y + 70, leaf, 14, INK.steelDark, 2.5);
  inkBox(ctx, lx, d.y + 208, leaf, 10, INK.steelDark, 2.5);
  for (let rx = lx + 12; rx < lx + leaf - 6; rx += 26) inkCircle(ctx, rx, d.y + 77, 3, INK.steel, 1);
  if (open < 0.5) {
    drawLatchEye(ctx, state);
    brassTag(ctx, 'LOCK 3 · MOTH LATCH', d.x + d.w / 2, d.y + 258, 19, state.room.doorOpen);
  }
}

function drawLantern(ctx, state) {
  const l = SPOTS.lantern;
  const cx = l.x + l.w / 2;
  const on = state.room.lanternOn;
  // bracket
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, l.y);
  ctx.lineTo(cx, l.y + 14);
  ctx.stroke();
  inkBox(ctx, cx - 30, l.y + 10, 60, 12, INK.brass, 3, INK.night, 3);
  inkBox(ctx, cx - 24, l.y + 22, 48, 46, on ? '#e3f08a' : '#56665c', 3.5);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, l.y + 22);
  ctx.lineTo(cx, l.y + 68);
  ctx.moveTo(cx - 24, l.y + 45);
  ctx.lineTo(cx + 24, l.y + 45);
  ctx.stroke();
  inkBox(ctx, cx - 30, l.y + 66, 60, 11, INK.brass, 3, INK.night, 3);
  if (on) {
    // the lantern's light falls in a cone onto the glass eye beneath it
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = INK.sick;
    ctx.beginPath();
    ctx.moveTo(cx - 22, l.y + 76);
    ctx.lineTo(cx + 22, l.y + 76);
    ctx.lineTo(cx + 96, l.y + 240);
    ctx.lineTo(cx - 96, l.y + 240);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // the crank socket on its side, and the crank once fitted
  inkCircle(ctx, cx + 36, l.y + 44, 8, state.room.lanternCranked ? INK.brass : INK.night, 3, state.room.lanternCranked ? INK.night : INK.blood);
  if (state.room.lanternCranked) {
    const turn = state.slide.lantern * Math.PI * 4;
    ctx.strokeStyle = INK.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 36, l.y + 44);
    ctx.lineTo(cx + 36 + Math.cos(turn) * 16, l.y + 44 + Math.sin(turn) * 16);
    ctx.stroke();
    inkCircle(ctx, cx + 36 + Math.cos(turn) * 16, l.y + 44 + Math.sin(turn) * 16, 5, INK.blood, 2);
  }
  if (on) softGlow(ctx, cx, l.y + 44, 120, INK.sick, 0.55);
}

// The back layer of the room, before furniture.
export function drawRoomShell(ctx, state) {
  drawWall(ctx);
  drawFloor(ctx);
  drawVignette(ctx);
  drawWindow(ctx, state);
  drawDoor(ctx, state);
  drawLantern(ctx, state);
}
