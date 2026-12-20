export function createAudio() {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;

  function init() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        ctx = new AudioContext();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function playTone(freq, type, duration, gainVal = 0.1, drop = false) {
    init();
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (drop) {
        osc.frequency.exponentialRampToValueAtTime(freq * 0.1, now + duration);
      }

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Audio context policy or error ignore
    }
  }

  function playNoise(duration, gainVal = 0.1, filterFreq = 1000) {
    init();
    if (!ctx || muted) return;
    try {
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
    } catch (e) {
      // Ignore
    }
  }

  function startEngine() {
    init();
    if (!ctx || engineOsc) return;
    try {
      const now = ctx.currentTime;
      engineOsc = ctx.createOscillator();
      engineGain = ctx.createGain();

      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(80, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);

      engineGain.gain.setValueAtTime(muted ? 0 : 0.03, now);

      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);

      engineOsc.start(now);
    } catch (e) {
      engineOsc = null;
    }
  }

  function updateEngine(throttle, speed) {
    if (!engineOsc || !ctx) {
      if (!muted) startEngine();
      return;
    }
    try {
      const now = ctx.currentTime;
      const targetFreq = 60 + throttle * 50 + speed * 0.1;
      engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.1);
      if (engineGain) {
        engineGain.gain.setTargetAtTime(muted ? 0 : 0.02 + throttle * 0.03, now, 0.1);
      }
    } catch (e) {
      // Ignore
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      if (muted && engineGain && ctx) {
        try {
          engineGain.gain.setValueAtTime(0, ctx.currentTime);
        } catch (e) {}
      }
      return muted;
    },
    play(name, opts = {}) {
      if (muted) return;
      if (!engineOsc && name !== 'engine') {
        startEngine();
      }

      switch (name) {
        case 'ring':
          playTone(587.33, 'sine', 0.15, 0.15);
          setTimeout(() => playTone(880, 'sine', 0.3, 0.2), 100);
          break;
        case 'near':
          playTone(300, 'triangle', 0.1, 0.1);
          break;
        case 'stall':
          playTone(150, 'sawtooth', 0.2, 0.15);
          break;
        case 'boost':
          playNoise(0.5, 0.2, 2000);
          playTone(220, 'sine', 0.4, 0.2, true);
          break;
        case 'land':
          playTone(440, 'sine', 0.2, 0.1);
          setTimeout(() => playTone(554.37, 'sine', 0.2, 0.1), 150);
          setTimeout(() => playTone(659.25, 'sine', 0.4, 0.2), 300);
          break;
        case 'crash':
          playNoise(0.8, 0.3, 600);
          playTone(100, 'sawtooth', 0.8, 0.3, true);
          break;
        case 'click':
          playTone(800, 'sine', 0.05, 0.05);
          break;
        case 'engine':
          updateEngine(opts.throttle || 0, opts.speed || 0);
          break;
        default:
          break;
      }
    }
  };
}
