// Last One Unpinned: boots the game, runs the loop, and routes each click and key to
// the part of the game that owns it. The puzzles live in locks/, the clues in clues/,
// the room in room/; this file only ties them together in order.

import { drawDialCloseUp, dialTurnAt, turnDialRing, turnDialWithKey, settleDial } from './locks/dialLock.js';
import { drawKeypadCloseUp, keypadKeyAt, keypadKeyFromKeyboard, pressKeypadKey, settleKeypad } from './locks/keypadLock.js';
import { flyMothTowardLight, drawFlyingMoth } from './locks/mothLatch.js';
import { drawMothFrames } from './clues/pinnedMoths.js';
import { drawUvFlightPath } from './clues/uvFlightPath.js';
import { drawNotebook } from './clues/notebook.js';
import { drawJournalCloseUp, drawLedgerPageCloseUp, drawLoupeCloseUp, drawLatchPlateCloseUp } from './clues/readings.js';
import { drawInventory, drawFlyingItems, drawHeldItemAtPointer, inventoryItemAt, toggleHeldItem } from './inventory/inventory.js';
import { askForHint } from './hints/stallHint.js';
import { createSounds } from './audio/clickSounds.js';
import { clickRoomSpot, clickCarriedItem } from './interactions/useAndExamine.js';
import { drawRoomShell } from './room/drawRoom.js';
import { drawFurniture } from './room/drawFurniture.js';
import { drawMoonbeam, drawRoomLight } from './room/drawLighting.js';
import { SPOTS, spotAt, isInsideRoom } from './room/roomLayout.js';
import { drawHud, drawCaption, drawHoverName, isOnHintButton } from './ui/hud.js';
import { isOnCloseButton, isInsidePanel } from './ui/closeUpFrame.js';
import { drawTitleScreen, drawEscapedScreen, START_BUTTON, AGAIN_BUTTON, isOnButton } from './ui/screens.js';
import { listenForPointerAndKeys } from './input/pointerAndKeys.js';
import { createGameState, showCaption } from './state/gameState.js';
import { INK, VIEW, approach } from './render/inkStyle.js';
import { stageShot, SHOT_NAMES } from './shots.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const sounds = createSounds();
let state = createGameState();

const CLOSE_UP_DRAWERS = {
  dial: drawDialCloseUp,
  keypad: drawKeypadCloseUp,
  journal: drawJournalCloseUp,
  page: drawLedgerPageCloseUp,
  moths: drawLoupeCloseUp,
  latch: drawLatchPlateCloseUp,
};

function enterTheStudy() {
  state = createGameState();
  state.screen = 'room';
  showCaption(state, 'The door has no handle. Three pinned moths watch you from over the desk. Start with what is in plain sight.', 9);
  sounds.doorOpens();
}

// Doors, drawers and lights move over a few frames instead of snapping.
function easeMovingParts(dt) {
  const room = state.room;
  const slide = state.slide;
  slide.drawer = approach(slide.drawer, room.drawerOpen ? 1 : 0, 7, dt);
  slide.cabinet = approach(slide.cabinet, room.cabinetOpen ? 1 : 0, 5, dt);
  slide.door = approach(slide.door, room.doorOpen ? 1 : 0, 2.4, dt);
  slide.curtain = approach(slide.curtain, room.curtainClosed ? 1 : 0, 6, dt);
  slide.lamp = approach(slide.lamp, room.bulbInLamp && room.lampOn ? 1 : 0, 9, dt);
  if (room.lanternOn) slide.lantern += dt * 0.25;
}

function update(dt) {
  state.clock += dt;
  if (state.screen !== 'room') return;
  if (!state.room.doorOpen) state.playSeconds += dt;
  settleDial(state, dt, sounds);
  settleKeypad(state, sounds);
  flyMothTowardLight(state, dt, sounds);
  easeMovingParts(dt);
  state.hover = state.closeUp ? null : spotAt(state, state.pointer.x, state.pointer.y);
  if (!isInsideRoom(state.pointer.x, state.pointer.y)) state.hover = null;
}

function drawHoverOutline() {
  if (!state.hover) return;
  const r = SPOTS[state.hover];
  ctx.save();
  ctx.strokeStyle = INK.sick;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -state.clock * 30;
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.restore();
}

function drawRoomScreen() {
  drawRoomShell(ctx, state);
  drawMothFrames(ctx, state);
  drawFurniture(ctx, state);
  drawMoonbeam(ctx, state);
  drawRoomLight(ctx, state);
  drawUvFlightPath(ctx, state);
  drawFlyingMoth(ctx, state);
  drawHoverOutline();
  drawCaption(ctx, state);
  ctx.fillStyle = INK.night;
  ctx.fillRect(0, VIEW.roomBottom, VIEW.width, VIEW.height - VIEW.roomBottom);
  drawHud(ctx, state);
  drawInventory(ctx, state);
  drawNotebook(ctx, state);
  const drawCloseUp = CLOSE_UP_DRAWERS[state.closeUp];
  if (drawCloseUp) drawCloseUp(ctx, state);
  drawFlyingItems(ctx, state);
  drawHeldItemAtPointer(ctx, state);
  drawHoverName(ctx, state, state.hover ? SPOTS[state.hover].name : null);
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'escaped') drawEscapedScreen(ctx, state);
  else drawRoomScreen();
  if (statusLine && statusLine.textContent !== state.caption.text) statusLine.textContent = state.caption.text;
}

function closeTheCloseUp() {
  state.closeUp = null;
  sounds.click();
}

function clickInCloseUp(x, y) {
  if (isOnCloseButton(x, y) || !isInsidePanel(x, y)) {
    closeTheCloseUp();
    return;
  }
  if (state.closeUp === 'dial') {
    const turn = dialTurnAt(x, y);
    if (turn) turnDialRing(state, turn.ring, turn.step, sounds);
  } else if (state.closeUp === 'keypad') {
    const key = keypadKeyAt(x, y);
    if (key) pressKeypadKey(state, key, sounds);
  }
}

function clickCarried(itemId) {
  if (!clickCarriedItem(state, itemId, sounds)) toggleHeldItem(state, itemId, sounds);
}

function onClick(x, y) {
  if (state.screen === 'title') {
    enterTheStudy();
    return;
  }
  if (state.screen === 'escaped') {
    if (isOnButton(AGAIN_BUTTON, x, y)) enterTheStudy();
    return;
  }
  if (state.closeUp) {
    clickInCloseUp(x, y);
    return;
  }
  if (isOnHintButton(x, y)) {
    askForHint(state, sounds);
    return;
  }
  const carried = inventoryItemAt(state, x, y);
  if (carried) clickCarried(carried);
  else if (isInsideRoom(x, y)) clickRoomSpot(state, spotAt(state, x, y), x, y, sounds);
}

function onWheel(x, y, direction) {
  if (state.closeUp !== 'dial') return;
  const turn = dialTurnAt(x, y);
  if (turn) turnDialRing(state, turn.ring, direction, sounds);
}

function onKey(key) {
  if (state.screen !== 'room') {
    if (key === 'Enter' || key === ' ') {
      enterTheStudy();
      return true;
    }
    return false;
  }
  if (key === 'Escape') {
    if (state.closeUp) closeTheCloseUp();
    else state.selectedItem = null;
    return true;
  }
  if (state.closeUp === 'dial') return turnDialWithKey(state, key, sounds);
  if (state.closeUp === 'keypad') {
    const padKey = keypadKeyFromKeyboard(key);
    if (padKey) pressKeypadKey(state, padKey, sounds);
    return Boolean(padKey);
  }
  if (state.closeUp) {
    if (key === 'Enter' || key === ' ') closeTheCloseUp();
    return true;
  }
  if (key === 'h' || key === 'H') {
    askForHint(state, sounds);
    return true;
  }
  if (/^[1-5]$/.test(key)) {
    const itemId = state.inventory[Number(key) - 1];
    if (itemId) clickCarried(itemId);
    return true;
  }
  return false;
}

function onMove(x, y) {
  state.pointer.x = x;
  state.pointer.y = y;
}

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function runLive() {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// A screenshot scene: staged, stepped a fixed number of frames, then held still.
function holdShot(name) {
  const staged = stageShot(name);
  state = staged.state;
  sounds.setMuted(true);
  for (let i = 0; i < staged.steps; i += 1) update(1 / 60);
  draw();
  document.documentElement.dataset.shotReady = name;
}

canvas.width = VIEW.width;
canvas.height = VIEW.height;
fitCanvasToWindow();
window.addEventListener('resize', fitCanvasToWindow);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot && SHOT_NAMES.includes(shot)) {
  holdShot(shot);
} else {
  listenForPointerAndKeys(canvas, { onMove, onClick, onWheel, onKey });
  runLive();
}
