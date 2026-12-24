// One request: a friend comes, shows and calls what it lost, and the child finds it in Olga by ear.
import { BEAK, clamp, measure, trackPoint, up, PLACES } from './neck.js';
import { LENGTH } from './things.js';
import { LINES } from './lines.js';
import { spots } from './layout.js';

const FEATHERS = { bikebell: 1, tinybell: 1, ball: 2, clock: 2, kettle: 2, cowbell: 4 };

export class Requests {
  constructor(yard) {
    this.yard = yard;
    this.kit = yard.kit;
    this.now = null;       // the request that is on
    this.firstRound = true; // until the first lump is out, a poke also shows which way to push
    this.paused = false;   // a hiccup is on its way
    this.fitting = null;   // puts a thing that is being tried on where it belongs
    this.scene = {
      open: () => !!this.now?.on && !this.now.done && !this.paused,
      poked: l => this.poked(l), pushed: () => this.pushed(), slipped: l => this.slipped(l), left: l => this.left(l), step: () => this.step(), next: () => this.next(),
      arrange: () => this.fitting?.(),
    };
  }
  get belly() { return this.yard.belly; }

  // Resolves when the right thing has landed with its friend.
  serve(friend, { line, arrive = () => this.yard.walkIn(friend), bubbleAt = 300, callAfter = 600, ready = null }) {
    const { kit, yard } = this;
    const req = {
      friend, thing: friend.thing, line, on: false, done: false, introduced: false,
      pokes: 0, slips: 0, misfits: 0, heard: new Set(), // slips: pushes that went anywhere but up the neck
      calledAt: 0, wobbledAt: 0, pokesAtCall: 0,
      handAt: 0, tellWay: false, helpedAt: 0,           // when the hint hand is due, whether Tipi speaks along, when help was last needed
    };
    this.now = req;
    yard.scene = this.scene;
    friend.has = false;
    arrive();
    yard.bubble.place(spots(kit).ask, friend.height + 20);
    kit.after(bubbleAt, () => {
      if (this.now !== req) return;
      req.on = true;
      req.wobbledAt = req.helpedAt = yard.t;
      kit.instruction(line, { silent: true }); // the voice button knows the task as soon as the picture shows it
      yard.bubble.show(friend.thing);
    });
    kit.after(callAfter, () => this.introduce(req, ready));
    return new Promise(resolve => { req.resolve = resolve; });
  }

  // First the friend's own call, then Tipi's one line. Neither talks over a poke, a wrong try or Tipi herself.
  async introduce(req, ready) {
    const { kit, yard } = this;
    await ready;
    let misfits;
    do { // once more if a wrong try came in between
      if (!await this.turnToSpeak(req)) return;
      misfits = req.misfits;
      this.call(req);
      await kit.wait(LENGTH[req.thing] + 120);
      if (!await this.turnToSpeak(req)) return;
    } while (misfits !== req.misfits);
    req.introduced = true;
    // A child who is busy listening already doesn't need to be told, unless something didn't fit.
    if (req.pokes < 2 || req.misfits) yard.sounds.say(req.line);
  }
  // Waits as long as somebody talks or something is on its way through the neck. False if this request is over by then.
  async turnToSpeak(req) {
    const { sounds } = this.yard;
    await sounds.quiet();
    while (this.now === req && !req.done && this.belly.busy) {
      await this.kit.wait(50);
      await sounds.quiet();
    }
    return this.waitingFor(req);
  }
  waitingFor(req) { return this.now === req && !req.done && !this.belly.busy; }

  call(req) {
    const { yard } = this;
    req.calledAt = yard.t;
    req.pokesAtCall = req.pokes;
    yard.sounds.calling(() => yard.sounds.mimic(req.thing), LENGTH[req.thing]);
    req.friend.call();
    yard.bubble.play();
    req.wobbledAt = yard.t;
  }

  // --- while a request is on ---
  step() {
    const { yard, now: req } = this;
    if (!req?.on || req.done || this.belly.busy || this.paused) return this.giveAway(null);
    const { t } = yard;
    if (t - req.wobbledAt > 2500) { req.wobbledAt = t; yard.bubble.play(); }
    const idle = t - Math.max(req.calledAt, yard.lastTouch, yard.sounds.callingUntil);
    const pokedEnough = req.pokes - req.pokesAtCall >= 3 && t - yard.sounds.lastPoke > 900;
    if (req.introduced && !yard.sounds.talk && (idle > 5000 || pokedEnough) && !this.belly.touch) this.call(req);
    if (req.misfits >= 2 && !yard.sounds.talk && t - Math.max(req.sangAt || 0, yard.sounds.lastPoke, req.calledAt) > 3000) {
      // The right lump speaks up by itself, in turn with the friend.
      req.sangAt = t;
      const lump = this.belly.find(req.thing);
      if (lump?.phase === 'in') { lump.soundAt = t; yard.sounds.aside(() => yard.sounds.thing(req.thing, { clear: 0.2 })); }
    }
    // In the first round nobody is left alone for long who is busy with everything but the lump.
    if (this.firstRound && t - req.helpedAt > 12000 && t - yard.lastTouch < 4000) req.handAt ||= t;
    if (req.handAt && t >= req.handAt && t - yard.lastTouch > 500 && !this.belly.touch) this.showHand(req);
    this.giveAway(req);
  }

  // Help that is due waits for a pause, however long that takes: a touch would only hide the hand.
  showHand(req) {
    if (!this.next()) return;
    req.handAt = 0;
    req.helpedAt = this.yard.t;
    this.kit.showHint();
    if (!req.tellWay) return;
    req.tellWay = false;
    this.yard.sounds.say(LINES.upNeck);
  }

  // Olga is a terrible liar: near the right lump she freezes and sweats, near a wrong one she smiles.
  giveAway(req) {
    const { acting } = this.yard;
    const lump = this.belly.touch?.lump;
    const helps = req && lump && (req.misfits >= 1 || req.pokes >= 7);
    const caught = helps && lump.thing === req.thing;
    acting.wish.sweat = caught ? 1 : 0;
    if (caught) acting.show({ x: 0.95, y: -0.1, lid: 0, size: 1.25 }, 500);
    else if (helps) acting.show({ mood: 'happy' }, 400);
  }

  poked(lump) {
    if (this.firstRound) this.showTheWay(lump);
    const req = this.now;
    if (!req?.on || req.done) return;
    req.pokes++;
    req.heard.add(lump);
    if (req.pokes % (this.firstRound ? 3 : 10) === 0) req.handAt = this.yard.t;
  }
  // A lump that made it into the neck: no need to show how that goes.
  pushed() { if (this.now) Object.assign(this.now, { handAt: 0, tellWay: false, helpedAt: this.yard.t }); }
  // Pushed anywhere else, straight to its owner for instance. It rolls home and springs towards the neck,
  // and every second time the hand and Tipi show the way.
  slipped(lump) {
    const { kit, yard, now: req } = this;
    if (!req?.on || req.done) return;
    kit.after(320, () => this.showTheWay(lump));
    if (++req.slips % 2) return;
    req.handAt = yard.t;
    req.tellWay = true;
  }

  // The lump springs a little towards the neck: that way! In round 1 on every poke.
  showTheWay(lump) {
    const { kit, yard } = this;
    yard.acting.pulse('beak', 0.4, 220);
    if (lump.phase !== 'in' || lump.u > 0.05) return;
    kit.after(60, () => {
      const top = 0.17;
      kit.tween(300, k => { if (lump.phase === 'in' && !this.belly.touch?.slide) lump.lure = top * Math.sin(Math.PI * k); }, 'linear').then(() => { lump.lure = 0; });
    });
  }

  // --- out it comes ---
  async left(lump) {
    const { kit, yard } = this, req = this.now;
    const { acting, sounds, air, belly } = yard;
    const right = lump.thing === req.thing;
    if (right) req.done = true;
    this.pushed();
    const beak = this.beak();
    acting.pulse('beak', 1, 380);
    acting.nod.kick(0.03);
    acting.jiggle(lump.thing === 'cowbell' ? 5 : 2.5);
    acting.show({ mood: 'shut' }, 420);
    sounds.touch(() => sounds.burp(lump.thing));
    if (lump.thing === 'ball') kit.after(330, () => kit.sfx('squeak', { pitch: 0.8 }));
    kit.puff(beak.x + 20, beak.y, { n: 4 });
    air.feathers(acting.world({ x: 60, y: -90 }), FEATHERS[lump.thing]);
    const flying = air.thing(lump.thing, beak, 0.5);
    const { friend } = req;
    const target = () => {
      const spot = right ? friend.slot : friend.hat;
      return { ...friend.spotOf(spot), scale: spot[2] * friend.sprite.scale };
    };
    kit.after(right ? 420 : 500, () => this.soundAfterBurp(lump.thing, right));
    await air.throwTo(flying, target, 650);
    if (right) this.home(req, lump, flying); else this.tryOn(req, lump, flying);
  }
  // A lump poked during the burp gets its turn first.
  soundAfterBurp(thing, right) {
    const { yard, belly } = this;
    const waiting = belly.afterBurp;
    belly.afterBurp = null;
    if (waiting) belly.sound(waiting); else if (right) yard.sounds.thing(thing);
  }
  beak() {
    const head = this.yard.olga.look.pose[3];
    return this.yard.acting.world({ x: head.x + BEAK.x - 10, y: head.y + BEAK.y });
  }

  home(req, lump, flying) {
    const { kit, yard } = this;
    flying.remove();
    yard.belly.drop(lump);
    this.firstRound = false;
    kit.sparkle(flying.x, flying.y, { n: 10 });
    kit.sfx('ding', { vol: 0.35, pitch: 1.2 });
    yard.bubble.hide();
    yard.acting.excuseMe();
    yard.belly.free();
    this.now = null;
    kit.instruction(LINES.excuse, { silent: true }); // the voice button must not ask for what is home already
    req.resolve(req);
  }

  // Not a buzzer in sight: the friend politely tries it on, and everybody learns what that noise was.
  async tryOn(req, lump, flying) {
    const { kit, yard } = this, { friend } = req, { sounds, air, acting, belly } = yard;
    friend.sprite.squash();
    if (yard.t - sounds.lastPoke > 300) sounds.thing(lump.thing);
    const wear = ([x, y, scale]) => {
      this.fitting = () => flying.set({ ...friend.spotOf([x, y]), rot: 0, scale }); // again when the screen turns
      this.fitting();
    };
    // The big bell drops right over the chick: a bell with two feet.
    wear(friend.who === 'chick' && lump.thing === 'cowbell' ? [0, -58, 0.9] : friend.hat);
    air.dance(flying, lump.thing);
    await friend.dance(lump.thing);
    await kit.wait(Math.max(0, 1000 - LENGTH[lump.thing]));
    wear(friend.hat);
    sounds.say(req.misfits ? LINES.listenTo : LINES.belongs(lump.thing));
    friend.mood('happy');
    friend.sprite.shake();
    await kit.wait(500);
    friend.mood('plain');
    this.fitting = null;
    await this.takeBack(lump, flying);
    kit.sfx('boing', { vol: 0.5, pitch: 0.85 });
    belly.free();
    lump.ghost = 0.5;
    req.misfits++;
    if (req.misfits >= 2) {
      const answer = belly.find(req.thing);
      if (answer) answer.ghost = 0.7;
      req.handAt = yard.t + 700;
    }
    await kit.wait(req.misfits >= 2 ? 3600 : 300);
    if (req.introduced && await this.turnToSpeak(req) && !belly.touch) this.call(req);
  }

  // Olga can't resist, and it slides back to its place.
  async takeBack(lump, flying) {
    const { yard } = this, { acting, air, belly } = yard;
    const at = { x: flying.x, y: flying.y }, scale = flying.scale;
    acting.pulse('beak', 1, 330);
    acting.lookAt(acting.local(at), 300);
    acting.stretchTo(at, 170);
    flying.remove();
    await air.slurp(lump.thing, at, scale, () => this.beak(), 230);
    await acting.snapUp(150);
    acting.whistle();
    await belly.swallow(lump, 460);
  }

  // A hiccup throws all lumps about, so remembering doesn't help: listen again. It comes before the
  // listening, never after: while a finger is on Olga it waits, and if that takes too long it is dropped.
  async hiccup(first) {
    const { kit, yard } = this, { acting, belly, sounds } = yard;
    this.paused = true;
    await kit.wait(400);
    const busy = () => belly.touch || belly.lumps.some(l => l.phase !== 'in' || l.u > 0.05);
    for (let waited = 0; busy(); waited += 50) {
      if (waited >= 1200) { this.paused = false; return; }
      await kit.wait(50);
    }
    acting.show({ x: 0, y: -0.2, lid: 0, size: 1.5 }, 700);
    acting.build = { w: 0.95, h: 1.1 };
    sounds.gasp(420);
    await kit.wait(450);
    acting.build = { w: 1, h: 1 };
    kit.sfx('squeak', { pitch: 0.6 });
    kit.sfx('pop');
    acting.hop(1.5);
    acting.pulse('beak', 0.9, 160);
    yard.cart.hop(yard.cart.x, yard.cart.y, 320, 40);
    yard.bubble.sprite.squash();
    if (first) sounds.say(LINES.hiccups);
    await belly.jumble();
    this.paused = false;
  }

  // --- the best next move ---
  next() {
    const { belly, now: req } = this;
    if (!req?.on || req.done || belly.busy || this.paused) return null;
    const lying = belly.lumps.filter(l => belly.resting(l));
    if (!lying.length && !belly.lumps.some(l => l.phase === 'in')) return null;
    const unheard = lying.filter(l => !req.heard.has(l));
    if (belly.inside.length >= 2 && unheard.length && req.pokes < 10 && req.misfits < 2 && req.slips < 2) return { tap: belly.worldSpot(unheard[0]) };
    const answer = belly.find(req.thing);
    if (answer?.phase !== 'in') return null;
    return { path: this.pathUp(answer, answer.u > 0.05 ? 0.95 : 0.8) };
  }
  pathUp(lump, to) {
    const pose = up(this.kit.stage.portrait), neck = measure(pose);
    const points = [];
    for (let u = lump.u; u < to + 0.04; u += 0.05) points.push(this.yard.acting.world(trackPoint(neck, pose[0], PLACES[lump.place], clamp(u, 0, to))));
    return points;
  }
}
