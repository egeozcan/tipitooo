// What the child's line is for: the animals cross on it, their feet wake the bottom, and it comes
// boinging along the whole way. Touches never stop or slow any of it, they only add to the fun.
import { clamp } from './geometry.js';
import { PLACES } from './levels.js';
import { CHIMNEY } from './house.js';
import { ON_WILF } from './passenger.js';
import { STEP } from './trail.js';

const BOARDING = 190;                 // where walkers step onto the body, just outside the burrow
const GAP = 90;                       // between two walkers, and between two notes
const TOSS = { height: 70, ms: 420, push: 140, share: 0.06, pushMs: 300, every: 250 };
const HOP = { height: 70, big: 140, most: 3 };
const INDOORS = 0.6;

export class Show {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.reset();
  }

  reset() {
    this.phase = null;                // arrive | cross | wake | boing | bump
    this.walkers = [];
    this.tune = [];
    this.air = 0;                     // how far through a toss the walkers are, 1 = back on the road
    this.pushes = [];
    this.lastToss = -Infinity;
    this.bigHops = 0;
  }

  // round: { luggage, wakeLine, hatSpot, sleepyGuest, slow }
  async play(round) {
    const { game } = this;
    this.reset();
    this.round = round;
    game.crowd.calm = true;
    await this.#arrive();
    await this.#cross();
    await this.#wake();
    await this.#boing();
    await this.#bump();
    this.phase = null;
  }

  // --- 1. the nose glides onto the mat, the door opens ---

  async #arrive() {
    const { game, kit } = this;
    const { trail, head, house } = game;
    this.phase = 'arrive';
    trail.forget();
    const from = { ...trail.nose };
    head.pose('proud');
    kit.sfx('ding');
    house.open();
    house.glow = 1.3;
    await kit.tween(200, k => trail.moveNose({ x: from.x + (PLACES.mat.x - from.x) * k, y: from.y + (PLACES.mat.y - from.y) * k }));
    head.jiggle();
    game.rings.drop(PLACES.mat, { size: 90 });
    this.boards = trail.length;
  }

  // --- 2. crossing ---

  #cross() {
    const { game, kit } = this;
    const { trail, crowd, head } = game;
    this.phase = 'cross';
    // Whoever hopped on along the way already stands on the road; the others are still on the bank.
    const bank = crowd.waiting.filter(p => p.state === 'bank');
    const aboard = crowd.waiting.filter(p => p.state === 'standing').sort((a, b) => a.s - b.s);
    this.walkers = [...bank, ...aboard];
    this.walkers.forEach(p => { p.halt(); p.settle(); p.mood('calm'); });
    this.end = trail.length - 30;
    const way = this.end - BOARDING + GAP * (this.walkers.length - 1);
    this.pace = way / (clamp(trail.length / 550, 1.8, 4.5) * 1000);
    this.front = BOARDING - this.pace * 260;
    this.nextNote = BOARDING;
    this.noteDue = 0;
    this.clock = 0;
    head.ticklish = 0.5;
    head.pose('giggle');
    return new Promise(resolve => {
      const stop = kit.frame(dt => {
        this.#stepCrossing(dt);
        if (this.walkers.some(p => p.state !== 'home')) return;
        stop();
        head.ticklish = 0;
        resolve();
      });
    });
  }

  #stepCrossing(dt) {
    this.clock += dt;
    this.front += this.pace * dt + this.#pushed(dt);
    this.air = Math.min(1, this.air + dt / TOSS.ms);
    const height = this.air < 1 ? Math.sin(Math.PI * this.air) * TOSS.height : 0;
    this.walkers.forEach((p, i) => this.#stepWalker(p, i, this.front - GAP * i, height));
    this.#playNotes();
  }

  #pushed(dt) {
    let sum = 0;
    for (const push of this.pushes) {
      const before = 1 - (1 - push.age) ** 2;
      push.age = Math.min(1, push.age + dt / TOSS.pushMs);
      sum += push.amount * (1 - (1 - push.age) ** 2 - before);
    }
    this.pushes = this.pushes.filter(p => p.age < 1);
    return sum;
  }

  #stepWalker(p, i, due, height) {
    const { body, trail, props, kit } = this.game;
    if (p.state === 'bank' && due >= BOARDING - this.pace * 330) return void this.#board(p);
    if (p.state === 'standing') {
      if (due > p.s) p.state = 'walking';
      else p.walkTo(p.s, body, height);
    }
    if (p.state !== 'walking') return;
    const before = p.s;
    const stepped = p.walkTo(Math.min(this.end, Math.max(p.s, due)), body, height);
    if (stepped && !height) this.#footstep(p);
    if (trail.crossings.some(c => c.j * STEP > before && c.j * STEP <= p.s)) {
      p.twirl();
      p.flashMood('glee', 700);
      kit.sfx('squeak', { pitch: 1.3, vol: 0.4 });
    }
    const flower = !p.hasFlower && props.flowerNear(p.spot);
    if (flower) {
      flower.taken = true;
      p.pickFlower();
      kit.note('E5', { type: 'bell', vol: 0.4 });
    }
    if (p.s >= this.end) this.#goIndoors(p, i);
  }

  async #board(p) {
    p.state = 'boarding';
    p.setArms(150);
    p.speak(0.5);
    await p.leap(this.game.trail.at(BOARDING), { shift: ON_WILF, ms: 260, height: 90, crouch: 70 });
    p.s = BOARDING;
    p.state = 'walking';
    this.game.body.wave(BOARDING, -1, 16, () => this.game.bottom.jolt());
  }

  #footstep(p) {
    const { kit, game } = this;
    if (p.kind === 'beetle') kit.sfx('click', { vol: 0.3 });
    if (p.kind === 'rabbit') kit.sfx('boing', { pitch: 1.6, vol: 0.25 });
    game.body.wave(p.s, -1, 9, () => game.bottom.jolt());
  }

  // The first walker's feet play the shape of the line: high on the screen is a high note.
  #playNotes() {
    const { game } = this;
    const lead = this.walkers[0];
    const reached = lead.state === 'walking' || lead.state === 'bank' || lead.state === 'boarding' ? this.front : this.end;
    while (this.nextNote <= Math.min(reached, this.end)) {
      const note = game.sounds.noteAt(game.body.at(this.nextNote).y);
      this.noteDue = Math.max(this.clock, this.noteDue + (this.pushes.length ? 45 : 120));
      if (this.noteDue - this.clock < 500) game.sounds.step(note, this.noteDue - this.clock);
      this.tune.push({ s: this.nextNote, note });
      this.nextNote += GAP;
    }
  }

  async #goIndoors(p, i) {
    const { house, crowd, head } = this.game;
    p.state = 'entering';
    p.mood('glee');
    p.setLegs(0);
    p.setArms(150);
    p.squeal();
    crowd.remember(p);
    const last = i === this.walkers.length - 1;
    head.squash.kick(3);
    if (last && this.round.hatSpot === 'animal') {
      // This one stops on the doorstep and looks back. It is about to get a hat.
      await p.leap(PLACES.door, { shift: { x: 6, y: 34 }, ms: 330, height: 90, crouch: 0 });
      p.setArms(0);
      this.doorstep = p;
    } else {
      const place = house.nextPlace();
      p.sprite.to({ scale: INDOORS }, 330);
      p.groundShadow(false);
      await p.leap(PLACES.door, { shift: place, ms: 330, height: 90, crouch: 0 });
      p.waveArms(1);
    }
    this.kit.sfx('pop', { pitch: 1.2 });
    p.state = 'home';
  }

  // --- a touch during the crossing: up they go, and on along the road ---

  toss() {
    const { kit, game } = this;
    game.head.flash('giggle', 400);
    game.head.jiggle(0.8);
    if (this.clock - this.lastToss < TOSS.every) return;
    this.lastToss = this.clock;
    const airborne = this.walkers.filter(p => p.state === 'walking' || p.state === 'standing');
    this.pushes.push({ amount: Math.max(TOSS.push, game.trail.length * TOSS.share), age: 0 });
    if (!airborne.length) return;
    this.air = this.air < 1 ? Math.min(this.air, 1 - this.air) : 0;
    kit.sfx('boing', { pitch: 1.2, vol: 0.5 });
    airborne.forEach((p, i) => {
      p.flashMood('glee', 500);
      kit.after(i * 60, () => p.squeal());
    });
  }

  // --- 3. waking up ---

  async #wake() {
    const { game, kit } = this;
    const { bottom, body, head } = game;
    this.phase = 'wake';
    kit.sfx('sneeze', { pitch: 0.7, vol: 0.45 });
    bottom.wake();
    bottom.carry(this.round.luggage);
    if (bottom.inBed) game.bed.hide();
    kit.puff(bottom.stage.x, bottom.stage.y, { color: '#ffffff', n: 6 });
    body.wave(60, 1, 20);
    head.pose('held');
    await kit.wait(350);
  }

  // --- 4. BOING along the child's own line ---

  async #boing() {
    const { game, kit } = this;
    const { trail, body, bottom, sounds, talk } = game;
    this.phase = 'boing';
    this.bigHops = 0;
    if (this.round.wakeLine) talk.now(this.round.wakeLine);
    const length = trail.length;
    const count = Math.round(clamp(length / 260, 3, 7));
    const ms = Math.max(clamp(length / 900, 1.2, 2) * 1000, this.round.sleepyGuest ? 1800 : 0) / count;
    const goal = length - 34;
    let notes = 0, noteAt = -Infinity;
    for (let hop = 0; hop < count; hop++) {
      const from = (goal * hop) / count, to = (goal * (hop + 1)) / count;
      const loops = trail.crossings.filter(c => c.j * STEP > from && c.j * STEP <= to).length;
      const extra = Math.min(HOP.most, this.bigHops);
      this.bigHops = Math.max(0, this.bigHops - HOP.most);
      this.#pushOff(bottom, extra, loops);
      if (this.round.sleepyGuest && hop === Math.floor(count / 3)) this.#guestArrives((from + to) / 2, ms);
      const turns = Math.min(HOP.most, extra + Math.min(loops, 2));
      const height = extra ? HOP.big : HOP.height;
      await kit.tween(ms, k => {
        const s = from + (to - from) * k;
        const up = Math.sin(Math.PI * k) * height;
        this.#carry(s, up);
        bottom.angle = 360 * turns * clamp((k - 0.08) / 0.84, 0, 1);
        bottom.fanned = 0.6 + Math.sin(Math.PI * k) * 0.8;
        while (this.tune[notes]?.s <= s) {
          if (game.now - noteAt > 90) { sounds.deep(this.tune[notes].note); noteAt = game.now; }
          notes++;
        }
      }, 'linear');
      this.#land(bottom);
    }
  }

  // The bottom sits on the road at arc s, `up` above it; the body behind it is gone, and rises to meet it.
  #carry(s, up) {
    const { body, bottom } = this.game;
    body.swallow(s, up * 0.8);
    const flat = this.game.trail.at(s);
    bottom.spot = { x: flat.x, y: flat.y };
    bottom.shift = { x: 0, y: -16 };
    bottom.raise = up;
  }

  #pushOff(bottom, extra, loops) {
    const { kit } = this;
    const low = kit.stage.portrait ? 1000 : 720;
    const pitch = clamp(0.7 + ((low - bottom.stage.y) / 640) * 0.5, 0.7, 1.2) * (extra ? 1.3 : 1);
    kit.sfx('boing', { pitch });
    if (bottom.inBed) kit.sfx('squeak', { pitch: 1.6, vol: 0.3 });
    if (this.round.luggage.includes('clock')) kit.sfx('ding', { pitch: 1.2, vol: 0.5 });
    if (extra || loops) kit.sfx('giggle', { pitch: 0.8 });
    if (this.round.luggage.includes('pillow') || bottom.inBed) this.game.debris.feathers(bottom.stage, 2);
    bottom.lump.kick(2);
  }
  #land(bottom) {
    const { game, kit } = this;
    bottom.angle = 0;
    bottom.sprite.squash();
    bottom.startle();
    kit.sfx('drum', { pitch: 0.8, vol: 0.35 });
    game.rings.drop(bottom.spot, { size: 100 });
    kit.puff(bottom.stage.x, bottom.stage.y + 50, { n: 4 });
    game.body.wave(game.body.from + 40, 1, 14);
  }

  // The toad has found somewhere soft at last.
  #guestArrives(s, ms) {
    const { game, kit } = this;
    const { toad, bottom, talk } = game;
    const spot = game.trail.at(s);
    toad.look('sit');
    toad.leap(spot, { shift: { x: -50, y: -60 }, ms: Math.max(ms, 420), height: 150, crouch: 0 }).then(() => {
      toad.vanish();
      bottom.carry([...this.round.luggage, 'toad', 'coverlet']);
      kit.sfx('pop', { pitch: 0.8 });
      talk.now(game.lines.guest);
    });
  }

  bigHop() {
    const { kit, game } = this;
    this.bigHops++;
    kit.sfx('giggle', { pitch: 0.75 });
    game.bottom.sprite.pop();
  }

  // --- 5. the two halves meet ---

  async #bump() {
    const { game, kit } = this;
    const { bottom, head, body } = game;
    this.phase = 'bump';
    body.swallow(game.trail.length);
    bottom.spot = { ...PLACES.mat };
    bottom.shift = { x: 0, y: bottom.inBed ? 34 : 54 };
    bottom.raise = 0;
    bottom.sprite.to({ scale: 0.82 }, 160);
    bottom.sprite.squash();
    bottom.startle();
    kit.sfx('thud');
    kit.sfx('splash', { pitch: 1.4, vol: 0.4 });
    kit.puff(head.at.x, head.at.y + 40, { n: 10, color: kit.mix(kit.color.lagoon.light, '#ffffff', 0.4) });
    head.jiggle(3);
    head.squash.kick(8);
    head.flash('boop', 420);
    head.pose('calm');
    head.peer = { x: 0, y: 140 };       // they look at each other
    this.#throwHat(head.hat, Math.min(220, 60 + this.boards / 40));
    await kit.wait(this.round.sleepyGuest ? 1000 : 620);
    head.peer = null;
  }

  #throwHat(hat, height) {
    const { kit, game } = this;
    const from = game.trail.nose;
    const spots = {
      chimney: [PLACES.door, { x: CHIMNEY.x - 2, y: CHIMNEY.y - 26 }],
      water: [{ x: 800, y: 560 }, { x: 0, y: 0 }],
      bottom: [PLACES.mat, { x: 34, y: 34 }],
      animal: [PLACES.door, { x: 6, y: -6 }],
    };
    const [spot, shift] = spots[this.round.hatSpot];
    hat.fly(from, spot, { height, shift }).then(() => {
      kit.sfx('pop');
      if (this.round.hatSpot === 'water') this.#spinLikeATop(hat);
      if (this.round.hatSpot === 'animal' && this.doorstep) hat.sprite.set({ scale: 0.86 });
    });
  }
  #spinLikeATop(hat) {
    const { kit, game } = this;
    game.rings.drop(hat.spot, { size: 90 });
    const stop = kit.frame((dt, t) => {
      if (hat.worn) { stop(); return; }
      hat.tilt = Math.sin(t / 90) * 14;
      hat.shift.x = Math.sin(t / 240) * 8;
    });
  }

  // --- 6. all go inside ---

  async goInside() {
    const { game, kit } = this;
    const { head, bottom, house, crowd } = game;
    const { hat } = head;
    const door = game.space.toStage(PLACES.door);
    head.free = true;
    head.sprite.to({ x: door.x, y: door.y + 20, scale: 0 }, 300, 'in');
    bottom.sprite.to({ scale: 0 }, 300, 'in');
    bottom.leap(PLACES.door, { shift: { x: 0, y: 20 }, ms: 300, height: 60, crouch: 0 });
    kit.sfx('whoosh', { pitch: 1.3, vol: 0.6 });
    const doorstep = this.doorstep;
    this.doorstep = null;
    if (doorstep) {
      // Under the hat, only the feet show: it turns round and walks indoors by itself.
      kit.after(120, () => { doorstep.tilt = 0; doorstep.sprite.to({ scale: 0 }, 420, 'in'); hat.sprite.to({ scale: 0 }, 420, 'in'); });
    } else hat.sprite.to({ scale: 0 }, 260, 'in');
    await kit.wait(330);
    crowd.waiting.forEach(p => p.sprite.to({ scale: 0 }, 220, 'in'));
    house.glow = 0;
    house.close();
    kit.after(120, () => kit.sfx('thud', { pitch: 1.4, vol: 0.5 }));
    await kit.wait(240);
    crowd.clear();
  }

  // --- where the hint hand points while all this goes on ---

  move() {
    const { game } = this;
    if (this.phase === 'boing') return { tap: { ...game.bottom.stage } };   // a touch makes a big hop
    if (this.phase !== 'arrive' && this.phase !== 'cross') return null;
    const ahead = Math.max(BOARDING, this.phase === 'cross' ? this.front : 0) + 150;
    const { trail, body, space } = game;
    return { tap: ahead < trail.length ? body.at(ahead) : space.toStage(trail.nose) };
  }

  // A touch on Wilf or on a walker. Returns false when there is nothing to toss or to hop.
  tickle() {
    if (this.phase === 'cross') { this.toss(); return true; }
    if (this.phase === 'boing') { this.bigHop(); return true; }
    return false;
  }

  // How the child's line gets praised.
  lineKind(shortest) {
    const { trail } = this.game;
    if (trail.crossings.length) return 'loop';
    return this.boards > 170 + shortest * 1.7 ? 'wiggly' : 'straight';
  }
}
