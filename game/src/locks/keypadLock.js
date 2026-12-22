// LOCK 2 of 3: the four-digit keypad on the specimen safe. Keys sink when pressed
// and beep at their own pitch; a wrong code buzzes, shakes the display and clears.
// The answer is the violet flight path, read from the window to the lamp.

import { INK, FONT, inkBox, writeText } from '../render/inkStyle.js';
import { CLOSE_UP_PANEL, drawCloseUpFrame } from '../ui/closeUpFrame.js';
import { keypadCodeFromFlightPath, isFlightPathLit } from '../clues/uvFlightPath.js';
import { showCaption, noteProgress, countMove } from '../state/gameState.js';
import { writeNote } from '../clues/notebook.js';

export const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
const CODE_LENGTH = 4;
const OPEN_DELAY = 0.8;

function keyBox(index) {
  const p = CLOSE_UP_PANEL;
  const col = index % 3;
  const row = Math.floor(index / 3);
  return { x: p.x + 250 + col * 104, y: p.y + 190 + row * 80, w: 92, h: 68 };
}

export function keypadKeyAt(x, y) {
  for (let i = 0; i < KEYPAD_KEYS.length; i += 1) {
    const b = keyBox(i);
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return KEYPAD_KEYS[i];
  }
  return null;
}

export function keypadKeyFromKeyboard(key) {
  if (/^[0-9]$/.test(key)) return key;
  if (key === 'Enter') return 'OK';
  if (key === 'Backspace' || key === 'Delete' || key === 'c' || key === 'C') return 'C';
  return null;
}

export function pressKeypadKey(state, key, sounds) {
  const pad = state.keypad;
  if (pad.solvedAt !== null) return;
  pad.pressedKey = key;
  pad.pressedAt = state.clock;
  countMove(state);
  if (key === 'C') {
    pad.entry = '';
    sounds.keyBeep(0);
    return;
  }
  if (key === 'OK') {
    checkKeypadCode(state, sounds);
    return;
  }
  if (pad.entry.length >= CODE_LENGTH) return;
  pad.entry += key;
  sounds.keyBeep(Number(key));
  if (pad.entry.length === CODE_LENGTH) checkKeypadCode(state, sounds);
}

function checkKeypadCode(state, sounds) {
  const pad = state.keypad;
  if (pad.entry === keypadCodeFromFlightPath()) {
    pad.solvedAt = state.clock;
    sounds.lockOpens();
    return;
  }
  pad.wrongAt = state.clock;
  pad.entry = '';
  sounds.wrongBuzz();
  showCaption(state, 'The keypad buzzes red and clears. Guessing ten thousand codes is not the way.', 5);
}

// Opens the safe a beat after the right code, so the click lands before the door moves.
export function settleKeypad(state, sounds) {
  const pad = state.keypad;
  if (pad.solvedAt !== null && !state.room.cabinetOpen && state.clock - pad.solvedAt > OPEN_DELAY) {
    state.room.cabinetOpen = true;
    if (state.closeUp === 'keypad') state.closeUp = null;
    sounds.drawerSlides();
    noteProgress(state);
    writeNote(state, 'keypad', `Window to lamp, as she flew: ${keypadCodeFromFlightPath()} opened the safe.`);
    showCaption(state, 'The safe unseals. Inside: a jar with one moth still alive, and a lantern crank.', 7);
  }
}

export function drawKeypadCloseUp(ctx, state) {
  const p = CLOSE_UP_PANEL;
  const pad = state.keypad;
  const lit = isFlightPathLit(state);
  drawCloseUpFrame(ctx, 'LOCK 2 · KEYPAD — the specimen safe', 'Four digits. Type them or click the keys.', INK.steelDark);
  const wrong = state.clock - pad.wrongAt < 0.5;
  const shake = wrong ? Math.sin(state.clock * 80) * 7 : 0;
  inkBox(ctx, p.x + 234, p.y + 100, 332, 428 - 20, INK.steel, 5, INK.night, 14);
  inkBox(ctx, p.x + 250 + shake, p.y + 112, 300, 62, wrong ? INK.blood : INK.night, 4, INK.brass, 8);
  const shown = pad.solvedAt !== null ? 'OPEN' : pad.entry.padEnd(CODE_LENGTH, '–').split('').join(' ');
  writeText(ctx, shown, p.x + 400 + shake, p.y + 145, 40, pad.solvedAt !== null ? INK.sick : INK.bone, 'center', 'Consolas, "Courier New", monospace');
  KEYPAD_KEYS.forEach((key, i) => {
    const b = keyBox(i);
    const down = pad.pressedKey === key && state.clock - pad.pressedAt < 0.13;
    const sink = down ? 4 : 0;
    inkBox(ctx, b.x + 3, b.y + 6, b.w, b.h, INK.night, 0, INK.night, 10);
    const fill = key === 'OK' ? INK.sick : key === 'C' ? INK.blood : INK.bone;
    inkBox(ctx, b.x, b.y + sink, b.w, b.h, down ? INK.boneDim : fill, 3, INK.night, 10);
    writeText(ctx, key, b.x + b.w / 2, b.y + b.h / 2 + sink + 1, key === 'OK' ? 26 : 32, key === 'C' ? INK.bone : INK.night, 'center');
  });
  const side = lit
    ? 'The violet lamp is on: read the wall, from the window to the lamp.'
    : 'No number in this room is written where ordinary light can find it.';
  ctx.save();
  writeText(ctx, 'ON THE WALL', p.x + 116, p.y + 220, 20, INK.sick, 'center');
  ctx.restore();
  wrapCentered(ctx, side, p.x + 116, p.y + 256, 190, 26, 19, INK.bone);
  wrapCentered(ctx, 'She came in by the window. She died on the lamp.', p.x + 684, p.y + 236, 190, 26, 19, INK.boneDim);
}

function wrapCentered(ctx, text, cx, y, maxWidth, lineHeight, size, color) {
  ctx.font = `italic ${size}px ${FONT.display}`;
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      writeText(ctx, line, cx, cursorY, size, color, 'center', FONT.display, 'italic');
      line = word;
      cursorY += lineHeight;
    } else line = trial;
  }
  if (line) writeText(ctx, line, cx, cursorY, size, color, 'center', FONT.display, 'italic');
}

// The keypad as it shows on the safe in the room: a display and a grid of keys.
export function drawKeypadOnSafe(ctx, state, box) {
  const open = state.room.cabinetOpen;
  inkBox(ctx, box.x, box.y, box.w, box.h, INK.steel, 3.5, INK.night, 8);
  inkBox(ctx, box.x + 9, box.y + 9, box.w - 18, 24, INK.night, 2, INK.brass, 4);
  writeText(ctx, open ? 'OPEN' : '––––', box.x + box.w / 2, box.y + 22, 15, open ? INK.sick : INK.blood, 'center', 'Consolas, "Courier New", monospace');
  for (let i = 0; i < 12; i += 1) {
    const x = box.x + 11 + (i % 3) * 25;
    const y = box.y + 42 + Math.floor(i / 3) * 22;
    inkBox(ctx, x, y, 20, 17, i === 11 ? INK.sick : i === 9 ? INK.blood : INK.bone, 1.5, INK.night, 3);
  }
}
