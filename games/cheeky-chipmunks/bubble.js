// The wish: a cloud with one or two pictures in it.
import { bubble, bubbleDot } from './art-scenery.js';
import { thingArt } from './art-things.js';
import { spots } from './layout.js';
import { bounce } from './motion.js';

export class Bubble {
  constructor(kit) {
    this.kit = kit;
    this.open = false;
    this.pics = [];
    this.dots = [0, 1].map(() => kit.stage.add('', { layer: 'front', scale: 0 }));
    this.sprite = kit.stage.add('', { layer: 'front', scale: 0 });
    this.back = kit.stage.add('', { parent: this.sprite });
    this.sprite.float(5, 3000);
  }

  get spot() { return spots(this.kit).bubble[this.pics.length > 1 ? 'two' : 'one']; }

  place() {
    if (!this.open) return;
    this.sprite.set({ ...this.spot, scale: 1 });
    this.dots.forEach((d, i) => d.set({ ...spots(this.kit).bubble.dots[i], scale: 1 }));
  }

  show(things) {
    this.clear();
    this.open = true;
    this.back.art(bubble(this.kit, things.length > 1));
    this.pics = things.map((thing, i) => ({
      thing,
      sprite: this.kit.stage.add(thingArt(this.kit, thing.id), { parent: this.sprite, ...this.picSpot(i, things.length) }),
    }));
    const { dots } = spots(this.kit).bubble;
    this.dots.forEach((d, i) => {
      d.art(bubbleDot(this.kit, dots[i].r));
      d.set({ ...dots[i], scale: 0 });
      d.to({ scale: 1 }, 120 + (1 - i) * 90, 'back');
    });
    this.sprite.set({ ...this.spot, scale: 0.1 });
    this.kit.sfx('bubble', { pitch: 0.8 });
    return this.sprite.to({ scale: 1 }, 350, 'back');
  }

  picSpot(i, of) { return of > 1 ? { x: i ? 70 : -68, y: 0, scale: 0.92 } : { x: 0, y: 2, scale: 1.08 }; }

  // A wish came true: its picture pops out, and a second one takes the middle.
  grant(thing) {
    const gone = this.pics.find(p => p.thing === thing);
    if (!gone) return;
    gone.sprite.to({ y: 60, scale: 1.4, opacity: 0 }, 240, 'out').then(() => gone.sprite.remove());
    this.pics = this.pics.filter(p => p !== gone);
    if (!this.pics.length) return this.close(180);
    this.back.art(bubble(this.kit, false));
    this.sprite.to(this.spot, 350, 'back');
    return this.pics[0].sprite.to(this.picSpot(0, 1), 350, 'back');
  }

  close(delay = 0) {
    this.open = false;
    this.kit.after(delay, () => {
      if (this.open) return;
      this.sprite.to({ scale: 0 }, 180, 'in');
      this.dots.forEach(d => d.to({ scale: 0 }, 140, 'in'));
    });
  }

  clear() {
    this.pics.forEach(p => p.sprite.remove());
    this.pics = [];
  }

  jiggle() {
    this.sprite.wiggle();
    this.pics[0]?.sprite.pop();
  }

  hop(height) {
    const pic = this.pics[0];
    if (pic) bounce(pic.sprite, height, 480);
  }
}
