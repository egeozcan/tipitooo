// Round 4: the clues add up, the hill is tickled awake, and Granny sits up.
import { LINES } from './lines.js';
import { NOSE } from './giant-art.js';
import { lerp } from './paint.js';
import { Tank } from './tickle.js';
import { rub } from './rounds.js';

const AWAKE_MS = 6000;
const CLUE_MS = 3500;
const NO_TOUCH_MS = 6000;
const NO_LUCK_MS = 10000;
const SHAKE_HEADS_MS = 2600;

export class Waking {
  constructor(world) {
    Object.assign(this, { world, kit: world.kit, clue: 0, clueIn: 900, hush: 0, sinceTouch: 0, sinceLuck: 0, sinceShake: 0 });
  }
  get friends() { return this.world.friends; }

  move() {
    const { front } = this.world;
    if (!front.tank.open) return null;
    if (!front.tank.g) return { tap: front.noseAt() };
    return rub(front.toStage({ x: 0, y: -240 }));
  }

  // --- until the hill is awake ---
  // from: how far the hill is awake already.
  async tickleAwake(from = 0) {
    const { world, kit } = this;
    const { front } = world;
    front.tank = new Tank(AWAKE_MS);
    front.tank.g = from;
    if (from) this.join(this.friends.slice(0, 2));
    else world.talk.instruct(LINES.round4);
    world.stage = dt => this.update(dt);
    world.onTrick = () => this.shakeHeads();
    front.dial('breath', 0.045, 800);
    front.voice = () => this.rumble();
    front.tank.onGrow = (g, before) => this.grow(g, before);
    const awake = new Promise(done => { front.tank.onFull = done; });
    await awake;
    world.stage = null;
    world.onTrick = null;
  }

  rumble() {
    const { front, laughs, hand } = this.world;
    const { g } = front.tank;
    const kind = g > 0.5 && this.kit.chance(g) ? 'ha' : 'mmff';
    laughs.syllable('granny', { g: g * 0.6, zest: hand.zest, kind, vol: 1 });
    front.bounce.push(0.4 + g * 0.6 + hand.zest * 0.3);
    if (g > 0.35) front.sniff();
    if (g > 0.55) this.friends.forEach(f => f.mover.jump(this.kit.rand(120, 220)));
  }

  grow(g, before) {
    const { world, kit } = this;
    const { front, bramble, talk, log } = world;
    this.sinceLuck = 0;
    this.hush = 0;
    const passed = mark => before < mark && g >= mark;
    if (passed(0.15)) {
      front.dial('moss', 0, 900);
      front.flutterAll();
      kit.sfx('rustle', { vol: 1.2 });
      this.shed();
    }
    if (passed(0.35)) this.join(this.friends.slice(0, 2));
    if (passed(0.55)) {
      this.join(this.friends.slice(2));
      front.dial('blush', 0.55, 500);
      bramble.hatTo({ x: 26, y: -72, rot: 66 }, 260);
      bramble.setMood('puzzled');
      if (talk.quiet > 300) talk.bramble(LINES.B.hm);
    }
    if (passed(0.8)) {
      world.tremble = 1;
      front.dial('squeeze', 1, 200);
      log.doTrick();
      kit.sfx('shaker', { pitch: 0.4 });
    }
  }
  // The last moss slides off her face.
  shed() {
    const { world, kit } = this;
    for (let i = 0; i < 5; i++) {
      const { x, y } = world.front.toStage({ x: -160 + i * 80, y: -170 + (i % 2) * 50 });
      kit.after(i * 80, () => world.debris.leaves(x, y, 2, { power: 0.4, floor: world.edge.y + 10 }));
    }
  }
  // Friends start tickling the hill they sit on.
  join(friends) {
    const { world, kit } = this;
    friends.forEach((f, i) => kit.after(i * 130, () => {
      f.pose = 'tickle';
      f.setMood('laugh');
      f.dial('gazeY', 1, 200);
      world.laughs.burst(f.kind, () => f.bob.push(1.5), { vol: 0.55 });
    }));
  }

  // --- the clues, and more help ---
  update(dt) {
    const { world } = this;
    const { front, hand } = world;
    const busy = front.tank.fuel > 0;
    this.sinceShake += dt;
    if (hand.finger) this.sinceTouch = 0;
    if (hand.finger && !busy && front.tank.open) this.shakeHeads();
    if (!front.tank.open || busy) return;
    this.sinceTouch += dt;
    this.sinceLuck += dt;
    this.clueIn -= dt;
    if (this.clueIn < 0) this.giveClue();
    if (this.sinceTouch > NO_TOUCH_MS || this.sinceLuck > NO_LUCK_MS) this.moreHelp();
  }
  giveClue() {
    this.clueIn = CLUE_MS;
    const { front, laughs, picture, kit } = { ...this.world, kit: this.kit };
    const n = this.clue++ % 3;
    if (n === 0) {
      kit.synth(breath);
      front.dial('puff', 0.05, 1100, 'inOut').then(() => front.dial('puff', 0, 1300, 'inOut'));
      front.flutterAll();
    }
    if (n === 1) { front.sniff(); laughs.sniff(1.2); }
    if (n === 2) front.wink(picture.mover.pos);
  }
  // The answer is not over there: six friends shake their heads and point down.
  shakeHeads() {
    if (this.sinceShake < SHAKE_HEADS_MS || this.world.front.tank.g > 0.35) return;
    this.sinceShake = 0;
    this.friends.forEach(f => {
      f.setMood('open');
      f.pose = 'down';
      this.kit.tween(900, k => { f.dials.tilt = Math.sin(k * Math.PI * 6) * 13 * (1 - k); }, 'linear');
      this.kit.after(2000, () => { if (f.pose === 'down') this.world.hush(f); });
    });
    this.kit.sfx('squeak', { pitch: 0.8, vol: 0.5 });
  }
  moreHelp() {
    const { world, kit } = this;
    const { front, laughs, talk } = world;
    this.sinceTouch = 0;
    this.sinceLuck = 0;
    this.hush++;
    front.sniff();
    laughs.sniff(1.6);
    if (this.hush === 2) talk.tipi(kit.pick(LINES.clues));
    if (this.hush >= 2 && world.hand.touches) kit.miss();
    if (this.hush > 3) kit.showHint();
  }

  // --- the reveal: the same hill, sitting up ---
  async sitUp() {
    const { world, kit } = this;
    const start = world.now;
    const at = ms => kit.wait(Math.max(0, ms - (world.now - start)));
    this.holdBreath();
    await at(500);
    this.poof();
    await at(900);
    this.rise();
    await at(1400);
    this.openEyes();
    await at(2000);
    this.throwEverybody();
    if (world.swapped) this.grandpaLooksOn();
    await at(3000);
    await this.slideToNose();
    this.friends.forEach(f => { f.setMood('wide'); f.pose = 'mouth'; });
    await at(4300); // nobody moves, nobody speaks
    this.hug();
  }
  // Silence, and one long sniff in.
  holdBreath() {
    const { world, kit } = this;
    const { front } = world;
    front.tank.open = false;
    world.tremble = 0;
    front.set({ squeeze: 0 });
    this.friends.forEach(f => { f.tank = null; f.setMood('wide'); f.pose = 'rest'; f.dial('gazeY', 1, 100); });
    kit.sfx('slide', { pitch: 0.5 });
    front.dial('puff', 0.05, 480, 'inOut');
    front.sniff();
  }
  // Every pine stands on end, and more prickles spring up between them.
  poof() {
    const { world, kit } = this;
    const { front, debris } = world;
    front.dial('puff', 0, 500, 'elastic');
    front.dial('bristle', 1, 420, 'back');
    front.dial('spikes', 1, 560, 'linear');
    kit.sfx('whoosh', { pitch: 0.6, vol: 1.4 });
    for (let i = 0; i < 14; i++) kit.note(262 * 2 ** ((i * 2) / 12), { type: 'marimba', ms: 60, vol: 0.4, delay: i * 35 });
    for (let i = 0; i < 6; i++) {
      const p = front.toStage({ x: -350 + i * 140, y: -60 - (i % 2) * 160 });
      kit.puff(p.x, p.y, { color: i % 2 ? kit.color.sand.light : '#ffffff' });
    }
    debris.leaves(front.at.x, front.at.y - 300, 14, { power: 1.3 });
  }
  rise() {
    const { world, kit } = this;
    world.picture.hung = false;
    world.picture.show(false, 300);
    kit.tween(1100, k => { world.up = k; }, 'back');
    world.front.dial('raise', 1, 1000, 'back');
    for (let i = 0; i < 4; i++) kit.after(i * 190, () => kit.sfx('drum', { pitch: 0.8 + i * 0.12 }));
  }
  openEyes() {
    const { world: { front }, kit } = this;
    front.set({ lookX: 0, lookY: 0 });
    front.dial('lidL', 1.6, 260, 'back');
    front.dial('lidR', 1.6, 260, 'back');
    front.dial('smile', 1, 420, 'back');
    front.dial('ears', 1, 420, 'back');
    front.dial('specs', 1, 380, 'bounce');
    kit.sfx('pop', { pitch: 0.6 });
    kit.after(200, () => kit.sfx('ding'));
  }
  throwEverybody() {
    const { world, kit } = this;
    this.landPaw(world.paws[0]);
    kit.after(180, () => this.landPaw(world.paws[1]));
    this.friends.forEach(f => { f.setMood('laugh'); f.pose = 'up'; f.mover.jump(570); });
    world.acts.scene = null;
    world.bramble.mover.jump(500);
    world.talk.tipi(LINES.reveal);
    [250, 620, 990, 1360].forEach(ms => kit.after(ms, () => this.softHoo()));
  }
  // He knows by now, and looks over her shoulder.
  grandpaLooksOn() {
    const { world, kit } = this;
    kit.tween(1000, k => { world.overShoulder = k; }, 'back');
    const { grandpa } = world;
    for (const [name, to] of Object.entries({ moss: 0, raise: 1, bristle: 0.8, ears: 1, lidL: 1, lidR: 1, smile: 0.8 })) grandpa.dial(name, to, 900);
  }
  landPaw(paw) {
    const { kit } = this;
    paw.active = true;
    kit.tween(200, k => { paw.shown = lerp(0.3, 1, k); }, 'back');
    kit.after(110, () => {
      kit.sfx('thud', { pitch: 0.8 });
      paw.sprite.squash();
      kit.puff(paw.at().x, paw.at().y + 20, { color: this.world.look.meadow.light, n: 6 });
    });
  }
  softHoo() {
    const { front, laughs } = this.world;
    laughs.syllable('granny', { g: 0.2, vol: 0.7 });
    front.bounce.push(0.7);
    this.friends.forEach(f => { if (!f.mover.airborne) f.mover.jump(this.kit.rand(180, 260)); });
  }

  noseTop() {
    const p = this.world.front.onFace({ x: NOSE.x - 8, y: NOSE.y - 48 });
    return { ...p, scale: 1 };
  }
  async slideToNose() {
    const { world, kit } = this;
    const { bramble, acts } = world;
    bramble.away = true;
    bramble.onHill = true;
    acts.busy = true;
    acts.reset();
    bramble.setMood('gasp');
    bramble.pose = 'fling';
    bramble.facing = 1;
    kit.sfx('slide', { pitch: 1.1 });
    kit.tween(220, k => { bramble.lying = 0.45 * k; bramble.hatPose.y = -74 - 40 * k; });
    await bramble.mover.fly(() => this.noseTop(), { ms: 500, height: 18, ease: 'in' });
    kit.sfx('boing', { pitch: 1.4, vol: 0.7 });
    kit.tween(160, k => { bramble.lying = 0.45 * (1 - k); }, 'back');
    bramble.sprite.squash();
    bramble.hatFalls();
    await kit.wait(160);
    bramble.facing = -1;
    bramble.setMood('gasp');
    bramble.pose = 'gasp';
  }
  hug() {
    const { world, kit } = this;
    const { bramble, talk, front } = world;
    bramble.setMood('happy');
    bramble.pose = 'fling';
    talk.bramble(LINES.B.granny);
    bramble.mover.jump(300);
    kit.after(420, () => {
      bramble.pose = 'hug';
      bramble.lean = 20 * bramble.facing;
      bramble.setMood('happy');
    });
    front.dial('joy', 1, 1);
    front.dial('blush', 0.6, 300);
    this.friends.forEach(f => { f.setMood('laugh'); f.pose = 'hug'; f.dial('gazeY', 0, 200); });
    const p = this.noseTop();
    const heart = kit.stage.add(kit.art.heart(38), { x: p.x + 50, y: p.y - 90, scale: 0, layer: 'front' });
    kit.sfx('sparkle');
    heart.to({ scale: 1, y: p.y - 170 }, 700, 'back').then(() => heart.to({ y: p.y - 270, opacity: 0 }, 900, 'in')).then(() => heart.remove());
  }
}

// One long breath.
function breath({ ctx, out, t, noise }) {
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(300, t);
  f.frequency.linearRampToValueAtTime(900, t + 1);
  f.frequency.linearRampToValueAtTime(260, t + 2.2);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.9);
  g.gain.linearRampToValueAtTime(0.05, t + 1.15);
  g.gain.linearRampToValueAtTime(0.2, t + 1.5);
  g.gain.linearRampToValueAtTime(0.0001, t + 2.3);
  const n = noise();
  n.connect(f).connect(g).connect(out);
  n.start(t);
  n.stop(t + 2.4);
}
