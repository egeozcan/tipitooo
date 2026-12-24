// The wood: everything on the stage, where it is, what is under a finger, and the one loop that moves it all.
import { Acts } from './acts.js';
import { Bramble } from './bramble.js';
import { Butterfly, Plain, meadowTouch, skyTouch } from './plain.js';
import { Chuckle, Hand, Tank, shove } from './tickle.js';
import { CREST, EAR_SEATS, PLACES, SEATS, SEAT_SCALE, SPOTS, THIN_SEAT } from './layout.js';
import { Debris } from './debris.js';
import { Friend } from './friend.js';
import { Giant } from './giant.js';
import { Glide, Mover } from './mover.js';
import { Laughs, VOICES } from './laugh.js';
import { LINES } from './lines.js';
import { Picture } from './picture.js';
import { Talk } from './talk.js';
import { backdrop, meadow, skyAt, skyDefs } from './scenery.js';
import { domeTop, pawArt } from './giant-art.js';
import { lerp, write } from './paint.js';
import { seasonOf } from './season.js';

const SECRET_MS = 1500;
const SECRET_REST = 6000;
const HOP_50 = 424; // jump speed that ends 50 units up

export class World {
  constructor(kit, { visit = 0, swapped = false } = {}) {
    this.kit = kit;
    this.swapped = swapped; // Grandpa in front, Granny behind
    this.look = seasonOf(kit, visit);
    this.laughs = new Laughs(kit);
    this.talk = new Talk(kit, this.laughs);
    this.debris = new Debris(kit, this.look);
    this.things = new Set(); // everything small that can be touched
    this.friends = [];
    this.secrets = 0;
    this.fidgetIn = 0;
    this.now = 0;
    this.up = 0; // 0: a hill, 1: Granny sits up
    this.overShoulder = 0; // 1: the hill behind looks over hers
    this.drawBackground();
    this.addHills();
    this.addMeadow();
    this.addFolk();
    this.addLight();
    this.hand = new Hand(kit, pt => this.find(pt));
    kit.frame((dt, t) => this.update(dt, t));
    kit.onLayout(() => {
      write(this.ridges, 'transform', `translate(0 ${this.place('edge').y})`);
      this.draw(0, this.now); // everybody is in the new place at once, not a frame later
    });
  }

  // --- places ---
  place(name) { return this.kit.pos(...PLACES[name]); }
  between(a, b, k) {
    const from = this.place(a), to = this.place(b);
    return { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k), scale: lerp(from.scale, to.scale, k) };
  }
  get edge() { return this.between('edge', 'edgeUp', this.up); }
  spotIn(i) { return () => this.kit.pos(...SPOTS[i]); }
  seat(i, thin = false) {
    return () => {
      const s = thin ? THIN_SEAT : SEATS[i], ear = EAR_SEATS[i] || s, k = this.front.dials.ears;
      return { ...this.front.toStage({ x: lerp(s.x, ear.x, k), y: lerp(s.y, ear.y, k) }), scale: s.scale || SEAT_SCALE };
    };
  }
  crest() {
    const { x } = this.bramble;
    return { ...this.front.toStage({ x, y: CREST.y + (domeTop(x) - domeTop(0)) }), scale: 1 };
  }

  // --- building ---
  drawBackground() {
    const { kit, look } = this;
    kit.stage.defs(skyDefs(look));
    const sky = kit.stage.background(backdrop(look));
    this.skyStops = ['high', 'low'].map(n => kit.stage.defsEl.querySelector(`.wheres-granny-${n}`));
    this.ridges = sky.querySelector('.ridges');
    this.skyTouch = skyTouch(this);
  }

  addHills() {
    const { kit, look, swapped } = this;
    this.sun = this.addPlain('sun', () => this.place('sun'));
    this.clouds = [170, 130].map((w, i) => this.addPlain('cloud', () => this.place(`cloud${i}`), { variant: w }));
    const giant = (who, skipSide, spot) => {
      const hill = new Giant(kit, { who, look, skipSide });
      hill.glide = new Glide(kit, spot);
      hill.chuckle = new Chuckle(kit, { every: 60, gap: 180 });
      hill.tickle = touch => this.tickleHill(hill, touch);
      return hill;
    };
    const behind = giant(swapped ? 'granny' : 'grandpa', false, () => this.between('behind', 'behindUp', this.overShoulder));
    const front = giant(swapped ? 'grandpa' : 'granny', swapped, () => this.between('front', 'frontUp', this.up));
    Object.assign(this, { front, behind, granny: swapped ? behind : front, grandpa: swapped ? front : behind });
    front.tank = new Tank(SECRET_MS, { onFull: () => this.secret() });
    behind.tank = new Tank(700, { onFull: () => this.stirBehind() });
    front.voice = () => this.mumble(front);
    behind.voice = () => this.mumble(behind);
    if (swapped) kit.every(12600, () => { if (!this.secretOver) kit.sfx('snore', { vol: 0.35 }); });
    this.nose = {
      active: true,
      at: () => this.front.noseAt(),
      get r() { return 75; },
      tickle: touch => this.tickleNose(touch),
      chuckle: new Chuckle(kit, { every: 90, gap: 300 }),
    };
    this.things.add(this.nose);
  }

  addMeadow() {
    const { kit, look } = this;
    this.meadow = kit.stage.add(meadow(look), { x: 0, y: 540 });
    this.meadowTouch = meadowTouch(this);
    this.log = this.addPlain('log', () => this.between('log', 'logUp', this.up));
    this.flowers = this.addPlain('flowers', () => this.place('flowers'));
  }

  addFolk() {
    const { kit, look } = this;
    this.bramble = new Bramble(kit, () => ({ x: 0, y: 0 }));
    Object.assign(this.bramble, { x: 0, onHill: true, r: 70, active: true });
    this.bramble.mover.spot = () => this.crest();
    this.talk.attach(this.bramble);
    this.picture = new Picture(kit, look, () => ({ x: 0, y: 0, scale: 1 }));
    this.picture.hold = () => { this.picture.mover.spot = () => { const { x, y } = this.bramble.mover.pos; return { x: x + 100, y: y - 47 - this.bramble.mover.lift, scale: 1 }; }; };
    this.picture.hold();
    this.butterfly = new Butterfly(kit, () => { const { x, y } = this.place('flowers'); return { x: x + 52, y: y - 66, scale: 0.8 }; });
    this.acts = new Acts(this);
    this.bramble.tickle = touch => {
      shove(this.bramble.jelly, touch, 0.8);
      this.acts.tickled();
    };
    this.things.add(this.bramble);
    this.paws = ['L', 'R'].map(side => this.addPaw(side));
  }

  addPaw(side) {
    const { kit } = this;
    const sprite = kit.stage.add(pawArt(kit), { x: 0, y: 0, scale: 0, layer: 'front' });
    const paw = { side, sprite, shown: 0, active: false, r: 70, spread: 0, long: 1, fingers: [...sprite.findAll('.finger')] };
    paw.mover = new Mover(kit, sprite, () => this.place(`paw${side}`));
    paw.at = () => paw.mover.pos;
    paw.tickle = touch => this.front.tickle(touch);
    this.things.add(paw);
    return paw;
  }

  addLight() {
    const { color: c } = this.kit;
    this.warmth = 0;
    this.glow = this.kit.stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${c.tangerine.base}" pointer-events="none"/>`, { layer: 'front', opacity: 0 });
  }
  // The light of the day: 0 morning … 1 late afternoon.
  warmTo(k, ms = 1600) {
    const from = this.warmth;
    return this.kit.tween(ms, e => {
      this.warmth = lerp(from, k, e);
      skyAt(this.kit, this.look, this.warmth).forEach((tint, i) => write(this.skyStops[i], 'stop-color', tint));
      this.glow.set({ opacity: this.warmth * 0.08 });
    }, 'inOut');
  }

  addPlain(name, spot, options) {
    const thing = new Plain(this, name, spot, options);
    this.things.add(thing);
    return thing;
  }
  addFriend(kind, spot) {
    const friend = new Friend(this.kit, kind, this.look, spot);
    friend.active = true;
    friend.r = 105;
    friend.chuckle = new Chuckle(this.kit, { gap: VOICES[kind].gap });
    this.friends.push(friend);
    this.things.add(friend);
    return friend;
  }
  forget(thing) { this.things.delete(thing); }

  // Draws these on top of each other in this order, Bramble last.
  stack(...things) { [...things, this.bramble].forEach(t => t.sprite.front()); }

  // Whatever stands further down stands in front; friends on the hill are in front of it all.
  sortByDepth() {
    const ground = [...this.things].filter(t => t instanceof Plain && t.kind.layer !== 'back');
    const depth = t => (t.seated ? 1e4 : t.mover.spot().y);
    this.stack(...[...ground, ...this.friends].sort((a, b) => depth(a) - depth(b)));
  }

  // --- touching ---
  find(pt) {
    let best = null, closest = Infinity;
    for (const thing of this.things) {
      if (!thing.active) continue;
      const c = thing.at();
      const k = Math.hypot(pt.x - c.x, pt.y - c.y) / (thing.r * (thing.wanted ? 1.15 : 1));
      if (k > 1) continue;
      const rank = thing.wanted ? k - 10 : k;
      if (rank < closest) { best = thing; closest = rank; }
    }
    if (best) return best;
    if (this.walker?.contains(pt)) return this.walker;
    if (pt.y > this.edge.y + 8) return this.meadowTouch;
    if (this.front.contains(pt)) return this.front;
    if (this.behind.contains(pt)) return this.behind;
    return this.skyTouch;
  }

  tickleHill(hill, touch) {
    shove(hill.jelly, touch, 0.8);
    if (!touch.rest) hill.flutterNear(touch.pt);
    hill.tank.touch(touch);
    if (hill.chuckle.due(touch)) hill.voice(touch);
  }
  // Rests under its breath: this hill has something to hide.
  mumble(hill) {
    const who = hill.who;
    const { zest } = this.hand;
    hill.bounce.push(0.45 + zest * 0.4);
    if (who === 'granny') this.laughs.syllable('granny', { kind: hill === this.front ? 'mmff' : 'ha', g: hill === this.front ? hill.tank.g : 0.9, zest, vol: 1.1, up: hill === this.front ? 0 : 7 });
    else this.laughs.syllable('grandpa', { g: 0, zest: zest * 0.5, vol: 0.8 });
  }
  tickleNose(touch) {
    const hill = this.front;
    hill.tank.touch(touch);
    shove(hill.jelly, touch, 0.5);
    if (!this.nose.chuckle.due(touch)) return;
    hill.sniff();
    this.laughs.sniff();
  }

  // Whoever sits on the hill laughs, hops, and tickles it along.
  sit(friend) {
    friend.r = 65;
    friend.wanted = false;
    friend.tickle = touch => {
      this.front.tank.touch(touch);
      shove(friend.jelly, touch);
      this.giggle(friend, HOP_50);
    };
  }
  giggle(friend, speed = 0, vol = 0.8) {
    if (friend.giggling) return;
    friend.giggling = true;
    if (speed) friend.mover.jump(speed);
    const { mood, pose } = friend;
    friend.setMood('laugh');
    friend.pose = 'belly';
    this.laughs.burst(friend.kind, () => friend.bob.push(1.8), { vol });
    this.kit.after(1150, () => {
      friend.giggling = false;
      if (friend.mood !== 'laugh') return;
      friend.setMood(mood === 'laugh' ? 'open' : mood);
      friend.pose = friend.pose === 'belly' ? pose : friend.pose;
    });
  }
  hush(friend) {
    friend.setMood('held');
    friend.pose = 'mouth';
  }
  // Friends who know the secret: they peek at the hill, look at the child, and nearly burst.
  fidget(dt) {
    this.fidgetIn -= dt;
    if (this.fidgetIn > 0) return;
    this.fidgetIn = this.kit.rand(350, 800);
    const quiet = this.friends.filter(f => f.seated && !f.wanted && !f.giggling && f.pose === 'mouth');
    if (!quiet.length) return;
    const { kit } = this;
    const friend = kit.pick(quiet);
    const later = (ms, fn) => kit.after(ms, () => { if (friend.pose === 'mouth' && !friend.giggling) fn(); });
    if (friend.mood !== 'open') {
      friend.setMood('open');
      friend.dial('gazeY', 1.3, 160);
      later(650, () => friend.dial('gazeY', 0, 200));
      return;
    }
    friend.setMood('held');
    friend.dial('shiver', 0.6, 80);
    kit.after(520, () => friend.dial('shiver', 0, 200));
    later(700, () => friend.setMood('open'));
  }

  // --- the hill's secret ---
  async secret() {
    const { front, behind, kit, acts, talk, laughs, swapped } = this;
    front.tank.open = false;
    kit.after(SECRET_REST, () => {
      if (this.secretOver) return;
      front.tank.empty();
      front.tank.open = true;
    });
    laughs.syllable(front.who, { kind: 'mmff', g: 0.8, vol: 1.8 });
    kit.sfx('boing', { pitch: 0.6, vol: 0.7 });
    front.flutterAll();
    front.dial('puff', 0.06, 160, 'out').then(() => front.dial('puff', 0, 700, 'elastic'));
    acts.bounced(465);
    if (swapped) kit.after(500, () => kit.sfx('snore', { vol: 0.8 }));
    await kit.wait(450);
    if (this.secretOver) return;
    this.wink(behind);
    if (this.secrets > 1 || talk.busy) return; // the wink alone tells the joke too
    talk.tipi(LINES.secret[this.secrets]);
    this.secrets++;
  }
  // Granny always winks; on some visits she is the hill behind.
  wink() {
    const { granny, kit } = this;
    const target = this.friends.find(f => f.wanted);
    const eye = granny.eyeAt(1);
    if (granny === this.behind) kit.ring(eye.x, eye.y, { color: '#ffffff' });
    return granny.wink(target?.at());
  }
  stirBehind() {
    const { behind, kit, debris } = this;
    kit.after(1500, () => behind.tank.empty());
    behind.flutterAll();
    if (behind.who === 'granny') return this.wink();
    kit.sfx('snore');
    const { x, y } = behind.toStage({ x: 60, y: -400 });
    debris.leaves(x, y, 3, { power: 0.7, floor: this.edge.y });
    return null;
  }

  // --- the loop ---
  update(dt, t) {
    this.now = t;
    this.hand.update(dt);
    for (const { tank } of [this.front, this.behind, ...this.things]) tank?.step(dt);
    this.stage?.(dt, t); // whatever the current part of the story wants to do every frame
    this.talk.update(dt);
    this.acts.update(dt);
    this.fidget(dt);
    this.draw(dt, t);
  }
  draw(dt, t) {
    for (const hill of [this.granny, this.grandpa]) {
      hill.jelly.step(dt, 18);
      hill.at = hill.glide.now();
      hill.update(dt, t);
    }
    this.meadow.set({ y: this.edge.y + (this.tremble || 0) * Math.sin(t / 26) * 4 });
    for (const thing of this.things) if (thing instanceof Plain) thing.update(dt);
    for (const friend of this.friends) {
      friend.jelly.step(dt, 18 + 10 * this.hand.zest);
      friend.update(dt, t);
    }
    this.bramble.jelly.step(dt, 16);
    this.bramble.update(dt, t);
    this.picture.update(dt);
    this.butterfly.update(dt, t);
    this.debris.update(dt);
    for (const paw of this.paws) this.drawPaw(paw, dt);
  }
  drawPaw(paw, dt) {
    if (!paw.shown) return;
    paw.mover.update(dt);
    paw.sprite.set({ x: paw.sprite.x + (paw.squeeze || 0), scale: paw.mover.pos.scale * paw.shown });
    paw.long += ((paw.reach || 1) - paw.long) * Math.min(1, dt / 120);
    // Spread fingers leave a gap in the middle, just wide enough for an eye.
    paw.fingers.forEach((el, i) => {
      const apart = (i < 2 ? -1 : 1) * paw.spread;
      write(el, 'transform', `translate(${(-45 + i * 30 + apart * 9).toFixed(1)} 8) rotate(${(-apart * 17).toFixed(1)}) scale(1 ${paw.long.toFixed(3)})`);
    });
  }
}
