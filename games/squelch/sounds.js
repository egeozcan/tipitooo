// Everything wet. The kit has no squelch, so the Mud brings its own.
import { clamp } from './layout.js';

const FLOWER = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
const VOICE = {                        // how a guest laughs when touched: from, to, ms
  stork: [620, 780, 90], hare: [900, 1250, 70], ped: [520, 900, 80], bear: [190, 140, 220],
};

export function createSounds(kit) {
  const loud = () => (kit.talking ? 0.5 : 1);
  let hum = null, song = null, lastStamp = -999;

  function tone({ type = 'sine', from, to = from, ms, vol = 0.25, delay = 0, vibrato = 0, rate = 6, rateTo = rate }) {
    const peak = vol * loud();
    kit.synth(({ ctx, out, t: now }) => {
      const t = now + delay / 1000, end = t + ms / 1000;
      const o = ctx.createOscillator(), g = ctx.createGain();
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
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + Math.min(0.012, ms / 4000));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(end + 0.05);
    });
  }
  function hiss({ type = 'bandpass', from, to = from, ms, vol = 0.2, q = 1.5, delay = 0, flutter = 0 }) {
    const peak = vol * loud();
    kit.synth(({ ctx, out, t: now, noise }) => {
      const t = now + delay / 1000, end = t + ms / 1000;
      const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(), wet = ctx.createGain();
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(from, t);
      f.frequency.exponentialRampToValueAtTime(to, end);
      if (flutter) {
        const l = ctx.createOscillator(), lg = ctx.createGain();
        l.frequency.value = flutter;
        lg.gain.value = 0.5;
        wet.gain.value = 0.55;
        l.connect(lg).connect(wet.gain);
        l.start(t);
        l.stop(end + 0.05);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      n.connect(f).connect(wet).connect(g).connect(out);
      n.start(t);
      n.stop(end + 0.05);
    });
  }

  const s = {
    hiss,

    // The Mud's voice while it is being pulled: a purr on a short sock, an eee on a long one.
    hum({ r, long, shaking, lip = 0 }, t) {
      hum ||= [kit.steady({ type: 'triangle', pitch: 110, vol: 0 }), kit.steady({ type: 'sine', pitch: 220, vol: 0 })];
      const pitch = (110 + 40 * clamp(r)) * (1 + 1.6 * long) * (1 + lip) * (1 + (shaking ? 0.05 * Math.sin(t / 1000 * 14 * 6.28) : 0));
      const wave = shaking ? 0.75 + 0.25 * Math.sin(t / 1000 * 14 * 6.28) : 0.7 + 0.3 * Math.sin(t / 1000 * 5 * 6.28);
      hum[0].set({ pitch, vol: 0.16 * wave * loud() });
      hum[1].set({ pitch: pitch * 2, vol: (0.06 + 0.08 * long) * wave * loud() });
    },
    hush() { hum?.forEach(h => h.stop()); hum = null; },

    // One bell for a daisy; for a flower with a face it runs up a little and rings on.
    flowers(pair, slow) {
      kit.note(FLOWER[pair], { type: 'bell', vol: 0.4 * loud() });
      if (slow) [2, 4, 7].forEach((n, i) => kit.note(FLOWER[(pair + n) % 8], { type: 'bell', vol: 0.3 * loud(), ms: 600, delay: 110 * (i + 1) }));
    },
    // The flowers with faces hum along with a slow hand, fuller the more of them there are.
    choir(i, n) {
      const tune = ['C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', 'G4'], note = tune[i % 8];
      kit.note(note, { type: 'choir', ms: 330, vol: (0.14 + 0.02 * n) * loud() });
      if (n > 3 && i % 2 === 0) kit.note(['C4', 'E4', 'G4', 'E4'][(i / 2) % 4], { type: 'choir', ms: 600, vol: 0.14 * loud() });
    },
    flower: i => kit.note(FLOWER[i % 8], { type: 'bell', vol: 0.35 * loud(), ms: 180 }),
    hop: (x = 0) => tone({ from: 260 * (1 + x), to: 390 * (1 + x), ms: 90, vol: 0.24 }),
    tug() { tone({ from: 170, to: 120, ms: 380, vol: 0.13, vibrato: 14, rate: 9 }); kit.sfx('giggle', { pitch: 0.7, vol: 0.35 * loud() }); },
    giggle: (pitch = 0.75) => kit.sfx('giggle', { pitch, vol: 0.6 * loud() }),
    blup: (pitch = 1) => tone({ from: 220 * pitch, to: 430 * pitch, ms: 90, vol: 0.22 }),
    bloop: (pitch = 1) => { tone({ from: 130 * pitch, to: 420 * pitch, ms: 190, vol: 0.28 }); hiss({ from: 500, to: 1100, ms: 130, vol: 0.12 }); },
    gulp: () => { tone({ from: 420, to: 110, ms: 200, vol: 0.28 }); tone({ from: 200, to: 320, ms: 80, vol: 0.16, delay: 210 }); },
    peek: () => ['G4', 'E4'].forEach((n, i) => kit.note(n, { type: 'choir', ms: 260, vol: 0.2 * loud(), delay: i * 260 })),
    plop: i => { tone({ from: 180, to: 520, ms: 80, vol: 0.28 }); kit.note(['C4', 'D4', 'E4'][i % 3], { type: 'choir', ms: 420, vol: 0.4 * loud() }); },
    pwip: () => { tone({ from: 500, to: 1500, ms: 70, vol: 0.24 }); tone({ from: 900, to: 380, ms: 420, vol: 0.12, delay: 90, vibrato: 60, rate: 9 }); },
    slup: () => { hiss({ from: 900, to: 260, ms: 130, vol: 0.24 }); tone({ from: 420, to: 150, ms: 120, vol: 0.24 }); },
    fup: () => tone({ from: 300, to: 200, ms: 70, vol: 0.13 }),
    splat(size = 1) {
      hiss({ type: 'lowpass', from: 900, to: 200, ms: 180 + 90 * size, vol: 0.34, q: 0.8 });
      kit.sfx('thud', { vol: 0.4 * loud(), pitch: 1.2 / size });
      tone({ from: 240 / size, to: 420 / size, ms: 90, vol: 0.14, delay: 120 });
    },
    shlup: () => { hiss({ from: 350, to: 1300, ms: 160, vol: 0.2, q: 3 }); tone({ from: 160, to: 380, ms: 130, vol: 0.18 }); },
    // 120 ms of nothing, and then the rudest noise in the forest. size: 1 a stork … 2 the Mud itself.
    shloop(size = 1) {
      const d = 120, ms = 330 * size;
      hiss({ from: 300 / size, to: 1800 / Math.sqrt(size), ms, vol: 0.35, q: 2, delay: d, flutter: 22 });
      tone({ from: 90 / size, to: 420 / size, ms, vol: 0.32, delay: d });
      tone({ from: 700 / size, to: 1500 / size, ms: 45, vol: 0.3, delay: d + ms });
      hiss({ type: 'lowpass', from: 1500, to: 260, ms: 190, vol: 0.3, delay: d + ms, q: 0.8 });
      tone({ from: 1250, to: 1750, ms: 50, vol: 0.12, delay: d + ms + 260 });
      s.aah(d + ms + 60);
    },
    aah: (delay = 0) => ['E4', 'G4'].forEach((n, i) => kit.note(n, { type: 'choir', ms: 620, vol: 0.24 * loud(), delay: delay + i * 60 })),
    sing(stretch, speed, t) {
      song ||= kit.steady({ type: 'sine', pitch: 130, vol: 0 });
      const k = clamp(stretch);
      const wobble = 1 + 0.07 * Math.sin(t / 1000 * (6 + 5 * k) * 6.28);
      song.set({ pitch: (130 + 200 * k) * wobble, vol: 0.2 * clamp(speed / 500) * loud() });
    },
    singOff() { song?.stop(); song = null; },
    plip: () => { tone({ from: 1400, to: 500, ms: 90, vol: 0.2 }); hiss({ from: 1200, to: 400, ms: 90, vol: 0.2, delay: 90 }); },
    squeeze: () => ['C4', 'D#4', 'E4'].forEach((n, i) => kit.note(n, { type: 'choir', ms: 320, vol: 0.22 * loud(), delay: i * 250 })),
    step: n => kit.note(['C5', 'E5', 'G5'][n - 1], { type: 'marimba', vol: 0.5 * loud() }),
    tok: i => kit.note(i % 2 ? 'E3' : 'C3', { type: 'marimba', vol: 0.45 }),
    patter: i => { tone({ from: i % 2 ? 210 : 170, to: 110, ms: 60, vol: 0.14 }); hiss({ from: 700, ms: 40, vol: 0.08 }); },
    wheee: () => tone({ from: 420, to: 1150, ms: 420, vol: 0.16, vibrato: 30, rate: 8 }),
    fwup: () => { hiss({ from: 400, to: 1500, ms: 130, vol: 0.22 }); kit.sfx('thud', { vol: 0.4, pitch: 1.4 }); },
    hic: () => tone({ from: 260, to: 720, ms: 90, vol: 0.24 }),
    trick: {
      cup: () => { kit.sfx('ding', { vol: 0.7, pitch: 1.1 }); tone({ from: 1500, to: 900, ms: 420, vol: 0.05, vibrato: 90, rate: 13 }); },
      bucket: () => { tone({ type: 'triangle', from: 330, to: 290, ms: 130, vol: 0.28 }); tone({ type: 'square', from: 1130, to: 990, ms: 90, vol: 0.05 }); },
      umbrella: () => { hiss({ type: 'lowpass', from: 300, to: 1500, ms: 130, vol: 0.34 }); tone({ from: 140, to: 260, ms: 110, vol: 0.2 }); },
      bell: () => { kit.note('E5', { vol: 0.5 }); kit.note('E5', { vol: 0.35, delay: 190 }); },
    },
    quaak: (pitch = 1) => {
      for (let i = 0; i < 6; i++) tone({ type: 'sawtooth', from: 210 * pitch, to: 260 * pitch, ms: 34, vol: 0.13, delay: i * 38 });
    },
    voice(who) {
      const [from, to, ms] = VOICE[who];
      tone({ type: 'triangle', from, to, ms, vol: 0.18, vibrato: from * 0.05, rate: 12 });
      hiss({ from: 500, to: 1500, ms: 120, vol: 0.16, delay: 60, q: 3 });
    },
    // One stamp, one note of the song. Deaf to anything faster than 80 ms.
    // power: 0 the melody alone, from a third on with a bass, from two thirds on with everybody singing.
    stamp(note, kind, power = 0) {
      if (kit.now() - lastStamp < 80) return false;
      lastStamp = kit.now();
      tone({ from: 90, to: 40, ms: 260, vol: 0.35 });
      hiss({ type: 'lowpass', from: 800, to: 150, ms: 170, vol: 0.26 });
      const octave = by => note.replace(/\d/, n => +n + by);
      kit.note(note, { type: 'brass', ms: 230, vol: 0.4 });
      if (power > 0.33) kit.note(octave(-1), { type: 'bass', ms: 260, vol: 0.4 });
      if (power > 0.66) kit.note(octave(1), { type: 'choir', ms: 320, vol: 0.26 });
      if (kind === 'star') kit.sfx('ding', { vol: 0.35, pitch: 1.3 });
      return true;
    },
  };
  // The last chord of the song.
  s.finale = () => ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'].forEach((n, i) => kit.note(n, { type: i % 2 ? 'choir' : 'brass', ms: 1100, vol: 0.22, delay: i * 45 }));
  return s;
}
