// Every noise that is not in the kit: four little tunes, one per snack, and the penguin himself.

const MOTIFS = {
  carrot: { notes: ['C4', 'E4', 'G4', 'C5'], gap: 80, type: 'flute', ms: 160, vol: 0.6 },
  blueberry: { notes: ['C7', 'G6', 'E6', 'C6'], gap: 60, type: 'bell', ms: 90, vol: 0.32 },
  jelly: { notes: ['C3', 'C4', 'C3', 'C4'], gap: 100, type: 'bass', ms: 120, vol: 0.75 },
  cream: { notes: ['G4', 'E4', 'C4', 'E4'], gap: 180, type: 'choir', ms: 260, vol: 0.7 },
};

export function createSounds(kit) {
  const { sfx, note, synth, after } = kit;

  // One gliding voice. f is a list of [ms, Hz].
  const voice = (f, { type = 'triangle', vol = 0.3, cutoff = 4000, wobble = 0, rate = 24 } = {}) => synth(({ ctx, out, t }) => {
    const osc = ctx.createOscillator(), low = ctx.createBiquadFilter(), gain = ctx.createGain();
    const end = f[f.length - 1][0] / 1000;
    osc.type = type;
    osc.frequency.setValueAtTime(f[0][1], t);
    f.slice(1).forEach(([ms, hz]) => osc.frequency.exponentialRampToValueAtTime(hz, t + ms / 1000));
    low.type = 'lowpass';
    low.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.018);
    gain.gain.setValueAtTime(vol, t + end * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + end + 0.05);
    if (wobble) {
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = rate;
      depth.gain.value = wobble;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + end + 0.1);
    }
    osc.connect(low).connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + end + 0.1);
  });

  const sounds = {
    // Notes go one by one, so a tune can be cut off. Returns a function that does that.
    motif(snack, vol = 1) {
      const { notes, gap, type, ms, vol: base } = MOTIFS[snack];
      const stops = notes.map((n, i) => after(i * gap, () => note(n, { type, ms, vol: base * vol })));
      return () => stops.forEach(stop => stop());
    },
    honk(pitch = 1, vol = 0.3) {
      voice([[0, 420 * pitch], [70, 560 * pitch], [160, 480 * pitch]], { vol, cutoff: 1400 * Math.max(1, pitch) });
    },
    // Two tiny breaths in.
    sniff() {
      [0, 150].forEach(ms => after(ms, () => synth(({ ctx, out, t, noise }) => {
        const src = noise(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
        band.type = 'bandpass';
        band.Q.value = 2;
        band.frequency.setValueAtTime(1500, t);
        band.frequency.exponentialRampToValueAtTime(3200, t + 0.09);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.06);
        gain.gain.linearRampToValueAtTime(0.0001, t + 0.1);
        src.connect(band).connect(gain).connect(out);
        src.start(t);
        src.stop(t + 0.12);
      })));
    },
    slurp(ms = 500) {
      synth(({ ctx, out, t, noise }) => {
        const src = noise(), band = ctx.createBiquadFilter(), chop = ctx.createGain(), gain = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
        const end = t + ms / 1000;
        band.type = 'bandpass';
        band.Q.value = 3;
        band.frequency.setValueAtTime(400, t);
        band.frequency.exponentialRampToValueAtTime(1600, end);
        lfo.type = 'square';
        lfo.frequency.value = 28;
        depth.gain.value = 0.45;
        chop.gain.value = 0.55;
        lfo.connect(depth).connect(chop.gain);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.35, t + 0.06);
        gain.gain.linearRampToValueAtTime(0.0001, end);
        src.connect(band).connect(chop).connect(gain).connect(out);
        for (const node of [src, lfo]) {
          node.start(t);
          node.stop(end + 0.05);
        }
      });
    },
    twang: () => voice([[0, 220], [450, 90]], { type: 'sawtooth', vol: 0.22, cutoff: 1500, wobble: 30, rate: 30 }),
    schlup() {
      voice([[0, 160], [90, 700]], { type: 'sine', vol: 0.35 });
      after(95, () => sfx('click', { vol: 0.8 }));
    },
    buzz: () => voice([[0, 190], [350, 200]], { type: 'sawtooth', vol: 0.14, cutoff: 900, wobble: 24, rate: 24 }),
    ooh: (step = 0) => ['C4', 'E4', 'G4'].forEach((_, i) => i < 2 && note(['C4', 'E4', 'G4', 'A4', 'C5', 'E5'][Math.min(5, step + i)], { type: 'choir', ms: 380, vol: 0.55 })),
    sing: () => ['C3', 'E3', 'D3'].forEach((n, i) => after(i * 190, () => note(n, { type: 'bass', ms: 220, vol: 0.5 }))),
    step: left => note(left ? 'C3' : 'G3', { type: 'pluck', ms: 70, vol: 0.2 }),
    knock() {
      sfx('drum', { pitch: 2, vol: 0.5 });
      after(130, () => sfx('drum', { pitch: 2, vol: 0.5 }));
    },
    pigeon: () => sfx('hum', { pitch: 1.7, vol: 0.7 }),
    // What each thing in the post sounds like.
    parcel(name, vol = 0.7) {
      const play = {
        trumpet: () => sfx('toot', { vol }), drum: () => sfx('drum', { vol }), cheese: () => sfx('munch', { vol }),
        wool: () => sfx('boing', { pitch: 1.2, vol }), pan: () => note('E4', { type: 'marimba', ms: 200, vol }), umbrella: () => sfx('whoosh', { vol }),
        duck: () => sfx('squeak', { pitch: 0.8, vol }),
        clock: () => { sfx('ding', { vol }); after(120, () => sfx('ding', { vol })); },
      };
      play[name]();
    },
  };
  return sounds;
}
