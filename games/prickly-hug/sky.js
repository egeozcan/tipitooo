// The world around the heroes: four skies, clouds that rain when squeezed, stars that ring.
import { bigCloud, cloudTint, skies, skyDefs, skyStar, smallCloud } from './art-things.js';

const CLOUDS = [
  { art: bigCloud, scale: 1.05, wide: { x: 925, y: 712 }, tall: { x: 400, y: 1200 }, hit: 110 },
  { art: bigCloud, scale: 0.9, wide: { x: 350, y: 775 }, tall: { x: 400, y: 650 }, tallOpacity: 0.6, hit: 100 },
  { art: smallCloud, scale: 0.78, wide: { x: 690, y: 90 }, tall: { x: 90, y: 715 }, hit: 85 },
  { art: smallCloud, scale: 0.98, wide: { x: 1080, y: 118 }, tall: { x: 712, y: 690 }, hit: 95 },
];
const PIM_CLOUD = 0;

// Places as fractions of the safe box; some lie outside it and show on wider or taller screens.
const STARS = [
  [0.04, 0.1], [0.68, 0.24], [0.79, 0.03], [0.97, 0.3], [0.6, 0.3], [0.03, 0.62], [0.52, 0.93],
  [-0.14, 0.32], [1.12, 0.12], [1.16, 0.58], [-0.18, 0.78], [0.33, -0.08], [0.72, -0.12], [0.2, 1.08],
];
const SKY_BOX = 'x="-1500" y="-1500" width="4200" height="4200"';

export class Sky {
  constructor(kit) {
    this.kit = kit;
    this.leg = 0;
    this.sunk = 0; // 1: the cloud floor has dropped out of sight
    const { stage } = kit;
    stage.defs(skyDefs(kit));
    this.layers = [...stage.background(skies(kit)).querySelectorAll('.sky')];
    this.air = stage.add(`<rect ${SKY_BOX} fill="transparent"/>`, { layer: 'back' });
    kit.tap(this.air, pt => {
      kit.puff(pt.x, pt.y, { n: 4 });
      kit.sfx('tap', { pitch: kit.rand(0.9, 1.3) });
    });
    this.stars = STARS.map(spot => this.addStar(spot));
    this.clouds = CLOUDS.map(cloud => this.addCloud(cloud));
    // Lies over everything; switched on when a touch anywhere should mean the same thing.
    this.curtain = stage.add(`<rect ${SKY_BOX} fill="transparent"/>`, { layer: 'front' });
    kit.tap(this.curtain, pt => this.onAnyTouch?.(pt));
    this.everywhere(null);
  }

  get floor() { return this.clouds[PIM_CLOUD]; }

  everywhere(handler) {
    this.onAnyTouch = handler;
    this.curtain.el.setAttribute('pointer-events', handler ? 'all' : 'none');
    if (handler) this.curtain.front();
  }

  addCloud(def) {
    const { kit } = this;
    const sprite = kit.stage.add(def.art(cloudTint(kit, 0)), { layer: 'back', scale: def.scale });
    sprite.def = def;
    sprite.float(def.art === bigCloud ? 4 : 9, 4200);
    kit.tap(sprite, () => {
      sprite.squash();
      kit.sfx('bubble', { pitch: kit.rand(0.8, 1.2) });
      [-50, 0, 50].forEach((dx, i) => kit.after(i * 70, () => this.drip(sprite.x + dx * def.scale, sprite.y + 40)));
    }, { hit: def.hit });
    return sprite;
  }

  async drip(x, y) {
    const { stage, color } = this.kit;
    const drop = stage.add(`<path d="M0-18C8-6 13 0 13 8C13 16 7 21 0 21C-7 21-13 16-13 8C-13 0-8-6 0-18Z" fill="${color.ocean.light}"/><circle cx="-4" cy="8" r="4" fill="#fff" opacity=".8"/>`, { x, y, scale: 0.6, layer: 'back' });
    await drop.to({ y: y + 170, scale: 1, opacity: 0 }, 620, 'in');
    drop.remove();
  }

  addStar([acrossShare, downShare]) {
    const { kit } = this;
    const star = kit.stage.add(skyStar(kit, kit.rand(15, 25)), { layer: 'back', opacity: 0, rot: kit.rand(-20, 20) });
    Object.assign(star, { acrossShare, downShare, turns: 0, drift: 0 });
    kit.tap(star, () => {
      kit.sfx('ding', { pitch: kit.rand(0.9, 1.5) });
      star.to({ rot: (star.turns += 360) }, 700);
      star.pop();
    }, { hit: 60 });
    star.el.setAttribute('pointer-events', 'none');
    return star;
  }

  place() {
    const { stage } = this.kit;
    for (const cloud of this.clouds) {
      const { wide, tall, tallOpacity = 1 } = cloud.def;
      const spot = this.kit.pos(wide, tall);
      cloud.set({ x: spot.x, y: spot.y + this.sunk * 1500, opacity: stage.portrait ? tallOpacity : 1 });
    }
    // Stars that drift out at the bottom come back in at the top.
    const range = 1.4;
    for (const star of this.stars) {
      const down = ((star.downShare + star.drift + 0.2) % range) - 0.2;
      star.set({ x: star.acrossShare * stage.w, y: down * stage.h });
    }
  }

  // Fades to the next part of the evening.
  async goTo(leg, ms) {
    if (leg === this.leg) return;
    const { kit } = this;
    const from = cloudTint(kit, this.leg);
    const to = cloudTint(kit, leg);
    this.leg = leg;
    if (leg === 3) {
      for (const star of this.stars) {
        star.el.removeAttribute('pointer-events');
        star.to({ opacity: 1 }, kit.rand(0.4, 1) * ms);
      }
    }
    await kit.tween(ms, k => {
      this.layers[leg].setAttribute('opacity', k.toFixed(2));
      for (const cloud of this.clouds) {
        for (const part of ['shade', 'fill', 'edge']) {
          cloud.find(`.c-${part}`).setAttribute('fill', kit.mix(from[part], to[part], k));
        }
      }
    }, 'linear');
  }

  // The moment everybody holds their breath: even the clouds stop.
  hush(still) {
    for (const cloud of this.clouds) still ? cloud.still() : cloud.float(6, 4200);
  }

  async sink(ms) {
    await this.kit.tween(ms, k => { this.sunk = k; this.place(); }, 'inOut');
    this.kit.frame(dt => {
      for (const star of this.stars) star.drift += dt / 42000;
      this.place();
    });
  }
}
