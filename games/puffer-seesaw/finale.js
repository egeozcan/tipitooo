// The finale: everybody on her head, one last sip, and a bubble with a whale in it.
import { Drinking, growth } from './drinking.js';
import { Friend } from './friend.js';
import { ALONE } from './layout.js';
import { LINES } from './lines.js';
import { Ride } from './ride.js';
import { Sky } from './sky.js';
import { lerp } from './spring.js';

const SITS_AT = 0.72; // how far up the one below everybody sits
const NOTES = ['C4', 'E4', 'G4', 'C5'];
const AFTER_THE_BUBBLE = 64; // now he is the smallest of all
const BLOWING = 2500;
const LIFTING = 700;
const ALL_BY_HIMSELF = 6000; // long enough for the hint hand to show it first

export class Finale {
  constructor(game, whale, cast) {
    this.game = game;
    this.whale = whale;
    this.cast = [...cast].reverse(); // big to small, bottom to top
    this.tower = [];
  }

  // The camera glides back: two giants on a little log.
  wideShot() {
    const { game } = this;
    game.kit.tween(900, k => { game.wide = k; }, 'inOut');
    game.look(() => game.L.wide, 900);
  }

  async everybodyOn() {
    const { game } = this;
    this.wideShot();
    const boarding = new Boarding(game, this);
    game.instructWhen(game.spoken, LINES.everybody, boarding.done);
    await game.play(boarding);
  }

  // storey 0 is the first friend on the whale's head. The tower never leans; its storeys only slide after each other.
  place(storey) {
    const { whale, tower, game } = this;
    return () => {
      const below = storey ? tower[storey - 1] : whale;
      const shift = (-game.L.sway * (storey + 1) / 4) * game.log.tiltAgo((storey + 1) * 60);
      return { x: whale.x + shift, y: below.y - SITS_AT * below.height * below.stretch };
    };
  }

  // The thump throws the next friend out of the right side of the picture, onto the top of the tower.
  async board() {
    const { game, tower } = this;
    const { kit } = game;
    const storey = tower.length;
    const friend = game.add(new Friend(game, this.cast[storey], game.layers.seat));
    friend.sit(() => ({ x: this.whale.x + this.whale.rx + 760, y: game.L.ground - 60 }), { glued: true });
    friend.calm = false;
    tower.push(friend);
    kit.sfx('boing', { pitch: friend.spec.ping });
    await friend.trick(1 - friend.rideTrick, { to: this.place(storey), height: 330, ms: 620 });
    friend.sit(this.place(storey), { glued: true });
    this.jolt();
    game.bomp(friend);
    kit.note(NOTES[storey], { type: 'brass', vol: 0.55, ms: 450 });
    friend.calm = false;
    friend.lookAt(() => game.poff.eyePoint);
    friend.gesture('open', 500);
    this.whale.react({ mouth: 'open', eyes: storey % 2 ? 'beam' : 'wide' }, 700);
    this.whale.eep(1.7 + storey * 0.1, 0.3);
  }

  // A thump goes up through the tower, one storey after the other.
  jolt(force = 3.4) {
    [this.whale, ...this.tower].forEach((f, i) => this.game.kit.after(i * 55, () => f.squash.push(i ? -force : -force * 0.3)));
  }

  // Whale and tower together.
  get height() {
    let h = 0;
    let below = this.whale;
    for (const f of this.tower) {
      h += SITS_AT * below.height;
      below = f;
    }
    return h + below.height;
  }

  async lastSip() {
    const { game } = this;
    const { kit, log, poff } = game;
    game.rival = this.tower.at(-1);
    game.instruct(LINES.tooHeavy);
    await game.play(new LastSip(game, this));
    // All eyes on both sides look at each other. 350 ms of silence.
    log.goal = 0;
    game.interlude();
    poff.setFace('shut', 'wide');
    await kit.wait(560);
    game.say(LINES.asEverybody);
    kit.sfx('yay');
    [this.whale, ...this.tower].forEach((f, i) => kit.after(i * 90, () => {
      f.gesture('open', 900);
      f.react({ mouth: 'open', eyes: 'beam' }, 1200);
      f.squash.push(2.6);
    }));
    poff.setFace('smile');
    poff.react({ mouth: 'smile', eyes: 'beam' }, 1000);
    const at = game.toStage(log.pearl);
    kit.sparkle(at.x, at.y - 40, { n: 16 });
    await kit.wait(450);
  }

  // He shrinks and shrinks, the bubble grows and grows, until it holds them all.
  async oneBigBubble() {
    const { game, whale, tower } = this;
    const { kit, poff, bubbles, sounds, log } = game;
    const from = poff.S;
    const bubble = (this.bubble = bubbles.blow());
    this.radius = this.height / 2;
    const tone = sounds.blowing(280);
    let inside = 0; // 0: they still sit where they sat, 1: they float in the bubble
    poff.setFace('blow', 'squeeze');
    poff.lookAt(null);
    for (const { friend, x, y } of this.slots()) {
      const seat = friend.ground;
      friend.waving = false;
      friend.sit(() => {
        const a = Math.sin(game.time / 1500 + x) * 6 * (Math.PI / 180);
        const bob = Math.sin(game.time / 700 + y) * 8;
        const slot = { x: bubble.x + x * Math.cos(a) - y * Math.sin(a), y: bubble.y + x * Math.sin(a) + y * Math.cos(a) + bob + friend.ry };
        const start = seat();
        return { x: lerp(start.x, slot.x, inside), y: lerp(start.y, slot.y, inside) };
      }, { glued: true });
    }
    kit.after(0.65 * BLOWING, () => game.say(LINES.whaleInside));
    await kit.tween(BLOWING, (e, k) => {
      const { bigBubble } = game.L;
      const { lips } = poff;
      poff.S = lerp(from, AFTER_THE_BUBBLE, e);
      const r = lerp(8, this.radius, e);
      bubble.resize(r);
      const free = Math.min(1, k / 0.55);
      bubble.x = lerp(lips.x + r * 0.9, bigBubble.x, free * free * (3 - 2 * free));
      bubble.y = lerp(lips.y - r * 0.2, bigBubble.y, free * free * (3 - 2 * free));
      tone.set(k, k * BLOWING);
      if (k > 0.62) inside = Math.min(1, (k - 0.62) / 0.38);
      if (k > 0.5) game.log.goal = lerp(0, 0.3, (k - 0.5) * 2);
    }, 'inOut');
    tone.stop();
    kit.sfx('bubble', { pitch: 0.3, vol: 1 });
    kit.sfx('drum', { pitch: 0.5, vol: 0.6 });
    bubble.squash.push(1);
    log.friend = null;
    log.heavy = false;
    log.swingTo(ALONE);
    poff.setFace('smile');
    poff.react({ mouth: 'O', eyes: 'wide' }, 900);
    poff.lookAt(() => whale.eyePoint);
    for (const f of [whale, ...tower]) {
      f.react({ mouth: 'open', eyes: 'beam' }, 1500);
      f.lookAt(null);
    }
    kit.sfx('giggle', { pitch: 0.8 });
    this.waitAboveTheLog();
  }

  // It lifts a little and stops, wherever that is on a screen that may turn meanwhile.
  waitAboveTheLog() {
    const { game, bubble } = this;
    const { kit } = game;
    let lift = 0;
    kit.tween(LIFTING, k => { lift = k; }, 'inOut');
    game.look(() => game.L.wait, LIFTING);
    this.stopWaiting = kit.frame(() => {
      bubble.x = game.L.bigBubble.x;
      bubble.y = lerp(game.L.bigBubble.y, game.L.lifted, lift);
    });
  }

  // Relative to the middle of the bubble, big to small; the whale fills the lower half.
  slots() {
    const spots = [[160, -280], [-165, -275], [-335, -90], [335, -105]];
    return [{ friend: this.whale, x: 0, y: 115 }, ...this.tower.map((friend, i) => ({ friend, x: spots[i][0], y: spots[i][1] }))];
  }

  // "Wait for Poff!" He ducks while he is pressed, and springs in a high arc onto the very top.
  async leapOnTop() {
    const { game, bubble } = this;
    const { kit, poff, log } = game;
    const duck = new Duck(game);
    game.instructWhen(Promise.all([kit.wait(LIFTING), game.spoken]), LINES.waitForPoff, duck.pressed);
    poff.longing = true;
    await game.play(duck);
    poff.longing = false;
    poff.setFace('smile', 'wide');
    kit.sfx('boing', { pitch: 1.5 });
    kit.sfx('slide', { pitch: 1.3 });
    log.push(4);
    game.look(() => this.topShot(), 900);
    poff.moveTo(game.layers.air);
    await poff.fly({ to: () => ({ x: bubble.x, y: bubble.top + 6 }), ms: 900, height: 330, tick: k => { poff.lean.value = 360 * k; } });
    poff.lean.set(0);
    this.stopWaiting();
    bubble.squash.push(-0.7);
    kit.sfx('squeak', { pitch: 1.5 });
    sitOnTop(poff, bubble);
  }

  // Close to Poff, wherever the bubble carries him.
  topShot() {
    const { top } = this.game.L;
    const { bubble } = this;
    return { x: top.x - top.z * bubble.x, y: top.y - top.z * (bubble.y - bubble.ry), z: top.z };
  }

  async up() {
    this.sky = new Sky(this.game, this);
    await this.sky.rise();
  }
  pop() { return this.sky.pop(); }
  fountain() { return this.sky.fountain(); }
}

function sitOnTop(poff, bubble) {
  poff.sit(() => ({ x: bubble.x, y: bubble.top + 6 }), { glued: true });
}

// The ride with a tower on one end: every push makes her end thump on the sand, and the thump throws the next friend on
// her head. One push, one thump, one friend, whatever the fingers do meanwhile.
class Boarding extends Ride {
  constructor(game, finale) {
    super(game, finale.whale, finale.cast.map(() => 1));
    this.finale = finale;
    this.thumped = true; // in this push
    this.inTheAir = false;
    game.log.swingTo(0);
  }

  get aboard() { return this.finale.tower.length; }
  get goal() { return -0.25 * this.aboard; }

  // Her side is the whale with everybody on her head.
  touchFriend() { this.push(1); }

  swing(way, phase) {
    if (phase === 'first') this.thumped = false;
    else if (this.way < 0) this.thump(); // her half is over: now at the latest
    super.swing(way, phase);
    // Every friend makes it harder for Poff to bring them up.
    if (way > 0) this.game.log.swingTo(1 - 0.35 * this.aboard);
    this.last = false;
  }

  sand(side) { if (side < 0 && this.way < 0) this.thump(); }

  thump() {
    if (this.thumped) return;
    this.thumped = true;
    this.game.kit.sfx('thud', { pitch: 0.5, vol: 0.8 });
    this.game.tremble = 1.5;
    this.finale.jolt();
    this.inTheAir = true;
    this.finale.board().finally(() => { this.inTheAir = false; });
  }

  // Asked in every frame once the swing is over. The push counts as soon as the friend has landed.
  counted() {
    this.thump();
    if (this.inTheAir) return;
    super.counted();
    this.game.log.goal = this.goal;
    this.friend.calm = false;
  }
}

// Now they are all too heavy: he drinks until he is as tall as the whole tower.
class LastSip extends Drinking {
  constructor(game, finale) {
    super(game);
    this.finale = finale;
    this.from = game.poff.S;
    game.poff.longing = true;
    game.poff.longFor = 1800;
    game.log.goal = -1;
  }

  // The size at which the top of his head is level with the one on top.
  get enough() { return Math.sqrt((this.finale.height / 2) * this.game.L.wideRoom); }

  lift() { if (this.over) this.finish(); }

  step(dt) {
    const { poff, log, hands, kit } = this.game;
    if (this.over) {
      this.waited += dt;
      if (!hands.pressing || this.waited > 600) this.finish();
      return;
    }
    if (this.asked(dt)) {
      const { enough } = this;
      if (this.swallow(dt, 1.15, enough)) {
        log.push(0.4);
        this.game.sounds.creak();
      }
      const k = (poff.S - this.from) / (enough - this.from);
      log.goal = -(1 - k);
      this.sing(dt, { pitch: 260 * 4 ** (0.4 + 0.6 * k), vol: 0.05 + 0.05 * k, clean: k >= 1 });
      if (k < 1) return;
      this.over = true;
      this.waited = 0;
      this.holdIt();
      kit.sfx('squeak', { pitch: 0.7 });
    } else if (this.drinking) this.holdIt();
  }

  touchFriend(friend) { if (!this.over) super.touchFriend(friend); }

  move() {
    if (this.over || this.drinking) return null;
    let ms = 0;
    for (let { S } = this.game.poff; S < this.enough; ms += 10) S += growth(S) * 1.15 * 0.01;
    return { hold: this.game.poffPoint, ms };
  }
}

// Press: he ducks. Let go: he springs.
class Duck {
  constructor(game) {
    this.game = game;
    this.waited = 0;
    this.ducked = 0;
    this.done = new Promise(resolve => { this.resolve = resolve; });
    this.pressed = new Promise(resolve => { this.press = resolve; });
  }
  touch() {
    if (this.ducked) return;
    this.press();
    const { poff, kit } = this.game;
    poff.longing = false;
    poff.setFace('shut', 'wide');
    poff.lookAt(() => ({ x: poff.x + 300, y: poff.y - 900 }));
    kit.sfx('squeak', { pitch: 0.8 });
    this.ducked = 1;
  }
  touchFriend() { this.touch(); }
  step(dt) {
    const { poff, hands } = this.game;
    this.waited += dt;
    if (this.waited > ALL_BY_HIMSELF) this.touch();
    if (!this.ducked) return;
    this.ducked += dt;
    poff.squash.goal = -0.34;
    const held = hands.pressing && this.ducked < 1500;
    if (this.ducked < 350 || held) return;
    poff.squash.goal = 0;
    this.resolve();
    this.step = () => {};
  }
  move() { return this.ducked ? null : { hold: this.game.poffPoint, ms: 500 }; }
}
