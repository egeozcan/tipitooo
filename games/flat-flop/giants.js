// The three giant pictures the whole shoal swims together into. A layout is a list, drawn in order:
// { who, x, y, angle (degrees), scale } for fish and guests, { who: 'eel', through, width } for Shush. `plain`
// shows a fish's unpainted back, `dim` darkens it, `beak` is Tiny as a beak, `eye` puts one giant eye there.
// `moves` are numbers between 0 and 1 that bend the picture when Pinch does something.

// How many fish of each outline a giant needs; forty in all.
export const FISH_FOR = {
  pinch: { round: 24, long: 16 },
  cupcake: { round: 13, long: 27 },
  tipi: { tall: 33, long: 7 },
};

const DEG = 180 / Math.PI;
export const PLAIN = '#FFF4D2'; // paper without paint
const fish = (who, scale, x, y, angle = 0, more) => ({ who, scale, x, y, angle, ...more });

// A crab as big as the sheet. Her claws lift and clack.
function pinch({ left = 0, right = 0, clack = 0 }) {
  const list = [];
  for (const side of [-1, 1]) {
    const lift = (side < 0 ? left : right) * 50, open = 56 - clack * 48;
    for (const [x0, y0, x1, y1] of [[220, 60, 320, 90], [235, 110, 335, 170], [215, 155, 300, 240]]) {
      const angle = Math.atan2(y1 - y0, side * (x1 - x0)) * DEG;
      for (const k of [0.2, 0.85]) list.push(fish('long', 0.55, side * (x0 + (x1 - x0) * k), y0 + (y1 - y0) * k, angle));
    }
    for (const k of [0, 0.5, 1]) list.push(fish('round', 0.6, side * (240 + 50 * k), -20 - (80 + lift) * k, side < 0 ? -110 : -70));
    for (let i = 0; i < 9; i++) {
      const a = (-90 + open / 2 + ((360 - open) * i) / 8) / DEG;
      list.push(fish('round', 0.55, side * 305 + 83 * Math.cos(a), -195 - lift + 72 * Math.sin(a), a * DEG + 90));
    }
    list.push(fish('long', 0.5, side * 75, -95, -90), fish('long', 0.5, side * 97, -157, -90));
  }
  list.push(
    fish('tiny', 0.8, -60, 60),
    { who: 'eel', through: [[-115, 65], [0, 118], [115, 65]], width: 40 },
    fish('star0', 1.1, -110, -215, 0, { eye: 30 }), fish('star1', 1.1, 110, -215, 0, { eye: 30 }),
    fish('star2', 0.5, -175, 40), fish('star3', 0.5, 175, 40),
    fish('flop', 0.55, 0, -110, 0), fish('star4', 0.42, -4, -180),
  );
  return list.map(p => shrink(p, 0.92));
}

const shrink = (p, k) => (p.through
  ? { ...p, through: p.through.map(([x, y]) => [x * k, y * k]), width: p.width * k }
  : { ...p, x: p.x * k, y: p.y * k, scale: p.scale * k, eye: p.eye && p.eye * k });

// A cupcake with Flop for a flame. Whatever is about to be bitten darts aside.
function cupcake({ biteLeft = 0, biteRight = 0, dark = 0 }) {
  const light = Math.max(0, 1 - dark);
  const list = [fish('flop', 0.4, 0, -318 + dark * 40, -90, { fat: 0.14 + light * 0.86, glow: light })];
  list.push(...[-240, -195, -150].map(y => fish('round', 0.6, 0, y, -90)));
  list.push({ who: 'eel', through: [[-120, -80], [0, -125], [120, -80]], width: 84 });
  for (let row = 2; row >= 0; row--) {
    for (let i = 0; i < 9; i++) {
      const q = -1 + i / 4;
      list.push(fish('long', 0.66, q * (160 + 28 * row), 322 - 78 * row, -90 + 13 * q));
    }
  }
  list.push(fish('tiny', 0.8, -60, 30));
  for (let i = 0; i < 10; i++) {
    const x = -243 + 54 * i;
    list.push(fish('round', 0.55, x, 118 + 20 * (1 - (x / 243) ** 2)));
  }
  [[-160, -5], [-60, 40], [65, -15], [170, 20], [-15, -105]].forEach(([x, y], i) => list.push(fish(`star${i}`, 0.55, x, y, i * 20)));
  return list.map(p => dodge(dodge(p, -245, 170, biteLeft), 245, 170, biteRight));
}

// Leaves a round gap of 130 about (x, y).
function dodge(p, x, y, k) {
  if (!k || p.through || p.who === 'tiny') return p;
  const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
  if (d > 135) return p;
  const push = (135 - d) * k, inwards = x < 0 ? 1 : -1;
  return { ...p, x: p.x + inwards * push * 0.8 + (dx / d) * push * 0.3, y: p.y + (dy / d) * push * 0.5, angle: p.angle + inwards * k * 40 };
}

// Tipi himself, with the outlines of the Tipi who talks in every game, so that a child knows him at once: a dark
// back, a pale bib, a tuft, and a beak like no other. His beak opens; at the last toot he puffs apart.
const TIPI = { size: 2.95, x: -74, y: 32 }; // from his own drawing to the sheet
const onTipi = d => {
  const path = new Path2D();
  path.addPath(new Path2D(d), new DOMMatrix([TIPI.size, 0, 0, TIPI.size, TIPI.x, TIPI.y]));
  return path;
};
const at = (x, y) => [x * TIPI.size + TIPI.x, y * TIPI.size + TIPI.y];

// The paper that his fish lie on, which makes one outline of them all: what shows between them is dark on his back
// and pale on his bib.
const tipiPaper = () => [
  { path: onTipi('M-62 26C-62-6-58-18-48-32C-60-76-32-108 2-108C40-108 60-76 52-40C48-22 56-4 56 24C56 70 32 96-4 96C-40 96-62 70-62 26Z'), fill: '#3D3478' },
  { path: onTipi('M-14-20C-18 20-12 74 14 82C40 74 56 54 56 24C56 0 50-14 50-26Z'), fill: PLAIN },
];

// His upper beak is a piece of Tiny, cut to shape: hooked, with a dark tip and a shine along the top.
// The parts are in Tipi's own units about the middle of the beak.
const BEAK_MIDDLE = [85, -62], HINGE = [30, -45];
export const BEAK = {
  size: TIPI.size,
  box: { left: -210, top: -165, w: 420, h: 330 },
  outline: 'M-61-18C-25-48 43-40 57 14C62 36 47 50 37 46C27 20-13 16-59 28Z',
  tip: 'M27-40C48-24 56-8 60 14C66 38 47 54 35 50C32 36 28 30 13 25C24 10 30-14 27-40Z',
  shine: 'M-52-18C-27-38 4-39 22-32C4-30-26-24-54-6Z',
  nostril: 'M-44-6Q-38-13-30-13',
};

// Rows of fish with their noses up lie on each other like feathers.
const ROWS = [
  [258, 3, 78], [200, 4, 110], [138, 4, 122], [76, 4, 122], [14, 4, 108], // his body
  [-50, 4, 100], [-112, 4, 108], [-174, 3, 98], [-232, 3, 62], // his head
];

function tipi({ beak = 0, notes = 0, burst = 0 }) {
  const list = [];
  for (const [k, side] of [[0.8, -1], [0.8, 1], [0.3, -1], [0.3, 1]]) list.push(fish('long', 0.66, -205 - 118 * k + side * 17, 215 + 106 * k + side * 19, -42 + side * 7));
  for (const [x, y, angle] of [[-146, -290, 52], [-62, -302, 104], [-104, -312, 78]]) list.push(fish('long', 0.52, x, y, angle));
  list.push(fish('star1', 0.62, -125, 335), fish('star2', 0.62, -32, 335));
  for (const [y, n, half] of ROWS) {
    const cx = y < 0 ? -71 : -83;
    for (let i = 0; i < n; i++) {
      const x = cx - half + (2 * half * i) / (n - 1);
      list.push(fish('tall', 0.8, x, y, -90, x > -100 && y > 0 && y < 230 ? { plain: true } : { dim: 0.24 }));
    }
    if (y === 14) list.push({ who: 'eel', through: [at(118, -14 + beak * 9), at(70, -6 + beak * 5), at(20, -30)], width: 64 });
  }
  const out = Math.sin(notes * Math.PI);
  [[150, -100, 330, 190], [200, -92, 420, 150], [110, -96, 240, 240]].forEach(([x, y, far, high], i) => list.push(fish(['star3', 'star4', 'star0'][i], 0.5, x - notes * far, y - out * high, notes * 360 * (i % 2 ? -1 : 1))));
  // The upper beak opens about a point inside his head.
  const a = (-beak * 20) / DEG, c = Math.cos(a), s = Math.sin(a), [hx, hy] = at(...HINGE), [eyeX, eyeY] = at(8, -62);
  const dx = (BEAK_MIDDLE[0] - HINGE[0]) * TIPI.size, dy = (BEAK_MIDDLE[1] - HINGE[1]) * TIPI.size;
  list.push(fish('tiny', 1, hx + dx * c - dy * s, hy + dx * s + dy * c, a * DEG, { beak: true, eye: 43, ring: 70, eyeAt: { x: eyeX, y: eyeY } }));
  list.push(fish('flop', 0.74, -208, 150, -100));
  if (!burst) return list;
  return list.map(p => puffApart(p, burst));
}

// Everybody a little further out and head over heels; only the beak stays on, wide open.
function puffApart(p, k) {
  if (p.through || p.beak) return p;
  const far = p.who === 'flop' ? 250 : 335, within = v => Math.max(-far, Math.min(far, v));
  return { ...p, x: within(p.x + (p.x + 80) * k * 0.6), y: within(p.y + p.y * k * 0.4), angle: p.angle + k * 90 };
}

export const GIANTS = { pinch, cupcake, tipi };
export const PAPERS = { tipi: tipiPaper };
