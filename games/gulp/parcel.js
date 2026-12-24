// The thing Bernard is about to deliver: out of the bag, against his belly, into somebody's hands.
import { parcelArt } from './parcel-art.js';
import { lerp } from './motion.js';

const SIZE = 0.62;

export class Parcel {
  constructor(town, name) {
    Object.assign(this, { town, name, grown: 0, k: 1 });
    this.sprite = town.kit.stage.add(parcelArt(town.kit, name), { scale: 0 });
    this.sprite.el.setAttribute('pointer-events', 'none');
    this.place = this.belly = () => {
      const { pose: p } = town.bernard;
      return { ...town.bernard.spot(2, 40), rot: p.roll + p.lean, scale: SIZE * p.size };
    };
    this.stop = town.kit.frame(() => this.follow());
  }

  follow() {
    const { x, y, rot = 0, scale = SIZE } = this.place();
    this.sprite.set({ x, y, rot, scale: Math.max(0.001, scale * this.grown * this.town.layout.k) });
  }

  takeOut() {
    this.town.kit.sfx('pop', { pitch: 0.9, vol: 0.5 });
    return this.town.kit.tween(300, k => { this.grown = k; }, 'back');
  }

  // Moves over to another place, wherever both of them are by then.
  go(place, ms = 260, arc = 40) {
    const from = this.place;
    let k = 0;
    this.place = () => {
      const a = from(), b = { rot: 0, scale: SIZE, ...place() };
      return {
        x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * arc,
        rot: lerp(a.rot, b.rot, k), scale: lerp(a.scale, b.scale, k),
      };
    };
    return this.town.kit.tween(ms, q => { k = q; }, 'inOut').then(() => { this.place = place; });
  }

  // Into the neighbour's hands, at a spot on their own tile.
  async handOver(stop, x, y, ms = 220, scale = SIZE) {
    await this.go(() => ({ ...stop.at(x, y), scale }), ms);
    stop.give(this.name, x, y, scale);
    this.town.kit.sfx('ding', { pitch: 1.2, vol: 0.5 });
    this.remove();
  }

  // Not this time.
  async putBack() {
    const from = this.grown;
    await this.town.kit.tween(180, k => { this.grown = from * (1 - k); }, 'in');
    this.remove();
  }

  remove() {
    this.stop();
    this.sprite.remove();
  }
}
