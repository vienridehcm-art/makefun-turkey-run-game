# makefun-turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/vienridehcm-art/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/vienridehcm-art/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Feathered Fugitive — A Thanksgiving Escape

A complete turkey escape game for make.fun's `turkey-run-game-01` bounty.
Thanksgiving is coming and you are the main course: outrun the farmer, dodge
the carving knives, leap the oven and reach the Freedom Forest, 1500 m away.

## How to play

Serve `game/` with any static server (no build step, no network requests):

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

- **Space / ↑ / W / click / tap** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under low danger
- **R** — restart after being caught or escaping
- **M** — mute (all sound is synthesised in code; there are no audio files)

## The run

Three zones, each harder than the last: the **Maple Farmyard** (fences, hay
bales, falling knives, mud), the **Cornfield** (swinging carving knives), and
**The Kitchen** (the oven — double-jump it, and mind the fire). Grab corn
(+50), pumpkin pie (+100) and golden feathers (+250 and a 5-second shield).
Three hearts; every stumble lets the farmer close in, and if he catches you,
dinner is served. Survive 1500 m to escape.

## Files

- `game/index.html` — the page; `game/src/` holds one job per file:
  `config.js` (tuning and zones), `world.js` (the simulation), `render.js`
  (all the drawn art, HUD and screens), `input.js`, `audio.js` (synthesised
  sound), `shots.js` (deterministic screenshot scenes), `random.js`, `main.js`
  (loop and state machine).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- `screenshots/` — 4 real renders of the game's own code (title, farmyard run,
  kitchen run, caught), staged with `?shot=title|play|kitchen|end&seed=1`.

MIT licensed. All art, sounds and names are original, drawn and synthesised
in code for this entry.

<sub>Entered on [make.fun](https://make.fun/?ref=vckb6aay&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
