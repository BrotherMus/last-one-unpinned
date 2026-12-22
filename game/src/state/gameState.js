// Everything the room remembers: what you found, which locks gave way, what is lit,
// where the last living moth is. One plain object, so a screenshot scene can stage
// any moment of the game by setting it.

export const TOTAL_LOCKS = 3;

export function createGameState() {
  return {
    screen: 'title', // title | room | escaped
    clock: 0,
    playSeconds: 0,
    moves: 0,
    hintsUsed: 0,
    room: {
      journalRead: false,
      mothsExamined: false,
      drawerOpen: false,
      pageRead: false,
      bulbInLamp: false,
      lampOn: false,
      cabinetOpen: false,
      lanternCranked: false,
      lanternOn: false,
      curtainClosed: false,
      latchRead: false,
      mothReleased: false,
      doorOpen: false,
    },
    dial: { digits: [0, 0, 0], shown: [0, 0, 0], ring: 0, solvedAt: null },
    keypad: { entry: '', wrongAt: -9, solvedAt: null, pressedKey: null, pressedAt: -9 },
    moth: { x: 0, y: 0, restingAt: null, toldAbout: null, landedAt: null, trail: [] },
    slide: { drawer: 0, cabinet: 0, door: 0, curtain: 0, lamp: 0, lantern: 0 },
    inventory: [],
    everFound: [],
    selectedItem: null,
    flyingItems: [],
    notes: [],
    closeUp: null, // dial | keypad | journal | moths | page
    hover: null,
    pointer: { x: 640, y: 400 },
    caption: { text: '', until: 0 },
    stall: { lastProgressAt: 0, hintText: '', hintUntil: 0 },
  };
}

export function locksOpened(state) {
  return [state.room.drawerOpen, state.room.cabinetOpen, state.room.doorOpen];
}

export function countLocksOpened(state) {
  return locksOpened(state).filter(Boolean).length;
}

// One line of narration under the room; it stays long enough to read.
export function showCaption(state, text, seconds = 6) {
  state.caption.text = text;
  state.caption.until = state.clock + seconds;
}

// Called whenever the player learns or opens something: it restarts the stall clock
// that decides when a hint may be offered.
export function noteProgress(state) {
  state.stall.lastProgressAt = state.clock;
}

export function countMove(state) {
  state.moves += 1;
}

export function formatClock(seconds) {
  const whole = Math.floor(seconds);
  const mins = String(Math.floor(whole / 60)).padStart(2, '0');
  const secs = String(whole % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}
