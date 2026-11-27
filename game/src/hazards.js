// hazards.js — everything Gus must dodge or hide behind: split-rail
// fences to jump, carving knives (lying on the ground, or swinging from
// above in the kitchen), the glowing Thanksgiving oven, hay bales to
// hide behind, and corn cobs to grab. Spawns are seeded and distance-based.

export function createHazardField() {
  return { hazards: [], corns: [], nextSpawnAt: 220 };
}

export function hazardBounds(h) {
  if (h.type === 'fence') return { x: h.x - 26, y: 600 - 66, w: 52, h: 66 };
  if (h.type === 'knife') return { x: h.x - 30, y: 600 - 26, w: 60, h: 26 };
  if (h.type === 'oven') return { x: h.x - 52, y: 600 - 96, w: 104, h: 96 };
  if (h.type === 'bale') return { x: h.x - 40, y: 600 - 56, w: 80, h: 56 };
  if (h.type === 'swingknife') return { x: h.x - 14, y: h.bladeY - 40, w: 28, h: 80 };
  return { x: h.x, y: 600, w: 0, h: 0 };
}

export function spawnAhead(field, distance, stage, rng) {
  // One hazard cluster per spawn; spacing tightens as stages get harder.
  const x = 1320;
  const roll = rng.next();
  let type = 'fence';
  if (stage.id === 'kitchen') {
    if (roll < 0.3) type = 'oven';
    else if (roll < 0.55) type = 'swingknife';
    else if (roll < 0.75) type = 'knife';
    else type = 'fence';
  } else if (stage.id === 'barnyard') {
    if (roll < 0.45) type = 'fence';
    else if (roll < 0.7) type = 'knife';
    else type = 'bale';
  } else if (roll < 0.6) {
    type = 'fence';
  } else if (roll < 0.8) {
    type = 'bale';
  } else {
    type = 'knife';
  }
  field.hazards.push({ type, x, bladeY: 600, phase: rng.range(0, 6.28), passed: false });
  if (type === 'oven' || type === 'fence') {
    field.hazards.push({ type: 'fence', x: x + 260, bladeY: 600, phase: 0, passed: false });
  }
  // Corn trail: 3 cobs arcing over the gap after each hazard.
  for (let i = 0; i < 3; i++) {
    field.corns.push({ x: x + 90 + i * 46, y: 600 - 110 - Math.abs(i - 1) * -30 + i * 0, taken: false });
  }
  field.nextSpawnAt = distance + stage.spawnGap * rng.range(0.85, 1.2);
}

export function updateHazards(field, speed, dt, time) {
  const move = speed * dt;
  for (const h of field.hazards) {
    h.x -= move;
    if (h.type === 'swingknife') {
      // Pendulum swing: the blade dips low, then rises.
      h.bladeY = 600 - 130 + Math.sin(time * 2.4 + h.phase) * 130;
    }
  }
  for (const c of field.corns) c.x -= move;
  field.hazards = field.hazards.filter((h) => h.x > -160);
  field.corns = field.corns.filter((c) => c.x > -60 && !c.taken);
}

export function drawHazards(ctx, field, time) {
  for (const h of field.hazards) {
    if (h.type === 'fence') drawFence(ctx, h);
    else if (h.type === 'knife') drawGroundKnife(ctx, h);
    else if (h.type === 'oven') drawOven(ctx, h, time);
    else if (h.type === 'bale') drawHayBale(ctx, h);
    else if (h.type === 'swingknife') drawSwingKnife(ctx, h, time);
  }
  for (const c of field.corns) drawCorn(ctx, c, time);
}

function drawFence(ctx, h) {
  // Taller than the decorative background fence, with a red flag, so the
  // hazard reads clearly as something to jump.
  ctx.save();
  ctx.translate(h.x, 600);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-28, -66, 9, 66);
  ctx.fillRect(19, -66, 9, 66);
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(-32, -62, 64, 9);
  ctx.fillRect(-32, -38, 64, 9);
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.moveTo(-23, -66);
  ctx.lineTo(-5, -60);
  ctx.lineTo(-23, -54);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGroundKnife(ctx, h) {
  ctx.save();
  ctx.translate(h.x, 600);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-30, -10, 26, 10);
  ctx.fillStyle = '#d7dce2';
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.lineTo(30, -8);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, h, time) {
  ctx.save();
  ctx.translate(h.x, 600);
  // Body.
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.roundRect(-52, -96, 104, 96, 8);
  ctx.fill();
  ctx.fillStyle = '#575757';
  ctx.fillRect(-52, -96, 104, 14);
  // Glowing door window with fire inside.
  const flicker = 0.75 + Math.sin(time * 9 + h.phase) * 0.25;
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.roundRect(-34, -72, 68, 44, 6);
  ctx.fill();
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flicker)}, 20, ${0.7 + 0.3 * flicker})`;
  ctx.beginPath();
  ctx.moveTo(-28, -32);
  ctx.quadraticCurveTo(-20, -62, -10, -36);
  ctx.quadraticCurveTo(0, -66, 10, -36);
  ctx.quadraticCurveTo(20, -62, 28, -32);
  ctx.closePath();
  ctx.fill();
  // Knobs + warning sign.
  ctx.fillStyle = '#d7dce2';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * 24, -86, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -14);
  ctx.restore();
}

function drawHayBale(ctx, h) {
  ctx.save();
  ctx.translate(h.x, 600);
  ctx.fillStyle = '#d9b44a';
  ctx.beginPath();
  ctx.ellipse(0, -28, 40, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b08d2e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -28, 40 - Math.abs(i) * 6, 28 - Math.abs(i) * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3d3d3d';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE ↓', 0, -62);
  ctx.restore();
}

function drawSwingKnife(ctx, h, time) {
  ctx.save();
  ctx.translate(h.x, 0);
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, h.bladeY - 40);
  ctx.stroke();
  ctx.fillStyle = '#d7dce2';
  ctx.beginPath();
  ctx.moveTo(-12, h.bladeY - 44);
  ctx.lineTo(12, h.bladeY - 44);
  ctx.lineTo(0, h.bladeY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-14, h.bladeY - 58, 28, 16);
  ctx.restore();
}

function drawCorn(ctx, c, time) {
  ctx.save();
  ctx.translate(c.x, c.y + Math.sin(time * 4 + c.x * 0.05) * 3);
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 18, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae3f';
  ctx.beginPath();
  ctx.ellipse(-8, 10, 6, 12, -0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 10, 6, 12, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
