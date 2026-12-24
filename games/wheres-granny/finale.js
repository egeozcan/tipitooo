// Granny is awake: everybody bounces, everybody flies, and then it's her turn to count.
import { HAT_HOME, HAT_OVER_ALL } from './bramble.js';
import { ENDS, HEAP, PLACES } from './layout.js';
import { LINES } from './lines.js';
import { Tank, Chuckle, shove } from './tickle.js';
import { clamp, lerp } from './paint.js';
import { rub } from './rounds.js';

const LAUGH_MS = 12000; // of laughing until the big one
const PATIENCE_MS = 17000;
const COUNT_AT = 1350, COUNT_MS = 640; // when Tipi's voice reaches "one", and the time between two numbers
const PEEK_MS = 600;
const TELL_MS = 2500;
const GIVE_UP_MS = 10000;
const LANDINGS = ['thud', 'squeak', 'boing', 'drum', 'pluck', 'pop'];

export class Finale {
  constructor(world, waking) {
    Object.assign(this, { world, waking, kit: world.kit, wildness: 0 });
    this.friends = world.friends.slice(0, 6);
    this.move = () => null;
  }

  // --- make everybody bounce ---
  async bounceEverybody() {
    const { world, kit } = this;
    const { front, talk } = world;
    front.chuckle = new Chuckle(kit, { every: 70, gap: 180 });
    front.tank = new Tank(LAUGH_MS, { onGrow: g => { this.wildness = Math.floor(g * 3); } });
    front.voice = touch => this.hoo(touch.pt);
    this.friends.forEach(f => {
      f.mover.onLand = () => this.land(f);
      f.tickle = touch => { front.tank.touch(touch); world.giggle(f, 424); };
    });
    const forehead = () => front.onFace({ x: 0, y: -215 });
    this.move = () => rub(forehead());
    kit.after(1700, () => talk.instruct(LINES.finale)); // the hug comes first
    const start = world.now;
    while (front.tank.g < 1 && world.now - start < PATIENCE_MS) await kit.wait(60);
    this.move = () => null;
  }

  // One HOO: Granny jiggles, and everybody who isn't in the air flies up.
  hoo(pt) {
    const { world, kit } = this;
    const { front, laughs, bramble, hand } = world;
    const { zest } = hand;
    const height = clamp(-front.toOwn(pt).y / 400, 0, 1);
    laughs.syllable('granny', { g: 0.1, zest: zest * 0.6, up: lerp(-4, 7, height), vol: 1.15 });
    front.bounce.push(0.9 + zest * 0.9);
    front.dials.hoo = 1;
    front.dial('hoo', 0, 260, 'linear');
    if (this.wildness) front.flutterAll();
    for (const f of this.friends) {
      if (f.mover.airborne || f.mover.flying) continue;
      f.setMood('laugh');
      f.pose = 'up';
      f.mover.jump((350 + 350 * zest) * kit.rand(0.8, 1.2));
      if (this.wildness >= 1) this.somersault(f);
    }
    bramble.setMood('happy');
    bramble.pose = 'fling';
    bramble.mover.jump(240 + 160 * zest);
    if (this.wildness >= 2) this.bounceTheRest();
  }
  somersault(f) {
    const { kit } = this;
    const turn = kit.pick([-360, 360]);
    f.dials.flip = 0;
    f.dial('flip', turn, 480, 'inOut').then(() => { f.dials.flip = 0; });
    if (kit.chance(0.6)) f.tossHat(f.hatOnHead, { ms: 620, height: 260, turns: 2 });
  }
  bounceTheRest() {
    const { sun, clouds, log } = this.world;
    [sun, ...clouds, log].forEach(thing => {
      if (!thing.mover.airborne) thing.mover.jump(this.kit.rand(280, 460));
      thing.jelly.push(this.kit.pick([-120, 120]));
    });
  }
  land(f) {
    f.bob.push(2.2);
    if (this.quiet) return;
    f.pose = 'belly';
    this.world.laughs.syllable(f.kind, { g: 0.5, vol: 0.5, kind: 'ha' });
  }

  // --- the big one ---
  async theBigOne() {
    const { world, kit } = this;
    const { front, laughs, bramble } = world;
    front.tank.open = false;
    front.chuckle = new Chuckle(kit, { every: 70, gap: 240 });
    front.voice = touch => this.softHoo(touch.pt);
    this.holding = true;
    this.quiet = true;
    kit.sfx('slide', { pitch: 0.45 });
    front.dial('puff', 0.07, 500, 'inOut');
    this.friends.forEach(f => { f.setMood('wide'); f.pose = 'rest'; });
    await kit.wait(520);
    this.holding = false;
    front.dial('puff', 0, 700, 'elastic');
    front.set({ joy: 0, hoo: 1 });
    front.dial('hoo', 0, 700, 'linear');
    front.bounce.push(2.6);
    front.flutterAll();
    laughs.syllable('granny', { g: 0.3, vol: 2, kind: 'long' });
    laughs.syllable('granny', { g: 0.3, up: 7, vol: 1.4, kind: 'long' });
    kit.sfx('drum', { pitch: 0.7, vol: 1.4 });
    world.debris.leaves(front.at.x, front.at.y - 380, 14, { power: 1.6 });
    [...this.friends, bramble].forEach((who, i) => this.launch(who, i));
    this.bounceTheRest();
    await kit.wait(500);
    // Granny looks up. Nobody there.
    front.dial('lookY', -1, 200);
    front.dial('smile', 0.35, 300);
    await kit.wait(700);
  }
  // From the big one to the very end she still laughs wherever she is tickled, but under her breath,
  // so the count and the whispers stay clear. holding: her mouth is shut. glad: her eyes are shut anyway.
  softHoo(pt) {
    const { kit, world: { front, laughs, hand, talk } } = this;
    const height = clamp(-front.toOwn(pt).y / 400, 0, 1);
    laughs.syllable('granny', { kind: this.holding ? 'mmff' : 'ha', g: 0.1, zest: hand.zest * 0.5, up: lerp(-4, 6, height), vol: talk.busy ? 0.4 : 0.8 });
    front.bounce.push(0.75 + hand.zest * 0.6);
    if (!this.holding) {
      front.dials.hoo = 0.7;
      front.dial('hoo', 0, 260, 'linear');
    }
    const id = (this.scrunch = {});
    front.set({ joy: 1 });
    kit.after(420, () => { if (this.scrunch === id) front.set({ joy: this.glad ? 1 : 0 }); });
  }
  launch(who, i) {
    const { kit } = this;
    const from = who.mover.pos;
    const away = { x: from.x + kit.rand(-120, 120), y: kit.stage.view.y - 260, scale: from.scale };
    if (who.dials) { who.setMood('wide'); who.pose = 'up'; this.somersault(who); } else { who.pose = 'fling'; who.setMood('gasp'); }
    kit.after(i * 25, () => {
      who.mover.fly(() => away, { ms: 520, height: 0, ease: 'out' });
      kit.sfx('whoosh', { pitch: 1 + i * 0.1, vol: 0.5 });
    });
  }

  // They rain down into her arms, one by one.
  async hugThemAll() {
    const { world, kit } = this;
    const { front, bramble, laughs } = world;
    world.paws.forEach(paw => paw.mover.fly(() => world.place(`hugPaw${paw.side}`), { ms: 380, height: 40, ease: 'inOut' }));
    this.friends.forEach(f => { f.r = 80; f.seated = false; });
    this.order = kit.shuffle(this.friends);
    this.fallen = [];
    this.move = () => this.fallen.length ? { tap: this.fallen.at(-1) } : null;
    for (let i = 0; i < 6; i++) {
      const f = this.order[i];
      this.fallInto(f, () => ({ ...kit.pos(...HEAP[i]), scale: 0.72 }), LANDINGS[i]);
      f.tickle = touch => { shove(f.jelly, touch); world.giggle(f, 300); };
      await kit.wait(230);
    }
    bramble.away = true;
    this.fallInto(bramble, () => this.waking.noseTop(), 'boing');
    await kit.wait(520);
    front.dial('smile', 1, 260, 'back');
    front.dial('lookY', 0.6, 200);
    front.set({ joy: 1 });
    this.glad = true;
    world.paws.forEach((paw, i) => { paw.mover.pos.rot = 0; paw.sprite.nod(); kit.tween(400, k => { paw.squeeze = (i ? -1 : 1) * 40 * k; }, 'back'); });
    bramble.pose = 'fling';
    bramble.setMood('happy');
    this.friends.forEach(f => { f.setMood('laugh'); f.pose = 'hug'; f.bob.push(2.5); });
    laughs.burst('granny', () => { front.bounce.push(0.6); this.friends.forEach(f => f.bob.push(1.2)); }, { vol: 0.8 });
    const heart = kit.stage.add(kit.art.heart(52), { x: front.at.x, y: world.edge.y - 60, scale: 0, layer: 'front' });
    heart.to({ scale: 1, y: world.edge.y - 190 }, 800, 'back').then(() => heart.to({ opacity: 0, y: world.edge.y - 300 }, 800, 'in')).then(() => heart.remove());
    await kit.wait(1500);
  }
  async fallInto(who, spot, sound) {
    const { kit, world } = this;
    const home = spot();
    who.mover.spot = () => ({ ...spot(), y: kit.stage.view.y - 260 });
    who.mover.pos = { scale: 1, rot: 0, ...home, y: kit.stage.view.y - 260 };
    who.dial?.('shade', 0.6, 100);
    world.stack(...this.order.slice(0, this.order.indexOf(who) + 1));
    await who.mover.fly(spot, { ms: 430, height: 0, ease: 'in' });
    if (who !== world.bramble) this.fallen.push(who);
    who.sprite.squash();
    who.bob?.push(4);
    kit.sfx(sound);
    if (sound === 'thud') kit.puff(home.x, home.y, { n: 5 });
  }

  // --- Granny counts, and cheats ---
  async count() {
    const { world, kit } = this;
    const { front, talk, bramble } = world;
    front.set({ joy: 0 });
    this.glad = false;
    this.holding = true;
    front.dial('smile', 0.5, 300);
    world.paws.forEach((paw, i) => {
      paw.squeeze = 0;
      paw.reach = 2.3;
      paw.mover.fly(() => this.overEye(i ? 1 : -1), { ms: 420, height: 0, ease: 'inOut' });
    });
    front.dial('lidL', 0.2, 300);
    front.dial('lidR', 0.2, 300);
    this.hidden = kit.shuffle(this.friends);
    this.move = () => ({ tap: this.lastHidden || this.order[5] });
    talk.tipi(LINES.count);
    await kit.wait(COUNT_AT);
    for (let n = 0; n < 5; n++) {
      const group = n < 4 ? [this.hidden[n]] : [this.hidden[4], this.hidden[5]];
      kit.note(['C5', 'D5', 'E5', 'F5', 'G5'][n], { type: 'marimba', ms: 160, vol: 0.4 });
      world.paws.forEach(paw => paw.sprite.nod());
      group.forEach((f, i) => kit.after(i * 180, () => this.hideAgain(f, this.hidden.indexOf(f))));
      await kit.wait(n < 4 ? COUNT_MS : 500);
    }
    await this.hideInHat(bramble);
    while (talk.speaking) await kit.wait(40);
  }
  overEye(side) {
    const p = this.world.front.eyeAt(side);
    const { scale } = this.world.front.at;
    return { x: p.x + side * 6 * scale, y: p.y + 76 * scale, scale: scale * 0.86, rot: 180 };
  }

  async hideAgain(f, i) {
    const { kit, world } = this;
    f.mover.onLand = null;
    f.pose = 'up';
    f.dials.flip = 0;
    f.dial('gazeY', 0, 200);
    f.dial('shade', 1, 300);
    kit.sfx('pop', { pitch: 0.9 + i * 0.12 });
    f.mover.spot = () => kit.pos(...ENDS[i]);
    world.sortByDepth();
    const hop = f.mover.fly(() => kit.pos(...ENDS[i]), { ms: 480, height: 150 });
    f.r = 95;
    f.tickle = touch => { // shh, she is still counting
      shove(f.jelly, touch);
      if (f.chuckle.due(touch)) world.laughs.syllable(f.kind, { g: 0.3, kind: 'mmff', vol: 0.8 });
      f.dials.wriggle = 1;
      kit.after(500, () => { if (!f.telling) f.dials.wriggle = 0; });
    };
    await hop;
    this.lastHidden = f;
    await f.tuckIn();
  }
  // Under her own hat, on Granny's nose. Both feet show.
  async hideInHat(bramble) {
    const { kit } = this;
    bramble.facing = 1;
    bramble.pose = 'proud';
    bramble.setMood('shut');
    kit.sfx('squeak', { pitch: 1.1 });
    await bramble.hatTo(HAT_OVER_ALL, 260, 'in');
    bramble.sprite.squash();
  }

  async grannyCheats() {
    const { world, kit } = this;
    const { front, talk } = world;
    this.holding = false;
    world.paws.forEach(paw => kit.tween(300, k => { paw.spread = k; }, 'back'));
    front.dial('lidL', 1.6, 300);
    front.dial('lidR', 1.6, 300);
    front.lookAhead();
    kit.sfx('hum', { pitch: 1.3 });
    this.left = [...this.hidden, world.bramble];
    this.hidden.forEach(f => this.ticklishAgain(f));
    this.ticklishHat();
    this.move = () => {
      const f = this.left.find(f => !f.out);
      if (!f) return null;
      return rub(f === world.bramble ? { x: f.at().x, y: f.at().y } : f.at());
    };
    const whisper = talk.instruct(LINES.psst);
    whisper.then(() => { this.sinceFind = 0; });
    this.sinceFind = -4000;
    this.tellIn = TELL_MS;
    this.nudges = 0;
    world.stage = dt => this.watch(dt);
    while (this.left.some(f => !f.out)) await kit.wait(60);
    world.stage = null;
    this.move = () => null;
  }

  ticklishAgain(f) {
    const { world, kit } = this;
    f.out = false;
    f.wanted = true;
    f.tank = new Tank(PEEK_MS, { onFull: () => this.comeOut(f), onGrow: g => { f.dials.swell = g * 0.14; f.dials.glow = g; f.dials.wriggle = 1; } });
    f.tickle = touch => {
      shove(f.jelly, touch);
      f.tank?.touch(touch);
      if (f.chuckle.due(touch)) world.laughs.syllable(f.kind, { g: 0.6, zest: world.hand.zest });
    };
    kit.after(1, () => world.sortByDepth());
  }
  ticklishHat() {
    const { world, kit } = this;
    const { bramble, talk, laughs } = world;
    bramble.out = false;
    bramble.r = 80;
    bramble.tank = new Tank(PEEK_MS, { onFull: () => this.comeOut(bramble) });
    bramble.tank.cap = 0.9; // she is always the last
    let muffled = -1e4;
    let hopped = false;
    bramble.tickle = touch => {
      shove(bramble.jelly, touch, 0.8);
      if (this.left.filter(f => !f.out).length === 1) bramble.tank.cap = 1;
      bramble.tank.touch(touch);
      if (hopped) return;
      hopped = true;
      kit.after(300, () => { hopped = false; });
      bramble.mover.jump(200);
      bramble.kick = true;
      kit.after(450, () => { bramble.kick = false; });
      if (!talk.busy && world.now - muffled > 3000 && bramble.tank.cap < 1) {
        muffled = world.now;
        talk.bramble(LINES.B.idle.look);
      } else laughs.bramble();
    };
  }

  comeOut(who) {
    if (who.out) return;
    const { world, kit } = this;
    const { front, laughs, bramble, talk, debris } = world;
    who.out = true;
    who.wanted = false;
    this.sinceFind = 0;
    this.nudges = 0;
    this.tellIn = TELL_MS;
    front.bounce.push(1.2);
    front.dials.hoo = 1;
    front.dial('hoo', 0, 300, 'linear');
    kit.after(120, () => laughs.syllable('granny', { g: 0.4, up: kit.int(0, 5), vol: 0.9 }));
    if (who === bramble) {
      bramble.tank = null;
      bramble.tickle = touch => {
        shove(bramble.jelly, touch, 0.8);
        if (!bramble.mover.airborne) laughs.bramble();
        bramble.mover.jump(280);
      };
      bramble.setMood('happy');
      bramble.pose = 'fling';
      bramble.hatTo({ x: 4, y: -260, rot: 200, scale: 1 }, 260, 'out').then(() => bramble.hatTo({ ...HAT_HOME, rot: 355 }, 340, 'in')).then(() => { bramble.hatPose.rot = HAT_HOME.rot; });
      bramble.mover.jump(420);
      kit.sfx('boing', { pitch: 1.3 });
      const p = bramble.at();
      kit.sparkle(p.x, p.y, { n: 10 });
      talk.bramble(LINES.B.foundMe);
      return;
    }
    const p = who.at();
    who.tank = null;
    who.burstOut();
    laughs.burst(who.kind, () => who.bob.push(2));
    debris.leaves(p.x, p.y, 7, { floor: p.y + 70 });
    kit.sfx('pop', { pitch: 0.8 });
    who.mover.jump(380);
    who.tickle = touch => { shove(who.jelly, touch); world.giggle(who, 380); };
  }

  // Tells, the hint hand, and in the end nobody can hold it in any longer.
  watch(dt) {
    const { kit, world } = this;
    if (this.sinceFind < 0 && !world.talk.speaking) this.sinceFind = 0;
    this.sinceFind += dt;
    this.tellIn -= dt;
    const hiding = this.left.filter(f => !f.out);
    if (!hiding.length) return;
    if (this.tellIn < 0) {
      this.tellIn = TELL_MS;
      const f = hiding[0];
      if (f.tell) { f.tell(true); world.laughs.syllable(f.kind, { kind: 'snort' }); } else this.kickFeet(f);
    }
    if (this.nudges < 2 && this.sinceFind > 4000 + this.nudges * 1000) {
      this.nudges++;
      if (world.hand.touches) kit.miss();
    }
    if (this.sinceFind > GIVE_UP_MS && !this.givingUp) this.giveUp();
  }
  kickFeet(bramble) {
    bramble.kick = true;
    this.world.laughs.bramble();
    this.kit.after(600, () => { bramble.kick = false; });
  }
  async giveUp() {
    this.givingUp = true;
    const { kit } = this;
    while (this.left.some(f => !f.out)) {
      const before = this.left.filter(f => f.out).length;
      const f = this.left.find(f => !f.out);
      if (f.tell) f.tell(true);
      else this.kickFeet(f);
      await kit.wait(500);
      if (this.left.filter(g => g.out).length > before) break; // the child found one: the others stay hidden
      this.comeOut(f);
      await kit.wait(700);
    }
    this.givingUp = false;
  }

  // --- the last joke ---
  pawsDown() {
    const { world, kit } = this;
    world.paws.forEach(paw => {
      kit.tween(250, k => { paw.spread = 1 - k; });
      paw.reach = 1;
      paw.mover.fly(() => world.place(`chinPaw${paw.side}`), { ms: 500, height: 60, ease: 'inOut' });
    });
    world.front.dial('smile', 1, 300, 'back');
  }
  async overTheShoulder() {
    const { world, kit } = this;
    const { talk, behind, front } = world;
    await kit.wait(500);
    this.pawsDown();
    kit.sfx('snore');
    kit.tween(1100, k => { world.overShoulder = k; }, 'back');
    behind.dial('moss', 0, 900);
    behind.dial('raise', 1, 1000);
    behind.dial('bristle', 0.8, 700, 'back');
    behind.dial('ears', 1, 700, 'back');
    await kit.wait(800);
    front.lookAt(behind.noseAt());
    this.friends.forEach(f => { f.setMood('wide'); f.pose = 'mouth'; f.dial('gazeX', 1.5, 200); f.dial('gazeY', -1.2, 200); });
    behind.dial('lidR', 1.05, 420);
    behind.dial('whiskers', 1, 700);
    behind.dial('smile', 0.9, 700);
    kit.sfx('hum', { pitch: 0.55 });
    await kit.wait(600);
    talk.tipi(LINES.grandpa);
    await kit.wait(700);
    behind.dial('smile', 0.3, 500);
    behind.dial('whiskers', 0.2, 500);
    await kit.wait(1900);
  }

  // On a Grandpa visit he is awake already. So who was that?
  async logWalksOff() {
    const { world, kit } = this;
    const { log, talk, front } = world;
    await kit.wait(500);
    this.pawsDown();
    log.sprite.find('.log-feet').setAttribute('display', 'inline');
    const body = log.sprite.find('.log-body');
    const feet = log.sprite.findAll('.log-foot');
    kit.sfx('pop', { pitch: 0.7 });
    await kit.tween(300, k => body.setAttribute('transform', `translate(0 ${-26 * k})`), 'back');
    await kit.wait(350);
    this.friends.forEach(f => { f.setMood('wide'); f.pose = 'mouth'; f.dial('gazeX', -1.5, 200); });
    const home = PLACES.logUp;
    let gone = 0;
    log.mover.spot = () => { const p = kit.pos(...home); return { ...p, x: lerp(p.x, kit.stage.view.x - 160, gone) }; };
    let plink = 0;
    kit.after(700, () => talk.tipi(LINES.who));
    await kit.tween(1900, k => {
      gone = k;
      const step = k * 12;
      feet.forEach((el, i) => el.setAttribute('transform', `translate(${i ? 38 : -34} ${(-12 * Math.max(0, Math.sin(step * Math.PI + i * Math.PI))).toFixed(1)})`));
      body.setAttribute('transform', `translate(0 -26) rotate(${(Math.sin(step * Math.PI) * 3).toFixed(1)})`);
      if (step > plink) kit.note(plink++ % 2 ? 'G4' : 'C5', { type: 'marimba', ms: 70, vol: 0.4 });
    }, 'linear');
    await kit.wait(900);
  }
}
