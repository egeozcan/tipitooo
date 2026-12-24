// The toy: lumps in Olga that squeak when poked and slide up her neck when pushed.
//
// A lump's place on its track is u: 0 at rest, .3 where the neck begins, .706 at the bow tie, 1 at the beak.
// goal is where it wants to be; u follows like rubber. phase says who is in charge of it:
//   in       the child            leaving  past the bow tie, runs by itself      away  out of Olga
//   back     sliding down again   jump     thrown about by a hiccup              rise  popping up in the feathers
import { BOW_AT, BOW_U, NECK_FROM, PLACES, clamp, distance, lerp, nearestU, trackPoint } from './neck.js';
import { LENGTH, THING_ART, signature } from './things.js';
import { Spring } from './acting.js';

const GRAB = 120;           // how near a finger must land
const POKE_MS = 300, POKE_FAR = 70, POKE_STILL = 25;
const UNDER_BOW = 0.69;
const TIMID = 0.16;         // let go below this, a lump springs back: a slow poke with a wobbly finger
const SWIPE = 400;          // a straight swipe of this many units takes a lump all the way
const APART = 96;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

class Lump {
  constructor(thing, place) {
    Object.assign(this, { thing, place, u: 0, lure: 0, goal: 0, phase: 'rise', shown: 0, soundAt: -1e6, ghost: 0, speed: 0 });
    this.press = new Spring(0.0009, 0.011);
    this.nudge = { x: 0, y: 0 };
  }
}

export class Belly {
  // on: { open(), poked(lump), pushed(lump), slipped(lump), left(lump), touched(where) }
  constructor(kit, olga, acting, sounds, on) {
    Object.assign(this, { kit, olga, acting, sounds, on });
    this.t = 0;
    this.lumps = [];
    this.busy = false;     // somebody or something else is using the neck
    this.touch = null;
    this.ripple = null;
    this.bowTurn = 0;
    this.bowSpeed = 0;
    this.woop = null;
  }

  // --- where things are, in Olga's units ---
  point(lump, u = lump.u + lump.lure) { return trackPoint(this.olga.curve(), this.olga.p0, PLACES[lump.place], u); }
  spot(lump) { return lump.at || this.point(lump); }
  worldSpot(lump) { return this.acting.world(this.spot(lump)); }
  get inside() { return this.lumps.filter(l => l.phase !== 'away'); }
  find(thing) { return this.lumps.find(l => l.thing === thing); }
  resting(lump) { return lump.phase === 'in' && lump.u < 0.02 && lump.goal < 0.02; }

  // --- coming and going ---
  rise(thing, place) {
    const lump = new Lump(thing, place);
    this.lumps.push(lump);
    this.kit.sfx('bubble', { pitch: 0.55 + place * 0.08, vol: 0.8 });
    this.acting.jiggle(1.5);
    this.kit.tween(420, k => { lump.shown = k; }, 'back').then(() => { lump.shown = 1; lump.phase = 'in'; });
    return lump;
  }

  // Slides down the neck into its place. Resolves when it plops.
  async swallow(lump, ms = 600) {
    if (!this.lumps.includes(lump)) this.lumps.push(lump);
    Object.assign(lump, { phase: 'back', goal: 0, shown: 1, at: null });
    this.whirl(1.4);
    this.kit.sfx('slide', { pitch: 0.7, vol: 0.6 });
    await this.kit.tween(ms, k => { lump.u = 1 - k; }, 'inOut');
    lump.phase = 'in';
    lump.press.kick(-0.009);
    this.acting.jiggle(2);
    this.kit.sfx('bubble', { pitch: 0.5, vol: 0.8 });
  }
  newLump(thing, place) { return new Lump(thing, place); }
  drop(lump) { this.lumps = this.lumps.filter(l => l !== lump); }

  // Every lump leaps to a place where it wasn't.
  async jumble() {
    const lumps = this.lumps.filter(l => l.phase === 'in');
    let deal;
    do deal = this.kit.shuffle([0, 1, 2]).slice(0, lumps.length); while (lumps.some((l, i) => l.place === deal[i]));
    await Promise.all(lumps.map((lump, i) => {
      const from = this.point(lump), to = PLACES[deal[i]];
      Object.assign(lump, { phase: 'jump', place: deal[i], u: 0, goal: 0 });
      this.kit.sfx('bubble', { pitch: 0.7 + i * 0.25 });
      return this.kit.tween(600, k => {
        lump.at = { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - 120 * Math.sin(Math.PI * k) };
        lump.turn = 360 * k;
      }, 'linear').then(() => {
        Object.assign(lump, { phase: 'in', at: null, turn: 0 });
        lump.press.kick(-0.01);
      });
    }));
    this.acting.jiggle(2);
  }

  whirl(turns) { this.bowSpeed += turns * 1.1; }

  // --- the finger ---
  lumpNear(p) {
    let best = null, bestD = GRAB;
    for (const lump of this.lumps) {
      if (lump.phase !== 'in') continue;
      const d = distance(p, this.spot(lump));
      if (d < bestD) { bestD = d; best = lump; }
    }
    return best;
  }

  down(stagePoint) {
    const p = this.acting.local(stagePoint);
    const lump = this.lumpNear(p);
    if (!lump) return this.on.touched(this.whereIs(p));
    const at = this.spot(lump);
    this.touch = { lump, start: p, last: p, offset: { x: at.x - p.x, y: at.y - p.y }, u0: lump.u, goal0: lump.goal, since: this.t, far: 0, slide: false, top: lump.goal, fell: 0 };
    lump.pressed = true;
    this.poke(lump);
    this.on.poked(lump);
  }

  move(stagePoint) {
    const { touch } = this;
    if (!touch || touch.lump.phase !== 'in') return;
    const p = this.acting.local(stagePoint), { lump, start } = touch;
    touch.far = Math.max(touch.far, distance(p, start));
    const step = p.y - touch.last.y;
    touch.fell = step >= 0 ? touch.fell + step : Math.max(0, touch.fell + 2 * step);
    touch.last = p;
    const near = nearestU(u => this.point(lump, u), { x: p.x + touch.offset.x, y: p.y + touch.offset.y }, lump.goal);
    lump.goal = clamp(Math.max(near, touch.u0 + (start.y - p.y) / SWIPE), 0, 1);
    touch.top = Math.max(touch.top, lump.goal);
    this.outgrow(touch);
  }

  // A touch stays a poke while it is short and near, or still. Only a slide is a choice.
  outgrow(touch) {
    if (touch.slide || !(touch.far > POKE_FAR || (this.t - touch.since >= POKE_MS && touch.far > POKE_STILL))) return;
    touch.slide = true;
    for (const other of this.lumps) if (other !== touch.lump && other.phase === 'in' && other.goal > 0) this.sendHome(other);
  }

  up() {
    const { touch } = this;
    if (!touch) return;
    this.touch = null;
    const { lump } = touch;
    lump.pressed = false;
    if (lump.phase !== 'in') return;
    if (!touch.slide) { lump.goal = touch.goal0; return; }
    if (lump.goal < TIMID || (lump.goal < NECK_FROM && touch.fell >= 18)) this.sendHome(lump);
    // Up the neck is the only way out. A long slide that never got there went the wrong way.
    if (touch.top >= NECK_FROM) this.on.pushed(lump);
    else if (touch.far > POKE_FAR) this.on.slipped(lump);
  }

  sendHome(lump) {
    if (lump.u > 0.05) this.kit.sfx('slide', { pitch: 0.7, vol: 0.4 });
    lump.goal = 0;
  }

  poke(lump) {
    if (this.leaving) {
      // A burp can't wait, so this one is heard right after it.
      this.kit.sfx('bubble', { pitch: 0.8, vol: 0.4 });
      this.afterBurp = lump;
    } else if (this.t - lump.soundAt > 250) {
      this.sound(lump);
    }
    lump.press.kick(-0.006);
    this.acting.jiggle(0.8);
    for (const other of this.lumps) {
      if (other === lump || other.phase !== 'in') continue;
      const a = this.spot(lump), b = this.spot(other), d = distance(a, b) || 1;
      other.nudge = { x: (6 * (b.x - a.x)) / d, y: (6 * (b.y - a.y)) / d };
    }
  }

  // Heard through feathers down here, clearer the higher it is.
  clearness(lump) { return lump.u <= NECK_FROM ? 0 : 0.25 + (0.5 * (lump.u - NECK_FROM)) / (1 - NECK_FROM); }
  sound(lump) {
    lump.voice?.stop();
    lump.soundAt = this.t;
    lump.voice = this.sounds.touch(() => {
      this.kit.sfx('bubble', { pitch: 0.5, vol: 0.15 });
      return this.sounds.thing(lump.thing, { clear: this.clearness(lump) });
    });
  }

  // Which part of Olga is under a finger that found no lump?
  whereIs(p) {
    const { look } = this.olga;
    const head = look.pose[3], knot = this.olga.knot;
    if (distance(p, { x: head.x + 25, y: head.y - 10 }) < 95) return 'head';
    if (look.bow.shown && distance(p, knot) < 66) return 'bow';
    if (p.x < -215 && p.y < 40) return 'tail';
    if (p.y > 172) return 'leg';
    if (p.y < -120 && p.x > 60) return 'neck';
    return 'belly';
  }

  // --- every frame ---
  step(dt, t) {
    this.t = t;
    if (this.touch) this.outgrow(this.touch);
    let fastest = 0;
    for (const lump of this.lumps) {
      const before = lump.u;
      if (lump.phase === 'in') this.follow(lump, dt);
      lump.speed = Math.abs(lump.u - before) / (dt / 1000);
      if (lump.phase === 'in' || lump.phase === 'leaving') fastest = Math.max(fastest, lump.speed);
      lump.press.step(dt);
      lump.nudge.x *= Math.exp(-dt / 90);
      lump.nudge.y *= Math.exp(-dt / 90);
      this.turnBow(lump, before);
    }
    this.sing(fastest);
    this.playHeld(t);
    this.spinBow(dt);
    this.show();
  }

  follow(lump, dt) {
    const limit = this.limit(lump);
    const goal = Math.min(lump.goal, limit);
    const step = (goal - lump.u) * (1 - Math.exp(-dt / 70));
    lump.u += clamp(step, (-3.4 * dt) / 1000, (2.6 * dt) / 1000);
    if (Math.abs(goal - lump.u) < 0.002) lump.u = goal;
    lump.stuck = lump.goal > limit + 0.04 && limit < 0.5 && lump.u > limit - 0.04;
    if (lump.stuck && this.t - (lump.strainedAt || 0) > 400) {
      lump.strainedAt = this.t;
      this.kit.sfx('squeak', { pitch: 1.5, vol: 0.15 });
    }
    if (lump.goal > NECK_FROM && this.acting.pose === 'hide') this.acting.snapUp();
    if (lump.u > BOW_U && limit === 1) this.leave(lump);
  }

  // How far up a lump may go right now.
  limit(lump) {
    const passing = this.lumps.find(l => l !== lump && (l.phase === 'back' || l.phase === 'leaving') && l.u < 0.6);
    if (passing && passing.phase === 'back') return 0.1;
    const inNeck = this.lumps.some(l => l !== lump && l.u > NECK_FROM - 0.02 && l.phase !== 'away');
    if (this.busy || inNeck || this.acting.pose !== 'up' || this.acting.rising) return lump.u > NECK_FROM + 0.02 ? Math.max(lump.u, NECK_FROM) : NECK_FROM;
    if (this.touch && this.touch.lump === lump && !this.touch.slide) return UNDER_BOW;
    return this.on.open() ? 1 : UNDER_BOW;
  }

  async leave(lump) {
    lump.phase = 'leaving';
    lump.voice?.stop();
    this.busy = true;
    this.leaving = lump;
    this.whirl(2);
    const from = lump.u;
    await this.kit.tween(450, k => { lump.u = lerp(from, 1, k); }, 'in');
    lump.phase = 'away';
    this.leaving = null;
    this.on.left(lump);
  }
  free() { this.busy = false; }

  // "wooOOP": the pitch is the height, the volume is the speed.
  sing(speed) {
    const lump = this.touch?.slide ? this.touch.lump : this.lumps.find(l => l.speed === speed);
    if (speed < 0.06 || !lump) {
      if (this.woop && !this.touch) { this.woop.stop(); this.woop = null; } else this.woop?.set({ vol: 0 });
      return;
    }
    this.woop ||= this.kit.steady({ type: 'triangle', pitch: 260, vol: 0 });
    this.woop.set({ pitch: 260 * 2 ** (2 * lump.u), vol: Math.min(0.18, speed / 5) });
  }

  // Held in the neck, a lump keeps making its noise.
  playHeld(t) {
    const lump = this.touch?.slide && this.touch.lump;
    if (lump && lump.phase === 'in' && lump.u > NECK_FROM + 0.03 && t - lump.soundAt > LENGTH[lump.thing] + 350) this.sound(lump);
  }

  // --- the bow tie ---
  turnBow(lump, before) {
    if (lump.phase === 'jump') return;
    const units = this.olga.curve().length;
    const off = Math.abs((lump.u - NECK_FROM) / (1 - NECK_FROM) - BOW_AT) * units;
    if (off < 120) this.bowTurn += (((lump.u - before) / (1 - NECK_FROM)) * units * 360) / 60;
  }
  spinBow(dt) {
    this.bowTurn += this.bowSpeed * dt;
    this.bowSpeed *= Math.exp(-dt / 330);
    // It always comes to rest straight.
    if (Math.abs(this.bowSpeed) < 0.08) {
      const off = ((((this.bowTurn + 90) % 180) + 180) % 180) - 90;
      this.bowTurn -= off * (1 - Math.exp(-dt / 90));
    }
    this.olga.look.bow.rot = this.bowTurn % 360;
  }

  // --- drawing ---
  show() {
    const { look } = this.olga;
    const { length } = this.olga.curve();
    look.bumps = [];
    look.swells = [];
    let out = null;
    for (const lump of this.lumps) {
      if (lump.phase === 'away') { look.bumps.push(null); continue; }
      const move = signature(lump.thing, this.t - lump.soundAt);
      const pulse = this.resting(lump) ? 0.025 * (1 + Math.sin(this.t / 175 + lump.place * 2.1)) : 0;
      const squeeze = lump.press.x - (lump.pressed ? 0.1 : 0);
      const strain = lump.stuck ? 5 * Math.sin(this.t / 22) : 0;
      if (lump.u < 0.42) look.bumps.push(this.bump(lump, move, pulse + squeeze, strain));
      else look.bumps.push(null);
      if (lump.u > 0.22) {
        look.swells.push({
          s: ((lump.u - NECK_FROM) / (1 - NECK_FROM)) * length - move.dy + strain,
          // Up in the head it is a mouthful, no bigger than the head itself.
          size: 41 * smooth(0.24, 0.4, lump.u) * (1 - 0.4 * smooth(0.86, 1, lump.u)) * (move.s + squeeze) * (1 + (move.sq || 0)), dx: move.dx,
        });
      }
      if (!out || lump.u > out.u) out = { u: lump.u, ...this.spot(lump) };
    }
    if (this.ripple !== null) look.swells.push({ s: this.ripple * length, size: 13 });
    look.bumps.forEach((b, i) => { if (b) b.ghost = this.lumps[i].ghost; });
    look.bumps = look.bumps.map(b => b || { shown: 0 });
    this.acting.lumpOut = out;
    this.showGhosts();
  }

  bump(lump, move, grow, strain) {
    const at = lump.u < NECK_FROM + 0.02 ? this.spot(lump) : this.point(lump, NECK_FROM + 0.02);
    const pushed = lump.u > 0.02 && lump.phase === 'in' ? this.keepApart(lump, at) : at;
    return {
      x: pushed.x + move.dx + lump.nudge.x + strain, y: pushed.y + move.dy + lump.nudge.y,
      rot: move.rot * 1.6 + (lump.turn || 0) + lump.u * 200, s: move.s + grow, sq: move.sq - lump.press.x * 0.5,
      shown: lump.shown * (1 - smooth(0.3, 0.42, lump.u)),
    };
  }
  keepApart(lump, at) {
    let { x, y } = at;
    for (const other of this.lumps) {
      if (other === lump || !this.resting(other)) continue;
      const p = PLACES[other.place], d = distance(p, { x, y }) || 1;
      if (d < APART) { x = p.x + ((x - p.x) * APART) / d; y = p.y + ((y - p.y) * APART) / d; }
    }
    return { x, y };
  }

  // A lump that has been out once shows through the feathers what it is.
  showGhosts() {
    this.lumps.forEach((lump, i) => {
      const el = this.olga.lumpEls[i]?.querySelector('.ghost');
      if (!el || el.dataset.thing === (lump.ghost ? lump.thing : '')) return;
      el.dataset.thing = lump.ghost ? lump.thing : '';
      el.innerHTML = lump.ghost ? `<g transform="scale(${lump.thing === 'tinybell' ? 1.05 : 0.72})">${THING_ART[lump.thing]()}</g>` : '';
    });
  }

  async sendRipple() {
    if (this.ripple !== null) return;
    this.ripple = 0;
    await this.kit.tween(480, k => { this.ripple = k; }, 'inOut');
    this.ripple = null;
  }
}
