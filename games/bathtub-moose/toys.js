// What floats and what sinks. Every one of them is a small toy of its own.
import { THINGS, fish, pitEyes } from './art-things.js';
import { Spring, clamp, fade, place, slices } from './rig.js';
import { lerp } from './layout.js';

const GRAVITY = 1500;
const DEPTH = { duck: 32, ball: 36, coconut: 34, apple: 32 }; // from the waterline to the underside
const CLONK = { anchor: ['thud', 1.3], spoon: ['ding', 0.75], key: ['ding', 1.25], saucepan: ['ding', 0.5] };
const TALL = { anchor: 40, spoon: 16, key: 20, saucepan: 26 };

export class Floater {
  constructor(g, name, el, slot) {
    Object.assign(this, { g, kit: g.kit, name, el, slot, floats: true, x: 0, y: 0, vx: 0, vy: 0, washed: 0, size: 1, gone: false });
    el.innerHTML = THINGS[name]();
    this.rot = new Spring(0, 60, 4);
    this.squash = new Spring(1, 260, 10);
    this.phase = g.kit.rand(0, 6);
  }
  setLayout(L) { this.L = L; this.x = this.home(); this.y = Math.min(this.g.sea.surface(this.x), this.bed()); this.vx = this.vy = 0; }
  home() { return lerp(this.L.floaters[this.slot], this.L.washed[this.slot], this.washed); }
  bed() { return this.L.floor - DEPTH[this.name] * this.scale() + 4; }
  scale() { return this.size * (this.L.portrait ? 0.86 : 1); }
  spot() { return { x: this.x, y: this.y, r: 76 }; }

  poke() {
    const dry = this.y > this.bed() - 4 && this.g.sea.surface(this.x) > this.bed();
    this.squash.kick(-3.4);
    if (dry) {
      this.vy = -430;
      this.kit.sfx('squeak', { pitch: this.name === 'duck' ? 0.8 : 0.5 });
    } else {
      this.vy += 1050; // dunked deep, and it shoots back up
      this.kit.sfx('bubble', { pitch: 0.8 });
      this.kit.after(230, () => this.kit.sfx('splash', { vol: 0.4, pitch: 1.3 }));
      this.g.sea.kick(this.x, 240);
    }
    this.rot.kick(this.kit.pick([-150, 150]));
  }
  launch(height) {
    this.vy = -Math.sqrt(2 * GRAVITY * height);
    this.rot.kick(this.kit.rand(-260, 260));
    this.squash.kick(3);
  }

  step(dt, t) {
    const { g } = this, surface = g.sea.surface(this.x), bed = this.bed(), rest = Math.min(surface, bed), wasUp = this.y < rest - 6;
    slices(dt, h => {
      this.vy += this.y < rest - 6 ? GRAVITY * h : ((rest - this.y) * 95 - this.vy * 6) * h;
      this.y += this.vy * h;
      if (this.y > bed) { this.y = bed; this.vy *= -0.4; }
      const pull = (this.home() - this.x) * (surface < bed ? 9 : 5) - this.vx * 3.5;
      this.vx += pull * h;
      this.x += this.vx * h;
    });
    if (wasUp && this.y >= rest - 6 && surface < bed && this.vy > 330) g.splashSmall(this.x, this.vy);
    const afloat = surface < bed;
    this.rot.to = (afloat ? g.sea.slope(this.x, 40) * 55 + Math.sin(t * 1.7 + this.phase) * 5 : [8, -14, 10][this.slot]) + clamp(this.vx * 0.12, -40, 40);
    this.rot.step(dt);
    this.squash.step(dt);
    this.draw();
  }
  draw() {
    const sq = clamp(this.squash.x, 0.7, 1.35), s = this.scale();
    place(this.el, { x: this.x, y: this.y, rot: this.rot.x + (this.spin || 0), sx: s * (2 - sq), sy: s * sq });
  }
}

export class Sinker {
  constructor(g, name, el, slot) {
    Object.assign(this, { g, kit: g.kit, name, el, slot, x: 0, y: 0, vy: 0, vx: 0, shoved: 0, size: 1, gone: false });
    el.innerHTML = THINGS[name]();
    this.rot = new Spring(0, 90, 6);
  }
  setLayout(L) { this.L = L; this.x = this.home(); this.y = L.floor + 5; this.vy = 0; }
  home() { return lerp(this.L.sinkers[this.slot], this.L.shoved[this.slot], this.shoved); }
  scale() { return this.size * (this.L.portrait ? 0.86 : 1); }
  spot() { return { x: this.x, y: this.y - TALL[this.name], r: 74 }; }
  poke(power = 1) {
    const [name, pitch] = CLONK[this.name];
    this.kit.sfx(name, { pitch: pitch * this.kit.rand(0.95, 1.05), vol: 0.8 });
    this.vy = -(this.wet() ? 420 : 460) * power;
    this.rot.kick(this.kit.pick([-170, 170]));
    if (this.wet()) this.kit.after(140, () => this.kit.sfx('bubble', { pitch: 1.3, vol: 0.4 }));
  }
  wet() { return this.g.sea.surface(this.x) < this.L.floor - 60; }
  shove() { this.kit.tween(420, k => { this.shoved = k; }); this.poke(0.7); }

  step(dt) {
    const bed = this.L.floor + 5, wasUp = this.y < bed - 3;
    slices(dt, h => {
      const wet = this.g.sea.surface(this.x) < this.y - 20;
      this.vy += (wet ? 260 - this.vy * 4.2 * (this.vy > 0 ? 1.4 : 0.55) : GRAVITY) * h;
      this.y += this.vy * h;
      if (this.y > bed) { this.y = bed; this.vy *= -0.25; }
    });
    if (wasUp && this.y >= bed - 3 && Math.abs(this.vy) > 20) this.kit.sfx('thud', { pitch: 1.6, vol: 0.2 });
    this.x = this.home();
    this.rot.to = this.y < bed - 4 ? Math.sin(this.y * 0.06) * 14 : 0;
    this.rot.step(dt);
    this.draw();
  }
  draw() { place(this.el, { x: this.x, y: this.y, rot: this.rot.x + (this.spin || 0), sx: this.scale(), sy: this.scale() }); }
}

// Two fish that need water around them. When it gets shallow they slip into the pit.
export class Shoal {
  constructor(g, el) {
    this.g = g;
    el.innerHTML = `<g class="eyes-in-pit">${pitEyes()}</g>${[0, 1].map(() => `<g class="fish">${fish()}</g>`).join('')}`;
    this.fish = [...el.querySelectorAll('.fish')].map((node, i) => ({ node, i, x: 0, y: 0, dir: i ? 1 : -1, t: i * 3 }));
    this.eyes = el.querySelector('.eyes-in-pit');
    this.home = 1; // 1: out at sea, 0: in the pit
    this.gone = false;
  }
  setLayout(L) { this.L = L; }
  step(dt, t) {
    const { L, g } = this, room = L.floor - g.sea.y, out = !this.gone && room > 110;
    this.home += clamp((out ? 1 : 0) - this.home, -dt * 1.6, dt * 1.6);
    fade(this.eyes, this.gone ? 0 : clamp(1 - this.home * 2, 0, 1) * (g.sea.y > L.latch ? 0 : 1));
    place(this.eyes, { x: L.pitX - 34 * L.s, y: L.floor + 34 * L.s + Math.sin(t * 1.4) * 5, sx: L.s, sy: L.s });
    const mid = (L.pit[0] + 60) / 2, span = mid - 110;
    this.fish.forEach((f, i) => {
      f.t += dt * (0.32 + i * 0.09) * (f.fright > 0 ? 4 : 1);
      f.fright = Math.max(0, (f.fright || 0) - dt);
      const swimX = mid + Math.sin(f.t + i * 2) * span, dir = Math.cos(f.t + i * 2) > 0 ? 1 : -1;
      const swimY = lerp(g.sea.y, L.floor, 0.45 + i * 0.22) + Math.sin(t * 1.3 + i) * 10;
      // Home along the sea floor and then down into the pit, never through the sand.
      const away = 1 - this.home, dive = clamp(away * 2.5 - 1.5, 0, 1);
      f.x = lerp(swimX, L.pitX, clamp(away * 1.6, 0, 1));
      f.y = lerp(Math.min(swimY, L.floor - 22), L.floor - 22, clamp(away * 3, 0, 1)) + dive * 80;
      f.dir += (dir - f.dir) * Math.min(1, dt * 6);
      f.shown = clamp(this.home * 4 - 0.4, 0, 1) * (room > 34 ? 1 : 0);
      if (f.leaping) return;
      fade(f.node, f.shown);
      place(f.node, { x: f.x, y: f.y, rot: Math.sin(t * 5 + i) * 4, sx: (f.dir || 0.01) * L.s, sy: L.s });
    });
  }
  spots() { return this.fish.filter(f => f.shown > 0.5 && !f.leaping).map(f => ({ x: f.x, y: f.y, r: 60, poke: () => { f.fright = 0.8; this.g.kit.sfx('bubble', { pitch: 1.5 }); this.g.kit.sfx('squeak', { pitch: 1.2, vol: 0.5 }); } })); }
  // One fish jumps in an arc; `to` is a world point or a function that returns one.
  leap(i, from, to, ms, height, delay = 0) {
    const f = this.fish[i], { kit } = this.g;
    f.leaping = true;
    return kit.wait(delay).then(() => {
      kit.sfx('splash', { pitch: 1.6, vol: 0.5 });
      fade(f.node, 1);
      const s = this.L.s, end = typeof to === 'function' ? to : () => to;
      return kit.tween(ms, k => {
        const b = end();
        const x = lerp(from.x, b.x, k), y = lerp(from.y, b.y, k) - Math.sin(Math.PI * k) * height, way = Math.sign(b.x - from.x) || 1;
        place(f.node, { x, y, rot: way * lerp(-65, 75, k), sx: way * s, sy: s });
      }, 'linear');
    }).then(() => { f.leaping = false; fade(f.node, 0); });
  }
}
