// render.js — everything the player sees: the autumn farm and kitchen
// backdrops, the HUD (score, distance, lives, stage), the title screen,
// the stage banners, and both end screens (CAUGHT and ESCAPED).

import { ESCAPE_DISTANCE } from './stages.js';

const W = 1280;
const H = 720;

export function drawBackground(ctx, stage, distance, time) {
  // Sky gradient.
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 560);

  // Sun + drifting clouds (positions from distance so they scroll).
  ctx.fillStyle = 'rgba(255, 236, 170, 0.95)';
  ctx.beginPath();
  ctx.arc(1120, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 520 - distance * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 6, 50, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (stage.id === 'kitchen') {
    drawKitchenRoom(ctx, distance, time);
  } else {
    drawFarmyard(ctx, stage, distance, time);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, 600, W, 12);
  // Scrolling ground dashes.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  const off = distance % 90;
  for (let x = -off; x < W; x += 90) ctx.fillRect(x, 640, 46, 6);
}

function drawFarmyard(ctx, stage, distance, time) {
  // Rolling hills.
  ctx.fillStyle = stage.id === 'barnyard' ? '#8a6a35' : '#a87a42';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 470, 640, 550);
  ctx.quadraticCurveTo(960, 620, 1280, 520);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // Barn (scrolls slowly, parallax).
  const barnX = 980 - ((distance * 0.35) % 2200);
  drawBarn(ctx, barnX, 470);
  // Fence line + pumpkins + trees.
  ctx.fillStyle = '#8a5a2b';
  for (let x = -((distance * 0.8) % 80); x < W; x += 80) {
    ctx.fillRect(x, 540, 6, 60);
  }
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(0, 552, W, 7);
  for (let i = 0; i < 4; i++) {
    const px = ((i * 340 - distance * 0.8) % 1400 + 1400) % 1400 - 40;
    drawPumpkin(ctx, px, 592);
  }
  for (let i = 0; i < 3; i++) {
    const tx = ((i * 480 + 200 - distance * 0.5) % 1500 + 1500) % 1500 - 80;
    drawAutumnTree(ctx, tx, 560);
  }
}

function drawBarn(ctx, x, baseY) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = '#a83c2a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -90);
  ctx.lineTo(70, -130);
  ctx.lineTo(140, -90);
  ctx.lineTo(140, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e2a1d';
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(70, -130);
  ctx.lineTo(140, -90);
  ctx.lineTo(140, -74);
  ctx.lineTo(70, -114);
  ctx.lineTo(0, -74);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(52, -58, 36, 58);
  ctx.strokeStyle = '#7e2a1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(52, -58);
  ctx.lineTo(88, 0);
  ctx.moveTo(88, -58);
  ctx.lineTo(52, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPumpkin(ctx, x, y) {
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.ellipse(x, y, 12, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a7a2e';
  ctx.fillRect(x - 2, y - 20, 4, 8);
}

function drawAutumnTree(ctx, x, baseY) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 5, baseY - 60, 10, 60);
  const cols = ['#d94f2a', '#e8862e', '#f5c542'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.arc(x - 22 + i * 22, baseY - 70 - (i % 2) * 12, 24, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKitchenRoom(ctx, distance, time) {
  // Wall tiles + window with the farm outside (covers the whole room,
  // so no sky peeks in over the top of an indoor stage).
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 0, W, 600);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 2;
  for (let y = 140; y < 560; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Window.
  ctx.fillStyle = '#f7c873';
  ctx.fillRect(90, 170, 190, 150);
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 8;
  ctx.strokeRect(90, 170, 190, 150);
  ctx.beginPath();
  ctx.moveTo(185, 170);
  ctx.lineTo(185, 320);
  ctx.moveTo(90, 245);
  ctx.lineTo(280, 245);
  ctx.stroke();
  drawAutumnTree(ctx, 160, 310);
  // Hanging pans.
  for (let i = 0; i < 3; i++) {
    const px = 480 + i * 130;
    ctx.strokeStyle = '#3d3d3d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 120);
    ctx.lineTo(px, 160);
    ctx.stroke();
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(px, 185, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // Counter + roast pan with a (turkey-shaped) empty spot.
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(0, 470, W, 26);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(0, 470, W, 8);
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.ellipse(1020, 462, 70, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RESERVED FOR GUS', 1020, 440);
}

export function drawHUD(ctx, state) {
  const stage = state.stage;
  // Top bar.
  ctx.fillStyle = 'rgba(28, 20, 16, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 620, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 32, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DIST ${Math.floor(state.distance)}m / ${ESCAPE_DISTANCE}m`, 32, 70);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    drawHeart(ctx, 480 + i * 44, 46, 13);
  }
  // Stage + farmer gap meter (right).
  ctx.fillStyle = 'rgba(28, 20, 16, 0.72)';
  ctx.beginPath();
  ctx.roundRect(940, 14, 324, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(stage.name, 1248, 40);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = state.gapMeters < 6 ? '#ff6b4a' : '#9be15d';
  ctx.fillText(`FARMER ${state.gapMeters.toFixed(0)}m BEHIND`, 1248, 64);
  // Escape progress bar.
  ctx.fillStyle = 'rgba(28, 20, 16, 0.55)';
  ctx.fillRect(16, 88, 400, 10);
  ctx.fillStyle = '#7fae3f';
  ctx.fillRect(16, 88, 400 * Math.min(1, state.distance / ESCAPE_DISTANCE), 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ESCAPE', 424, 97);

  // "SPOTTED!" flash when the farmer is closing in.
  if (state.spotted) {
    ctx.fillStyle = '#d43d2a';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED! RUN!', 640, 150);
  }
  if (state.bannerT > 0) {
    ctx.fillStyle = 'rgba(28, 20, 16, 0.8)';
    ctx.beginPath();
    ctx.roundRect(290, 170, 700, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.stage.banner, 640, 204);
  }
}

function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 1.3, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.3, y, x, y + s * 0.8);
  ctx.fill();
}

export function drawTitle(ctx, state, time) {
  // Big title card over the farmyard, with Gus front and centre.
  ctx.fillStyle = 'rgba(28, 20, 16, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', 640, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', 640, 240);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '20px sans-serif';
  ctx.fillText('Farmer Bram lit the oven. Gus the turkey has other plans.', 640, 286);
  ctx.fillText('Dodge the knives. Jump the fences. Hide in the hay. Reach the woods!', 640, 316);

  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO START', 640, 420);
  ctx.fillStyle = '#ffffff';
  ctx.font = '19px sans-serif';
  ctx.fillText('Arrows / WASD to move  •  SPACE to jump  •  SHIFT to dash  •  hold DOWN to hide', 640, 470);
  ctx.fillText('Grab corn for points. Best distance: ' + state.best + 'm', 640, 500);
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('A completely original game — no borrowed characters, art or music.', 640, 660);
}

export function drawEndScreen(ctx, state, kind) {
  const escaped = kind === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46, 90, 40, 0.55)' : 'rgba(60, 16, 10, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = escaped ? '#9be15d' : '#ff6b4a';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(
    escaped
      ? 'Gus made it to the woods — Thanksgiving is cancelled!'
      : 'Farmer Bram got his turkey... this time.',
    640,
    272,
  );
  ctx.font = '24px sans-serif';
  ctx.fillText(`Score: ${state.score}    Distance: ${Math.floor(state.distance)}m`, 640, 330);
  ctx.fillText(`Corn grabbed: ${state.corn}    Best distance: ${state.best}m`, 640, 366);
  const pulse = 0.7 + Math.sin(state.time * 4) * 0.3;
  ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 450);
}
