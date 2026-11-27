// input.js — keyboard and mouse controls for Gobble Run.
// Keyboard: Arrows/WASD to move (jump with Up/W/Space), Space to jump,
// Shift/X to dash, Down/S to hide, Enter to start, R to restart.
// Mouse: click to jump, double-click (or right-click) to dash, and a
// click anywhere starts or restarts the game.

export function createInput(canvas, hooks) {
  const input = {
    keys: new Set(),
    hide: false,
    jumpQueued: false,
    dashQueued: false,
    anyQueued: false,
    consumeJump() {
      if (this.jumpQueued) {
        this.jumpQueued = false;
        return true;
      }
      return false;
    },
    consumeDash() {
      if (this.dashQueued) {
        this.dashQueued = false;
        return true;
      }
      return false;
    },
    consumeAny() {
      if (this.anyQueued) {
        this.anyQueued = false;
        return true;
      }
      return false;
    },
  };

  const JUMP_CODES = new Set(['Space', 'ArrowUp', 'KeyW']);
  const DASH_CODES = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
  const HIDE_CODES = new Set(['ArrowDown', 'KeyS']);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    input.keys.add(e.code);
    if (JUMP_CODES.has(e.code)) input.jumpQueued = true;
    if (DASH_CODES.has(e.code)) input.dashQueued = true;
    if (HIDE_CODES.has(e.code)) input.hide = true;
    if (e.code === 'Enter' || e.code === 'KeyR') input.anyQueued = true;
    if (hooks.onKey) hooks.onKey(e.code);
  });

  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
    if (HIDE_CODES.has(e.code)) input.hide = false;
  });

  let lastClickT = 0;
  canvas.addEventListener('mousedown', (e) => {
    const now = performance.now();
    input.anyQueued = true;
    if (e.button === 2) {
      input.dashQueued = true;
      return;
    }
    if (now - lastClickT < 320) {
      input.dashQueued = true;
    } else {
      input.jumpQueued = true;
    }
    lastClickT = now;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Steer with the mouse: holding the pointer high makes Gus hop.
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const y = (e.clientY - rect.top) / rect.height;
    input.mouseHigh = y < 0.35;
  });

  return input;
}
