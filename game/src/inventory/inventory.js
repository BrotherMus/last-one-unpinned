// The inventory: what you have found and carry. A found thing flies from the room
// into its slot at once; click a slot (or press its number) to hold the thing, then
// click the room to use it. Used-up things leave; the loupe and the page stay.

import { INK, FONT, inkBox, inkCircle, writeText, easeOut, softGlow } from '../render/inkStyle.js';
import { noteProgress } from '../state/gameState.js';

export const ITEMS = {
  loupe: { name: 'LOUPE', about: 'A brass loupe. Things too small to read are readable through it.' },
  bulb: { name: 'VIOLET BULB', about: 'A bulb of violet glass. It fits an odd socket.' },
  page: { name: 'LEDGER PAGE', about: 'A torn page of the collector’s ledger. Click it to read.' },
  jar: { name: 'MOTH JAR', about: 'A killing jar he never finished using. The moth inside is alive.' },
  crank: { name: 'LANTERN CRANK', about: 'A folding crank handle, cut to fit a hand lantern.' },
};

export const TOTAL_ITEMS = Object.keys(ITEMS).length;
export const INVENTORY_BOX = { x: 12, y: 648, w: 612, h: 144 };
const SLOT_COUNT = 5;
const FLY_SECONDS = 0.45;

export function slotBox(index) {
  return { x: INVENTORY_BOX.x + 12 + index * 118, y: INVENTORY_BOX.y + 36, w: 112, h: 100 };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function pickUp(state, itemId, fromX, fromY, sounds) {
  if (state.everFound.includes(itemId)) return;
  state.inventory.push(itemId);
  state.everFound.push(itemId);
  state.flyingItems.push({ itemId, fromX, fromY, startedAt: state.clock });
  sounds.pickUp();
  noteProgress(state);
}

export function useUpItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function toggleHeldItem(state, itemId, sounds) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  sounds.click();
}

export function inventoryItemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const b = slotBox(i);
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return state.inventory[i];
  }
  return null;
}

function isStillFlying(state, itemId) {
  return state.flyingItems.some((f) => f.itemId === itemId && state.clock - f.startedAt < FLY_SECONDS);
}

export function drawItemIcon(ctx, itemId, cx, cy, size) {
  const s = size / 60;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  if (itemId === 'loupe') {
    ctx.strokeStyle = INK.night;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(27, 27);
    ctx.stroke();
    ctx.strokeStyle = INK.wood;
    ctx.lineWidth = 7;
    ctx.stroke();
    inkCircle(ctx, -6, -6, 20, '#9fc7c0', 4);
    inkCircle(ctx, -6, -6, 20, null, 3, INK.brass);
    inkCircle(ctx, -12, -12, 5, INK.bone, 0);
  } else if (itemId === 'bulb') {
    inkBox(ctx, -9, 12, 18, 16, INK.brass, 3);
    inkCircle(ctx, 0, -6, 21, INK.violet, 4);
    inkCircle(ctx, -7, -13, 6, INK.uvGlow, 0);
    ctx.strokeStyle = INK.bone;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(-3, -4);
    ctx.lineTo(3, -4);
    ctx.lineTo(6, 8);
    ctx.stroke();
  } else if (itemId === 'page') {
    ctx.beginPath();
    ctx.moveTo(-20, -27);
    ctx.lineTo(18, -27);
    ctx.lineTo(22, 20);
    ctx.lineTo(8, 27);
    ctx.lineTo(-4, 21);
    ctx.lineTo(-22, 27);
    ctx.closePath();
    ctx.fillStyle = INK.bone;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK.night;
    ctx.stroke();
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-14, -17 + i * 10);
      ctx.lineTo(13 - (i % 2) * 7, -17 + i * 10);
      ctx.stroke();
    }
  } else if (itemId === 'jar') {
    inkBox(ctx, -19, -16, 38, 44, 'rgba(190,220,210,0.55)', 4, INK.night, 7);
    inkBox(ctx, -22, -27, 44, 13, INK.brass, 3.5, INK.night, 3);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(side * 13, -8, side * 14, 6);
      ctx.quadraticCurveTo(side * 9, 16, 0, 10);
      ctx.fillStyle = INK.bone;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK.night;
      ctx.stroke();
    }
    inkCircle(ctx, 0, 7, 2.5, INK.night, 0);
  } else if (itemId === 'crank') {
    ctx.strokeStyle = INK.night;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-22, 18);
    ctx.lineTo(-22, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.strokeStyle = INK.brass;
    ctx.lineWidth = 7;
    ctx.stroke();
    inkBox(ctx, 4, 12, 20, 16, INK.blood, 3, INK.night, 5);
    inkCircle(ctx, -22, 20, 7, INK.steel, 3);
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  const box = INVENTORY_BOX;
  inkBox(ctx, box.x, box.y, box.w, box.h, INK.wainscot, 4, INK.brass, 8);
  writeText(ctx, 'INVENTORY', box.x + 16, box.y + 19, 22, INK.bone, 'left');
  writeText(ctx, `found ${state.everFound.length} of ${TOTAL_ITEMS}  ·  click an item, then the room`, box.x + 164, box.y + 20, 16, INK.sick, 'left');
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const b = slotBox(i);
    const itemId = state.inventory[i];
    const held = itemId && state.selectedItem === itemId;
    inkBox(ctx, b.x, b.y, b.w, b.h, held ? INK.sick : INK.night, 3, held ? INK.bone : INK.brassDark, 8);
    writeText(ctx, String(i + 1), b.x + 11, b.y + 13, 14, held ? INK.night : INK.brassDark, 'center');
    if (!itemId || isStillFlying(state, itemId)) continue;
    if (!held) softGlow(ctx, b.x + b.w / 2, b.y + 40, 46, INK.bone, 0.12);
    drawItemIcon(ctx, itemId, b.x + b.w / 2, b.y + 40, 62);
    writeText(ctx, ITEMS[itemId].name, b.x + b.w / 2, b.y + b.h - 13, 15, held ? INK.night : INK.bone, 'center');
  }
}

// Found things arc from where they lay into their slot.
export function drawFlyingItems(ctx, state) {
  state.flyingItems = state.flyingItems.filter((f) => state.clock - f.startedAt < FLY_SECONDS);
  for (const f of state.flyingItems) {
    const k = easeOut((state.clock - f.startedAt) / FLY_SECONDS);
    const slot = slotBox(Math.max(0, state.inventory.indexOf(f.itemId)));
    const x = f.fromX + (slot.x + slot.w / 2 - f.fromX) * k;
    const y = f.fromY + (slot.y + 40 - f.fromY) * k - Math.sin(k * Math.PI) * 70;
    drawItemIcon(ctx, f.itemId, x, y, 62 + Math.sin(k * Math.PI) * 26);
  }
}

// The thing you are holding follows the pointer, so using it reads as one gesture.
export function drawHeldItemAtPointer(ctx, state) {
  if (!state.selectedItem || state.closeUp) return;
  ctx.save();
  ctx.globalAlpha = 0.92;
  drawItemIcon(ctx, state.selectedItem, state.pointer.x + 26, state.pointer.y + 26, 46);
  ctx.restore();
}
