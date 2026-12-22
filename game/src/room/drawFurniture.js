// Draws what stands in the room: the steel specimen safe with its keypad, the desk
// with the dial-locked drawer, the open journal, the loupe, and the lamp with the
// odd violet socket. Each piece shows its own state (open, emptied, lit).

import { INK, inkBox, inkCircle, hatchBox, brassTag, softGlow, writeText } from '../render/inkStyle.js';
import { SPOTS } from './roomLayout.js';
import { drawDialOnDrawer } from '../locks/dialLock.js';
import { drawKeypadOnSafe } from '../locks/keypadLock.js';
import { drawItemIcon } from '../inventory/inventory.js';

function drawSpecimenSafe(ctx, state) {
  const c = SPOTS.cabinet;
  const open = state.slide.cabinet;
  // things kept on top: stacked specimen boxes and a bell jar
  inkBox(ctx, c.x + 18, c.y - 30, 84, 30, INK.wood, 3);
  inkBox(ctx, c.x + 30, c.y - 52, 60, 22, INK.woodDark, 3);
  ctx.beginPath();
  ctx.moveTo(c.x + 128, c.y);
  ctx.lineTo(c.x + 128, c.y - 40);
  ctx.quadraticCurveTo(c.x + 156, c.y - 78, c.x + 184, c.y - 40);
  ctx.lineTo(c.x + 184, c.y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(170,205,195,0.25)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK.night;
  ctx.stroke();
  inkCircle(ctx, c.x + 156, c.y - 18, 9, INK.boneDim, 2);
  // the safe body
  inkBox(ctx, c.x, c.y, c.w, c.h, INK.steel, 5);
  hatchBox(ctx, c.x, c.y, c.w, c.h, 16, INK.steelDark, 0.7, 3);
  inkBox(ctx, c.x - 8, c.y - 6, c.w + 16, 16, INK.steelDark, 3.5);
  inkBox(ctx, c.x - 6, c.y + c.h - 14, c.w + 12, 16, INK.steelDark, 3.5);
  // a warning band and a maker's plate over the keypad column
  ctx.save();
  ctx.beginPath();
  ctx.rect(c.x + 106, c.y + 24, 92, 14);
  ctx.clip();
  ctx.fillStyle = INK.sick;
  ctx.fillRect(c.x + 106, c.y + 24, 92, 14);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 6;
  for (let stripe = -14; stripe < 100; stripe += 16) {
    ctx.beginPath();
    ctx.moveTo(c.x + 106 + stripe, c.y + 40);
    ctx.lineTo(c.x + 120 + stripe, c.y + 22);
    ctx.stroke();
  }
  ctx.restore();
  inkBox(ctx, c.x + 106, c.y + 24, 92, 14, 'rgba(0,0,0,0)', 2.5);
  inkBox(ctx, c.x + 108, c.y + 48, 88, 22, INK.brass, 2.5, INK.night, 3);
  writeText(ctx, 'SPECIMENS', c.x + 152, c.y + 60, 12, INK.night, 'center');
  // the compartment behind the door
  const door = { x: c.x + 12, y: c.y + 24, w: 88, h: c.h - 52 };
  inkBox(ctx, door.x, door.y, door.w, door.h, INK.night, 3.5);
  if (open > 0.05) {
    inkBox(ctx, door.x + 4, door.y + 150, door.w - 8, 8, INK.steelDark, 2);
    inkBox(ctx, door.x + 4, door.y + 250, door.w - 8, 8, INK.steelDark, 2);
    if (!state.everFound.includes('jar')) {
      softGlow(ctx, door.x + 44, door.y + 112, 50, INK.bone, 0.25);
      drawItemIcon(ctx, 'jar', door.x + 44, door.y + 112, 66);
    }
    if (!state.everFound.includes('crank')) drawItemIcon(ctx, 'crank', door.x + 44, door.y + 214, 58);
  }
  // the door leaf swings out to the left and narrows
  const leaf = door.w * (1 - 0.8 * open);
  if (leaf > 6) {
    const lx = door.x - (open > 0.05 ? 10 * open : 0);
    inkBox(ctx, lx, door.y, leaf, door.h, INK.steel, 3.5);
    hatchBox(ctx, lx, door.y, leaf, door.h, 11, INK.steelDark, 0.6, 2);
    if (open < 0.3) {
      // the wheel handle
      inkCircle(ctx, lx + leaf / 2, door.y + 150, 24, null, 6, INK.night);
      inkCircle(ctx, lx + leaf / 2, door.y + 150, 24, null, 3, INK.brass);
      inkCircle(ctx, lx + leaf / 2, door.y + 150, 6, INK.brass, 2);
      for (let rivet = 0; rivet < 5; rivet += 1) inkCircle(ctx, lx + 10, door.y + 16 + rivet * 62, 3.5, INK.steelDark, 1.5);
    }
  }
  drawKeypadOnSafe(ctx, state, SPOTS.keypad);
  brassTag(ctx, 'LOCK 2 · KEYPAD', c.x + c.w / 2, c.y + 248, 19, state.room.cabinetOpen);
}

function drawDesk(ctx, state) {
  const d = SPOTS.desk;
  // legs
  inkBox(ctx, d.x + 14, d.y + 20, 26, 122, INK.woodDark, 3.5);
  inkBox(ctx, d.x + d.w - 40, d.y + 20, 26, 122, INK.woodDark, 3.5);
  // apron and top
  inkBox(ctx, d.x + 8, d.y + 12, d.w - 16, 92, INK.wood, 4);
  hatchBox(ctx, d.x + 8, d.y + 12, d.w - 16, 92, 13, INK.woodDark, 0.6, 2.5);
  inkBox(ctx, d.x - 10, d.y, d.w + 20, 16, INK.wood, 4);
  drawDrawer(ctx, state);
}

function drawDrawer(ctx, state) {
  const r = SPOTS.drawer;
  const out = state.slide.drawer;
  if (out > 0.02) {
    // the drawer pulled toward us: its open top shows what it holds
    const drop = 26 * out;
    inkBox(ctx, r.x - 6, r.y + 4, r.w + 12, 30 + drop, INK.night, 3.5);
    if (!state.everFound.includes('bulb')) {
      softGlow(ctx, r.x + 66, r.y + 18 + drop * 0.5, 34, INK.uvGlow, 0.5);
      drawItemIcon(ctx, 'bulb', r.x + 66, r.y + 20 + drop * 0.5, 40);
    }
    if (!state.everFound.includes('page')) drawItemIcon(ctx, 'page', r.x + 150, r.y + 20 + drop * 0.5, 40);
    inkBox(ctx, r.x - 10, r.y + 30 + drop, r.w + 20, 54, INK.wood, 4);
    hatchBox(ctx, r.x - 10, r.y + 30 + drop, r.w + 20, 54, 10, INK.woodDark, 0.5, 2);
    drawDialOnDrawer(ctx, state, r.x + r.w / 2, r.y + 56 + drop);
    brassTag(ctx, 'LOCK 1 · DIAL', r.x + r.w / 2, r.y + 106 + drop, 19, true);
    return;
  }
  inkBox(ctx, r.x, r.y + 6, r.w, 58, INK.wood, 4);
  hatchBox(ctx, r.x, r.y + 6, r.w, 58, 10, INK.woodDark, 0.5, 2);
  drawDialOnDrawer(ctx, state, r.x + r.w / 2, r.y + 35);
  brassTag(ctx, 'LOCK 1 · DIAL', r.x + r.w / 2, r.y + 88, 19, false);
}

function drawJournal(ctx) {
  const j = SPOTS.journal;
  const baseY = SPOTS.desk.y;
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK.night;
  for (const side of [0, 1]) {
    ctx.beginPath();
    const x0 = j.x + 4 + side * 56;
    ctx.moveTo(x0, baseY - 2);
    ctx.lineTo(x0 + 8, baseY - 24);
    ctx.quadraticCurveTo(x0 + 34, baseY - 32, x0 + 58, baseY - 22);
    ctx.lineTo(x0 + 54, baseY - 2);
    ctx.closePath();
    ctx.fillStyle = INK.bone;
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let line = 0; line < 3; line += 1) {
      ctx.beginPath();
      ctx.moveTo(x0 + 13, baseY - 9 - line * 5);
      ctx.lineTo(x0 + 47, baseY - 9 - line * 5);
      ctx.stroke();
    }
    ctx.lineWidth = 3;
  }
}

function drawLoupeOnDesk(ctx, state) {
  if (state.everFound.includes('loupe')) return;
  const l = SPOTS.loupe;
  softGlow(ctx, l.x + 30, SPOTS.desk.y - 14, 30, INK.brass, 0.3);
  ctx.save();
  ctx.translate(l.x + 30, SPOTS.desk.y - 14);
  ctx.scale(1, 0.6);
  drawItemIcon(ctx, 'loupe', 0, 0, 44);
  ctx.restore();
}

function drawLamp(ctx, state) {
  const l = SPOTS.lamp;
  const baseY = SPOTS.desk.y;
  const cx = l.x + 66;
  // base and goose neck
  inkBox(ctx, cx - 28, baseY - 10, 56, 10, INK.brass, 3, INK.night, 4);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 10);
  ctx.quadraticCurveTo(cx + 26, baseY - 70, cx - 16, baseY - 96);
  ctx.stroke();
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  // the shade, opening to the left toward the wall of moths
  const hx = cx - 26;
  const hy = baseY - 100;
  ctx.beginPath();
  ctx.moveTo(hx + 18, hy - 22);
  ctx.lineTo(hx + 18, hy + 22);
  ctx.lineTo(hx - 26, hy + 34);
  ctx.lineTo(hx - 26, hy - 34);
  ctx.closePath();
  ctx.fillStyle = INK.steelDark;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK.night;
  ctx.stroke();
  // the socket, and the bulb once it is in
  if (state.room.bulbInLamp) {
    inkCircle(ctx, hx - 26, hy, 15, state.room.lampOn ? INK.uvGlow : INK.violet, 3);
    if (state.room.lampOn) {
      softGlow(ctx, hx - 26, hy, 150, INK.violet, 0.9);
      softGlow(ctx, hx - 26, hy, 44, INK.uvGlow, 0.9);
    }
  } else {
    inkCircle(ctx, hx - 22, hy, 9, INK.night, 3, INK.violet);
    writeText(ctx, '?', hx - 22, hy + 1, 13, INK.uvGlow, 'center');
  }
  // switch
  inkCircle(ctx, cx + 14, baseY - 14, 5, state.room.lampOn ? INK.sick : INK.blood, 2);
}

// A low chest of shallow drawers under the window: hundreds of moths, sorted.
function drawSpecimenChest(ctx) {
  const c = SPOTS.chest;
  inkBox(ctx, c.x, c.y + 8, c.w, c.h - 8, INK.wood, 4);
  hatchBox(ctx, c.x, c.y + 8, c.w, c.h - 8, 12, INK.woodDark, 0.55, 2.5);
  inkBox(ctx, c.x - 8, c.y, c.w + 16, 12, INK.wood, 3.5);
  for (let row = 0; row < 4; row += 1) {
    const y = c.y + 18 + row * 26;
    // drawers grow deeper toward the floor: smallest wingspans are kept at the top
    inkBox(ctx, c.x + 10, y, c.w - 20, 21, INK.woodDark, 2.5);
    inkBox(ctx, c.x + 24, y + 5, 46 + row * 12, 11, INK.bone, 1.5);
    inkCircle(ctx, c.x + c.w - 30, y + 10, 4.5, INK.brass, 2);
  }
}

// The collector's net, leaning in the corner by the door with its mesh torn.
function drawButterflyNet(ctx) {
  const n = SPOTS.net;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(n.x + 46, n.y + n.h);
  ctx.lineTo(n.x + 24, n.y + 62);
  ctx.stroke();
  ctx.strokeStyle = INK.wood;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // hoop and hanging mesh
  ctx.beginPath();
  ctx.moveTo(n.x + 4, n.y + 40);
  ctx.quadraticCurveTo(n.x + 10, n.y + 132, n.x + 30, n.y + 150);
  ctx.quadraticCurveTo(n.x + 40, n.y + 110, n.x + 44, n.y + 40);
  ctx.closePath();
  ctx.fillStyle = 'rgba(234,223,194,0.2)';
  ctx.fill();
  ctx.strokeStyle = INK.boneDim;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(n.x + 4 + i * 8, n.y + 40);
    ctx.lineTo(n.x + 14 + i * 5, n.y + 132 - i * 4);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(n.x + 24, n.y + 38, 22, 9, -0.1, 0, Math.PI * 2);
  ctx.strokeStyle = INK.night;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

// Soft shadows where the heavy furniture meets the floor.
function drawFloorShadows(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,9,9,0.42)';
  for (const [x, y, rx, ry] of [[355, 546, 128, 11], [695, 544, 226, 12], [125, 528, 104, 9], [1090, 526, 132, 9]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Furniture layer, drawn over the room shell and under the light.
export function drawFurniture(ctx, state) {
  drawFloorShadows(ctx);
  drawSpecimenChest(ctx);
  drawButterflyNet(ctx);
  drawSpecimenSafe(ctx, state);
  drawDesk(ctx, state);
  drawJournal(ctx);
  drawLoupeOnDesk(ctx, state);
  drawLamp(ctx, state);
}
