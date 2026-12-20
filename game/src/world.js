import { FIELD, COURSE, PALETTE } from './config.js';

function createRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function terrainHeight(x, z) {
  const distFromCenter = Math.hypot(x - FIELD.width / 2, z - 800);
  if (z < 200) return 0; // Ocean/beach
  let base = Math.sin(x * 0.003) * Math.cos(z * 0.003) * 45 + Math.sin(z * 0.005) * 30;
  if (z > 2000) base += (z - 2000) * 0.08; // Mountains north
  if (x < 300 || x > FIELD.width - 300) base += 40; // Headlands
  return Math.max(0, base);
}

export function createGame(seed = 1337) {
  const rng = createRandom(seed);
  const rings = [];
  let cx = FIELD.width / 2;
  let cy = 80;
  let cz = 300;
  
  for (let i = 0; i < COURSE.ringCount; i++) {
    rings.push({
      x: cx,
      y: cy,
      z: cz,
      radius: 35,
      r: 35,
      hit: false
    });
    cx += (rng() - 0.5) * 350;
    cy += (rng() - 0.5) * 20;
    cy = Math.max(40, Math.min(180, cy));
    cz += 350;
  }

  // Align final rings with runway
  const rwX = COURSE.runway.x;
  const rwZ = COURSE.runway.z;
  const r = rings[rings.length - 1];
  r.x = rwX;
  r.y = 50;
  r.z = rwZ - 300;

  const rPrev = rings[rings.length - 2];
  rPrev.x = rwX;
  rPrev.y = 80;
  rPrev.z = rwZ - 650;

  const islands = [];
  for (let i = 0; i < 8; i++) {
    islands.push({
      x: rng() * FIELD.width,
      z: 400 + rng() * 3000,
      r: 80 + rng() * 150,
      h: 20 + rng() * 60
    });
  }

const town = [];
const clusterX = COURSE.runway.x - 200;
const clusterZ = COURSE.runway.z - 200;
for (let i = 0; i < 25; i++) {
  const w = 15 + Math.floor(rng() * 25);
  const h = 15 + Math.floor(rng() * 25);
  const x = clusterX + (rng() - 0.5) * 150;
  const z = clusterZ + (rng() - 0.5) * 150;
  town.push({ x, z, w, h });
}

  const turbines = [];
  for (let i = 0; i < 6; i++) {
    turbines.push({
      x: 150 + i * 60,
      z: 500 + i * 200,
      rot: rng() * Math.PI * 2
    });
  }

  const lighthouse = {
    x: 100,
    z: 250,
    angle: 0
  };

  const clouds = [];
  for (let i = 0; i < 15; i++) {
    clouds.push({
      x: rng() * FIELD.width,
      y: 200 + rng() * 150,
      z: rng() * FIELD.depth,
      r: 60 + rng() * 80
    });
  }

  return {
    screen: 'title',
    time: 0,
    seed,
    paused: false,
    muted: false,
    score: 0,
    ringsHit: 0,
    ringIndex: 0,
    rings,
    plane: {
      x: COURSE.runway.x,
      y: 100,
      z: COURSE.runway.z - 400,
      heading: 0,
      pitch: 0,
      roll: 0,
      speed: 45,
      throttle: 0.7,
      verticalSpeed: 0
    },
    wind: { x: 1, z: 0 },
    message: 'READY FOR FLIGHT',
    messageT: 3,
    particles: [],
    clouds,
    islands,
    town,
    turbines,
    lighthouse,
    runway: COURSE.runway,
    result: { grade: 'B', stars: 2, time: 0, rings: 0, score: 0 },
    stats: { maxAltitude: 0, nearMisses: 0, boosts: 0 },
    boost: 3,
    stall: false,
    input: { pitch: 0, roll: 0, throttleDelta: 0, boost: false },
    soundCue: null,
    _hits: {}
  };
}

export function startRun(state) {
  const fresh = createGame(state.seed);
  Object.assign(state, fresh);
  state.screen = 'flying';
  state.plane.x = state.runway.x;
  state.plane.z = state.runway.z - 300;
  state.plane.y = 80;
  state.plane.heading = 0;
  state.plane.speed = 50;
  state.message = 'TAKE OFF!';
  state.messageT = 2;
}

export function nextTarget(state) {
  if (state.ringIndex < state.rings.length) {
    return state.rings[state.ringIndex];
  }
  return {
    x: state.runway.x,
    y: 20,
    z: state.runway.z,
    radius: state.runway.width / 2,
    isRunway: true
  };
}

export function updateGame(state, dt) {
  if (state.screen !== 'flying' || state.paused) return;

  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;

  const p = state.plane;
  const inp = state.input;

  // Throttle & Boost
  p.throttle = Math.max(0, Math.min(1, p.throttle + inp.throttleDelta * dt));
  if (inp.boost && state.boost > 0) {
    state.boost = Math.max(0, state.boost - dt);
    p.speed += 30 * dt;
    state.soundCue = 'boost';
    state.stats.boosts++;
  }

  // Aerodynamics
  const targetSpeed = p.throttle * 90 + 10;
  p.speed += (targetSpeed - p.speed) * 1.5 * dt;

  p.roll += (inp.roll * 2.5 - p.roll) * 5 * dt;
  p.pitch += (inp.pitch * 2.0 - p.pitch) * 5 * dt;

  p.heading += (p.roll * 0.8) * dt;
  p.heading = (p.heading + Math.PI * 2) % (Math.PI * 2);

  // Lift & Gravity
  const lift = p.speed * 0.3 * Math.cos(p.pitch);
  p.verticalSpeed = lift - 15 + Math.sin(p.pitch) * p.speed;
  p.y += p.verticalSpeed * dt;

  // Movement vector
  const vx = Math.sin(p.heading) * p.speed;
  const vz = Math.cos(p.heading) * p.speed;
  p.x += vx * dt;
  p.z += vz * dt;

  // Stats
  if (p.y > state.stats.maxAltitude) state.stats.maxAltitude = Math.round(p.y);

  // Stall check
  state.stall = p.speed < 25 && p.pitch > 0.2;
  if (state.stall && Math.random() < 0.2) {
    state.soundCue = 'stall';
  }

  // Terrain collision
  const groundH = terrainHeight(p.x, p.z);
  const onRunway = Math.abs(p.x - state.runway.x) < state.runway.width / 2 &&
                   Math.abs(p.z - state.runway.z) < state.runway.length / 2;

  if (p.y <= groundH) {
    if (onRunway && Math.abs(p.verticalSpeed) < 6 && p.speed < 70 && Math.abs(p.roll) < 0.3) {
      // Landed successfully
      state.screen = 'landed';
      state.soundCue = 'land';
      const timeBonus = Math.max(0, Math.round((COURSE.parTime - state.time) * 10));
      const ringBonus = state.ringsHit * 200;
      state.score = ringBonus + timeBonus + 1000;
      const stars = state.ringsHit === COURSE.ringCount ? (state.time < COURSE.parTime ? 3 : 2) : 1;
      const grade = stars === 3 ? 'S' : stars === 2 ? 'A' : 'B';
      state.result = { grade, stars, time: state.time, rings: state.ringsHit, score: state.score };
    } else {
      // Crash
      state.screen = 'crashed';
      state.soundCue = 'crash';
      state.result = { grade: 'F', stars: 0, time: state.time, rings: state.ringsHit, score: state.score };
    }
  }

  // Ring check
  const target = nextTarget(state);
  if (target && !target.isRunway) {
    const dist = Math.hypot(p.x - target.x, p.y - target.y, p.z - target.z);
    if (dist < target.radius + 15) {
      target.hit = true;
      state.ringsHit++;
      state.ringIndex++;
      state.score += 500;
      state.soundCue = 'ring';
      state.message = 'RING CLEARED!';
      state.messageT = 1.5;
      for (let i = 0; i < 15; i++) {
        state.particles.push({
          x: target.x,
          y: target.y,
          z: target.z,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          vz: (Math.random() - 0.5) * 20,
          life: 1
        });
      }
    } else if (dist < target.radius + 50) {
      state.stats.nearMisses++;
      state.soundCue = 'near';
    }
  } else if (target && target.isRunway && p.y < 30) {
    // Check final runway alignment pass
    if (Math.abs(p.x - state.runway.x) < 40 && p.z > state.runway.z - 100) {
      state.screen = 'landed';
      state.soundCue = 'land';
      state.result = { grade: 'A', stars: 3, time: state.time, rings: state.ringsHit, score: state.score + 2000 };
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.z += pt.vz * dt;
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  // Update environment animations
  state.lighthouse.angle += dt;
  for (let t of state.turbines) {
    t.rot += dt * 3;
  }
}

export function stageShot(state, name) {
  startRun(state);
  if (name === 'title') {
    state.screen = 'title';
  } else if (name === 'flight') {
    state.screen = 'flying';
    state.plane.z = state.rings[0].z - 280; // staged cover shot: ring, plane and coast in frame
    state.plane.x = state.rings[0].x;
    state.plane.y = state.rings[0].y;
    state.plane.roll = 0.2;
  } else if (name === 'runway') {
    state.screen = 'flying';
    state.plane.x = state.runway.x;
    state.plane.z = state.runway.z - 400;
    state.plane.y = 40;
    state.plane.pitch = -0.1;
    state.message = 'GEAR DOWN - FINAL APPROACH';
    state.messageT = 5;
  } else if (name === 'results') {
    state.screen = 'landed';
    state.result = { grade: 'S', stars: 3, time: 112.5, rings: 10, score: 4500 };
  }
}
