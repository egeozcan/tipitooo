// Eight wellies, no two alike, and the driftwood rack seven of them wait on.
import { path, line, dot, oval, at } from './shapes.js';

const BOOT = 'M-20-34Q-2-40 16-34L15-6C18 0 34 0 37 14Q38 24 34 24H-19Q-23 24-22 14Z';
const SOLE = 'M-23 19H37Q39 30 31 30H-18Q-24 30-23 19Z';

const zig = (y, c) => line(`M-20 ${y}l9 -8l9 8l9 -8l10 8`, c, 5);
const STYLES = {
  plain: { tone: 'sun', print: () => '' },
  dots: { tone: 'lagoon', print: () => [[-9, -20], [7, -14], [-10, 0], [6, 6], [24, 12]].map(([x, y]) => dot(x, y, 5, '#ffffff')).join('') },
  stripes: { tone: 'coral', print: () => [-22, -7, 8].map(y => path(`M-21 ${y}Q-2 ${y - 4} ${y > 5 ? 30 : 16} ${y}v7Q-2 ${y + 3}-21 ${y + 7}Z`, '#ffffff')).join('') },
  checks: { tone: 'leaf', print: C => [[-20, -30], [-2, -30], [-11, -18], [7, -18], [-20, -6], [-2, -6], [-11, 6], [7, 6]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="12" fill="${C.leaf.light}"/>`).join('') },
  stars: { tone: 'ocean', print: (C, art) => [[-6, -18], [4, 2], [23, 12]].map(([x, y], i) => at(x, y, path(art.starPath(9 - i), C.sun.base))).join('') },
  zigzags: { tone: 'tangerine', print: C => zig(-14, C.sun.light) + zig(1, C.sun.light) + zig(14, C.sun.light) },
  hearts: { tone: 'berry', print: (C, art) => at(-3, -15, art.heart(10, '#ffffff')) + at(9, 8, art.heart(9, '#ffffff')) },
  frog: { tone: 'lime', print: C => line('M-13-19Q-2-8 9-19', C.lime.shade, 5), top: C => [-12, 8].map(x => dot(x, -38, 10, C.lime.base) + dot(x, -39, 7, '#ffffff') + dot(x + 1, -38, 4, C.ink.base)).join('') },
};
export const WELLIES = Object.keys(STYLES).filter(k => k !== 'plain');

// 58 x 66 around 0,0, toe to the right.
export function welly({ color: C, art }, style = 'plain') {
  const { tone, print, top = () => '' } = STYLES[style];
  const t = C[tone];
  return path(SOLE, C.ink.light) + path(BOOT, t.base) + `<g>${print(C, art)}</g>` +
    path('M8-36Q14-36 16-34L15-6C18 0 34 0 37 14Q38 24 34 24H8C16 20 20 14 16 6C8 2 6-6 8-36Z', t.shade, 'opacity=".55"') +
    path('M-17-28L-12-29L-14 10Q-18 12-18 8Z', '#ffffff', 'opacity=".45"') +
    path('M-22-37Q-2-43 18-37Q20-33 18-29Q-2-35-22-29Q-24-33-22-37Z', t.light) + top(C);
}

// Where each welly stands, relative to the middle of the rack: four below, three above.
export const RACK_SPOTS = [[-72, 32], [-26, 32], [20, 32], [66, 32], [-50, -34], [-4, -34], [42, -34]];

export function rack({ color: C, art }) {
  const post = x => path(`M${x - 7}-52Q${x}-60 ${x + 7}-52L${x + 8} 72H${x - 8}Z`, C.cocoa.base) + path(`M${x + 1}-56Q${x + 6}-54 ${x + 7}-52L${x + 8} 72H${x + 2}Z`, C.cocoa.shade);
  const shelf = y => path(`M-104 ${y}Q-40 ${y - 5} 4 ${y - 1}T104 ${y - 1}Q109 ${y + 7} 103 ${y + 13}Q30 ${y + 17}-20 ${y + 13}T-103 ${y + 14}Q-109 ${y + 7}-104 ${y}Z`, C.cocoa.base) +
    path(`M-104 ${y}Q-40 ${y - 5} 4 ${y - 1}T104 ${y - 1}Q106 ${y + 3} 106 ${y + 5}Q40 ${y + 7} 0 ${y + 4}T-106 ${y + 6}Z`, C.cocoa.light) + oval(-60, y + 9, 9, 2.4, C.cocoa.shade) + oval(48, y + 9, 12, 2.4, C.cocoa.shade);
  return art.shadow(112, 14, 74) + post(-92) + post(92) + shelf(-6) + shelf(60);
}
