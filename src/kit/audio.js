// Everything is synthesised, so there is nothing to download and nothing to license.

let ctx = null;
let master = null;
let noiseBuffer = null;
let muted = false;
let bus = null; // everything the open game plays, so leaving can silence it at once
const sfxBuffers = new Map();
let sfxPreloaded = false;

const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function freq(pitch) {
  if (typeof pitch === 'number') return pitch;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(pitch);
  if (!m) return 440;
  const n = SEMITONE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((n - 69) / 12);
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    return null;
  }
  // The compressor keeps ten fast taps from clipping into noise.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 8;
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(comp).connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

// Browsers only allow sound after a touch; iOS also suspends it after a phone call or app switch.
export function unlock() {
  const c = ensure();
  if (c && c.state !== 'running') c.resume().catch(() => {});
  if (c && !sfxPreloaded) preloadSfx(c);
}

export function getAudio() {
  const c = ensure();
  return c ? { ctx: c, master } : null;
}

function preloadSfx(c) {
  sfxPreloaded = true;
  const names = Object.keys(SFX);
  let i = 0;
  // Fetch in small batches after a brief yield so game module imports are never starved.
  const next = () => {
    if (i >= names.length) return;
    const name = names[i++];
    const url = new URL(`../../assets/audio/sfx/${name}.mp3`, import.meta.url).href;
    fetch(url)
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .then(buf => (buf ? c.decodeAudioData(buf) : null))
      .then(decoded => { if (decoded) sfxBuffers.set(name, decoded); })
      .catch(() => {})
      .finally(next);
  };
  setTimeout(() => { for (let k = 0; k < 3; k++) next(); }, 250);
}

// Games stand still while the page is hidden, so nothing would end a sound that goes on.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {}); else unlock();
});

export function setMuted(v) {
  muted = v;
  if (master) master.gain.setTargetAtTime(v ? 0 : 0.8, ctx.currentTime, 0.02);
}

const out = () => bus || master;

export function openBus() {
  if (!ensure()) return;
  bus = ctx.createGain();
  bus.connect(master);
}

export function closeBus() {
  steadies.forEach(stop => stop());
  const old = bus;
  bus = null;
  if (!old) return;
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  setTimeout(() => old.disconnect(), 400);
}

function noise() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  return src;
}

export function synth(fn) {
  const c = ensure();
  if (!c || c.state !== 'running' || muted) return;
  try {
    fn({ ctx: c, out: out(), t: c.currentTime + 0.005, noise });
  } catch (err) {
    console.error('sound failed', err);
  }
}

function env(t, peak, attack, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

// One gliding tone.
function tone(t, { type = 'sine', from, to = from, dur = 0.2, vol = 0.4, attack = 0.005, vibrato = 0, rate = 6 }) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(from, 1), t);
  if (to !== from) o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
  if (vibrato) {
    const l = ctx.createOscillator();
    const lg = ctx.createGain();
    l.frequency.value = rate;
    lg.gain.value = vibrato;
    l.connect(lg).connect(o.frequency);
    l.start(t);
    l.stop(t + dur + attack + 0.05);
  }
  o.connect(env(t, vol, attack, dur)).connect(out());
  o.start(t);
  o.stop(t + dur + attack + 0.05);
}

// One burst of filtered noise.
function hiss(t, { type = 'bandpass', from, to = from, q = 1, dur = 0.2, vol = 0.4, attack = 0.005 }) {
  const n = noise();
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  if (to !== from) f.frequency.exponentialRampToValueAtTime(Math.max(to, 20), t + dur);
  const e = env(t, vol, attack, dur);
  n.connect(f).connect(e).connect(out());
  n.start(t, Math.random() * 0.5);
  n.stop(t + dur + attack + 0.05);
}

const SFX = {
  pop: (t, p, v) => tone(t, { from: 320 * p, to: 900 * p, dur: 0.09, vol: 0.45 * v }),
  tap: (t, p, v) => tone(t, { type: 'triangle', from: 620 * p, to: 420 * p, dur: 0.07, vol: 0.35 * v }),
  grab: (t, p, v) => tone(t, { from: 380 * p, to: 620 * p, dur: 0.1, vol: 0.35 * v }),
  drop: (t, p, v) => tone(t, { from: 520 * p, to: 240 * p, dur: 0.14, vol: 0.4 * v }),
  boing: (t, p, v) => tone(t, { type: 'triangle', from: 170 * p, to: 330 * p, dur: 0.42, vol: 0.4 * v, vibrato: 45 * p, rate: 14 }),
  whoosh: (t, p, v) => hiss(t, { from: 350 * p, to: 1900 * p, q: 1.4, dur: 0.32, vol: 0.4 * v, attack: 0.08 }),
  ding: (t, p, v) => { tone(t, { from: 1318 * p, dur: 0.6, vol: 0.28 * v }); tone(t, { from: 2637 * p, dur: 0.3, vol: 0.1 * v }); },
  sparkle: (t, p, v) => [1568, 1976, 2349, 3136].forEach((f, i) => tone(t + i * 0.055, { from: f * p, dur: 0.24, vol: 0.13 * v })),
  splash: (t, p, v) => {
    hiss(t, { type: 'lowpass', from: 2600 * p, to: 500 * p, dur: 0.42, vol: 0.5 * v });
    [0.08, 0.16, 0.26].forEach((d, i) => tone(t + d, { from: (420 + i * 160) * p, to: (900 + i * 160) * p, dur: 0.08, vol: 0.16 * v }));
  },
  chomp: (t, p, v) => [0, 0.17].forEach(d => {
    hiss(t + d, { from: 900 * p, to: 350 * p, q: 1.2, dur: 0.08, vol: 0.6 * v });
    tone(t + d, { type: 'square', from: 170 * p, to: 90 * p, dur: 0.07, vol: 0.14 * v });
  }),
  giggle: (t, p, v) => [0, 0.11, 0.22, 0.34].forEach((d, i) =>
    tone(t + d, { type: 'triangle', from: (760 - i * 45) * p, to: (560 - i * 45) * p, dur: 0.085, vol: 0.32 * v })),
  snore: (t, p, v) => {
    tone(t, { type: 'sawtooth', from: 68 * p, to: 92 * p, dur: 0.75, vol: 0.14 * v, attack: 0.3, vibrato: 14, rate: 22 });
    tone(t + 1.1, { from: 900 * p, to: 480 * p, dur: 0.5, vol: 0.09 * v, attack: 0.1 });
  },
  sneeze: (t, p, v) => {
    tone(t, { type: 'triangle', from: 380 * p, to: 720 * p, dur: 0.3, vol: 0.22 * v, attack: 0.1 });
    hiss(t + 0.42, { from: 2600 * p, to: 700 * p, q: 0.8, dur: 0.32, vol: 0.75 * v });
    tone(t + 0.42, { type: 'triangle', from: 680 * p, to: 190 * p, dur: 0.24, vol: 0.32 * v });
  },
  squeak: (t, p, v) => tone(t, { from: 1100 * p, to: 1900 * p, dur: 0.11, vol: 0.22 * v }),
  thud: (t, p, v) => { tone(t, { from: 150 * p, to: 48 * p, dur: 0.2, vol: 0.7 * v }); hiss(t, { type: 'lowpass', from: 420 * p, dur: 0.07, vol: 0.4 * v }); },
  slide: (t, p, v) => tone(t, { from: 320 * p, to: 1250 * p, dur: 0.48, vol: 0.22 * v, attack: 0.03 }),
  click: (t, p, v) => tone(t, { type: 'square', from: 1400 * p, to: 900 * p, dur: 0.022, vol: 0.2 * v }),
  bubble: (t, p, v) => tone(t, { from: 260 * p, to: 1150 * p, dur: 0.12, vol: 0.32 * v, attack: 0.015 }),
  yay: (t, p, v) => [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.09, { type: 'triangle', from: f * p, dur: i === 3 ? 0.5 : 0.18, vol: 0.28 * v })),
  toot: (t, p, v) => [[523, 0, 0.12], [523, 0.17, 0.12], [784, 0.34, 0.5]].forEach(([f, d, l]) => horn(t + d, f * p, l, 0.32 * v)),
  munch: (t, p, v) => [0, 0.12, 0.24].forEach((d, i) => hiss(t + d, { from: (700 + i * 120) * p, q: 2, dur: 0.06, vol: 0.4 * v })),
  pluck: (t, p, v) => tone(t, { type: 'triangle', from: 440 * p, dur: 0.35, vol: 0.4 * v }),
  shaker: (t, p, v) => hiss(t, { type: 'highpass', from: 5200 * p, dur: 0.075, vol: 0.32 * v }),
  drum: (t, p, v) => { tone(t, { from: 210 * p, to: 75 * p, dur: 0.24, vol: 0.75 * v }); hiss(t, { from: 1200 * p, dur: 0.045, vol: 0.2 * v }); },
  hum: (t, p, v) => tone(t, { type: 'triangle', from: 262 * p, to: 330 * p, dur: 0.5, vol: 0.22 * v, attack: 0.08, vibrato: 5 }),
  rustle: (t, p, v) => [0, 0.07, 0.15].forEach(d => hiss(t + d, { type: 'highpass', from: (2300 + d * 6000) * p, dur: 0.06, vol: 0.2 * v })),
};

function horn(t, f, dur, vol) {
  const o = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f * 0.96, t);
  o.frequency.linearRampToValueAtTime(f, t + 0.04);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(f, t);
  lp.frequency.linearRampToValueAtTime(f * 4.5, t + 0.07);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.setValueAtTime(vol, t + Math.max(dur - 0.02, 0.04));
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
  o.connect(lp).connect(g).connect(out());
  o.start(t);
  o.stop(t + dur + 0.12);
}

export const sfxNames = Object.keys(SFX);

export function sfx(name, { pitch = 1, vol = 1 } = {}) {
  if (!SFX[name]) {
    console.error(`kit.sfx: unknown sound "${name}"`);
    return;
  }
  if (vol <= 0) return;
  const c = ensure();
  if (!c || c.state !== 'running' || muted) return;
  if (!sfxPreloaded) preloadSfx(c);
  const buf = sfxBuffers.get(name);
  if (buf) {
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.max(0.25, Math.min(4, pitch));
      const g = c.createGain();
      g.gain.value = Math.min(1.5, vol * 0.9);
      src.connect(g).connect(out());
      src.start(c.currentTime + 0.005);
      return;
    } catch { /* fall through to synth */ }
  }
  synth(({ t }) => SFX[name](t, pitch, vol));
}

const VOICES = {
  bell: (t, f, d, v) => { tone(t, { from: f, dur: d + 0.5, vol: v * 0.55 }); tone(t, { from: f * 3, dur: d * 0.6, vol: v * 0.13 }); tone(t, { from: f * 5.4, dur: 0.12, vol: v * 0.06 }); },
  marimba: (t, f, d, v) => { tone(t, { from: f, dur: d + 0.15, vol: v * 0.75 }); tone(t, { from: f * 4, dur: 0.07, vol: v * 0.2 }); },
  flute: (t, f, d, v) => { tone(t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.5, attack: 0.05, vibrato: f * 0.008 }); hiss(t, { from: f * 2, q: 6, dur: d, vol: v * 0.08, attack: 0.04 }); },
  bass: (t, f, d, v) => { tone(t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.9 }); tone(t, { from: f * 2, dur: d * 0.5, vol: v * 0.2 }); },
  pluck: (t, f, d, v) => { tone(t, { type: 'sawtooth', from: f, dur: d * 0.5, vol: v * 0.16 }); tone(t, { type: 'triangle', from: f, dur: d + 0.1, vol: v * 0.5 }); },
  organ: (t, f, d, v) => [1, 2, 3].forEach((h, i) => sustain(t, 'sine', f * h, d, (v * 0.35) / (i + 1))),
  choir: (t, f, d, v) => [0.996, 1, 1.005].forEach(det => sustain(t, 'triangle', f * det, d, v * 0.2, 0.08)),
  brass: (t, f, d, v) => horn(t, f, d, v * 0.45),
};

function sustain(t, type, f, dur, vol, attack = 0.02) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(dur, attack));
  g.gain.linearRampToValueAtTime(0.0001, t + Math.max(dur, attack) + 0.12);
  o.connect(g).connect(out());
  o.start(t);
  o.stop(t + Math.max(dur, attack) + 0.15);
}

export function note(pitch, { ms = 300, type = 'bell', vol = 0.5, delay = 0 } = {}) {
  if (vol > 0) synth(({ t }) => (VOICES[type] || VOICES.bell)(t + delay / 1000, freq(pitch), ms / 1000, vol));
}

// A sound that goes on until stopped, for things that follow a finger or grow while held.
// type: any oscillator type, or 'wind' for filtered noise.
const steadies = new Set();
export function steady({ type = 'triangle', pitch = 440, vol = 0.3 } = {}) {
  const c = ensure();
  if (!c || c.state !== 'running') return { set() {}, stop() {} };
  const windy = type === 'wind';
  const src = windy ? noise() : ctx.createOscillator();
  const g = ctx.createGain();
  const f = windy ? ctx.createBiquadFilter() : null;
  const tuned = windy ? f.frequency : src.frequency;
  if (windy) {
    f.type = 'bandpass';
    f.Q.value = 1.5;
    src.connect(f).connect(g);
  } else {
    src.type = type;
    src.connect(g);
  }
  tuned.value = freq(pitch);
  g.gain.value = 0;
  g.gain.setTargetAtTime(vol, c.currentTime, 0.03);
  g.connect(out());
  src.start();
  let done = false;
  const stop = () => {
    if (done) return;
    done = true;
    steadies.delete(stop);
    g.gain.setTargetAtTime(0, c.currentTime, 0.05);
    src.stop(c.currentTime + 0.4);
  };
  steadies.add(stop);
  return {
    stop,
    set(next) {
      if (done) return;
      if (next.pitch !== undefined) tuned.setTargetAtTime(Math.max(freq(next.pitch), 20), c.currentTime, 0.03);
      if (next.vol !== undefined) g.gain.setTargetAtTime(next.vol, c.currentTime, 0.04);
    },
  };
}
