# The Clockmaker's Last Hour

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/skwanz001/makefun-escape-room-1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/skwanz001/makefun-escape-room-1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An escape room in one frame. Old Elias Vane locked his clock shop at
midnight and never came back — and you are still inside. Three locks
stand between you and the street, and every clue is hidden in plain
sight: a stitched sampler over the desk, a pocket watch stopped at
11:47, a founding year printed all over the room.

![The room](screenshots/1-room.jpg)

## The locks

1. **The desk drawer** — three brass symbol dials. The sampler knows the order.
2. **The grandfather clock** — wind it with what the drawer held, then set
   its hands to the minute the shop stopped. Its chime releases the door's
   second bolt.
3. **The wall safe** — a four-digit keypad behind the painting. Elias chose
   a year he was proud of; it is written over the door.

The door itself answers to both the key and the clock, so no lock can be
brute-forced past the others. A hint only appears once the room has gone
quiet for 40 seconds, and each hint walks one step closer.

## Play

Static files, no build step, no network requests. Serve `game/` with any
static server, or from this repo:

```sh
node serve.ts   # then open http://localhost:8080
```

Click anything that catches your eye; Tab walks the room too, Enter opens
what you land on, Escape steps back. Keypad digits and clock arrows work
from the keyboard. What you find goes in your pockets at the bottom —
click an item to read it.

## Layout

- `game/index.html`, `game/style.css` — the page and its brass-and-teal skin
- `game/src/room.js` — the illustrated room, one SVG frame, focusable hotspots
- `game/src/panels.js` — zoom panels: dials, keypad, clock-setting, clues
- `game/src/state.js` — the three locks, the items, the chain between them
- `game/src/hints.js` — stall-gated hints that follow your place in the chain
- `game/src/audio.js` — every sound synthesized with Web Audio; no audio files
- `game/src/main.js` — wiring, inventory, timer, win screen, self-test (`?test=1`)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` out and
  writes `dossier.json` with the vendored `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun escape room bounty.
