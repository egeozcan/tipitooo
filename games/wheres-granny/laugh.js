// Everybody laughs in their own way. A laugh is made of syllables, and the finger decides when the next one comes.

// f: pitch in Hz, d: seconds, vowel: where the mouth resonates ("hi" 2400, "ha" 1000, "ho" 450), gap: ms between two.
export const VOICES = {
  stag: { type: 'triangle', f: 1250, d: 0.055, vowel: 2400, vol: 0.34 },
  rabbit: { type: 'sawtooth', f: 240, d: 0.1, vowel: 1000, vol: 0.4, quirk: 'snort' },
  fox: { type: 'triangle', f: 520, d: 0.1, vowel: 1000, vol: 0.42, quirk: 'hic' },
  pangolin: { type: 'sawtooth', f: 620, d: 0.13, vowel: 1700, vol: 0.26, wheeze: true, gap: 110 },
  tortoise: { type: 'square', f: 900, d: 0.035, vowel: 1500, vol: 0.2 },
  mole: { type: 'triangle', f: 700, d: 0.14, vowel: 1200, vol: 0.4, vibrato: 14 },
  bear: { type: 'sine', f: 620, d: 0.11, vowel: 1600, vol: 0.34, rise: 1.35, steam: true },
  stick: { type: 'sawtooth', f: 95, d: 0.2, vowel: 450, vol: 0.6, gap: 180, sub: true },
  granny: { type: 'triangle', f: 150, d: 0.26, vowel: 450, vol: 0.75, gap: 180, sub: true },
  grandpa: { type: 'triangle', f: 110, d: 0.3, vowel: 380, vol: 0.7, gap: 180, sub: true },
};

const run = (n, ms, semitones, kind) => Array.from({ length: n }, (_, i) => ({ at: i * ms, up: semitones(i), kind }));
const every = (n, ms, kinds, semitones) => Array.from({ length: n }, (_, i) => ({ at: i * ms, up: semitones(i), kind: kinds[i % kinds.length] }));

// The big laugh when somebody bursts out: about 1.2 s.
const BURSTS = {
  stag: run(14, 70, i => [0, 2, 4, 5, 7, 9, 7, 9, 7, 5, 4, 2, 0, -2][i]),
  rabbit: every(9, 130, ['ha', 'ha', 'snort'], i => 7 - i * 0.6),
  fox: every(9, 125, ['ha', 'ha', 'hic'], i => 3 + (i % 3) * 2),
  pangolin: run(7, 175, i => (i % 2 ? -2 : 4)),
  tortoise: [...run(20, 45, i => 5 + Math.sin(i / 2) * 2), { at: 980, up: 0, kind: 'sigh' }],
  mole: [{ at: 0, up: 7, kind: 'long' }, ...[5, 4, 2, 0, -1, -3, -5].map((up, i) => ({ at: 470 + i * 95, up }))],
  bear: [{ at: 0, up: 0, kind: 'kettle' }, ...run(8, 130, () => 0, 'silent')],
  stick: run(5, 240, i => [0, 3, 5, 3, 0][i]),
  granny: run(4, 260, i => [0, 3, 5, 2][i]),
  grandpa: run(3, 380, i => [0, 2, -2][i]),
};

export class Laughs {
  constructor(kit) {
    this.kit = kit;
    this.count = 0;
  }

  // One syllable. g: how close to bursting, zest: how wild the finger is.
  syllable(who, { g = 0.5, zest = 0, vol = 1, up = 0, kind = 'ha' } = {}) {
    const v = VOICES[who];
    const pitch = v.f * 2 ** (g * 0.7 + zest * 0.4 + up / 12) * this.kit.rand(0.97, 1.03);
    this.count++;
    if (kind === 'ha' && v.quirk && this.count % 3 === 0 && g > 0.2) kind = v.quirk;
    const make = { ha: ha, long: ha, mmff, snort, hic, sigh, kettle, silent: () => {} }[kind];
    this.kit.synth(s => make(s, v, pitch, vol, kind === 'long' ? 3.2 : 1, this.count));
    if (v.sub && kind === 'ha') this.kit.sfx('thud', { pitch: 0.7, vol: 0.22 * vol });
  }

  // The whole laugh; beat() is called on every syllable, so the body can bob along.
  burst(who, beat, { up = 0, vol = 1.1 } = {}) {
    for (const s of BURSTS[who]) {
      this.kit.after(s.at, () => {
        this.syllable(who, { g: 0.35, up: up + s.up, vol, kind: s.kind || 'ha' });
        beat?.();
      });
    }
  }

  // Bramble's two-note squeak in front of everything she says.
  bramble() {
    this.kit.note('E6', { ms: 60, type: 'flute', vol: 0.3 });
    this.kit.note('C6', { ms: 90, type: 'flute', vol: 0.3, delay: 95 });
  }
  sniff(vol = 1) {
    for (const delay of [0, 0.15]) {
      this.kit.synth(({ ctx, out, t, noise }) => {
        const f = filter(ctx, 'bandpass', 900, 2);
        f.frequency.linearRampToValueAtTime(1600, t + delay + 0.09);
        noiseInto(noise, f, envelope(ctx, out, t + delay, 0.7 * vol, 0.03, 0.09), t + delay, 0.13);
      });
    }
  }
  // Two rocks rubbing together.
  grind(vol = 1) {
    this.kit.synth(({ ctx, out, t, noise }) =>
      noiseInto(noise, filter(ctx, 'lowpass', 300 * this.kit.rand(0.85, 1.2), 1), envelope(ctx, out, t, 0.9 * vol, 0.012, 0.09), t, 0.11));
  }
}

// --- building blocks ---
const filter = (ctx, type, freq, q = 1.5) => {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
};
const envelope = (ctx, out, t, peak, attack, length) => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + length);
  g.connect(out);
  return g;
};
const noiseInto = (noise, f, env, t, length) => {
  const n = noise();
  n.connect(f).connect(env);
  n.start(t, (t * 7.3) % 0.8);
  n.stop(t + length + 0.05);
};
function voiceInto(ctx, type, t, from, to, length, targets) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  targets.forEach(target => o.connect(target));
  o.start(t);
  o.stop(t + length + 0.06);
  return o;
}

function ha({ ctx, out, t, noise }, v, f, vol, stretch, count) {
  const d = v.d * stretch;
  const env = envelope(ctx, out, t, v.vol * vol, 0.008, d);
  const dry = ctx.createGain();
  dry.gain.value = 0.45;
  dry.connect(env);
  const mouth = filter(ctx, 'bandpass', v.vowel);
  mouth.connect(env);
  // The pangolin wheezes in on one syllable and out on the next, everybody else falls a little.
  const inward = v.wheeze && count % 2;
  const from = f * (inward ? 0.75 : v.rise ? 1 : 1.12);
  const to = f * (inward ? 1.3 : v.rise || 0.82);
  const o = voiceInto(ctx, v.type, t, from, to, d, [mouth, dry]);
  if (v.wheeze) voiceInto(ctx, v.type, t, from * 1.03, to * 1.02, d, [mouth]);
  if (v.vibrato) {
    const wobble = ctx.createOscillator();
    const depth = ctx.createGain();
    wobble.frequency.value = 7;
    depth.gain.value = v.vibrato * 2.4;
    wobble.connect(depth).connect(o.frequency);
    wobble.start(t);
    wobble.stop(t + d + 0.06);
  }
  if (v.sub) voiceInto(ctx, 'sine', t, from / 2, to / 2, d, [dry]);
  noiseInto(noise, filter(ctx, 'highpass', 2200, 0.7), envelope(ctx, out, t, v.vol * vol * (v.steam ? 0.22 : 0.1), 0.004, v.steam ? d : 0.025), t, v.steam ? d : 0.03);
}

function mmff({ ctx, out, t, noise }, v, f, vol) {
  const nose = filter(ctx, 'lowpass', 350, 0.8);
  nose.connect(envelope(ctx, out, t, v.vol * vol * 1.5, 0.01, v.d + 0.05));
  voiceInto(ctx, v.type === 'sine' ? 'triangle' : v.type, t, Math.min(f, 420) * 0.8, Math.min(f, 420), v.d + 0.05, [nose]);
  noiseInto(noise, filter(ctx, 'bandpass', 1300, 1), envelope(ctx, out, t + v.d, 0.14 * vol, 0.01, 0.06), t + v.d, 0.08);
}

function snort({ ctx, out, t, noise }, v, f, vol) {
  const throat = filter(ctx, 'bandpass', 700, 1.2);
  throat.frequency.linearRampToValueAtTime(1500, t + 0.13);
  const env = envelope(ctx, out, t, 0.5 * vol, 0.03, 0.12);
  // A rattle at 34 Hz is what makes it a pig.
  const rattle = ctx.createGain();
  rattle.gain.value = 0.5;
  const saw = ctx.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.value = 34;
  saw.connect(rattle.gain);
  saw.start(t);
  saw.stop(t + 0.2);
  rattle.connect(env);
  const n = noise();
  n.connect(throat).connect(rattle);
  n.start(t);
  n.stop(t + 0.2);
}

function hic({ ctx, out, t }, v, f, vol) {
  voiceInto(ctx, 'triangle', t, 500, 1400, 0.06, [envelope(ctx, out, t, 0.42 * vol, 0.005, 0.06)]);
}

function sigh({ ctx, out, t, noise }, v, f, vol) {
  const breath = filter(ctx, 'bandpass', 1500, 1);
  breath.frequency.exponentialRampToValueAtTime(400, t + 0.5);
  noiseInto(noise, breath, envelope(ctx, out, t, 0.3 * vol, 0.08, 0.45), t, 0.55);
}

// The bear boils over: a kettle that climbs, trills and ends in a whistle.
function kettle({ ctx, out, t, noise }, v, f, vol) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(0.3 * vol, t + 0.25);
  env.gain.setValueAtTime(0.3 * vol, t + 1.05);
  env.gain.linearRampToValueAtTime(0.0001, t + 1.3);
  env.connect(out);
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(500, t);
  o.frequency.exponentialRampToValueAtTime(2600, t + 1);
  const trill = ctx.createOscillator();
  const depth = ctx.createGain();
  trill.frequency.value = 24;
  depth.gain.value = 90;
  trill.connect(depth).connect(o.frequency);
  o.connect(env);
  for (const s of [o, trill]) { s.start(t); s.stop(t + 1.35); }
  noiseInto(noise, filter(ctx, 'highpass', 3000, 0.7), envelope(ctx, out, t + 0.3, 0.16 * vol, 0.5, 0.45), t + 0.3, 1);
}
