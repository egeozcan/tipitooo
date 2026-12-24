// The flight. How he flies comes from what is in him, and over every roof he does one stunt:
// the child's five layers, in the order they went in.
import { Neighbour } from './neighbour.js';
import { Puppet } from './puppet.js';
import { farTown, roofArt } from './finale-art.js';
import { PARCELS, parcelArt } from './parcel-art.js';
import { LINES } from './lines.js';
import { lerp, until } from './motion.js';
import { show, OFFSTAGE } from './shapes.js';

const ROOF_GAP = 640;
const ROOF_MS = 2300;
const FIGURE = { cat: [40, -72, 1], mouse: [40, -78, 1], frog: [40, -100, 1], badger: [40, -104, 1], hippo: [40, -96, 0.9] };
const PLAIN_WING = 74;
const SCALE = 1.15;

export async function flight(town) {
  const flight = new Flight(town);
  flight.takeOff();
  await flight.overTheRoofs();
  await hitchhikers(town, flight.extra);
}

class Flight {
  constructor(town) {
    const { kit, bernard, order } = town;
    Object.assign(this, { town, kit, b: bernard, order, over: -1, done: new Set(), stunting: false });
    // What a stunt adds to the way he flies anyway; up: how far he has left the street behind.
    this.extra = new Puppet(kit, { x: 0, y: 0, roll: 0, size: 1, wing: 1, sink: 0, up: 0 });
    Object.assign(this, { scroll: -ROOF_GAP * 0.55, speed: 0, wingBeat: 0, bob: 0, loop: 0, nextPuff: 0, nextLoop: 1800, nextBuzz: 0 });
    leaveTown(town);
    this.backdrop = new Backdrop(town);
    this.roofs = town.stops = order.map((_, i) => new Roof(town, i));
  }

  takeOff() {
    const { town, kit, b, extra } = this;
    this.from = b.middle();
    b.set({ dx: 0, lift: 0, nod: 0, lookY: 0, turn: 0.5 });
    b.mood('bliss');
    b.effect = null;
    b.activity = 'flying';
    b.k = () => SCALE;
    b.anchor = () => this.place().x;
    b.ground = () => this.place().y + (b.pose.leg + 85) * b.pose.size * b.pose.sqy * SCALE;
    b.to({ leg: 40, reach: -16, kink: -14, cap: 0 }, 600);
    show(b.shadow.el, false);
    extra.to({ up: 1 }, 1300, 'inOut');
    kit.tween(1200, q => { this.speed = q; }, 'in');
    kit.frame((dt, t) => this.step(dt, t));
    this.invitePigeons();
    town.onTouch = pt => this.touched(pt);
    // Every touch goes through to the sky.
    [b, ...town.pigeons.all].forEach(who => who.sprite.el.setAttribute('pointer-events', 'none'));
    town.move = () => (this.due() ? { tap: { x: kit.stage.w / 2, y: kit.stage.h / 2 } } : null);
    kit.after(1000, () => town.talk.task(LINES.flying));
  }

  // Where he is right now, in stage units.
  place() {
    const { x, y } = this.town.layout.flight, e = this.extra.pose, { jelly } = this.town.counts;
    const bobbing = Math.sin(this.bob) * (10 + 24 * jelly) * Math.min(1, e.up);
    return { x: lerp(this.from.x, x, e.up) + e.x, y: lerp(this.from.y, y, e.up) + e.y + e.sink + bobbing };
  }

  step(dt, t) {
    this.scroll += (dt * this.speed * ROOF_GAP) / ROOF_MS;
    this.cruise(dt, t);
    this.leaveTraces(dt, t);
    this.backdrop.step(this.scroll, Math.min(1, this.extra.pose.up));
    this.roofs.forEach(r => r.step(dt, t, this.scroll));
  }

  // All carrot is an albatross, all blueberry a bumblebee.
  cruise(dt, t) {
    const { carrot, blueberry, jelly } = this.town.counts;
    const p = this.b.pose, e = this.extra.pose;
    const flaps = (1.6 + 1.4 * blueberry) * (e.sink ? 1.5 : 1) * (e.wing > 1.1 ? 0.35 : 1);
    this.wingBeat += (dt / 1000) * flaps * Math.PI * 2;
    this.bob += dt / (jelly ? 230 + 60 / jelly : 420);
    p.wingL = p.wingR = 82 + Math.sin(this.wingBeat) * 46;
    p.wingLen = lerp(p.wingLen, ((60 + 60 * carrot) / PLAIN_WING) * e.wing, Math.min(1, dt / 160));
    p.size = lerp(p.size, 0.95 * 0.86 ** blueberry * e.size, Math.min(1, dt / 120));
    p.sqy = 1 + Math.cos(this.bob) * 0.05 * Math.min(3, jelly);
    p.roll = 14 * Math.min(1, e.up) + Math.sin(t / 700) * 4 + this.loop + e.roll;
  }

  // Puffs and lazy loops of cream, the boing of jelly, the buzz of a lot of blueberries.
  leaveTraces(dt, t) {
    const { kit, b, stunting } = this;
    const { blueberry, jelly, cream } = this.town.counts;
    const low = Math.sin(this.bob) > 0.96;
    if (jelly && low && !this.wasLow && !stunting) kit.sfx('boing', { pitch: 0.9 + jelly * 0.1, vol: 0.18 });
    this.wasLow = low;
    if (blueberry > 2 && t > this.nextBuzz) {
      this.nextBuzz = t + 340;
      kit.sfx('hum', { pitch: 1.6 + Math.sin(t / 300) * 0.2, vol: 0.12 });
    }
    if (!cream) return;
    if (t > this.nextPuff) {
      this.nextPuff = t + 900 / cream;
      const p = b.spot(-40, 70);
      kit.puff(p.x, p.y, { n: 3 });
    }
    this.nextLoop -= dt;
    if (this.nextLoop > 0 || stunting) return;
    this.nextLoop = 7000 / cream;
    kit.tween(1500, q => { this.loop = q * 360; }, 'inOut').then(() => { this.loop = 0; });
  }

  // They start ahead of him, then they are beside him, and then behind and out of breath.
  invitePigeons() {
    const { town, kit, b } = this;
    const { layout, pigeons } = town;
    b.sprite.front();
    let behind = 0;
    kit.tween(ROOF_MS * 5, (_, q) => { behind = q; }, 'linear');
    pigeons.all.forEach((p, i) => {
      const beside = () => ({ x: layout.flight.x + lerp(330, -330, behind) + i * 62 - 60, y: layout.flight.y - 165 + i * 62 + Math.sin(town.now / 260 + i * 2) * 14 });
      p.flyTo(beside, 1200, { near: 0.8 }).then(() => { p.pose.flap = 1; });
    });
    kit.after(ROOF_MS * 3, () => pigeons.all.forEach(p => p.to({ beak: 1 }, 300)));
  }

  async overTheRoofs() {
    const { kit, order, roofs, done } = this;
    await kit.wait(1100);
    for (let i = 0; i < order.length; i++) {
      this.over = i;
      roofs[i].greet();
      await Promise.race([kit.wait(ROOF_MS * 0.5), until(kit, () => done.has(i))]);
      this.stunt(i);
      await until(kit, () => this.scroll > ROOF_GAP * (i + 0.62) && !this.stunting);
    }
    this.over = order.length;
  }

  // One for every roof, in the order the child filled the glass.
  async stunt(i) {
    const { town, b, extra, done, order } = this;
    if (this.stunting || done.has(i)) return;
    done.add(i);
    this.stunting = true;
    b.mood('wide');
    await STUNTS[order[i]]({ town, b, extra, roof: this.roofs[i], layout: town.layout });
    b.mood('bliss');
    this.stunting = false;
  }

  // Is there a roof below that has not seen its stunt yet?
  due() {
    return this.over >= 0 && this.over < this.order.length && !this.done.has(this.over);
  }

  touched(pt) {
    const { kit, extra } = this;
    if (this.due()) {
      this.stunt(this.over);
      return true;
    }
    kit.note(kit.pick(['C5', 'E5', 'G5', 'A5', 'C6']), { type: 'bell', ms: 160, vol: 0.35 });
    kit.sfx('whoosh', { pitch: 1.4, vol: 0.25 });
    kit.sparkle(pt.x, pt.y, { n: 5 });
    if (!extra.owner.wing) extra.wobble('wing', 0.35, 420, 1);
    return true;
  }
}

// Street, cart and glass sink out of the picture.
function leaveTown({ kit, layout, scenery, shelf, glass, row, stops: windows }) {
  let drop = 0;
  const sinking = place => () => { const p = place(); return { ...p, y: p.y + drop }; };
  glass.spot = sinking(glass.spot);
  windows.forEach(w => { w.spot = sinking(w.spot.bind(w)); });
  shelf.snacks.forEach(s => { s.tap.off(); s.drag.off(); });
  const ground = scenery.find('ground');
  const follow = kit.frame(() => {
    ground.setAttribute('transform', `translate(0 ${layout.ground + drop})`);
    scenery.cart.set({ y: drop });
    scenery.wire.set({ y: drop });
    row.house.set({ y: layout.finale.windowY + drop });
    shelf.snacks.forEach(s => s.sprite.set({ y: s.drag.home.y + drop }));
  });
  kit.tween(1300, k => { drop = k * 1500; }, 'in').then(() => {
    follow();
    row.follow();
    row.house.remove();
    windows.forEach(w => w.remove());
    glass.count = 0;
    [ground, scenery.cart.el, scenery.wire.el, ...shelf.snacks.map(s => s.sprite.el)].forEach(el => show(el, false));
  });
}

class Backdrop {
  constructor(town) {
    this.town = town;
    this.sprite = town.kit.stage.add(farTown(town.kit), { layer: 'back', x: OFFSTAGE });
    this.sprite.el.setAttribute('pointer-events', 'none');
    this.far = this.sprite.find('.far-a');
    this.near = this.sprite.find('.far-b');
  }

  step(scroll, up) {
    this.sprite.set({ x: this.town.kit.pos(420, 160), y: this.town.layout.flight.roof - 60 + (1 - up) * 900 });
    this.far.setAttribute('transform', `translate(${(-(scroll * 0.12) % 900).toFixed(1)} 0)`);
    this.near.setAttribute('transform', `translate(${(-(scroll * 0.3) % 900).toFixed(1)} 0)`);
  }
}

class Roof {
  constructor(town, i) {
    const { kit } = town;
    const kind = ['cat', 'mouse', 'frog', 'badger', 'hippo'][i];
    Object.assign(this, { town, i, kind, index: i, bump: 0 });
    this.sprite = kit.stage.add(roofArt(kit, i, kind), { layer: 'back', x: OFFSTAGE, y: 640 });
    this.sprite.el.setAttribute('pointer-events', 'none');
    this.main = new Neighbour(kit, kind, this.sprite.find('.n-figure'));
    const [x, y, s] = FIGURE[kind];
    this.main.scale *= kind === 'mouse' ? 1.9 : 1.15 * s;
    this.at = { x, y };
    this.people = [this.main];
    this.giftEl = this.sprite.find('.n-gift');
    if (kind === 'hippo') return;
    this.gift = town.gifts[kind] || kit.pick(PARCELS.filter(p => !Object.values(town.gifts).includes(p)));
    this.giftEl.innerHTML = parcelArt(kit, this.gift);
  }

  // Five roofs take turns for ever.
  step(dt, t, scroll) {
    const { layout } = this.town;
    const far = this.i * ROOF_GAP - scroll + ROOF_GAP * 0.35;
    const span = ROOF_GAP * 5;
    const x = ((((far + ROOF_GAP * 1.6) % span) + span) % span) - ROOF_GAP * 1.6;
    this.offset = x; // from Bernard
    this.sprite.set({ x: layout.flight.x + x, y: layout.flight.roof + this.bump * 40 });
    this.main.host.setAttribute('transform', `translate(${this.at.x} ${(this.at.y - Math.abs(Math.sin(t / 190)) * 14 - Math.max(0, -this.bump) * 70).toFixed(1)})`);
    this.main.attitude = 'wave';
    this.main.step(dt, t);
    this.giftEl.setAttribute('transform', `translate(${this.at.x + 108} -34) rotate(${(Math.sin(t / 150) * 8).toFixed(1)}) scale(.62)`);
  }

  landed() {}

  greet() {
    const { kit, sounds } = this.town;
    if (this.kind === 'hippo') {
      [0, 160, 320, 700, 860].forEach((ms, i) => kit.after(ms, () => kit.sfx('squeak', { pitch: 0.6 + (i % 2) * 0.15, vol: 0.6 })));
      return;
    }
    sounds.parcel(this.gift, 0.6);
    kit.after(700, () => sounds.parcel(this.gift, 0.35));
  }
}

const STUNTS = {
  async carrot({ town: { kit }, extra }) {
    kit.sfx('whoosh', { pitch: 0.6, vol: 1.2 });
    extra.to({ wing: 1.5 }, 260, 'back');
    await extra.to({ y: 40 }, 260);
    kit.after(200, () => kit.sfx('whoosh', { pitch: 0.5, vol: 1 }));
    await extra.to({ y: -150 }, 560);
    extra.to({ wing: 1 }, 400);
    await extra.to({ y: 0 }, 480, 'inOut');
  },
  async blueberry({ town: { kit, sounds }, extra, b }) {
    extra.to({ size: 0.6 }, 160, 'back');
    const m = b.middle();
    kit.ring(m.x + 90, m.y, { color: '#ffffff' });
    kit.after(220, () => kit.ring(m.x + 90, m.y, { color: kit.color.stone.light }));
    [0, 330, 660].forEach(ms => kit.after(ms, sounds.buzz));
    await kit.tween(1000, q => {
      const a = q * Math.PI * 4;
      extra.pose.x = Math.sin(a) * 90;
      extra.pose.y = -90 + Math.cos(a) * 90;
      extra.pose.roll = q * 720;
    }, 'linear');
    extra.set({ x: 0, y: 0, roll: 0 });
    await extra.to({ size: 1 }, 220, 'back');
  },
  async jelly({ town: { kit }, extra, b, roof, layout }) {
    const down = layout.flight.roof - layout.flight.y - 120;
    // Onto the ridge, which has moved on a little by the time he gets there.
    const ridge = Math.max(-230, Math.min(330, roof.offset - 0.3 * (ROOF_GAP / ROOF_MS) * 1000 - 40));
    extra.to({ x: ridge }, 300, 'linear');
    await extra.to({ y: down }, 300, 'in');
    kit.sfx('boing', { pitch: 0.7, vol: 1.2 });
    kit.sfx('thud', { vol: 0.5 });
    b.squish(0.4, 420);
    roof.bump = 1;
    kit.tween(700, k => { roof.bump = Math.cos(k * Math.PI * 3) * (1 - k); }, 'linear');
    const p = b.middle();
    kit.puff(p.x, p.y + 90, { n: 10 });
    extra.to({ x: 0 }, 840, 'inOut');
    await extra.to({ y: -layout.flight.y + 120 }, 420);
    kit.sfx('boing', { pitch: 1.4, vol: 0.6 });
    await extra.to({ y: 0 }, 420, 'inOut');
  },
  async cream({ town: { kit, sounds }, extra, b }) {
    sounds.motif('cream');
    const m = b.middle();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      kit.after(i * 120, () => kit.puff(m.x + Math.cos(a) * 120, m.y - 20 + Math.sin(a) * 120, { n: 5 }));
    }
    extra.to({ y: -40 }, 500, 'inOut').then(() => extra.to({ y: 0 }, 500, 'inOut'));
    await extra.to({ roll: -360 }, 1100, 'inOut');
    extra.set({ roll: 0 });
  },
};

// Tok, tok, tok. They have had enough, and he can carry them.
async function hitchhikers(town, extra) {
  const { kit, pigeons, bernard: b, talk } = town;
  town.move = () => null;
  kit.after(500, () => talk.say(LINES.end));
  for (const [i, p] of [pigeons.big, pigeons.all[1], pigeons.small].entries()) {
    const seat = () => {
      const s = b.spot([-66, -104, -40][i], [-58, -20, -104][i]);
      return { x: s.x, y: s.y + 6 };
    };
    p.sprite.front();
    await p.flyTo(seat, 520, { near: 0.8, arc: 60 });
    p.set({ flap: 0, beak: 0 });
    kit.sfx('tap', { pitch: 0.7, vol: 1 });
    b.squish(0.12);
    b.mood(i === 1 ? 'oh' : 'bliss');
    extra.to({ sink: 25 * (i + 1) }, 320, 'back');
    await kit.wait(200);
  }
  b.mood('bliss');
  await kit.wait(1100);
}
