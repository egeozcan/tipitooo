// Everything Flat Flop can be heard doing that isn't a plain kit sound.
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
const HIGH = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6'];
const LOW = ['C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4', 'G4', 'A4'];
export const FIVE = ['C5', 'D5', 'E5', 'G5', 'A5'];

const VOICE = { stripes: 'marimba', spots: 'pluck', stars: 'bell' };

export function makeSounds(kit) {
  const { sfx, note } = kit;
  // Pitch follows the finger: low at the bottom of the sheet, high at the top.
  const step = v => Math.max(0, Math.min(9, Math.floor((400 - v) / 80)));

  const glide = ({ type = 'triangle', points, dur, vol, vibrato = 0, delay = 0 }) => kit.synth(({ ctx, out, t }) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = t + delay;
    o.type = type;
    points.forEach((f, i) => (i ? o.frequency.exponentialRampToValueAtTime(f, at + (dur * i) / (points.length - 1)) : o.frequency.setValueAtTime(f, at)));
    if (vibrato) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = vibrato;
      lg.gain.value = points[0] * 0.04;
      l.connect(lg).connect(o.frequency);
      l.start(at);
      l.stop(at + dur + 0.1);
    }
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
    g.gain.setValueAtTime(vol, at + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.05);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + dur + 0.1);
  });

  const breath = ({ from, to, dur, peak, attack = 0.12, type = 'bandpass', delay = 0, q = 1.1 }) => kit.synth(({ ctx, out, t, noise }) => {
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(), at = t + delay;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + Math.min(attack, dur * 0.4));
    g.gain.setValueAtTime(peak, at + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, at + dur);
    n.connect(f).connect(g).connect(out);
    n.start(at);
    n.stop(at + dur + 0.05);
  });

  return {
    glide,
    mark(kind, v, { big = false, vol = 0.3 } = {}) {
      note((big ? LOW : SCALE)[step(v)], { type: VOICE[kind], ms: 160, vol });
      if (kind === 'spots') sfx('bubble', { pitch: 0.9 + step(v) * 0.07, vol: 0.25 });
    },
    dab(kind, v, big) {
      sfx('pop', { pitch: big ? 0.6 : 0.85, vol: 0.6 });
      this.mark(kind, v, { big, vol: 0.42 });
    },
    // An edge that sinks into the picture; each one a step higher than the last.
    tick: n => { sfx('click', { pitch: 1.2, vol: 0.7 }); note(HIGH[Math.min(9, n % 10)], { type: 'marimba', ms: 120, vol: 0.3 }); },
    plip: n => { sfx('bubble', { pitch: 1 + n * 0.05, vol: 0.5 }); note(HIGH[n % 10], { type: 'marimba', ms: 100, vol: 0.22 }); },
    eep: (vol = 0.25) => sfx('squeak', { pitch: 1.7, vol }),
    shhh: () => breath({ from: 2600, to: 1900, dur: 0.9, peak: 0.3 }),
    fff: () => breath({ from: 2600, to: 1900, dur: 0.18, peak: 0.15, attack: 0.04 }),
    peel: () => {
      for (let i = 0; i < 5; i++) breath({ type: 'highpass', from: 1800, to: 2600, dur: 0.045, peak: 0.22, attack: 0.01, delay: i * 0.055 });
      kit.after(300, () => sfx('whoosh', { vol: 0.6 }));
    },
    queak: n => { const k = [1, 1.125, 1.26, 1.5, 1.68, 2, 2.24, 2.52][Math.min(n, 7)]; glide({ points: [620 * k, 1050 * k, 760 * k], dur: 0.19, vibrato: 28, vol: 0.25 }); },
    hic: () => { glide({ points: [300, 900], dur: 0.07, vol: 0.3 }); sfx('pop'); },
    clink: n => { sfx('ding', { pitch: 1.4, vol: 0.3 }); note(FIVE[n % 5], { type: 'bell', ms: 200, vol: 0.35 }); },
    fit: () => { sfx('click', { pitch: 0.6 }); sfx('thud', { vol: 0.3 }); },
    whump: () => { glide({ type: 'sine', points: [90, 38], dur: 0.5, vol: 0.6 }); sfx('drum'); sfx('splash', { pitch: 0.5 }); },
    giggle: (n, deep) => { sfx('giggle', { pitch: (deep ? 0.6 : 1.3) * 1.06 ** n, vol: 0.8 }); sfx('boing', { vol: 0.2, pitch: deep ? 0.6 : 1 }); },
    clack: () => { sfx('click', { pitch: 0.8 }); sfx('tap', { pitch: 1.5, vol: 0.5 }); },
    steps: () => sfx('click', { pitch: 1.5, vol: 0.2 }),
    clam: () => { sfx('click'); sfx('pop', { pitch: 0.7 }); },
    chord: (lift = 0) => ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => note(n, { type: 'choir', ms: 1300, vol: 0.2 + lift, delay: i * 180 })),
  };
}
