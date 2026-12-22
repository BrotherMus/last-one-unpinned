// LOCK 1 of 3: the three-ring dial on the desk drawer. Each ring is a heavy brass
// wheel of ten digits; it turns one notch a click, with a ratchet tick, and eases
// into place instead of jumping. The answer is the pinned moths' eye-spots.

import { INK, FONT, inkBox, inkCircle, writeText, approach } from '../render/inkStyle.js';
import { CLOSE_UP_PANEL, drawCloseUpFrame } from '../ui/closeUpFrame.js';
import { dialCodeFromMoths } from '../clues/pinnedMoths.js';
import { showCaption, noteProgress, countMove } from '../state/gameState.js';
import { writeNote } from '../clues/notebook.js';

const RING_RADIUS = 92;
const OPEN_DELAY = 0.9;

function ringCenter(ring) {
  return { x: CLOSE_UP_PANEL.x + 180 + ring * 220, y: CLOSE_UP_PANEL.y + 290 };
}

export function isDialSolved(state) {
  const code = dialCodeFromMoths();
  return state.dial.digits.every((digit, i) => digit === code[i]);
}

export function turnDialRing(state, ring, step, sounds) {
  if (state.dial.solvedAt !== null) return;
  const dial = state.dial;
  dial.ring = ring;
  dial.digits[ring] = (dial.digits[ring] + step + 10) % 10;
  // keep the eased angle on the short way round
  dial.shown[ring] -= step;
  countMove(state);
  sounds.dialTick();
  if (isDialSolved(state)) {
    dial.solvedAt = state.clock;
    sounds.lockOpens();
  }
}

// Which ring, and which way, a click inside the close-up means.
export function dialTurnAt(x, y) {
  for (let ring = 0; ring < 3; ring += 1) {
    const c = ringCenter(ring);
    if (Math.hypot(x - c.x, y - c.y) <= RING_RADIUS + 14) return { ring, step: x < c.x ? -1 : 1 };
  }
  return null;
}

export function turnDialWithKey(state, key, sounds) {
  const dial = state.dial;
  if (key === 'ArrowLeft') dial.ring = (dial.ring + 2) % 3;
  else if (key === 'ArrowRight') dial.ring = (dial.ring + 1) % 3;
  else if (key === 'ArrowUp') turnDialRing(state, dial.ring, 1, sounds);
  else if (key === 'ArrowDown') turnDialRing(state, dial.ring, -1, sounds);
  else return false;
  return true;
}

// Eases every ring toward its notch, and opens the drawer a beat after the last click.
export function settleDial(state, dt, sounds) {
  const dial = state.dial;
  for (let ring = 0; ring < 3; ring += 1) dial.shown[ring] = approach(dial.shown[ring], 0, 14, dt);
  if (dial.solvedAt !== null && !state.room.drawerOpen && state.clock - dial.solvedAt > OPEN_DELAY) {
    state.room.drawerOpen = true;
    if (state.closeUp === 'dial') state.closeUp = null;
    sounds.drawerSlides();
    noteProgress(state);
    writeNote(state, 'dial', `Hidden in plain sight: the moths’ eyes were the dial, ${dialCodeFromMoths().join('-')}.`);
    showCaption(state, 'The rings line up. The drawer slides out: a violet bulb and a torn ledger page.', 7);
  }
}

function drawRing(ctx, state, ring) {
  const c = ringCenter(ring);
  const dial = state.dial;
  const chosen = dial.ring === ring && dial.solvedAt === null;
  const solved = dial.solvedAt !== null;
  inkCircle(ctx, c.x + 5, c.y + 7, RING_RADIUS + 8, INK.night, 0);
  inkCircle(ctx, c.x, c.y, RING_RADIUS + 8, solved ? INK.sick : INK.brass, 5);
  inkCircle(ctx, c.x, c.y, RING_RADIUS - 30, INK.woodDark, 4);
  const offset = dial.shown[ring];
  for (let d = 0; d < 10; d += 1) {
    const turn = ((d - dial.digits[ring] - offset) * Math.PI * 2) / 10 - Math.PI / 2;
    const x = c.x + Math.cos(turn) * (RING_RADIUS - 12);
    const y = c.y + Math.sin(turn) * (RING_RADIUS - 12);
    const isTop = d === dial.digits[ring];
    writeText(ctx, String(d), x, y + 1, isTop ? 34 : 22, isTop ? INK.night : INK.woodDark, 'center', FONT.display);
    // notch between digits
    const notch = turn + Math.PI / 10;
    ctx.strokeStyle = INK.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(notch) * (RING_RADIUS - 28), c.y + Math.sin(notch) * (RING_RADIUS - 28));
    ctx.lineTo(c.x + Math.cos(notch) * (RING_RADIUS + 6), c.y + Math.sin(notch) * (RING_RADIUS + 6));
    ctx.stroke();
  }
  // the red pointer the top digit sits under
  ctx.beginPath();
  ctx.moveTo(c.x, c.y - RING_RADIUS - 4);
  ctx.lineTo(c.x - 16, c.y - RING_RADIUS - 36);
  ctx.lineTo(c.x + 16, c.y - RING_RADIUS - 36);
  ctx.closePath();
  ctx.fillStyle = INK.blood;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK.night;
  ctx.stroke();
  // turn arrows in the hub
  writeText(ctx, '◄', c.x - 30, c.y + 2, 30, chosen ? INK.sick : INK.boneDim, 'center');
  writeText(ctx, '►', c.x + 30, c.y + 2, 30, chosen ? INK.sick : INK.boneDim, 'center');
  if (chosen) inkCircle(ctx, c.x, c.y, RING_RADIUS + 17, null, 3, INK.sick);
}

export function drawDialCloseUp(ctx, state) {
  const p = CLOSE_UP_PANEL;
  drawCloseUpFrame(ctx, 'LOCK 1 · DIAL — the desk drawer', 'Three brass rings. Click a ring’s left or right side to turn it.');
  for (let ring = 0; ring < 3; ring += 1) drawRing(ctx, state, ring);
  const reading = state.dial.digits.join('  ·  ');
  inkBox(ctx, p.x + 250, p.y + 424, 300, 64, INK.night, 4, INK.brass, 10);
  writeText(ctx, reading, p.x + 400, p.y + 457, 40, state.dial.solvedAt !== null ? INK.sick : INK.bone, 'center', FONT.display);
  writeText(ctx, state.dial.solvedAt !== null ? 'CLICK — it gives.' : 'Arrow keys also turn', p.x + 660, p.y + 458, 19, INK.boneDim, 'center');
  writeText(ctx, 'Who is watching you?', p.x + 136, p.y + 458, 19, INK.boneDim, 'center', FONT.display, 'italic');
}

// The lock as it shows on the drawer front in the room: three small wheels.
export function drawDialOnDrawer(ctx, state, cx, cy) {
  inkBox(ctx, cx - 78, cy - 25, 156, 50, state.room.drawerOpen ? INK.sick : INK.brass, 3.5, INK.night, 10);
  for (let ring = 0; ring < 3; ring += 1) {
    const x = cx - 50 + ring * 50;
    inkCircle(ctx, x, cy, 20, INK.woodDark, 3);
    // rim ticks, so each wheel reads as a dial even at a distance
    ctx.strokeStyle = INK.brass;
    ctx.lineWidth = 2;
    for (let tick = 0; tick < 10; tick += 1) {
      const turn = (tick * Math.PI * 2) / 10;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(turn) * 15, cy + Math.sin(turn) * 15);
      ctx.lineTo(x + Math.cos(turn) * 19, cy + Math.sin(turn) * 19);
      ctx.stroke();
    }
    writeText(ctx, String(state.dial.digits[ring]), x, cy + 1, 22, INK.bone, 'center', FONT.display);
  }
}
