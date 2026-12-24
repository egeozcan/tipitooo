// The storm, the sun, and what was in the other cheek.
import { ENCORES, SHIMMER, sun, sunRays } from './art-scenery.js';
import { steam } from './art-things.js';
import { fur } from './art-chipmunks.js';
import { spots } from './layout.js';
import { LINES } from './lines.js';
import { flight, planted } from './motion.js';
import { lerp } from './spring.js';

const STORM_SEEN = 1200; // the storm is always seen before it is solved
const ENCORE_ORDER = ['moon', 'rainbow', 'snowman', 'star'];

export function pickEncore(kit, plays) {
  if (plays < ENCORE_ORDER.length) return ENCORE_ORDER[plays];
  const last = kit.load('encore', null);
  return kit.pick(ENCORE_ORDER.filter(e => e !== last));
}

export class Finale {
  constructor(party, encore) {
    Object.assign(this, { party, kit: party.kit, encoreName: encore, step: 0, busyUntil: 0, landed: false, answers: 0 });
  }

  async run() {
    const { party, kit } = this;
    party.turn = this;
    await this.storm();
    await this.sunComesOut();
    await this.everythingDries();
    kit.progress(5, 5);
    await this.lateGuests();
    await this.otherCheek();
  }

  place() {
    const s = spots(this.kit);
    if (this.landed) this.sun.set({ ...s.sun, rot: 0 });
    if (this.beam) this.aimBeam();
    if (this.encoreOut) this.encore.set(s.encore);
  }

  move() {
    const { party } = this;
    const { nub } = party;
    if (this.encoreOut) return { tap: this.encore };
    if (this.bumpAt) return this.hicced || party.now - this.bumpAt < 1500 ? null : { tap: this.bump };
    if (this.freePlay) return this.sunBusy ? null : { tap: this.sun };
    if (this.step >= 3 || party.now - this.began < STORM_SEEN || party.now < this.busyUntil) return null;
    return { tap: nub.cheek };
  }

  // --- 1. oh no ---
  storm() {
    const { party, kit } = this;
    const { weather, scene, nub } = party;
    this.began = party.now;
    this.lastTry = party.now;
    this.watching = new Set();
    kit.thaw();
    party.round = 4;
    nub.setRound(4);
    weather.move('storm', 800);
    scene.dim(0.34, 800);
    scene.growPuddles(1.15);
    kit.sfx('drum', { pitch: 0.4 });
    kit.instruction(LINES.storm);
    kit.after(800, () => {
      if (this.step > 2) return;
      weather.want = 64;
      party.onTable.forEach(t => { t.droop(true); t.hop(14); });
      party.siblings.forEach(s => s.show('oh', 'wide', 700));
    });
    return new Promise(resolve => { this.popped = resolve; });
  }

  tick() {
    const { party } = this;
    if (this.step || this.asked) return;
    const { now } = party;
    const { siblings } = party;
    if (this.watching.size === siblings.length) {
      if (now - this.began < 2400) return;
      this.asked = true;
      this.kit.instruction(LINES.askNub);
      this.allPoint();
      return;
    }
    // Nobody pokes? Then the siblings try by themselves.
    if (now - this.began > 2000 && now - this.lastTry > (this.poked ? 1500 : 700)) {
      this.lastTry = now;
      this.tryToSave(this.kit.pick(party.onTable));
    }
  }

  pokeThing(thing) {
    if (thing.at === 'hat') return this.honk(thing);
    if (this.step >= 3) return false;
    this.poked = true;
    this.lastTry = this.party.now;
    if (thing.at !== 'table') return true;
    this.tryToSave(thing);
    return true;
  }

  // The worn-out cheek swells halfway and gives up; the thing plops back into the rain.
  async tryToSave(thing) {
    const { party, kit } = this;
    thing.hop();
    thing.noise();
    const sib = party.siblings.filter(s => !this.watching.has(s)).sort((a, b) => Math.abs(a.sprite.x - thing.sprite.x) - Math.abs(b.sprite.x - thing.sprite.x))[0];
    if (!sib) return this.allPoint();
    this.watching.add(sib);
    sib.lookAt(thing.sprite);
    sib.stretchFor(thing.sprite, 420);
    sib.show('gape', 'wide');
    party.sounds.slurp(sib.pitch);
    const there = thing.sprite;
    const reach = { x: lerp(there.x, sib.sprite.x, 0.25), y: there.y + 40, scale: there.scale * 0.9 };
    thing.lift();
    thing.fly(() => reach, { ms: 260, height: 40, spin: 20 }).then(() => thing.toTable({ ms: 260, height: 50 })).then(() => thing.droop(true));
    await kit.wait(260);
    sib.flop();
    await kit.wait(560);
    this.watchNub(sib);
  }

  watchNub(sib) {
    if (this.step >= 3) return;
    sib.lookAt(this.party.nub.cheekSpot);
    sib.face('oh', 'open');
  }

  allPoint() {
    this.party.siblings.forEach((s, i) => this.kit.after(i * 90, () => {
      if (this.step >= 3) return;
      this.watchNub(s);
      s.hop(12);
      s.pointAt(this.party.nub.cheekSpot, 1100);
    }));
    this.party.nub.pulse(0.8);
  }

  // --- 2. poke, poke ---
  pokeNub() {
    const { party, kit } = this;
    const { nub } = party;
    if (this.hicced) { nub.squash.kick(3); nub.bounce(8, 260); return true; }
    if (this.bumpAt) return this.pokeBump();
    if (this.step >= 3) return this.pokeSkinny();
    if (party.now - this.began < STORM_SEEN) {
      nub.refuse(0, { size: 0.8 });
      party.siblings.forEach(s => this.watching.add(s) && this.watchNub(s));
      return true;
    }
    if (party.now < this.busyUntil) {
      nub.squash.kick(7);
      kit.sfx('squeak', { vol: 0.5 });
      return true;
    }
    this.asked = true;
    this.busyUntil = party.now + 500;
    this.step++;
    [this.firstPoke, this.secondPoke, this.thirdPoke][this.step - 1].call(this);
    if (this.step < 3) this.sayAgainLater(this.step);
    return true;
  }

  sayAgainLater(step) {
    this.kit.after(1500, () => { if (this.step === step) this.kit.instruction(LINES.again); });
  }

  strain(r) {
    const { nub } = this.party;
    nub.act = {};
    nub.relax();
    nub.r.target = r;
    nub.r.kick(220);
    nub.squash.kick(8);
    nub.pulse(0.6);
    this.party.siblings.forEach(s => this.watchNub(s));
  }

  firstPoke() {
    const { nub, sounds } = this.party;
    this.strain(138);
    nub.clamped.target = 1;
    nub.leak = 0.9;
    nub.face('mmf', 'shut');
    sounds.mmmm(1.2);
    nub.bend(500, k => ({ rot: Math.sin(k * Math.PI * 8) * 7 }));
  }

  // The paws slip off, Nub squeaks like a balloon, and one ray punches through the cloud.
  secondPoke() {
    const { party, kit } = this;
    const { nub, weather, scene } = party;
    this.strain(150);
    nub.leak = 0.35;
    nub.face('oh', 'wide', true);
    party.sounds.squeal();
    nub.sprite.react(500, k => planted(98, { sy: 1 + 0.14 * Math.sin(k * Math.PI), rot: Math.sin(k * 40) * 2 }), 'settle');
    this.tremble = kit.frame((dt, t) => { nub.sprite.idle.rot = Math.sin(t * 0.06) * 1.3; });
    this.beam = kit.stage.add(`<path fill="${kit.color.sun.light}"/><ellipse fill="${kit.color.ocean.light}"/>`, { layer: 'back', opacity: 0 });
    this.beam.el.setAttribute('pointer-events', 'none');
    this.aimBeam();
    this.beam.to({ opacity: 0.75 }, 200);
    weather.cloud.shake();
    scene.lighten(0.35);
    kit.sfx('sparkle');
  }

  aimBeam() {
    const { nub, weather } = this.party;
    const { cloud, hole: x } = spots(this.kit);
    const top = cloud.storm.y + 20;
    const p = nub.cheekSpot;
    this.beam.find('path').setAttribute('d', `M${p.x - 44} ${p.y}L${x - 74} ${top}H${x + 74}L${p.x + 44} ${p.y}Z`);
    const hole = this.beam.find('ellipse');
    Object.entries({ cx: x, cy: top, rx: 92, ry: 38 }).forEach(([k, v]) => hole.setAttribute(k, v));
    weather.beam = { x, r: 90 };
  }

  thirdPoke() { this.popped(); }

  // --- 3. PTOOOO! ---
  async sunComesOut() {
    const { party, kit } = this;
    const { nub, weather, sounds } = party;
    weather.hold(true);
    kit.say(' '); // cuts off a line that is still being spoken
    nub.relax();
    nub.face('mmf', 'wide', true);
    nub.leak = 0;
    await kit.wait(350);
    this.tremble();
    nub.sprite.idle.rot = 0;
    sounds.bigPtoo();
    party.loud();
    this.sun = kit.stage.add(`<g class="rays">${sunRays(kit)}</g><g class="face">${sun(kit, 'asleep')}</g>`, { ...nub.cheekSpot, scale: 0.5, layer: 'front' });
    this.sun.el.setAttribute('pointer-events', 'none');
    this.spinRays();
    nub.deflate();
    nub.face('oh', 'crossed');
    this.twirlNub();
    const { beam } = this;
    this.beam = null;
    beam.to({ opacity: 0 }, 300).then(() => beam.remove());
    party.siblings.forEach(s => { s.restArms(); s.show('oh', 'wide', 1500); });
    await flight(kit, this.sun, () => ({ ...spots(kit).bonk, scale: spots(kit).sun.scale }), { ms: 400, height: 0, grow: k => 1 - (1 - k) ** 3 });
    this.bonk();
    await flight(kit, this.sun, () => spots(kit).sun, { ms: 1000, height: -60, spin: -360 });
    this.landed = true;
    party.crumpet.body.el.before(this.sun.el);
    this.sun.el.removeAttribute('pointer-events');
    this.sun.squash();
    kit.tap(this.sun, () => { this.tickleSun(); }, { hit: 130 });
    this.sun.float(6, 3800);
  }

  bonk() {
    const { party, kit } = this;
    const { x, y } = spots(kit).bonk;
    kit.sfx('thud', { pitch: 0.8 });
    kit.sfx('boing', { pitch: 0.6 });
    kit.ring(x, y - 110);
    kit.puff(x, y - 120, { n: 14 });
    this.sun.squash();
    party.weather.vanish();
    party.weather.beam = null;
    party.weather.bonked();
    party.scene.dim(0, 900);
  }

  twirlNub() {
    const { nub } = this.party;
    nub.sprite.react(1000, k => ({ rot: -720 * (1 - (1 - k) ** 2), y: -46 * Math.sin(k * Math.PI) }), 'settle')
      .then(() => { nub.bend(500, k => ({ rot: Math.sin(k * Math.PI * 5) * 14 * (1 - k) })); nub.relax(); });
  }

  spinRays() {
    const rays = this.sun.find('.rays');
    this.rayBoost = 0;
    this.kit.frame((dt, t) => {
      this.rayBoost = Math.max(0, this.rayBoost - dt / 600);
      rays.setAttribute('transform', `rotate(${(t / 90) % 360}) scale(${1 + Math.sin(t / 500) * 0.03 + this.rayBoost * 0.16})`);
    });
  }

  sunFace(mood) { this.sun.find('.face').innerHTML = sun(this.kit, mood); }

  // --- 4. everything dries ---
  async everythingDries() {
    const { party, kit } = this;
    const { scene, nub, sounds } = party;
    this.sunFace('yawn');
    sounds.aaah();
    kit.after(420, () => { this.sunFace('beam'); this.rayBoost = 1; sounds.sunrise(); });
    scene.brighten(1500);
    scene.growPuddles(0.001);
    scene.openAll(nub.sprite);
    kit.say(LINES.sun);
    kit.say(LINES.why, { queue: true });
    party.onTable.forEach((t, i) => kit.after(300 + i * 130, () => { this.steamOff(t.sprite); t.droop(false); t.hop(16); }));
    party.siblings.forEach((s, i) => kit.after(450 + i * 160, () => { this.steamOff({ x: s.sprite.x, y: s.sprite.y - 60 }); s.cheerful = true; s.look(0, 0); s.show('laugh', 'happy', 900); s.hop(30); }));
    kit.after(900, () => this.steamOff({ x: party.crumpet.body.x - 90, y: party.crumpet.body.y - 60 }));
    this.freePlay = true;
    party.siblings.forEach(s => { s.warm = false; s.restArms(); });
    this.shiver();
    await kit.wait(1500);
  }

  steamOff({ x, y }) {
    [-22, 20].forEach((dx, i) => {
      const s = this.kit.stage.add(steam(this.kit), { x: x + dx, y: y - 40, scale: 0.6, layer: 'front' });
      s.el.setAttribute('pointer-events', 'none');
      s.to({ y: y - 170 - i * 24, scale: 1.4, opacity: 0 }, 1100 + i * 150).then(() => s.remove());
    });
  }

  // Mr. Crumpet has not noticed yet.
  shiver() {
    const { crumpet } = this.party;
    crumpet.look('oh', 'old');
    this.stopShiver = this.kit.every(620, () => crumpet.head.react(420, k => ({ x: Math.sin(k * Math.PI * 10) * 4 * (1 - k) }), 'settle'));
  }

  // --- 5. clonk, toot, splat, brring ---
  async lateGuests() {
    const { party, kit } = this;
    const lost = Object.values(party.things).filter(t => t.at === 'away');
    [...party.row, party.nub].forEach((who, i) => kit.after(300 * i, () => lost[i] && this.landOn(lost[i], who)));
    await kit.wait(2700);
    this.stopShiver();
    const { crumpet } = party;
    crumpet.springs.flower.kick(12);
    crumpet.springs.specs.kick(-500);
    crumpet.begin();
    crumpet.look('oh', 'wide');
    crumpet.pose({ y: -34, rot: -20 }, 420);
    party.sounds.aaah();
    kit.after(200, () => party.sounds.mumble());
    kit.after(900, () => { crumpet.look('laugh', 'happy'); });
    kit.after(1500, () => crumpet.rest());
    await kit.wait(1500);
  }

  async landOn(thing, who) {
    const { kit } = this;
    const small = who === this.party.nub;
    const seat = small ? { x: 0, y: -98, scale: 0.72, rot: -7 } : { x: 0, y: -who.shape.h - (who.who === 'twig' ? 62 : 46), scale: 0.86, rot: this.kit.pick([-8, 7]) };
    const s = who.sprite;
    const goal = () => ({ x: s.x + seat.x * s.scale, y: s.y + seat.y * s.scale, scale: seat.scale * s.scale, rot: seat.rot });
    thing.droop(false);
    thing.appear({ x: goal().x, y: kit.stage.view.y - 120, scale: goal().scale, rot: 40 });
    await thing.fly(goal, { ms: 460, height: 0, grow: () => 1 });
    thing.ride(s.artEl, seat, 'hat');
    thing.noise();
    who.bend(420, k => { const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.22; return { sx: 1 + a, sy: 1 - a }; });
    who.hat = thing;
    if (!small) who.show('laugh', 'crossed', 700);
  }

  honk(thing) {
    thing.sprite.pop();
    thing.noise();
    return true;
  }

  pokeSibling(sib) {
    if (this.step < 3) {
      if (this.watching.has(sib)) this.kit.after(480, () => this.watchNub(sib));
      return false;
    }
    if (!sib.hat) return false;
    sib.hop(26);
    sib.show('laugh', 'happy', 600);
    this.kit.sfx('giggle', { pitch: sib.pitch });
    return this.honk(sib.hat);
  }

  // --- 6. free play ---
  tickleSun() {
    this.rayBoost = 1;
    this.sun.wiggle();
    this.kit.sfx('giggle', { pitch: 0.8 });
    this.sunFace('giggle');
    const mine = (this.sunBusy = {});
    this.kit.after(650, () => {
      if (this.sunBusy !== mine) return;
      this.sunBusy = null;
      this.sunFace('beam');
    });
  }

  // Thin, proud, and nothing to hide any more: chest puff, saggy flap, giggle.
  pokeSkinny() {
    const { nub, sounds } = this.party;
    if (!this.landed) {
      nub.bend(500, k => ({ rot: Math.sin(k * Math.PI * 6) * 16 * (1 - k) }));
      this.kit.sfx('squeak');
      return true;
    }
    const mine = (nub.act = {});
    const answer = this.answers++ % 3;
    if (answer === 0) {
      nub.face('grin', 'shut');
      this.kit.sfx('squeak', { pitch: 0.8 });
      nub.bend(520, k => ({ sy: 1 + 0.16 * Math.sin(k * Math.PI), sx: 1 + 0.12 * Math.sin(k * Math.PI), rot: -7 * Math.sin(k * Math.PI) }));
    } else if (answer === 1) {
      nub.face('raspberry', 'crossed');
      sounds.raspberry(1.3);
      nub.flap.react(520, k => ({ rot: Math.sin(k * 44) * 22 * (1 - k), sy: 1 + Math.sin(k * 36) * 0.2 * (1 - k) }), 'settle');
    } else {
      nub.face('laugh', 'happy');
      this.kit.sfx('giggle', { pitch: 1.5 });
      nub.bounce(34);
    }
    this.kit.after(560, () => { if (nub.act === mine) nub.relax(); });
    return true;
  }

  // --- 7. the other cheek ---
  async otherCheek() {
    const { party, kit } = this;
    const { nub } = party;
    const f = fur(kit, 'nub');
    this.bump = kit.stage.add(`<circle r="75" fill="transparent"/><circle r="38" fill="${f.skinShade}"/><circle cx="-2" cy="-3" r="34" fill="${f.skin}"/><g transform="scale(.82)" opacity=".92">${SHIMMER[this.encoreName](kit)}</g>
      <path d="M-22-12Q-18-24-6-27" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`, { x: -52, y: 16, scale: 0.1, parent: nub.sprite });
    nub.sprite.artEl.insertBefore(this.bump.el, nub.muzzle.el);
    this.bump.to({ scale: 1 }, 600, 'elastic');
    this.bump.breathe(0.06, 1100);
    kit.sfx('slide', { pitch: 1.2, vol: 0.6 });
    kit.sfx('sparkle');
    this.bumpAt = party.now;
    nub.glance();
    kit.instruction(LINES.otherCheek);
    const twinkle = kit.every(700, () => { const p = this.bump.center(); if (!this.hicced) kit.sparkle(p.x, p.y, { n: 4 }); });
    kit.after(12000, () => this.hic());
    await new Promise(resolve => { this.opened = resolve; });
    twinkle();
    await this.showEncore();
  }

  // Too early: almost a hic. The bump is seen and the question heard before the answer comes.
  pokeBump() {
    const { party, kit } = this;
    const { nub } = party;
    if (party.now - this.bumpAt >= 1500) {
      this.hic();
      return true;
    }
    this.bump.squash();
    kit.sfx('squeak', { pitch: 1.2 });
    nub.face('mmf', 'wide');
    nub.bounce(14, 300);
    this.holdBump(500);
    return true;
  }

  holdBump(ms) {
    const { nub } = this.party;
    const mine = (nub.act = {});
    nub.guard = { l: { x: -62, y: 34 }, r: { x: -20, y: 46 } };
    if (ms) this.kit.after(ms, () => { if (nub.act === mine) { nub.guard = null; nub.relax(); } });
  }

  hic() {
    if (this.hicced) return;
    this.hicced = true;
    this.opened();
  }

  async showEncore() {
    const { party, kit } = this;
    const { nub, sounds } = party;
    nub.act = {};
    nub.guard = null;
    nub.face('mmf', 'wide', true);
    this.bump.to({ scale: 1.5 }, 380, 'back');
    sounds.stretch(1.3);
    await kit.wait(400);
    sounds.hic(1.1);
    sounds.ptoo(1.4);
    nub.face('oh', 'wide');
    nub.bounce(30, 400);
    this.bump.to({ scale: 0.3 }, 200);
    this.encore = kit.stage.add(ENCORES[this.encoreName](kit), { ...nub.mouthSpot, scale: 0.1, layer: 'front' });
    kit.tap(this.encore, () => { kit.sfx('giggle', { pitch: 1.3 }); this.encore.wiggle(); }, { hit: 75 });
    party.siblings.forEach(s => { s.lookAt(spots(kit).encore); s.show('oh', 'wide', 1900); });
    party.crumpet.twitch();
    if (this.encoreName === 'star') await this.lapOfHonour();
    else await flight(kit, this.encore, () => spots(kit).encore, { ms: 460, height: 130, spin: 360, grow: k => 1 - (1 - k) ** 3 });
    this.encoreOut = true;
    this.encore.squash();
    kit.sparkle(this.encore.x, this.encore.y, { n: 14 });
    await kit.wait(1200);
    this.encoreOut = false;
    await this.slurpBack();
  }

  lapOfHonour() {
    const { kit } = this;
    const from = { x: this.encore.x, y: this.encore.y };
    kit.sfx('slide', { pitch: 1.4 });
    return kit.tween(900, k => {
      const { w, h } = kit.stage, to = spots(kit).encore;
      const a = k * Math.PI * 2 + 0.6;
      const loop = { x: w / 2 + Math.cos(a) * w * 0.4, y: h * 0.42 + Math.sin(a) * h * 0.3 };
      const p = k < 0.2 ? { x: lerp(from.x, loop.x, k * 5), y: lerp(from.y, loop.y, k * 5) } : k > 0.8 ? { x: lerp(loop.x, to.x, k * 5 - 4), y: lerp(loop.y, to.y, k * 5 - 4) } : loop;
      this.encore.set({ ...p, scale: Math.min(1, k * 6) });
      if (kit.chance(0.4)) kit.sparkle(p.x, p.y, { n: 2, color: kit.color.sun.light });
    }, 'linear');
  }

  // Straight back in. "Mm-mm!"
  async slurpBack() {
    const { party, kit } = this;
    const { nub, sounds } = party;
    nub.face('gape', 'wide');
    sounds.slurp(1.4);
    await flight(kit, this.encore, () => ({ ...nub.mouthSpot, scale: 0.1 }), { ms: 480, height: 60, spin: -200, grow: k => k * k });
    this.encore.remove();
    this.bump.to({ scale: 1.15 }, 380, 'elastic');
    kit.sfx('pop', { pitch: 1.3 });
    nub.face('mmf', 'shut');
    this.holdBump(0);
    nub.bend(640, k => ({ rot: Math.sin(k * Math.PI * 6) * 10 * (1 - k * 0.5) }));
    kit.after(120, () => sounds.mmmm(1.1));
    kit.say(LINES.encore[this.encoreName]);
    party.siblings.forEach(s => s.show('laugh', 'happy', 1500));
    await kit.wait(1500);
  }
}
