// Magnus the bear: a huge pear with a cold. Centred on 0,0, feet on y 178. He faces right.
import { drawFlat, drawSolid, limb, shape, stroke } from './drawing.js';

export const BEAR_FEET = 178;
export const NOSE = { x: 32, y: -54 };
export const BOTTLE_TOP = -238;

const ear = (x, fur, pink) => shape(
  `M${x - 34}-128C${x - 36}-156 ${x - 18}-170 ${x}-170C${x + 18}-170 ${x + 36}-156 ${x + 34}-128C${x + 30}-104 ${x - 30}-104 ${x - 34}-128Z`,
  fur, { depth: 7, inlay: `<ellipse cx="${x - 1}" cy="-134" rx="17" ry="19" fill="${pink}"/>` });

// Seen from below, like a teddy bear sitting with its soles out.
const foot = (x, fur, pad) => shape(
  `M${x - 46} 140C${x - 46} 112 ${x - 26} 98 ${x} 98C${x + 26} 98 ${x + 46} 112 ${x + 46} 140C${x + 46} 166 ${x + 28} 178 ${x} 178C${x - 28} 178 ${x - 46} 166 ${x - 46} 140Z`,
  fur, { depth: 7, inlay: `<ellipse cx="${x - 1}" cy="150" rx="22" ry="17" fill="${pad}"/><g fill="${pad}"><circle cx="${x - 25}" cy="126" r="8"/><circle cx="${x - 1}" cy="117" r="8.5"/><circle cx="${x + 23}" cy="126" r="8"/></g>` });

function groups({ color, art, mix }) {
  const fur = color.cocoa;
  const pad = mix(fur.light, color.sand.base, 0.4);
  const rubber = color.berry;
  const ribbon = color.lagoon;
  return [
    { name: 'body', parts: [
      shape('M0-30C64-30 98 10 116 62C138 128 92 176 0 176C-92 176-138 128-116 62C-98 10-64-30 0-30Z', fur, {
        depth: 18, inlay: `<ellipse cx="4" cy="98" rx="76" ry="70" fill="${mix(fur.light, color.sand.base, 0.25)}"/><path d="M-112 74C-98 20-64-14-20-18C-58 8-80 44-84 96Z" fill="${fur.light}" opacity=".45"/>`,
      }),
    ] },
    { name: 'legL', pivot: [-60, 100], parts: [foot(-74, fur, pad)] },
    { name: 'legR', pivot: [60, 100], parts: [foot(74, fur, pad)] },
    { name: 'armL', pivot: [-88, 42], parts: [limb('M-88 42C-112 66-118 92-112 118', 50, fur)] },
    { name: 'armR', pivot: [88, 42], parts: [limb('M88 42C112 66 118 92 112 118', 50, fur)] },
    { name: 'neck', parts: [], marks: scarfTail(color) + neckband(color) },
    { name: 'headpiece', pivot: [0, -6], parts: [
      ear(-74, fur, color.coral.light), ear(74, fur, color.coral.light),
      shape('M-102-62C-104-118-60-158 0-158C60-158 104-118 102-62C100-10 58 18 0 18C-58 18-100-10-102-62Z', fur, {
        depth: 14, inlay: `<path d="M-96-70C-92-116-54-148-6-150C-46-134-70-106-74-62Z" fill="${fur.light}" opacity=".6"/>`,
      }),
      shape('M-32-34C-34-68-4-82 28-82C62-82 88-66 86-34C84-4 58 8 26 8C-6 8-30-6-32-34Z', color.sand, { depth: 8 }),
    ], marks: stroke('M-10 22C-84-6-104-60-82-111C-40-140 40-140 80-111C104-60 88-8 10 22', 9, ribbon.base) },
    { name: 'bottle', pivot: [0, -138], parts: [
      shape('M-17-212L-14-232H14L17-212Z', rubber, { depth: 4 }),
      shape('M-46-196C-46-212-34-218-16-218H16C34-218 46-212 46-196V-156C46-138 30-134 0-134C-30-134-46-138-46-156Z', rubber, {
        depth: 8, inlay: stroke('M-26-204V-146M-9-206V-144M9-206V-144M26-204V-146', 5, rubber.shade, ' opacity=".6"') + `<path d="M-42-190C-42-206-34-212-18-214C-30-204-34-190-34-170Z" fill="${rubber.light}"/>`,
      }),
      shape('M-20-240C-20-246 20-246 20-240V-232C20-227-20-227-20-232Z', { base: color.stone.light, shade: color.stone.base }, { depth: 3 }),
      shape('M-11-250C-11-255 11-255 11-250V-243H-11Z', { base: color.stone.base, shade: color.stone.shade }, { depth: 3 }),
    ], marks: '' },
    { name: 'features', pivot: [0, -6], parts: [], marks: `<g class="face"></g>
      <g class="nose"><circle class="glow" cx="${NOSE.x}" cy="${NOSE.y}" r="50" fill="${color.coral.light}" opacity="0"/>
        <ellipse cx="${NOSE.x}" cy="${NOSE.y}" rx="33" ry="28" fill="${color.coral.shade}"/>
        <ellipse cx="${NOSE.x - 3}" cy="${NOSE.y - 3}" rx="29" ry="24" fill="${color.coral.base}"/>
        <ellipse cx="${NOSE.x - 12}" cy="${NOSE.y - 13}" rx="10" ry="6" fill="#fff" opacity=".8" transform="rotate(-24 ${NOSE.x - 12} ${NOSE.y - 13})"/></g>
      <g fill="${ribbon.base}"><path d="M80-112C88-136 110-134 106-118C104-108 90-106 80-112Z"/><path d="M80-112C98-110 108-92 96-86C86-84 80-98 80-112Z"/></g><circle cx="82" cy="-112" r="8" fill="${ribbon.shade}"/>` },
  ];
}

const STRIPES = 7;
function neckband({ sun, ocean }) {
  const band = i => {
    const at = t => [(-78 + 156 * t), 10 + Math.sin(Math.PI * t) * 26];
    const [x1, y1] = at(i / STRIPES), [x2, y2] = at((i + 1) / STRIPES);
    return `<path d="M${x1} ${y1 - 20}L${x2 + 0.6} ${y2 - 20}V${y2 + 18}L${x1} ${y1 + 18}Z" fill="${(i % 2 ? ocean : sun).base}"/>` +
      `<path d="M${x1} ${y1 + 8}L${x2 + 0.6} ${y2 + 8}V${y2 + 18}L${x1} ${y1 + 18}Z" fill="${(i % 2 ? ocean : sun).shade}"/>`;
  };
  return Array.from({ length: STRIPES }, (_, i) => band(i)).join('');
}

// --- the scarf's long tail, redrawn as it blows ---
const SEGMENTS = 7;
const LENGTH = 38;
// Straight down to the grass, then along it.
const HANGING = [1.7, 1.62, 1.58, 1.5, 0.5, 0.1, 0.02];

function scarfTail({ sun, ocean, ink }) {
  const pieces = HANGING.map((_, i) => `<path class="scarf-piece" fill="${(i % 2 ? sun : ocean).base}"/>`).join('');
  return `${pieces}<path class="scarf-shade" fill="${ink.base}" opacity=".16"/>` +
    `<path class="scarf-fringe" fill="none" stroke="${sun.base}" stroke-width="7" stroke-linecap="round"/>`;
}

// The whole scarf on its own: a striped ribbon along a curve. at(t) gives its middle line.
export function ribbon({ color }, at, n = 22, half = 24) {
  const end = (t, dir) => { const p = at(t); return [-0.75, -0.25, 0.25, 0.75].map(k => `M${p.x.toFixed(1)} ${(p.y + half * k).toFixed(1)}h${16 * dir}`).join(''); };
  let out = stroke(end(0, -1) + end(1, 1), 7, color.sun.base);
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i / n), at((i + 1) / n + 0.004)];
    const tone = (i >> 1) % 2 ? color.sun : color.ocean;
    out += `<path d="M${a.x.toFixed(1)} ${(a.y - half).toFixed(1)}L${b.x.toFixed(1)} ${(b.y - half).toFixed(1)}V${(b.y + half).toFixed(1)}L${a.x.toFixed(1)} ${(a.y + half).toFixed(1)}Z" fill="${tone.base}"/>` +
      `<path d="M${a.x.toFixed(1)} ${(a.y + half * 0.5).toFixed(1)}L${b.x.toFixed(1)} ${(b.y + half * 0.5).toFixed(1)}V${(b.y + half).toFixed(1)}L${a.x.toFixed(1)} ${(a.y + half).toFixed(1)}Z" fill="${tone.shade}"/>`;
  }
  return out;
}

// wind: 0 hangs to the ground, 1 streams out flat to the right. aloft: he floats head down, so it hangs past his face.
export function scarfShape(wind, t, aloft) {
  const points = [{ x: 54, y: 24 }];
  const normals = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const wave = Math.sin(t / (wind > 0.3 ? 70 : 620) - i * 0.9) * (0.03 + 0.03 * i) * (0.6 + 1.6 * wind);
    const a = (1 - wind) * (aloft ? -0.6 - 0.25 * i : HANGING[i]) + wave;
    const p = points[i];
    points.push({ x: p.x + Math.cos(a) * LENGTH, y: p.y + Math.sin(a) * LENGTH });
    normals.push({ x: -Math.sin(a) * 18, y: Math.cos(a) * 18 });
  }
  const edge = (i, side) => {
    const n = normals[Math.min(i, SEGMENTS - 1)], m = normals[Math.max(0, i - 1)];
    return `${(points[i].x + side * (n.x + m.x) / 2).toFixed(1)} ${(points[i].y + side * (n.y + m.y) / 2).toFixed(1)}`;
  };
  const strip = (from, to) => normals.map((_, i) => `M${edge(i, from)}L${edge(i + 1, from)}L${edge(i + 1, to)}L${edge(i, to)}Z`);
  const end = points[SEGMENTS], n = normals[SEGMENTS - 1];
  const fringe = [-0.8, -0.27, 0.27, 0.8].map(s => {
    const x = end.x + n.x * s, y = end.y + n.y * s;
    return `M${x.toFixed(1)} ${y.toFixed(1)}l${(n.y * 0.7).toFixed(1)} ${(-n.x * 0.7).toFixed(1)}`;
  }).join('');
  return { pieces: strip(-1, 1), shade: strip(wind > 0.3 ? 0.45 : -0.45, wind > 0.3 ? 1 : -1).join(''), fringe };
}

// --- his face ---
const brows = (ink, lift, tilt) => stroke(`M-60 ${-116 - lift + tilt}Q-48 ${-128 - lift} -32 ${-126 - lift - tilt}M40 ${-126 - lift - tilt}Q56 ${-128 - lift} 68 ${-116 - lift + tilt}`, 8, ink);
const squeezed = ink => stroke('M-58-108L-36-98L-58-88M68-108L46-98L68-88', 7, ink);
const tear = blue => `<g class="tear"><path d="M-54-80C-40-62-36-52-46-44C-58-36-72-46-68-60C-66-68-58-72-54-80Z" fill="${blue}"/><path d="M-60-60C-62-54-58-48-54-48" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;

const FACES = {
  idle: k => k.eyes({ look: [0.2, 0.3] }) + brows(k.ink, 0, 4) + k.mouth('M10-8Q20-16 30-10Q40-4 48-10'),
  happy: k => k.art.eyes(4, -98, 100, 15, { happy: true }) + k.art.cheeks(6, -66, 156, 16) + k.art.smile(30, -22, 52, { open: true }),
  sorry: k => k.eyes({ look: [0, 0.4] }, 17) + brows(k.ink, 4, 7) + tear(k.color.ocean.light) + k.mouth('M12-2Q30-20 48-2'),
  up: k => k.eyes({ look: [0.3, -0.9] }) + brows(k.ink, 6, 3) + k.mouth('M16-6Q30-16 44-6'),
  wide: k => k.eyes({ look: [0, 0] }, 18) + brows(k.ink, 12, 2) + k.hole(12, 10),
  aah1: k => k.eyes({ look: [0.4, -0.4], lid: 0.45 }) + brows(k.ink, 2, 6) + k.hole(13, 10),
  aah2: k => squeezed(k.ink) + brows(k.ink, 4, 6) + k.hole(18, 15),
  aah3: k => squeezed(k.ink) + brows(k.ink, 9, 7) + k.hole(24, 21),
  peek: k => `<g transform="translate(54 -98)">${k.art.eyes(0, 0, 0, 14, { look: [0, 0.8], lid: 0.3 })}</g>` + stroke('M-58-108L-36-98L-58-88', 7, k.ink) + brows(k.ink, 9, 7) + k.hole(24, 21),
  choo: k => squeezed(k.ink) + brows(k.ink, -4, -4) + k.hole(27, 14),
};

export function face(kit, mood) {
  const { art, color } = kit;
  const ink = color.ink.base;
  return FACES[mood]({
    art, color, ink,
    eyes: (opts, r = 14) => art.eyes(4, -98, 100, r, opts),
    mouth: d => stroke(d, 6, ink),
    hole: (rx, ry) => `<ellipse cx="30" cy="${-20 + ry * 0.35}" rx="${rx}" ry="${ry}" fill="${color.ink.shade}"/><ellipse cx="30" cy="${-20 + ry * 0.9}" rx="${rx * 0.55}" ry="${ry * 0.42}" fill="${color.coral.base}"/>`,
  });
}

export const drawMagnus = kit => drawSolid(groups(kit), 'bear');
// The bottle on its own, standing on 0,0.
export const drawBottle = kit => `<g transform="translate(0 134)">${drawSolid(groups(kit).filter(g => g.name === 'bottle'), 'flying')}</g>`;
export const drawBearSilhouette = (kit, fill) => drawFlat(groups(kit), fill);
export const BEAR_GOO = { eyes: [4, -92], gap: 84, r: 20, gloss: 'M-92 60C-82 30-68 8-44-4' };
