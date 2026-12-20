import { createGame, startRun, updateGame, stageShot } from './world.js';
import { drawGame } from './render.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { FIELD } from './config.js';

export function main() {
  const canvas = document.getElementById('game');
  const statusEl = document.getElementById('status');
  if (!canvas || !statusEl) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  // Parse URL parameters
  const params = new URLSearchParams(window.location.search);
  const seedParam = params.get('seed');
  const shotParam = params.get('shot');

  const seed = seedParam ? parseInt(seedParam, 10) || 12345 : 12345;
  const state = createGame(seed);

  const audio = createAudio();

  // Input hooks
  const hooks = {
    toLogical(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = FIELD.width / rect.width;
      const scaleY = FIELD.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    },
    announce(text) {
      statusEl.textContent = text;
    }
  };

  attachInput(canvas, state, audio, hooks);

  if (shotParam) {
    stageShot(state, shotParam);
  } else {
    startRun(state);
  }

  // Canvas logical sizing
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  // Responsive scaling with DPR cap
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    const aspect = FIELD.width / FIELD.height;
    let cssW = w;
    let cssH = w / aspect;
    if (cssH > h) {
      cssH = h;
      cssW = h * aspect;
    }

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }

  window.addEventListener('resize', resize);
  resize();

  let lastTime = performance.now();
  const targetDt = 1 / 60;

  function loop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.1) dt = 0.1; // clamp frame time

    // If not in shot mode, update simulation
    if (!shotParam) {
      updateGame(state, dt);
    }

    // Handle sound cues requested by world/state
    if (state.soundCue) {
      audio.play(state.soundCue);
      state.soundCue = null;
    }

    // Continuous engine sound if flying
    if (state.screen === 'flying' && !state.paused) {
      audio.play('engine');
    }

    // Render frame
    ctx.save();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawGame(ctx, state);
    ctx.restore();

    // Update accessibility status text periodically or on changes
    if (state.screen === 'flying') {
      statusEl.textContent = `Flying. Ring ${state.ringIndex + 1} of ${state.rings.length}. Alt: ${Math.round(state.plane.y)}m. Speed: ${Math.round(state.plane.speed * 3.6)}km/h. Score: ${state.score}`;
    } else if (state.screen === 'landed') {
      statusEl.textContent = `Landed successfully! Grade: ${state.result.grade}. Score: ${state.score}. Press Enter to restart.`;
    } else if (state.screen === 'crashed') {
      statusEl.textContent = `Crashed! Score: ${state.score}. Press Enter to restart.`;
    } else if (state.screen === 'title') {
      statusEl.textContent = `Windward Post title screen. Press Enter to start.`;
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

// Automatically boot when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
