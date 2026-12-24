// One outline per character, as path data in its own coordinates (nose to the right, middle at 0,0).
// The same string draws the body, stamps it into the painting, finds its cells and guides the scissors.

const f = n => n.toFixed(1);
const pt = ([x, y]) => `${f(x)} ${f(y)}`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function bezier([a, b, c, d], t) {
  const ab = lerp(a, b, t), bc = lerp(b, c, t), cd = lerp(c, d, t);
  return lerp(lerp(ab, bc, t), lerp(bc, cd, t), t);
}

// The part of a cubic after t.
function tailOf([a, b, c, d], t) {
  const ab = lerp(a, b, t), bc = lerp(b, c, t), cd = lerp(c, d, t);
  const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
  return [lerp(abc, bcd, t), bcd, cd, d];
}

const scallops = (points, r) => points.map(p => `A${r} ${r} 0 0 1 ${pt(p)}`).join('');
const mirror = ([x, y]) => [x, -y];

function flopOutline() {
  const back = [[-112, 0], [-112, -62], [-40, -108], [45, -108]];
  const front = [[45, -108], [122, -108], [172, -52], [172, 0]];
  const frill = [...[0.32, 0.47, 0.61, 0.74, 0.87, 1].map(t => bezier(back, t)), ...[0.2, 0.4, 0.58].map(t => bezier(front, t))];
  const nose = tailOf(front, 0.58);
  const under = frill.map(mirror).reverse();
  const fan = [[-184, 40], [-177, 0], [-184, -40], [-160, -70]];
  return `M-106-15Q-104-34 ${pt(frill[0])}${scallops(frill.slice(1), 20)}` +
    `C${pt(nose[1])} ${pt(nose[2])} ${pt(nose[3])}C${pt(mirror(nose[2]))} ${pt(mirror(nose[1]))} ${pt(under[0])}` +
    `${scallops(under.slice(1), 20)}Q-104 34-106 15C-122 24-142 54-160 70${scallops(fan, 24)}C-142-54-122-24-106-15Z`;
}

function starfishOutline(r = 66, inner = 0.56) {
  const corner = i => {
    const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * inner : r * 1.1;
    return [Math.cos(a) * q, Math.sin(a) * q];
  };
  let d = '';
  for (let i = 0; i < 10; i++) {
    const before = lerp(corner(i), corner((i + 9) % 10), i % 2 ? 0.3 : 0.34);
    const after = lerp(corner(i), corner((i + 1) % 10), i % 2 ? 0.3 : 0.34);
    d += `${i ? 'L' : 'M'}${pt(before)}Q${pt(corner(i))} ${pt(after)}`;
  }
  return `${d}Z`;
}

// The eel lies in a wave right across the sheet, so its outline is in sheet coordinates.
export const EEL = { from: -385, to: 330, head: 56, half: 46 };
export const eelV = u => -15 + 40 * Math.sin((u + 40) / 90);
const eelSlope = u => (40 / 90) * Math.cos((u + 40) / 90);
const eelHalfWidth = u => {
  const left = u - EEL.from;
  const body = left < 170 ? 14 + (EEL.half - 14) * Math.sin((left / 170) * (Math.PI / 2)) : EEL.half;
  const nearHead = Math.abs(u - EEL.to);
  return nearHead < EEL.head ? Math.max(body, Math.sqrt(EEL.head ** 2 - nearHead ** 2)) : body;
};

function eelOutline() {
  const top = [], bottom = [];
  for (let u = EEL.from; u <= EEL.to; u += 11) {
    const n = Math.hypot(1, eelSlope(u)), w = eelHalfWidth(u);
    const nx = (-eelSlope(u) / n) * w, ny = w / n;
    top.push([u - nx, eelV(u) - ny]);
    bottom.unshift([u + nx, eelV(u) + ny]);
  }
  const r = EEL.head, tip = 14;
  return `M${top.map(pt).join('L')}A${r} ${r} 0 0 1 ${bottom.map(pt).join('L')}A${tip} ${tip} 0 0 1 ${pt(top[0])}Z`;
}

export const OUTLINE = {
  flop: flopOutline(),
  star: starfishOutline(),
  eel: eelOutline(),
  tiny: 'M-214-26C-176-108-60-150 90-150C250-150 365-90 365 10C365 100 250 150 90 150C-66 150-176 112-214 34' +
    'C-226 22-244 20-260 24C-290 80-338 98-362 80C-374 70-352 48-340 24Q-332 2-342-20C-354-46-374-68-362-78C-338-96-290-78-260-20C-244-14-226-14-214-26Z',
  // Cut from the paint in the finale.
  round: 'M-27-14C-14-40 8-48 24-48C46-48 60-27 60-1C60 26 46 47 24 47C8 47-14 40-27 14L-49 35Q-62 42-60 27Q-51 0-60-27Q-62-42-49-35Z',
  long: 'M-42-11C-18-34 14-38 38-37C64-34 83-16 83 0C83 16 64 34 38 37C14 38-18 34-42 11L-68 34Q-84 43-82 26Q-71 0-82-26Q-84-43-68-34Z',
  tall: 'M-22-14C-16-46-2-62 14-62C38-62 52-31 52 0C52 31 38 62 14 62C-2 62-16 46-22 14L-41 34Q-54 41-52 27Q-44 0-52-27Q-54-41-41-34Z',
};

// Where the painted eye sits in each fish, so that a fish is cut out exactly round its eye.
export const FISH_EYE = { round: [33, -12], long: [50, -9], tall: [27, -20] };
