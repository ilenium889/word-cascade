# Word Cascade

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ilenium889/word-cascade/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ilenium889/word-cascade/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game for the make.fun bounty **Build a Word Game People Want to Play**.

Letters rain from the sky. Catch them in your tray, build real words from your rack, and
score before the 90 seconds run out. Rare letters are worth more, longer words multiply,
each word in a row builds a combo, and a gold letter doubles a word. Grey slag tiles clog
your rack — click one to toss it. Wrong words cost a heart.

## How to play

- Move the tray with `←` `→` / `A` `D`, or with the mouse.
- Click rack letters (or type them) to build a word in the word bar.
- `Enter` submits the word. `Backspace` unpicks a letter, or tosses a rack letter when the
  word bar is empty. `P` pauses.
- 3 hearts, 90 seconds a round. Your best score is kept in the browser.

## Play it

```sh
node serve.ts
```

then open http://localhost:8080. No build step, no network — `game/` is plain static files.

## Files

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (tuning), `words.js` (the 2,722-word dictionary), `world.js` (rules),
  `render.js` (drawing), `input.js` (keyboard and pointer), `random.js` (seeded RNG),
  `shots.js` (screenshot scenes), `main.js` (boot and loop).
- `screenshots/` — 4 real renders of the game: title, mid-round, a scored word, round over.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes
  the dossier with the vendored `vendor/makefun-game.ts`.

## License

MIT — see LICENSE.
