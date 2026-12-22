// What happens when you click a part of the room, with empty hands or holding a
// found thing. Every click answers at once: a sound, a line of narration, and the
// room visibly changed. This is where the parts of the room answer each other.

import { SPOTS, centerOf } from '../room/roomLayout.js';
import { showCaption, noteProgress, countMove } from '../state/gameState.js';
import { writeNote } from '../clues/notebook.js';
import { pickUp, useUpItem, hasItem, ITEMS } from '../inventory/inventory.js';
import { releaseMoth } from '../locks/mothLatch.js';

export const DOOR_HAS_NO_HANDLE_LINE = 'No handle and no keyhole. Only a glass eye under the lantern, and a small brass plate.';

function wrongItem(state, sounds, text) {
  sounds.click();
  showCaption(state, text, 5);
}

function examineJournal(state, sounds) {
  state.closeUp = 'journal';
  sounds.page();
  if (!state.room.journalRead) {
    state.room.journalRead = true;
    writeNote(state, 'journal', 'Journal: smallest wings first. The drawer wants their EYES.');
  }
}

function examineMoths(state, sounds) {
  if (!hasItem(state, 'loupe')) {
    sounds.click();
    showCaption(state, 'Three pinned moths, their eye-spots staring back. The brass plates are too small to read from here.', 6);
    return;
  }
  state.closeUp = 'moths';
  sounds.click();
  if (!state.room.mothsExamined) {
    state.room.mothsExamined = true;
    writeNote(state, 'moths', 'Loupe: wingspans 31, 58, 44 mm. Each moth has its own eyes.');
  }
}

function useDrawer(state, sounds) {
  if (!state.room.drawerOpen) {
    state.closeUp = 'dial';
    sounds.click();
    return;
  }
  const c = centerOf('drawer');
  if (!state.everFound.includes('bulb')) {
    pickUp(state, 'bulb', c.x - 40, c.y, sounds);
    showCaption(state, 'A bulb of violet glass. Nothing else in the room takes a bulb but the desk lamp.', 6);
  } else if (!state.everFound.includes('page')) {
    pickUp(state, 'page', c.x + 40, c.y, sounds);
    showCaption(state, 'A torn ledger page. Click it in your inventory to read it.', 6);
  } else {
    sounds.click();
    showCaption(state, 'The drawer is empty now.', 3);
  }
}

function useLamp(state, sounds) {
  const room = state.room;
  if (!room.bulbInLamp) {
    if (state.selectedItem === 'bulb') {
      room.bulbInLamp = true;
      room.lampOn = true;
      useUpItem(state, 'bulb');
      sounds.lampSwitch();
      noteProgress(state);
      writeNote(state, 'uv', 'Violet light: a flight path and four digits on the walls.');
      showCaption(state, 'The bulb seats with a click and the room turns violet. Something is written on the walls.', 7);
      return;
    }
    wrongItem(state, sounds, hasItem(state, 'bulb')
      ? 'The socket is empty. Hold the violet bulb (click it in your inventory), then click the lamp.'
      : 'The lamp has no bulb, and the socket is an odd violet glass. An ordinary bulb would not fit.');
    return;
  }
  room.lampOn = !room.lampOn;
  sounds.lampSwitch();
  showCaption(state, room.lampOn ? 'Violet light. The marks on the walls come back.' : 'The lamp goes dark. The marks on the walls vanish with it.', 4);
}

function useWindow(state, sounds) {
  const room = state.room;
  room.curtainClosed = !room.curtainClosed;
  sounds.curtain();
  showCaption(state, room.curtainClosed ? 'You draw the curtain across the moon. The room loses its oldest light.' : 'You pull the curtain back. Moonlight, and moths crowding the glass.', 5);
}

function useSafe(state, sounds) {
  if (!state.room.cabinetOpen) {
    wrongItem(state, sounds, 'A steel specimen safe. The wheel will not turn until the keypad beside it is satisfied.');
    return;
  }
  const c = centerOf('cabinet');
  if (!state.everFound.includes('jar')) {
    pickUp(state, 'jar', c.x - 50, c.y - 60, sounds);
    showCaption(state, 'A killing jar he never used. The moth inside is alive: the last one unpinned.', 7);
  } else if (!state.everFound.includes('crank')) {
    pickUp(state, 'crank', c.x - 50, c.y + 40, sounds);
    showCaption(state, 'A folding crank handle. It would fit the lantern over the door.', 6);
  } else {
    sounds.click();
    showCaption(state, 'The safe is empty now.', 3);
  }
}

function useLantern(state, sounds) {
  const room = state.room;
  if (!room.lanternCranked) {
    if (state.selectedItem === 'crank') {
      room.lanternCranked = true;
      room.lanternOn = true;
      useUpItem(state, 'crank');
      sounds.crank();
      noteProgress(state);
      showCaption(state, 'The crank bites. A few turns and the lantern over the door burns a thin green.', 6);
      return;
    }
    wrongItem(state, sounds, hasItem(state, 'crank')
      ? 'The lantern’s crank is missing. Hold the crank (click it in your inventory), then click the lantern.'
      : 'A hand-crank lantern over the door, dead. The crank handle has been taken off.');
    return;
  }
  room.lanternOn = !room.lanternOn;
  sounds.crank();
  showCaption(state, room.lanternOn ? 'You wind the lantern. It glows green over the glass eye.' : 'You let the lantern run down. It goes out.', 4);
}

// Two things that open nothing but answer the rest of the room: the chest repeats
// the order the journal asks for, the net says what moths do about light.
function examineChest(state, sounds) {
  sounds.drawerSlides();
  writeNote(state, 'chest', 'Specimen drawers: sorted by wingspan, smallest at the top.');
  showCaption(state, 'Shallow drawers of pinned moths, hundreds, sorted by wingspan: the smallest at the top.', 6);
}

function examineNet(state, sounds) {
  sounds.click();
  showCaption(state, 'His net, the mesh torn. He stopped needing it: at night they came to the lamp by themselves.', 6);
}

function examineLatch(state, sounds) {
  state.closeUp = 'latch';
  sounds.click();
  if (!state.room.latchRead) {
    state.room.latchRead = true;
    writeNote(state, 'latch-plate', 'Door: opens when wings cover the eye. She seeks the light.');
  }
}

function useDoor(state, sounds) {
  if (state.room.doorOpen) {
    state.screen = 'escaped';
    sounds.doorOpens();
    return;
  }
  wrongItem(state, sounds, DOOR_HAS_NO_HANDLE_LINE);
}

// A click on one named part of the room. Returns nothing: the state is the answer.
export function clickRoomSpot(state, spotId, x, y, sounds) {
  countMove(state);
  // the jar is used on the room itself: open it anywhere and she flies
  if (state.selectedItem === 'jar') {
    useUpItem(state, 'jar');
    releaseMoth(state, x, y, sounds);
    return;
  }
  const held = state.selectedItem;
  if (!spotId) {
    // bare wall or floor: put down whatever you were holding
    if (held) sounds.click();
    state.selectedItem = null;
    return;
  }
  if (state.room.doorOpen && (spotId === 'door' || spotId === 'latch')) {
    useDoor(state, sounds);
    return;
  }
  const takesHeld = (spotId === 'lamp' && held === 'bulb') || (spotId === 'lantern' && held === 'crank') || (spotId === 'frames' && held === 'loupe');
  if (held && !takesHeld && held !== 'page') {
    // a wrong use says so and empties your hand, so the next click is a plain look
    wrongItem(state, sounds, `The ${ITEMS[held].name.toLowerCase()} does nothing to the ${SPOTS[spotId].name.toLowerCase()}. You lower it.`);
    state.selectedItem = null;
    return;
  }
  if (held === 'loupe') state.selectedItem = null;
  if (spotId === 'journal') examineJournal(state, sounds);
  else if (spotId === 'loupe') {
    pickUp(state, 'loupe', centerOf('loupe').x, centerOf('loupe').y, sounds);
    showCaption(state, 'A brass loupe. Now the small things in this room can be read.', 5);
  } else if (spotId === 'frames') examineMoths(state, sounds);
  else if (spotId === 'drawer') useDrawer(state, sounds);
  else if (spotId === 'desk') wrongItem(state, sounds, 'A heavy desk: a journal, a lamp, and one drawer with a three-ring dial.');
  else if (spotId === 'lamp') useLamp(state, sounds);
  else if (spotId === 'window') useWindow(state, sounds);
  else if (spotId === 'keypad') {
    if (state.room.cabinetOpen) useSafe(state, sounds);
    else {
      state.closeUp = 'keypad';
      sounds.click();
    }
  } else if (spotId === 'cabinet') useSafe(state, sounds);
  else if (spotId === 'chest') examineChest(state, sounds);
  else if (spotId === 'net') examineNet(state, sounds);
  else if (spotId === 'lantern') useLantern(state, sounds);
  else if (spotId === 'latch') examineLatch(state, sounds);
  else if (spotId === 'door') useDoor(state, sounds);
}

// A click on a thing you carry: the page is read, everything else is held.
export function clickCarriedItem(state, itemId, sounds) {
  if (itemId === 'page') {
    state.closeUp = 'page';
    sounds.page();
    if (!state.room.pageRead) {
      state.room.pageRead = true;
      writeNote(state, 'page', 'Ledger: she flew window to lamp. He marked each wall.');
    }
    return true;
  }
  return false;
}
