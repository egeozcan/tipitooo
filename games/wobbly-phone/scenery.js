// The sea floor and everything on it that nobody needs, but everybody pokes.
import { seaDefs, seaFloor, seaweed, rocks, starfish } from './art-scenery.js';

export class Scenery {
  constructor(kit, space) {
    Object.assign(this, { kit, space });
    kit.stage.defs(seaDefs(kit));
    kit.stage.background(seaFloor(kit));
    this.sea = kit.stage.bg.querySelector('.sea');
    this.side = 0; // 0 seen from above, 1 from the side
    this.weeds = [this.weed('weedA', 0), this.weed('weedB', 1)];
    this.rocks = this.thing(rocks(kit), 'rocks', () => { kit.sfx('thud', { pitch: 1.4, vol: 0.4 }); this.rocks.squash(); });
    this.star = this.thing(starfish(kit), 'star', () => { kit.sfx('squeak', { pitch: 0.8 }); this.star.to({ rot: this.star.rot + 72 }, 500, 'back'); });
    kit.onLayout(() => this.layout());
    kit.frame((dt, t) => this.sway(dt, t));
  }

  thing(markup, place, onTap) {
    const s = this.kit.stage.add(markup, { layer: 'back' });
    s.place = place;
    this.kit.tap(s, onTap, { hit: 70 });
    return s;
  }

  weed(place, seed) {
    const s = this.thing(seaweed(this.kit), place, () => { this.kit.sfx('rustle'); s.push = 1; });
    s.blades = s.findAll('.blade');
    s.push = 0;
    s.seed = seed;
    return s;
  }

  sway(dt, t) {
    for (const w of this.weeds) {
      w.push *= Math.exp(-dt / 500);
      w.blades.forEach((b, i) => {
        const a = Math.sin(t / 1100 + i + w.seed) * 5 + Math.sin(t / 90 + i) * 17 * w.push;
        b.setAttribute('transform', `rotate(${a.toFixed(1)})`);
      });
    }
  }

  layout() {
    const { space } = this;
    for (const s of [...this.weeds, this.rocks, this.star]) s.set(space.place(s.place));
    this.slideTo(this.side);
  }

  slideTo(k) {
    this.side = k;
    const top = this.kit.stage.portrait ? 26 : 34, floor = this.space.place('floor');
    this.sea.setAttribute('transform', `translate(0 ${(top + (floor - top) * k).toFixed(1)})`);
  }

  // The far edge of the sand slides down, and we look from the side. What lay up there drifts off.
  async lookFromSide(ms = 500) {
    for (const s of [this.weeds[1], this.star, this.rocks]) s.to({ opacity: 0 }, ms).then(() => s.remove());
    await this.kit.tween(ms, k => this.slideTo(k), 'inOut');
    this.weeds.pop();
    this.layout = () => {
      this.weeds[0].set(this.space.place('weedA'));
      this.slideTo(this.side);
    };
  }
}
