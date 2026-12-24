// The rude and squeaky noises. All are short grains: nothing can ring on when the child leaves.

export function createSounds(kit) {
  const { synth, sfx, note } = kit;

  // Fades in and out without a click.
  const envelope = (ctx, t, seconds, vol) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.setValueAtTime(vol, t + Math.max(0.013, seconds - 0.03));
    gain.gain.linearRampToValueAtTime(0, t + seconds);
    return gain;
  };

  // Air through loose lips: a low saw chopped by a flutter, with some breath in it.
  const raspberry = ({ hz = 110, to = hz, flutter = 26, ms = 140, vol = 0.24 } = {}) => synth(({ ctx, out, t, noise }) => {
    const end = t + ms / 1000;
    const buzz = ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(hz, t);
    buzz.frequency.exponentialRampToValueAtTime(to, end);
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = 900;
    const breath = noise();
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1200;
    const breathLevel = ctx.createGain();
    breathLevel.gain.value = 0.35;
    const lips = ctx.createGain();
    lips.gain.value = 0.55;
    const chop = ctx.createOscillator();
    chop.type = 'square';
    chop.frequency.value = flutter;
    const depth = ctx.createGain();
    depth.gain.value = 0.45;
    chop.connect(depth).connect(lips.gain);
    buzz.connect(muffle).connect(lips);
    breath.connect(band).connect(breathLevel).connect(lips);
    lips.connect(envelope(ctx, t, ms / 1000, vol)).connect(out);
    for (const source of [buzz, breath, chop]) {
      source.start(t);
      source.stop(end + 0.02);
    }
  });

  // Each shape of hole leaks at its own pitch, so three holes hiss a chord.
  const HISS = { circle: 500, square: 900, triangle: 1500 };
  const hiss = (shape, vol = 0.06) => synth(({ ctx, out, t, noise }) => {
    const air = noise();
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 3;
    band.frequency.value = HISS[shape] || 700;
    air.connect(band).connect(envelope(ctx, t, 0.5, vol)).connect(out);
    air.start(t);
    air.stop(t + 0.52);
  });

  const glide = (type, points, ms, vol, vibrato) => synth(({ ctx, out, t }) => {
    const tone = ctx.createOscillator();
    tone.type = type;
    points.forEach((hz, i) => {
      const at = t + (ms / 1000) * (i / (points.length - 1));
      if (i) tone.frequency.exponentialRampToValueAtTime(hz, at);
      else tone.frequency.setValueAtTime(hz, at);
    });
    if (vibrato) {
      const shake = ctx.createOscillator();
      const depth = ctx.createGain();
      shake.frequency.value = vibrato;
      depth.gain.value = 40;
      shake.connect(depth).connect(tone.frequency);
      shake.start(t);
      shake.stop(t + ms / 1000);
    }
    tone.connect(envelope(ctx, t, ms / 1000, vol)).connect(out);
    tone.start(t);
    tone.stop(t + ms / 1000 + 0.02);
  });

  return {
    raspberry,
    hiss,
    thup() {
      glide('sine', [180, 70], 130, 0.35);
      sfx('click', { pitch: 0.6, vol: 0.8 });
    },
    floomp() {
      sfx('thud', { pitch: 0.7, vol: 0.5 });
      sfx('rustle', { pitch: 0.8 });
    },
    eeek: (vol = 0.15) => glide('triangle', [900, 1500, 1150], 400, vol, 30),
    crackle() {
      for (let i = 0; i < 5; i++) kit.after(i * 25, () => sfx('click', { pitch: 2, vol: 0.3 }));
    },
    gasp: () => glide('triangle', [240, 420, 520], 420, 0.16, 7),
    oh: () => glide('triangle', [380, 300, 230], 520, 0.2, 5),
    lightUp: () => glide('triangle', [300, 360, 560], 380, 0.18, 6),
    hum: pitch => note(pitch, { type: 'flute', ms: 260, vol: 0.4 }),
    twang: pitch => note(pitch, { type: 'pluck', ms: 220, vol: 0.45 }),
    climb: step => note(['C5', 'D5', 'E5', 'G5', 'A5'][Math.min(step, 4)], { type: 'bell', ms: 260, vol: 0.45 }),
  };
}
