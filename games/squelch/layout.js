// Where everything is, in stage units: one table for each way of holding the screen.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
// Springs go in small steps, so a slow machine can't blow them up.
export function steps(dt, step) {
  const n = Math.max(1, Math.ceil(dt * 60));
  for (let i = 0; i < n; i++) step(dt / n);
}
export const smooth = k => { const q = clamp(k); return q * q * (3 - 2 * q); };

export const mixPlace = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), k: lerp(a.k, b.k, k) });

// Guests: size on the way out, distance from the soles to the middle of the body, and the same when standing at ease.
const SIZE = { stork: [0.66, 1], hare: [0.6, 0.85], ped: [0.6, 0.8], bear: [0.56, 0.78] };

export function layoutFor(stage) {
  const p = stage.portrait;
  const { view } = stage;
  const bottom = view.y + view.h;
  const f = clamp(bottom - 60, 1178, 1375);
  const q = clamp((f - 1020) / 320, 0.6, 1);      // the guests in front shrink on a stubby tablet
  const L = p
    ? { p, cx: 400, S: 920, rx: 372, ry: 84, bank: 860, front: 1004, D: 370, s0: 955, eye: 225, eyeR: 72, eyeUp: 46,
      hugEye: 212, hugEyeUp: 66, hugEyeR: 80, lip: 150, f, view }
    : { p, cx: 600, S: 665, rx: 420, ry: 76, bank: 605, front: 740, D: 250, s0: 696, eye: 250, eyeR: 72, eyeUp: 46,
      hugEye: 180, hugEyeUp: 72, hugEyeR: 72, lip: 150, f: 612, view };
  L.size = Object.fromEntries(Object.entries(SIZE).map(([k, v]) => [k, v[p ? 1 : 0]]));
  L.room = p ? { x0: 205, x1: 595, y0: 280, y1: 690 } : { x0: 130, x1: 1070, y0: 230, y1: 510 };
  // the heavy bear hardly swings, and the centipede is so tall that his hat would reach the dots
  L.rooms = p
    ? { bear: { x0: 290, x1: 510, y0: 255, y1: 630 }, ped: { x0: 205, x1: 595, y0: 390, y1: 690 } }
    : { bear: { x0: 480, x1: 720, y0: 210, y1: 465 }, ped: { x0: 130, x1: 1070, y0: 300, y1: 510 } };
  L.rim = p ? { x: 400, y: 846 } : { x: 600, y: 592 };
  // feet and size on the grass
  const at = (x, y, k) => ({ x, y, k });
  L.grass = p
    ? { stork: at(150, f, 0.6 * q), hare: at(655, f, 0.6 * q), ped: at(395, Math.min(f + 40, bottom - 22), 0.5 * q), bear: at(150, f, 0.52 * q) }
    : { stork: at(92, 612, 0.5), hare: at(1112, 612, 0.42), ped: at(232, 594, 0.4), bear: at(148, 660, 0.5) };
  L.gift = p
    ? { stork: at(370, f, 0.5 * q), hare: at(530, f, 0.42 * q), ped: at(700, f, 0.42 * q), bear: at(150, f, 0.52 * q) }
    : { stork: at(1030, 612, 0.36), hare: at(1130, 668, 0.35), ped: at(322, 580, 0.33), bear: at(148, 660, 0.5) };
  L.giftBoots = 140 / 210;                          // size of the bear's boots once they are off
  L.foot = p ? { x: 400, y: 900, k: 1.25 } : { x: 600, y: 645, k: 1 };
  L.feet = p ? { dx: 98, y: 896, k: 1.2 } : { dx: 78, y: 641, k: 0.95 };
  L.arms = p ? { x: 158, up: 14, k: 0.66 } : { x: 160, up: 8, k: 0.52 };
  L.hugArms = p ? { x: 160, up: 24, k: 0.8 } : { x: 160, up: 16, k: 0.6 };
  // the puddle on its feet: the frog on its hat sits below the stars, and has room above it to be thrown up by a stamp
  const tall = clamp(575 - view.y, 575, 595), part = tall / 640;
  L.giant = p ? { G: 1080, h: 850, w: 235, k: 1.1, reach: 62, mitt: 1.02, up: 0.32, wild: 340 } : { G: 720, h: tall, w: 225 * part, k: 0.95 * part, reach: 160, mitt: 1.25, up: 0.37, wild: lerp(20, 90, clamp(-view.y / 65)) };
  L.dance = p
    ? { bear: at(660, Math.min(f + 40, bottom - 22, 1330), 0.55 * q), ped: at(120, Math.min(f + 30, bottom - 22, 1370), 0.55 * q) }
    : { bear: at(1090, 742, 0.46), ped: at(120, 770, 0.45) };
  return L;
}
