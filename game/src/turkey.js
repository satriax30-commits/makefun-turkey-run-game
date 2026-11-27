// turkey.js — Gus the turkey: the player. Owns the turkey's physics
// (run, jump, dash, hide), its collision box, and all of its canvas art.
// Gus is drawn entirely in code: brown feathered body, fanned tail,
// red wattle, orange beak, and two fast little legs.

export const TURKEY_X = 300;
export const GROUND_Y = 600;
export const TURKEY_W = 64;
export const TURKEY_H = 74;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    hidden: false,
    hideT: 0,
    dashT: 0,
    dashCooldown: 0,
    invulnT: 0,
    animT: 0,
    legPhase: 0,
    squash: 0,
  };
}

export function turkeyBounds(t) {
  if (t.hidden) return { x: t.x - 26, y: t.y - 26, w: 52, h: 26 };
  return { x: t.x - 26, y: t.y - TURKEY_H, w: 52, h: TURKEY_H };
}

export function updateTurkey(t, input, dt, speed) {
  t.animT += dt;
  t.legPhase += dt * (6 + speed * 0.02);
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.dashT > 0) t.dashT -= dt;
  if (t.squash > 0) t.squash -= dt * 3;

  // Hide: hold Down near a hay bale (game.js sets t.canHide).
  if (input.hide && t.onGround && t.canHide) {
    if (!t.hidden) t.hideT = 0;
    t.hidden = true;
    t.hideT += dt;
  } else {
    t.hidden = false;
    t.hideT = 0;
  }

  // Jump: Space / Up / W / click, only from the ground.
  if (input.consumeJump() && t.onGround && !t.hidden) {
    t.vy = -760;
    t.onGround = false;
    t.squash = 0.4;
    return 'jump';
  }

  // Dash: Shift / X / double-click — a burst of speed.
  if (input.consumeDash() && t.dashCooldown <= 0 && !t.hidden) {
    t.dashT = 0.35;
    t.dashCooldown = 1.6;
    return 'dash';
  }

  // Gravity.
  if (!t.onGround) {
    t.vy += 2100 * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
      t.squash = 0.5;
    }
  }
  return null;
}

export function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  const squashY = t.onGround ? 1 - t.squash * 0.12 : 1;
  const squashX = t.onGround ? 1 + t.squash * 0.1 : 1;
  ctx.scale(squashX, squashY);

  // Flicker while invulnerable after a hit.
  if (t.invulnT > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  if (t.hidden) {
    // Crouched flat behind the hay bale: only tail feathers peek out.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.28);
      ctx.beginPath();
      ctx.ellipse(-14 + i * 7, -14, 7, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, -10, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const legSwing = t.onGround ? Math.sin(t.legPhase) * 10 : 6;
  const airborne = !t.onGround;

  // Tail feather fan.
  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.32;
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(ang - 0.5);
    ctx.fillStyle = i % 2 === 0 ? '#a06a35' : '#7c4a21';
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a05b';
    ctx.beginPath();
    ctx.ellipse(0, -44, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + (airborne ? 8 : legSwing), 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(8 + (airborne ? -4 : -legSwing), 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -38, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(4, -34, 22, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -36, 16, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Neck + head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(14, -72, 12, 26);
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.arc(20, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f08c1e';
  ctx.beginPath();
  ctx.moveTo(30, -78);
  ctx.lineTo(44, -73);
  ctx.lineTo(30, -70);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(33, -66, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(23, -80, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(24, -81, 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
