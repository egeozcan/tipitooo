// The bottom's big moment: down the line in its bed, off the nose, and into the puddle.
import * as draw from './art-finale.js';
import { LINES } from './lines.js';
import { STEP } from './trail.js';

const MOST_SPINS = 4;

export class Cannonball {
  constructor(finale) {
    this.finale = finale;
    this.game = finale.game;
    this.kit = finale.kit;
    this.savedSpins = 0;                 // one more for every touch on the way down
    this.rolling = false;
  }

  saveSpin() {
    const { kit, game } = this;
    this.savedSpins = Math.min(MOST_SPINS, this.savedSpins + 1);
    kit.sfx('giggle', { pitch: 0.75 });
    kit.sfx('boing', { pitch: 1.1 + this.savedSpins * 0.1, vol: 0.6 });
    game.bottom.sprite.pop();
  }

  // First it hops down the whole line…
  async fire() {
    const { game, kit } = this;
    const { trail, body, bottom, head, bed, sounds } = game;
    sounds.twang();
    head.pose('held');
    head.jiggle(2);
    bed.hide();
    bottom.wake();
    bottom.tilt = 0;
    bottom.carry(['bed', 'coverlet']);
    game.debris.feathers(bottom.stage, 3);
    game.debris.leaves(bottom.stage, 4);
    await kit.wait(180);
    const goal = trail.length - 30;
    this.rolling = true;
    let hopped = 0;
    await kit.tween(1500, k => {
      const s = goal * k;
      const up = Math.abs(Math.sin(k * Math.PI * 5)) * 46;
      body.swallow(s, up * 0.8);
      bottom.spot = trail.at(s);
      bottom.shift = { x: 0, y: -26 };
      bottom.raise = up;
      const loops = trail.crossings.filter(c => c.j * STEP <= s).length;
      bottom.angle += (360 * loops - bottom.angle) * 0.2;
      if (Math.floor(k * 5) > hopped) {
        hopped++;
        kit.sfx('boing', { pitch: 1 + hopped * 0.08 });
        kit.sfx('squeak', { pitch: 1.6, vol: 0.3 });
        bottom.sprite.squash();
      }
    }, k => k * k * 0.6 + k * 0.4);
    this.rolling = false;
    body.swallow(trail.length);
    await this.#flight(bottom);
    await this.#biggestSplash(bottom);
  }

  // …then off the nose, spinning, up and out of the picture. A shadow grows on the water.
  async #flight(bottom) {
    const { game, kit } = this;
    const { pond, friends } = this.finale;
    const { head, talk } = game;
    const spins = 1 + this.savedSpins;
    talk.now(LINES.cannonball);
    kit.sfx('whoosh', { pitch: 1.3 });
    kit.sfx('boing', { pitch: 1.4 });
    head.squash.kick(9);
    head.peer = { x: 60, y: -300 };
    const { view } = kit.stage;
    const from = { ...bottom.stage };
    const away = view.y - 260;
    bottom.angle = 0;
    friends.forEach(p => { p.mood('calm'); p.moveArms(165, -165); });
    const shade = kit.stage.add('<ellipse rx="170" ry="52" fill="#2B2350" opacity=".28"/>', { ...pond, scale: 0, layer: 'back' });
    const place = (x, y) => { bottom.spot = game.space.toPuddle({ x, y }); bottom.shift = { x: 0, y: 0 }; bottom.raise = 0; bottom.place(); };
    await kit.tween(380, k => { place(from.x + (pond.x - from.x) * k, from.y + (away - from.y) * k); bottom.angle = 360 * spins * k; }, 'linear');
    await Promise.all([kit.wait(320), shade.set(pond).to({ scale: 1 }, 520, 'in')]);
    await kit.tween(230, k => { place(pond.x, away + (pond.y - 20 - away) * k); bottom.angle = 360 * spins * k; }, 'in');
    bottom.angle = 0;
    shade.remove();
  }

  // The whole puddle jumps off the ground as one wobbling sheet, with everybody in it.
  async #biggestSplash(bottom) {
    const { game, kit } = this;
    const { pond, friends, meadow, moss, water } = this.finale;
    const { stage } = kit;
    kit.sfx('splash', { pitch: 0.7 });
    kit.sfx('thud', { pitch: 0.7 });
    kit.after(120, () => kit.sfx('splash', { pitch: 0.9 }));
    const crown = stage.add(draw.splashCrown(kit), { ...pond, scale: 0 });
    crown.to({ scale: 1.7 }, 260, 'out').then(() => crown.to({ opacity: 0, y: crown.y + 60 }, 260)).then(() => crown.remove());
    kit.puff(pond.x, pond.y - 80, { n: 16, color: '#ffffff' });
    const sheet = stage.add(draw.waterSheet(kit), { ...pond, scale: 0.55 });
    moss.set({ opacity: 1 });
    water.set({ opacity: 0 });
    game.head.peer = null;
    game.head.pose('held');
    friends.forEach((p, i) => this.#tumble(p, i));
    meadow.gather(bottom);
    const { view } = stage;
    await kit.tween(950, k => {
      const lift = k * k;
      const wobble = Math.sin(k * 16) * 0.05;
      sheet.set({ x: pond.x + (view.x + view.w / 2 - pond.x) * k, y: pond.y - 60 - (pond.y - view.y + 420) * lift, rot: Math.sin(k * 9) * 5 });
      sheet.scale = 0.72 + 0.4 * k + wobble;
    }, 'linear');
    sheet.remove();
    kit.sfx('squeak', { pitch: 1.3, vol: 0.4 });
    await kit.wait(500);
  }

  async #tumble(p, i) {
    const { kit } = this;
    p.swim(false);
    p.sprite.still();
    p.mood('glee');
    p.moveArms(160, -160, 100);
    kit.after(i * 40, () => p.squeal());
    const where = this.finale.rests.get(p);
    await p.leap(this.game.space.toPuddle(where()), { ms: 820 + i * 25, height: 240 + (i % 3) * 50, turns: i % 2 ? 1 : -1, crouch: 0 });
    kit.sfx('drum', { pitch: 1.2 + i * 0.05, vol: 0.3 });
    p.mood('calm');
    p.moveArms(0, 0);
    p.sprite.breathe();
  }
}
