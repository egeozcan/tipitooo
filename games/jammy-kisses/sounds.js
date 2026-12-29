// The noises this game builds itself.
const SING = ['C4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5'];
const BONK = ['C4', 'D4', 'E4', 'G4', 'A4'];

export function createSounds(kit) {
  let lastSmack = -999, bonks = 0;

  const env = (ctx, t, peak, attack, dur) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    return g;
  };
  function tone({ type = 'sine', from, to = from, ms, vol = 0.25, delay = 0, vibrato = 0, rate = 6, rateTo = rate, low = 0 }) {
    kit.synth(({ ctx, out, t: now }) => {
      const t = now + delay / 1000, end = t + ms / 1000;
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, to), end);
      if (vibrato) {
        const l = ctx.createOscillator(), lg = ctx.createGain();
        l.frequency.setValueAtTime(rate, t);
        l.frequency.linearRampToValueAtTime(rateTo, end);
        lg.gain.value = vibrato;
        l.connect(lg).connect(o.frequency);
        l.start(t);
        l.stop(end + 0.05);
      }
      const g = env(ctx, t, vol, 0.006, ms / 1000);
      if (low) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(low, t);
        f.frequency.exponentialRampToValueAtTime(low / 5, end);
        o.connect(f).connect(g).connect(out);
      } else o.connect(g).connect(out);
      o.start(t);
      o.stop(end + 0.05);
    });
  }
  function hiss({ from, to = from, ms, vol = 0.2, q = 2, delay = 0, type = 'bandpass' }) {
    kit.synth(({ ctx, out, t: now, noise }) => {
      const t = now + delay / 1000, end = t + ms / 1000;
      const n = noise(), f = ctx.createBiquadFilter();
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(from, t);
      f.frequency.exponentialRampToValueAtTime(to, end);
      n.connect(f).connect(env(ctx, t, vol, 0.004, ms / 1000)).connect(out);
      n.start(t);
      n.stop(end + 0.05);
    });
  }

  const s = {
    tone, hiss,
    mmm() {
      const m = kit.steady({ type: 'triangle', pitch: 180, vol: 0.14 });
      return { set: (held, side = 0) => m.set({ pitch: 180 + 240 * Math.min(1, held / 1800) + 60 * side }), stop: () => m.stop() };
    },
    fwip: () => tone({ from: 300, to: 900, ms: 80, vol: 0.14 }),
    smack(held = 0, { soft = false, grand = false } = {}) {
      const now = kit.now();
      if (now - lastSmack < 90) return;
      lastSmack = now;
      const k = Math.min(1, held / 1500), v = soft ? 0.5 : 1;
      hiss({ from: soft ? 600 : 2600, ms: 14, vol: 0.32 * v, q: 0.7 });
      tone({ from: (900 - 250 * k) * (soft ? 0.5 : 1), to: 220 - 60 * k, ms: 75 + 40 * k, vol: 0.34 * v });
      hiss({ from: soft ? 700 : 1400, to: 500, ms: 95 + 60 * k, vol: 0.3 * v, delay: 24, q: 1.4 });
      if (k > 0.35 || grand) kit.sfx('thud', { vol: 0.35 });
      if (grand) { tone({ from: 520, to: 1500, ms: 130, vol: 0.16, delay: 80 }); hiss({ from: 900, to: 2200, ms: 120, vol: 0.14, delay: 70 }); }
    },
    boing: (k = 1) => tone({ from: 260, to: 210, ms: 340, vol: 0.05 + 0.09 * k, vibrato: 30 + 70 * k, rate: 12, rateTo: 5 }),
    bonk() { kit.note(BONK[bonks++ % 5], { type: 'marimba', vol: 0.45 }); kit.sfx('click', { vol: 0.25 }); },
    tok() { kit.note([65.4, 73.4, 82.4, 98, 110].map(f => f * 2)[bonks++ % 5], { type: 'marimba', vol: 0.5 }); kit.sfx('click', { vol: 0.3, pitch: 0.7 }); },
    calmBonks() { bonks = 0; },
    cabbage() { tone({ from: 500, to: 380, ms: 60, vol: 0.07 }); tone({ from: 470, to: 360, ms: 70, vol: 0.06, delay: 70 }); },
    lick: () => tone({ from: 500, to: 900, ms: 60, vol: 0.12 }),
    zip(caught) {
      hiss({ from: 400, to: caught ? 800 : 1600, ms: caught ? 90 : 250, vol: 0.24, q: 3 });
      if (caught) kit.after(90, () => kit.sfx('thud', { vol: 0.35 })); else kit.after(240, () => kit.sfx('click', { vol: 0.35 }));
    },
    chord: () => ['C4', 'E4', 'G4', 'C5'].forEach(n => kit.note(n, { type: 'choir', ms: 900, vol: 0.2 })),
    sing: (n, { vol = 0.3, ms = 350 } = {}) => kit.note(SING[Math.max(0, Math.min(7, n - 1))], { type: 'choir', ms, vol }),
    snort: () => [0, 70, 150].forEach(d => hiss({ from: 900, ms: 55, vol: 0.16, delay: d })),
    clink: () => { tone({ from: 2100, ms: 120, vol: 0.12 }); tone({ from: 3300, ms: 120, vol: 0.07 }); },
    pop: k => tone({ from: 500 * 1.12 ** k, to: 1100 * 1.12 ** k, ms: 50, vol: 0.25 }),
    twang() { tone({ type: 'sawtooth', from: 180, to: 150, ms: 200, vol: 0.2, low: 2400 }); hiss({ from: 1600, to: 700, ms: 50, vol: 0.25, delay: 90 }); },
    flup: () => hiss({ from: 700, ms: 40, vol: 0.09 }),
    schlup: () => tone({ from: 140, to: 760, ms: 260, vol: 0.2 }),
    suck: ms => hiss({ from: 300, to: 1200, ms, vol: 0.16, q: 4 }),
    brrr() { for (let i = 0; i < 11; i++) tone({ type: 'sawtooth', from: 90, ms: 24, vol: 0.13, delay: i * 42, low: 900 }); },
    moo: () => tone({ type: 'triangle', from: 620, to: 560, ms: 420, vol: 0.26, vibrato: 10, rate: 7 }),
    sigh: () => hiss({ from: 900, to: 300, ms: 520, vol: 0.13, q: 1 }),
    blup: () => tone({ from: 220, to: 420, ms: 90, vol: 0.18 }),
    snore: (i, vol = 0.06) => kit.note(['C3', 'E3', 'G3', 'C4'][i % 4], { type: 'choir', ms: 900, vol: vol * 2 }),
    hmm: (i = 0) => kit.note(['E4', 'G4', 'C4', 'A4'][i % 4], { type: 'choir', ms: 260, vol: 0.14 }),
    slurp: () => { hiss({ from: 300, to: 2400, ms: 700, vol: 0.3, q: 2.5 }); tone({ from: 160, to: 900, ms: 700, vol: 0.12 }); },
    smear: () => kit.steady({ type: 'wind', pitch: 500, vol: 0.001 }),
    // The sleepers' own voices.
    voice(who, vol = 1) {
      const v = {
        lamb: () => tone({ type: 'sawtooth', from: 330, to: 290, ms: 320, vol: 0.09, vibrato: 26, rate: 11, low: 1900 }),
        kitten: () => tone({ type: 'sawtooth', from: 58, ms: 420, vol: 0.13, vibrato: 16, rate: 24, low: 500 }),
        bunny: () => { kit.sfx('squeak', { vol: 0.25, pitch: 1.2 }); },
        calf: () => tone({ type: 'sawtooth', from: 170, to: 140, ms: 340, vol: 0.12, low: 700 }),
        foal: () => tone({ type: 'sawtooth', from: 620, to: 300, ms: 360, vol: 0.09, vibrato: 60, rate: 14, low: 2000 }),
        puppy: () => { tone({ type: 'triangle', from: 420, to: 300, ms: 90, vol: 0.26 }); tone({ type: 'triangle', from: 440, to: 310, ms: 90, vol: 0.24, delay: 130 }); },
        goose: () => tone({ type: 'sawtooth', from: 300, to: 260, ms: 180, vol: 0.16, low: 1500 }),
        goat: () => tone({ type: 'sawtooth', from: 240, to: 215, ms: 380, vol: 0.1, vibrato: 22, rate: 9, low: 1800 }),
        piglet: () => tone({ type: 'sawtooth', from: 700, to: 1100, ms: 150, vol: 0.09, low: 3600 }),
        duckling: () => tone({ from: 1500, to: 2100, ms: 80, vol: 0.16 }),
        mouse: () => kit.sfx('squeak', { vol: 0.3, pitch: 1.6 }),
        owl: () => { tone({ from: 390, to: 350, ms: 130, vol: 0.22 }); tone({ from: 390, to: 330, ms: 280, vol: 0.22, delay: 190 }); },
        rooster: () => { tone({ type: 'sawtooth', from: 440, to: 660, ms: 110, vol: 0.11 * vol, low: 2600 }); tone({ type: 'sawtooth', from: 700, to: 640, ms: 150, vol: 0.11 * vol, delay: 120, low: 2600 }); },
        ak: () => tone({ type: 'sawtooth', from: 520, to: 640, ms: 90, vol: 0.12, low: 2600 }),
      };
      v[who]?.();
    },
  };
  return s;
}
