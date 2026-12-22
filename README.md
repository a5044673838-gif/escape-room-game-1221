# escape-room-game-1221

![bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg) ![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/a5044673838-gif/escape-room-game-1221/rank.svg) ![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/a5044673838-gif/escape-room-game-1221/reward.svg)

Entry for the make.fun bounty [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

## The Lantern Keeper's Study

One room, in a single frame. The door clicked shut behind you, and it carries
**three locks** — a brass keyhole, an emerald seal socket, and a rotating dial
ring. Your lantern burns for about six minutes. Search the room, chain the
clues, and get out before the light dies.

Everything you need is hidden in plain sight:

- The **painting** shows a moon, a star, and waves over the sea — and it slides
  aside to reveal a wall safe with a keypad.
- The **grandfather clock** stopped at 7:24, pendulum still swinging.
- A **torn note** hides in a hollow book on the bookshelf.
- The **desk drawer** is locked by three symbol dials.
- Something useful is tucked under the **rug**.

### How to play

- **Mouse:** click objects to examine and search them; click the door's locks
  to use what you have found; click inventory items to inspect them (the oil
  flask refills your lantern).
- **Keyboard:** `H` for an escalating hint (−50 points), `R` to restart,
  `Tab` + `Enter` to inspect objects without the mouse, digits for the safe
  keypad, `1`/`2`/`3` to turn the drawer dials, `Esc` to step back.
- The HUD tracks time, locks opened (x/3), lantern oil, and score. Opening
  each lock, finding items, and escaping fast with oil to spare all score;
  wrong keypad codes and hints cost points. Escape for a rating from
  Apprentice to Master Keeper — or let the oil run out and face the dark.

The game is plain static files under `game/` (canvas, ES modules, synthesized
WebAudio sounds — no images, no fonts, no network requests), so it plays
offline in any desktop browser.

## Run it

Serve the game folder with the bundled static server (Node 22, no dependencies):

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at `game/` works too. Screenshot states are
built in: `?shot=title`, `?shot=room`, `?shot=keypad`, `?shot=escaped`
(see `shots.json`).

To hand the entry in (copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell and canvas.
- `game/src/main.js` — boot, loop, HUD, title/win/lose screens, screenshot states.
- `game/src/room.js` — drawing the room and the three-lock door.
- `game/src/puzzles.js` — state, clue chain, dial drawer, keypad safe, hints.
- `game/src/inventory.js` — items and the inventory bar.
- `game/src/audio.js` — synthesized sound effects (no audio files).
- `game/src/input.js` — mouse/keyboard and canvas scaling.
- `main.ts` / `serve.ts` — hand-in program and local static server.
- `vendor/makefun-game.ts` — vendored make.fun dossier library (unchanged).
- `screenshots/` — the four entry screenshots; `shots.json` lists their states.
