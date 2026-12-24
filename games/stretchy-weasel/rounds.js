// The four puddles. In each one the child pulls the nose to the door; what is in the way changes.
import { BEDSIDE } from './art-wilf.js';
import { dealKinds } from './crowd.js';
import { dist } from './geometry.js';
import { createField } from './field.js';
import { dealLayout, jumpers, PLACES, REACHED } from './levels.js';
import { LINES, PRAISE } from './lines.js';
import { STEP } from './trail.js';

const PUDDLES = ['open', 'around', 'islands', 'maze'];
const FREE_PLAY = { ms: 5000, distance: 900 };
const PICK_UP = 170;                    // how close the nose comes before an islander hops on
const LEFT_THE_MAT = 230;
const THUMB_COVERED = 90;
const TOAD_REEL = 140;

export class Rounds {
  constructor(game) {
    const { kit } = game;
    this.game = game;
    this.kit = kit;
    this.kinds = dealKinds(kit);
    this.jumpers = kit.shuffle(jumpers(kit));
    const thing = kit.pick(BEDSIDE.filter(b => b !== kit.load('last', {}).thing));
    this.luggage = [['cape'], ['cape', 'pillow'], ['bed', 'coverlet'], ['bed', thing]];
    this.hatSpots = kit.shuffle(['chimney', 'water', 'bottom', 'animal']);
    // The hat never lands on an animal in the last puddle: nobody goes indoors after that one.
    const late = this.hatSpots.indexOf('animal');
    if (late === 3) [this.hatSpots[0], this.hatSpots[3]] = [this.hatSpots[3], this.hatSpots[0]];
    this.lastPraise = '';
    kit.save('last', { animal: this.kinds.first, thing });
  }

  async play(n) {
    const { game, kit } = this;
    this.n = n;
    this.done = false;
    this.#layOut(n);
    if (n) await kit.wait(480);
    this.#begin(n);
    await new Promise(resolve => { this.finish = resolve; });
    this.done = true;
    game.pullable = false;
    game.reins.drop();
    await game.show.play({
      luggage: this.luggage[n],
      wakeLine: LINES.wake[n],
      hatSpot: this.hatSpots[n],
      sleepyGuest: n === 3,
    });
    const praise = this.#praise();
    kit.progress(n + 1, 5);
    game.talk.praise(praise);
    if (n < 3) await game.show.goInside();
  }

  // --- before the pull ---

  #layOut(n) {
    const { game } = this;
    this.layout = dealLayout(this.kit, PUDDLES[n]);
    this.fields = new Map();
    this.pulledFor = 0;
    this.pulledFar = 0;
    this.freePlay = n === 0;
    this.missingSeen = false;
    game.props.sink();
    game.props.rise(this.layout);
    if (this.layout.toad) game.toad.settleIn(this.layout.toad);
    else game.toad.vanish();
    game.crowd.calm = true;
    if (n === 1) game.crowd.shuffleIn([this.kinds.second, this.kinds.second]);
    if (n === 2) {
      const [walker, ...stranded] = this.kinds.mixed;
      game.crowd.shuffleIn([walker]);
      this.kit.shuffle(game.props.items).forEach((island, i) => game.crowd.strand(stranded[i], island));
    }
    if (n === 3) game.crowd.shuffleIn([this.kinds.last, this.kinds.last]);
  }

  #begin(n) {
    const { game } = this;
    game.pullFrom({ start: PLACES.start, mouth: PLACES.mouth, obstacles: game.props.obstacles, jumper: this.jumpers[n] });
    game.bed.stand();
    game.crowd.calm = false;
    game.crowd.sinceDip = 1800;
    game.house.glow = n ? 0.8 : 0;
    game.help.reset();
    const opening = [null, LINES.around, LINES.islands, LINES.reeds][n];
    if (opening) this.#announce(opening);
    else game.talk.taskLater(LINES.pull, { gap: 300 });
  }

  // The nose is live before the praise is over, so the new task waits for a pause: in the talking,
  // and in the pulling if the child is already on the way.
  #announce(line) {
    const { game, kit } = this;
    const n = this.n;
    let idle = 0, spoken = false;
    const earliest = game.now + Math.max(900, game.talk.quietIn + 200);
    const stop = kit.frame(dt => {
      if (this.done || this.n !== n || spoken) { stop(); return; }
      idle = game.reins.pulling ? 0 : idle + dt;
      const busy = this.pulledFar > 200 && idle < 2000;
      if (game.now < earliest || game.talk.quietIn > 0 || busy) return;
      spoken = true;
      game.talk.task(line);
    });
  }

  // --- during the pull, every frame ---

  update(dt) {
    const { game } = this;
    if (this.done || !game.pullable) return;
    const { nose } = game.trail;
    game.props.passLilies(nose);
    if (this.freePlay) {
      if (game.reins.pulling) this.pulledFor += dt;
      if (this.pulledFor > FREE_PLAY.ms || this.pulledFar > FREE_PLAY.distance) this.#friendsAppear();
    } else {
      game.help.update(dt);
      const far = dist(nose, PLACES.mat);
      game.house.glow = Math.max(0.8, Math.min(1.3, 1.3 - ((far - 140) / 560) * 0.5));
    }
    this.#pickUp(nose);
    if (this.layout.toad) this.#toadWatch(nose);
    this.#atTheDoor(nose);
  }

  moved(distance) { this.pulledFar += distance; }

  #friendsAppear(line = LINES.stuck(this.kinds.first)) {
    const { game } = this;
    this.freePlay = false;
    game.crowd.shuffleIn([this.kinds.first, this.kinds.first]);
    game.crowd.sinceDip = 2400;
    game.house.glow = 0.8;
    game.house.swing.kick(1.5);
    this.kit.sfx('sparkle', { vol: 0.6 });
    game.help.reset();
    if (line === LINES.bridge) game.talk.now(line);
    else game.talk.task(line);
  }

  #atTheDoor(nose) {
    const { game } = this;
    const far = dist(nose, PLACES.mat);
    if (far > LEFT_THE_MAT) this.missingSeen = false;
    if (far > REACHED) return;
    if (game.crowd.stranded.length) { this.#someoneIsMissing(); return; }
    if (this.freePlay) this.#friendsAppear(LINES.bridge);
    this.done = true;
    this.finish();
  }

  // --- islands ---

  #pickUp(nose) {
    const { game } = this;
    const p = game.crowd.stranded.find(a => dist(nose, a.island.a) < PICK_UP);
    if (!p) return;
    const { trail, body, talk } = game;
    const s = Math.max(trail.rooted * STEP + 20, trail.length - 84);
    p.state = 'standing';
    p.halt();
    p.settle();
    p.mood('glee');
    trail.pin = Math.min(trail.points.length - 1, Math.ceil(s / STEP));
    p.s = s;
    p.speak();
    talk.now(LINES.aboard(p.kind));
    this.#hopAboard(p, s, body);
    game.help.relax();
  }
  async #hopAboard(p, s, body) {
    const from = { ...p.stage };
    p.setArms(150);
    await this.kit.tween(300, k => {
      p.walkTo(s, body, 0);
      const to = p.stage;
      p.shift = { x: p.shift.x + (from.x - to.x) * (1 - k), y: p.shift.y + (from.y - to.y) * (1 - k) };
      p.raise = Math.sin(Math.PI * k) * 90;
      p.place();
    }, 'linear');
    if (p.state !== 'standing') return;
    p.sprite.squash();
    this.kit.sfx('drum', { pitch: 1.5, vol: 0.5 });
    this.game.head.jiggle();
    body.wave(s, -1, 18, () => this.game.bottom.jolt());
    this.kit.after(500, () => p.mood('calm'));
  }

  #someoneIsMissing() {
    const { game, kit } = this;
    if (this.missingSeen) return;
    this.missingSeen = true;
    const p = game.crowd.stranded[0];
    const speak = game.help.sceneBegins();
    game.house.open(0.35);
    kit.after(2200, () => { if (!this.done) game.house.close(); });
    kit.sfx('squeak', { pitch: 1.2 });
    game.head.slapForehead();
    game.head.flash('held', 1200);
    p.halt();
    p.flashMood('glee', 1800);
    const on = p.scene();
    p.speak();
    p.leap(p.spot, { ms: 320, height: 80 }).then(() => { if (on()) p.waveArms(4, on); });
    for (const delay of [0, 300, 600]) game.rings.drop(p.island.a, { size: 130, delay, strength: 1 });
    if (speak) game.talk.now(LINES.missing(p.kind));
  }

  // --- the dead end ---

  #toadWatch(nose) {
    const { game } = this;
    const { toad, head } = game;
    if (toad.state === 'asleep' && toad.sees(nose, this.layout.obstacles)) this.#deadEnd();
    toad.ride(head, game.reins.pulling ? game.reins.finger : null, toad.state === 'riding' ? this.route() : null);
    if (!toad.shouldLeave(nose)) return;
    toad.hopHome();
    game.trail.reelsAfter();
    head.peer = null;
    head.pose(game.reins.pulling ? 'held' : 'idle');
  }

  async #deadEnd() {
    const { game, kit } = this;
    const { toad, head, trail, body, bottom, talk } = game;
    const speak = game.help.sceneBegins();
    const line = LINES.deadEnd[(toad.visits || 0) % 2];
    trail.reelsAfter(TOAD_REEL);
    if (!await toad.rideOn(head)) return;
    head.peer = { x: 0, y: -120 };
    head.pose('squint');
    await toad.yawn();
    if (toad.state !== 'riding' || this.done) return;
    head.flash('yawn', 700);
    kit.sfx('hum', { pitch: 0.7, vol: 0.8 });
    body.wave(trail.length - 30, -1, 30, () => { bottom.jolt(); kit.sfx('sneeze', { pitch: 0.6, vol: 0.25 }); });
    toad.point(true);
    if (speak) talk.now(line);
  }

  // A finger may have covered the thumb, so he shows it once more when the finger lifts.
  released() {
    const { toad } = this.game;
    if (toad.state !== 'riding' || toad.repeated || toad.closest > THUMB_COVERED) return;
    toad.repeated = true;
    toad.yawn(450).then(() => { if (toad.state === 'riding') toad.sprite.pop(); });
  }

  // --- knowing the way ---

  #field(goal) {
    if (!this.fields.has(goal)) this.fields.set(goal, createField(goal, this.layout.obstacles));
    return this.fields.get(goal);
  }
  #stops() {
    const { nose } = this.game.trail;
    return [...this.game.crowd.stranded].map(p => p.island.a).sort((a, b) => dist(a, nose) - dist(b, nose));
  }
  #nextGoal() { return this.#stops()[0] || PLACES.mat; }
  left() { return this.#field(this.#nextGoal()).left(this.game.trail.nose); }

  // From the nose to the next goal; out of a dead end it first follows the body back.
  route() {
    const { trail } = this.game;
    const field = this.#field(this.#nextGoal());
    const here = field.left(trail.nose);
    let best = null, least = here - 90;
    for (let i = trail.pin; i < trail.points.length; i += 3) {
      const left = field.left(trail.points[i]);
      if (left < least) { least = left; best = i; }
    }
    if (best === null) return field.route(trail.nose);
    const back = trail.points.slice(best).filter((_, i) => i % 3 === 0).reverse();
    return [{ ...trail.nose }, ...back, ...field.route(trail.points[best]).slice(1)];
  }

  shortest() {
    const { mouth } = PLACES;
    return this.#field(PLACES.mat).left(mouth);
  }

  move() {
    const { game } = this;
    const { nose } = game.trail;
    if (!game.pullable || this.done) return null;
    if (this.n === 0) return { path: wiggle(nose, PLACES.mat) };
    let path = this.route();
    const stops = this.#stops();
    [...stops.slice(1), ...(stops.length ? [PLACES.mat] : [])].forEach(goal => {
      path = [...path, ...this.#field(goal).route(path[path.length - 1]).slice(1)];
    });
    return { path };
  }

  // --- praise names what was drawn ---

  #praise() {
    const kind = this.game.show.lineKind(this.shortest());
    const line = this.kit.pick(PRAISE[kind].filter(l => l !== this.lastPraise));
    this.lastPraise = line;
    return line;
  }
}

// The hand shows from the start that a road may wiggle.
function wiggle(from, to) {
  return Array.from({ length: 14 }, (_, i) => {
    const k = i / 13;
    const swing = Math.sin(k * Math.PI * 3) * 90 * Math.sin(k * Math.PI) * Math.min(1, dist(from, to) / 400);
    return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k + swing };
  });
}
