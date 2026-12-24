// Cobs, the giant cob, popcorn and settled popcorn snow.

export const KERNEL_STEP = 46;
export const MAX_KERNELS = 5;

const kernelShape = ({ base, shade }) => `
  <path d="M0 26C-9 26-14 16-18 4C-23-12-17-26 0-26C17-26 23-12 18 4C14 16 9 26 0 26Z" fill="${shade}"/>
  <path d="M-2 20C-9 20-12 12-15 2C-19-12-15-23-2-23C12-23 17-12 13 1C10 12 5 20-2 20Z" fill="${base}"/>
  <path d="M-13-7C-14-15-9-20-2-19C1-18 0-15-3-14C-8-13-9-10-10-6C-11-3-13-4-13-7Z" fill="#fff" opacity=".85"/>`;

// Outlines that depend on how long the cob is. The husk is peeled back at the left, the silk hangs from the tip.
export function cobShape(n) {
  const R = (KERNEL_STEP * n + 24) / 2, L = -R;
  const fold = Math.min(R * 0.55, L + 96); // where the front leaf ends
  return {
    core: `M${L + 10} -22H${R - 34}C${R - 8} -22 ${R + 14} -8 ${R + 16} 4C${R + 14} 18 ${R - 8} 32 ${R - 34} 32H${L + 10}C${L - 6} 30 ${L - 6} -20 ${L + 10} -22Z`,
    coreShade: `M${R + 16} 4C${R + 14} 18 ${R - 8} 32 ${R - 34} 32H${L + 10}C${L + 4} 31 ${L} 26 ${L - 2} 18C${L + 30} 26 ${R - 50} 25 ${R - 34} 23C${R - 14} 20 ${R + 6} 12 ${R + 16} 4Z`,
    silk: `M${R + 8} 0C${R + 22} -12 ${R + 30} -8 ${R + 36} -18M${R + 10} 4C${R + 24} 2 ${R + 30} 8 ${R + 42} 0M${R + 8} 8C${R + 20} 12 ${R + 24} 22 ${R + 36} 20`,
    leaf: `M${L - 8} 14C${L - 34} -10 ${L - 26} -44 ${L + 6} -58C${L + 4} -40 ${L + 14} -24 ${L + 8} 4Z`,
    leafVein: `M${L - 6} 6C${L - 16} -14 ${L - 12} -32 ${L} -46`,
    husk: `M${L - 16} -4C${L - 18} 30 ${L + 4} 54 ${L + 40} 54C${(L + 60 + fold) / 2} 54 ${fold} 46 ${fold + 22} 26C${fold - 8} 34 ${L + 40} 30 ${L + 14} 10C${L + 6} 2 ${L - 6} -4 ${L - 16} -4Z`,
    huskShade: `M${L + 12} 46C${L + 40} 50 ${fold} 46 ${fold + 22} 26C${fold} 46 ${(L + 60 + fold) / 2} 54 ${L + 40} 54C${L + 28} 54 ${L + 19} 51 ${L + 12} 46Z`,
    stem: `M${L - 8} 22C${L - 22} 22 ${L - 38} 14 ${L - 38} 5C${L - 36} -3 ${L - 24} -3 ${L - 10} 2Z`,
  };
}
export const COB_PARTS = Object.keys(cobShape(1));

const cobBody = ({ color, mix }, d) => `
    <path class="silk" d="${d.silk}" fill="none" stroke="${color.tangerine.light}" stroke-width="5" stroke-linecap="round"/>
    <path class="stem" d="${d.stem}" fill="${color.lime.shade}"/>
    <path class="leaf" d="${d.leaf}" fill="${color.leaf.shade}"/>
    <path class="leafVein" d="${d.leafVein}" fill="none" stroke="${color.leaf.base}" stroke-width="5" stroke-linecap="round"/>
    <path class="core" d="${d.core}" fill="${mix(color.sun.light, color.sand.light, 0.55)}"/>
    <path class="coreShade" d="${d.coreShade}" fill="${mix(color.sun.light, color.sand.shade, 0.55)}"/>`;
const cobHusk = ({ color }, d) => `
    <path class="husk" d="${d.husk}" fill="${color.leaf.base}"/>
    <path class="huskShade" d="${d.huskShade}" fill="${color.leaf.shade}"/>`;

// Every cob is drawn with all its kernels; the tray shows as many as it needs.
export const cobSvg = (kit, n) => {
  const d = cobShape(n);
  return `<ellipse class="shade" cy="50" rx="${23 * n + 30}" ry="11" fill="${kit.color.ink.base}" opacity=".15" pointer-events="none"/>
    ${cobBody(kit, d)}
    <g pointer-events="none">${Array.from({ length: MAX_KERNELS }, () => `<g class="k">${kernelShape(kit.color.sun)}</g>`).join('')}</g>
    ${cobHusk(kit, d)}`;
};

export const coreSvg = ({ color }, n) => `
  <path d="${cobShape(n).core}" fill="${color.sand.base}"/>
  <path d="M${-23 * n + 8} -6H${23 * n - 8}M${-23 * n + 8} 14H${23 * n - 8}" stroke="${color.sand.shade}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>
  <path class="stem" d="${cobShape(n).stem}" fill="${color.lime.shade}"/>`;

export const GIANT = { step: 60, rows: [-44, 22] };
// Two rows of five. tones: one { base, shade } per kernel.
export const giantCobSvg = ({ color, mix }, tones) => `
  <ellipse class="shade" cx="10" cy="90" rx="190" ry="20" fill="${color.ink.base}" opacity=".15"/>
  <g class="roll">
    <path d="M176-20C200-44 214-34 226-58M182-8C206-14 218 2 238-12M178 4C200 12 206 32 230 28" fill="none" stroke="${color.tangerine.light}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-170 44C-196 42-222 24-220 6C-216-10-194-10-168 0Z" fill="${color.lime.shade}"/>
    <path d="M-168 26C-216-22-200-92-140-120C-142-86-122-54-134 8Z" fill="${color.leaf.shade}"/>
    <path d="M-164 8C-184-30-176-64-150-96" fill="none" stroke="${color.leaf.base}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-134-80H112C156-80 190-44 192-10C190 30 156 64 112 64H-134C-166 60-166-76-134-80Z" fill="${mix(color.sun.light, color.sand.light, 0.55)}"/>
    <path d="M192-10C190 30 156 64 112 64H-134C-146 62-152 48-156 34C-90 52 70 52 112 46C148 40 178 16 192-10Z" fill="${mix(color.sun.light, color.sand.shade, 0.55)}"/>
    ${GIANT.rows.map((y, row) => [0, 1, 2, 3, 4].map(i => `<g class="k" transform="translate(${(i - 2) * GIANT.step} ${y})"><g class="corn" transform="scale(1.22)">${kernelShape(tones[row * 5 + i])}</g></g>`).join('')).join('')}
    <path d="M-186-4C-190 62-140 104-70 104C-10 104 40 92 74 54C20 72-70 66-124 30C-142 18-164-4-186-4Z" fill="${color.leaf.base}"/>
    <path d="M-122 90C-60 98 20 90 74 54C40 92-10 104-70 104C-90 104-108 99-122 90Z" fill="${color.leaf.shade}"/>
  </g>`;

const disc = ([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const LOBES = [
  [[-11, -4, 12], [8, -9, 13], [-4, 9, 11], [13, 6, 10]],
  [[-12, 4, 11], [-2, -10, 13], [12, 2, 12], [1, 10, 9]],
  [[-13, -4, 10], [0, -10, 11], [13, -3, 10], [6, 9, 11], [-8, 8, 10]],
  [[-8, -10, 11], [9, -8, 11], [14, 6, 9], [-13, 6, 10], [1, 8, 11]],
];
const CREASES = ['M-2-15C4-11 1-5-5-5C-10-5-13-1-11 3', 'M4-3C-1-4-4 1-1 5C2 9 8 7 9 3', 'M-16 1C-12-2-7 0-7 5C-7 9-3 11 0 9', 'M-1-14C3-9 1-3-4-3C-9-3-11 1-9 5'];
const HULLS = [[14, 3], [-14, 7], [11, -8], [13, 9]];
export const POPCORN_SHAPES = LOBES.length;

export const creamOf = ({ color, mix }) => mix(color.snow.base, color.sand.light, 0.5);

export function popcornSvg({ color, mix }, shape = 0, tint) {
  const light = tint || creamOf({ color, mix });
  const shade = tint ? mix(tint, color.sand.shade, 0.55) : mix(color.sand.shade, color.sand.base, 0.25);
  const d = LOBES[shape].map(disc).join('');
  return `<g pointer-events="none"><path d="${d}" transform="translate(1.5 3.5)" fill="${shade}"/><path d="${d}" transform="translate(-.5 -1) scale(.96)" fill="${light}"/>
    <path d="${CREASES[shape]}" fill="none" stroke="${mix(light, shade, 0.6)}" stroke-width="3" stroke-linecap="round"/>
    <path transform="translate(${HULLS[shape]})" d="M-5-2C-2-5 4-4 5 1C2 4-4 3-5-2Z" fill="${color.sun.shade}"/></g>`;
}

export const crumbSvg = ({ color, mix }, tint) =>
  `<g pointer-events="none"><path d="${disc([-3, 0, 6])}${disc([4, -3, 6])}${disc([3, 4, 5])}" fill="${tint || creamOf({ color, mix })}"/></g>`;

// A heap or a layer of snow: lobes along the top, flat below. Used for the yard, roofs, fences and drifts.
export function lobedEdge(points, { r = 40 } = {}) {
  let d = '';
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const legs = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (r * 1.5)));
    for (let k = 1; k <= legs; k++) {
      const x = ax + ((bx - ax) * k) / legs, y = ay + ((by - ay) * k) / legs;
      const size = r * (0.86 + 0.24 * Math.abs(Math.sin(i * 7.3 + k * 2.1)));
      d += `A${size.toFixed(0)} ${size.toFixed(0)} 0 0 1 ${x.toFixed(0)} ${y.toFixed(0)}`;
    }
  }
  return `M${points[0].join(' ')}${d}`;
}
