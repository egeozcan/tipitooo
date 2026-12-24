// Trudy's wrong guesses. They stay where they fell; one of them is a clue.
import { guess } from './art-things.js';
import { Actor } from './actor.js';
import { thingSound } from './sounds.js';

export class Pile {
  // onClue(): the clue was poked.
  constructor(kit, space, onClue) {
    Object.assign(this, { kit, space, onClue, things: [] });
    this.area = kit.stage.add('', { layer: 'back' });
    kit.onLayout(() => {
      const spots = [0, 1, 2].map(i => space.place('pile', i));
      this.area.set({ x: spots.reduce((s, p) => s + p.x, 0) / 3, y: spots.reduce((s, p) => s + p.y, 0) / 3 });
    });
    this.tap = kit.tap(this.area, pt => this.poke(pt), { hit: 85 });
  }

  // Drops something from `from` by way of Trudy's head.
  async add(id, from, bonk, { clue, fast } = {}) {
    const { kit, space } = this;
    const i = this.things.length;
    const sprite = kit.stage.add(guess(kit, id), { layer: 'front' });
    sprite.el.style.pointerEvents = 'none';
    const thing = Object.assign(new Actor(kit, sprite, from), { id, clue });
    this.things.push(thing);
    await thing.go(bonk, fast ? 160 : 260, { height: 30, ease: 'linear' });
    kit.sfx('drum', { pitch: 1.3, vol: 0.6 });
    this.onBonk?.();
    kit.tween(360, k => { thing.off.rot = 360 * k; }, 'linear').then(() => { thing.off.rot = 0; });
    await thing.go(() => space.place('pile', i), fast ? 240 : 380, { height: 110, ease: 'linear' });
    kit.stage.layers.back.append(sprite.el);
    sprite.squash();
    kit.sfx('thud', { pitch: 1.5, vol: 0.4 });
  }

  poke(pt) {
    const { kit } = this;
    const near = [...this.things].filter(t => !t.gone).sort((a, b) => Math.hypot(a.x - pt.x, a.y - pt.y) - Math.hypot(b.x - pt.x, b.y - pt.y))[0];
    if (!near) return kit.puff(pt.x, pt.y, { color: kit.color.sand.light });
    near.hop(near.where, 300, 46);
    if (near.clue) this.onClue();
    else thingSound(kit, near.id);
  }
}
