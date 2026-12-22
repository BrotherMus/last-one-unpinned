# last-one-unpinned

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/BrotherMus/last-one-unpinned/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/BrotherMus/last-one-unpinned/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Last One Unpinned** is an escape room game in one frame: the moth collector's study. It runs
in a desktop browser from static files, with no library and no network request, and is played
with the mouse and the keyboard.

![The study with two locks open and the violet lamp showing the flight path](screenshots/1-room-two-locks-open.jpg)

## The room

Everything is in a single frame: a window with a curtain and the moon, a steel specimen safe,
three pinned moths over a desk, a desk lamp with an odd violet socket, and a door with no
handle and no keyhole.

There are three locks, and each one is answered by another part of the room:

1. **Dial** (the desk drawer). The clue is hidden in plain sight from the first second: the
   eye-spots on the three pinned moths. The journal says to read them smallest wingspan first,
   and the loupe makes the brass wingspan plates readable.
2. **Keypad** (the specimen safe). The drawer holds a violet bulb and a torn ledger page. Under
   violet light the walls show a dotted flight path with four digits; the page says she flew
   from the window to the lamp, and that is the order.
3. **Moth latch** (the door). The safe holds a jar with one living moth and the crank of the
   door lantern. The door opens when wings cover its glass eye. The moth always flies to the
   brightest light, so no code can be guessed: turn the violet lamp off, draw the curtain
   across the moon, wind the lantern, and let her go.

You carry what you find in an inventory (loupe, violet bulb, ledger page, moth jar, lantern
crank), and a notebook keeps each clue in a line. A hint only opens after 40 seconds without
progress, and it is for the step you are stuck on.

## Controls

| Input | What it does |
| --- | --- |
| Click | Look at, take or use a part of the room |
| Click an inventory item, then the room | Use that item |
| `1` to `5` | Hold the item in that slot |
| Arrow keys or mouse wheel | Turn the dial rings |
| Digits, `Enter`, `Backspace` | Type on the keypad |
| `H` | Ask for a hint (once the room has stalled) |
| `Esc` | Close a close-up, or lower the held item |

## How the code is laid out

| Path | Job |
| --- | --- |
| `game/src/main.js` | Boots the game, runs the loop, routes clicks and keys |
| `game/src/locks/` | The three locks: `dialLock.js`, `keypadLock.js`, `mothLatch.js` |
| `game/src/clues/` | The pinned moths, the violet flight path, the readable pages, the notebook |
| `game/src/room/` | Layout of the room and its drawing: shell, furniture, light |
| `game/src/inventory/inventory.js` | Found items, holding and using them |
| `game/src/hints/stallHint.js` | The hint that only opens when the room has stalled |
| `game/src/audio/clickSounds.js` | Every sound, synthesised in the browser |
| `game/src/interactions/useAndExamine.js` | What each click on the room does |
| `game/src/ui/` | The top strip, the close-up frame, the title and ESCAPED cards |
| `game/src/shots.js` | Stages the screenshot scenes from real game state |
| `tools/takeScreenshots.mjs` | Renders the screenshots in headless Chrome |

The codes are never typed twice: the dial's answer is computed from the moth table and the
keypad's from the wall marks, so the room and its locks cannot disagree.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the dossier the judge reads
node tools/takeScreenshots.mjs                        # retakes screenshots/ (needs Chrome)
```

Needs Node.js 22.18 or later. All art, sound and names are original to this game. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=8jskxc5q&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
