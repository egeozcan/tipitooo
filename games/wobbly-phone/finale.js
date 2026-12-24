// The finale: untangle Trudy, turn the rope, put on eight wellies, jump far too high, and see who
// comes down.
import { Crank } from './crank.js';
import { Rope } from './rope.js';
import { ROPE } from './layout.js';
import { ROUND_TONES } from './world.js';
import { CAST } from './rounds.js';
import { bobbin } from './art-trudy.js';
import { cordMarkup } from './art-cord.js';
import { guess, thoughtBubble } from './art-things.js';
import { Strips } from './bend.js';
import { landInAHeap } from './heap.js';
import { LINES } from './lines.js';

const STAMPS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
const LEG_ORDER = ['midL', 'lowL', 'legL', 'earL', 'earR', 'legR', 'lowR', 'hold'];

export async function playFinale(world) {
  const { kit } = world;
  kit.progress(4, 5);
  const party = new Party(world);
  await party.open();
  await party.unwind();
  await party.remember();
  await party.hopIn();
  await party.wellies();
  await party.skipThree();
  await party.flyOff();
  await landInAHeap(world, party);
}

class Party {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    this.jumpers = [];
    this.order = this.shuffled();
  }

  // Who hops in when; the last one sits on Trudy's head, never the same as last time.
  shuffled() {
    const { kit } = this;
    const sat = kit.load('sitter', null);
    const sitter = kit.pick(CAST.filter(id => id !== sat));
    kit.save('sitter', sitter);
    return [...kit.shuffle(CAST.filter(id => id !== sitter)), sitter];
  }

  async open() {
    const { kit, world } = this;
    const { trudy, phone, scenery, friends, space } = world;
    phone.setLive(false);
    phone.quiet = false;
    world.move = () => null;
    world.foldSigns?.();
    CAST.forEach((id, i) => friends[id].hop(() => space.place('waiting', i), 480, 150).then(() => friends[id].face('idle')));
    trudy.sideways = true;
    trudy.sprite.back();
    trudy.clearCoils();
    trudy.dropShells();
    this.bobbin = kit.stage.add(bobbin(kit, ROUND_TONES.map(t => kit.color[t])), { parent: trudy.sprite.find('.coils') });
    trudy.sprite.find('.mouth').style.display = 'none';
    trudy.setEyes('wide');
    kit.instruction(LINES.tangled);
    await Promise.all([scenery.lookFromSide(500), trudy.hop(() => space.place('skipper'), 460, 120)]);
    this.crank = new Crank(world, turned => this.onTurn?.(turned));
    phone.body.go(phone.onSand, 260, { height: 60 });
    this.tangleEnd = this.looseEnd();
    world.move = () => (this.crank.live && this.onTurn ? { path: this.crank.path(this.turnsLeft) } : null);
  }

  // The loose end of the tangle, from Trudy to Ding.
  looseEnd() {
    const { kit, world: { trudy, phone } } = this;
    const s = kit.stage.add('', { layer: 'back' });
    s.el.style.pointerEvents = 'none';
    const stop = kit.frame(() => {
      const a = { x: trudy.x + 60 * trudy.sprite.scale, y: trudy.y + 40 * trudy.sprite.scale }, b = phone.body.center();
      s.art(cordMarkup(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + b.x) / 2).toFixed(1)} ${(Math.max(a.y, b.y) + 60).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`, kit.color.leaf, 0.85));
    });
    return { remove: () => { stop(); s.remove(); } };
  }

  // --- 1. she is wound up like a bobbin, and every half turn a colour flies off ---

  unwind() {
    const { kit, world: { trudy } } = this;
    const eyes = trudy.sprite.find('.eyes');
    let spun = 0, off = 0;
    this.crank.total = 0;
    this.turnsLeft = 2;
    return new Promise(done => {
      this.onTurn = turned => {
        spun += turned;
        this.turnsLeft = Math.ceil(2 - spun);
        const a = spun * 2 * Math.PI;
        // Her eyes go round with the cord: across, behind, and back again.
        eyes.setAttribute('transform', `translate(${(Math.sin(a) * 74).toFixed(1)} 0) scale(${Math.max(0.12, Math.abs(Math.cos(a))).toFixed(2)} 1)`);
        eyes.setAttribute('opacity', Math.cos(a) < -0.05 ? 0 : 1);
        this.bobbin.findAll('.coils, .shine').forEach(el => el.setAttribute('stroke-dashoffset', (-spun * 420).toFixed(0)));
        while (off < 4 && spun >= (off + 1) / 2) this.unwrap(off++);
        if (off < 4) return;
        this.onTurn = null;
        eyes.removeAttribute('transform');
        eyes.setAttribute('opacity', 1);
        this.free().then(done);
      };
    });
  }

  unwrap(i) {
    const { kit, world: { trudy } } = this;
    const tone = kit.color[ROUND_TONES[i]];
    this.bobbin.find(`.wrap${i}`).replaceChildren();
    trudy.sprite.squash();
    kit.sfx('whoosh', { pitch: 1 + i * 0.12 });
    kit.sfx('pluck', { pitch: 0.8 + i * 0.2, vol: 0.7 });
    const side = i % 2 ? 1 : -1;
    const strand = kit.stage.add(cordMarkup('M-90 20Q-40-40 0 0T90-10', tone), { ...trudy.center(), scale: 0.7, layer: 'front' });
    strand.el.style.pointerEvents = 'none';
    strand.to({ x: trudy.x + side * 330, y: trudy.y - 260, rot: side * 400, opacity: 0 }, 620).then(() => strand.remove());
  }

  async free() {
    const { kit, world } = this;
    const { trudy } = world;
    kit.sfx('pop', { pitch: 0.8 });
    kit.sparkle(trudy.x, trudy.y, { n: 16 });
    this.bobbin.remove();
    this.tangleEnd.remove();
    trudy.sprite.find('.mouth').style.display = '';
    trudy.setEyes('dizzy');
    trudy.hush('small');
    trudy.bend('curl', 500);
    trudy.lean({ rot: 12 }, 150).then(() => trudy.lean({ rot: -10 }, 250)).then(() => trudy.lean({ rot: 0 }, 300, 'back'));
    this.rope = new Rope(world);
    await this.rope.rise();
  }

  // --- 2. at last she remembers ---

  async remember() {
    const { kit, world: { trudy, space } } = this;
    const where = () => space.place('thought');
    const bubble = kit.stage.add(thoughtBubble(kit, `<g transform="translate(2 4) scale(.7)">${guess(kit, 'rope')}</g>`), { ...where(), scale: 0, layer: 'front' });
    bubble.el.style.pointerEvents = 'none';
    const stop = kit.onLayout(() => bubble.set(where()));
    bubble.to({ scale: 1.7 }, 420, 'back');
    trudy.setEyes('wide');
    trudy.hush('grin');
    trudy.setPose('up');
    kit.sfx('sparkle');
    kit.say(LINES.skipping);
    trudy.hop(trudy.where, 380, 60);
    await kit.wait(1450);
    bubble.to({ scale: 0 }, 220, 'in').then(() => { stop(); bubble.remove(); });
    trudy.setPose('rest');
    trudy.setEyes();
    await kit.wait(250);
  }

  // --- 3. big circles, and a friend hops in on every turn ---

  hopIn() {
    const { kit, world: { trudy, friends, space } } = this;
    this.jumpers = [{ who: trudy, height: 25, trudy: true }];
    this.jumping = kit.frame(dt => this.jump(dt));
    trudy.setPose('stand');
    kit.instruction(LINES.turn);
    return this.turns(3, n => {
      const id = this.order[n - 1];
      const friend = friends[id];
      kit.note(['C5', 'E5', 'G5'][n - 1], { ms: 400 });
      kit.sfx('boing', { pitch: 0.9 + n * 0.15, vol: 0.6 });
      friend.sprite.front();
      friend.hop(() => space.place('skipFriends', n - 1), 420, 190).then(() => {
        friend.face('giggle');
        this.jumpers.push({ who: friend, height: 90, rides: n === 3 });
      });
      return n === 3 ? kit.wait(700) : null;
    });
  }

  // Counts whole turns of the rope; each(n) may return a promise to wait for at the end.
  turns(count, each, { onTakeoff, ready = () => true } = {}) {
    let n = 0;
    this.rope.turn = this.crank.total = 0;
    this.turnsLeft = count;
    return new Promise(done => {
      this.onTurn = turned => {
        const before = this.rope.turn, now = before + turned;
        this.rope.turn = now;
        const passed = part => Math.floor(before - part + 1e-6) < Math.floor(now - part + 1e-6);
        if (passed(0.27)) onTakeoff?.();
        if (passed(0.5)) this.passFloor();
        if (!passed(0) || !ready()) return;
        n++;
        this.turnsLeft = count - n;
        const last = each(n);
        if (n < count) return;
        this.onTurn = null;
        this.stopHigh();
        Promise.resolve(last).then(done);
      };
    });
  }

  passFloor() {
    const { kit, world } = this;
    kit.sfx('whoosh', { pitch: 0.9, vol: 0.8 });
    const [x, y] = [world.trudy.x, world.space.of(ROPE.floor)];
    kit.puff(x, y, { color: kit.color.sand.light, n: 5 });
    if (this.jumpers.length && !this.booted) kit.sfx('squeak', { pitch: 0.7, vol: 0.5 });
    if (this.booted) for (let i = 0; i < 8; i++) kit.after(i * 35, () => kit.sfx('squeak', { pitch: 0.7 + i * 0.06, vol: 0.35 }));
  }

  // The rope runs on to the top and waits there.
  async stopHigh() {
    const from = this.rope.turn, to = Math.round(from);
    this.crank.coast = null;
    this.crank.total = Math.round(this.crank.total);
    await this.kit.tween(200, k => { this.rope.turn = from + (to - from) * k; });
    this.rope.turn = 0;
  }

  // Everybody's height hangs on the rope, so nobody can ever trip.
  jump(dt) {
    const up = Math.max(0, -Math.cos(this.rope.turn * 2 * Math.PI)) ** 0.7;
    const trudy = this.jumpers[0];
    for (const j of this.jumpers) {
      const h = up * j.height;
      const goal = -h - (j.rides ? up * trudy.height : 0);
      j.y = (j.y || 0) + (goal - (j.y || 0)) * Math.min(1, dt / 40);
      j.who.off.y = j.y;
      if (!j.trudy) this.pose(j, up);
      else if (up > 0.2 !== !!j.high) this.knees(j, up > 0.2);
    }
  }

  knees(j, high) {
    j.high = high;
    if (!high) j.who.sprite.squash();
    j.who.setEyes(high ? 'wide' : '');
    j.who.hush(high ? 'grin' : 'smile');
  }

  // Jelly ripples, Snip folds, Twirl spins.
  pose(j, up) {
    const f = j.who;
    if (f.id === 'twirl') { f.off.rot = this.rope.turn % 1 > 0.25 && this.rope.turn % 1 < 0.75 ? ((this.rope.turn % 1) - 0.25) * 720 : 0; return; }
    if (up < 0.08) {
      if (!j.strips) return;
      j.strips = null;
      f.straighten('giggle');
      f.sprite.squash();
      return;
    }
    if (!j.strips) {
      f.straighten('wow');
      f.bending = true;
      j.strips = new Strips(f, 10);
      j.strips.open();
    }
    const phase = this.rope.turn * 12;
    const fold = f.id === 'snip' ? k => (Math.abs((((k * 2.5) % 1) + 1) % 1 - 0.5) * 4 - 1) * 34 : k => Math.sin(k * 7 - phase) * 32;
    j.strips.slide(k => fold(k) * up * (1 - 0.4 * k));
  }

  // --- 4. eight wellies for eight feet ---

  async wellies() {
    const { kit, world: { trudy, rack, friends } } = this;
    trudy.setEyes('wide');
    trudy.hush('small');
    Object.values(friends).forEach(f => f.sprite.squash());
    trudy.glance({ x: trudy.x - 60, y: trudy.y + 400 }, 500);
    rack.sprite.wiggle();
    rack.hopAll(22);
    await kit.wait(420);
    trudy.setPose('legs');
    trudy.stampOld();
    kit.note(STAMPS[0], { type: 'marimba', ms: 300 });
    const feet = LEG_ORDER.filter(id => id !== 'legL');
    await Promise.all(rack.wellies.map(async (w, i) => {
      await kit.wait(120 + i * 150);
      w.gone = true;
      kit.stage.layers.front.append(w.sprite.el);
      await w.go(() => trudy.footAt(feet[i]), 330, { height: 170, ease: 'linear' });
      trudy.wear(feet[i], w.style);
      trudy.sprite.squash();
      w.remove();
      kit.sfx('pop', { pitch: 0.9 + i * 0.08 });
      kit.note(STAMPS[i + 1], { type: 'marimba', ms: 300 });
    }));
    this.booted = true;
    trudy.setEyes('happy');
    trudy.hush('grin');
    await this.stamp();
  }

  async stamp() {
    const { kit, world: { trudy } } = this;
    for (let i = 0; i < 8; i++) kit.after(i * 35, () => kit.sfx('thud', { pitch: 0.9 + i * 0.07, vol: 0.5 }));
    await trudy.march(420);
    trudy.setEyes();
  }

  // --- 5. three skips ---

  async skipThree() {
    const { kit, world: { trudy } } = this;
    const [me] = this.jumpers;
    const heights = [70, 130, 240];
    let counted = 0, ready = false;
    kit.instruction(LINES.wellies);
    kit.after(1700, () => { ready = true; });
    this.crank.turning.per = 900;
    await this.turns(3, n => {
      me.height = heights[n] || 25;
      this.land();
      if (n === 3) this.gone = true;
    }, {
      ready: () => counted > 0,
      onTakeoff: () => {
        if (!ready || counted >= 3) return;
        me.height = heights[counted];
        this.jumpers.slice(1).forEach(j => { j.height = heights[counted] + 60; });
        kit.say(LINES.count[counted]);
        kit.note(['C5', 'E5', 'G5'][counted], { type: 'brass', ms: 350, vol: 0.5 });
        counted++;
        trudy.bend('stiff', 200);
        if (counted === 3) this.launch();
      },
    });
  }

  // Eight thuds, and everything that lies on the sand jumps.
  land() {
    const { kit, world: { rack, pile, scenery, trudy } } = this;
    for (let i = 0; i < 8; i++) kit.after(i * 35, () => kit.sfx('thud', { pitch: 0.8 + i * 0.06, vol: 0.55 }));
    this.quake(12);
    kit.puff(trudy.x, this.world.space.of(ROPE.floor), { color: kit.color.sand.light, n: 10 });
    rack.sprite.nod();
    pile.things.forEach(t => t.hop(t.where, 260, 50));
    scenery.weeds.forEach(w => { w.push = 0.8; });
  }

  // The whole picture bounces.
  quake(size) {
    const { layers } = this.kit.stage;
    this.kit.tween(360, k => {
      const y = k === 1 ? 0 : Math.sin(k * Math.PI * 4) * size * (1 - k);
      for (const name of ['back', 'main']) layers[name].setAttribute('transform', y ? `translate(0 ${y.toFixed(1)})` : '');
    }, 'linear');
  }

  // "THREE!" Right out of the picture.
  launch() {
    const { kit, world: { trudy, friends } } = this;
    this.jumping();
    kit.sfx('boing', { pitch: 1.6 });
    kit.sfx('whoosh', { pitch: 0.6 });
    trudy.setPose('up');
    trudy.setEyes('wide');
    trudy.hush('huge');
    for (const a of [trudy, ...Object.values(friends)]) {
      const up = a.off.y;
      a.straighten?.('wow');
      a.off.y = up;
      const { x } = a;
      a.go(() => ({ x, y: this.kit.stage.view.y - 420, scale: 1 }), a === trudy ? 760 : 620, { ease: 'out' });
    }
  }

  async flyOff() {
    this.crank.close();
    this.world.move = () => null;
    await this.kit.wait(300);
  }
}
