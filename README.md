# Gobble Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/satriax30-commits/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/satriax30-commits/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Farmer Bram lit the oven. Gus the turkey has other plans. **Gobble Run** is a
complete, original turkey escape game that runs offline in a desktop browser
from its own static files — no network, no library, just canvas, vanilla JS,
and synthesized WebAudio sounds.

## How to play

You are Gus, a turkey escaping becoming Thanksgiving dinner. Run from the
farmyard, through the barnyard, and out of the kitchen — 1200 metres to the
woods and freedom.

- **Jump** fences, ground knives and the glowing oven — or take a hit.
- **Hide** behind a hay bale (hold DOWN): Farmer Bram stops, searches, and
  trudges on fooled.
- **Dash** for a burst of speed when Bram closes in.
- **Grab corn** for points. Clearing a hazard cleanly scores too.
- **Don't get caught**: if Bram closes the gap to zero, it's dinner time.
  Three lives, one narrow escape at a time.

## Controls

| Input | Action |
| --- | --- |
| Arrows / WASD | Move |
| Space / Up / W / click | Jump |
| Shift / X / double-click / right-click | Dash |
| Down / S (near a hay bale) | Hide |
| Enter | Start |
| R / click | Run again after caught or escaped |

## Stages

1. **The Farmyard** — fences and hay, Bram on your tail.
2. **The Barnyard** — faster, knives on the ground.
3. **The Kitchen** — the oven is lit, knives swing from above, and Bram
   corners you. Reach 1200m to escape.

## Details

- Deterministic: runs are seeded (`?seed=`), and `?shot=start|play|kitchen|end`
  renders fixed states for screenshots.
- Original art drawn in code (turkey, farmer, barn, kitchen, autumn palette)
  and original synthesized sounds — nothing borrowed from any commercial game.
- Serve locally with `node serve.ts`, then open http://localhost:8080.

## Files

- `game/index.html` — the page
- `game/src/game.js` — state machine and simulation loop
- `game/src/turkey.js` — Gus the player (physics + art)
- `game/src/farmer.js` — Farmer Bram's chase/search/corner AI
- `game/src/hazards.js` — oven, carving knife, fences, hay bales, corn
- `game/src/stages.js` — farmyard → barnyard → kitchen difficulty
- `game/src/render.js` — backdrops, HUD, title and end screens
- `game/src/input.js` — keyboard + mouse controls
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/shots.js` — deterministic screenshot states
- `game/src/random.js` — seeded PRNG
- `game/src/main.js` — bootstrap and live loop
