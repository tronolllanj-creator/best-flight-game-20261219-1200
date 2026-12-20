import { FIELD, PALETTE } from './config.js';

function rotate(x, y, z, head, pitch, roll) {
  const cosH = Math.cos(head);
  const sinH = Math.sin(head);
  const x1 = x * cosH - z * sinH;
  const z1 = x * sinH + z * cosH;
  const y1 = y;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;
  const x2 = x1;

  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);
  const x3 = x2 * cosR + y2 * sinR;
  const y3 = -x2 * sinR + y2 * cosR;
  const z3 = z2;

  return { x: x3, y: y3, z: z3 };
}

function project(x, y, z, plane, width, height) {
  const dx = x - plane.x;
  const dy = y - plane.y;
  const dz = z - plane.z;

  const cosH = Math.cos(-plane.heading);
  const sinH = Math.sin(-plane.heading);
  const rx = dx * cosH - dz * sinH;
  const rz = dx * sinH + dz * cosH;
  const ry = dy;

  const cosP = Math.cos(-plane.pitch);
  const sinP = Math.sin(-plane.pitch);
  const ry2 = ry * cosP - rz * sinP;
  const rz2 = ry * sinP + rz * cosP;
  const rx2 = rx;

  const cosR = Math.cos(-plane.roll);
  const sinR = Math.sin(-plane.roll);
  const rx3 = rx2 * cosR + ry2 * sinR;
  const ry3 = -rx2 * sinR + ry2 * cosR;
  const rz3 = rz2;

  if (rz3 <= 2) return null;

  const fov = 750;
  const px = width * 0.5 + (rx3 / rz3) * fov;
  const py = height * 0.5 - (ry3 / rz3) * fov;
  const scale = fov / rz3;

  return { x: px, y: py, scale, rz: rz3 };
}

function drawSky(ctx, width, height, plane) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.5, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const sunPos = project(0, 500, 15000, plane, width, height);
  if (sunPos && sunPos.rz > 0) {
    const r = 90 * Math.max(0.2, sunPos.scale);
    const sunGrad = ctx.createRadialGradient(sunPos.x, sunPos.y, 0, sunPos.x, sunPos.y, r);
    sunGrad.addColorStop(0, 'rgba(255, 255, 220, 1)');
    sunGrad.addColorStop(0.4, 'rgba(255, 180, 80, 0.8)');
    sunGrad.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunPos.x, sunPos.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawClouds(ctx, clouds, plane, width, height) {
  for (const c of clouds) {
    const p = project(c.x, c.y, c.z, plane, width, height);
    if (!p || p.scale < 0.05) continue;
    const r = c.r * p.scale;
    ctx.fillStyle = 'rgba(255, 240, 220, 0.35)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.arc(p.x - r * 0.5, p.y + r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.arc(p.x + r * 0.5, p.y + r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTerrain(ctx, state, width, height) {
  const plane = state.plane;
  const step = 200;
  const startZ = Math.floor((plane.z - 500) / step) * step;
  const endZ = startZ + 3500;

  for (let z = endZ; z >= startZ; z -= step) {
    const p1 = project(-2500, 0, z, plane, width, height);
    const p2 = project(2500, 0, z, plane, width, height);
    const p3 = project(2500, 0, z + step, plane, width, height);
    const p4 = project(-2500, 0, z + step, plane, width, height);

    if (!p1 || !p2 || !p3 || !p4) continue;

    const isOcean = z > 1500;
    ctx.fillStyle = isOcean ? PALETTE.sea : PALETTE.land;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    ctx.fill();

    if (!isOcean) {
      ctx.strokeStyle = PALETTE.sand;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  }
}

function drawLighthouse(ctx, lh, plane, width, height) {
  const p = project(lh.x, 0, lh.z, plane, width, height);
  if (!p || p.scale < 0.05) return;
  const h = 120 * p.scale;
  const w = 18 * p.scale;
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.fillRect(p.x - w * 0.5, p.y - h, w, h);
  ctx.fillStyle = PALETTE.beacon;
  ctx.beginPath();
  ctx.arc(p.x, p.y - h - 5, w * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurbines(ctx, turbines, plane, width, height, time) {
  for (const t of turbines) {
    const p = project(t.x, 0, t.z, plane, width, height);
    if (!p || p.scale < 0.05) continue;
    const h = 90 * p.scale;
    const w = 6 * p.scale;
    ctx.fillStyle = PALETTE.turbine;
    ctx.fillRect(p.x - w * 0.5, p.y - h, w, h);

    const angle = time * 4;
    const bl = 30 * p.scale;
    ctx.strokeStyle = PALETTE.turbine;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = angle + (i * Math.PI * 2) / 3;
      ctx.moveTo(p.x, p.y - h);
      ctx.lineTo(p.x + Math.cos(a) * bl, (p.y - h) + Math.sin(a) * bl);
    }
    ctx.stroke();
  }
}

function drawTown(ctx, town, plane, width, height) {
  for (const b of town) {
    const p = project(b.x, 0, b.z, plane, width, height);
    if (!p || p.scale < 0.05) continue;
    const bw = b.w * p.scale;
    const bh = b.h * p.scale;
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(p.x - bw * 0.5, p.y - bh, bw, bh);

    ctx.fillStyle = PALETTE.window;
    for (let wx = p.x - bw * 0.3; wx < p.x + bw * 0.3; wx += 8 * p.scale) {
      ctx.fillRect(wx, p.y - bh * 0.6, 4 * p.scale, 6 * p.scale);
    }
  }
}

function drawRunway(ctx, rw, plane, width, height) {
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const z1 = rw.z + (i / steps) * rw.length;
    const z2 = rw.z + ((i + 1) / steps) * rw.length;
    const p1 = project(-rw.width * 0.5, 0, z1, plane, width, height);
    const p2 = project(rw.width * 0.5, 0, z1, plane, width, height);
    const p3 = project(rw.width * 0.5, 0, z2, plane, width, height);
    const p4 = project(-rw.width * 0.5, 0, z2, plane, width, height);

    if (!p1 || !p2 || !p3 || !p4) continue;

    ctx.fillStyle = (i % 2 === 0) ? PALETTE.runway : '#333333';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.runwayEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.stroke();
  }
}

function drawRings(ctx, rings, ringIndex, plane, width, height, time) {
  rings.forEach((r, idx) => {
    if (r.hit) return;
    const p = project(r.x, r.y, r.z, plane, width, height);
    if (!p || p.scale < 0.02) return;

    const isNext = idx === ringIndex;
    const rad = r.r * p.scale;
    const pulse = isNext ? Math.sin(time * 8) * 4 : 0;

    ctx.strokeStyle = isNext ? PALETTE.ringNext : PALETTE.ring;
    ctx.lineWidth = isNext ? 6 : 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rad + pulse, 0, Math.PI * 2);
    ctx.stroke();

    if (isNext) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
      ctx.fill();
    }
  });
}

function drawPlane(ctx, plane, width, height) {
  const cx = width * 0.5;
  const cy = height * 0.65;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.roll);

  ctx.fillStyle = PALETTE.planeShadow;
  ctx.beginPath();
  ctx.ellipse(0, 80, 40, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.plane;
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.lineTo(25, 20);
  ctx.lineTo(0, 40);
  ctx.lineTo(-25, 20);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#cc3333';
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(100 * (1 + plane.roll), -20);
  ctx.lineTo(80 * (1 + plane.roll), 10);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(-100 * (1 - plane.roll), -20);
  ctx.lineTo(-80 * (1 - plane.roll), 10);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.cockpit;
  ctx.beginPath();
  ctx.ellipse(0, -10, 10, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.ellipse(0, -55, 25 + Math.random() * 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawParticles(ctx, particles, plane, width, height) {
  for (const pt of particles) {
    const p = project(pt.x, pt.y, pt.z, plane, width, height);
    if (!p || p.scale < 0.05) continue;
    ctx.fillStyle = pt.color || PALETTE.particle;
    ctx.fillRect(p.x, p.y, 4 * p.scale, 4 * p.scale);
  }
}

function drawHUD(ctx, state, width, height) {
  const plane = state.plane;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(20, 20, 220, 80);
  ctx.strokeStyle = PALETTE.hud;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 220, 80);

  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`ALT:  ${Math.floor(plane.y).toString().padStart(5, ' ')} m`, 35, 45);
  ctx.fillText(`SPD:  ${Math.floor(plane.speed).toString().padStart(5, ' ')} kts`, 35, 70);
  ctx.fillText(`HDG:  ${Math.floor((plane.heading * 180) / Math.PI + 360) % 360}°`, 35, 95);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(width - 260, 20, 240, 140);
  ctx.strokeRect(width - 260, 20, 240, 140);

  ctx.fillText(`SCORE: ${state.score}`, width - 245, 50);
  ctx.fillText(`RINGS: ${state.ringIndex}/${state.rings.length}`, width - 245, 80);
  ctx.fillText(`TIME:  ${state.time.toFixed(1)}s`, width - 245, 110);

  ctx.fillStyle = '#444';
  ctx.fillRect(width - 245, 125, 200, 12);
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(width - 245, 125, 200 * plane.throttle, 12);

  if (state.message) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(width * 0.5 - 200, 150, 400, 50);
    ctx.fillStyle = PALETTE.ringNext;
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, width * 0.5, 182);
    ctx.textAlign = 'left';
  }

  if (plane.y < 15 && Math.abs(plane.speed) < 30) {
    ctx.fillStyle = 'rgba(255, 50, 50, 0.8)';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('STALL WARNING', width * 0.5, 240);
    ctx.textAlign = 'left';
  }
}

function drawTitleOverlay(ctx, width, height) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = PALETTE.ringNext;
  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WINDWARD POST', width * 0.5, height * 0.3);

  ctx.fillStyle = PALETTE.hud;
  ctx.font = '24px monospace';
  ctx.fillText('Original Arcade Flight & Mail Delivery', width * 0.5, height * 0.38);

  ctx.fillStyle = 'rgba(20, 30, 40, 0.9)';
  ctx.fillRect(width * 0.5 - 200, height * 0.5 - 60, 400, 120);
  ctx.strokeStyle = PALETTE.ringNext;
  ctx.strokeRect(width * 0.5 - 200, height * 0.5 - 60, 400, 120);

  ctx.fillStyle = PALETTE.ringNext;
  ctx.font = 'bold 28px monospace';
  ctx.fillText('[ ENTER ] START FLIGHT', width * 0.5, height * 0.5 + 10);

  ctx.font = '16px monospace';
  ctx.fillStyle = PALETTE.hud;
  ctx.fillText('WASD/Arrows: Pitch & Roll | Shift/Ctrl: Throttle', width * 0.5, height * 0.7);
  ctx.fillText('Space: Boost | P: Pause | M: Mute', width * 0.5, height * 0.74);
  ctx.textAlign = 'left';
}

function drawResultsOverlay(ctx, state, width, height) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = state.screen === 'landed' ? PALETTE.ringNext : '#ff4444';
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(state.screen === 'landed' ? 'MISSION ACCOMPLISHED' : 'CRASHED', width * 0.5, height * 0.25);

  if (state.result) {
    ctx.fillStyle = PALETTE.hud;
    ctx.font = '32px monospace';
    ctx.fillText(`GRADE: ${state.result.grade} (${state.result.stars} STARS)`, width * 0.5, height * 0.38);
    ctx.font = '20px monospace';
    ctx.fillText(`Time: ${state.result.time.toFixed(1)}s | Rings: ${state.result.rings} | Score: ${state.result.score}`, width * 0.5, height * 0.46);
  }

  ctx.fillStyle = 'rgba(20, 30, 40, 0.9)';
  ctx.fillRect(width * 0.5 - 180, height * 0.6 - 30, 360, 70);
  ctx.strokeStyle = PALETTE.ringNext;
  ctx.strokeRect(width * 0.5 - 180, height * 0.6 - 30, 360, 70);

  ctx.fillStyle = PALETTE.ringNext;
  ctx.font = 'bold 24px monospace';
  ctx.fillText('[ ENTER ] FLY AGAIN', width * 0.5, height * 0.6 + 15);
  ctx.textAlign = 'left';
}

function drawPauseOverlay(ctx, width, height) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = PALETTE.ringNext;
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', width * 0.5, height * 0.5);
  ctx.textAlign = 'left';
}

export function drawGame(ctx, state) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.clearRect(0, 0, width, height);

  drawSky(ctx, width, height, state.plane);
  drawClouds(ctx, state.clouds, state.plane, width, height);
  drawTerrain(ctx, state, width, height);
  drawRunway(ctx, state.runway, state.plane, width, height);
  drawLighthouse(ctx, state.lighthouse, state.plane, width, height);
  drawTurbines(ctx, state.turbines, state.plane, width, height, state.time);
  drawTown(ctx, state.town, state.plane, width, height);
  drawRings(ctx, state.rings, state.ringIndex, state.plane, width, height, state.time);
  drawParticles(ctx, state.particles, state.plane, width, height);
  drawPlane(ctx, state.plane, width, height);

  if (state.screen === 'flying') {
    drawHUD(ctx, state, width, height);
  } else if (state.screen === 'title') {
    drawTitleOverlay(ctx, width, height);
  } else if (state.screen === 'landed' || state.screen === 'crashed') {
    drawResultsOverlay(ctx, state, width, height);
  }

  if (state.paused && state.screen === 'flying') {
    drawPauseOverlay(ctx, width, height);
  }
}
