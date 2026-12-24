// The rubbery noises the kit has no name for, and the voice of every party thing.

export function createSounds(kit) {
  // One voice through a filter, with an optional wobble in pitch or in loudness.
  const voice = ({ type = 'sine', from, to, ms, vol, delay = 0, lowpass, vibrato, tremolo, attack = 0.01 }) =>
    kit.synth(({ ctx, out, t: now }) => {
      const t = now + delay / 1000, end = t + ms / 1000;
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, end);
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.linearRampToValueAtTime(vol, t + attack);
      amp.gain.setValueAtTime(vol, Math.max(t + attack, end - 0.05));
      amp.gain.linearRampToValueAtTime(0.0001, end);
      const wobble = (rate, depth, param) => {
        const lfo = ctx.createOscillator(), gain = ctx.createGain();
        lfo.frequency.value = rate;
        gain.gain.value = depth;
        lfo.connect(gain).connect(param);
        lfo.start(t);
        lfo.stop(end);
      };
      if (vibrato) wobble(vibrato[0], vibrato[1], osc.frequency);
      let node = osc.connect(amp);
      if (tremolo) {
        const chop = ctx.createGain();
        chop.gain.value = 0.55;
        wobble(tremolo, 0.45, chop.gain);
        node = node.connect(chop);
      }
      if (lowpass) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = lowpass;
        node = node.connect(filter);
      }
      node.connect(out);
      osc.start(t);
      osc.stop(end + 0.02);
    });

  const burst = (from, to, ms, vol) => kit.synth(({ ctx, out, t, noise }) => {
    const src = noise(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
    amp.gain.setValueAtTime(vol, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    src.connect(filter).connect(amp).connect(out);
    src.start(t);
    src.stop(t + ms / 1000 + 0.02);
  });

  const ring = (pitch, vol) => {
    for (let i = 0; i < 10; i++) voice({ type: 'square', from: (i % 2 ? 1760 : 1480) * pitch, to: (i % 2 ? 1760 : 1480) * pitch, ms: 46, vol: 0.05 * vol, delay: i * 46, attack: 0.004, lowpass: 3200 });
  };
  const shortSnore = (pitch, vol) => voice({ type: 'sawtooth', from: 68 * pitch, to: 92 * pitch, ms: 450, vol: 0.16 * vol, vibrato: [22, 14], attack: 0.12, lowpass: 900 });

  const THING_NOISE = {
    cup: (p, v) => { kit.sfx('ding', { pitch: 1.2 * p, vol: v }); kit.after(130, () => kit.sfx('ding', { pitch: 1.26 * p, vol: v * 0.8 })); },
    trumpet: (p, v) => { kit.note(392 * p, { type: 'brass', ms: 130, vol: 0.6 * v }); kit.note(523 * p, { type: 'brass', ms: 260, vol: 0.6 * v, delay: 160 }); },
    cake: (p, v) => kit.sfx('splash', { pitch: 0.6 * p, vol: v }),
    hat: (p, v) => { kit.sfx('pop', { pitch: 0.7 * p, vol: v }); kit.sfx('rustle', { pitch: p, vol: v }); },
    umbrella: (p, v) => { kit.sfx('whoosh', { pitch: p, vol: v }); kit.after(180, () => kit.sfx('pop', { pitch: 1.4 * p, vol: v })); },
    pillow: (p, v) => { kit.sfx('rustle', { pitch: 0.7 * p, vol: v }); shortSnore(p, v); },
    phone: (p, v) => ring(p, v),
    boot: (p, v) => { kit.sfx('bubble', { pitch: 0.5 * p, vol: v }); kit.after(170, () => kit.sfx('bubble', { pitch: 0.42 * p, vol: v })); },
  };

  return {
    thing: (id, { muffled } = {}) => (muffled ? THING_NOISE[id](0.78, 0.5) : THING_NOISE[id](1, 1)),
    ring: () => ring(1, 1.2),
    shortSnore: () => shortSnore(1, 1.2),
    stretch: (pitch = 1) => voice({ from: 180 * pitch, to: 520 * pitch, ms: 260, vol: 0.26, vibrato: [20, 16] }),
    ptoo: (pitch = 1) => {
      burst(1800, 500, 60, 0.6);
      voice({ from: 240 * pitch, to: 90 * pitch, ms: 120, vol: 0.55, attack: 0.004 });
      kit.sfx('whoosh', { pitch: 1.1 * pitch, vol: 0.7 });
    },
    bigPtoo: () => {
      burst(1400, 200, 420, 0.9);
      voice({ from: 180, to: 45, ms: 420, vol: 0.7, attack: 0.004 });
      kit.sfx('thud', { pitch: 0.7 });
      kit.sfx('whoosh', { pitch: 0.55 });
    },
    slurp: (pitch = 1) => { voice({ type: 'triangle', from: 260 * pitch, to: 900 * pitch, ms: 330, vol: 0.2, vibrato: [30, 60 * pitch], lowpass: 2200 }); kit.sfx('whoosh', { pitch: 1.5 * pitch, vol: 0.35 }); },
    raspberry: (pitch = 1, tired = false) => voice({ type: 'sawtooth', from: 95 * pitch, to: (tired ? 45 : 70) * pitch, ms: tired ? 700 : 420, vol: 0.34, tremolo: 28, lowpass: 900 }),
    mmmm: (pitch = 1) => {
      voice({ type: 'triangle', from: 392 * pitch, to: 330 * pitch, ms: 160, vol: 0.42, lowpass: 700, attack: 0.03 });
      voice({ type: 'triangle', from: 330 * pitch, to: 294 * pitch, ms: 170, vol: 0.42, lowpass: 700, attack: 0.03, delay: 210 });
    },
    mmf: (pitch = 1) => voice({ type: 'triangle', from: 300 * pitch, to: 250 * pitch, ms: 170, vol: 0.34, lowpass: 640, attack: 0.02 }),
    hum: warmth => kit.sfx('hum', { pitch: 0.8 + 0.1 * warmth, vol: 0.8 }),
    mumble: (vol = 1) => {
      voice({ type: 'triangle', from: 150, to: 190, ms: 230, vol: 0.32 * vol, lowpass: 800, vibrato: [9, 12], attack: 0.04 });
      voice({ type: 'triangle', from: 188, to: 140, ms: 270, vol: 0.32 * vol, lowpass: 800, vibrato: [9, 12], attack: 0.03, delay: 230 });
    },
    sip: () => voice({ type: 'sawtooth', from: 220, to: 640, ms: 420, vol: 0.12, tremolo: 34, lowpass: 1500 }),
    aaah: () => voice({ type: 'triangle', from: 260, to: 170, ms: 420, vol: 0.3, lowpass: 900, attack: 0.05 }),
    hic: (pitch = 1) => voice({ from: 420 * pitch, to: 1100 * pitch, ms: 90, vol: 0.32 }),
    squeal: () => voice({ from: 500, to: 1500, ms: 460, vol: 0.2, vibrato: [24, 60] }),
    sunrise: () => ['C4', 'E4', 'G4', 'C5'].forEach(n => kit.note(n, { type: 'choir', ms: 1600, vol: 0.7 })),
  };
}
