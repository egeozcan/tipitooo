// The whole bay. Owns every actor, runs them in order each frame, and knows what a finger touched.
// The rounds only set `beat` (what matters right now) and tell the actors what to do.
import { cliff, cliffWall, covePath, defs, pierBack, pierDeck, pitWall, sand, busStop } from './art-scene.js';
import { glow } from './art-moon.js';
import { Backdrop } from './backdrop.js';
import { Bus } from './bus.js';
import { Chain } from './chain.js';
import { Finger } from './finger.js';
import { Guest, castFor } from './guests.js';
import { Help } from './help.js';
import { House, bubble } from './house.js';
import { layoutFor, lerp } from './layout.js';
import { LINES } from './lines.js';
import { Moon } from './moon.js';
import { clamp, place, visible } from './rig.js';
import { Sea } from './sea.js';
import { Sounds } from './sounds.js';
import { Pours, Spray } from './spray.js';
import { Tide } from './tide.js';
import { Floater, Shoal, Sinker } from './toys.js';
import { Voice } from './voice.js';

const CALM = { goal: () => null, advice: () => null, next: () => null };
const FLOATERS = ['ball', 'coconut', 'apple'], SINKERS = ['anchor', 'spoon', 'key', 'saucepan'];
const wet = inner => `<g clip-path="url(#bathtub-moose-cove)">${inner}</g>`;
const layer = name => `<g class="${name}"></g>`;
const WORLD = `<clipPath id="bathtub-moose-cove"><path/></clipPath>${layer('wall')}
  ${wet('<g class="level"><path class="sea-back" fill="url(#bathtub-moose-sea)" opacity=".8"/></g>')}
  ${layer('pier-back')}${layer('solid')}${wet(layer('plug-spot') + '<rect class="pit-water" fill="url(#bathtub-moose-pit)"/>')}
  ${layer('chain')}${layer('bubbles')}${layer('sinkers')}${layer('shoal')}${layer('house')}${layer('whirl')}${layer('bus')}${layer('floaters')}
  ${layer('cliff')}${layer('guests')}${layer('pier-deck')}
  ${wet('<g class="level"><path class="sea-front" fill="#4AD3DF" opacity=".18"/><path class="foam" fill="none" stroke="#fff" stroke-width="8"/></g>')}
  ${layer('pours')}${layer('spray')}${layer('pointer')}`;

export class Cove {
  constructor(kit) {
    Object.assign(this, { kit, stage: kit.stage, cam: { x: 0, y: 0 }, t: 0, now: 0, sandAt: 0, pace: 1, beat: CALM, wiggles: kit.shuffle(['nose', 'fish', 'cap']), slam: null });
    kit.stage.defs(defs());
    this.sounds = new Sounds(kit);
    this.voice = new Voice(kit, () => this.beat.advice?.() ?? null);
    this.backdrop = new Backdrop(this);
    const halo = kit.stage.add(glow());
    this.world = kit.stage.add(WORLD);
    this.moonLayer = kit.stage.add('<g class="behind"></g><g class="him"></g><g class="over"></g>');
    const el = name => this.world.find(`.${name}`);
    const child = name => { el(name).insertAdjacentHTML('beforeend', '<g></g>'); return el(name).lastChild; };
    this.el = el;
    this.child = child;
    this.sea = new Sea(this.sounds, { back: el('sea-back'), front: el('sea-front'), foam: el('foam'), levels: this.world.findAll('.level') });
    this.tide = new Tide(this);
    this.moon = new Moon(this, this.moonLayer.find('.him'), halo.find('.glow'));
    this.chain = new Chain(this, { plug: el('plug-spot'), chain: el('chain') });
    this.bus = new Bus(this, el('bus'), el('pointer'));
    const visit = kit.load('visit', kit.int(0, 7));
    kit.save('visit', visit + 1);
    this.guests = castFor(visit).map(kind => new Guest(this, kind, child('guests')));
    this.house = new House(this, this.guests[1].kind, el('house'));
    this.floaters = ['duck', ...kit.shuffle(FLOATERS).slice(0, 2)].map((name, i) => new Floater(this, name, child('floaters'), i));
    this.sinkers = kit.shuffle(SINKERS).slice(0, 2).map((name, i) => new Sinker(this, name, child('sinkers'), i));
    this.shoal = new Shoal(this, el('shoal'));
    this.pours = new Pours(this, el('pours'));
    this.spray = new Spray(this, el('spray'));
    this.help = new Help(this);
    this.finger = new Finger(this);
    this.finger.use(this.pulling());
    this.nextWink = 7;
    this.tide.showing = () => this.help.way();
    kit.onLayout(() => this.setLayout(layoutFor(kit)));
    kit.frame((dt, t) => this.tick(dt / 1000, t));
    kit.nextMove(() => this.beat.next?.() ?? null);
  }

  // --- layout: everything is recomputed from levels and fractions, nothing is lost ---
  setLayout(L) {
    const old = this.L, level = old ? old.q(this.sea.y) : null, wish = old ? old.q(this.tide.want) : null;
    this.L = L;
    this.world.find('clipPath path').setAttribute('d', covePath(L));
    const draw = { wall: cliffWall(L) + pitWall(L), 'pier-back': pierBack(L), solid: sand(L), cliff: cliff(L) + (L.portrait ? '' : `<g transform="translate(36 ${L.ledge.top + 2}) scale(.82)">${busStop()}</g>`), 'pier-deck': pierDeck(L) };
    for (const name in draw) this.el(name).innerHTML = draw[name];
    this.backdrop.setLayout(L);
    this.sea.setLayout(L, old ? L.level(level) : L.start);
    this.tide.set(old ? L.level(wish) : L.start);
    this.sea.want = this.tide.want;
    for (const part of [this.moon, this.chain, this.bus, ...this.floaters, ...this.sinkers, this.shoal, this.house, this.pours, this.finger, this.help]) part.setLayout(L);
    if (!this.bus.scripted) this.bus.y = Math.min(this.sea.y, L.ground);
    this.finger.turned();
    this.beat.turned?.(L);
    this.tick(0.001, this.now);
  }
  limits() {
    const { L } = this;
    return this.beat.limits?.() ?? [L.hi, L.lo];
  }
  goal() { return this.beat.goal?.() ?? null; }
  near() { return this.help.shown ? 110 : 45; }
  crowded() { return ['dock', 'pit'].includes(this.bus.leg.to) && this.bus.leg.k > 0.6; }
  inside(goal, y = this.sea.y) { return y >= goal.min && y <= goal.max; }

  // --- every frame ---
  tick(dt, t) {
    if (!dt) return;
    this.now = t;
    this.t += dt * this.pace;
    this.voice.tick(t);
    this.tide.tick(dt, t);
    this.sea.want = this.tide.want;
    this.sea.moonX = this.moon.x;
    this.sea.setStops(...this.limits());
    this.sea.step(dt);
    this.settleSlam();
    if (!this.moon.free) this.moon.follow(this.tide, this.headroom(dt));
    this.moon.tick(dt, this.moon.free ? 0 : this.tide.speed);
    this.bus.tick(dt, this.t);
    for (const thing of [...this.floaters, ...this.sinkers, this.shoal]) if (!thing.gone && !thing.carried) thing.step(dt, this.t);
    this.house.step(dt);
    this.guests.forEach((guest, i) => this.waiting(guest, i, dt));
    this.chain.tick(dt, this.moon);
    this.pours.tick(dt, this.t);
    this.spray.tick(dt);
    this.backdrop.tick(dt, this.t);
    this.beat.tick?.(dt, this.t);
    this.help.tick(dt, this.t);
    this.finger.tick(this.moon.y, !!this.beat.plugFree, !this.moon.free);
    this.drawWater();
    if (!this.quiet) this.sounds.water(this.beat.flow?.() ?? Math.abs(this.sea.v), this.beat.rumble?.() ?? 0);
    this.world.set(this.cam);
    this.remarks();
    this.idle();
  }
  drawWater() {
    this.sea.draw();
    const { L } = this, pit = this.el('pit-water'), top = Math.max(L.floor - 4, this.sea.y);
    for (const [k, v] of Object.entries({ x: L.pit[0], y: top, width: L.pit[1] - L.pit[0], height: Math.max(0, L.deep + 12 - top) })) pit.setAttribute(k, v);
    visible(pit, top < L.deep && !this.drained);
  }
  // Guests who are not aboard yet stand in the world.
  waiting(guest, i, dt) {
    if (guest.place === 'seat' || guest.place === 'moon') return;
    const { L } = this;
    if (guest.place === 'fly') return guest.pose(guest.flight || guest.at, dt, this.t);
    if (guest.place === 'home') return guest.pose(guest.home, dt, this.t);
    const spot = [{ x: L.ledge.x, y: L.ledge.top + 2, scale: L.ledge.scale }, { x: L.bucket, y: L.floor, scale: L.s * 0.85 }, { x: L.pier.x, y: L.pier.top + 2, scale: L.pier.scale }][i];
    if (i === 1) visible(guest.el, false);
    guest.pose({ ...spot, rot: 0 }, dt, this.t);
  }
  // The lowest place for the Moon that keeps him clear of the heads below him.
  headroom(dt) {
    const { bus, moon } = this;
    let low = 3000;
    if (this.crowded()) {
      for (const i of [0, 1, 2]) {
        const seat = bus.seatWorld(i), top = seat.y - 126 * seat.scale;
        if (bus.seats[i] && !bus.seats[i].hiding && Math.abs(seat.x - moon.x) < moon.r + 50 * seat.scale) low = Math.min(low, top - 40 - moon.r);
      }
    }
    this.low = low < (this.low ?? 3000) ? low : Math.min(low, (this.low ?? 3000) + Math.max(400, Math.abs(this.sea.v)) * dt * 1.5);
    return this.low;
  }

  // --- the finger pulls the Moon ---
  pulling() {
    const { tide } = this;
    return { grab: p => tide.grab(p), drag: (p, d) => { tide.drag(p, d); this.beat.dragged?.(p, d); }, release: () => tide.release() };
  }
  // The path that brings the sea to `level`, or null when it is on its way there anyway.
  pull(level) {
    const goal = this.goal(), { L, tide, moon } = this;
    if (goal && this.inside(goal, L.seaAt(tide.y))) return null;
    const dy = L.moonAt(level) - tide.y;
    return Math.abs(dy) < 6 ? null : { path: [{ x: moon.x, y: moon.y }, { x: moon.x, y: moon.y + dy }] };
  }
  // A real pull that ends no nearer to the goal gets a funny, informative answer.
  onRelease({ moved, wiggled }) {
    const goal = this.goal(), { tide } = this;
    if (!goal || wiggled || Math.abs(moved) < 60) return;
    const before = Math.abs(tide.gapTo(goal, this.L.seaAt(tide.from))), after = Math.abs(tide.gapTo(goal, tide.want));
    if (after && after >= before) this.beat.miss?.();
  }
  onEnd(end, over) { return this.beat.onEnd ? this.beat.onEnd(end, over) : this.usualEnd(end, over); }
  usualEnd(end, over) {
    if (end === 'top') {
      this.sounds.tink();
      this.chain.shake(0.5);
      this.moon.innocent();
      return true;
    }
    if (over < 100) return false;
    this.kit.sfx('bubble', { pitch: 0.4 });
    this.kit.after(120, () => this.kit.sfx('bubble', { pitch: 0.55 }));
    this.chain.peep(1000);
    this.moon.hush();
    this.voice.chat(LINES.shh);
    return true;
  }
  onYank(dir) {
    this.kit.sfx('whoosh', { vol: 0.5, pitch: dir < 0 ? 0.9 : 0.7 });
    if (dir < 0) { this.slam = this.now; return; }
    if (this.bus.landed || this.beat.sailing?.()) return;
    this.bus.hang = 0.26;
    this.bus.mood('wide', 'oh', 700);
  }
  // A yanked sea arrives late and hard: it throws everything that floats.
  settleSlam() {
    if (this.slam === null) return;
    if (this.now - this.slam > 1200) { this.slam = null; return; }
    if (this.sea.v > -260 || this.sea.y - this.sea.want > 40) return;
    this.slam = null;
    for (const f of this.floaters) if (!f.carried) f.launch(this.kit.rand(110, 190));
    const lift = this.beat.hopHeight?.() ?? 60;
    if (lift) this.bus.hop(Math.min(lift, Math.max(0, this.bus.y - this.L.hi)));
    this.bus.capFlies();
    this.bus.mood('happy', 'laugh', 700);
    this.kit.sfx('splash', { pitch: 0.8 });
    this.spray.burst(this.moon.x, this.sea.y, 10, { up: 620 });
  }
  onWiggle() {
    if (this.beat.sailing?.() || this.bus.scripted || this.bus.turn) return;
    this.voice.chat(LINES.storm);
    this.bus.ring(6, 180);
    this.sea.kick(this.bus.x, -260);
    this.kit.sfx('slide', { pitch: 0.8 });
    this.bus.twirl().then(() => this.afterStorm());
  }
  afterStorm() {
    if (this.bus.scripted) return;
    const { bus, kit } = this, bareAntler = this.guests[0].place === 'wait' && bus.capSide > 0;
    const what = this.wiggles.find(gag => gag !== 'cap' || bareAntler);
    this.wiggles = [...this.wiggles.filter(gag => gag !== what), what];
    if (what === 'cap') return bus.swapCap();
    if (bus.capSide < 0) bus.swapCap();
    if (what === 'nose') return this.duckOnNose();
    const x = clamp(bus.x, 240, 900);
    this.shoal.leap(0, { x: x - 220, y: this.sea.y }, { x: x + 220, y: this.sea.y }, 950, 330 * this.L.s);
    kit.after(1000, () => this.splashSmall(x + 220, 400));
    bus.gaze = () => this.shoal.fish[0].node && { x: x + 200, y: this.sea.y - 200 };
    kit.after(1300, () => { bus.gaze = null; });
  }
  duckOnNose() {
    const duck = this.floaters[0], { bus, kit } = this;
    duck.carried = true;
    kit.sfx('squeak', { pitch: 0.8 });
    const from = { x: duck.x, y: duck.y };
    let k = 0;
    const stop = kit.frame(dt => {
      k = Math.min(1, k + dt / 420);
      const nose = bus.toWorld([0, -112 + bus.head.y.x]);
      duck.x = lerp(from.x, nose.x, k);
      duck.y = lerp(from.y, nose.y, k) - Math.sin(Math.PI * k) * 160;
      duck.rot.x = Math.sin(this.t * 6) * 6;
      duck.draw();
    });
    bus.mood('wide', 'oh', 2600);
    kit.after(3200, () => { stop(); duck.carried = false; duck.vy = -500; duck.vx = 500; kit.sfx('squeak'); });
  }

  // --- splashes ---
  onSplash(speed) {
    const { bus, kit } = this, p = Math.min(1, speed / 700);
    kit.sfx('splash', { vol: 0.5 + p * 0.5 });
    kit.sfx('thud', { vol: p });
    bus.squash.kick(-4 * p);
    this.spray.burst(bus.x - 90 * bus.scale, this.sea.y, 7, { up: 560 * p + 160 });
    this.spray.burst(bus.x + 90 * bus.scale, this.sea.y, 7, { up: 560 * p + 160 });
    this.sea.kick(bus.x, 420 * p, 90);
    if (p > 0.6) bus.mood('happy', 'laugh', 600);
    bus.seats.forEach(guest => guest?.hop(0.8 * p));
  }
  onLand(speed) {
    const p = Math.min(1, speed / 420);
    this.kit.sfx('thud', { vol: 0.5 + p * 0.5 });
    this.kit.puff(this.bus.x - 70 + this.cam.x, this.L.floor + this.cam.y, { n: 5, color: '#E0C79F' });
    this.kit.puff(this.bus.x + 70 + this.cam.x, this.L.floor + this.cam.y, { n: 5, color: '#E0C79F' });
    if (p > 0.6) for (const s of this.sinkers) if (!s.gone) s.vy = -170 * p;
    this.bus.seats.forEach(guest => guest?.hop(p));
    this.beat.landed?.(speed);
  }
  splashSmall(x, speed) {
    this.kit.sfx('splash', { vol: Math.min(0.5, speed / 1300), pitch: this.kit.rand(1.1, 1.5) });
    this.spray.burst(x, this.sea.y, 4, { up: speed * 0.7, spread: 150, size: 0.6 });
    this.sea.kick(x, 160, 40);
  }
  bubbleUp(x, y, r = 8) {
    const node = this.child('bubbles');
    node.innerHTML = bubble(r);
    let up = 0;
    const stop = this.kit.frame(dt => {
      up += (dt / 1000) * (130 + r * 8);
      if (y - up < this.sea.surface(x) + 6) { stop(); node.remove(); return; }
      place(node, { x: x + Math.sin(up * 0.05) * 6, y: y - up });
    });
  }

  // --- what a finger lands on answers at once ---
  touch(pt, { resting = false } = {}) {
    const { moon, kit } = this;
    if (this.beat.touch?.(pt, resting)) return 'beat';
    if (!resting && Math.hypot(pt.x - moon.x, pt.y - moon.y) < moon.r + 40) {
      moon.touch(pt);
      return 'moon';
    }
    const p = { x: pt.x - this.cam.x, y: pt.y - this.cam.y };
    let best = null, bestD = 1;
    for (const thing of this.touchables()) {
      const d = Math.hypot(p.x - thing.x, p.y - thing.y) / thing.r;
      if (d < bestD) { best = thing; bestD = d; }
    }
    if (best) {
      best.poke();
      this.help.touched(best, resting);
      return best.name || 'thing';
    }
    return this.touchScenery(pt, p, kit);
  }
  touchables() {
    const { L, bus, chain } = this, list = [];
    const toy = thing => ({ ...thing.spot(), poke: () => { thing.poke(); this.remarkOn(thing); } });
    for (const thing of [...this.floaters, ...this.sinkers]) if (!thing.gone && !thing.carried) list.push(toy(thing));
    this.guests.forEach((guest, i) => {
      if (guest.place === 'moon') list.push({ x: guest.at.x - this.cam.x, y: guest.at.y - 45 - this.cam.y, r: 66, name: 'guest', poke: () => this.pokeGuest(guest) });
      if (guest.place === 'home' || guest.place === 'fly' || (guest.place === 'wait' && i !== 1)) list.push({ x: guest.at.x, y: guest.at.y - 50 * guest.at.scale, r: 80, name: 'guest', poke: () => this.pokeGuest(guest) });
      if (guest.place === 'seat') { const s = bus.seatWorld(i); list.push({ x: s.x, y: s.y - 48 * s.scale, r: 62, name: 'guest', poke: () => this.pokeGuest(guest) }); }
    });
    const chest = bus.toWorld([0, -80 + bus.head.y.x * 0.5]);
    list.push({ x: chest.x, y: chest.y, r: 118 * bus.scale, name: 'bus', poke: () => bus.greet() });
    if (!this.house.gone) list.push({ ...this.house.spot(), name: 'house', poke: () => this.house.knock(this.beat.asker === this.house ? 1.2 : 0.6) });
    if (chain.dry) list.push({ ...chain.center(), r: 95, name: 'plug', poke: () => this.pokePlug() });
    return [...list, ...this.shoal.spots()];
  }
  pokeGuest(guest) {
    if (guest.asleep) { this.kit.sfx('snore', { pitch: 1.4 }); guest.burst(); guest.shake(); return; }
    guest.answer();
    if (guest.kind === 'turtle') this.voice.chat(LINES.cake, 6000);
  }
  pokePlug() {
    this.chain.wobble.kick(160);
    this.kit.sfx('click', { pitch: 0.5 });
    this.kit.sfx('boing', { pitch: 0.6, vol: 0.4 });
  }
  touchScenery(pt, p, kit) {
    const { L, moon } = this, { pier } = L;
    if (p.x > pier.left - 14 && p.x < pier.right + 14 && p.y > pier.top - 20 && p.y < pier.under + 12) {
      kit.sfx('drum', { pitch: 1.6, vol: 0.6 });
      kit.puff(pt.x, pt.y, { n: 3, color: '#D9B48F' });
      return 'pier';
    }
    if (Math.abs(p.x - moon.x) < 60 && p.y > moon.y && p.y < L.plugY && !moon.free) {
      kit.sfx('rustle');
      this.chain.shake(0.6);
      this.chain.bubble(8, 1300);
      return 'chain';
    }
    kit.ring(pt.x, pt.y);
    if (p.y > this.sea.surface(p.x) && p.y < L.floor) {
      kit.sfx('splash', { vol: 0.45, pitch: kit.rand(1.1, 1.5) });
      this.sea.kick(p.x, 260);
      this.spray.burst(p.x, this.sea.surface(p.x), 4, { up: 360, size: 0.7 });
      return 'water';
    }
    if (p.y > L.floor) {
      kit.sfx('shaker', { pitch: 0.6 });
      kit.puff(pt.x, pt.y, { n: 4, color: '#E0C79F' });
      return 'sand';
    }
    kit.note(kit.pick(['C6', 'E6', 'G6', 'A6']), { vol: 0.22 });
    kit.sparkle(pt.x, pt.y, { n: 5, color: '#FFF1C4' });
    return 'sky';
  }
  onLift(moved) {
    const { moon } = this;
    if (moon.touched && !moon.free && moved < 20) {
      moon.giggle();
      moon.springs.bob.kick(420);
      this.sea.v += 160;
    }
    moon.letGo();
    this.help.lifted(moved);
  }

  // --- small talk ---
  remarkOn(thing) { this.voice.chat((thing.floats ? LINES.floats : LINES.sinks)(thing.name), 6000); }
  remarks() {
    if (!this.finger.on || Math.abs(this.sea.v) < 140 || this.tide.travel < 90 || this.moon.free || this.sea.scripted) return;
    const up = this.sea.v < 0, goal = this.goal(), over = goal && this.help.shown && Math.sign(this.tide.gapTo(goal, this.sea.y)) === Math.sign(this.sea.v);
    this.voice.chat(over ? (up ? LINES.upABit : LINES.downABit) : up ? LINES.up : LINES.down, 6000);
  }
  // Three bubbles climb the chain, and the Moon hums as if nothing had happened.
  idle() {
    if (this.moon.free || this.beat.busy || this.t < this.nextWink) return;
    this.nextWink = this.t + 7;
    [0, 260, 480].forEach((delay, i) => this.chain.bubble(6 + i * 2, 1900, delay));
    this.kit.after(1500, () => { if (!this.moon.free && !this.moon.touched) this.moon.innocent(); });
  }

  // --- helpers for the rounds ---
  until(cond) {
    return new Promise(resolve => { const stop = this.kit.frame(() => { if (cond()) { stop(); resolve(); } }); });
  }
  // Ledge to rim to seat, the antler bends like a diving board, and Moose salutes.
  async board(guest, i, { direct = false } = {}) {
    const { bus, kit } = this;
    guest.asleep = false;
    guest.feel('happy');
    this.sounds.guest(guest.kind);
    if (!direct) {
      const side = guest.at.x < bus.x ? -1 : 1;
      await guest.leap(() => { const p = bus.toWorld([96 * side, -60]); return { ...p, scale: 0.8 * bus.scale, rot: 0 }; }, 420, 90 * this.L.s);
      kit.sfx('tap', { pitch: 0.7 });
      bus.rot.kick(40 * side);
      bus.squash.kick(-1.4);
    }
    if (i === 0 && bus.capSide < 0) bus.swapCap(); // the cap makes room for her
    await guest.leap(() => bus.seatWorld(i), direct ? 440 : 480, 130 * this.L.s);
    bus.sit(guest, i);
    guest.springs.squash.kick(-5);
    kit.note(['C5', 'E5', 'G5'][i], { type: 'marimba', ms: 400, vol: 0.7 });
    kit.sfx('boing', { pitch: 1.1, vol: 0.6 });
    await kit.wait(160);
    bus.salute();
    bus.ring();
    kit.after(300, () => this.sounds.mwup());
    kit.after(1200, () => guest.feel('smile'));
    await kit.wait(480);
  }
}
