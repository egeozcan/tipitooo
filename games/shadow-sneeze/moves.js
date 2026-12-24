// Every animal has its own way of moving, and its shadow carries it along. A move is a pure
// function of k (0…1) around the feet, so anybody can do anybody's move. That is the whole joke.
import { pitchOf } from './sounds.js';

const { PI, sin, abs } = Math;
const ramp = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
const settle = k => 1 - (1 - k) ** 3;
const nearLanding = k => [1 / 3, 2 / 3, 0.98].some(at => abs(k - at) < 0.045);

// beats: what is heard, and when.
const MOVES = {
  heron: {
    ms: 1600,
    pose: k => ({ rot: 12 + 14 * sin(4 * PI * k), legB: -70, armL: 40 * sin(4 * PI * k) }),
    beats: [[0.12, ({ kit }, vol) => kit.note('E5', { type: 'flute', vol: 0.4 * vol })], [0.62, ({ kit }, vol) => kit.note('D5', { type: 'flute', vol: 0.4 * vol })]],
  },
  duck: {
    ms: 1200,
    pose: k => ({ x: 18 * sin(4 * PI * k), rot: 12 * sin(4 * PI * k), y: -10 * abs(sin(4 * PI * k)) }),
    beats: [[0.1, ({ sounds }, vol) => sounds.quack(vol)], [0.6, ({ sounds }, vol) => sounds.quack(vol)]],
  },
  squirrel: {
    ms: 900,
    pose: k => {
      const x = -55 * settle(ramp(k, 0.02, 0.15)) + 110 * settle(ramp(k, 0.36, 0.5)) - 55 * settle(ramp(k, 0.74, 0.87));
      const dash = ramp(k, 0, 0.05) * (1 - ramp(k, 0.1, 0.2)) - ramp(k, 0.34, 0.4) * (1 - ramp(k, 0.46, 0.56)) + ramp(k, 0.72, 0.77) * (1 - ramp(k, 0.82, 0.92));
      return { x, rot: -16 * dash, sx: 1 + 0.12 * abs(dash), sy: 1 - 0.1 * abs(dash), tail: 14 * dash };
    },
    beats: [0.02, 0.36, 0.74].map(at => [at, ({ kit }, vol) => kit.sfx('slide', { pitch: 1.8, vol: 0.4 * vol })]),
  },
  boar: {
    ms: 1200,
    pose: k => ({ y: -30 * abs(sin(3 * PI * k)), sy: nearLanding(k) ? 0.82 : 1, sx: nearLanding(k) ? 1.14 : 1 }),
    beats: [0.32, 0.65, 0.96].map(at => [at, (forest, vol) => { forest.kit.sfx('drum', { vol }); forest.rattleLog(8 * vol); }]),
  },
  snail: {
    ms: 2400, slow: true,
    pose: k => ({ sx: 1 + 0.22 * sin(2 * PI * k), sy: 1 - 0.08 * sin(2 * PI * k), x: 26 * sin(PI * k) }),
    beats: [[0.05, ({ kit }, vol) => kit.sfx('hum', { pitch: 0.5, vol })], [0.5, ({ kit }, vol) => kit.sfx('hum', { pitch: 0.42, vol })]],
  },
  beaver: {
    ms: 1200,
    pose: k => {
      const half = (k * 2) % 1;
      const back = ramp(half, 0, 0.5) * (1 - ramp(half, 0.55, 0.66));
      const snap = ramp(half, 0.55, 0.66) * (1 - ramp(half, 0.72, 1));
      return { rot: 16 * back - 8 * snap, tail: -34 * back + 10 * snap, sy: 1 - 0.14 * snap, sx: 1 + 0.1 * snap, armR: -50 * back };
    },
    beats: [0.31, 0.81].map(at => [at, ({ kit }, vol) => kit.sfx('thud', { pitch: 1.5, vol })]),
  },
  frog: {
    ms: 1300,
    pose: k => {
      const half = (k * 2) % 1;
      const crouch = ramp(half, 0, 0.12) * (1 - ramp(half, 0.2, 0.27));
      const air = ramp(half, 0.22, 0.8);
      const land = ramp(half, 0.8, 0.84) * (1 - ramp(half, 0.88, 1));
      const up = 4 * air * (1 - air);
      return { y: -90 * up, sy: 1 - 0.3 * crouch + 0.12 * up - 0.2 * land, sx: 1 + 0.2 * crouch - 0.08 * up + 0.14 * land, legA: 30 * up, legB: -30 * up };
    },
    beats: [0.11, 0.61].map(at => [at, ({ kit, sounds }, vol) => { sounds.ribbit(vol); kit.sfx('boing', { pitch: 1.3, vol: 0.6 * vol }); }]),
  },
  bear: {
    ms: 2600,
    pose: k => {
      const swell = [0.04, 0.2, 0.36].reduce((s, at) => s + 0.1 * settle(ramp(k, at, at + 0.07)), 0) * (1 - ramp(k, 0.655, 0.68));
      const back = settle(ramp(k, 0.655, 0.72)) * (1 - settle(ramp(k, 0.76, 0.98)));
      return { sx: 1 + swell - 0.1 * back, sy: 1 + swell + 0.06 * back, rot: 10 * (swell / 0.3) - 28 * back, x: 70 * back };
    },
    beats: [
      ...[0.04, 0.2, 0.36].map((at, i) => [at, ({ kit }, vol) => kit.sfx('hum', { pitch: 1 + i * 0.25, vol: 0.7 * vol })]),
      [0.5, ({ kit }, vol) => kit.sfx('sneeze', { pitch: 0.6, vol })],
      [0.66, forest => forest.borrowedSneeze()],
    ],
  },
};

// Quick moves are over too soon to be read, so jokes show them twice.
export const timesFor = kind => (MOVES[kind].ms > 1500 ? 1 : 2);

const EDGE = 0.1;
const NEUTRAL = { sx: 1, sy: 1 };

function fade(pose, amount) {
  if (amount >= 1) return pose;
  const out = {};
  for (const key in pose) out[key] = (NEUTRAL[key] ?? 0) + (pose[key] - (NEUTRAL[key] ?? 0)) * amount;
  return out;
}

// One performance: the same move at the same moment for all its actors.
export class Show {
  constructor(forest, kind, actors, { times = 1, vol = 1 }) {
    Object.assign(this, { forest, kind, times, vol, start: forest.now, last: -1 });
    this.cast = actors;
    this.move = MOVES[kind];
    this.finished = new Promise(resolve => { this.finish = resolve; });
    for (const a of actors) a.show = this;
  }

  // Returns false when it is over.
  step(now) {
    const actors = this.cast.filter(a => a.show === this);
    const total = (now - this.start) / this.move.ms;
    if (!actors.length || total >= this.times) {
      for (const a of actors) { a.show = null; a.pose = null; }
      this.finish();
      return false;
    }
    const k = total % 1;
    const amount = Math.min(1, total / EDGE, (this.times - total) / EDGE);
    const pose = fade(this.move.pose(k), amount);
    for (const a of actors) a.pose = pose;
    if (k < this.last) this.last = -1;
    if (this.vol) for (const [at, beat] of this.move.beats) if (at > this.last && at <= k) beat(this.forest, this.vol);
    this.last = k;
    return true;
  }
}

export const squeakOf = (kit, kind, vol = 1) => kit.sfx('squeak', { pitch: pitchOf(kind), vol });
