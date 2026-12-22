// Screenshot scenes: `index.html?shot=<name>` stages one real moment of the game by
// setting the same state the player reaches, runs the same update and draw code,
// and holds the frame still. Nothing here draws; it only arranges.

import { createGameState, showCaption } from './state/gameState.js';
import { dialCodeFromMoths } from './clues/pinnedMoths.js';
import { keypadCodeFromFlightPath } from './clues/uvFlightPath.js';
import { hintForCurrentStep } from './hints/stallHint.js';
import { ONLY_LIGHT_LEFT_LINE } from './locks/mothLatch.js';
import { DOOR_HAS_NO_HANDLE_LINE } from './interactions/useAndExamine.js';

export const SHOT_NAMES = ['room', 'dial', 'moth', 'escaped'];

const NOTE_TEXT = {
  journal: 'Journal: smallest wings first. The drawer wants their EYES.',
  moths: 'Loupe: wingspans 31, 58, 44 mm. Each moth has its own eyes.',
  page: 'Ledger: she flew window to lamp. He marked each wall.',
  dial: `Hidden in plain sight: the moths’ eyes were the dial, ${dialCodeFromMoths().join('-')}.`,
  uv: 'Violet light: a flight path and four digits on the walls.',
  keypad: `Window to lamp, as she flew: ${keypadCodeFromFlightPath()} opened the safe.`,
  'latch-plate': 'Door: opens when wings cover the eye. She seeks the light.',
};

function addNotes(state, ids) {
  ids.forEach((id, i) => state.notes.push({ id, text: NOTE_TEXT[id], at: i }));
}

function find(state, items, carried) {
  state.everFound = [...items];
  state.inventory = [...carried];
}

// Lock 1 and lock 2 open, the violet lamp showing the flight path, the door still shut.
function stageRoomAfterTwoLocks(state) {
  const room = state.room;
  Object.assign(room, { journalRead: true, mothsExamined: true, drawerOpen: true, pageRead: true, bulbInLamp: true, lampOn: true, cabinetOpen: true, latchRead: true });
  state.dial.digits = dialCodeFromMoths();
  state.dial.solvedAt = 0;
  state.keypad.entry = keypadCodeFromFlightPath();
  state.keypad.solvedAt = 0;
  Object.assign(state.slide, { drawer: 1, cabinet: 1, lamp: 1 });
  find(state, ['loupe', 'bulb', 'page', 'jar', 'crank'], ['loupe', 'page', 'jar', 'crank']);
  // the order a player who reads the door plate first would have noted them in
  addNotes(state, ['latch-plate', 'journal', 'moths', 'dial', 'page', 'uv', 'keypad']);
  state.playSeconds = 418;
  state.moves = 37;
}

function stageRoom(state) {
  stageRoomAfterTwoLocks(state);
  state.selectedItem = 'crank';
  state.pointer = { x: 1126, y: 132 };
  state.hover = 'lantern';
  // the line the door gives when clicked, just before the crank is picked up from the inventory
  showCaption(state, DOOR_HAS_NO_HANDLE_LINE, 999);
}

function stageDial(state) {
  const room = state.room;
  Object.assign(room, { journalRead: true, mothsExamined: true });
  find(state, ['loupe'], ['loupe']);
  addNotes(state, ['journal', 'moths']);
  const code = dialCodeFromMoths();
  state.dial.digits = [code[0], code[1], 9];
  state.dial.ring = 2;
  state.dial.shown = [0, 0, 0];
  state.closeUp = 'dial';
  state.playSeconds = 96;
  state.moves = 11;
  state.pointer = { x: 890, y: 380 };
}

function stageMoth(state) {
  stageRoomAfterTwoLocks(state);
  const room = state.room;
  Object.assign(room, { lampOn: false, curtainClosed: true, lanternCranked: true, lanternOn: true, mothReleased: true });
  Object.assign(state.slide, { lamp: 0, curtain: 1, lantern: 0.3 });
  find(state, ['loupe', 'bulb', 'page', 'jar', 'crank'], ['loupe', 'page']);
  state.notes.push({ id: 'moth-rule', text: 'She flies to the brightest light: now the door lantern.', at: 9 });
  state.moth.x = 470;
  state.moth.y = 430;
  state.playSeconds = 571;
  state.moves = 52;
  state.pointer = { x: 300, y: 600 };
  state.moth.toldAbout = 'lantern';
  showCaption(state, ONLY_LIGHT_LEFT_LINE, 999);
}

function stageEscaped(state) {
  stageRoomAfterTwoLocks(state);
  state.room.doorOpen = true;
  state.screen = 'escaped';
  state.playSeconds = 604;
  state.moves = 55;
  state.hintsUsed = 0;
}

// Returns a staged state and how many update steps to run before the frame is held.
export function stageShot(name) {
  const state = createGameState();
  state.screen = 'room';
  state.clock = 20;
  state.stall.lastProgressAt = 6;
  let steps = 2;
  if (name === 'dial') stageDial(state);
  else if (name === 'moth') {
    stageMoth(state);
    steps = 66;
  } else if (name === 'escaped') stageEscaped(state);
  else stageRoom(state);
  state.stall.hintText = hintForCurrentStep(state);
  return { state, steps };
}
