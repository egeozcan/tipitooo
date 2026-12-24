// The faces everybody at sea shares. The mood decides eyes and mouth.
import { path, line, oval, dizzyEyes } from './shapes.js';

// Eyes without the blink, for copies that are drawn many times over.
export const staring = markup => markup.replace(' class="tp-eyes"', '');

const O = (x, y, rx, ry, C) => oval(x, y, rx, ry, C.ink.shade) + oval(x, y + ry * 0.45, rx * 0.6, ry * 0.4, C.coral.base);

// A laughing mouth with a tongue.
const laugh = (x, y, w, C) =>
  path(`M${x - w * 0.6} ${y}Q${x} ${y + w * 0.18} ${x + w * 0.6} ${y}C${x + w * 0.62} ${y + w} ${x - w * 0.62} ${y + w} ${x - w * 0.6} ${y}Z`, C.ink.shade) +
  oval(x, y + w * 0.55, w * 0.3, w * 0.17, C.coral.base);

const shut = (x, y, gap, r, ink) => [-1, 1].map(s => {
  const cx = x + (s * gap) / 2;
  return line(`M${cx - s * r} ${y - r * 0.7}L${cx + s * r * 0.5} ${y}L${cx - s * r} ${y + r * 0.7}`, ink, r * 0.42);
}).join('');

// x, y: between the eyes. mouth: its width; my: how far below the eyes it is; flat: no everyday smile.
export function face({ art, color: C }, pose, { x = 0, y = 0, gap, r, mouth, my = 26, cheekGap, look = [-0.6, 0], flat }) {
  const ink = C.ink.base;
  const cheeks = art.cheeks(x, y + my * 0.75, cheekGap, r * 0.95, C.coral.base);
  const below = y + my;
  switch (pose) {
    case 'listen': return art.eyes(x, y, gap, r * 1.35, { look }) + art.cheeks(x, below - 4, cheekGap, r * 1.7) + line(`M${x - 6} ${below}h12`, ink, 5);
    case 'wow': return staring(art.eyes(x, y, gap, r * 1.35, { look: [0, 0] })) + cheeks + O(x, below + 4, mouth * 0.42, mouth * 0.5, C);
    case 'hic': return shut(x, y, gap, r * 1.1, ink) + cheeks + O(x, below, mouth * 0.24, mouth * 0.26, C);
    case 'dizzy': return dizzyEyes(x, y, gap, r * 1.25, ink) + cheeks + line(`M${x - mouth * 0.6} ${below}q${mouth * 0.2}-9 ${mouth * 0.4} 0t${mouth * 0.4} 0t${mouth * 0.4} 0`, ink, 5);
    case 'giggle': return art.eyes(x, y, gap, r * 1.1, { happy: true }) + cheeks + laugh(x, below - 6, mouth * 1.25, C);
    case 'call': return art.eyes(x, y, gap, r, { look }) + cheeks + laugh(x, below - 5, mouth * 0.85, C);
    default: return art.eyes(x, y, gap, r, { look }) + cheeks + (flat ? line(`M${x - mouth * 0.42} ${below}h${mouth * 0.84}`, ink, 5) : art.smile(x, below - 3, mouth));
  }
}
