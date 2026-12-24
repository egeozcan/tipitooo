// Sounds the kit doesn't have, built from its WebAudio escape hatch.

const PITCH = { snail: 0.7, boar: 0.75, beaver: 0.85, heron: 1, duck: 1.15, frog: 1.25, squirrel: 1.5, bear: 0.5 };
export const pitchOf = kind => PITCH[kind] ?? 1;

function swell(ctx, t, peak, attack, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

function glide(ctx, t, { type, from, to, dur }) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.start(t);
  o.stop(t + dur + 0.3);
  return o;
}

function filter(ctx, type, frequency, q = 1) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = frequency;
  f.Q.value = q;
  return f;
}

export function createSounds(kit) {
  const { synth } = kit;
  const later = (ms, fn) => (ms ? kit.after(ms, fn) : fn());
  const hum = (delay, frequency) => later(delay, () => synth(({ ctx, out, t }) =>
    glide(ctx, t, { type: 'triangle', from: frequency, to: frequency * 0.97, dur: 0.18 }).connect(swell(ctx, t, 0.22, 0.04, 0.18)).connect(out)));

  return {
    shlup: (pitch = 1) => synth(({ ctx, out, t, noise }) => {
      const lp = filter(ctx, 'lowpass', 400, 4);
      lp.frequency.exponentialRampToValueAtTime(2500, t + 0.09);
      glide(ctx, t, { type: 'sine', from: 180 * pitch, to: 520 * pitch, dur: 0.09 }).connect(lp).connect(swell(ctx, t, 0.5, 0.01, 0.13)).connect(out);
      const n = noise();
      n.connect(swell(ctx, t, 0.12, 0.004, 0.02)).connect(out);
      n.start(t);
      n.stop(t + 0.05);
    }),
    quack: (vol = 1) => synth(({ ctx, out, t }) =>
      glide(ctx, t, { type: 'sawtooth', from: 300, to: 220, dur: 0.11 }).connect(filter(ctx, 'bandpass', 900, 2.5)).connect(swell(ctx, t, 0.6 * vol, 0.01, 0.12)).connect(out)),
    ribbit: (vol = 1) => synth(({ ctx, out, t }) => {
      const chop = ctx.createGain();
      const lfo = ctx.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = 32;
      lfo.connect(chop.gain);
      lfo.start(t);
      lfo.stop(t + 0.3);
      glide(ctx, t, { type: 'square', from: 140, to: 210, dur: 0.18 }).connect(filter(ctx, 'lowpass', 1100)).connect(chop).connect(swell(ctx, t, 0.16 * vol, 0.02, 0.2)).connect(out);
    }),
    woof: () => synth(({ ctx, out, t }) =>
      glide(ctx, t, { type: 'sawtooth', from: 220, to: 110, dur: 0.12 }).connect(filter(ctx, 'lowpass', 900)).connect(swell(ctx, t, 0.45, 0.01, 0.14)).connect(out)),
    sorry: () => { hum(0, 165); hum(240, 124); },
    // One "ah"; each step up is a tone higher.
    aah: step => synth(({ ctx, out, t, noise }) => {
      const base = 196 * 2 ** ((step * 2) / 12);
      glide(ctx, t, { type: 'triangle', from: base * 0.94, to: base * 1.12, dur: 0.34 }).connect(swell(ctx, t, 0.3, 0.09, 0.32)).connect(out);
      const n = noise();
      n.connect(filter(ctx, 'bandpass', base * 5, 1.2)).connect(swell(ctx, t, 0.09, 0.12, 0.26)).connect(out);
      n.start(t);
      n.stop(t + 0.45);
    }),
    choo: (size = 1) => synth(({ ctx, out, t, noise }) => {
      const n = noise();
      const bp = filter(ctx, 'bandpass', 1600, 0.7);
      bp.frequency.exponentialRampToValueAtTime(420, t + 0.35);
      n.connect(bp).connect(swell(ctx, t, 1.1 * size, 0.008, 0.42)).connect(out);
      n.start(t);
      n.stop(t + 0.6);
      glide(ctx, t, { type: 'triangle', from: 400, to: 110, dur: 0.3 }).connect(swell(ctx, t, 0.6 * size, 0.008, 0.32)).connect(out);
    }),
    wind: () => synth(({ ctx, out, t, noise }) => {
      const n = noise();
      const bp = filter(ctx, 'bandpass', 400, 1.2);
      bp.frequency.exponentialRampToValueAtTime(1400, t + 0.7);
      bp.frequency.exponentialRampToValueAtTime(300, t + 1.8);
      n.connect(bp).connect(swell(ctx, t, 0.7, 0.3, 1.5)).connect(out);
      n.start(t);
      n.stop(t + 1.9);
    }),
  };
}
