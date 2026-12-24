// Some visits have a twist: the front hill is only Grandpa, fast asleep, and Granny is the hill behind.
// Tickled, she tiptoes over on two enormous feet and sits down right on top of him.
import { LINES } from './lines.js';
import { Tank, shove } from './tickle.js';
import { lerp } from './paint.js';
import { rub } from './rounds.js';

const TICKLE_MS = 1500;
const STEPS = 6;
const STEP_MS = 300;
const FREEZE_MS = 300;
const CLUE_MS = 3500;
const FOREHEAD = { x: 115, y: -230 };
const PLINKS = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5'];

export class Swap {
  constructor(world) {
    Object.assign(this, { world, kit: world.kit, k: 0, clue: 0, clueIn: 900, hush: 0, sinceTouch: 0, sinceLuck: 0 });
    this.granny = world.behind;
    this.grandpa = world.front;
  }

  move() {
    if (this.walking) return { tap: this.granny.toStage({ x: 0, y: -200 }) };
    return this.looking ? rub(this.granny.toStage(FOREHEAD)) : null;
  }

  // Either hill will do: tickling Grandpa wakes him, and Granny uses the noise to sneak up.
  async trade() {
    const { world, granny, grandpa } = this;
    world.stage = dt => this.update(dt);
    world.onTrick = () => this.pointAtHer();
    world.talk.instruct(LINES.round4);
    this.looking = true;
    const first = await new Promise(done => {
      granny.tank = new Tank(TICKLE_MS, { onFull: () => done(granny) });
      grandpa.tank = new Tank(TICKLE_MS, { onFull: () => done(grandpa) });
    });
    this.looking = false;
    world.stage = null;
    world.onTrick = null;
    [granny, grandpa].forEach(hill => { hill.tank.open = false; hill.voice = () => {}; });
    if (first === granny) {
      this.eep();
      this.kit.after(300, () => world.talk.tipi(LINES.feet));
      await this.tiptoe(0, STEPS);
    } else {
      await this.wakeGrandpa();
      this.eep();
      await this.tiptoe(0, 3);
      this.kit.after(100, () => world.talk.tipi(LINES.feet));
      await this.glanceRound();
      await this.tiptoe(3, STEPS);
    }
    await this.sitDown();
  }

  async wakeGrandpa() {
    const { world, kit, grandpa } = this;
    const { bramble, acts, talk, laughs } = world;
    grandpa.dial('bristle', 0.7, 300, 'back');
    grandpa.flutterAll();
    kit.sfx('snore', { pitch: 1.3 });
    world.friends.forEach(f => f.mover.jump(300));
    kit.after(200, () => {
      acts.getUp().then(() => {
        acts.busy = true;
        bramble.x = -40;
        bramble.facing = -1;
        bramble.pose = 'scold';
        bramble.lean = -18;
      });
      talk.bramble(LINES.B.found.grandpa);
    });
    await kit.wait(500);
    grandpa.dial('lidL', 1, 400);
    grandpa.dial('lidR', 1, 400);
    grandpa.dial('whiskers', 1, 500);
    laughs.syllable('grandpa', { g: 0.4, kind: 'long' });
    await kit.wait(700);
    grandpa.dial('whiskers', 0, 400);
    await kit.wait(400);
  }

  // Granny stands dead still, on two enormous feet. Bramble sees nothing odd, and scolds on.
  async glanceRound() {
    const { kit, world: { bramble } } = this;
    bramble.facing = 1;
    bramble.pose = 'proud';
    await kit.wait(450);
    bramble.facing = -1;
    bramble.pose = 'scold';
    await kit.wait(250);
  }

  eep() {
    const { world, kit, granny } = this;
    kit.sfx('squeak', { pitch: 0.7 });
    kit.after(120, () => kit.sfx('squeak', { pitch: 0.55 }));
    granny.sprite.front();
    granny.dial('tiptoe', 1, 160, 'back');
    granny.dial('lidR', 1.4, 120);
    granny.dial('lidL', 1.4, 120);
    granny.flutterAll();
    granny.glide.spot = () => this.onTheWay();
    granny.tickle = touch => this.touchedOnTheWay(touch);
    world.walker = granny;
    this.walking = true;
    world.friends.forEach(f => { f.setMood('wide'); f.pose = 'mouth'; f.dial('gazeX', 1.4, 200); });
  }
  // From her own place to right in front of Grandpa, soles always on the meadow's edge.
  onTheWay() {
    const from = this.world.place('behind'), to = this.world.place('front');
    return { x: lerp(from.x, to.x, this.k), y: lerp(from.y, to.y, Math.min(1, this.k * STEPS)), scale: lerp(from.scale, to.scale, this.k) };
  }
  touchedOnTheWay(touch) {
    const { kit, granny } = this;
    shove(granny.jelly, touch, 0.4);
    if (this.squeaking) return;
    this.squeaking = true;
    kit.after(260, () => { this.squeaking = false; });
    kit.sfx('squeak', { pitch: kit.rand(0.55, 0.8) });
    granny.bounce.push(0.8);
    if (!this.frozenThisStep) this.freeze = this.frozenThisStep = true;
  }
  async tiptoe(from, to) {
    const { kit, granny } = this;
    for (let step = from; step < to; step++) {
      this.frozenThisStep = this.freeze = false;
      kit.note(PLINKS[step], { type: 'marimba', ms: 110, vol: 0.55 });
      kit.after(STEP_MS * 0.7, () => kit.sfx('thud', { pitch: 1.5, vol: 0.35 }));
      await kit.tween(STEP_MS, k => {
        this.k = (step + k) / STEPS;
        granny.dials.step = step + k;
        granny.jelly.a = Math.sin(k * Math.PI) * (step % 2 ? 16 : -16);
      }, 'inOut');
      if (this.freeze) await kit.wait(FREEZE_MS);
    }
  }

  async sitDown() {
    const { world, kit, granny, grandpa } = this;
    const { acts, bramble, laughs } = world;
    this.walking = false;
    await granny.dial('tiptoe', 0, 140, 'in');
    kit.sfx('thud', { pitch: 0.6, vol: 1.5 });
    kit.sfx('boing', { pitch: 0.5, vol: 0.6 });
    Object.assign(world, { front: granny, behind: grandpa, walker: null });
    granny.tickle = touch => world.tickleHill(granny, touch);
    granny.glide.spot = () => world.between('front', 'frontUp', world.up);
    granny.bounce.push(-1.6);
    granny.set({ moss: 0 });
    granny.dial('lidL', 0, 160);
    granny.dial('lidR', 0, 160);
    const { x, y } = granny.at;
    for (let i = 0; i < 5; i++) kit.puff(x - 320 + i * 160, y - 10, { color: world.look.meadow.light, n: 6 });
    world.friends.forEach(f => { f.mover.jump(465); f.dial('gazeX', 0, 300); kit.after(560, () => world.hush(f)); });
    bramble.mover.jump(465);
    acts.lie(0).then(() => acts.coverFace());
    this.slideOut(grandpa);
    laughs.syllable('grandpa', { g: 0.3, up: 5 });
    await kit.wait(300);
  }
  // "Hurr?" Grandpa comes out behind her.
  slideOut(grandpa) {
    const { world, kit } = this;
    grandpa.glide.to(() => world.between('behind', 'behindUp', world.overShoulder), 1200);
    grandpa.dial('bristle', 0, 700);
    grandpa.dial('lidL', 0, 500);
    grandpa.dial('lidR', 0, 500);
    grandpa.tickle = touch => world.tickleHill(grandpa, touch);
    grandpa.voice = () => world.mumble(grandpa);
    grandpa.tank = new Tank(700, { onFull: () => world.stirBehind() });
    kit.after(400, () => world.laughs.syllable('grandpa', { g: 0.2, up: 3 }));
  }

  // --- clues, all of them on the part of her that shows ---
  update(dt) {
    const { world, granny, grandpa } = this;
    const { finger } = world.hand;
    if (finger) this.sinceTouch = 0;
    if (granny.tank.fuel || grandpa.tank.fuel) { this.sinceLuck = 0; return; }
    if (finger) this.pointAtHer();
    this.sinceTouch += dt;
    this.sinceLuck += dt;
    this.clueIn -= dt;
    if (this.clueIn < 0) this.giveClue();
    if (this.sinceTouch > 6000 || this.sinceLuck > 10000) this.moreHelp();
  }
  giveClue(n = this.clue++ % 3) {
    const { kit, granny, world } = this;
    this.clueIn = CLUE_MS;
    if (n === 0) {
      world.laughs.syllable('granny', { kind: 'sigh', vol: 0.9 });
      granny.dial('puff', 0.07, 1100, 'inOut').then(() => granny.dial('puff', 0, 1300, 'inOut'));
      granny.flutterAll();
    }
    if (n === 1) this.jingle();
    if (n === 2) world.wink();
  }
  jingle() {
    const { kit, granny } = this;
    granny.flutterAll();
    granny.dials.jingle = 1;
    granny.dial('jingle', 0, 1100, 'linear');
    kit.sfx('ding', { pitch: 1.2 });
    kit.after(180, () => kit.sfx('ding', { pitch: 1.5 }));
    const eye = granny.eyeAt(1);
    kit.ring(eye.x, eye.y);
    granny.dial('lidR', 1.1, 200).then(() => kit.wait(700)).then(() => { if (!this.walking) granny.dial('lidR', 0, 200); });
  }
  pointAtHer() {
    const { world, kit } = this;
    if (this.pointing) return;
    this.pointing = true;
    kit.after(3000, () => { this.pointing = false; });
    const target = this.granny.toStage(FOREHEAD);
    world.friends.forEach(f => {
      f.setMood('open');
      f.point(target);
      kit.after(2200, () => { if (f.pose === 'point') world.hush(f); });
    });
  }
  moreHelp() {
    const { world, kit } = this;
    this.sinceTouch = 0;
    this.sinceLuck = 0;
    this.hush++;
    this.jingle();
    this.pointAtHer();
    if (this.hush === 2) world.talk.tipi(kit.pick(LINES.cluesBehind));
    if (this.hush >= 2 && world.hand.touches) kit.miss();
  }
}
