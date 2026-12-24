// The yarn is an instrument: star n always sings SCALE[n - 1], so counting up is a tune that climbs.
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5'];
const OCTAVE = { C4: 'C5', D4: 'D5', E4: 'E5', G4: 'G5', A4: 'A5', C5: 'C6', D5: 'D6', E5: 'E6', G5: 'G6' };

export function twang(kit, i, vol = 0.45) {
  const pitch = SCALE[Math.max(0, Math.min(SCALE.length - 1, i))];
  kit.note(pitch, { type: 'pluck', ms: 520, vol });
  kit.note(OCTAVE[pitch], { type: 'pluck', ms: 520, vol: vol * 0.27 });
}
export const tick = (kit, i) => kit.note(SCALE[Math.max(0, Math.min(SCALE.length - 1, i))], { type: 'pluck', ms: 90, vol: 0.14 });
export const sing = (kit, i, vol = 0.4) => kit.note(SCALE[i], { type: 'bell', ms: 320, vol });

// One animal voice: a tone that glides through `path` ([ms, Hz] pairs) and through a filter, like a throat.
function call(kit, { type, path, ms, filter = ['lowpass', 2400, 0.7], vol, attack = 20, at = 0 }) {
  kit.synth(({ ctx, out, t }) => {
    const start = t + at / 1000;
    const o = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = type;
    path.forEach(([when, hz], i) => o.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](hz, start + when / 1000));
    [f.type, f.frequency.value, f.Q.value] = filter;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + attack / 1000);
    g.gain.setValueAtTime(vol, start + Math.max(attack, ms * 0.6) / 1000);
    g.gain.exponentialRampToValueAtTime(0.0001, start + ms / 1000);
    o.connect(f).connect(g).connect(out);
    o.start(start);
    o.stop(start + ms / 1000 + 0.05);
  });
}
const again = (times, gap, one) => { for (let i = 0; i < times; i++) one(i * gap, i); };

export const NOISES = {
  duck: (kit, p) => call(kit, { type: 'sawtooth', path: [[0, 300 * p], [120, 220 * p]], ms: 130, filter: ['bandpass', 900 * p, 1.6], vol: 0.5, attack: 8 }),
  owl: (kit, p) => again(2, 280, at => call(kit, { type: 'sine', path: [[0, 300 * p], [40, 330 * p], [220, 318 * p]], ms: 230, vol: 0.32, attack: 30, at })),
  frog: (kit, p) => again(2, 80, (at, i) => call(kit, { type: 'square', path: [[0, (i ? 190 : 140) * p], [70, (i ? 200 : 150) * p]], ms: 75, filter: ['bandpass', 700, 1.2], vol: 0.22, attack: 6, at })),
  fox: (kit, p) => again(2, 130, at => call(kit, { type: 'triangle', path: [[0, 520 * p], [50, 820 * p], [110, 560 * p]], ms: 115, vol: 0.3, attack: 10, at })),
  mouse: (kit, p) => again(2, 120, at => kit.after(at, () => kit.sfx('squeak', { pitch: 1.3 * p, vol: 0.9 }))),
  monkey: (kit, p) => again(3, 135, at => call(kit, { type: 'triangle', path: [[0, 400 * p], [110, 520 * p]], ms: 115, vol: 0.32, attack: 14, at })),
  bunnies: (kit, p) => again(2, 130, at => kit.after(at, () => kit.sfx('squeak', { pitch: 0.8 * p, vol: 0.9 }))),
  piglets: (kit, p) => again(2, 170, at => call(kit, { type: 'sawtooth', path: [[0, 150 * p], [60, 230 * p], [130, 170 * p]], ms: 135, filter: ['bandpass', 1100, 2.4], vol: 0.5, attack: 10, at })),
  elephants: (kit, p) => call(kit, { type: 'sawtooth', path: [[0, 300 * p], [90, 440 * p], [260, 470 * p], [380, 390 * p]], ms: 400, filter: ['lowpass', 1700, 2], vol: 0.2, attack: 30 }),
  cat: (kit, p) => call(kit, { type: 'sawtooth', path: [[0, 320 * p], [150, 520 * p], [450, 280 * p]], ms: 460, filter: ['lowpass', 1400, 3], vol: 0.24, attack: 50 }),
  bear: (kit, p) => call(kit, { type: 'triangle', path: [[0, 130 * p], [200, 165 * p], [520, 120 * p]], ms: 560, filter: ['lowpass', 900, 1], vol: 0.6, attack: 80 }),
  dino: (kit, p) => { kit.note(130.8 * p, { type: 'brass', ms: 380, vol: 0.55 }); kit.sfx('drum', { pitch: 0.8 * p, vol: 0.5 }); },
};

// Mup's only word.
export const ooh = kit => kit.synth(({ ctx, out, t }) => {
  const o = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(520, t);
  o.frequency.setValueAtTime(520, t + 0.09);
  o.frequency.linearRampToValueAtTime(700, t + 0.13);
  f.type = 'lowpass';
  f.frequency.value = 1200;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.06);
  g.gain.setValueAtTime(0.3, t + 0.44);
  g.gain.linearRampToValueAtTime(0.0001, t + 0.62);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.65);
});
