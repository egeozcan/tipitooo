// The coats: their outline as path data, the patterns on them, sleeves, buttons and thread.
import { art, color, mix, crescent, uid, at, mirror, line, oval, detail } from './art-base.js';

// Heights run from the collar (negative) down to the hem, in tower units. `half` is the outline: [height, half width].
export const SMALL = {
  top: -340, bottom: -50, radius: 25, spread: 156,
  buttons: [-262, -200, -138, -76],
  holes: [-231, -169, -107],
  half: [[-340, 60], [-324, 100], [-302, 128], [-258, 144], [-200, 140], [-128, 166], [-80, 168], [-50, 162]],
  shoulder: { x: 112, y: -298 },
  rest: { x: 196, y: -128 },
};
export const BIG = {
  top: -700, bottom: -50, radius: 40, spread: 170,
  buttons: [-590, -440, -290, -140],
  holes: [-515, -365, -215],
  half: [[-700, 40], [-684, 62], [-650, 84], [-560, 84], [-470, 110], [-400, 140], [-330, 134], [-262, 152], [-196, 142], [-124, 172], [-80, 176], [-50, 169]],
  shoulder: { x: 82, y: -640 },
  rest: { x: 205, y: -300 },
};

const n = v => v.toFixed(1);

// A smooth line through points, as cubic segments (Catmull-Rom).
function through(pts) {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}

// Where the front edges are held: collar, the four buttons with the holes between them, and the hem.
export const gapHeights = spec => [spec.top, spec.buttons[0], spec.holes[0], spec.buttons[1], spec.holes[1], spec.buttons[2], spec.holes[2], spec.buttons[3], spec.bottom];

// gaps: one per gapHeights; lean(y): sideways offset at a height; puff: 1 = normal; rise: lifts the collar over a head.
export function coatOutline(spec, { gaps, lean = () => 0, puff = 1, rise = 0, bulge = () => 0 }) {
  const heights = gapHeights(spec);
  const lift = y => (y === spec.top ? y - rise : y);
  const open = Math.max(0, gaps[4]) / spec.spread;
  const panel = side => {
    const edge = heights.map((y, i) => [lean(y) + (side * Math.max(0, gaps[i])) / 2, lift(y)]);
    const seam = spec.half.map(([y, w]) => [lean(y) + side * (w * puff + open * 12 + (y === spec.top ? rise * 0.25 : 0) + bulge(y, side)), y - (y < spec.shoulder.y ? rise : 0)]);
    const hem = edge[edge.length - 1], corner = seam[seam.length - 1];
    return {
      seam: [...seam],
      d: `M${n(edge[0][0])} ${n(edge[0][1])}${through(edge)}Q${n((hem[0] + corner[0]) / 2)} ${n(spec.bottom + 12)} ${n(corner[0])} ${n(corner[1])}${through(seam.reverse())}Z`,
      edge: `M${n(edge[0][0])} ${n(edge[0][1])}${through(edge)}`,
    };
  };
  const left = panel(-1), right = panel(1);
  // The inside of the coat, seen through every gap.
  const start = left.seam[0];
  const back = `M${n(start[0])} ${n(start[1])}${through(left.seam)}L${n(right.seam[right.seam.length - 1][0])} ${n(spec.bottom)}${through([...right.seam].reverse())}Z`;
  return { left, right, back };
}

const motif = {
  stars: () => art.star(43),
  moons: () => `<path d="M14-46C-26-50-50-22-46 8C-42 40-8 56 26 40C38 34 44 26 46 20C20 28-4 16-8-8C-11-26 0-40 14-46Z" fill="${color.sun.shade}"/><path d="M12-48C-27-52-51-23-48 6C-44 38-12 52 22 38C34 32 40 26 42 18C16 24-4 12-9-10C-12-28-2-42 12-48Z" fill="${color.sun.base}"/>`,
};
const SPOTS = [[-88, -262], [-104, -92], [86, -208], [92, -72], [-22, -158], [150, -300]];
const florist = pattern => (pattern === 'spots'
  ? SPOTS.map(([x, y]) => detail(x, y, oval(0, 0, 49, 49, '#fff'))).join('')
  : [-150, -50, 50, 150].map(x => detail(x, -180, `<rect x="-25" y="-240" width="50" height="480" fill="#fff"/>`)).join(''));

const pocket = x => at(x, -118, `<path d="M-34-26H34V16Q34 32 18 32H-18Q-34 32-34 16Z" fill="${color.lagoon.base}"/><path d="M-34-26H34V-10H-34Z" fill="${color.lagoon.light}"/>`);

export const COATS = {
  baker: () => ({
    c: { base: '#FFFFFF', shade: '#C9D5EC', light: '#FFFFFF' }, cuff: color.lagoon.light, lining: '#7C86B0',
    inside: `<rect x="-220" y="-196" width="440" height="20" fill="${color.lagoon.light}"/>${pocket(-92)}${pocket(92)}`,
    collar: color.lagoon.base,
  }),
  driver: () => ({
    c: color.ocean, cuff: color.sun.base, lining: '#1B3F86',
    inside: `<rect x="-220" y="-66" width="440" height="13" fill="${color.sun.base}"/>` +
      mirror(at(-88, -232, `<path d="M-28-14H28V0H-28Z" fill="${color.ocean.shade}"/>${oval(0, 8, 6, 6, color.sun.base)}`)) + mirror(at(-92, -124, `<path d="M-32-14H32V2H-32Z" fill="${color.ocean.shade}"/>${oval(0, 10, 6, 6, color.sun.base)}`)),
    collar: color.ocean.shade,
  }),
  florist: ({ pattern }) => ({ c: color.leaf, cuff: '#fff', lining: '#1A5F33', inside: florist(pattern), collar: color.berry.base }),
  band: ({ motif: m }) => ({
    c: color.coral, cuff: color.sun.base, lining: '#8E1F33',
    inside: [[-88, -246], [88, -246], [-92, -112], [92, -112]].map(([x, y]) => detail(x, y, motif[m]())).join(''),
    collar: color.sun.shade, epaulettes: true,
  }),
};

// Sewn from bands of all the coats of the day.
export function bigCoatStyle({ pattern, motif: m }) {
  const band = (y, h, c) => `<rect x="-260" y="${y}" width="520" height="${h}" fill="${c}"/>`;
  const seam = y => line(`M-240 ${y}H240`, '#fff', 5, 'stroke-dasharray="16 14" opacity=".8"');
  return {
    c: { base: '#FFFFFF', shade: '#C9D5EC', light: '#FFFFFF' }, cuff: color.sun.base, lining: '#4B3F86', collar: color.lagoon.base,
    inside: band(-540, 176, color.ocean.base) + band(-364, 170, color.leaf.base) + band(-194, 240, color.coral.base) +
      `<svg x="-260" y="-364" width="520" height="170" viewBox="-260 -170 520 170">${florist(pattern)}</svg>` +
      at(0, -84, [-98, 98].map(x => at(x, 0, motif[m]())).join('')) + mirror(at(-54, -600, oval(0, 0, 13, 13, color.lagoon.light))) + seam(-540) + seam(-364) + seam(-194),
  };
}

// One panel of cloth. The live coat rewrites every `d` in here while it moves; `side` is l or r.
function panel(side, { d, edge }, style) {
  const id = uid();
  return `<g class="panel-${side}"><clipPath id="${id}"><path class="shape" d="${d}"/></clipPath><g clip-path="url(#${id})">
    <path class="shape" d="${d}" fill="${style.c.base}"/><g class="pattern">${style.inside}</g>
    <path class="crescent" d="${crescent(d)}" fill-rule="evenodd" fill="${color.ink.base}" opacity=".17" transform="translate(-12 -9)"/>
    <path class="crescent" d="${crescent(d)}" fill-rule="evenodd" fill="#fff" opacity=".32" transform="translate(6 6)"/>
    <path class="edge" d="${edge}" fill="none" stroke="${mix(style.c.shade, color.ink.base, 0.22)}" stroke-width="7"/></g></g>`;
}
export const panels = (outline, style) => panel('l', outline.left, style) + panel('r', outline.right, style);

// Two rounded flaps that lie on the shoulders, drawn around the middle of the collar at 0,0.
export const collar = style => mirror(`<g><path d="M-1 26C-26 44-66 50-92 34C-98 14-88-14-62-22C-46-10-20-5-1-5Z" fill="${mix(style.collar, color.ink.base, 0.2)}"/>
  <path d="M-3 17C-28 36-64 42-88 28C-92 12-84-14-62-22C-46-10-22-5-3-5Z" fill="${style.collar}"/></g>`);

export const button = (r = 25) => `<g transform="scale(${r / 25})">${oval(1.5, 3, 25, 25, '#C77B0C')}${oval(0, 0, 25, 25, color.sun.shade)}${oval(-1, -1.5, 22, 22, color.sun.base)}${oval(0, 0, 16, 16, color.sun.shade)}${oval(0.8, 1, 14.5, 14.5, '#FFD766')}
  <path d="${art.starPath(9.5, 0.5)}" fill="${color.sun.shade}" stroke="${color.sun.shade}" stroke-width="3" stroke-linejoin="round"/>${line('M-17-9A19 19 0 0 1-6-18', '#FFF3C4', 4)}</g>`;

export const thread = () => line('M-3-4C6-10 10 0 2 3C-8 7-4 17 6 14C14 12 14 22 8 26', color.sun.shade, 4) + line('M-6 2C-14 4-14 12-8 16', color.sun.shade, 4);

const epaulette = side => at(side * 112, -312, `<g transform="scale(${side} 1)"><path d="M-34-8C-10-24 22-20 34 4C24 10-20 10-34 8Z" fill="${color.sun.base}"/>${line('M-22 10V26M-8 11V30M6 11V32M20 9V30M32 6V24', color.sun.shade, 8)}</g>`);

// A sleeve as stacked strokes from the shoulder to the hand; the live coat rewrites the path data.
export function sleeve(side, d, style, cuffAt = '') {
  return `<g class="sleeve-${side}"><path class="arm" d="${d}" fill="none" stroke="${mix(style.c.shade, color.ink.base, 0.1)}" stroke-width="60" stroke-linecap="round"/>
    <path class="arm" d="${d}" fill="none" stroke="${style.c.base === '#FFFFFF' ? '#F4F7FD' : mix(style.c.base, style.c.shade, 0.25)}" stroke-width="47" stroke-linecap="round" transform="translate(-4 -5)"/>
    <path class="arm" d="${d}" fill="none" stroke="${style.c.light}" stroke-width="9" stroke-linecap="round" transform="translate(-20 -12)" opacity=".8"/>
    <g class="cuff" ${cuffAt}><path d="M-34-6C-12 0 12 0 34-6Q39 14 35 31C12 38-12 38-35 31Q-39 14-34-6Z" fill="${style.cuff}"/><path d="M12-1C20-2 28-4 34-6Q39 14 35 31C28 34 20 35 13 36Q19 18 12-1Z" fill="${color.ink.base}" opacity=".15"/></g></g>`;
}

export const epaulettes = style => (style.epaulettes ? epaulette(-1) + epaulette(1) : '');

const SHUT = [0, 0, 0, 0, 0, 0, 0, 0, 0];
const hanger = top => `<g class="hanger">${line(`M0 ${top - 6}V${top - 26}C0 ${top - 38} 18 ${top - 36} 18 ${top - 50}C18 ${top - 66}-8 ${top - 68}-10 ${top - 52}`, color.stone.shade, 9)}${line(`M-84 ${top + 34}L0 ${top - 4}L84 ${top + 34}`, color.cocoa.light, 14)}</g>`;

// A still picture of a buttoned coat: for the peg, the dream, the bubbles and the side by side.
export function coatPicture(kind, options = {}, { hang = false, arms = true } = {}) {
  const style = COATS[kind](options);
  const { x, y } = SMALL.shoulder;
  const arm = s => `M${s * x} ${y}Q${s * 186} ${y + 60} ${s * 178} ${y + 150}`;
  const cuffAt = s => `transform="translate(${s * 178} ${y + 150}) rotate(${s * 5})"`;
  return (hang ? hanger(SMALL.top) : '') + (arms ? sleeve('l', arm(-1), style, cuffAt(-1)) + sleeve('r', arm(1), style, cuffAt(1)) : '') +
    panels(coatOutline(SMALL, { gaps: SHUT }), style) + at(0, SMALL.top + 5, collar(style)) + epaulettes(style);
}

