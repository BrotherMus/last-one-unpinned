// LOCK 3 of 3, the final one: the door has no handle and no keyhole, only a glass eye
// under a crank lantern, and it opens when wings cover the eye. The one living moth
// always flies to the brightest light in the room, so no code can be guessed here:
// you have to make the door lantern the only light left (violet lamp off, curtain
// drawn across the moon, lantern cranked) and then let her go.

import { INK, inkCircle, softGlow } from '../render/inkStyle.js';
import { showCaption, noteProgress } from '../state/gameState.js';
import { writeNote } from '../clues/notebook.js';

// Brightest first. Each is a part of the room the player has already used.
export const LIGHTS = [
  { id: 'lamp', x: 826, y: 306, name: 'the violet lamp', isLit: (room) => room.bulbInLamp && room.lampOn },
  { id: 'moon', x: 128, y: 196, name: 'the moon in the window', isLit: (room) => !room.curtainClosed },
  { id: 'lantern', x: 1090, y: 196, name: 'the door lantern', isLit: (room) => room.lanternOn },
];

export const LATCH_EYE = { x: 1090, y: 196, r: 17 };
export const ONLY_LIGHT_LEFT_LINE = 'Lamp off, curtain drawn, lantern lit: she flies to the only light left.';
const MOTH_SPEED = 230;
const LATCH_DELAY = 1.3;

export function litLights(state) {
  return LIGHTS.filter((light) => light.isLit(state.room));
}

export function brightestLight(state) {
  return litLights(state)[0] ?? null;
}

export function releaseMoth(state, x, y, sounds) {
  state.room.mothReleased = true;
  state.moth.x = x;
  state.moth.y = y;
  state.moth.restingAt = null;
  state.moth.toldAbout = null;
  state.moth.trail = [];
  sounds.mothFlutter();
  noteProgress(state);
}

// Moves the moth toward whatever is brightest right now. Changing any light while she
// rests sends her off again, so a wrong guess costs nothing and teaches the rule.
export function flyMothTowardLight(state, dt, sounds) {
  if (!state.room.mothReleased || state.room.doorOpen) return;
  const moth = state.moth;
  const light = brightestLight(state);
  if (!light) {
    // no light at all: she circles under the ceiling
    const turn = state.clock * 1.4;
    stepMoth(moth, 640 + Math.cos(turn) * 240, 190 + Math.sin(turn * 1.7) * 50, dt, 150);
    if (moth.restingAt !== 'dark') {
      moth.restingAt = 'dark';
      showCaption(state, 'In full dark she only circles. She needs one light to go to.', 6);
    }
    return;
  }
  if (moth.restingAt === light.id) {
    if (light.id === 'lantern' && moth.landedAt !== null && state.clock - moth.landedAt > LATCH_DELAY) openDoorLatch(state, sounds);
    return;
  }
  moth.landedAt = null;
  if (moth.toldAbout !== light.id) {
    // say where she is heading the moment the brightest light changes
    moth.toldAbout = light.id;
    showCaption(state, light.id === 'lantern' ? ONLY_LIGHT_LEFT_LINE : `She turns toward ${light.name}: the brightest light in the room.`, 6);
  }
  const wobble = Math.sin(state.clock * 9) * 26;
  const arrived = stepMoth(moth, light.x, light.y + (Math.hypot(light.x - moth.x, light.y - moth.y) > 60 ? wobble : 0), dt, MOTH_SPEED);
  if (arrived) settleMothOn(state, light, sounds);
}

function stepMoth(moth, tx, ty, dt, speed) {
  const dx = tx - moth.x;
  const dy = ty - moth.y;
  const distance = Math.hypot(dx, dy);
  moth.trail.push({ x: moth.x, y: moth.y });
  if (moth.trail.length > 26) moth.trail.shift();
  if (distance < 7) return true;
  const step = Math.min(distance, speed * dt);
  moth.x += (dx / distance) * step;
  moth.y += (dy / distance) * step;
  return false;
}

function settleMothOn(state, light, sounds) {
  const moth = state.moth;
  moth.restingAt = light.id;
  moth.x = light.x;
  moth.y = light.y;
  sounds.mothFlutter();
  if (light.id === 'lantern') {
    moth.landedAt = state.clock;
    showCaption(state, 'The lantern is the only light left. She settles on the glass eye beneath it.', 6);
    return;
  }
  writeNote(state, 'moth-rule', `She flies to the brightest light: now ${light.name}.`);
  showCaption(state, `She goes straight to ${light.name} and stays there. The door’s eye is still bare.`, 7);
}

function openDoorLatch(state, sounds) {
  state.room.doorOpen = true;
  sounds.lockOpens();
  sounds.doorOpens();
  noteProgress(state);
  writeNote(state, 'latch', 'Wings over the glass eye. The door let go.');
  showCaption(state, 'Her wings cover the eye. The latch lets go and the door swings in. Click the door to leave.', 9);
}

// The glass eye on the door, and the moth on it once she lands.
export function drawLatchEye(ctx, state) {
  const eye = LATCH_EYE;
  inkCircle(ctx, eye.x, eye.y, eye.r + 9, INK.brass, 3.5);
  inkCircle(ctx, eye.x, eye.y, eye.r, state.room.doorOpen ? INK.sick : '#0f2a2b', 3);
  inkCircle(ctx, eye.x - 5, eye.y - 6, 4.5, INK.moon, 0);
  if (state.room.lanternOn && !state.room.doorOpen) softGlow(ctx, eye.x, eye.y, 30, INK.sick, 0.35);
}

export function drawFlyingMoth(ctx, state) {
  if (!state.room.mothReleased) return;
  const moth = state.moth;
  const resting = moth.restingAt && moth.restingAt !== 'dark';
  ctx.save();
  // the trail she leaves, so a still screenshot still shows where she is going
  moth.trail.forEach((point, i) => {
    ctx.globalAlpha = (i / moth.trail.length) * 0.6;
    inkCircle(ctx, point.x, point.y, 2.4, INK.bone, 0);
  });
  ctx.globalAlpha = 1;
  const flap = resting ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(state.clock * 22));
  softGlow(ctx, moth.x, moth.y, 60, INK.bone, 0.3);
  ctx.translate(moth.x, moth.y);
  ctx.scale(1.6, 1.6);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(side * 22 * flap, -22, side * 26 * flap, -4);
    ctx.quadraticCurveTo(side * 22 * flap, 16, 0, 8);
    ctx.closePath();
    ctx.fillStyle = INK.bone;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK.night;
    ctx.stroke();
    inkCircle(ctx, side * 14 * flap, -4, 3.4, INK.blood, 1);
  }
  ctx.beginPath();
  ctx.ellipse(0, 2, 3.4, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = INK.night;
  ctx.fill();
  ctx.restore();
}
