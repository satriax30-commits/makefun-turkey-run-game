// game.js — the state machine and simulation loop for Gobble Run.
// Screens: title -> play -> caught | escaped. Owns score, distance,
// lives, the farmer gap, corn, collisions, stage changes and the
// deterministic fixed-step simulation (dt = 1/60, no wall clock).

import { makeRng } from './random.js';
import { GobbleAudio } from './audio.js';
import { createTurkey, updateTurkey, drawTurkey, turkeyBounds, TURKEY_X, GROUND_Y } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer } from './farmer.js';
import {
  createHazardField, spawnAhead, updateHazards, drawHazards, hazardBounds,
} from './hazards.js';
import { stageFor, stageIndexFor, ESCAPE_DISTANCE, STAGES } from './stages.js';
import { drawBackground, drawHUD, drawTitle, drawEndScreen } from './render.js';

export const DT = 1 / 60;
const GAP_START = 14; // metres between Gus and Farmer Bram at the start
const GAP_MIN = 0;

export function createGame(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const game = {
    canvas,
    ctx,
    seed,
    rng: makeRng(seed),
    audio: new GobbleAudio(),
    screen: 'title',
    score: 0,
    scoreF: 0,
    distance: 0,
    best: 0,
    lives: 3,
    corn: 0,
    gapMeters: GAP_START,
    speed: STAGES[0].speed,
    time: 0,
    steps: 0,
    stage: STAGES[0],
    stageIndex: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    field: createHazardField(),
    bannerT: 0,
    spotted: false,
    spottedT: 0,
    endKind: null,
    input: null,
  };
  return game;
}

export function resetRun(game) {
  game.rng = makeRng(game.seed);
  game.screen = 'play';
  game.score = 0;
  game.scoreF = 0;
  game.distance = 0;
  game.lives = 3;
  game.corn = 0;
  game.gapMeters = GAP_START;
  game.time = 0;
  game.steps = 0;
  game.stage = STAGES[0];
  game.stageIndex = 0;
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.field = createHazardField();
  game.bannerT = 3;
  game.spotted = false;
  game.spottedT = 0;
  game.endKind = null;
}

export function startGame(game) {
  game.audio.unlock();
  game.audio.gobble();
  resetRun(game);
}

export function endGame(game, kind) {
  game.screen = kind === 'escaped' ? 'escaped' : 'caught';
  game.endKind = kind;
  game.bannerT = 0;
  game.spotted = false;
  if (Math.floor(game.distance) > game.best) game.best = Math.floor(game.distance);
  if (kind === 'escaped') game.audio.escaped();
  else game.audio.caught();
}

function nearestBale(game) {
  for (const h of game.field.hazards) {
    if (h.type === 'bale' && Math.abs(h.x - TURKEY_X) < 90) return h;
  }
  return null;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function stepGame(game) {
  const dt = DT;
  game.time += dt;
  game.steps += 1;

  if (game.screen === 'title') {
    // Idle animation on the title screen.
    game.turkey.animT += dt;
    game.turkey.legPhase += dt * 2;
    game.farmer.legPhase += dt * 2;
    return;
  }
  if (game.screen === 'caught' || game.screen === 'escaped') return;

  // --- play ---
  const input = game.input;
  game.turkey.canHide = nearestBale(game) !== null;

  const action = updateTurkey(game.turkey, input, dt, game.speed);
  if (action === 'jump') game.audio.jump();
  if (action === 'dash') {
    game.audio.dash();
    game.gapMeters = Math.min(22, game.gapMeters + 2.5);
  }

  // Stage progression.
  const idx = stageIndexFor(game.distance);
  if (idx !== game.stageIndex) {
    game.stageIndex = idx;
    game.stage = STAGES[idx];
    game.bannerT = 3;
    game.audio.tick();
  }
  game.stage = stageFor(game.distance);
  game.speed = game.stage.speed + (game.turkey.dashT > 0 ? 260 : 0);
  if (game.bannerT > 0) game.bannerT -= dt;

  // Distance + score tick (score accumulates fractionally, then floors).
  game.distance += (game.speed * dt) / 10; // 10 px ~ 1 m
  game.scoreF += game.speed * dt * 0.12;
  game.score = Math.floor(game.scoreF);

  // Spawn hazards ahead.
  if (game.distance >= game.field.nextSpawnAt) {
    spawnAhead(game.field, game.distance, game.stage, game.rng);
  }
  updateHazards(game.field, game.speed, dt, game.time);

  // Farmer AI.
  const wasSearching = game.farmer.state === 'search';
  updateFarmer(game.farmer, game.turkey, game.stage, dt, game.gapMeters, game.turkey.hidden);
  if (game.farmer.state === 'search' && !wasSearching) {
    game.audio.spotted();
    game.farmer.alertT = 1.2;
  }
  // The gap: Bram gains when Gus stumbles or idles, loses when Gus dashes
  // or hides; hiding well lets the gap grow again.
  if (game.turkey.hidden) {
    game.gapMeters = Math.min(22, game.gapMeters + dt * 1.4);
  } else if (game.farmer.state === 'search') {
    game.gapMeters = Math.min(22, game.gapMeters + dt * 0.8);
  } else if (game.farmer.state === 'corner') {
    game.gapMeters = Math.max(2, game.gapMeters - dt * 0.7);
  } else {
    game.gapMeters -= dt * 0.55;
  }
  game.spotted = game.gapMeters < 6;
  if (game.spotted && game.spottedT <= 0) {
    game.spottedT = 1.5;
    game.audio.spotted();
    game.farmer.alertT = 1.2;
  }
  if (game.spottedT > 0) game.spottedT -= dt;
  game.farmer.x = TURKEY_X - game.gapMeters * 11;

  // Corn pickups.
  const tb = turkeyBounds(game.turkey);
  for (const c of game.field.corns) {
    if (!c.taken && Math.abs(c.x - TURKEY_X) < 40 && Math.abs(c.y - (game.turkey.y - 40)) < 60) {
      c.taken = true;
      game.corn += 1;
      game.score += 50;
      game.audio.corn();
    }
  }

  // Collisions with hazards.
  if (game.turkey.invulnT <= 0) {
    for (const h of game.field.hazards) {
      if (h.passed) continue;
      const hb = hazardBounds(h);
      if (h.type === 'bale') continue;
      if (rectsOverlap(tb, hb)) {
        if (h.type === 'swingknife' && game.turkey.y - 74 < hb.y) {
          // Only the low blade hurts; jumping under it at the right
          // moment is safe because the blade is still high.
          if (hb.y > 480) {
            hitTurkey(game, h);
            break;
          }
          continue;
        }
        hitTurkey(game, h);
        break;
      }
      if (!h.passed && h.x < TURKEY_X - 60) {
        h.passed = true;
        game.score += 25; // cleared it!
      }
    }
  }

  // Caught or escaped?
  if (game.gapMeters <= GAP_MIN) {
    endGame(game, 'caught');
    return;
  }
  if (game.distance >= ESCAPE_DISTANCE) {
    endGame(game, 'escaped');
  }
}

function hitTurkey(game, hazard) {
  game.lives -= 1;
  game.turkey.invulnT = 1.6;
  game.gapMeters = Math.max(1.5, game.gapMeters - 4);
  game.audio.hit();
  game.farmer.alertT = 1.0;
  hazard.passed = true;
  if (game.lives <= 0) {
    endGame(game, 'caught');
  }
}

export function drawGame(game) {
  const { ctx } = game;
  ctx.clearRect(0, 0, 1280, 720);
  drawBackground(ctx, game.stage, game.distance, game.time);
  drawHazards(ctx, game.field, game.time);
  if (game.screen !== 'title') {
    drawFarmer(ctx, game.farmer, game.time);
  } else {
    // Title screen: Bram peeks from behind the barn, Gus poses.
    const peek = { ...game.farmer, x: 1080, y: GROUND_Y, state: 'search', stateT: 1, lookDir: -1 };
    drawFarmer(ctx, peek, game.time);
  }
  drawTurkey(ctx, game.turkey, game.time);

  if (game.screen === 'title') {
    drawTitle(ctx, game, game.time);
  } else if (game.screen === 'play') {
    drawHUD(ctx, game);
  } else {
    drawHUD(ctx, game);
    drawEndScreen(ctx, game, game.endKind);
  }
}
