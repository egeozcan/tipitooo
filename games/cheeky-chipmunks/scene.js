// The clearing and everything in it that answers a poke without belonging to the game.
import * as art from './art-scenery.js';
import { spots } from './layout.js';
import { clamp } from './spring.js';

const FLAGS = 9;

export class Scene {
  constructor(kit) {
    this.kit = kit;
    this.sunny = 0; // how much of the blue sky shows
    this.flash = 0;
    this.flashSize = 0;
    this.gloom = 0.22;
    this.wind = 0; // 0: the bunting hangs wet, 1: it flutters
    this.bg = kit.stage.background(art.clearing(kit));
    this.find = sel => this.bg.querySelector(sel);
    this.bunting = kit.stage.add('', { layer: 'back' });
    this.log = kit.stage.add('');
    this.stump = kit.stage.add(art.stump(kit));
    this.mushrooms = kit.stage.add(art.mushrooms(kit));
    this.puddles = spots(kit).puddles.map(() => kit.stage.add(art.puddle(kit), { layer: 'back' }));
    this.puddleSize = 0.6;
    this.flowers = spots(kit).flowers.map((_, i) => {
      const sprite = kit.stage.add(art.flower(kit, i)).sway(4, 2600);
      return { sprite, open: false, i };
    });
    kit.frame((dt, t) => this.update(dt, t));
  }

  place() {
    const { kit } = this;
    const s = spots(kit);
    this.find('.land').setAttribute('transform', `translate(0 ${s.land})`);
    this.log.art(art.log(kit, s.log.w, s.log.h));
    this.log.set({ x: s.log.x, y: s.log.y });
    this.mushrooms.set({ x: s.log.x + s.log.w * 0.075, y: s.log.y + s.log.h * 0.55 });
    this.stump.el.style.display = s.stump ? '' : 'none';
    if (s.stump) this.stump.set(s.stump);
    this.puddles.forEach((p, i) => p.set({ ...s.puddles[i], scale: this.puddleSize }));
    this.flowers.forEach((f, i) => f.sprite.set(s.flowers[i]));
    const { left, right, sag } = s.bunting;
    const points = Array.from({ length: FLAGS + 2 }, (_, i) => {
      const k = i / (FLAGS + 1);
      return { x: Math.round(left.x + (right.x - left.x) * k), y: Math.round(left.y + Math.sin(k * Math.PI) * sag) };
    });
    this.bunting.art(art.bunting(kit, points));
    this.flags = this.bunting.findAll('.flag');
  }

  update(dt, t) {
    this.flash = Math.max(0, this.flash - dt / 420);
    this.paint(clamp(this.sunny + this.flash * this.flashSize, 0, 1), this.gloom * (1 - this.flash * 0.4));
    this.flags.forEach((f, i) => {
      const wave = Math.sin(t / (260 - this.wind * 120) + i * 0.9);
      f.setAttribute('transform', `rotate(${(wave * (2 + this.wind * 9)).toFixed(1)}) scale(${(0.78 + this.wind * 0.22).toFixed(2)} ${(1.04 + wave * 0.05 * this.wind).toFixed(2)})`);
    });
  }

  paint(sunny, gloom) {
    if (sunny !== this.shownSunny) this.bg.querySelectorAll('.sunny').forEach(el => el.setAttribute('opacity', sunny.toFixed(3)));
    if (gloom !== this.shownGloom) this.find('.gloom').setAttribute('opacity', gloom.toFixed(3));
    this.shownSunny = sunny;
    this.shownGloom = gloom;
  }

  // A blink of blue sky when warm light leaks out.
  lighten(size) {
    this.flash = 1;
    this.flashSize = size;
  }

  dim(gloom, ms) {
    const from = this.gloom;
    return this.kit.tween(ms, k => { this.gloom = from + (gloom - from) * k; }, 'inOut');
  }

  brighten(ms) {
    this.dim(0, ms);
    return this.kit.tween(ms, k => { this.sunny = k; this.wind = k; }, 'inOut');
  }

  growPuddles(size) {
    this.puddleSize = size;
    this.puddles.forEach(p => p.to({ scale: size }, 700, 'inOut'));
  }

  async open(flower, delay = 0) {
    if (flower.open) return;
    flower.open = true;
    await this.kit.wait(delay);
    flower.sprite.find('.bud').setAttribute('opacity', 0);
    const bloom = flower.sprite.find('.bloom');
    this.kit.sfx('pop', { pitch: 1.5 + flower.i * 0.08, vol: 0.3 });
    await this.kit.tween(620, k => bloom.setAttribute('transform', `scale(${Math.max(0, k)}) rotate(${(1 - k) * -120})`), 'elastic');
  }

  // Flowers open wherever the warmth reaches, nearest first.
  openNear(p, n) {
    const byDistance = [...this.flowers].sort((a, b) => Math.hypot(a.sprite.x - p.x, a.sprite.y - p.y) - Math.hypot(b.sprite.x - p.x, b.sprite.y - p.y));
    byDistance.slice(0, n).forEach((f, i) => this.open(f, i * 160));
  }

  openAll(p) {
    this.flowers.forEach(f => this.open(f, Math.hypot(f.sprite.x - p.x, f.sprite.y - p.y) * 0.6));
  }

  // --- pokes ---
  listen(touched) {
    const { kit } = this;
    const on = (sprite, fn, hit = 65) => kit.tap(sprite, pt => { touched(pt); fn(pt); }, { hit });
    on(this.bunting, pt => {
      kit.sfx(this.wind ? 'rustle' : 'splash', { pitch: 1.3, vol: 0.5 });
      this.bunting.react(420, k => ({ y: Math.sin(k * Math.PI * 3) * 8 * (1 - k) }), 'settle');
      if (!this.wind) kit.puff(pt.x, pt.y + 20, { color: kit.color.ocean.light, n: 4 });
    }, 0);
    const wood = pt => {
      kit.sfx('thud', { pitch: 1.2, vol: 0.7 });
      kit.puff(pt.x, pt.y, { color: kit.mix(kit.color.leaf.base, kit.color.stone.base, 0.3), n: 5 });
    };
    on(this.log, pt => { wood(pt); this.log.react(200, k => ({ y: Math.sin(k * Math.PI) * 4 }), 'settle'); }, 0);
    on(this.stump, wood, 0);
    on(this.mushrooms, () => { kit.sfx('boing', { pitch: 1.6, vol: 0.5 }); this.mushrooms.squash(); }, 40);
    this.puddles.forEach(p => on(p, pt => {
      kit.sfx('splash', { vol: 0.8 });
      kit.ring(pt.x, pt.y, { color: kit.color.ocean.light });
      kit.puff(pt.x, pt.y, { color: kit.color.ocean.light, n: 5 });
      p.squash();
    }));
    this.flowers.forEach(f => on(f.sprite, () => this.pokeFlower(f)));
  }

  pokeFlower(f) {
    const { kit } = this;
    const { x, y } = f.sprite;
    if (f.open) {
      f.sprite.react(520, k => ({ rot: 360 * k, sx: 1 + Math.sin(k * Math.PI) * 0.2, sy: 1 + Math.sin(k * Math.PI) * 0.2 }), 'out');
      kit.after(530, () => { f.sprite.fx.rot = 0; });
      kit.note(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'][f.i], { type: 'bell', vol: 0.4 });
      return;
    }
    f.sprite.wiggle();
    kit.sfx('bubble', { pitch: 1.7, vol: 0.5 });
    kit.puff(x, y - 20, { color: kit.color.ocean.light, n: 3 });
  }
}
