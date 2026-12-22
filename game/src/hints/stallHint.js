// A hint only once the room has stalled. The hint button stays shut while you are
// making progress; it opens after STALL_SECONDS with nothing new learned or opened,
// and the hint it gives is for the one step you are actually stuck on.

import { showCaption } from '../state/gameState.js';
import { hasItem } from '../inventory/inventory.js';

export const STALL_SECONDS = 40;

export function secondsUntilHint(state) {
  return Math.max(0, STALL_SECONDS - (state.clock - state.stall.lastProgressAt));
}

export function isHintReady(state) {
  return state.screen === 'room' && !state.room.doorOpen && secondsUntilHint(state) <= 0;
}

// The next thing the chain needs, said as a nudge and never as the answer.
export function hintForCurrentStep(state) {
  const room = state.room;
  if (!room.drawerOpen) {
    if (!room.journalRead) return 'The journal on the desk is open. Start by reading what he wrote.';
    if (!state.everFound.includes('loupe')) return 'There is a brass loupe on the desk. The plates under the moths are tiny.';
    if (!room.mothsExamined) return 'Hold the loupe and look at the three pinned moths. Read their wingspans.';
    return 'Smallest wingspan first: count each moth’s eye-spots and set the drawer’s three rings.';
  }
  if (!state.everFound.includes('bulb') || !state.everFound.includes('page')) return 'The open drawer is not empty yet. Take everything in it.';
  if (!room.bulbInLamp) return 'The desk lamp has an empty socket of violet glass. You are carrying a bulb.';
  if (!room.cabinetOpen) {
    if (!room.lampOn) return 'Switch the violet lamp on and look at the walls again.';
    return 'Four digits glow on a dotted path. She flew from the window to the lamp: read them in that order.';
  }
  if (!state.everFound.includes('jar') || !state.everFound.includes('crank')) return 'The open safe holds two things. Take both.';
  if (!room.lanternCranked) return 'The lantern over the door is missing its crank. You found one.';
  if (!room.mothReleased) return 'The door wants wings over its glass eye. You are carrying the only living wings here.';
  if (room.bulbInLamp && room.lampOn) return 'She will always choose the brightest light. The violet lamp outshines everything: turn it off.';
  if (!room.curtainClosed) return 'The moon is brighter than the lantern. Draw the curtain across the window.';
  if (!room.lanternOn) return 'Now nothing is lit. Light the lantern over the door so it is the only light.';
  return 'Wait. She is on her way to the only light left.';
}

export function askForHint(state, sounds) {
  if (!isHintReady(state)) {
    const wait = Math.ceil(secondsUntilHint(state));
    showCaption(state, `No hint yet: you are still getting somewhere. One opens after ${wait}s without progress.`, 4);
    sounds.click();
    return false;
  }
  state.hintsUsed += 1;
  state.stall.hintText = hintForCurrentStep(state);
  state.stall.hintUntil = state.clock + 12;
  state.stall.lastProgressAt = state.clock;
  showCaption(state, `HINT: ${state.stall.hintText}`, 12);
  sounds.hintChime();
  return true;
}
