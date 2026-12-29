// One hay wagon: a row of sleepers under one quilt. Everything in it is drawn in the wagon's own units,
// which are stage units as long as it stands still.
import { TOES, cabbageSvg, hemLine, patchworkSvg, plankSvg, postSvg, toesSvg, wagonBackSvg, wheelSvg } from './art-barn.js';
import { pawSvg } from './art-faces.js';
import { ease, f1 } from './shapes.js';
import { Sleeper } from './sleeper.js';

export const HEM = { snug: 102, loose: 134, fist: 92, lap: 226 };
const PARTS = ['back', 'posts', 'cabbages', 'bodies', 'quilt', 'lump', 'fists', 'toes', 'heads', 'flaps', 'front', 'wheels'];
let ids = 0;

export class Wagon {
  // beds: [{who, n} | null] from left to right; null is a cabbage without anybody (the lump lies below it).
  constructor(world, beds) {
    const { kit } = world;
    Object.assign(this, { world, kit, beds, size: beds.length, clip: `jammy-kisses-quilt-${ids++}`, bounce: 0, bounceV: 0, tip: 0, tipV: 0, wavy: 1, flash: 0 });
    this.sprite = kit.stage.add(PARTS.map(p => `<g class="${p}"></g>`).join('')).set({ x: 0 });
    this.g = Object.fromEntries(PARTS.map(p => [p, this.sprite.find(`.${p}`)]));
    this.x = 0;
    this.hems = beds.map(() => ({ v: HEM.loose, sag: 0 }));
    const mount = { base: () => ({ x: this.x, y: this.bounce }), body: this.g.bodies, head: this.g.heads, front: s => { if (this.g.heads.lastElementChild !== s.head) this.g.heads.append(s.head); } };
    this.mount = mount;
    this.sleepers = [];
    beds.forEach((b, i) => { if (b) this.seat(b.who, i, b.n); });
    this.empty = beds.indexOf(null);
    this.build();
  }

  seat(who, bed, n = 0) {
    const L = this.world.L;
    const s = new Sleeper(this.world, { who, mount: this.mount, place: L.face(this.size, bed), scale: L.faceScale(this.size) });
    s.bed = bed;
    s.wagon = this;
    s.n = n;
    s.show(n);
    s.calm();
    this.sleepers.push(s);
    this.sleepers.sort((a, b) => a.bed - b.bed);
    return s;
  }

  // Draws whatever depends on the layout, at the start and when the screen turns.
  build() {
    const { kit, g } = this, { L, recipes } = this.world, w = L.wagon;
    const places = this.places = this.beds.map((_, i) => L.face(this.size, i));
    const zig = L.portrait && this.size === 4, cs = zig ? 0.86 : L.portrait ? 0.92 : 1;
    this.sleepers.forEach(s => { s.place = { ...places[s.bed] }; s.scale = L.faceScale(this.size); s.neckKey = ''; });
    g.back.innerHTML = wagonBackSvg(kit, w, places);
    g.posts.innerHTML = postSvg(kit, w.left, w) + postSvg(kit, w.right, w);
    g.cabbages.innerHTML = places.map(p => `<g data-x="${p.x}" data-y="${p.y + 36}"><g transform="scale(${cs})">${cabbageSvg(kit)}</g></g>`).join('');
    this.cabbages = [...g.cabbages.children].map((el, i) => ({ el, x: places[i].x, y: places[i].y + 36, off: this.cabbages?.[i].off || 0, key: null }));
    const top = Math.min(...places.map(p => p.y)) + 80;
    g.quilt.innerHTML = `<clipPath id="${this.clip}"><path/></clipPath><g clip-path="url(#${this.clip})"><g class="cloth">${patchworkSvg(kit, w, top)}</g>` +
      `<path class="fold" fill="none" stroke="${kit.color.ink.base}" stroke-width="58" opacity=".13"/><rect x="${w.quiltLeft}" y="${w.quiltBottom - 26}" width="${w.quiltRight - w.quiltLeft}" height="30" fill="${kit.color.ink.base}" opacity=".18"/></g>` +
      `<path class="hem" fill="none" stroke="${kit.mix(kit.color.sand.light, kit.color.lagoon.shade, 0.22)}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path class="stitch" fill="none" stroke="${kit.color.lagoon.shade}" stroke-width="4" stroke-dasharray="12 12" stroke-linecap="round" opacity=".7"/>`;
    this.quilt = { cut: g.quilt.querySelector('clipPath path'), hem: g.quilt.querySelector('.hem'), stitch: g.quilt.querySelector('.stitch'), fold: g.quilt.querySelector('.fold') };
    this.hemKey = '';
    this.drawToes(recipes);
    this.drawFists();
    g.front.innerHTML = plankSvg(kit, w);
    g.wheels.innerHTML = w.hubs.map(x => `<g data-x="${x}">${wheelSvg(kit, w.r)}</g>`).join('');
    this.world.refreshLump?.(this);
    this.draw(true);
  }

  drawToes(recipes) {
    const w = this.world.L.wagon;
    this.toeAt = this.sleepers.map(s => ({ s, x: s.place.x, y: w.toes - 6 }));
    this.g.toes.innerHTML = this.toeAt.map(t => `<g>${toesSvg(this.kit, recipes[t.s.who], TOES[t.s.who] || 'paw')}</g>`).join('');
    this.toeAt.forEach((t, i) => { t.el = this.g.toes.children[i]; t.wave = this.toeAt[i].wave || 0; });
  }

  drawFists() {
    this.g.fists.innerHTML = this.sleepers.map(s => `<g>${[-46, 46].map(x => `<g transform="translate(${x} 0) scale(.78)">${pawSvg(this.kit, s.r)}</g>`).join('')}</g>`).join('');
  }

  // --- the quilt ---
  setHem(kind, ms = 260, easing = 'back') {
    const { glide } = this.world;
    this.hemKind = kind;
    glide(this, { wavy: kind === 'snug' ? 0 : 1 }, ms);
    this.sleepers.forEach(s => glide(this.hems[s.bed], { v: s.tall ? HEM.lap : HEM[kind], sag: 0 }, ms, easing));
    if (this.empty >= 0 && !this.sleepers.some(s => s.bed === this.empty)) glide(this.hems[this.empty], { v: HEM.loose + (kind === 'snug' ? -14 : 0) }, ms, easing);
  }
  hemAt(bed) { return this.places[bed].y + this.hems[bed].v; }

  kick(v, side = 0) { this.bounceV -= v * 11; this.tipV += side * v * 0.9; }

  neighbour(s, dir) {
    const bed = s.bed + dir;
    if (bed < 0 || bed >= this.size) return { kind: 'post' };
    const other = this.sleepers.find(o => o.bed === bed);
    return other ? { kind: 'face', who: other } : { kind: 'cabbage', bed };
  }

  // The nearest bed whose circle holds p, both in stage units.
  bedAt(p, radius) {
    let best = -1, d0 = radius;
    this.places.forEach((q, i) => {
      const d = Math.hypot(p.x - q.x - this.x, p.y - q.y - 15);
      if (d < d0) { d0 = d; best = i; }
    });
    return best;
  }

  step(dt, t) {
    for (let left = Math.min(dt, 60); left > 0; left -= 8) {
      const s = Math.min(left, 8) / 1000;
      this.bounceV += (-this.bounce * 700 - this.bounceV * 15) * s;
      this.bounce += this.bounceV * s;
      this.tipV += (-this.tip * 420 - this.tipV * 9) * s;
      this.tip += this.tipV * s;
    }
    this.sleepers.forEach(s => s.step(dt, t));
    this.toeAt.forEach(q => {
      const want = (q.s.feet || 0) + (q.wave || 0);
      q.now = (q.now || 0) + (want - (q.now || 0)) * ease(dt, 90);
    });
    this.draw(false, t);
  }

  draw(force, t = 0) {
    const { L } = this.world, w = L.wagon;
    const cx = L.w / 2;
    this.sprite.el.setAttribute('transform', `translate(${f1(this.x)} ${f1(this.bounce)}) rotate(${this.tip.toFixed(2)} ${cx} ${w.plank})`);
    const breath = Math.sin(t / 900) * 1.6;
    const points = this.places.map((p, i) => ({ x: p.x, y: p.y + this.hems[i].v + breath, sag: this.hems[i].sag }));
    const flat = Math.min(75, (this.places[1].x - this.places[0].x) * 0.4);
    const line = hemLine(points, w, flat, 5 * this.wavy);
    if (force || line !== this.hemKey) {
      this.hemKey = line;
      this.quilt.cut.setAttribute('d', `${line}L${w.quiltRight} ${w.quiltBottom}H${w.quiltLeft}Z`);
      for (const k of ['hem', 'stitch', 'fold']) this.quilt[k].setAttribute('d', line);
    }
    this.quilt.hem.setAttribute('stroke-width', f1(22 + 10 * this.flash));
    this.cabbages.forEach((c, i) => {
      const s = this.sleepers.find(o => o.bed === i), press = s && s.lift < 8 ? 1 - Math.min(0.06, Math.max(0, s.squash) * 0.3) : 1.03;
      const key = `translate(${f1(c.x + c.off)} ${f1(c.y)}) rotate(${f1(c.off * 0.5)}) scale(1 ${press.toFixed(3)})`;
      if (key !== c.key) { c.key = key; c.el.setAttribute('transform', key); }
    });
    this.toeAt.forEach(q => {
      const k = q.now || 0, key = `translate(${f1(q.x)} ${f1(q.y - 26 * k)}) rotate(${f1((q.wag || 0))}) scale(${(1 + 0.12 * k).toFixed(3)})`;
      if (key !== q.key) { q.key = key; q.el.setAttribute('transform', key); }
    });
    this.sleepers.forEach((s, i) => {
      const f = this.g.fists.children[i], on = s.fists > 0.02;
      if (!f) return;
      f.setAttribute('opacity', on ? '1' : '0');
      if (on) f.setAttribute('transform', `translate(${f1(s.place.x + s.tremble)} ${f1(this.hemAt(s.bed) - 8 + 40 * (1 - s.fists))}) scale(${s.scale})`);
    });
    [...this.g.wheels.children].forEach((el, i) => el.setAttribute('transform', `translate(${w.hubs[i]} ${w.hubY}) rotate(${f1((this.x / w.r) * 57.3 + 12)})`));
    this.world.drawLump?.(this, t);
  }

  remove() { this.sleepers.forEach(s => s.remove()); this.sprite.remove(); }
}
