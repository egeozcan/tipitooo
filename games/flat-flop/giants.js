// The three giant pictures the whole shoal swims together into. A layout is a list, drawn in order:
// { who, x, y, angle (degrees), scale } for fish and guests, { who: 'eel', through, width } for Shush.
// `moves` are numbers between 0 and 1 that bend the picture when Pinch does something.

// How many fish of each outline a giant needs; forty in all.
export const FISH_FOR = {
  pinch: { round: 24, long: 16 },
  cupcake: { round: 13, long: 27 },
  tipi: { tall: 36, long: 4 },
};

const DEG = 180 / Math.PI;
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

// Tipi himself. His beak opens; at the last toot he puffs apart.
function tipi({ beak = 0, notes = 0, burst = 0 }) {
  const list = [];
  for (const k of [0, 1 / 3, 2 / 3, 1]) list.push(fish('long', 0.6, -292 - 58 * k, 245 + 85 * k, 126));
  const rows = (cx, all) => all.forEach(([y, n, half]) => {
    for (let i = 0; i < n; i++) list.push(fish('tall', 0.78, cx + (-half + (2 * half * i) / (n - 1)) * 0.75, y, -90));
  });
  rows(-170, [[240, 4, 115], [175, 5, 150], [110, 5, 170], [45, 5, 175], [-20, 5, 165], [-85, 4, 135], [-150, 3, 95]]);
  list.push(fish('star1', 0.7, -210, 335), fish('star2', 0.7, -120, 335));
  rows(-140, [[-235, 3, 85], [-300, 2, 45]]);
  list.push({ who: 'eel', through: [[-30, -165], [150, -138 + beak * 26], [320, -150 + beak * 40]], width: 46 });
  const out = Math.sin(notes * Math.PI);
  list.push(fish('star3', 0.55, 180 - notes * 330, -160 - out * 190, notes * 360), fish('star4', 0.5, 220 - notes * 400, -150 - out * 150, -notes * 360));
  // The upper beak opens about a point inside his head.
  const a = (6 - beak * 17) / DEG, hinge = [-40, -190], c = Math.cos(a), si = Math.sin(a);
  const beakAt = [hinge[0] + 150 * c + 40 * si, hinge[1] + 150 * si - 40 * c];
  list.push(fish('tiny', 0.68, ...beakAt, a * DEG));
  list.push(fish('flop', 0.72, -215, 60, -105), fish('star0', 1, -120, -265, 0, { eye: 34 }));
  if (!burst) return list;
  return list.map(p => puffApart(p, burst));
}

// Everybody a little further out and head over heels; only the beak stays on, wide open.
function puffApart(p, k) {
  if (p.through) return p;
  if (p.who === 'tiny') return { ...p, angle: p.angle - 24 * k };
  const within = v => Math.max(-352, Math.min(352, v));
  return { ...p, x: within(p.x + (p.x + 100) * k * 0.5), y: within(p.y + p.y * k * 0.4), angle: p.angle + k * 90 };
}

export const GIANTS = { pinch, cupcake, tipi };
