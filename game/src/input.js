export function attachInput(canvas, state, audio, hooks) {
  state.input = {
    pitch: 0,
    roll: 0,
    throttleDelta: 0,
    boost: false
  };

  const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    KeyW: false,
    KeyS: false,
    KeyA: false,
    KeyD: false,
    ShiftLeft: false,
    ShiftRight: false,
    ControlLeft: false,
    ControlRight: false,
    KeyR: false,
    KeyF: false,
    Space: false
  };

  let pointerSteerX = 0;
  let pointerSteerY = 0;
  let pointerActive = false;

  function updateInputState() {
    let pitch = 0;
    if (keys.ArrowUp || keys.KeyW) pitch -= 1;
    if (keys.ArrowDown || keys.KeyS) pitch += 1;
    if (pointerActive) pitch += pointerSteerY;
    pitch = Math.max(-1, Math.min(1, pitch));

    let roll = 0;
    if (keys.ArrowLeft || keys.KeyA) roll -= 1;
    if (keys.ArrowRight || keys.KeyD) roll += 1;
    if (pointerActive) roll += pointerSteerX;
    roll = Math.max(-1, Math.min(1, roll));

    let throttleDelta = 0;
    if (keys.ShiftLeft || keys.ShiftRight || keys.KeyR) throttleDelta += 1;
    if (keys.ControlLeft || keys.ControlRight || keys.KeyF) throttleDelta -= 1;

    const boost = keys.Space;

    state.input.pitch = pitch;
    state.input.roll = roll;
    state.input.throttleDelta = throttleDelta;
    state.input.boost = boost;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || e.key === ' ') {
      e.preventDefault();
    }

    if (e.code === 'KeyP') {
      if (state.screen === 'flying') {
        state.paused = !state.paused;
        audio.play('click');
      }
      return;
    }

    if (e.code === 'KeyM') {
      audio.toggle();
      state.muted = audio.muted;
      audio.play('click');
      return;
    }

    if (e.code === 'Enter') {
      audio.play('click');
      if (state.screen === 'title' || state.screen === 'landed' || state.screen === 'crashed') {
        hooks.announce('Starting new flight');
        import('./world.js').then(m => m.startRun(state));
      }
      return;
    }

    if (keys.hasOwnProperty(e.code)) {
      keys[e.code] = true;
      updateInputState();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.code)) {
      keys[e.code] = false;
      updateInputState();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const logical = hooks.toLogical(clientX, clientY, rect);

    const cx = 640;
    const cy = 360;
    const dx = (logical.x - cx) / cx;
    const dy = (logical.y - cy) / cy;

    pointerSteerX = Math.max(-1, Math.min(1, dx));
    pointerSteerY = Math.max(-1, Math.min(1, dy));
    pointerActive = true;
    updateInputState();
  });

  canvas.addEventListener('pointerleave', () => {
    pointerActive = false;
    pointerSteerX = 0;
    pointerSteerY = 0;
    updateInputState();
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const logical = hooks.toLogical(e.clientX, e.clientY, rect);
    const x = logical.x;
    const y = logical.y;

    if (state._hits && Array.isArray(state._hits)) {
      for (const hit of state._hits) {
        if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) {
          audio.play('click');
          if (hit.action === 'start' || hit.action === 'restart') {
            hooks.announce('Starting new flight');
            import('./world.js').then(m => m.startRun(state));
          } else if (hit.action === 'pause') {
            if (state.screen === 'flying') {
              state.paused = !state.paused;
            }
          } else if (hit.action === 'mute') {
            audio.toggle();
            state.muted = audio.muted;
          }
          break;
        }
      }
    }
  });
}
