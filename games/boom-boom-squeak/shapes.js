// The five things a rhino does when he steps on something, as pure functions of time.
// Times are for the 640 ms beat; the walker speeds them up when the beat gets faster.
import { pose } from './pose.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const smooth = k => k * k * (3 - 2 * k);
const bump = (t, a, b) => (t > a && t < b ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0);

// 0 → 1.12 → 1, held, then let go with a small swing past zero.
function punch(t, { from = 40, peak = 150, hold = 270, end = 380 } = {}) {
  if (t < from) return 0;
  if (t < peak) return 1.12 * Math.sin((Math.PI / 2) * ramp(t, from, peak));
  if (t < hold) return 1.12 - 0.12 * smooth(ramp(t, peak, peak + 70)) + 0.03 * Math.sin((t - peak) / 14) * (1 - ramp(t, peak, hold));
  if (t < end) return 1 - smooth(ramp(t, hold, end));
  return -0.09 * bump(t, end, end + 150);
}

// Feet touch down: every trick begins with the same quick crouch.
const landing = (t, k) => ({ sx: 0.13 * k * bump(t, 0, 90), sy: -0.17 * k * bump(t, 0, 90) });

const SHAPES = {
  // BOOM: wide as a gong, the belly rolling on by itself.
  drum(t, a, w) {
    const k = punch(t) * a;
    const wide = w.kind === 'hugo' ? 0.35 : 0.3;
    return pose({
      sx: wide * k, sy: -0.32 * k, fwd: w.kind === 'hugo' ? 30 * k : 0, open: k, armF: 188 * clamp(k, 0, 1) - 6 * k, armB: 10 * k, hands: 0.9 * k,
      legF: 16 * k, legB: -16 * k, headY: -8 * k, headX: 14 * k,
      belly: Math.sin((t / 105) * Math.PI) * (1 - ramp(t, 60, 620)) * a * (t > 40), cap: -46 * k,
    });
  },

  // SQUEAK: pulled up by the hands, thin as a candle, cap on end.
  duck(t, a, w) {
    const l = landing(t, 1.2 * a);
    const k = punch(t) * a;
    return pose({
      sx: l.sx - 0.28 * k, sy: l.sy + 0.34 * k, open: k, armF: 94 * k, armB: 88 * k, hands: 0.95 * k,
      headY: 6 * k, cap: -172 * k, legF: -3 * k, legB: 3 * k, neck: w.neck ? w.neck.tall(a) * k : 0,
    });
  },

  // BOING: sinks in, flies up as a star and turns once, all the way, always.
  mattress(t, a, w) {
    const sink = bump(t, 0, 110) * a;
    const u = ramp(t, 80, 640);
    const star = Math.min(1, Math.sin(Math.PI * u) * 1.7);
    return pose({
      up: -26 * sink + 4 * u * (1 - u) * 150 * a * w.lift, sx: 0.12 * sink, sy: -0.2 * sink + 0.06 * star * (1 - star),
      open: star, armF: 142 * star, armB: 38 * star, hands: star, legF: 50 * star, legB: -50 * star,
      longF: 0.9 * star, longB: 0.9 * star, cap: -60 * star, neck: w.neck ? -w.neck.len * 0.6 * star : 0,
    });
  },

  // SPLOSH: the body is gone, there is only a head on a cloud on a bucket.
  washtub(t, a, w) {
    const k = punch(t, { peak: 160, hold: 330, end: 470 });
    const s = clamp(k * (0.35 + 0.65 * a), -0.1, 1.1);
    return pose({
      tx: -0.5 * s, ty: -0.7 * s, headY: -w.headDrop * s, neck: w.neck ? -w.neck.len * 0.9 * s : 0,
      headTilt: Math.sin(t / 60) * 3 * s, armF: -86 * s, armB: -86 * s, foam: k * (0.4 + 0.6 * a), cap: 24 * s,
    });
  },

  // PARP: pyjamas full of air, head on top like a cherry, then a long leak.
  cushion(t, a, w) {
    const l = landing(t, a);
    const blow = 1.1 * Math.sin((Math.PI / 2) * ramp(t, 40, 170)) - 0.1 * smooth(ramp(t, 170, 240));
    const leak = ramp(t, 330, 600);
    const k = blow * (1 - smooth(leak));
    const flutter = Math.sin(t / 22) * bump(t, 330, 640);
    return pose({
      up: 40 * k * a * w.lift, fwd: w.kind === 'hugo' ? 30 * k * a : 0, sx: l.sx + 0.03 * flutter, sy: l.sy - 0.03 * flutter, puff: k * (0.55 + 0.45 * a),
      headY: w.headUp * k * (0.55 + 0.45 * a), open: k, armF: 205 * clamp(k), armB: -20 * k, hands: 0.4 * k,
      legsUp: -4 * k, legF: 20 * k, legB: -20 * k, lean: 9 * flutter * a, cap: 20 * k, neck: w.neck ? -w.neck.len * 0.35 * k : 0,
    });
  },
};
export const KINDS = Object.keys(SHAPES);

export const shape = (kind, t, amp, w) => SHAPES[kind](t, amp, w);

// How high and how he leaves each thing. The somersault needs no hop: it is one.
export const LEAVE = {
  drum: { height: 60 }, duck: { height: 40 }, mattress: { height: 0 }, washtub: { height: 90 }, cushion: { height: 70, zigzag: 12 }, mat: { height: 46 },
};

// The missing shape half remembered: five still poses, never a trick stopped halfway.
export const HALF = {
  drum: () => pose({ sx: 0.16, sy: -0.14, open: 0.8, armF: 150, armB: 4, hands: 0.5, cap: -18 }),
  duck: w => pose({ sx: -0.12, sy: 0.15, open: 0.9, armF: 100, armB: 82, hands: 0.7, cap: -90, neck: w.neck ? w.neck.len * 0.35 : 0 }),
  mattress: w => pose({ lean: -30, up: 4, open: 1, armF: 142, armB: 38, hands: 1, legF: 56, legB: -24, longF: 0.9, longB: 0.7, cap: 40, neck: w.neck ? -w.neck.len * 0.3 : 0 }),
  washtub: w => pose({ tx: 0.06, ty: -0.26, legsUp: 0, headY: -w.headDrop * 0.78, headTilt: 6, armF: -70, armB: -70, cap: 20, neck: w.neck ? -w.neck.len * 0.5 : 0 }),
  cushion: w => pose({ puff: 0.5, headY: w.headUp * 0.45, open: 0.8, armF: 196, armB: -16, hands: 0.3, legF: 10, legB: -10, cap: 10 }),
};
