// What a face does by itself while the feeling lasts. Each mood nudges the numbers of the rig
// every frame: v are the numbers, t the time since it began, s how strong it is.
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = v => Math.max(0, Math.min(1, v));
const wave = (t, hz) => Math.sin((t / 1000) * hz * TAU);
// 0 or 1 with soft edges, half of each period.
const swap = (t, ms) => clamp(Math.sin((t / ms) * Math.PI) * 4 + 0.5);
const bump = (t, from, len) => (t < from || t > from + len ? 0 : Math.sin(((t - from) / len) * Math.PI));

export function createMoods(g) {
  const { kit, sounds } = g;
  const { sfx } = kit;
  // Runs fn once every `ms` of a mood's time, `at` into the period.
  const marks = {};
  const beat = (name, t, ms, at, fn) => {
    const n = Math.floor((t - at) / ms);
    const seen = marks[name];
    marks[name] = n;
    if (n >= 0 && seen !== undefined && n === seen + 1) fn(n);
  };
  const quietly = fn => { if (g.talk.quiet()) fn(); };

  const moods = {
    hungry(v, t, s) {
      const k = swap(t, 800);
      v.w = lerp(34, v.w, k);
      v.t = lerp(18, v.t * lerp(1, 1.08, wave(t, 5)), k);
      const lick = t % 3200;
      v.lick = bump(lick, 1650, 560) * -1 + bump(lick, 2250, 560);
      if (v.lick) { v.w = lerp(v.w, 46, Math.abs(v.lick)); v.t = lerp(v.t, 30, Math.abs(v.lick)); }
      v.shake = bump(t % 3200, 2700, 500) * wave(t, 14) * 4 * s;
      beat('wah', t, 1600, 60, () => sounds.wah());
      beat('lick', t, 3200, 1700, () => quietly(() => sfx('bubble', { pitch: 0.7, vol: 0.4 })));
      beat('tummy', t, 3200, 2700, () => sfx('drum', { pitch: 0.42, vol: 0.3 }));
    },
    cold(v, t, s) {
      v.shake = wave(t, 11) * 5 * s * (0.75 + 0.25 * wave(t, 0.7));
      v.bite = Math.abs(wave(t, 4)) * 0.9;
      beat('clack', t, 125, 0, n => { if (n % 16 < 7) sfx('click', { pitch: 0.7 + (n % 2) * 0.2, vol: (g.talk.quiet() ? 0.5 : 0.18) * s }); });
      beat('brr', t, 4200, 1800, () => quietly(() => sounds.voice([[300, 30], [340, 60], [290, 60], [340, 60], [280, 160]], 500, 1100, 0.1)));
    },
    sore(v, t, s) {
      v.b += wave(t, 6) * 5 * s;
      v.cross = 13;
      v.tall += wave(t, 1.2) * 0.006;
      beat('sob', t, 2600, 500, () => sounds.wah());
    },
    sleepy(v, t, s) {
      const c = t % 4600;
      const nod = c < 3000 ? (c % 1500) / 1500 : 0;
      const sink = nod < 0.9 ? (nod / 0.9) ** 1.6 : 1 - (nod - 0.9) / 0.1;
      const yawn = bump(c, 3100, 1150);
      const lid = lerp(0.4, 0.95, sink) * (1 - yawn) + yawn;
      v.lidL = lid;
      v.lidR = Math.min(1, lid + 0.06);
      v.lean = 4.5 * sink * s * (c < 1500 ? 1 : -1);
      v.lookY = lerp(v.lookY, 0.8, sink);
      v.w = lerp(v.w, 44, yawn);
      v.t = lerp(v.t, 62, yawn);
      v.b = lerp(v.b, 68, yawn);
      v.tongue = yawn;
      v.brow = lerp(v.brow, 16, yawn);
      v.tall += yawn * 0.035;
      beat('yawn', t, 4600, 3150, () => { sounds.yawn(); g.yawned(); });
      beat('jerk', t, 1500, 1400, n => { if (n % 3 !== 2) quietly(() => sounds.sniff()); });
    },
    scared(v, t, s) {
      v.shake = wave(t, 9) * 2.4 * s;
      const peep = t % 3400;
      v.lidR = peep < 700 ? lerp(0.5, 0.95, bump(peep, 0, 700)) : v.lidR;
      v.tall *= 1 - 0.02 * bump(peep, 0, 700);
      beat('whimper', t, 3400, 100, () => quietly(() => sounds.voice([[420, 40], [380, 120], [430, 120]], 700, 1500, 0.07)));
    },
    lonely(v, t, s) {
      const sigh = bump(t % 4000, 2600, 1300);
      v.tall -= sigh * 0.035 * s;
      v.wide += sigh * 0.018;
      v.b = lerp(v.b, 14, sigh);
      v.w = lerp(v.w, 26, sigh);
      beat('sigh', t, 4000, 2700, () => { if (g.talk.quiet()) sounds.sigh(); });
    },
    happy(v, t) {
      const hop = Math.abs(Math.sin((t / 1000) * 3.6)) * Math.exp(-t / 1500);
      v.tall += hop * 0.06;
      v.wide -= hop * 0.03;
      v.lookY = lerp(v.lookY, -0.25, 0.5);
    },
    bliss(v, t) {
      v.lean = wave(t, 0.4) * 3;
    },
  };
  moods.restart = () => { for (const k in marks) delete marks[k]; };
  return moods;
}
