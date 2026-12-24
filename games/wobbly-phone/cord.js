// The curly cord on the sand. While it is being pulled out only its last chunk is redrawn.
// Once finished it is a harp: tap it anywhere and it sings.
import { cordMarkup } from './art-cord.js';
import { harpNote } from './sounds.js';
import { STEP } from './stroke.js';

const CHUNK = 24; // points
const f = n => n.toFixed(1);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export class Cord {
  // hand(): where Trudy holds the other end, in stage units.
  constructor(kit, space, tone, stroke, hand) {
    Object.assign(this, { kit, space, tone, stroke, hand });
    const add = layer => {
      const s = kit.stage.add('', { layer });
      s.el.style.pointerEvents = 'none';
      return s;
    };
    this.ground = add('back');
    this.ground.art(`<g class="groove" fill="none" stroke="${kit.color.ink.base}" opacity=".09" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" transform="translate(5 9)"></g>`);
    this.sprite = add('main');
    this.sprite.art('<path class="glow" fill="none" stroke-linecap="round" stroke-width="46" opacity=".75"/><g class="chunks"></g><g class="fresh"></g>');
    this.sprite.find('.glow').setAttribute('stroke', kit.color.sun.light);
    this.wobbles = [];
    this.shown = 1;      // how much of it is still out (it shrinks when it whips home)
    this.coilAt = 0;
    this.coilPop = 0;
    this.tail = null;    // where the phone hangs once the line is finished
    this.stops = [kit.onLayout(() => this.redraw()), kit.frame(dt => this.frame(dt))];
  }

  // The whole way from Trudy's hand to the phone, in stage units.
  measureRoute() {
    const hand = this.hand();
    const pts = this.stroke.points.map(this.space.toStage);
    this.lead = 2;
    const route = [hand, { x: (hand.x + pts[0].x) / 2 + 6, y: (hand.y + pts[0].y) / 2 + 12 }, ...pts];
    const end = this.tail?.();
    if (end) {
      const last = pts[pts.length - 1];
      route.push({ x: (last.x + end.x) / 2, y: Math.max(last.y, end.y) + 14 }, end);
    }
    return this.shown < 1 ? shorten(route, this.shown) : route;
  }

  redraw() {
    if (this.sprite.removed) return;
    this.route = this.measureRoute();
    this.sprite.find('.chunks').replaceChildren();
    this.ground.find('.groove').replaceChildren();
    this.drawn = 0;
    this.count = this.stroke.points.length;
    this.draw(0);
  }

  // Draws from chunk `first` on.
  draw(first) {
    const pts = this.wobbles.length ? this.wobbled(this.route) : this.route;
    const host = this.sprite.find('.chunks'), groove = this.ground.find('.groove');
    const chunks = Math.max(1, Math.ceil((pts.length - 1) / CHUNK));
    for (const list of [host, groove]) while (list.children.length > chunks) list.lastChild.remove();
    for (let i = first; i < chunks; i++) {
      const a = i * CHUNK, end = pts.length - 1;
      const d = piece(pts, a, Math.min(end, a + CHUNK));
      // The edge has round ends. Shifted by a point, they hide under the coils of the next chunk.
      const edge = a + 1 < end ? piece(pts, i && a + 1, Math.min(end, a + CHUNK + 1)) : d;
      const g = host.children[i];
      if (!g) {
        host.insertAdjacentHTML('beforeend', `<g>${cordMarkup(d, this.tone, 1, a * STEP, edge)}</g>`);
        groove.insertAdjacentHTML('beforeend', `<path d="${d}"/>`);
        continue;
      }
      groove.children[i].setAttribute('d', d);
      for (const p of g.children) p.setAttribute('d', p.classList.contains('edge') ? edge : d);
    }
    this.drawn = chunks;
    this.sprite.find('.reach')?.setAttribute('d', piece(pts, 0, pts.length - 1));
  }

  // The hand pulled out more cord, up to the tip.
  grow() {
    const { stroke, space } = this;
    if (stroke.points.length < this.count) return this.redraw(); // thinned out: the chunks have moved
    this.route.length = this.lead + this.count;
    for (; this.count < stroke.points.length; this.count++) this.route.push(space.toStage(stroke.points[this.count]));
    this.draw(Math.max(0, this.drawn - 1));
    if (stroke.length - this.coilAt > 36) {
      this.coilAt = stroke.length;
      this.coilPop = 160;
      this.kit.sfx('pluck', { pitch: this.kit.rand(0.95, 1.1), vol: 0.15 });
    }
  }

  frame(dt) {
    if (!this.tail && this.shown === 1 && this.stroke.points.length !== this.count) this.grow();
    this.drawFresh(dt);
    if (this.wobbles.length) {
      this.wobbles.forEach(w => { w.t += dt; });
      this.wobbles = this.wobbles.filter(w => w.t < 700);
      if (this.tail) this.route = this.measureRoute();
      this.draw(0);
    } else if (this.tail) {
      const pts = this.stroke.points.length + this.lead;
      const now = this.tail();
      const end = this.route[this.route.length - 1];
      if (this.route.length !== pts + 2 || Math.hypot(now.x - end.x, now.y - end.y) > 0.5) this.refreshTail();
    }
  }

  refreshTail() {
    this.route = this.measureRoute();
    this.draw(Math.max(0, this.drawn - 2));
  }

  // The newest coil pops in fat and settles.
  drawFresh(dt) {
    if (this.coilPop <= 0) return;
    this.coilPop -= dt;
    const host = this.sprite.find('.fresh');
    const n = this.route.length;
    if (this.coilPop <= 0 || n < 5) return host.replaceChildren();
    host.innerHTML = cordMarkup(piece(this.route, Math.max(0, n - 5), n - 1), this.tone, 1 + 0.4 * (this.coilPop / 160));
  }

  wobbled(pts) {
    const at = i => ((i - this.lead) * this.stroke.length) / Math.max(1, this.stroke.points.length - 1);
    return pts.map((p, i) => {
      const a = pts[i - 1], b = pts[i + 1];
      if (!a || !b) return p;
      const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      let push = 0;
      for (const w of this.wobbles) {
        const far = Math.abs(at(i) - w.at);
        push += Math.exp(-far / 150) * w.size * Math.exp(-w.t / 190) * Math.cos(w.t / 21 - far / 45);
      }
      return { x: p.x - ((b.y - a.y) / L) * push, y: p.y + ((b.x - a.x) / L) * push };
    });
  }

  // --- the finished line ---

  finish(tail) {
    this.tail = tail;
    const { kit, sprite } = this;
    kit.stage.layers.back.append(sprite.el);
    sprite.el.style.pointerEvents = '';
    for (const part of ['.glow', '.chunks', '.fresh']) sprite.find(part).style.pointerEvents = 'none';
    sprite.artEl.insertAdjacentHTML('beforeend', '<path class="reach" fill="none" stroke="transparent" stroke-width="170" stroke-linecap="round" stroke-linejoin="round" pointer-events="stroke"/>');
    this.redraw();
    this.tap = kit.tap(sprite, pt => this.pluck(this.nearest(pt)));
  }

  // s = 0..1 along the child's own line.
  pointAt(s) {
    const { points, length } = this.stroke;
    const goal = Math.max(0, Math.min(1, s)) * length;
    let lo = 0, hi = points.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (points[m].at <= goal) lo = m; else hi = m;
    }
    const a = points[lo], b = points[hi];
    const k = Math.max(0, Math.min(1, (goal - a.at) / (b.at - a.at || 1)));
    return { u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k, angle: Math.atan2(b.v - a.v, b.u - a.u) };
  }
  stageAt(s) { return this.space.toStage(this.pointAt(s)); }

  nearest(pt) {
    const p = this.space.toLogic(pt);
    let best = 0, bestD = Infinity;
    for (const q of this.stroke.points) {
      const d = Math.hypot(q.u - p.u, q.v - p.v);
      if (d < bestD) { bestD = d; best = q.at; }
    }
    return best / (this.stroke.length || 1);
  }

  pluck(s, { quiet } = {}) {
    if (!quiet) harpNote(this.kit, s);
    this.wobble(s, 20);
    this.spark(s, 1);
    this.spark(s, -1);
    this.onPluck?.(s);
  }

  wobble(s, size) {
    if (this.wobbles.length > 3) this.wobbles.shift();
    this.wobbles.push({ at: s * this.stroke.length, size, t: 0 });
  }

  // A glint that runs from s to one end.
  async spark(s, dir) {
    const { kit } = this;
    const el = kit.stage.add(`<circle r="22" fill="#ffffff" opacity=".45"/><path d="${kit.art.starPath(17, 0.4, 4)}" fill="#ffffff"/>`, { ...this.stageAt(s), layer: 'fx' });
    await kit.tween(380, k => el.set({ ...this.stageAt(s + dir * k * (dir > 0 ? 1 - s : s)), rot: k * 180, opacity: 1 - k * k }), 'in');
    el.remove();
  }

  // The bright trail behind the running Hello. s = null puts it out.
  glow(s) {
    const el = this.sprite.find('.glow');
    if (s === null) return el.removeAttribute('d');
    const { points, length } = this.stroke;
    const near = points.filter(p => p.at <= s * length && p.at > s * length - 170).map(this.space.toStage);
    if (near.length > 2) el.setAttribute('d', piece(near, 0, near.length - 1));
  }

  // Whips home to Trudy. onEnd(p) follows the loose end, where the phone hangs.
  async whip(ms, onEnd) {
    const { kit } = this;
    this.tap?.off();
    this.sprite.el.style.pointerEvents = 'none';
    this.tail = null;
    kit.sfx('whoosh', { pitch: 1.2 });
    this.wobble(0.7, 34);
    await kit.tween(ms, k => {
      this.shown = 1 - k;
      this.route = this.measureRoute();
      this.draw(0);
      onEnd?.(this.route[this.route.length - 1]);
    }, 'in');
    this.remove();
  }

  remove() {
    this.stops.forEach(stop => stop?.());
    this.ground.remove();
    this.sprite.remove();
  }
}

// A smooth path through points a..b, joining up with the pieces before and after it.
export function piece(pts, a, b) {
  const start = a === 0 ? pts[0] : mid(pts[a - 1], pts[a]);
  let d = `M${f(start.x)} ${f(start.y)}`;
  for (let i = Math.max(a, 1); i < b; i++) {
    const m = mid(pts[i], pts[i + 1]);
    d += `Q${f(pts[i].x)} ${f(pts[i].y)} ${f(m.x)} ${f(m.y)}`;
  }
  const end = b === pts.length - 1 ? pts[b] : mid(pts[b - 1], pts[b]);
  return `${d}L${f(end.x)} ${f(end.y)}`;
}

function shorten(route, k) {
  const n = Math.max(1, (route.length - 1) * k);
  const i = Math.floor(n), q = n - i;
  const out = route.slice(0, i + 1);
  if (route[i + 1]) out.push({ x: route[i].x + (route[i + 1].x - route[i].x) * q, y: route[i].y + (route[i + 1].y - route[i].y) * q });
  return out;
}
