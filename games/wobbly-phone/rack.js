// The driftwood rack: seven wellies that have waited for their feet all along.
import { rack, welly, WELLIES, RACK_SPOTS } from './art-wellies.js';
import { Actor } from './actor.js';

export class Rack {
  constructor(kit, space) {
    this.kit = kit;
    this.sprite = kit.stage.add(rack(kit), { layer: 'back' });
    this.sprite.set(space.place('rack'));
    kit.onLayout(() => this.sprite.set(space.place('rack')));
    this.wellies = kit.shuffle(WELLIES).map((style, i) => {
      const s = kit.stage.add(welly(kit, style), { layer: 'back' });
      s.el.style.pointerEvents = 'none';
      const [x, y] = RACK_SPOTS[i];
      const actor = new Actor(kit, s, () => ({ x: this.sprite.x + x, y: this.sprite.y + y, scale: 1 }));
      return Object.assign(actor, { style });
    });
    kit.tap(this.sprite, () => this.hopAll(), { hit: 85 });
  }

  // One after the other, a Mexican wave in rubber.
  hopAll(height = 34) {
    this.wellies.forEach((w, i) => this.kit.after(i * 70, () => {
      if (w.gone) return;
      w.hop(w.where, 240, height);
      this.kit.sfx('squeak', { pitch: 0.8 + i * 0.07, vol: 0.7 });
    }));
  }
}
