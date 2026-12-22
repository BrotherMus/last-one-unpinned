// The clue hidden in plain sight: three moths pinned over the desk from the first
// second of the game. Their eye-spots are the drawer's dial code, read in the order
// the journal gives (smallest wingspan first). The code is worked out from this
// table, never typed twice, so the wall and the lock cannot disagree.

import { INK, FONT, inkBox, inkCircle, hatchBox, writeText } from '../render/inkStyle.js';

export const SPECIMENS = [
  { id: 'pale-sexton', name: 'Pale Sexton', wingspanMm: 31, eyeSpots: 4, wing: '#8d9a7a', frame: { x: 516, y: 146, w: 108, h: 118 } },
  { id: 'widow-atlas', name: 'Widow Atlas', wingspanMm: 58, eyeSpots: 2, wing: '#9a6a4c', frame: { x: 642, y: 106, w: 156, h: 162 } },
  { id: 'ash-countess', name: 'Ash Countess', wingspanMm: 44, eyeSpots: 6, wing: '#7d7f94', frame: { x: 816, y: 130, w: 124, h: 136 } },
];

export function mothsBySmallestWingspan() {
  return [...SPECIMENS].sort((a, b) => a.wingspanMm - b.wingspanMm);
}

export function dialCodeFromMoths() {
  return mothsBySmallestWingspan().map((moth) => moth.eyeSpots);
}

// Where the eye-spots sit on a wing pair, in half-wingspans from the body.
function eyeSpotPlaces(count) {
  if (count === 2) return [[0.52, -0.2]];
  if (count === 4) return [[0.56, -0.24], [0.36, 0.3]];
  return [[0.68, -0.3], [0.36, -0.16], [0.38, 0.32]];
}

export function drawMoth(ctx, cx, cy, halfSpan, specimen, flap = 1) {
  const s = halfSpan;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * flap, 1);
    // forewing
    ctx.beginPath();
    ctx.moveTo(0.04 * s, -0.12 * s);
    ctx.quadraticCurveTo(0.5 * s, -0.78 * s, 1.0 * s, -0.5 * s);
    ctx.quadraticCurveTo(0.92 * s, -0.06 * s, 0.42 * s, 0.1 * s);
    ctx.quadraticCurveTo(0.2 * s, 0.1 * s, 0.04 * s, 0.02 * s);
    ctx.closePath();
    ctx.fillStyle = specimen.wing;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.strokeStyle = INK.night;
    ctx.stroke();
    // hindwing
    ctx.beginPath();
    ctx.moveTo(0.04 * s, 0.02 * s);
    ctx.quadraticCurveTo(0.6 * s, 0.06 * s, 0.7 * s, 0.4 * s);
    ctx.quadraticCurveTo(0.42 * s, 0.72 * s, 0.1 * s, 0.42 * s);
    ctx.closePath();
    ctx.fillStyle = specimen.wing;
    ctx.fill();
    ctx.stroke();
    // wing veins, cut like a print
    ctx.lineWidth = Math.max(1, s * 0.022);
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0.06 * s, -0.08 * s);
    ctx.lineTo(0.86 * s, -0.46 * s);
    ctx.moveTo(0.06 * s, -0.04 * s);
    ctx.lineTo(0.8 * s, -0.16 * s);
    ctx.moveTo(0.08 * s, 0.1 * s);
    ctx.lineTo(0.5 * s, 0.5 * s);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // the eyes
    for (const [px, py] of eyeSpotPlaces(specimen.eyeSpots)) {
      inkCircle(ctx, px * s, py * s, 0.15 * s, INK.bone, Math.max(1.2, s * 0.04));
      inkCircle(ctx, px * s, py * s, 0.085 * s, INK.night, 0);
      inkCircle(ctx, px * s + 0.02 * s, py * s - 0.02 * s, 0.035 * s, INK.blood, 0);
    }
    ctx.restore();
  }
  // body, head, antennae and the pin through the thorax
  ctx.beginPath();
  ctx.ellipse(0, 0.12 * s, 0.085 * s, 0.4 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK.night;
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, s * 0.035);
  ctx.strokeStyle = INK.night;
  ctx.beginPath();
  ctx.moveTo(-0.03 * s, -0.26 * s);
  ctx.quadraticCurveTo(-0.16 * s, -0.5 * s, -0.3 * s, -0.56 * s);
  ctx.moveTo(0.03 * s, -0.26 * s);
  ctx.quadraticCurveTo(0.16 * s, -0.5 * s, 0.3 * s, -0.56 * s);
  ctx.stroke();
  ctx.restore();
}

function drawPin(ctx, cx, cy, s) {
  inkCircle(ctx, cx, cy - 0.02 * s, Math.max(2.5, 0.06 * s), INK.blood, 1.2);
}

// The three frames as they hang in the room. The brass plates are deliberately too
// small to read from here: the loupe is what makes the wingspans legible.
export function drawMothFrames(ctx, state) {
  for (const moth of SPECIMENS) {
    const f = moth.frame;
    // hanging wire
    ctx.strokeStyle = INK.night;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(f.x + 14, f.y);
    ctx.lineTo(f.x + f.w / 2, f.y - 20);
    ctx.lineTo(f.x + f.w - 14, f.y);
    ctx.stroke();
    inkBox(ctx, f.x, f.y, f.w, f.h, INK.woodDark, 4);
    inkBox(ctx, f.x + 9, f.y + 9, f.w - 18, f.h - 18, INK.bone, 2.5);
    hatchBox(ctx, f.x + 9, f.y + 9, f.w - 18, f.h - 18, 9, INK.boneDim, 0.35, 1);
    const half = (f.w - 34) / 2;
    drawMoth(ctx, f.x + f.w / 2, f.y + f.h / 2 - 2, half, moth);
    drawPin(ctx, f.x + f.w / 2, f.y + f.h / 2 - 2, half);
    // brass plate
    inkBox(ctx, f.x + f.w / 2 - 22, f.y + f.h + 4, 44, 13, INK.brass, 2);
    writeText(ctx, `${moth.wingspanMm} mm`, f.x + f.w / 2, f.y + f.h + 11, 8, INK.night, 'center');
  }
}

// What the loupe shows: the same three moths, large, with plates you can read.
export function drawMothsUnderLoupe(ctx, panel) {
  const lensY = panel.y + 268;
  const places = [panel.x + 150, panel.x + 400, panel.x + 650];
  SPECIMENS.forEach((moth, i) => {
    const cx = places[i];
    inkCircle(ctx, cx, lensY, 112, INK.bone, 7, INK.brassDark);
    inkCircle(ctx, cx, lensY, 118, null, 4, INK.brass);
    const half = 44 + moth.wingspanMm * 0.86;
    drawMoth(ctx, cx, lensY - 6, half, moth);
    drawPin(ctx, cx, lensY - 6, half);
    inkBox(ctx, cx - 100, lensY + 132, 200, 62, INK.brass, 3, INK.night, 6);
    writeText(ctx, moth.name, cx, lensY + 150, 19, INK.night, 'center', FONT.display);
    writeText(ctx, `wingspan ${moth.wingspanMm} mm`, cx, lensY + 177, 20, INK.night, 'center');
  });
}
