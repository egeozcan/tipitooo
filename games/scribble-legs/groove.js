// Lines in wet sand: a light rim, a dark wet floor, and a shiny line of water that runs after the finger.
import { clamp, dist, lerp, path, r1 } from './geometry.js';

const MOST = 320; // points in one line
const STILL = 22; // a finger that moved less than this has made a ball
const LAYERS = ['rim', 'floor', 'inner', 'shine'];

export function makeSand(kit, host, { his = false } = {}) {
  const { color: C, mix } = kit;
  const paint = his
    ? { rim: C.sand.light, floor: mix(C.tangerine.shade, C.sand.shade, 0.3), inner: mix(C.tangerine.base, C.sand.shade, 0.3), shine: '#ffffff' }
    : { rim: C.sand.light, floor: mix(C.sand.shade, C.cocoa.base, 0.16), inner: mix(C.sand.shade, C.cocoa.base, 0.42), shine: mix(C.sand.base, '#ffffff', 0.6) };
  const wide = { rim: 68, floor: 52, inner: 36, shine: 7 };
  const at = { rim: [-3, -5], floor: [0, 0], inner: [5, 6], shine: [7, 9] };
  host.insertAdjacentHTML('beforeend', `<g>${LAYERS.map(l => `<g class="${l}" fill="none" stroke="${paint[l]}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${at[l]})"${l === 'shine' ? ' stroke-dasharray="70 46" opacity=".6"' : ''}></g>`).join('')}<g class="drops"></g></g>`);
  const el = host.lastElementChild;
  const layers = Object.fromEntries([...LAYERS, 'drops'].map(l => [l, el.querySelector(`.${l}`)]));

  let strokes = [], stirring = null, tinted = null;

  function put(s) {
    s.els = {};
    for (const l of LAYERS) {
      layers[l].insertAdjacentHTML('beforeend', '<path/>');
      s.els[l] = layers[l].lastElementChild;
    }
    layers.drops.insertAdjacentHTML('beforeend', `<g display="none"><ellipse rx=".7" ry=".62" fill="${his ? C.tangerine.light : C.lagoon.light}" opacity=".6"/><ellipse cx="-.24" cy="-.24" rx=".22" ry=".13" fill="#fff" opacity=".9" transform="rotate(-30 -.24 -.24)"/></g>`);
    s.els.drop = layers.drops.lastElementChild;
  }

  function show(s, pts = s.p, r = s.r) {
    const d = path(pts), k = s.size ?? 1;
    const w = s.ball ? { rim: r * 2 + 16, floor: r * 2, inner: r * 2 - 16, shine: 0 } : wide;
    for (const l of LAYERS) {
      s.els[l].setAttribute('d', l === 'shine' && !s.ball ? path(pts.slice(0, Math.max(1, pts.length - (s.wet || 0)))) : d);
      s.els[l].setAttribute('stroke-width', r1(Math.max(0, w[l] * k)));
    }
    s.els.drop.setAttribute('display', s.ball ? 'inline' : 'none');
    if (s.ball) s.els.drop.setAttribute('transform', `translate(${r1(pts[0][0] + 3)} ${r1(pts[0][1] + 4)}) scale(${r1(Math.max(0.1, (r - 9) * k))})`);
    const slid = s.slide ? `translate(${r1(s.slide[0])} ${r1(s.slide[1])})` : '';
    if (slid !== s.slidAt) { s.slidAt = slid; for (const e of Object.values(s.els)) if (e !== s.els.drop) e.setAttribute('transform', slid); }
    if (s.ball && s.slide) s.els.drop.setAttribute('transform', `translate(${r1(pts[0][0] + 3 + s.slide[0])} ${r1(pts[0][1] + 4 + s.slide[1])}) scale(${r1(Math.max(0.1, (r - 9) * k))})`);
  }

  const sand = {
    el,
    get strokes() { return strokes; },
    changes: 0, // goes up with every line that comes or goes
    // The lines as plain data. Slid pieces count where they are now.
    raw: () => strokes.map(s => sand.plain(s)),
    plain: s => {
      const [dx, dy] = s.slide || [0, 0];
      return { p: s.p.map(p => [p[0] + dx, p[1] + dy]), ...(s.ball ? { r: s.r } : {}) };
    },
    begin({ x, y }) {
      const s = { p: [[x, y]], ball: true, r: 34, from: [x, y], rest: 0, moved: 0, live: true };
      put(s);
      strokes.push(s);
      sand.changes++;
      show(s);
      return s;
    },
    extend(s, { x, y }) {
      const last = s.p.at(-1), d = dist(last, [x, y]);
      s.moved = Math.max(s.moved, dist(s.from, [x, y]));
      if (s.ball) {
        if (s.moved < STILL) return 0;
        s.ball = false;
        s.wet = 0;
      }
      if (d < (s.step ||= 7)) return 0;
      s.p.push([x, y]);
      // A very long line keeps every second point from then on.
      if (s.p.length > MOST) {
        s.p = s.p.filter((p, i) => i % 2 === 0);
        s.trail?.forEach(q => { q[1] = Math.ceil(q[1] / 2); });
        s.step *= 2;
      }
      return d;
    },
    lift(s) {
      s.live = false;
      s.wet = 0;
      if (s.ball) s.r = Math.max(52, s.r);
      show(s);
      return s;
    },
    drop(s) {
      strokes = strokes.filter(q => q !== s);
      sand.changes++;
      Object.values(s.els).forEach(e => e.remove());
    },
    // Something in there turns over under its blanket: a hump runs through all of it.
    stir() { stirring = { t: 0, ms: 480 }; },
    slide(offsets, k) { strokes.forEach((s, i) => { const o = offsets[i] || [0, 0]; s.slide = [o[0] * k, o[1] * k]; show(s); }); },
    remap(fn) { sand.settle(); strokes.forEach(s => { s.p = s.p.map(fn); show(s); }); },
    settle() { strokes.forEach(s => { if (!s.slide) return; Object.assign(s, sand.plain(s), { slide: null }); show(s); }); },
    // Wet sand turning into a colour.
    tint(c, k) {
      if (tinted === k) return;
      tinted = k;
      layers.floor.setAttribute('stroke', mix(paint.floor, c.shade, k));
      layers.inner.setAttribute('stroke', mix(paint.inner, c.base, k));
      layers.shine.setAttribute('stroke', mix(paint.shine, c.light, k));
      layers.rim.setAttribute('opacity', r1(1 - k * 0.6));
    },
    // Closes over it. k: 1 open, 0 gone.
    close(k) { el.setAttribute('opacity', r1(clamp(k * 1.4, 0, 1) * 100) / 100); strokes.forEach(s => { s.size = lerp(0.35, 1, k); show(s); }); },
    // Shows part of a given line, for Oskar's beak.
    write(ps, k) {
      if (!strokes.length) { strokes.push({ p: [ps[0]], r: 26 }); put(strokes[0]); }
      const s = strokes[0], n = Math.max(1, Math.round(ps.length * k));
      s.p = ps.slice(0, n);
      s.size = 1;
      el.setAttribute('opacity', 1);
      show(s);
    },
    clear() {
      strokes.forEach(s => Object.values(s.els).forEach(e => e.remove()));
      strokes = [];
      stirring = null;
      sand.tint(C.sand, 0);
      el.setAttribute('opacity', 1);
    },
    tick(dt) {
      for (const s of strokes) {
        if (!s.live) continue;
        if (s.ball) {
          s.rest += dt;
          s.r = s.rest < 110 ? lerp(34, 52, s.rest / 110) : Math.min(85, 52 + (33 * (s.rest - 110)) / 1090);
          show(s, s.p, s.r + (s.rest > 300 ? Math.sin(s.rest / 26) * clamp((s.rest - 300) / 400, 0, 1.6) : 0));
        } else {
          // The water comes 120 ms behind the finger.
          (s.trail ||= []).push([s.rest += dt, s.p.length]);
          while (s.trail.length > 1 && s.trail[1][0] < s.rest - 120) s.trail.shift();
          s.wet = Math.max(0, s.p.length - s.trail[0][1]);
          const grown = `${s.p.length} ${s.wet} ${s.step}`;
          if (grown !== s.grown) { s.grown = grown; show(s); }
        }
      }
      if (!stirring) return;
      stirring.t += dt;
      const k = stirring.t / stirring.ms, total = strokes.reduce((n, s) => n + s.p.length + 2, 0);
      let i = 0;
      for (const s of strokes) {
        const here = i;
        i += s.p.length + 2;
        if (s.live) continue;
        const hump = j => (k >= 1 ? 0 : Math.exp(-((((here + j) / total - k * 1.3 + 0.15) * 7) ** 2)));
        if (s.ball) { show(s, s.p, s.r * (1 + 0.16 * hump(1))); continue; }
        show(s, k >= 1 ? s.p : s.p.map((p, j) => {
          const h = hump(j) * 17;
          if (h < 0.4) return p;
          const a = s.p[Math.max(0, j - 2)], b = s.p[Math.min(s.p.length - 1, j + 2)], l = dist(a, b) || 1;
          return [p[0] + ((b[1] - a[1]) / l) * h, p[1] - (Math.abs(b[0] - a[0]) / l) * h - h * 0.3];
        }));
      }
      if (k >= 1) stirring = null;
    },
  };
  return sand;
}
