// Fat shiny noodles. Drawn in short pieces, so that crossings read as over and under, and cheap to bend.
import { path, r1 } from './geometry.js';

const CHUNK = 9;
const line = (d, colour, w, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
export { line };

const nudge = (ps, dx, dy) => ps.map(p => [p[0] + dx, p[1] + dy]);

function pieces(ps, size, overlap) {
  const out = [];
  for (let i = 0; i < ps.length - 1; i += size) out.push([ps.slice(i, i + size + 1), ps.slice(Math.max(0, i - overlap), i + size + 1)]);
  return out;
}

// What to draw for these points: a list of [path data, colour, width, extra attributes].
function plain(ps, c, w, chunk = CHUNK) {
  const out = [];
  for (const [seg, longer] of pieces(ps, chunk, 2)) {
    out.push([path(seg), c.shade, w], [path(nudge(longer, -w * 0.045, -w * 0.06)), c.base, w * 0.86]);
  }
  out.push([path(nudge(ps, -w * 0.13, -w * 0.2)), c.light, w * 0.13, ` stroke-dasharray="${r1(w * 1.5)} ${r1(w * 0.9)}" opacity=".8"`]);
  return out;
}

// A dense scribble looks like a ball of wool: the child's own line lies over and under itself.
function wool(ps, c, w, dark, chunk = 7) {
  const out = [[path(ps), c.shade, w * 1.05]];
  for (const [seg, longer] of pieces(ps, chunk, 1)) {
    out.push([path(seg), dark, w * 0.52], [path(nudge(longer, -2, -3)), c.base, w * 0.38], [path(nudge(longer, -5, -7)), c.light, w * 0.09]);
  }
  return out;
}

export function ballSvg(r, c) {
  return `<circle r="${r1(r)}" fill="${c.shade}"/><circle cx="${r1(-r * 0.08)}" cy="${r1(-r * 0.1)}" r="${r1(r * 0.88)}" fill="${c.base}"/>` +
    `<ellipse cx="${r1(-r * 0.36)}" cy="${r1(-r * 0.48)}" rx="${r1(r * 0.27)}" ry="${r1(r * 0.17)}" fill="${c.light}" transform="rotate(-30 ${r1(-r * 0.36)} ${r1(-r * 0.48)})"/>`;
}

// chunk: longer pieces are lighter, for somebody made of many lines.
const parts = (ps, c, w, o) => (o.wool ? wool(ps, c, w, o.dark, o.chunk) : plain(ps, c, w, o.chunk));

// Markup only, for things that never bend.
export function noodleSvg(ps, c, w, o = {}) {
  if (ps.length < 2) return `<g transform="translate(${r1(ps[0][0])} ${r1(ps[0][1])})">${ballSvg(o.r || w / 2, c)}</g>`;
  return parts(ps, c, w, o).map(p => line(...p)).join('');
}

// A noodle in the page that can be bent by giving it new points.
export function makeNoodle(host, ps, c, w, o = {}) {
  host.insertAdjacentHTML('beforeend', `<g>${noodleSvg(ps, c, w, o)}</g>`);
  const el = host.lastElementChild;
  const els = [...el.children];
  return {
    el,
    bend(next) {
      if (next.length < 2) els[0].setAttribute('transform', `translate(${r1(next[0][0])} ${r1(next[0][1])})`);
      else parts(next, c, w, o).forEach((p, i) => els[i]?.setAttribute('d', p[0]));
    },
  };
}
