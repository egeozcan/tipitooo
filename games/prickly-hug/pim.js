// Pim the cactus: his hops, his trembling joy, everything on him that swings along, and what sticks to him.
import { HOOKS, pimFace, pimSvg, POT_BASE } from './art-pim.js';
import { STUCK } from './art-things.js';
import { clamp, distance, lerp, locate, Mood, Mover, soften, Spring } from './tools.js';

const SPOTS = {
  home: [{ x: 925, y: 470 }, { x: 400, y: 968 }],
  hug: [{ x: 480, y: 575 }, { x: 530, y: 515 }],
  coda: [{ x: 670, y: 580 }, { x: 530, y: 785 }],
};
const CREEP_STEP = 30;
const LEAN = 14;

const STUCK_SPOTS = [
  { x: -60, y: 85, on: '.stuck' },
  { x: 60, y: 90, on: '.stuck' },
  { x: 222, y: 0, on: '.stuck-armR' },
  { x: -222, y: 0, on: '.stuck-armL' },
  { x: -90, y: -228, on: '.stuck' },
];

export class Pim {
  constructor(kit, sounds) {
    Object.assign(this, { kit, sounds, stuck: [], gazeAt: null, gaze: { x: 0, y: 0 }, growth: 0.6, trembling: 0, lively: false, coated: false, speed: { x: 0, y: 0 } });
    this.sprite = kit.stage.add(pimSvg(kit)).breathe(0.012, 2300);
    const find = sel => this.sprite.find(sel);
    this.els = {
      lean: find('.lean'), figure: find('.figure'), face: find('.face'), cap: find('.cap'), bud: find('.bud'), budTurn: find('.bud-turn'),
      arms: { L: [find('.armL'), find('.stuck-armL')], R: [find('.armR'), find('.stuck-armR')] },
      flaps: [find('.flapL'), find('.flapR')],
    };
    this.anchors = this.sprite.findAll('.anchor');
    this.hooks = this.sprite.findAll('.hook');
    this.spikes = this.sprite.findAll('.spike').map(readSpike);
    this.mood = new Mood(kit, this.els.face, pimFace, 'glad');
    this.mover = new Mover(kit, this.sprite, at => this.spot(at), 'home');
    this.springs = {
      lean: new Spring(0, 130, 12),
      bounce: new Spring(0, 280, 9),
      arms: new Spring(0, 170, 8),
      cap: new Spring(0, 240, 9),
      bud: new Spring(0, 90, 5),
    };
    this.stick('sock', 0);
    this.stick('toast', 1);
    this.poke = kit.tap(this.sprite, pt => this.onPoke?.(pt) || this.tickle(pt), { hit: 130 });
    kit.frame((dt, t) => this.step(dt, t));
    this.fidget();
  }

  get center() { return { x: this.sprite.x, y: this.sprite.y }; }

  spot(at) {
    const { kit } = this;
    if (at.creep === undefined) return kit.pos(...SPOTS[at]);
    const home = kit.pos(...SPOTS.home);
    const way = at.creep * CREEP_STEP;
    return kit.pos({ x: home.x - way, y: home.y }, { x: home.x, y: home.y - way });
  }

  place() { this.mover.settle(); }
  at(x, y) { return locate(this.kit, this.els.figure, x, y); }
  hook(i) { return locate(this.kit, this.anchors[i]); }

  // ---- moving ----

  // He squashes first and then takes off.
  async hopTo(at, { ms = 260, height = 44, loud = 0.35 } = {}) {
    this.springs.bounce.kick(1.6 + height * 0.045);
    const landed = await this.mover.go(at, ms, { height, ease: 'linear', delay: 70 });
    if (landed) this.land(loud);
    return landed;
  }

  land(loud = 0.35) {
    this.springs.bounce.kick(2.4 + loud * 4.5);
    this.kit.sfx('drum', { pitch: 1.7, vol: loud });
  }

  leanIn(share) { this.springs.lean.target = share * this.kit.pos(-LEAN, -LEAN * 0.55); }
  tremble(strength) { this.trembling = strength; }

  // Now and then a happy little hop on the spot, so he never looks like a picture.
  async fidget() {
    const { kit } = this;
    for (;;) {
      await kit.wait(kit.rand(2600, 4800));
      if (!this.lively || this.mover.trip || this.sprite.dragging) continue;
      await this.hopTo(this.mover.at, { ms: 300, height: 34, loud: 0.12 });
    }
  }

  // ---- touch ----

  tickle(pt) {
    const { kit } = this;
    kit.sfx('giggle', { pitch: 1.3, vol: 0.7 });
    this.mood.flash('joy', 600);
    this.springs.bounce.kick(4);
    this.springs.arms.kick(130);
    if (pt) this.pluckAt({ x: (pt.x - this.sprite.x) / this.sprite.scale, y: (pt.y - this.sprite.y) / this.sprite.scale });
  }

  // What the finger landed on answers: a thing that is stuck to him, or a prickle.
  pluckAt(pt) {
    const thing = nearest(this.stuck, pt, 60);
    if (thing) {
      const [name, pitch] = STUCK[thing.name].sound;
      this.kit.sfx(name, { pitch });
      thing.sprite.wiggle();
      return;
    }
    const spike = nearest(this.spikes.filter(s => !s.el.closest('[display="none"]')), pt, 80);
    if (spike) this.twang(spike);
  }

  twang(spike, pitch = 'C5') {
    this.sounds.twang(pitch);
    this.bend(spike);
  }

  bend(spike) {
    this.kit.tween(420, k => {
      const swing = Math.sin(k * Math.PI * 7) * 26 * (1 - k);
      spike.el.setAttribute('transform', `translate(${spike.lx} ${spike.y}) rotate(${spike.angle + swing})`);
    }, 'linear');
  }

  // All prickles from left to right, like a thumb run along a comb.
  comb() {
    const { kit, sounds } = this;
    const scale = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    const inOrder = [...this.spikes].sort((a, b) => a.x - b.x);
    inOrder.forEach((spike, i) => kit.after((i * 560) / inOrder.length, () => this.bend(spike)));
    scale.forEach((pitch, i) => kit.after(i * 70, () => sounds.twang(pitch)));
  }

  // A bare hook sings and quivers when its piece slips off or is flung back on.
  quiver(i) {
    this.sounds.twang(HOOKS[i].note);
    const el = this.hooks[i];
    const root = i % 2 ? '-138 62' : '-138 -4';
    this.kit.tween(400, k => {
      el.setAttribute('transform', `rotate(${(Math.sin(k * Math.PI * 6) * 12 * (1 - k)).toFixed(2)} ${root})`);
    }, 'linear');
  }

  // ---- things that stick to him ----

  stick(name, place = this.stuck.length) {
    const spot = STUCK_SPOTS[place];
    const sprite = this.kit.stage.add(STUCK[name].draw(this.kit), { parent: this.sprite.find(spot.on), x: spot.x, y: spot.y });
    this.stuck.push({ name, sprite, x: spot.x, y: spot.y });
    sprite.pop();
  }

  // Where the next thing will stick, in stage units.
  nextStickySpot() {
    const spot = STUCK_SPOTS[this.stuck.length];
    return this.at(spot.x, spot.y);
  }

  grow(size) { this.growth = size; }

  // ---- every frame ----

  step(dt, t) {
    this.feelSpeed(dt);
    const { springs, speed } = this;
    springs.arms.target = this.coated ? 0 : clamp(speed.y * 11, -10, 20) + Math.sin(t / 520) * 1.6;
    springs.cap.target = clamp(speed.y * 14, 0, 22);
    springs.bud.target = clamp(-speed.x * 26, -34, 34) + Math.sin(t / 700) * 5;
    for (const spring of Object.values(springs)) spring.step(dt);
    this.pose(t);
    this.look(dt);
  }

  feelSpeed(dt) {
    const { x, y } = this.sprite;
    const last = this.last || { x, y };
    const ease = 1 - Math.exp(-dt / 50);
    const ms = Math.max(1, dt); // two frames can share one timestamp
    this.speed.x = lerp(this.speed.x, (x - last.x) / ms, ease);
    this.speed.y = lerp(this.speed.y, (y - last.y) / ms, ease);
    this.last = { x, y };
  }

  pose(t) {
    const { els, springs } = this;
    const shiver = this.trembling * Math.sin(t * 0.088) * 3;
    const stretch = 1 + this.trembling * 0.025;
    els.lean.setAttribute('transform', `translate(${shiver.toFixed(2)} 0) rotate(${springs.lean.value.toFixed(2)} 0 ${POT_BASE})`);
    const give = soften(springs.bounce.value, 0.24);
    els.figure.setAttribute('transform', `translate(0 ${POT_BASE}) scale(${(1 + give * 0.8).toFixed(3)} ${((1 - give) * stretch).toFixed(3)}) translate(0 ${-POT_BASE})`);
    const raise = clamp(springs.arms.value, -14, 26).toFixed(2);
    for (const el of els.arms.L) el.setAttribute('transform', `rotate(${raise} -85 30)`);
    for (const el of els.arms.R) el.setAttribute('transform', `rotate(${-raise} 85 30)`);
    const lift = -clamp(springs.cap.value, -4, 30);
    els.cap.setAttribute('transform', `translate(0 ${lift.toFixed(1)}) rotate(${(-9 + lift * 0.3).toFixed(2)} 0 -180)`);
    if (!this.coated) for (const el of els.flaps) el.setAttribute('transform', `translate(0 ${(lift * 0.8).toFixed(1)})`);
    els.bud.setAttribute('transform', `translate(62 ${(-232 + lift).toFixed(1)}) scale(${(this.growth * 1.15).toFixed(3)})`);
    els.budTurn.setAttribute('transform', `rotate(${(35 + springs.bud.value).toFixed(1)})`);
  }

  look(dt) {
    const want = this.gazeAt ? this.gazeAt() : null;
    const from = { x: this.sprite.x, y: this.sprite.y - 110 };
    const far = want ? Math.max(120, distance(want, from)) : 1;
    const ease = 1 - Math.exp(-dt / 80);
    this.gaze.x = lerp(this.gaze.x, want ? (want.x - from.x) / far : 0, ease);
    this.gaze.y = lerp(this.gaze.y, want ? (want.y - from.y) / far : 0, ease);
    this.els.face.setAttribute('transform', `translate(${(this.gaze.x * 13).toFixed(1)} ${(this.gaze.y * 9).toFixed(1)})`);
  }
}

function nearest(list, pt, reach) {
  let best = null;
  for (const item of list) {
    const d = distance(item, pt);
    if (d <= reach) { best = item; reach = d; }
  }
  return best;
}

// The arm on the right is a mirror image, so its prickles report mirrored places.
function readSpike(el) {
  const [lx, y, angle] = el.getAttribute('transform').match(/-?\d+(\.\d+)?/g).map(Number);
  return { el, lx, y, angle, x: el.closest('.sp-armR') ? -lx : lx };
}
