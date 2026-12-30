// Hair from a child's lines: on Baldy's crown just as it was drawn, and later on Oskar, who cannot resist.
import { clamp, box, r1 } from './geometry.js';
import { noodleSvg } from './noodle.js';

export const HAIR = 44;
// Baldy's outline above his ears, from his feet.
export const CROWN = [[-93, -205], [-90, -240], [-80, -275], [-62, -306], [-36, -328], [0, -336], [36, -328], [62, -306], [80, -275], [90, -240], [93, -205]];

export function seatHair(stroke, at) {
  const p = stroke.p.map(([x, y]) => { const q = at(x, y); return [q.x, q.y]; }), r = stroke.r;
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
  if (p.some(q => near(q).d < reach)) return { p, r, dx: 0, dy: 0 };
  const low = p.reduce((a, q) => (q[1] > a[1] ? q : a)), to = near([clamp(low[0], -78, 78), -400]);
  const dx = to.cx - low[0], dy = to.cy + 6 - (r ? r * 0.8 : HAIR * 0.3) - low[1];
  return { p: p.map(q => [q[0] + dx, q[1] + dy]), r, dx, dy };
}

export const hairSvg = (kit, h) => noodleSvg(h.p, kit.color[h.colour], HAIR, { ...(h.r ? { r: h.r } : {}), chunk: h.p.length > 60 ? 16 : undefined });

// Three places on Oskar to hang it, in his own measure (250 tall).
export function wearHair(kit, slots, hairs, how) {
  const all = box(hairs.flatMap(h => (h.r ? [[h.p[0][0] - h.r + 22, h.p[0][1] - h.r + 22], [h.p[0][0] + h.r - 22, h.p[0][1] + h.r - 22]] : h.p)));
  const w = all.w + HAIR, h = all.h + HAIR;
  const fit = (mw, mh) => clamp(Math.min(mw / w, mh / h), 0.2, 1.1);
  const art = hairs.map(x => hairSvg(kit, x)).join('');
  const place = (k, x, y, ax, ay, rot = 0) => `<g class="worn"><g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${k.toFixed(3)}) translate(${r1(-ax)} ${r1(-ay)})">${art}</g></g>`;
  Object.values(slots).forEach(s => { if (s !== slots.tuft) s.innerHTML = ''; });
  const x0 = all.x0 - HAIR / 2, y0 = all.y0 - HAIR / 2, y1 = all.y1 + HAIR / 2;
  if (how === 'beard') slots.beard.innerHTML = place(Math.max(fit(135, 125), 0.36), 66, -166, all.cx, y0);
  else if (how === 'tail') slots.tail.innerHTML = place(Math.max(fit(115, 120), 0.36), -66, -112, x0 + w, all.cy);
  else {
    slots.wig.innerHTML = place(Math.max(fit(170, 112), 0.42), 36, -200, all.cx, y1);
    slots.tuft.setAttribute('display', 'inline');
  }
  return slots[how].firstElementChild;
}
