# The Ninth Bell

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/TUHIN729/ninth-bell-escape-01/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/TUHIN729/ninth-bell-escape-01/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete, original escape room game for the desktop browser, built for the
[make.fun "Make the best escape room game" bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
A storm has sealed the meridian door of a tidal observatory and the sea is
climbing the stairs. You have twelve minutes, two rooms, and a keeper who left
every clue in plain sight.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No network request, no build step.

- **The room in one frame** — the Keeper's Room holds the meridian door with
  its three locks (iron key, symbol dial, lever), a keypad wall safe, a
  three-dial desk drawer, a stopped clock, a violet lamp and the painting
  that is not decoration. The Chart Alcove beyond the arch holds the
  telescope, the three-ring orrery and the keeper's logbook.
- **The chain** — painting order opens the drawer; the screwdriver opens the
  vent; the fuse wakes the room; violet light writes on the wall; the safe
  keeps the hour the bell drowned; its lens lets the telescope name three
  stars; the orrery trades them for a gear; the clock at midnight rings the
  ninth bell; and the door wants the room in order — wave, moon, star, bell —
  before the lever will move. Every clue is copied into the journal, so the
  final lock rewards understanding, never brute force.
- **Inventory & feel** — click objects to examine, select an item and click
  where it belongs; dials turn with weight, keypads answer at once, wrong
  turns cost score, and a hint unlocks only once the room has truly stalled
  (45 seconds without progress, or three mistakes).
- **Pressure** — a twelve-minute flood timer, water visibly rising across the
  floorboards, score for each link in the chain, and an S–C escape grade.
- **Controls** — mouse throughout; ←/→ change room, 1–6 select an item,
  J journal, H hint, Esc closes a panel, digits work the keypad. Synthesised
  WebAudio rain, sea, dials, keypad and bells; no audio files.

## Layout

- `game/index.html` — the page: HUD, inventory bar, modal panels
- `game/src/state.js` — rooms, items, locks, journal, objective chain
- `game/src/puzzles.js` — every lock's logic, pure and testable
- `game/src/render-room.js` — both rooms in canvas vector; hotspot map
- `game/src/ui.js` — inventory, examine modals, keypad, dials, door panel
- `game/src/audio.js` — synthesised bells, weather and mechanisms
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=`)
- `game/src/main.js` — game loop, clicks, item use, timer, endings
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play-testing

## Screenshots

`screenshots/` holds four real renders of the game's own code: the Keeper's
Room mid-escape (three locks, dials, keypad safe, full inventory), the safe
keypad, the Chart Alcove with telescope and orrery, and the meridian door's
three locks with the symbol dial half-entered.

MIT licensed — see `LICENSE`.
