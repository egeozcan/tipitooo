import { eyesArt } from './eyes.js';
import { cheeks, EYE_LINE, limb, mouths } from './friend-parts.js';
import { bezier, dot, lit, part, path, tube } from './paint.js';

const HEAD = 'M-82-124C-84-163-50-187 0-187S84-163 82-124C80-94 62-86 60-62C60-40 34-28 0-28S-60-40-60-62C-62-86-80-94-82-124Z';

// A fat curl with a dark rim, so that arms lying on each other stay apart.
function tentacle(points, c, { from = 34, to = 15, fill = c.grape.base, suckers = [] } = {}) {
  const curve = bezier(...points);
  const d = tube(curve, from, to);
  return path(d, c.grape.shade, `stroke="${c.grape.shade}" stroke-width="7" stroke-linejoin="round"`) + path(d, fill) + suckers.map(([t, side, r]) => {
    const [x, y] = curve(t);
    const [bx, by] = curve(t + 0.02);
    const len = Math.hypot(bx - x, by - y);
    const off = side * (from + (to - from) * t) * 0.18;
    return dot((x - ((by - y) / len) * off).toFixed(1), (y + ((bx - x) / len) * off).toFixed(1), r, c.grape.light);
  }).join('');
}
const pair = (points, c, opts = {}) => [-1, 1].map(k => tentacle(points.map(([x, y]) => [x * k, y]), c,
  { ...opts, suckers: (opts.suckers || []).map(([t, side, r]) => [t, side * k, r]) })).join('');

const upper = c => tentacle([[0, 0], [2, 14], [2, 28], [0, 42]], c, { from: 27, to: 23 });
const lower = c => tentacle([[0, 0], [-2, 20], [-4, 40], [12, 48]], c, { from: 23, to: 13, suckers: [[0.2, 1, 4.4], [0.45, 1, 4], [0.7, 1, 3.4], [0.92, 1, 2.8]] });

const STAR = 'M0-15Q4-5 14-5Q7 2 9 13Q0 7-9 13Q-7 2-14-5Q-4-5 0-15Z';
const starfish = c => `<g transform="translate(50 -164) rotate(20)">${path(STAR, c.sun.base, `stroke="${c.sun.base}" stroke-width="6" stroke-linejoin="round"`)}${dot(-2, -3, 2, c.sun.shade)}${dot(3, 2, 2, c.sun.shade)}</g>`;

export const octopusArt = c => `
  ${part('skirt', pair([[34, -52], [66, -54], [84, -46], [90, -64]], c, { fill: c.grape.shade }))}
  ${lit(HEAD, c.grape, {
    shade: 'M46-190C84-150 76-90 30-24H90V-190Z',
    light: 'M-76-126C-76-156-51-175-18-179C-42-164-57-147-61-124C-63-110-75-112-76-126Z',
  }, dot(-14, -170, 6, c.grape.light, 'opacity=".7"') + dot(6, -176, 4, c.grape.light, 'opacity=".7"') + dot(-34, -158, 4, c.grape.light, 'opacity=".7"'))}
  ${part('skirt', pair([[40, -48], [52, -8], [92, 2], [96, -24]], c, { suckers: [[0.55, 1, 4.6], [0.72, 1, 4], [0.88, 1, 3.4]] }))}
  ${part('skirt', pair([[15, -46], [14, -6], [46, 0], [52, -20]], c, { suckers: [[0.55, 1, 4.6], [0.72, 1, 4], [0.88, 1, 3.4]] }))}
  ${starfish(c)}
  ${part('face', cheeks(c, { y: -98, gap: 102, r: 14 }) + eyesArt({ y: EYE_LINE, gap: 60, r: 17 }) + mouths(c, { y: -91, w: 26 }))}
  ${limb(66, -78, upper(c), lower(c), 42)}`;
