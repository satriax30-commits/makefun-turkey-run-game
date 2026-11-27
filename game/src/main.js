// main.js — bootstrap for Gobble Run. Parses the URL (?seed=, ?shot=,
// ?selftest=), builds the game, and either renders one deterministic
// screenshot state or runs the live fixed-step loop. Also exposes a
// tiny self-test (?selftest=1) that plays the game synthetically and
// reports the result into the DOM for headless verification.

import { createGame, startGame, resetRun, stepGame, drawGame, DT } from './game.js';
import { createInput } from './input.js';
import { renderShot } from './shots.js';
import { seedFromQuery } from './random.js';

const canvas = document.getElementById('game');
const seed = seedFromQuery(window.location.search);
const params = new URLSearchParams(window.location.search);
const game = createGame(canvas, seed);

const input = createInput(canvas, {
  onKey(code) {
    if (game.screen === 'title' && (code === 'Enter' || code === 'Space')) {
      startGame(game);
    } else if ((game.screen === 'caught' || game.screen === 'escaped') && code === 'KeyR') {
      startGame(game);
    }
  },
});
game.input = input;

canvas.addEventListener('mousedown', () => {
  game.audio.unlock();
  if (game.screen === 'title') startGame(game);
  else if (game.screen === 'caught' || game.screen === 'escaped') startGame(game);
});

window.__gobble = game;

const shot = params.get('shot');
if (shot) {
  const help = document.getElementById('help');
  if (help) help.style.display = 'none';
  renderShot(game, shot);
} else if (params.get('selftest') === '1') {
  runSelfTest(game);
} else {
  let acc = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    let guard = 0;
    while (acc >= DT && guard < 5) {
      if (game.input.consumeAny() && game.screen !== 'play') startGame(game);
      stepGame(game);
      acc -= DT;
      guard += 1;
    }
    drawGame(game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function runSelfTest(game) {
  const result = { title: false, started: false, hud: false, jumped: false, errors: [] };
  window.addEventListener('error', (e) => result.errors.push(String(e.message)));
  try {
    // 1. Title screen renders.
    drawGame(game);
    result.title = game.screen === 'title';
    // 2. A synthetic Enter keypress starts play.
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
    result.started = game.screen === 'play';
    // 3. Step the simulation; HUD values must move.
    const d0 = game.distance;
    for (let i = 0; i < 120; i++) stepGame(game);
    result.hud = game.distance > d0 && game.score > 0;
    // 4. A synthetic Space jump lifts the turkey.
    const y0 = game.turkey.y;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
    for (let i = 0; i < 12; i++) stepGame(game);
    result.jumped = game.turkey.y < y0 || !game.turkey.onGround;
    drawGame(game);
  } catch (e) {
    result.errors.push(String(e && e.message));
  }
  result.screen = game.screen;
  result.distance = Math.floor(game.distance);
  result.score = game.score;
  result.lives = game.lives;
  const div = document.createElement('div');
  div.id = 'test-result';
  div.textContent = JSON.stringify(result);
  document.body.appendChild(div);
  document.title = 'SELFTEST ' + JSON.stringify(result);
}
