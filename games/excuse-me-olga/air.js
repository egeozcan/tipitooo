// Things that fly: whatever comes out of Olga, whatever goes in, and the feathers in between.
import { LENGTH, THING_ART, signature, transformOf } from './things.js';
import { lerp } from './neck.js';
import { plumeFeather, smokeRing } from './scenery.js';
import { plum } from './olga-art.js';

export class Air {
  constructor(kit) { this.kit = kit; }

  thing(name, at, scale) {
    return this.kit.stage.add(`<g class="mine">${THING_ART[name]()}</g>`, { ...at, scale, layer: 'front' });
  }

  // An arc with one spin. to() is asked on every frame: { x, y, scale }.
  async throwTo(sprite, to, ms, { height = 150, spin = 360 } = {}) {
    const from = { x: sprite.x, y: sprite.y, scale: sprite.scale };
    this.kit.sfx('whoosh', { vol: 0.5, pitch: 1.2 });
    await this.kit.tween(ms, k => {
      const end = to();
      sprite.set({ x: lerp(from.x, end.x, k), y: lerp(from.y, end.y, k) - Math.sin(Math.PI * k) * height, scale: lerp(from.scale, end.scale, Math.min(1, k * 1.5)), rot: spin * k });
    }, 'linear');
  }

  // Slurped up like a noodle.
  async slurp(name, from, scale, beak, ms = 250) {
    const sprite = this.thing(name, from, scale);
    this.kit.sfx('slide', { pitch: 1.6, vol: 0.7 });
    await this.kit.tween(ms, k => {
      const end = beak();
      sprite.set({ x: lerp(from.x, end.x, k), y: lerp(from.y, end.y, k), scale: scale * (1 - 0.72 * k), rot: 200 * k });
    }, 'in');
    sprite.remove();
    this.kit.sfx('pop', { pitch: 0.7 });
  }

  dance(sprite, name) {
    const el = sprite.find('.mine'), ms = LENGTH[name];
    return this.kit.tween(ms, k => el.setAttribute('transform', transformOf(signature(name, k === 1 ? -1 : k * ms))), 'linear');
  }

  feathers(at, n, wild = 1) {
    const { kit } = this;
    for (let i = 0; i < n; i++) {
      const s = kit.stage.add(plumeFeather(i % 3 ? plum().light : '#FFFFFF'), { ...at, scale: kit.rand(0.6, 1.1), rot: kit.rand(0, 360), layer: 'front' });
      const dx = kit.rand(-120, 220) * wild, up = kit.rand(40, 130) * wild, fall = kit.rand(200, 380), turn = kit.rand(-200, 200), ms = kit.rand(1300, 2100);
      kit.tween(ms, k => s.set({
        x: at.x + dx * (1 - (1 - k) ** 2) + Math.sin(k * 9 + i) * 26 * k, y: at.y - up * Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) + fall * k * k,
        rot: turn * k + Math.sin(k * 9) * 40, opacity: Math.min(1, (1 - k) * 4),
      }), 'linear').then(() => s.remove());
    }
  }

  smoke(at, scale = 1) {
    const s = this.kit.stage.add(smokeRing(), { ...at, scale: 0.3 * scale, layer: 'front' });
    s.to({ x: at.x + 70, y: at.y - 70, scale: 1.3 * scale, rot: 20, opacity: 0 }, 1500).then(() => s.remove());
  }
}
