// Rain, the cloud that makes it, and the light that leaks past it.
import { cloud } from './art-scenery.js';
import { spots } from './layout.js';

const POOL = 64;
const IN_FRONT = 18;
const SLANT = 0.16;

export class Weather {
  constructor({ kit, targets }) {
    Object.assign(this, { kit, targets });
    this.want = 0; // how many drops should be falling
    this.at = 'wet';
    this.held = false; // the rain hangs in the air
    this.hot = null; // returns a circle where drops turn to steam
    this.beam = null; // a column { x, r } where no drop falls
    this.cloud = kit.stage.add(cloud(kit), { layer: 'back' }).float(7, 3600);
    const streaks = n => Array.from({ length: n }, () => '<path d="M0-24V18" stroke-width="7"/>').join('');
    const sheet = (n, layer) => {
      const s = kit.stage.add(`<g stroke="${kit.mix(kit.color.ocean.light, '#ffffff', 0.5)}" stroke-opacity=".8" stroke-linecap="round">${streaks(n)}</g>`, { layer });
      s.el.setAttribute('pointer-events', 'none');
      return s.findAll('path');
    };
    this.drops = [...sheet(POOL - IN_FRONT, 'back').map(el => ({ el })), ...sheet(IN_FRONT, 'front').map(el => ({ el, near: true }))];
    this.drops.forEach(d => this.stop(d));
    this.splats = kit.stage.add(Array.from({ length: 6 }, () => `<ellipse rx="1" ry=".3" fill="none" stroke="${kit.color.snow.shade}" stroke-width=".16" opacity="0"/>`).join(''), { layer: 'back' });
    this.splats.el.setAttribute('pointer-events', 'none');
    this.rings = this.splats.findAll('ellipse').map(el => ({ el, age: 1e9 }));
    this.beat = 0;
    kit.frame(dt => this.update(dt));
  }

  place() {
    if (this.at !== 'gone') this.cloud.set(spots(this.kit).cloud[this.at]);
  }

  move(where, ms, ease = 'inOut') {
    this.at = where;
    // The storm cloud is so big that its face would hang above the screen.
    this.cloud.find('.face').setAttribute('transform', where === 'storm' ? 'translate(-2 26) scale(.72)' : '');
    return this.cloud.to(spots(this.kit).cloud[where], ms, ease).then(() => { if (this.at === where) this.place(); });
  }

  rain(n) {
    this.want = n;
    this.move('wet', 700);
  }

  // It never quite stops: one drop a second keeps falling from the cloud's corner.
  clear() {
    this.want = 0;
    this.move('dry', 850);
  }

  update(dt) {
    if (this.held) return;
    const { view } = this.kit.stage;
    const falling = this.drops.filter(d => !d.idle).length;
    for (let i = falling, budget = 1 + Math.floor(dt / 24); i < this.want && budget > 0; i++, budget--) this.spawn(view);
    this.beat += dt;
    if (this.beat > 480) {
      this.beat = 0;
      if (this.want > 8) this.kit.sfx('shaker', { pitch: this.kit.rand(0.5, 0.7), vol: 0.06 + this.want * 0.0015 });
    }
    if (!this.want && this.at === 'dry' && !falling && (this.pause = (this.pause || 0) + dt) > 700) {
      this.pause = 0;
      this.drip();
    }
    for (const d of this.drops) if (!d.idle) this.fall(d, dt);
    for (const r of this.rings) if (r.age < 400) this.spread(r, dt);
  }

  launch(d, x, y, floor, thing) {
    Object.assign(d, { idle: false, x, y, floor, thing, speed: this.kit.rand(0.85, 1.15) * (d.near ? 1.25 : 1) });
    d.el.style.display = '';
  }

  spawn(view) {
    const d = this.kit.pick(this.drops.filter(q => q.idle));
    if (!d) return;
    const { kit } = this;
    // Every fifth drop or so aims at something on the table.
    const thing = d.near && kit.chance(0.5) ? kit.pick([...this.targets(), null]) : null;
    const floor = thing ? thing.sprite.y - 40 : kit.rand(spots(kit).horizon, view.y + view.h - 20);
    const top = view.y - kit.rand(30, 260);
    const x = thing ? thing.sprite.x + kit.rand(-34, 34) + (floor - top) * SLANT : kit.rand(view.x - 20, view.x + view.w + 160);
    this.launch(d, x, top, floor, thing);
  }

  drip() {
    const d = this.drops.find(q => q.idle);
    const { x, y } = this.cloud;
    if (d) this.launch(d, x + this.kit.rand(-70, 80), y + 40, spots(this.kit).horizon + 60);
  }

  // The grumpy cloud answers a poke with a few extra drops.
  burst() {
    const { x, y, scale } = this.cloud;
    this.drops.filter(q => q.idle).slice(0, 6).forEach((d, i) => this.launch(d, x + (i - 2.5) * 60 * scale, y + 50 * scale, spots(this.kit).horizon + 40 + i * 14));
  }

  fall(d, dt) {
    const step = dt * 1.05 * d.speed;
    d.y += step;
    d.x -= step * SLANT;
    if (d.y >= d.floor) return this.land(d);
    if (this.beam && Math.abs(d.x - this.beam.x) < this.beam.r) return this.stop(d);
    const hot = this.hot?.();
    if (hot && Math.hypot(d.x - hot.x, d.y - hot.y) < hot.r) {
      if (d.near) this.kit.puff(d.x, d.y, { n: 2 });
      return this.stop(d);
    }
    d.el.setAttribute('transform', `translate(${d.x.toFixed(0)} ${d.y.toFixed(0)}) rotate(9)`);
  }

  stop(d) {
    d.idle = true;
    d.el.style.display = 'none';
  }

  land(d) {
    this.stop(d);
    if (d.thing?.at === 'table') {
      d.thing.plink();
      this.kit.sfx('bubble', { pitch: this.kit.rand(1.6, 2), vol: 0.08 });
      this.splash(d.x, d.floor, 26);
    } else this.splash(d.x, d.y, 34);
  }

  splash(x, y, size) {
    const r = this.rings.find(q => q.age >= 400);
    if (r) Object.assign(r, { age: 0, x, y, size });
  }

  spread(r, dt) {
    r.age += dt;
    const k = Math.min(1, r.age / 400);
    r.el.setAttribute('transform', `translate(${r.x.toFixed(0)} ${r.y.toFixed(0)}) scale(${(4 + r.size * k).toFixed(1)})`);
    r.el.setAttribute('opacity', (0.8 * (1 - k)).toFixed(2));
  }

  // Warm light turns drops into little puffs.
  steam(p, radius = 300) {
    let n = 0;
    for (const d of this.drops) {
      if (d.idle || Math.hypot(d.x - p.x, d.y - p.y) > radius) continue;
      this.stop(d);
      if (n++ < 7) this.kit.puff(d.x, d.y, { n: 2 });
    }
  }

  // Everything stops in mid-air, or falls again.
  hold(on) { this.held = on; }

  vanish() {
    this.drops.forEach(d => this.stop(d));
    this.want = 0;
    this.held = false;
  }

  // "Oof!" A sun in the belly turns it white, tiny and polite.
  bonked() {
    const { cloud: c } = this;
    c.find('.grey').setAttribute('opacity', 0);
    c.find('.white').setAttribute('opacity', 1);
    c.find('.cross').setAttribute('opacity', 0);
    c.find('.oof').setAttribute('opacity', 1);
    const { view } = this.kit.stage;
    const s = c.scale;
    this.at = 'gone';
    c.to({ y: c.y - 90, scale: s * 0.6 }, 260, 'out')
      .then(() => c.to({ scale: 0.36, x: view.x + 40, y: view.y + 60 }, 1500, 'inOut'))
      .then(() => c.to({ x: view.x - 240 }, 5200, 'in'))
      .then(() => c.set({ opacity: 0 }));
  }
}
