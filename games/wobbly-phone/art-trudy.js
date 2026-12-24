// Trudy the octopus: a big dome, eight arms, a shell phone in nearly every one, and a single yellow welly.
import { path, line, dot, oval, at, tube, beside, flow, lit, dizzyEyes } from './shapes.js';
import { shell } from './art-phone.js';
import { cordMarkup } from './art-cord.js';

const DOME = 'M-92 34C-104 12-104-18-98-40C-90-84-52-112 0-112C52-112 90-84 98-40C104-18 104 12 92 34C88 62 58 84 0 84C-58 84-88 62-92 34Z';

// Base and tip of every arm. The first two are legs; `front` arms are drawn over the head.
export const ARMS = [
  { id: 'legL', from: [-38, 62], to: [-62, 160], leg: true },
  { id: 'legR', from: [38, 62], to: [62, 160], leg: true },
  { id: 'lowL', from: [-70, 48], to: [-126, 116], shell: true },
  { id: 'lowR', from: [70, 48], to: [124, 108], shell: true },
  { id: 'midL', from: [-84, 14], to: [-136, -8], shell: true },
  { id: 'hold', from: [84, 14], to: [145, 0] },
  { id: 'earL', from: [-62, -34], to: [-104, -84], shell: true },
  { id: 'earR', from: [62, -34], to: [104, -84], shell: true },
];

const N = 18;

// The centre line of an arm. kind: how it bends; amount 0..1; phase makes it ripple; a calm arm
// keeps its tip where it is.
export function armLine(from, to, kind, amount, phase, calm) {
  const [ax, ay] = from, [bx, by] = to;
  const L = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / L, ny = (bx - ax) / L;
  const push = {
    rest: t => Math.sin(t * 4.2 - phase) * 9,
    wave: t => Math.sin(t * 2 * Math.PI * 1.25 - phase * 2) * 25,
    bump: t => Math.sin(t * Math.PI) * 34,
    zig: t => (Math.abs((((t * 1.5 + 0.25) % 1) + 1) % 1 - 0.5) * 4 - 1) * 25,
    stiff: () => 0, curl: () => 0,
  }[kind];
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const ease = Math.min(1, t * 3) * (calm ? Math.min(1, (1 - t) * 3) : 1);
    const off = (push(t) * amount + Math.sin(t * 4.2 - phase) * 9 * (1 - amount)) * ease;
    return { x: ax + (bx - ax) * t + nx * off, y: ay + (by - ay) * t + ny * off };
  });
  return kind === 'curl' ? curlUp(pts, amount, Math.sign(bx - ax) || 1) : pts;
}

// The last part of the arm rolls into a spiral.
function curlUp(pts, amount, side) {
  const start = Math.round(N * 0.5);
  const a = pts[start - 1], b = pts[start];
  let dir = Math.atan2(b.y - a.y, b.x - a.x);
  let { x, y } = b;
  const step = 11;
  return pts.map((p, i) => {
    if (i <= start) return p;
    dir -= side * amount * (0.35 + 0.1 * (i - start));
    x += Math.cos(dir) * step;
    y += Math.sin(dir) * step;
    return { x: p.x + (x - p.x) * amount, y: p.y + (y - p.y) * amount };
  });
}

const armWidth = leg => t => (leg ? 44 - 14 * t : 40 - 16 * t);

export function armPaths(arm, pts) {
  const side = arm.to[0] < 0 ? -1 : 1;
  return { d: tube(pts, armWidth(arm.leg)), dots: flow(beside(pts.slice(3), -side * 6)) };
}

export function trudyArms(kit) {
  const { color: C, mix } = kit;
  const back = mix(C.grape.base, C.grape.shade, 0.55);
  return ARMS.map(a => {
    const pts = armLine(a.from, a.to, 'rest', 0, 0);
    const { d, dots } = armPaths(a, pts);
    const end = pts[pts.length - 1];
    return `<g class="arm ${a.id}">${path(d, a.leg ? back : mix(C.grape.base, C.grape.shade, 0.25), 'class="skin"')}` +
      `${line(dots, C.grape.light, 9, 'class="suckers" stroke-dasharray="0 15"')}` +
      `<g class="tip" transform="translate(${end.x.toFixed(1)} ${end.y.toFixed(1)})">${a.shell ? at(a.to[0] < 0 ? -6 : 6, -4, shell(kit, 62), a.to[0] < 0 ? '' : 'scale(-1 1)') : ''}</g></g>`;
  }).join('');
}

const MOUTHS = {
  smile: C => line('M-15 46Q0 60 15 46', C.ink.base, 6),
  shut: C => line('M-10 52h20', C.ink.base, 6),
  small: C => oval(0, 53, 9, 8, C.ink.shade) + oval(0, 56, 5, 3.5, C.coral.base),
  flap: C => path('M-24 42Q0 50 24 42C26 66 12 76 0 76C-12 76-26 66-24 42Z', C.ink.shade) + oval(0, 67, 12, 7, C.coral.base),
  huge: C => path('M-42 38Q0 44 42 38C50 74 26 100 0 100C-26 100-50 74-42 38Z', C.ink.shade) + oval(0, 85, 22, 12, C.coral.base) + path('M-34 41Q0 46 34 41L31 50Q0 55-31 50Z', '#ffffff'),
  grin: C => path('M-32 42Q0 54 32 42C32 70 16 80 0 80C-16 80-32 70-32 42Z', C.ink.shade) + oval(0, 70, 16, 8, C.coral.base) + path('M-26 45Q0 54 26 45L24 52Q0 60-24 52Z', '#ffffff'),
};
export const mouth = (kit, name) => MOUTHS[name](kit.color);

export function trudyEyes({ art, color: C }, mood) {
  if (mood === 'happy') return art.eyes(0, 4, 78, 17, { happy: true });
  if (mood === 'shut') return line('M-52-6L-32 4L-52 14M52-6L32 4L52 14', C.ink.base, 7);
  if (mood === 'dizzy') return dizzyEyes(0, 4, 78, 17, C.ink.base, '#ffffff');
  return art.eyes(0, 4, 78, mood === 'wide' ? 26 : 22, { white: true });
}

// How far each coil of old cord reaches at its height on the dome.
const COILS = [[84, 70, 14], [-40, 90, -13], [-66, 78, -13], [-90, 58, -11]];
export const coil = (kit, i, tone) => {
  const [y, w, sag] = COILS[i];
  const pts = Array.from({ length: 13 }, (_, k) => {
    const t = k / 6 - 1;
    return { x: t * w, y: y + sag * (1 - t * t) * 1.4 + t * 9 };
  });
  return `<g class="coil">${cordMarkup(flow(pts), tone, 0.92)}</g>`;
};

// Wound up in all four cords from top to bottom, two rows of each, in layers .wrap0 to .wrap3.
export function bobbin(kit, tones) {
  const rows = [-94, -68, -42, -16, 10, 36, 62, 86];
  const reach = y => 101 * Math.sqrt(Math.max(0, 1 - ((y + 12) / 112) ** 2)) + 2;
  const row = (y, tone) => {
    const w = Math.max(44, reach(y));
    return cordMarkup(flow(Array.from({ length: 11 }, (_, k) => {
      const t = k / 5 - 1;
      return { x: t * w, y: y + 9 * (1 - t * t) + t * 6 };
    })), tone, 1);
  };
  return [3, 0, 1, 2].map(i => `<g class="wrap${i}">${row(rows[i], tones[i])}${row(rows[i + 4], tones[i])}</g>`).join('');
}

export function trudyHead(kit) {
  const { color: C, mix, art } = kit;
  const pale = mix(C.grape.light, '#ffffff', 0.2);
  return `<g class="head">${lit(DOME, C.grape, { w: 204, h: 196, cy: -14, k: 0.93 })}` +
    path('M-80-34C-76-76-44-100-10-102C-36-92-58-72-63-38C-65-24-82-22-80-34Z', C.grape.light) +
    [[40, -84, 9], [62, -62, 7], [18, -96, 6], [70, -34, 5]].map(([x, y, r]) => dot(x, y, r, C.grape.light, 'opacity=".75"')).join('') +
    `<g class="coils"></g>` +
    art.cheeks(0, 34, 134, 15, C.berry.base) +
    `<g class="eyes">${trudyEyes(kit)}</g><g class="mouth">${mouth(kit, 'smile')}</g></g>`;
}
