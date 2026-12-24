// The big one curled up on Mup's cloud, in stage units round the middle of the cloud's top.
import { wool, both, line, oval, path, rope, puffy, CREAM, NAVY } from './creatures.js';

const NEST = { p: [], b: [], bl: [[0, -112, 300, 150]] };
const HEADS = {
  cat: { p: [[142, -372], [356, -372], [366, -262], [132, -262]], b: [-0.17, 0.14, 0.2, 0.14], bl: [] },
  bear: { p: [], b: [], bl: [[248, -290, 108, 92], [169, -372, 34, 34], [327, -372, 34, 34]] },
  dino: { p: [], b: [], bl: [[236, -300, 104, 70]] },
};

const shutEyes = (kit, x, y, gap) => `<g class="lids">${kit.art.eyes(x, y, gap, 17, { asleep: true })}</g>`;

const faces = {
  cat: (kit, c) => both(path('M-104-88Q-108-56-92-34Q-70-52-48-56Q-70-78-104-88Z', kit.mix(kit.color.berry.light, '#fff', 0.2))) +
    oval(0, 34, 62, 38, kit.mix(c.light, '#fff', 0.35)) + shutEyes(kit, 0, -2, 104) +
    path('M-15 12Q0 4 15 12Q11 27 0 30Q-11 27-15 12Z', kit.color.berry.base) + line('M0 30V38M-26 36Q-13 54 0 38Q13 54 26 36', NAVY, 7) +
    line('M-42 20L-124 8M-42 32L-126 34M42 20L124 8M42 32L126 34', NAVY, 5, 'opacity=".5"'),
  bear: (kit, c) => both(oval(79, -84, 25, 25, kit.mix(c.light, '#fff', 0.3))) + puffy(0, 34, 58, 42, CREAM, kit.color.sand.shade) +
    shutEyes(kit, 0, -14, 112) + oval(0, 14, 26, 18, NAVY) + oval(-8, 8, 8, 5, '#fff', 'opacity=".75"') + line('M0 32V42M-26 42Q-13 58 0 44Q13 58 26 42', NAVY, 7),
  dino: (kit, c) => shutEyes(kit, -10, -26, 92) + line('M-78 14Q-14 58 58 12', NAVY, 9) + oval(-66, -14, 5, 4, NAVY, 'opacity=".6"') + oval(66, -4, 20, 13, c.light, 'opacity=".7"'),
};

export function curledBehind(kit, kind, colour) {
  const c = kit.color[colour];
  const { sun } = kit.color;
  const button = (x, y) => oval(x, y, 27, 27, sun.shade) + oval(x - 3, y - 4, 23, 23, sun.base) + oval(x - 9, y - 11, 7, 5, sun.light);
  const extra = kind === 'dino'
    ? [[-250, -218], [-176, -266], [-92, -292], [-6, -304]].map(([x, y]) => button(x, y)).join('')
    : '';
  const neck = kind === 'dino' ? rope('M262-110C334-180 326-262 256-292', 112, c) : '';
  const stripes = kind === 'cat' ? line('M-196-214Q-190-172-206-134M-118-250Q-108-204-122-162M-36-262Q-28-220-38-180', c.shade, 24) : '';
  return `${extra}${wool(kit, colour, NEST, {})}${stripes}${line('M-292-150C-276-206-214-246-150-262', c.light, 20, 'opacity=".7"')}${neck}
    <g class="head">${wool(kit, colour, HEADS[kind], {})}<g transform="translate(${kind === 'dino' ? '228 -302' : '245 -296'})">${faces[kind](kit, c)}</g></g>`;
}

// Tail or arm, laid over Mup's feet like a blanket.
export function curledFront(kit, kind, colour) {
  const c = kit.color[colour];
  const d = 'M306-92C306 66-120 78-214 10';
  const band = line(d, c.shade, 84) + line(d, c.base, 64, 'transform="translate(-4 -6)"') + line(d, `url(#yarn-yak-knit-${colour})`, 64, 'transform="translate(-4 -6)"');
  if (kind === 'bear') {
    const pad = kit.mix(c.light, '#fff', 0.3);
    return band + oval(-214, 8, 27, 24, pad) + [[-252, -8], [-248, -28], [-226, -36]].map(([x, y]) => oval(x + 4, y + 4, 9, 9, pad)).join('');
  }
  const tip = kind === 'cat' ? line('M-168 32Q-196 22-214 10', c.light, 64, 'transform="translate(-4 -6)"') : '';
  return band + tip + (kind === 'cat' ? line('M176 38L190 62M96 34L102 72M10 26L10 66', c.shade, 20, 'transform="translate(-4 -12)"') : '');
}
