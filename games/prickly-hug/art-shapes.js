// The shapes that get pulled out of Bubble: their outlines, their fabrics, and the holes they leave.

const f = v => Number(v.toFixed(1));

// A polygon whose corners are rounded by r.
function rounded(points, r) {
  const n = points.length;
  const towards = (a, b) => {
    const k = r / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `${f(a[0] + (b[0] - a[0]) * k)} ${f(a[1] + (b[1] - a[1]) * k)}`;
  };
  return `${points.map((p, i) => {
    const before = points[(i + n - 1) % n];
    const after = points[(i + 1) % n];
    return `${i ? 'L' : 'M'}${towards(p, before)}Q${p[0]} ${p[1]} ${towards(p, after)}`;
  }).join('')}Z`;
}

const box = (w, h, r = 12) => rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
const circle = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const dome = (w, h, r = 12) => {
  const x = w / 2, y = h / 2;
  return `M${-x + r} ${y}Q${-x} ${y} ${-x} ${y - r}A${x} ${h - r} 0 0 1 ${x} ${y - r}Q${x} ${y} ${x - r} ${y}Z`;
};

// `size` is the box around a shape. `middle` is its centre of gravity: a triangle's hangs lower than its box's.
export const SHAPES = {
  circle: { size: [150, 150], middle: 0, d: circle(75) },
  square: { size: [130, 130], middle: 0, d: box(130, 130) },
  triangle: { size: [164, 142], middle: 24, d: rounded([[0, -71], [82, 71], [-82, 71]], 14) },
  roof: { size: [170, 100], middle: 14, d: rounded([[0, -50], [85, 50], [-85, 50]], 12) },
  walls: { size: [130, 130], middle: 0, d: box(130, 130) },
  candy: { size: [140, 140], middle: 0, d: circle(70) },
  stick: { size: [46, 120], middle: 0, d: box(46, 120) },
  mushroomCap: { size: [180, 95], middle: 6, d: dome(180, 95) },
  stem: { size: [100, 100], middle: 0, d: box(100, 100) },
  fishBody: { size: [130, 130], middle: 0, d: circle(65) },
  tail: { size: [90, 120], middle: 0, d: rounded([[-45, 0], [45, -60], [45, 60]], 12) },
  scoop: { size: [150, 80], middle: 5, d: dome(150, 80) },
  cone: { size: [140, 130], middle: -16, d: rounded([[-70, -65], [70, -65], [0, 65]], 12) },
  pole: { size: [40, 180], middle: 0, d: box(40, 180) },
  cloth: { size: [120, 110], middle: 0, d: box(120, 110) },
  heart: { size: [172, 152], middle: -6, d: 'M8 70Q0 76-8 70C-34 52-86 20-86-26C-86-62-58-78-38-78C-18-78-7-65 0-52C7-65 18-78 38-78C58-78 86-62 86-26C86 20 34 52 8 70Z' },
};

// Two parts that make one picture: which shapes, and where they sit around the picture's centre.
export const PICTURES = {
  house: [{ shape: 'roof', x: 0, y: -70 }, { shape: 'walls', x: 0, y: 45 }],
  lollipop: [{ shape: 'candy', x: 0, y: -55 }, { shape: 'stick', x: 0, y: 70 }],
  mushroom: [{ shape: 'mushroomCap', x: 0, y: -50 }, { shape: 'stem', x: 0, y: 47 }],
  fish: [{ shape: 'fishBody', x: -35, y: 0 }, { shape: 'tail', x: 62, y: 0 }],
  icecream: [{ shape: 'scoop', x: 0, y: -62 }, { shape: 'cone', x: 0, y: 43 }],
  flag: [{ shape: 'pole', x: -70, y: 0 }, { shape: 'cloth', x: 10, y: -35 }],
};

// `trim` is what shows up on top of a print, where that isn't snow.
export const FABRICS = {
  sun: { base: 'sun', print: c => `<path d="M-10 50L50-10M-10 10L10-10M30 50L50 30" stroke="${c.sand.light}" stroke-width="13"/>` },
  coral: { base: 'coral', print: c => dots(c.sand.light, 7.5) },
  berry: { base: 'berry', print: c => tiny(HEART, c.sand.light, 0.24) },
  grape: { base: 'grape', print: c => tiny(STAR, c.sun.base, 0.29) },
  tangerine: { base: 'tangerine', print: c => `<path d="M-5 12L10 0L30 16L45 4M-5 32L10 20L30 36L45 24" transform="translate(0 4)" fill="none" stroke="${c.sun.light}" stroke-width="7" stroke-linejoin="round"/>` },
  lime: { base: 'lime', print: c => `<path d="M-10 10Q0-2 10 10T30 10T50 10M-10 30Q0 18 10 30T30 30T50 30" fill="none" stroke="${c.leaf.base}" stroke-width="7"/>` },
  sand: { base: 'sand', print: c => `<path d="M0 0H20V20H0ZM20 20H40V40H20Z" fill="${c.cocoa.light}"/>` },
  snow: { base: 'snow', trim: 'grape', print: c => `<path d="M10-5V45M30-5V45" stroke="${c.coral.base}" stroke-width="9"/>` },
};

const HEART = 'M0 36C-52 4-44-36-20-36C-8-36 0-26 0-20C0-26 8-36 20-36C44-36 52 4 0 36Z';
const STAR = 'M0-40L11-14L39-12L17 6L24 33L0 18L-24 33L-17 6L-39-12L-11-14Z';
const dots = (fill, r) => `<circle cx="10" cy="10" r="${r}" fill="${fill}"/><circle cx="30" cy="30" r="${r}" fill="${fill}"/>`;
const tiny = (d, fill, s) => [[10, 11], [30, 31]].map(([x, y]) => `<path d="${d}" fill="${fill}" transform="translate(${x} ${y}) scale(${s})"/>`).join('');

export const shapeDefs = ({ color }) => `
  ${Object.entries(FABRICS).map(([name, fabric]) => `
    <pattern id="prickly-hug-fabric-${name}" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="${color[fabric.base].base}"/>${fabric.print(color)}
    </pattern>`).join('')}
  ${Object.entries(SHAPES).map(([name, shape]) => `
    <clipPath id="prickly-hug-clip-${name}"><path d="${shape.d}"/></clipPath>`).join('')}
  ${Object.entries(PICTURES).map(([name, parts]) => `
    <clipPath id="prickly-hug-clip-${name}">${parts.map(p => `<path d="${SHAPES[p.shape].d}" transform="translate(${p.x} ${p.y})"/>`).join('')}</clipPath>`).join('')}`;

// A piece of cloth: thick darker edge at the lower right, print, a light corner, stitches.
// Bubble's own colour is its lining, seen for a moment while the piece flips over.
export function cloth({ color, mix }, shapeName, fabricName) {
  const { d } = SHAPES[shapeName];
  const lining = !fabricName;
  const tone = lining ? color.lagoon : color[FABRICS[fabricName].base];
  const edge = tone === color.snow ? color.stone.light : tone === color.sand ? color.sand.shade : tone.shade;
  return `
    <path d="${d}" fill="${edge}" transform="translate(3 5)"/>
    <path d="${d}" fill="${lining ? mix(tone.base, tone.light, 0.35) : `url(#prickly-hug-fabric-${fabricName})`}"/>
    <g clip-path="url(#prickly-hug-clip-${shapeName})" fill="none">
      <path d="${d}" stroke="${color.ink.base}" stroke-width="16" opacity=".16" transform="translate(-5 -6)"/>
      <path d="${d}" stroke="${color.snow.base}" stroke-width="10" opacity=".45" transform="translate(4 5)"/>
    </g>`;
}

// The end of the hook that skewers a hanging piece.
export const hookTip = ({ color }) => `
  <g class="tip">
    <ellipse cx="0" cy="2" rx="17" ry="8" fill="${color.ink.base}" opacity=".55"/>
    <path d="M-11 2C-10-14-10-30-5-44C6-32 11-16 11 2C6 6-6 6-11 2Z" fill="${color.sand.base}" stroke="${color.cocoa.light}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-6 0C-5-14-6-26-4-34" stroke="${color.sand.light}" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>`;

export const stitches = ({ color }, shapeName) =>
  `<path class="stitches" d="${SHAPES[shapeName].d}" pathLength="100" stroke-dasharray="0 100" fill="none" stroke="${color.snow.base}" stroke-width="7" stroke-linecap="round"/>`;

const STITCH = 2.2, GAP = 2.8;
// Shows the first part of the seam, as if a needle ran round the edge.
export const sewn = k => `${Array(Math.round((k * 100) / (STITCH + GAP))).fill(`${STITCH} ${GAP}`).join(' ')} 0 200`.trim();

// The hole left by `open`, the parts still missing. A whole picture (named by `picture`) is one
// unbroken hole: no line shows where its two parts meet, unless `seam` gives that away as a help.
export function hole({ color, mix }, open, { picture, seam } = {}) {
  const dark = mix(color.lagoon.shade, color.ink.base, 0.55);
  const deep = mix(color.lagoon.shade, color.ink.base, 0.8);
  const each = draw => open.map(p => `<g transform="translate(${p.x} ${p.y})">${draw(SHAPES[p.shape].d)}</g>`).join('');
  const inside = each(d => `<path d="${d}" fill="${dark}" stroke="${dark}" stroke-width="3" transform="translate(9 12)"/>`);
  const clip = name => `clip-path="url(#prickly-hug-clip-${name})"`;
  const [only] = open;
  return `
    <g fill="none">
      ${each(d => `<path d="${d}" stroke="${color.snow.base}" stroke-width="30" stroke-dasharray="7 15" opacity=".85"/>`)}
      ${each(d => `<path d="${d}" stroke="${color.lagoon.shade}" stroke-width="14"/>`)}
    </g>
    ${each(d => `<path d="${d}" fill="${deep}" stroke="${deep}" stroke-width="2"/>`)}
    ${open.length > 1
      ? `<g ${clip(picture)}>${inside}</g>`
      : `<g ${clip(only.shape)} transform="translate(${only.x} ${only.y})"><path d="${SHAPES[only.shape].d}" fill="${dark}" transform="translate(9 12)"/></g>`}
    ${seam && open.length > 1 ? each(d => `<path d="${d}" fill="none" stroke="${color.lagoon.light}" stroke-width="5" stroke-dasharray="12 11"/>`) : ''}`;
}

// Light around a hole, for a child who needs to be shown.
export const halo = ({ color }, open) => open.map(p => `<path d="${SHAPES[p.shape].d}" transform="translate(${p.x} ${p.y})" fill="none" stroke="${color.sun.light}" stroke-width="46" stroke-linejoin="round"/>`).join('');

// What makes a finished picture unmistakable: it pops up the moment the second part goes in.
// `parts` are its two pieces with their fabrics, so that it can stand out from the print it lies on.
const TOUCHES = {
  house: { on: 'roof', draw: ({ color }, trim) => `<path d="M-20 108V58C-20 34 20 34 20 58V108Z" fill="${color.cocoa.base}"/><circle cx="9" cy="78" r="5" fill="${color.sun.base}"/>
    <circle cy="-52" r="19" fill="${trim}"/><circle cy="-52" r="13" fill="${color.ocean.light}"/><path d="M0-68V-36M-16-52H16" stroke="${trim}" stroke-width="5"/>` },
  lollipop: { on: 'candy', draw: (_, trim) => `<path d="M0-55C10-66 24-54 16-42C4-24-28-34-28-58C-28-90 12-104 34-86" fill="none" stroke="${trim}" stroke-width="11" stroke-linecap="round"/>` },
  mushroom: { on: 'mushroomCap', draw: ({ art }, trim) => `<g fill="${trim}"><circle cx="-46" cy="-34" r="14"/><circle cx="2" cy="-66" r="17"/><circle cx="50" cy="-32" r="12"/></g>${art.eyes(0, 34, 40, 7)}${art.smile(0, 50, 20)}` },
  fish: { on: 'fishBody', draw: ({ color, art }, trim) => `${art.eyes(-62, -16, 0, 11)}<path d="M-86 14Q-74 26-60 16" fill="none" stroke="${color.ink.base}" stroke-width="7" stroke-linecap="round"/><path d="M-18 6Q0 20-14 36" fill="none" stroke="${trim}" stroke-width="9" stroke-linecap="round"/>` },
  // Cream stays white: it lies across both pieces, and never on two white ones.
  icecream: { on: 'scoop', draw: ({ color }) => `<path d="M-70-26C-70-12-52-12-50-24C-46-6-24-4-22-22C-18 0 8 0 10-22C14-6 36-6 38-24C42-10 68-12 70-26C40-36-40-36-70-26Z" fill="${color.snow.base}"/>
    <circle cy="-108" r="19" fill="${color.coral.shade}"/><circle cx="-2" cy="-110" r="16" fill="${color.coral.base}"/><circle cx="-7" cy="-116" r="5" fill="${color.coral.light}"/>` },
  flag: { on: 'cloth', draw: ({ color, art }, trim) => `<circle cx="-70" cy="-96" r="19" fill="${color.sun.shade}"/><circle cx="-72" cy="-98" r="16" fill="${color.sun.base}"/><g transform="translate(10 -35)">${art.heart(26, trim)}</g>` },
};

export function finishingTouch(kit, picture, parts) {
  const { on, draw } = TOUCHES[picture];
  const { fabric } = parts.find(part => part.shape === on);
  return draw(kit, kit.color[FABRICS[fabric].trim || 'snow'].base);
}

const corners = ([w, h]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: (x * w) / 2, y: (y * h) / 2, angle: (Math.atan2(y, x) * 180) / Math.PI }));
const TIPS = [{ x: 0, y: -64, angle: -90 }, { x: -76, y: 66, angle: 150 }, { x: 76, y: 66, angle: 30 }];
const SIDES = [-90, 0, 90, 180].map(angle => ({ x: Math.cos((angle * Math.PI) / 180) * 70, y: Math.sin((angle * Math.PI) / 180) * 70, angle }));

// Where the air squirts out when `piece` lies on `hole`: exactly where the piece doesn't cover it.
export function jets(holeShape, pieceShape) {
  if (holeShape === 'circle') return pieceShape === 'square' ? SIDES : [{ x: -55, y: -50, angle: -140 }, { x: 55, y: -50, angle: -40 }, { x: 0, y: 72, angle: 90 }];
  if (holeShape === 'triangle') return TIPS;
  const all = corners(SHAPES[holeShape].size);
  return holeShape === 'square' && pieceShape === 'triangle' ? all.slice(0, 2) : all;
}

// A curl of air blowing out of a hole; hole.js slides three of them outwards.
export const curl = ({ color }) =>
  `<path class="curl" d="M0 0C14-13 28-13 42 0S70 13 84 0C96-12 112-10 112 2C112 12 98 12 98 3" fill="none" stroke="${color.snow.base}" stroke-width="9" stroke-linecap="round"/>`;
