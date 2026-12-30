// Small helpers for drawing: placing markup, cached attributes, ribbons of mud, boots and socks.
import { color as C, art } from './house.js';

export const MUD = { base: '#80476B', shade: '#55294F', light: '#B0729A', lip: '#DC8FAE', hi: '#FBD8E6', limb: '#BE86AC' };
export const INK = '#2B2350';

export const f1 = n => Math.round(n * 10) / 10;
export const at = (x, y, markup, scale = 1, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${scale})">${markup}</g>`;

let ids = 0;
export const freshId = () => `squelch-${ids++}`;

// Writes an attribute only when it has changed.
export function put(el, name, value) {
  if (!el) return;
  const seen = (el.__seen ||= {});
  if (seen[name] === value) return;
  seen[name] = value;
  el.setAttribute(name, value);
}
export const show = (el, on) => put(el, 'display', on ? 'inline' : 'none');
export const move = (el, x, y, rot = 0, sx = 1, sy = sx) =>
  put(el, 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);

// A closed band of changing width along points {x, y, w}; from and to choose a part of its width (-1 left … 1 right).
export function ribbon(points, from = -1, to = 1) {
  const normal = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return [-(b.y - a.y) / len, (b.x - a.x) / len];
  });
  const side = k => points.map((p, i) => [p.x + normal[i][0] * p.w * k, p.y + normal[i][1] * p.w * k]);
  return `M${curve(side(from))}L${curve(side(to).reverse())}Z`;
}
export function line(points, k = 0) {
  return `M${curve(points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return [p.x - ((b.y - a.y) / len) * p.w * k, p.y + ((b.x - a.x) / len) * p.w * k];
  }))}`;
}
function curve(pts) {
  const s = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = s(pts[0]);
  for (let i = 1; i < pts.length - 1; i++) d += `Q${s(pts[i])} ${s(i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2])}`;
  return d;
}

// --- boots: the middle of the sole is at 0,0, the shaft opens at (0,-h), the toe points right (flip -1: left) ---
export function boot(h, c, { w = h * 0.55, muddy = 0.12, flip = 1, kind = '', soles = false } = {}) {
  const id = freshId();
  const d = `M${-w * 0.5} ${-h}H${w * 0.42}V${-h * 0.42}C${w * 0.95} ${-h * 0.42} ${w * 1.12} ${-h * 0.2} ${w * 1.08} ${-h * 0.06}Q${w * 1.06} 0 ${w * 0.95} 0H${-w * 0.42}Q${-w * 0.55} 0 ${-w * 0.52} ${-h * 0.1}Z`;
  const wave = `q${w * 0.2} ${h * 0.12} ${w * 0.4} 0${`t${w * 0.4} 0`.repeat(5)}`;
  return `<g transform="scale(${flip} 1)"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.base}"/><g clip-path="url(#${id})">` +
    `<path d="M${w * 0.12} ${-h}H${w * 2}V0H${-w}V${-h * 0.12}H${w * 0.2}Z" fill="${c.shade}" opacity=".75"/>` +
    `<rect x="${-w * 0.38}" y="${-h * 0.84}" width="${w * 0.15}" height="${h * 0.44}" rx="${w * 0.07}" fill="${c.light}"/>` +
    `<path d="M${w * 0.5} ${-h * 0.33}Q${w * 0.72} ${-h * 0.35} ${w * 0.84} ${-h * 0.24}" fill="none" stroke="${c.light}" stroke-width="${h * 0.045}" stroke-linecap="round"/>${kind === 'star' ? stars(h, w) : ''}` +
    `${muddy ? `<path d="M${-w} ${-h * muddy}${wave}V10H${-w}Z" fill="${MUD.base}"/>` : ''}</g>` +
    `<rect x="${-w * 0.58}" y="${-h - 6}" width="${w * 1.1}" height="${h * 0.15}" rx="${h * 0.07}" fill="${c.light}"/>${kind === 'frog' ? frogEyes(h, w, soles) : ''}</g>`;
}
const star = (r, fill) => `<path d="${art.starPath(r)}" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.2}" stroke-linejoin="round"/>`;
const stars = (h, w) => at(-w * 0.04, -h * 0.55, star(w * 0.27, C.sun.base), 1, -8) + at(w * 0.62, -h * 0.19, star(w * 0.16, C.sun.base), 1, 12) + at(w * 0.18, -h * 0.2, star(w * 0.1, C.sun.light));
// Soles up, a smile would hang over the eyes like cross brows, so there it is left out. The eyes can sleep.
const frogEyes = (h, w, soles) => [0.52, 0.86].map(k => at(w * k, -h * (k > 0.6 ? 0.4 : 0.46),
  `<circle r="${w * 0.2}" fill="${C.leaf.base}"/><g class="awake"><circle r="${w * 0.14}" fill="#fff"/><circle cx="${w * 0.02}" cy="${w * 0.02}" r="${w * 0.08}" fill="${INK}"/></g>` +
  `<path class="asleep" display="none" d="M${-w * 0.11} ${w * 0.03}Q0 ${-w * 0.12} ${w * 0.11} ${w * 0.03}" stroke="${INK}" stroke-width="${w * 0.045}" fill="none" stroke-linecap="round"/>`)).join('') +
  (soles ? '' : `<path d="M${w * 0.5} ${-h * 0.16}Q${w * 0.74} ${-h * 0.04} ${w * 0.98} ${-h * 0.17}" fill="none" stroke="${C.leaf.shade}" stroke-width="${h * 0.03}" stroke-linecap="round"/>`);

export const BEAR_BOOTS = [
  { kind: 'plain', color: 'coral' },
  { kind: 'frog', color: 'leaf' },
  { kind: 'star', color: 'grape' },
];
