// The slide: from the top of the big tree down into the puddle, on the line the child draws.
import * as draw from './art-finale.js';
import { Cannonball } from './cannonball.js';
import { clamp, dist, unit } from './geometry.js';
import { FINALE } from './levels.js';
import { LINES } from './lines.js';
import { Meadow } from './meadow.js';
import { Passenger } from './passenger.js';
import { Actor } from './rig.js';
import { Slide } from './slide.js';

const PERCH = 0.7;                       // size of the animals among the leaves
const FACES = [[-156, -58], [-112, -112], [-48, -146], [22, -152], [88, -130], [138, -78], [148, -6], [136, 60], [84, 110]];
const BED_SIZE = 0.84;
const TWANG_AT = 90, TWANG_ON_RELEASE = 15;

export class Finale {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.phase = 'curtain';              // curtain | pull | slide | tug | cannon | meadow
    this.rests = new Map();              // who sits where on the screen, so a turn keeps them there
    this.sinceUrge = 0;
  }

  // --- places on the screen ---

  get pond() { return this.kit.pos({ x: 330, y: 650 }, { x: 330, y: 1040 }); }
  get top() { return this.game.space.toStage(FINALE.start); }

  // Keeps an actor at a spot of the screen, given by a function that knows both orientations.
  rest(actor, where) {
    this.rests.set(actor, where);
    actor.spot = this.game.space.toPuddle(where());
  }
  leave(actor) { this.rests.delete(actor); }

  scenery() {
    const { stage } = this.kit;
    stage.background(draw.valley(this.kit, { top: this.top, pond: this.pond }, stage.view));
    this.water?.set(this.pond);
    this.moss?.set(this.pond);
    this.crown?.set(this.top);
    for (const [actor, where] of this.rests) actor.spot = this.game.space.toPuddle(where());
    this.meadow?.layout();
  }

  // --- the story ---

  async play() {
    const { game, kit } = this;
    await this.#behindTheCurtain();
    this.phase = 'pull';
    game.talk.taskLater(LINES.slide, { gap: 100 });
    await new Promise(resolve => { this.arrived = resolve; });
    game.pullable = false;
    game.reins.drop();
    await this.#dipNose();
    this.phase = 'slide';
    await this.slide.run();
    await this.#lastTug();
    await this.cannonball.fire();
    this.phase = 'meadow';
    kit.progress(5, 5);
    await this.meadow.play();
  }

  // --- 1. up into the tree, behind a curtain of leaves ---

  async #behindTheCurtain() {
    const { kit, game } = this;
    const { curtain } = game;
    const { view } = kit.stage;
    const far = 1420 + view.h / 2;
    const middle = { x: view.x + view.w / 2, y: view.y + view.h / 2 };
    curtain.art(draw.leafCurtain(kit));
    game.props.sink();
    kit.sfx('rustle');
    kit.sfx('whoosh', { pitch: 0.7 });
    let changed = false;
    await kit.tween(1300, k => {
      curtain.set({ x: middle.x, y: middle.y - far + 2 * far * k });
      if (k < 0.5 || changed) return;
      changed = true;
      kit.sfx('rustle', { pitch: 0.8 });
      this.#climbTheTree();
    }, k => k + Math.sin(2 * Math.PI * k) * 0.08);
    curtain.art('');
  }

  #climbTheTree() {
    const { game, kit } = this;
    const { stage } = kit;
    game.leaveThePuddle();
    game.space.finale = true;
    game.finale = this;
    this.rainbow = stage.add(draw.rainbow(kit), { opacity: 0, layer: 'back' });
    this.moss = stage.add(draw.dryMoss(kit), { ...this.pond, opacity: 0, layer: 'back' });
    this.water = stage.add(draw.pond(kit), { ...this.pond, layer: 'back' });
    game.rings.surface();
    this.crown = stage.add(draw.crown(kit), { ...this.top, layer: 'back' });
    game.pullFrom({ start: FINALE.start, mouth: FINALE.mouth, obstacles: [], jumper: game.rounds.jumpers[0], size: BED_SIZE });
    game.bed.front();
    game.bed.stand(FINALE.bed, BED_SIZE);
    game.bottom.leaveBehind('toad', 'pillow', 'thing', 'cape');
    this.#perch();
    this.slide = new Slide(this);
    this.cannonball = new Cannonball(this);
    this.meadow = new Meadow(game, this);
    this.scenery();
    kit.every(1500, () => {
      if (this.phase === 'pull' && !game.reins.pulling) game.rings.drop(game.space.toPuddle(this.pond), { size: 170, ms: 1100, strength: 1 });
    });
  }

  // All nine look out of the leaves. The umbrella rabbit from the islands is going to be the last.
  #perch() {
    const { game, kit } = this;
    const travellers = [...game.crowd.travellers];
    const shy = travellers.findIndex((t, i) => t.kind === 'rabbit' && i >= 4 && i <= 6);
    travellers.push(...travellers.splice(shy < 0 ? 0 : shy, 1));
    this.friends = travellers.map(({ kind, scarfed, hasFlower }, i) => {
      const [x, y] = FACES[i];
      const p = new Passenger(game, kind, { spot: FINALE.start, scarfed, scale: PERCH });
      hasFlower ? p.pickFlower() : p.sprite.find('.flower').remove();
      p.shift = { x: 0, y: 0 };
      p.state = 'perched';
      p.groundShadow(false);
      this.rest(p, () => ({ x: this.top.x + x, y: this.top.y + y }));
      return p;
    });
    this.nests = this.friends.map((p, i) => {
      const [x, y] = FACES[i];
      const nest = new Actor(game, draw.nest(kit), { spot: FINALE.start });
      this.rest(nest, () => ({ x: this.top.x + x, y: this.top.y + y + 42 }));
      nest.sprite.sway(3, 2400 + i * 130);
      return nest;
    });
    // From the top down, so that a nest hides the feet above it and never the face below.
    const downwards = FACES.map((_, i) => i).sort((a, b) => FACES[a][1] - FACES[b][1]);
    for (const i of downwards) { this.friends[i].sprite.front(); this.nests[i].sprite.front(); }
  }

  // Where the head is while no trail leads it.
  headAt() { return this.meadow?.headSpot?.() || null; }

  // --- 2. the pull ---

  update(dt) {
    const { game } = this;
    const { nose } = game.trail;
    if (this.phase === 'pull') {
      this.sinceUrge += dt;
      if (this.sinceUrge > 2200) { this.sinceUrge = 0; this.#urge(this.kit.pick(this.friends)); }
      if (dist(nose, FINALE.target) < FINALE.target.r) { this.phase = 'dip'; this.arrived(); }
    }
    if (this.phase === 'tug') {
      const pulled = dist(nose, FINALE.rest);
      game.bed.actor.tilt = game.bottom.tilt = -16 * clamp(pulled / TWANG_AT, 0, 1);
      if (pulled > TWANG_AT) this.#letGo();
    }
  }
  released() {
    if (this.phase === 'tug' && dist(this.game.trail.nose, FINALE.rest) >= TWANG_ON_RELEASE) this.#letGo();
  }

  #urge(p) {
    p.speak(0.3);
    p.flashMood('glee', 700);
    p.sprite.hop(p.stage.x, p.stage.y, 260, 24);
    p.waveArms(1);
  }

  async #dipNose() {
    const { game, kit } = this;
    const { trail } = game;
    trail.forget();
    const from = { ...trail.nose };
    game.head.pose('proud');
    await kit.tween(260, k => trail.moveNose({ x: from.x + (FINALE.rest.x - from.x) * k, y: from.y + (FINALE.rest.y - from.y) * k }));
    kit.sfx('splash', { pitch: 1.4, vol: 0.6 });
    game.rings.drop(FINALE.rest, { size: 150 });
    game.head.jiggle(1.5);
  }

  // --- 3. after the slide: one more pull ---

  async #lastTug() {
    const { game, kit } = this;
    const { head, bottom, talk } = game;
    this.phase = 'tug';
    game.pullable = true;
    head.pose('idle');
    head.peer = null;
    this.friends.forEach(p => p.mood('calm'));
    bottom.snore();
    talk.task(LINES.lastPull);
    const pulse = kit.every(1200, () => {
      if (this.phase !== 'tug') { pulse(); return; }
      const p = game.space.toStage(game.trail.nose);
      if (!game.reins.pulling) kit.ring(p.x, p.y);
    });
    await new Promise(resolve => { this.twanged = resolve; });
    game.pullable = false;
    game.reins.drop();
    game.trail.forget();
  }
  #letGo() {
    this.phase = 'cannon';
    this.twanged();
  }

  // --- touches ---

  touched(at, pt) {
    const { game, kit } = this;
    if (this.phase === 'meadow') { this.meadow.plant(at); return true; }
    const onRoad = game.trail.nearest(pt).d < 70 || dist(game.space.toStage(game.trail.nose), at) < 130;
    const friend = this.friends?.find(p => dist(p.stage, at) < (p.state === 'perched' ? 55 : 75));
    if (this.phase === 'slide' && (onRoad || friend?.state === 'sliding')) this.slide.toss();
    else if (this.phase === 'cannon' && (onRoad || dist(game.bottom.stage, at) < 160)) this.cannonball.saveSpin();
    else if (game.pullable && dist(pt, game.trail.nose) < 140) { game.head.boop(); kit.sfx('squeak', { pitch: 0.7 }); }
    else if (friend) this.#greet(friend);
    else if (game.bottom.asleep && dist(game.bottom.stage, at) < 130) game.bottom.grumble();
    else if (onRoad) game.tickleBody(game.trail.nearest(pt).s);
    else if (this.#inPond(at)) this.#plip(pt, at);
    else { kit.sfx('rustle'); game.debris.leaves(at); }
    return true;
  }
  #greet(p) {
    p.speak();
    p.flashMood('glee', 700);
    p.sprite.pop();
    p.waveArms(1);
  }
  #inPond(at) { return ((at.x - this.pond.x) / 380) ** 2 + ((at.y - this.pond.y) / 135) ** 2 < 1; }
  #plip(pt, at) {
    const { game, kit } = this;
    game.rings.drop(pt, { size: 120 });
    kit.sfx('bubble', { pitch: 1.5 - (at.y / kit.stage.h) * 0.8 });
    if (game.pullable) game.head.strain(at);
  }

  // --- what should the child do next? ---

  move() {
    const { game } = this;
    if (this.phase === 'meadow') return this.meadow.move();
    const { nose } = game.trail;
    if (this.phase === 'pull' && game.pullable) return { path: withLoop(nose, FINALE.target) };
    if (this.phase === 'tug' && game.pullable) return { path: [{ ...nose }, { x: nose.x - 130, y: nose.y + 60 }] };
    if (this.phase === 'slide') {
      const ahead = this.slide.lead + 150;
      return { tap: ahead < game.trail.length ? game.body.at(ahead) : game.space.toStage(nose) };
    }
    if (this.phase === 'cannon' && this.cannonball.rolling) return { tap: { ...game.bottom.stage } };   // saves up a spin
    return null;
  }
}

// The hand shows that a slide may have a loop in it.
function withLoop(from, to) {
  const along = k => ({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
  if (dist(from, to) < 420) return [{ ...from }, along(0.5), { x: to.x, y: to.y }];
  const dir = unit(from, to), side = { x: dir.y, y: -dir.x };
  const middle = along(0.5);
  const heart = { x: middle.x + side.x * 90, y: middle.y + side.y * 90 };
  const loop = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: heart.x - side.x * 90 * Math.cos(a) + dir.x * 90 * Math.sin(a), y: heart.y - side.y * 90 * Math.cos(a) + dir.y * 90 * Math.sin(a) };
  });
  return [{ ...from }, along(0.25), ...loop, along(0.75), { x: to.x, y: to.y }];
}
