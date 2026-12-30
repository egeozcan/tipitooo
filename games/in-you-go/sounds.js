// Wood, corks and hums. Everything is built here because every sound also exists giant-sized: `p` is the pitch.
const HZ = { C4: 261.6, G4: 392, C5: 523.3, E5: 659.3, G5: 784 };
export const NOTE = { G: 'C4', T: 'G4', S: 'C5', B: 'E5', P: 'G5' };
const TIMBRE = { G: 'organ', T: 'brass', B: 'marimba', P: 'bell', S: 'pluck' };
const LOUD = { G: 0.2, T: 0.17, B: 0.26, P: 0.3, S: 0.24 };
export const PITCH = { G: 0.7, T: 0.85, B: 1, P: 1.3, S: 1.25 };

export function makeSounds(kit) {
  const later = (ms, fn) => (ms > 0 ? kit.after(ms, fn) : fn());
  // One tone through an envelope: path is [[seconds, Hz], ...].
  function tone({ ctx, out, t }, { type = 'sine', path, dur, vol, attack = 0.004, low = 0 }) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    path.forEach(([at, hz], i) => o.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](hz, t + at));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let last = o;
    if (low) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low; last = o.connect(f); }
    last.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function hit({ ctx, out, t, noise }, { hz, q = 4, dur, vol, at = 0 }) {
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    g.gain.setValueAtTime(vol, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
    n.connect(f).connect(g).connect(out);
    n.start(t + at, 0.1);
    n.stop(t + at + dur + 0.02);
  }

  const s = {
    pop: (p = 1, vol = 1, delay = 0) => later(delay, () => kit.synth(a => {
      tone(a, { path: [[0, 220 * p], [0.06, 700 * p]], dur: 0.11, vol: 0.35 * vol });
      hit(a, { hz: 1700, q: 1, dur: 0.018, vol: 0.5 * vol });
    })),
    plop: (p = 1) => kit.synth(a => { tone(a, { path: [[0, 420 * p], [0.09, 150 * p]], dur: 0.13, vol: 0.34 }); hit(a, { hz: 800, q: 2, dur: 0.03, vol: 0.3 }); }),
    clack: (p = 1, vol = 1, delay = 0) => later(delay, () => kit.synth(a => {
      hit(a, { hz: 900 * p, q: 5, dur: 0.06, vol: 1.5 * vol });
      hit(a, { hz: 500 * p, q: 5, dur: 0.1, vol: 1.7 * vol, at: 0.025 });
      hit(a, { hz: 1900, q: 2, dur: 0.02, vol: 0.4 * vol });
      tone(a, { type: 'triangle', path: [[0, 310 * p], [0.08, 240 * p]], dur: 0.1, vol: 0.2 * vol });
    })),
    squeak: (p = 1, vol = 1, delay = 0) => later(delay, () => kit.synth(a => tone(a, { type: 'triangle', path: [[0, 700 * p], [0.13, 1100 * p], [0.26, 800 * p]], dur: 0.28, vol: 0.14 * vol, attack: 0.03 }))),
    // Knuckles on wood. The sky's own answer is the same knock from far away and very big.
    tok: (p = 1, vol = 1, delay = 0) => later(delay, () => kit.synth(a => {
      hit(a, { hz: 620 * p, q: 6, dur: 0.07, vol: 1.6 * vol });
      hit(a, { hz: 1500, q: 2, dur: 0.012, vol: 0.4 * vol });
    })),
    skyTok: (vol = 1) => kit.synth(a => {
      hit(a, { hz: 430, q: 5, dur: 0.16, vol: 2.6 * vol });
      hit(a, { hz: 820, q: 3, dur: 0.05, vol: 0.9 * vol });
      tone(a, { type: 'triangle', path: [[0, 215], [0.12, 170]], dur: 0.24, vol: 0.3 * vol });
    }),
    fweee: (ms = 400, p = 1, vol = 1) => kit.synth(a => tone(a, { path: [[0, 500 * p], [ms / 1000, 1400 * p]], dur: ms / 1000 + 0.06, vol: 0.16 * vol, attack: 0.05 })),
    hic: () => kit.synth(a => tone(a, { type: 'triangle', path: [[0, 330], [0.09, 760]], dur: 0.11, vol: 0.34 })),
    bonk: () => kit.synth(a => { hit(a, { hz: 380, q: 5, dur: 0.14, vol: 2 }); tone(a, { type: 'triangle', path: [[0, 520], [0.16, 260]], dur: 0.2, vol: 0.26 }); }),
    crunch: () => kit.sfx('rustle', { pitch: 0.55, vol: 0.7 }),
    flump: () => { kit.sfx('thud', { vol: 0.6 }); kit.sfx('rustle', { pitch: 0.5, vol: 0.6 }); },

    // Everybody has one note. Together they are C G C E G, so any nesting sounds right.
    sing(who, { ms = 400, vol = 1, muffled = false, octave = 1, delay = 0 } = {}) {
      later(delay, () => kit.synth(a => {
        const f = HZ[NOTE[who]] * octave, v = LOUD[who] * vol, d = ms / 1000, low = muffled ? Math.max(900, f * 1.6) : 0;
        const add = (type, mul, level, dur = d, attack = 0.012) => tone(a, { type, path: [[0, f * mul]], dur: dur + 0.12, vol: Math.max(0.0002, v * level), attack, low });
        const sound = {
          organ: () => { add('sine', 1, 0.9, d, 0.03); add('sine', 2, 0.6, d, 0.03); add('sine', 3, 0.3, d, 0.03); },
          brass: () => { add('sawtooth', 1, 0.55, d, 0.03); add('triangle', 1, 0.8, d, 0.03); },
          marimba: () => { add('sine', 1, 1); add('sine', 4, 0.25, 0.05); },
          bell: () => { add('sine', 1, 0.9, d + 0.2); add('sine', 3, 0.2, d * 0.6); },
          pluck: () => { add('triangle', 1, 1, d * 0.8); add('sawtooth', 1, 0.2, d * 0.4); },
        };
        sound[TIMBRE[who]]();
      }));
    },
    // "Cuckoo": his own note and a third below it.
    cuckoo(who, { vol = 1, octave = 1, delay = 0 } = {}) {
      s.sing(who, { ms: 130, vol, octave: octave * 1.19, delay });
      s.sing(who, { ms: 260, vol, octave, delay: delay + 170 });
    },
    // Pip's own cuckoo, an octave down, with a choir under it.
    greatCuckoo(vol = 1) {
      s.cuckoo('P', { vol: 1.1 * vol, octave: 0.5 });
      ['C4', 'G4', 'C5'].forEach(n => { kit.note(n, { type: 'choir', ms: 240, vol: 0.4 * vol }); });
      ['C4', 'E4', 'G4'].forEach(n => { kit.note(n, { type: 'choir', ms: 480, vol: 0.45 * vol, delay: 340 }); });
    },
    chord(whos, { muffled = true, vol = 1, delay = 0, octave = 1 } = {}) {
      whos.forEach((w, i) => s.sing(w, { ms: 170, vol: 0.8 * vol, muffled, octave, delay: delay + i * 85 }));
      if (whos.length > 1) whos.forEach(w => s.sing(w, { ms: 620, vol: 0.7 * vol, muffled, octave, delay: delay + whos.length * 85 + 60 }));
    },
  };
  return s;
}
