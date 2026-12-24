// Voices and noises this game builds itself. Goats are never spoken by Tipi: they are bent sawtooths.

const VOICES = {
  meh: { from: 200, ms: 320, formants: [[550, 4], [1750, 6]] },
  muh: { from: 95, ms: 500, formants: [[450, 4], [900, 6]] },
  mih: { from: 480, ms: 180, formants: [[900, 4], [2500, 6]] },
};
const LADDER = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

export function createSounds(kit) {
  const gainAt = (ctx, value) => {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  };

  // A muffled "m" that opens into a bleat. eager: how fast and deep the bleat wobbles, 0 to 6.
  function bleat({ from, to = from * 0.94, ms, formants, eager = 0, depth = 0.25 + 0.1 * eager, vol = 1, delay = 0 }) {
    kit.synth(({ ctx, out, t: now }) => {
      const t = now + delay / 1000;
      const end = t + ms / 1000;
      const throat = ctx.createOscillator();
      throat.type = 'sawtooth';
      throat.frequency.setValueAtTime(from, t);
      throat.frequency.linearRampToValueAtTime(to, end);
      const lips = ctx.createBiquadFilter();
      lips.type = 'lowpass';
      lips.frequency.setValueAtTime(350, t);
      lips.frequency.setValueAtTime(350, t + 0.06);
      lips.frequency.linearRampToValueAtTime(5000, t + 0.12);
      const chop = gainAt(ctx, 1 - Math.min(depth, 0.9) / 2);
      const wobble = ctx.createOscillator();
      wobble.frequency.value = 8 + eager;
      wobble.connect(gainAt(ctx, Math.min(depth, 0.9) / 2)).connect(chop.gain);
      const loud = ctx.createGain();
      loud.gain.setValueAtTime(0.0001, t);
      loud.gain.linearRampToValueAtTime(0.45 * vol, t + 0.02);
      loud.gain.setValueAtTime(0.45 * vol, t + 0.07);
      loud.gain.linearRampToValueAtTime(vol, t + 0.12);
      loud.gain.setValueAtTime(vol, Math.max(end - 0.08, t + 0.13));
      loud.gain.linearRampToValueAtTime(0.0001, end + 0.04);
      throat.connect(lips);
      for (const [f, q] of formants) {
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = f;
        band.Q.value = q;
        lips.connect(band).connect(gainAt(ctx, 0.9)).connect(chop);
      }
      lips.connect(gainAt(ctx, 0.08)).connect(chop);
      chop.connect(loud).connect(out);
      for (const o of [throat, wobble]) {
        o.start(t);
        o.stop(end + 0.06);
      }
    });
  }

  // One gliding tone through an optional band-pass.
  function blip({ type = 'triangle', from, to = from, ms, vol = 0.3, band, delay = 0, vibrato, attack = 0.005 }) {
    kit.synth(({ ctx, out, t: now }) => {
      const t = now + delay / 1000;
      const end = t + ms / 1000;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(to, end);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.02);
      if (vibrato) {
        const v = ctx.createOscillator();
        v.frequency.value = vibrato[1];
        v.connect(gainAt(ctx, vibrato[0])).connect(o.frequency);
        v.start(t);
        v.stop(end + 0.05);
      }
      let node = o;
      if (band) {
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = band;
        node = o.connect(f);
      }
      node.connect(g).connect(out);
      o.start(t);
      o.stop(end + 0.05);
    });
  }

  return {
    // eager: pieces eaten, 0 to 6.
    goat(kind, { eager = 0, vol = 0.8, long = 1, pitch = 1 } = {}) {
      const v = VOICES[kind];
      const lift = kind === 'meh' ? 1 + 0.07 * eager : 1 + 0.02 * eager;
      bleat({ from: v.from * lift * pitch, ms: (v.ms + (kind === 'meh' ? 60 * eager : 0)) * long, formants: v.formants, eager: kind === 'meh' ? eager : 2, vol });
    },
    grandMeh() {
      const { formants } = VOICES.meh;
      [[1, 0.9, 0], [1.25, 0.35, 90], [1.5, 0.35, 160]].forEach(([k, vol, delay]) =>
        bleat({ from: 330 * k, to: 440 * k, ms: 1800 - delay, formants, eager: 5, depth: 0.8, vol, delay }));
    },
    bok({ pitch = 1, vol = 0.45, times = 1 } = {}) {
      for (let i = 0; i < times; i++) blip({ from: 420 * pitch, to: 300 * pitch, ms: 60, band: 1100, vol, delay: i * 130 });
    },
    // A goat's go at sounding like a hen.
    goatBok(kind, times, { pitch = 1 } = {}) {
      const v = VOICES[kind];
      for (let i = 0; i < times; i++) bleat({ from: v.from * 1.9 * pitch, to: v.from * 1.3 * pitch, ms: 130, formants: v.formants, depth: 0.1, vol: 0.8, delay: i * 190 });
    },
    creak: pull => blip({ type: 'sawtooth', from: 70 + pull / 4, to: 80 + pull / 3.6, ms: 60, band: 900, vol: 0.35 }),
    twang(pull) {
      blip({ from: 80 + pull / 5, to: 70 + pull / 6, ms: 700, vol: 0.5, vibrato: [30, 18] });
      blip({ type: 'square', from: 1800, to: 700, ms: 15, vol: 0.18 });
    },
    hic: () => blip({ type: 'sine', from: 300, to: 900, ms: 70, vol: 0.55 }),
    buzz: (ms, delay = 0) => blip({ type: 'sawtooth', from: 140, to: 150, ms, vol: 0.12, vibrato: [18, 25], delay, attack: 0.05 }),
    gurgle(delay = 0) {
      [0.6, 0.45, 0.55, 0.4].forEach((pitch, i) => kit.after(delay + i * 95, () => kit.sfx('bubble', { pitch, vol: 0.5 })));
    },
    rung: (i, delay = 0, vol = 0.35) => kit.note(LADDER[i % LADDER.length], { type: 'marimba', vol, delay }),
    tick: () => kit.sfx('tap', { vol: 0.12 }),
  };
}
