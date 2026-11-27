// shots.js — deterministic screenshot states for Gobble Run.
// ?shot=start  — title screen over the farmyard.
// ?shot=play   — mid-chase in the farmyard: Gus jumping a fence, Bram
//                closing in, corn in the air, HUD with score/distance/lives.
// ?shot=kitchen — the kitchen stage: glowing oven, swinging knife,
//                Bram cornering Gus, HUD showing stage 3.
// ?shot=end    — the ESCAPED end screen (Gus made it to the woods).
// ?shot=caught — the CAUGHT end screen.
// Each shot runs a fixed number of simulation steps from the same seed,
// so the same URL always renders the same frame.

import { createGame, resetRun, stepGame, drawGame, endGame } from './game.js';
import { stageFor, STAGES } from './stages.js';
import { spawnAhead } from './hazards.js';

export function applyShot(game, shot) {
  const input = game.input;
  // Neutral input for deterministic shots.
  input.jumpQueued = false;
  input.dashQueued = false;
  input.hide = false;

  if (shot === 'start') {
    game.screen = 'title';
    game.best = 842;
    for (let i = 0; i < 90; i++) stepGame(game);
    return;
  }

  if (shot === 'caught') {
    resetRun(game);
    game.distance = 512;
    game.score = 2310;
    game.scoreF = 2310;
    game.lives = 0;
    game.gapMeters = 0;
    game.stage = stageFor(512);
    game.stageIndex = 1;
    endGame(game, 'caught');
    for (let i = 0; i < 30; i++) stepGame(game);
    return;
  }

  if (shot === 'end') {
    resetRun(game);
    game.distance = 1200;
    game.score = 6840;
    game.scoreF = 6840;
    game.corn = 27;
    game.lives = 2;
    game.best = 1200;
    // Escaped backdrop: back outside in the farmyard/woods (green overlay
    // tints it), not the kitchen Gus just fled.
    game.stage = STAGES[0];
    game.stageIndex = 0;
    endGame(game, 'escaped');
    for (let i = 0; i < 30; i++) stepGame(game);
    return;
  }

  if (shot === 'kitchen') {
    resetRun(game);
    // Fast-forward the run into the kitchen stage deterministically.
    game.distance = 950;
    game.score = 4820;
    game.scoreF = 4820;
    game.corn = 19;
    game.lives = 2;
    game.best = 968;
    game.stage = stageFor(950);
    game.stageIndex = 2;
    game.gapMeters = 5.5;
    game.field.nextSpawnAt = 960;
    spawnAhead(game.field, 950, game.stage, game.rng);
    shiftHazardsCloser(game.field, 560);
    // The kitchen shot must show the oven: force the first hazard to it.
    if (game.field.hazards.length > 0) game.field.hazards[0].type = 'oven';
    // Gus mid-jump over a fence, knife swinging overhead.
    game.turkey.y = 600 - 120;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.farmer.state = 'corner';
    game.farmer.stateT = 0.4;
    game.farmer.alertT = 1.0;
    game.bannerT = 2.5;
    for (let i = 0; i < 12; i++) stepGame(game);
    // Re-assert the staged pose after stepping (steps move the world).
    game.turkey.y = 600 - 110;
    game.turkey.onGround = false;
    game.bannerT = 2.5;
    game.spotted = true;
    return;
  }

  // Default: 'play' — farmyard chase.
  resetRun(game);
  game.distance = 342;
  game.score = 1250;
  game.scoreF = 1250;
  game.corn = 9;
  game.lives = 3;
  game.best = 842;
  game.gapMeters = 7.5;
  game.field.nextSpawnAt = 355;
  spawnAhead(game.field, 342, STAGES[0], game.rng);
  shiftHazardsCloser(game.field, 540);
  // The chase shot must show Gus clearing a fence: force the first hazard.
  if (game.field.hazards.length > 0) game.field.hazards[0].type = 'fence';
  // Gus mid-jump over the first fence.
  game.turkey.y = 600 - 95;
  game.turkey.vy = -300;
  game.turkey.onGround = false;
  game.bannerT = 0;
  for (let i = 0; i < 10; i++) stepGame(game);
  game.turkey.y = 600 - 90;
  game.turkey.onGround = false;
  game.spotted = false;
}

export function renderShot(game, shot) {
  applyShot(game, shot);
  drawGame(game);
}

// Pull a freshly spawned hazard cluster in front of the turkey so the
// screenshot shows the jump in progress instead of empty ground.
function shiftHazardsCloser(field, targetX) {
  if (field.hazards.length === 0) return;
  const dx = field.hazards[0].x - targetX;
  for (const h of field.hazards) h.x -= dx;
  for (const c of field.corns) c.x -= dx;
}
