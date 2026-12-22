// The notebook: every clue you have read, in your own short words, newest last.
// It is the proof that the clues chain: journal -> moths -> dial -> violet bulb ->
// flight path -> keypad -> jar and crank -> the last light -> the door.

import { INK, FONT, inkBox, writeText, writeWrapped } from '../render/inkStyle.js';
import { noteProgress } from '../state/gameState.js';

export const NOTEBOOK_BOX = { x: 576, y: 648, w: 692, h: 144 };
const NOTE_SIZE = 19;
const NOTE_LINE = 25;
const NOTES_SHOWN = 4;

// Writing a note under an id you already hold replaces it, so the page never repeats.
export function writeNote(state, id, text) {
  const existing = state.notes.find((note) => note.id === id);
  if (existing) {
    if (existing.text === text) return;
    existing.text = text;
  } else {
    state.notes.push({ id, text, at: state.clock });
  }
  noteProgress(state);
}

export function hasNote(state, id) {
  return state.notes.some((note) => note.id === id);
}

export function drawNotebook(ctx, state) {
  const b = NOTEBOOK_BOX;
  inkBox(ctx, b.x, b.y, b.w, b.h, INK.bone, 4, INK.night, 8);
  // ruled lines and a red margin, like a field ledger
  ctx.strokeStyle = 'rgba(40,60,70,0.22)';
  ctx.lineWidth = 1;
  for (let y = b.y + 61; y < b.y + b.h - 4; y += NOTE_LINE) {
    ctx.beginPath();
    ctx.moveTo(b.x + 10, y);
    ctx.lineTo(b.x + b.w - 10, y);
    ctx.stroke();
  }
  ctx.strokeStyle = INK.blood;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x + 34, b.y + 8);
  ctx.lineTo(b.x + 34, b.y + b.h - 8);
  ctx.stroke();
  writeText(ctx, 'NOTEBOOK', b.x + 46, b.y + 20, 24, INK.night, 'left');
  writeText(ctx, `${state.notes.length} clue${state.notes.length === 1 ? '' : 's'} noted, newest last`, b.x + 196, b.y + 21, 17, INK.brassDark, 'left');
  const recent = state.notes.slice(-NOTES_SHOWN);
  let y = b.y + 49;
  if (recent.length === 0) {
    writeText(ctx, 'Nothing yet. Look at what is already in front of you.', b.x + 46, y + 4, NOTE_SIZE, INK.brassDark, 'left', FONT.display, 'italic');
    return;
  }
  for (const note of recent) {
    if (y > b.y + b.h - 10) break;
    writeText(ctx, '•', b.x + 20, y, 20, INK.blood, 'center');
    y = writeWrapped(ctx, note.text, b.x + 46, y, b.w - 58, NOTE_LINE, NOTE_SIZE, INK.night, FONT.label, 'bold');
  }
}
