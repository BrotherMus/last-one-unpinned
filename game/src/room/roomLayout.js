// Where everything stands in the one room, and which part of it the pointer is over.
// The room is a single frame: window, specimen safe, three pinned moths, desk, lamp, door.

export const SPOTS = {
  window: { x: 40, y: 110, w: 170, h: 240, name: 'Window and curtain' },
  cabinet: { x: 250, y: 190, w: 210, h: 350, name: 'Specimen safe' },
  keypad: { x: 356, y: 268, w: 92, h: 136, name: 'Keypad lock' },
  frames: { x: 506, y: 100, w: 434, h: 176, name: 'Three pinned moths' },
  desk: { x: 490, y: 400, w: 410, h: 140, name: 'Desk' },
  drawer: { x: 586, y: 418, w: 216, h: 78, name: 'Desk drawer, dial lock' },
  journal: { x: 508, y: 366, w: 118, h: 36, name: "Collector's journal" },
  loupe: { x: 650, y: 372, w: 78, h: 30, name: 'Brass loupe' },
  lamp: { x: 786, y: 276, w: 108, h: 126, name: 'Desk lamp' },
  door: { x: 980, y: 150, w: 220, h: 370, name: 'The door out' },
  lantern: { x: 1046, y: 78, w: 88, h: 78, name: 'Crank lantern' },
  latch: { x: 1058, y: 166, w: 64, h: 62, name: 'Glass-eye latch' },
  chest: { x: 34, y: 398, w: 182, h: 126, name: 'Specimen drawers' },
  net: { x: 912, y: 286, w: 60, h: 238, name: 'Butterfly net' },
};

// Smaller things first, so the drawer wins over the desk it sits in.
const HIT_ORDER = ['keypad', 'loupe', 'journal', 'lamp', 'drawer', 'lantern', 'latch', 'frames', 'net', 'chest', 'window', 'cabinet', 'desk', 'door'];

export function isSpotActive(state, id) {
  if (id === 'loupe') return !state.everFound.includes('loupe');
  return true;
}

export function spotAt(state, x, y) {
  for (const id of HIT_ORDER) {
    if (!isSpotActive(state, id)) continue;
    const r = SPOTS[id];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

export function isInsideRoom(x, y) {
  return y > 70 && y < 640;
}

export function centerOf(id) {
  const r = SPOTS[id];
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
