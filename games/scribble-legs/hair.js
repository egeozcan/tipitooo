// Hair from a child's lines: on Baldy's crown just as it was drawn, and later on Oskar, who cannot resist.
import { clamp, box, r1 } from './geometry.js';
import { noodleSvg } from './noodle.js';
import { crowded } from './build.js';

export const HAIR = 44;
const WIDE = 340, HIGH = 280; // one line of hair is never larger than this
// Baldy's outline above his ears, from his feet.
export const CROWN = [[-93, -205], [-90, -240], [-80, -275], [-62, -306], [-36, -328], [0, -336], [36, -328], [62, -306], [80, -275], [90, -240], [93, -205]];

export function seatHair(stroke, at) {
  let p = stroke.p.map(([x, y]) => { const q = at(x, y); return [q.x, q.y]; }), r = stroke.r;
  const reach = (r || HAIR / 2) + 8;
  const near = ([x, y]) => {
    let best = { d: Infinity };
    for (let i = 1; i < CROWN.length; i++) {
      const [ax, ay] = CROWN[i - 1], [bx, by] = CROWN[i], l = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l, 0, 1), cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t;
      const d = Math.hypot(x - cx, y - cy);
      if (d < best.d) best = { d, cx, cy };
    }
    return best;
  };
  // Where it touches him it stays. A line over the whole beach is pulled together towards that place.
  const b = box(p), k = Math.min(1, WIDE / (b.w || 1), HIGH / (b.h || 1));
  const wool = p.length > 1 && crowded([{ p }], HAIR) > 2.1;
  const root = p.reduce((a, q) => { const { d } = near(q); return !a || d < a.d ? { q, d } : a; }, null);
  p = p.map(q => [root.q[0] + (q[0] - root.q[0]) * k, root.q[1] + (q[1] - root.q[1]) * k]);
  if (root.d < reach) return { p, r, wool };
  const low = p.reduce((a, q) => (q[1] > a[1] ? q : a)), to = near([clamp(low[0], -78, 78), -400]);
  const dx = to.cx - low[0], dy = to.cy + 6 - (r ? r * 0.8 : HAIR * 0.3) - low[1];
  return { p: p.map(q => [q[0] + dx, q[1] + dy]), r, wool };
}

export function hairSvg(kit, h) {
  const c = kit.color[h.colour];
  return noodleSvg(h.p, c, HAIR, { ...(h.r ? { r: h.r } : {}), wool: h.wool, dark: kit.mix(c.shade, kit.color.ink.base, 0.28), chunk: h.p.length > 60 ? 16 : undefined });
}

// Three places on Oskar to hang it, in his own measure (250 tall).
export function wearHair(kit, slots, hairs, how) {
  const all = box(hairs.flatMap(h => (h.r ? [[h.p[0][0] - h.r + 22, h.p[0][1] - h.r + 22], [h.p[0][0] + h.r - 22, h.p[0][1] + h.r - 22]] : h.p)));
  const w = all.w + HAIR, h = all.h + HAIR;
  // A thin line stays as fat as can be, but no hairdo is larger than `most`: he has to look out of it.
  const fit = (mw, mh, least, most) => clamp(Math.max(Math.min(mw / w, mh / h), Math.min(least, most / w, (most * 0.8) / h)), 0.1, 1.1);
  const art = hairs.map(x => hairSvg(kit, x)).join('');
  const place = (k, x, y, ax, ay, rot = 0) => `<g class="worn"><g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${k.toFixed(3)}) translate(${r1(-ax)} ${r1(-ay)})">${art}</g></g>`;
  Object.values(slots).forEach(s => { if (s !== slots.tuft) s.innerHTML = ''; });
  const x0 = all.x0 - HAIR / 2, y0 = all.y0 - HAIR / 2, y1 = all.y1 + HAIR / 2;
  if (how === 'beard') slots.beard.innerHTML = place(fit(135, 125, 0.36, 170), 66, -166, all.cx, y0);
  else if (how === 'tail') slots.tail.innerHTML = place(fit(115, 120, 0.36, 170), -66, -112, x0 + w, all.cy);
  else {
    slots.wig.innerHTML = place(fit(170, 112, 0.42, 190), 36, -200, all.cx, y1);
    slots.tuft.setAttribute('display', 'inline');
  }
}
