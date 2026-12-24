// Bernard at work: how he walks, dreams of flying, drinks, and what each snack does to him.
import { Bernard, REST } from './bernard.js';
import { snackColor } from './snack-art.js';
import { lerp, until } from './motion.js';

const TROT_SPEED = 0.42; // tile units per ms
const STEP_MS = 160;
const TINY = 0.36;
const NEUTRAL = { leg: REST.leg, size: 1, lift: 0, roll: 0, lean: 0, sqx: 1, sqy: 1, kink: 0, reach: 0, float: 0, jaw: 0, nod: 0, cap: 0, wingL: REST.wingL, wingR: REST.wingR, turn: 0, lookX: 0, lookY: 0, bagX: REST.bagX };

export class Postman extends Bernard {
  // hooks: mayDream() says whether a poke may send him up right now, dreaming() is called when it does
  constructor(kit, layout, sounds, hooks) {
    super(kit, layout);
    Object.assign(this, { sounds, hooks });
    this.activity = 'idle'; // idle, jump, trot
    this.effect = null; // tall, tiny, bouncy, floaty
    this.hang = 150; // how long he stays up in this round
    this.jumpNumber = 0;
    this.poking = false; // this jump is one the child asked for
    this.hurry = false;
    this.longest = Infinity;
  }

  // The straw is on its way. The jump that opens a round may hang on a little, but one that a poke
  // started comes straight down, so nobody can hold up the gulp.
  strawComes() {
    this.hurry = this.poking;
    this.longest = 450;
  }

  get pitch() { return this.pose.size < 0.6 ? 2 : this.pose.leg > 120 ? 0.7 : 1; }
  honk(vol) {
    this.sounds.honk(this.pitch * this.kit.rand(0.94, 1.08), vol);
    this.to({ jaw: 1 }, 60).then(() => this.to({ jaw: 0 }, 160));
  }

  // --- walking ---
  async trot(ms) {
    let step = -1;
    const start = this.pose.phase;
    this.to({ stride: 1, lean: 4, turn: 0.8 }, 120);
    await this.kit.tween(ms, (_, k) => {
      const now = Math.floor((k * ms) / STEP_MS);
      this.pose.phase = start + (k * ms * Math.PI) / STEP_MS;
      this.pose.lift = Math.abs(Math.sin(this.pose.phase)) * 9;
      if (now !== step) this.sounds.step((step = now) % 2);
    }, 'linear');
    this.pose.phase = 0;
    this.pose.lift = 0;
    this.to({ stride: 0, lean: 0, turn: 0 }, 140);
  }

  // Trots to a place, given as a function because places move when the screen turns.
  async walkTo(place, duration) {
    this.activity = 'trot';
    const old = this.anchor, dx = this.pose.dx;
    const from = () => old() + dx * this.k();
    const far = Math.abs(place() - from()) / this.k();
    const ms = duration || Math.max(320, Math.min(950, far / TROT_SPEED));
    let k = 0;
    this.set({ dx: 0 });
    this.anchor = () => lerp(from(), place(), k);
    this.kit.tween(ms, (_, q) => { k = q; }, 'linear');
    await this.trot(ms);
    this.anchor = place;
    this.squish(0.1);
    this.activity = 'idle';
  }

  squish(amount = 0.2, ms = 380) {
    this.owner.sqx = this.owner.sqy = null;
    return this.kit.tween(ms, (_, k) => {
      if (this.owner.sqx || this.owner.sqy) return;
      const a = Math.cos(k * Math.PI * 3) * (1 - k) ** 1.5 * amount;
      this.pose.sqx = 1 + a;
      this.pose.sqy = 1 - a;
    }, 'linear');
  }

  // --- the dream: three steps, a jump, and one day he will stay up there ---
  async dream(landing = 'tummy') {
    const { kit } = this;
    this.activity = 'jump';
    this.hurry = false;
    this.longest = Infinity;
    this.mood('hopeful');
    this.to({ lookY: -1, stride: 1, turn: 0.4 }, 80);
    await this.unlessHurried(kit.tween(330, (_, k) => {
      if (this.hurry) return;
      this.pose.phase = k * Math.PI * 3;
      this.pose.lift = Math.abs(Math.sin(this.pose.phase)) * 8;
    }, 'linear'));
    this.set({ phase: 0, lift: 0, stride: 0, turn: 0 });
    if (!this.hurry) await this.to({ sqx: 1.16, sqy: 0.78, wingL: -8, wingR: -8 }, 110);
    if (this.hurry) this.to(NEUTRAL, 160);
    else await this.takeOff(landing);
    this.jumpNumber++;
    this.activity = 'idle';
  }

  async takeOff(landing) {
    this.honk(0.25);
    this.kit.sfx('whoosh', { vol: 0.4 });
    this.flap(150 + this.hang, 85);
    await this.to({ lift: 105, sqx: 0.92, sqy: 1.12 }, 180);
    this.to({ sqx: 1, sqy: 1 }, 120);
    await this.hover();
    this.flapping = null;
    await this.land(landing);
  }

  // Any time he stands about, a poke will do: today is the day. He knows more ways down than up.
  async dreamAgain() {
    this.poking = true;
    this.hooks.dreaming();
    await this.dream(['tummy', 'bag', 'cap'][this.jumpNumber % 3]);
    this.poking = false;
  }

  // Waits for a move to end, or no longer than until the straw comes.
  unlessHurried(move) {
    let done = false;
    move.then(() => { done = true; });
    return until(this.kit, () => done || this.hurry);
  }
  pausing(ms) { return this.unlessHurried(this.kit.wait(ms)); }

  // He looks down. He looks at the child. Nobody says a word about it.
  async hover() {
    const { kit } = this;
    const from = this.now;
    const over = () => this.hurry || this.now - from >= Math.min(this.hang, this.longest);
    if (this.hang > 300) {
      this.to({ lookY: 1, nod: 4 }, 90);
      kit.after(this.hang * 0.5, () => {
        if (this.activity !== 'jump' || over()) return;
        this.mood('oh');
        this.to({ lookY: 0, nod: 0 }, 90);
      });
    }
    this.owner.lift = null;
    await until(kit, () => {
      this.pose.lift = 105 + Math.sin((this.now - from) / 90) * 5;
      return over();
    });
  }

  // Flaps until the time is up, or until something else needs the wings for good.
  flap(ms, beat = 90) {
    const start = this.now;
    const mine = (this.flapping = {});
    this.owner.wingL = this.owner.wingR = null;
    return this.kit.tween(ms, (_, k) => {
      if (this.flapping !== mine || this.owner.wingL || this.owner.wingR) return;
      const w = 78 + Math.sin(((this.now - start) / beat) * Math.PI) * 48;
      this.pose.wingL = this.pose.wingR = k === 1 ? 60 : w;
    }, 'linear');
  }

  async land(style) {
    const { kit } = this;
    const plain = this.hurry;
    if (style === 'feet' && !plain) return this.landSoftly();
    if (style === 'cap' && !plain) return this.landOnCap();
    const bag = style === 'bag' && !plain;
    const drop = plain ? 110 : 170;
    this.mood('shut');
    if (bag) this.to({ bagUp: 1 }, drop);
    await this.to({ lift: 0, wingL: 95, wingR: 95 }, drop, 'in');
    kit.sfx('thud', { vol: 0.6 });
    this.dust();
    this.to({ sqx: 1.45, sqy: 0.42 }, 70);
    if (bag) {
      await this.to({ bagUp: 0 }, this.hurry ? 110 : 230, 'in');
      kit.sfx('drum', { pitch: 1.4, vol: 0.5 });
      await this.to({ sqx: 1.52, sqy: 0.34 }, 60);
    }
    await (plain ? kit.wait(60) : this.pausing(190));
    await this.getUp();
  }

  async landOnCap() {
    const { kit } = this;
    this.mood('oh');
    await this.to({ lift: 42, roll: 180 }, 210, 'in');
    kit.sfx('thud', { pitch: 1.3, vol: 0.5 });
    this.dust();
    this.wobble('kink', 10, 300);
    await this.unlessHurried(this.wobble('lean', 7, 420, 2));
    await this.to({ roll: 360, lift: 0 }, this.hurry ? 130 : 220);
    this.set({ roll: 0 });
    await this.getUp();
  }

  // For the first time ever nothing goes wrong, and he has to have a look at those wings.
  async landSoftly() {
    this.flap(420, 120);
    await this.to({ lift: 0 }, 420, 'inOut');
    this.kit.sfx('ding', { pitch: 0.8, vol: 0.3 });
    this.squish(0.08);
    this.mood('oh');
    this.to({ wingR: 12 }, 120);
    await this.to({ wingL: 100, lookX: -1, turn: -0.5 }, 160);
    await this.pausing(220);
    this.to({ wingL: 12 }, 120);
    await this.to({ wingR: 100, lookX: 1, turn: 0.5 }, 160);
    await this.pausing(220);
    this.mood('hopeful');
    this.to(NEUTRAL, 160);
  }

  async getUp() {
    this.to(NEUTRAL, 260, 'back');
    this.mood('one');
    await this.pausing(150);
    this.mood('hopeful');
    this.kit.sfx('rustle', { vol: 0.6 });
    this.wobble('wingL', 30, 240, 2);
    await this.unlessHurried(this.wobble('wingR', 30, 240, 2));
  }

  dust(n = 6) {
    const m = this.middle();
    this.kit.puff(m.x, this.ground(), { color: this.kit.color.sand.light, n });
  }

  // --- drinking ---
  async swallow(snack) {
    const { kit } = this;
    this.parts['gulp-blob'].setAttribute('fill', snackColor(kit, snack));
    kit.sfx('bubble', { pitch: 0.5, vol: 1.2 });
    this.to({ puff: 0 }, 130);
    this.wobble('cap', 9, 260, 1);
    this.squish(0.12, 300);
    await this.to({ swallow: 1 }, 250, 'inOut');
    this.set({ swallow: -1 });
  }

  // The best half second of the game: he feels it coming, and he looks at the child.
  async pause(ms) {
    this.mood('wide');
    this.to({ lookY: 1, nod: 5, turn: 0 }, 110);
    await this.kit.wait(ms * 0.45);
    this.mood('oh');
    this.to({ lookY: 0, nod: 0 }, 80);
    await this.kit.wait(ms * 0.55);
  }

  // --- what the snacks do ---
  async tall(ms = 800) {
    const { kit } = this;
    this.effect = 'tall';
    this.sounds.motif('carrot');
    const steps = 5;
    for (let i = 1; i <= steps; i++) {
      kit.sfx('boing', { pitch: 0.9 + i * 0.16, vol: 0.45 });
      this.set({ sqx: 0.93, sqy: 1.09 });
      this.to({ sqx: 1, sqy: 1 }, 110);
      await this.to({ leg: 14 + (241 * i) / steps }, (ms / steps) * 0.6, 'back');
      await kit.wait((ms / steps) * 0.4);
    }
    this.wobble('cap', 26, 420, 1.5);
  }

  async tiny(ms = 400) {
    const { kit } = this;
    this.effect = 'tiny';
    this.sounds.motif('blueberry');
    const m = this.middle();
    kit.ring(m.x, m.y, { color: kit.color.ocean.light });
    kit.after(120, () => { const p = this.middle(); kit.ring(p.x, p.y, { color: '#ffffff' }); });
    [1.5, 1.2, 0.95].forEach((pitch, i) => kit.after(i * 90, () => kit.sfx('slide', { pitch, vol: 0.35 })));
    await this.to({ size: TINY }, ms, 'back');
  }

  // One hop. Squash on the way out and in, a stretch in between.
  async hop(height, ms = 500, { pitch = 1, dx = this.pose.dx } = {}) {
    this.effect = 'bouncy';
    this.kit.sfx('boing', { pitch, vol: 0.6 });
    const from = this.pose.dx;
    const spring = Math.min(1, height / 200);
    for (const key of ['lift', 'sqx', 'sqy', 'dx']) this.owner[key] = null;
    await this.kit.tween(ms, (_, k) => {
      const air = 4 * k * (1 - k), land = Math.max(0, 1 - Math.min(k, 1 - k) * 9);
      this.pose.lift = air * height;
      this.pose.dx = lerp(from, dx, k);
      this.pose.sqx = 1 + 0.25 * land - 0.08 * air * spring;
      this.pose.sqy = 1 - 0.25 * land + 0.12 * air * spring;
      this.pose.wingL = this.pose.wingR = 20 + 90 * air * spring;
    }, 'linear');
    this.to({ sqx: 1, sqy: 1 }, 160, 'back');
  }

  async floaty(lift = 190, ms = 1100, dx = this.pose.dx) {
    const { kit } = this;
    this.effect = 'floaty';
    this.sounds.motif('cream');
    this.fizz = kit.every(170, () => {
      const p = this.spot(kit.rand(-26, 26), 96);
      kit.puff(p.x, p.y, { n: 2 });
    });
    this.to({ wingR: 158, wingL: 60, float: 1 }, 400);
    this.to({ bagX: -REST.bagX }, ms, 'inOut'); // the bag swings to the side where nobody lives
    await this.to({ lift, roll: 180, dx }, ms, 'inOut');
  }

  // Back to himself with one whole turn. The sock never makes it.
  async ping(ms = 500, dx = this.pose.dx) {
    const { kit } = this;
    this.fizz?.();
    this.fizz = null;
    this.effect = null;
    kit.sfx('ding');
    this.to({ ...NEUTRAL, dx }, ms * 0.8, 'inOut');
    this.owner.sqx = null;
    this.mood('hopeful');
    this.dropSock(ms * 0.5);
    await kit.tween(ms, (_, k) => {
      if (!this.owner.sqx) this.pose.sqx = k === 1 ? 1 : Math.cos(k * Math.PI * 2);
    }, 'linear');
    this.dust(4);
    this.squish(0.13);
  }

  dropSock(delay = 0) {
    const { kit } = this;
    kit.after(delay, () => {
      kit.sfx('slide', { pitch: 0.6, vol: 0.4 });
      this.to({ sock: 1 }, 260, 'in');
    });
    kit.after(delay + 760, () => {
      kit.sfx('boing', { pitch: 1.6, vol: 0.3 });
      this.to({ sock: 0 }, 180, 'back');
    });
  }

  // --- a snack hovers over the glass: his body tries it on ---
  tryOn(snack, t, dt) {
    const p = this.pose;
    if (!snack) {
      if (this.trying) this.to({ leg: 14, size: 1, lift: 0, sqx: 1, sqy: 1, wingL: 12, wingR: 12 }, 160);
      this.trying = null;
      return;
    }
    if (!this.trying) this.mood('oh');
    this.trying = snack;
    const shiver = Math.sin(t / 28);
    const wish = {
      carrot: { leg: 49 + shiver * 4 },
      blueberry: { size: 0.86 + shiver * 0.02 },
      jelly: { lift: Math.abs(Math.sin(t / 110)) * 17, sqy: 1 + Math.sin(t / 55) * 0.05 },
      cream: { lift: 15 + Math.sin(t / 160) * 3, wingL: 50, wingR: 50 },
    }[snack];
    for (const key in wish) {
      this.owner[key] = null;
      p[key] += (wish[key] - p[key]) * (1 - Math.exp(-dt / 60));
    }
  }

  // His eyes follow whatever the child is carrying.
  watch(thing, dt) {
    const p = this.pose, m = this.middle();
    const x = thing ? Math.max(-1, Math.min(1, (thing.x - m.x) / 160)) : 0, y = thing ? Math.max(-1, Math.min(1, (thing.y - m.y) / 160)) : 0;
    const k = 1 - Math.exp(-dt / 90);
    if (this.owner.lookX) return;
    p.lookX += (x - p.lookX) * k;
    p.lookY += (y - p.lookY) * k;
    if (!this.trying && this.face !== 'hopeful') this.mood('hopeful');
  }

  // --- pokes ---
  poked() {
    if (this.effect) {
      this.pokedInEffect();
      return;
    }
    this.honk();
    if (this.activity === 'jump') this.wobble('cap', 18, 320, 1.5); // he is busy flying
    else if (this.activity === 'idle' && this.hooks.mayDream()) this.dreamAgain();
    else {
      this.squish(0.12);
      this.kit.sfx('pop', { vol: 0.3 });
    }
  }

  pokedInEffect() {
    const { kit, sounds } = this;
    switch (this.effect) {
      case 'tall':
        kit.note('C2', { type: 'bass', ms: 260, vol: 0.8 });
        this.wobble('kink', 26, 520, 5);
        return;
      case 'tiny':
        kit.sfx('squeak', { pitch: 1.3 });
        this.wobble('cap', 18, 260, 1.5);
        return;
      case 'bouncy':
        kit.sfx('boing', { pitch: 1.5, vol: 0.5 });
        this.wobble('cap', 34, 400, 1);
        return;
      default:
        sounds.honk(1.2);
        this.wobble('lean', 24, 520, 1);
    }
  }
}

export { NEUTRAL };
