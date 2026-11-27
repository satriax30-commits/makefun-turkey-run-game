// farmer.js — Farmer Bram, the chaser. His AI has three states:
// CHASE (runs the turkey down, gains ground whenever Gus stumbles),
// SEARCH (Gus is hidden behind a hay bale — Bram stops, looks around,
// then gives up and trudges on), and CORNER (kitchen stage: Bram cuts
// ahead and blocks the way, swinging his carving knife).

export const FARMER_W = 58;
export const FARMER_H = 96;

export function createFarmer() {
  return {
    x: 120,
    y: 600,
    state: 'chase',
    stateT: 0,
    speed: 0,
    legPhase: 0,
    lookDir: 1,
    alertT: 0,
    cornerT: 0,
  };
}

export function farmerGapPx(farmer, turkey) {
  return turkey.x - farmer.x;
}

export function updateFarmer(f, turkey, stage, dt, gapMeters, turkeyHidden) {
  f.stateT += dt;
  f.legPhase += dt * 9;
  if (f.alertT > 0) f.alertT -= dt;

  if (turkeyHidden && f.state !== 'search') {
    f.state = 'search';
    f.stateT = 0;
    f.lookDir = 1;
  }

  if (f.state === 'search') {
    // Bram stops and scans the yard, suspicious but fooled.
    f.lookDir = Math.floor(f.stateT * 1.6) % 2 === 0 ? 1 : -1;
    if (f.stateT > 2.2) {
      f.state = 'chase';
      f.stateT = 0;
    }
    return;
  }

  if (stage.id === 'kitchen' && f.state !== 'corner' && f.stateT > 6) {
    f.state = 'corner';
    f.stateT = 0;
    f.cornerT = 0;
  }

  if (f.state === 'corner') {
    // Bram sprints ahead of Gus and plants himself, knife raised.
    f.cornerT += dt;
    const targetX = turkey.x + 150;
    f.x += (targetX - f.x) * Math.min(1, dt * 2.2);
    if (f.cornerT > 2.6) {
      f.state = 'chase';
      f.stateT = 0;
    }
    return;
  }

  // CHASE: Bram closes the gap when Gus is slow or stumbles, and loses
  // ground when Gus dashes or grabs corn. game.js moves f.x from the gap.
  f.speed = 0;
}

export function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const searching = f.state === 'search';
  const cornering = f.state === 'corner';
  const legSwing = searching ? 0 : Math.sin(f.legPhase) * 9;

  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -92, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b44a';
  ctx.beginPath();
  ctx.ellipse(0, -98, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -80, 13, 0, Math.PI * 2);
  ctx.fill();
  // Angry brows + moustache.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -84);
  ctx.lineTo(-2, -82);
  ctx.moveTo(9, -84);
  ctx.lineTo(2, -82);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(0, -72, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes look toward the turkey.
  const look = searching ? f.lookDir * 3 : 3;
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-5 + look, -80, 2, 0, Math.PI * 2);
  ctx.arc(5 + look, -80, 2, 0, Math.PI * 2);
  ctx.fill();

  // Body: red plaid shirt + blue overalls.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.roundRect(-18, -66, 36, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#7e241b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -54);
  ctx.lineTo(18, -54);
  ctx.moveTo(-18, -42);
  ctx.lineTo(18, -42);
  ctx.stroke();
  ctx.fillStyle = '#3a5a8c';
  ctx.beginPath();
  ctx.roundRect(-16, -38, 32, 26, 5);
  ctx.fill();

  // Legs.
  ctx.strokeStyle = '#2e4a73';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Pitchfork (chase) or carving knife (corner).
  ctx.save();
  ctx.translate(24, -40);
  if (cornering) {
    ctx.rotate(-0.9 + Math.sin(time * 6) * 0.25);
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, -34);
    ctx.lineTo(16, -30);
    ctx.lineTo(8, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-2, 0, 9, 16);
  } else {
    ctx.rotate(0.5);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -52);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 7, -52);
      ctx.lineTo(i * 7, -66);
      ctx.stroke();
    }
  }
  ctx.restore();

  // "!" alert bubble when he spots Gus.
  if (f.alertT > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1c1410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(26, -116, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d43d2a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 26, -110);
  }

  ctx.restore();
}
