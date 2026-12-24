// Five words, a bass, a shaker and a night's worth of small noises.

const NOTE = { drum: 'C3', duck: 'C5', mattress: 'E4', washtub: 'A3', cushion: 'G3' };
const VOICE = { hugo: 1, giraffe: 0.8, crocodile: 0.9, sheep: 1.15, penguin: 1.3, mouse: 1.9 };
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

export function makeSounds(kit, talk) {
  const low = () => (talk.busy ? 0.6 : 1);

  // A door-stop spring: boi-yoi-yoing.
  const boing = (pitch, vol) => kit.synth(({ ctx, out, t }) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.3 * vol, t + 0.012);
    gain.gain.setValueAtTime(0.3 * vol, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
    gain.connect(out);
    const wobble = ctx.createOscillator(), depth = ctx.createGain();
    wobble.frequency.setValueAtTime(26, t);
    wobble.frequency.exponentialRampToValueAtTime(10, t + 0.5);
    for (const [type, octave, level] of [['triangle', 1, 1], ['square', 2, 0.1]]) {
      const osc = ctx.createOscillator(), mix = ctx.createGain();
      osc.type = type;
      mix.gain.value = level;
      [[329.6, 0], [392, 0.11], [659.3, 0.22]].forEach(([f, at]) => osc.frequency.setValueAtTime(f * octave * pitch, t + at));
      osc.connect(mix).connect(gain);
      depth.connect(osc.frequency);
      osc.start(t);
      osc.stop(t + 0.6);
    }
    depth.gain.value = 75 * pitch;
    wobble.connect(depth);
    wobble.start(t);
    wobble.stop(t + 0.6);
  });

  const parp = (pitch, vol, long = 0.34) => kit.synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator(), flap = ctx.createOscillator(), chop = ctx.createGain(), soft = ctx.createBiquadFilter(), gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(105 * pitch, t);
    osc.frequency.linearRampToValueAtTime(72 * pitch, t + long);
    flap.type = 'square';
    flap.frequency.setValueAtTime(27, t);
    flap.frequency.linearRampToValueAtTime(19, t + long);
    chop.gain.value = 0.55;
    const flapDepth = ctx.createGain();
    flapDepth.gain.value = 0.42;
    flap.connect(flapDepth).connect(chop.gain);
    soft.type = 'lowpass';
    soft.frequency.value = 650 * Math.max(1, pitch);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.42 * vol, t + 0.015);
    gain.gain.setValueAtTime(0.42 * vol, t + long * 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + long + 0.05);
    osc.connect(chop).connect(soft).connect(gain).connect(out);
    for (const o of [osc, flap]) { o.start(t); o.stop(t + long + 0.08); }
  });

  const TRICK = {
    drum(p, v) { kit.sfx('drum', { pitch: 0.7 * p, vol: v }); kit.note(65.4 * p, { type: 'bass', vol: 0.5 * v, ms: 260 }); },
    duck(p, v) { kit.sfx('squeak', { pitch: p, vol: 1.2 * v }); kit.after(90, () => kit.sfx('squeak', { pitch: 0.8 * p, vol: v })); },
    mattress(p, v) { boing(p, v); },
    washtub(p, v) { kit.sfx('splash', { pitch: 0.8 * p, vol: v }); [120, 220].forEach((ms, i) => kit.after(ms, () => kit.sfx('bubble', { pitch: (0.9 + 0.3 * i) * p, vol: v * 0.7 }))); },
    cushion(p, v) { parp(p, v); },
  };

  const slide = (from, to, ms, vol) => kit.synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), s = ms / 1000;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + s);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.04);
    gain.gain.setValueAtTime(vol, t + s * 0.8);
    gain.gain.linearRampToValueAtTime(0.0001, t + s);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + s + 0.02);
  });

  const s = {
    // The word of a thing. Only the lead gets the tuned note, so a crowd stays in key.
    trick(kind, { vol = 1, who = 'hugo', tuned = who === 'hugo' } = {}) {
      TRICK[kind]?.(VOICE[who], vol * (who === 'hugo' ? 1 : who === 'mouse' ? 0.25 : 0.45));
      if (tuned && NOTE[kind]) kit.note(NOTE[kind], { type: 'marimba', vol: 0.35 * vol });
      if (kind === 'mat') kit.sfx('tap', { pitch: 0.6, vol: 0.5 * vol });
    },
    note: (kind, opts) => kit.note(NOTE[kind], opts),
    longParp: () => parp(1.05, 1.1, 0.95),
    footstep: () => kit.sfx('tap', { pitch: 0.7, vol: 0.15 }),
    bass: i => kit.note(i % 2 ? 'G2' : 'C3', { type: 'bass', vol: 0.3 * low(), ms: 220 }),
    shaker: () => kit.sfx('shaker', { vol: 0.3 * low() }),
    waiting: () => kit.note('G2', { type: 'bass', vol: 0.14 * low(), ms: 420 }),
    resolve: () => kit.note('C3', { type: 'bass', vol: 0.34, ms: 320 }),
    chord: i => ['C4', 'E4', 'G4', i % 2 ? 'B4' : 'C5'].forEach(n => kit.note(n, { type: 'choir', vol: 0.2, ms: 420 })),
    ladder: i => kit.note(SCALE[i % SCALE.length], { type: 'bell', vol: 0.35 }),
    whistle: () => slide(1100, 300, 380, 0.15),
    longWhistle: () => slide(1500, 400, 600, 0.13),
    creak: () => kit.synth(({ ctx, out, t }) => {
      const osc = ctx.createOscillator(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
      osc.type = 'sawtooth';
      for (let i = 0; i < 13; i++) osc.frequency.setValueAtTime(170 + i * 10 + kit.rand(-20, 20), t + i * 0.04);
      band.type = 'bandpass';
      band.frequency.value = 900;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.08);
      gain.gain.linearRampToValueAtTime(0.0001, t + 0.52);
      osc.connect(band).connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.55);
    }),
    mrow: () => kit.synth(({ ctx, out, t }) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle';
      [[520, 0], [760, 0.18], [690, 0.42]].forEach(([f, at]) => osc.frequency[at ? 'linearRampToValueAtTime' : 'setValueAtTime'](f, t + at));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.06);
      gain.gain.linearRampToValueAtTime(0.0001, t + 0.46);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.5);
    }),
    mumble: (up = 1) => kit.sfx('hum', { pitch: 0.55 * up, vol: 0.9 }),
    smack: () => [0, 170].forEach(ms => kit.after(ms, () => kit.sfx('bubble', { pitch: 0.6, vol: 0.3 }))),
    mip: () => kit.sfx('pop', { pitch: 1.7, vol: 0.25 }),
    brrr: () => [0, 1, 2, 3, 4].forEach(i => kit.after(i * 70, () => kit.sfx('hum', { pitch: 0.8 + (i % 2) * 0.12, vol: 0.16 }))),
    toe: () => kit.sfx('splash', { pitch: 1.7, vol: 0.22 }),
    snore: (who = 'hugo', vol = 1) => kit.sfx('snore', who === 'mouse' ? { pitch: 0.5, vol: 1.6 } : { pitch: 0.8 * VOICE[who], vol }),
    cricket: () => [0, 110].forEach(ms => kit.after(ms, () => kit.sfx('click', { pitch: 2.6, vol: 0.15 }))),
    pluck: () => kit.sfx('pluck', { pitch: kit.pick([0.594, 0.667, 0.75, 0.892, 1, 1.189]), vol: 0.5 }),
    night: () => kit.sfx('pluck', { pitch: kit.pick([0.375, 0.446, 0.5, 0.594]), vol: 0.35 * low() }),
    ping: () => { kit.sfx('ding', { pitch: 1.5 }); kit.note('C6', { vol: 0.5 }); },
    blink: () => kit.sfx('tap', { pitch: 1.6, vol: 0.3 }),
  };
  return s;
}
