// The rest of a round: button up, open the shop, poke the noses back in, and PING.
import { LINES, NOISE } from './lines.js';
import { pigBun, ticket, bunch, tuba, drum } from './art-street.js';
import { button } from './art-coat.js';
import { centred } from './wardrobe.js';

const GOODS = { baker: pigBun, driver: ticket, florist: bunch };
// Which button goes next: top, bottom, second, and the one on the tummy last.
export const LOST = [0, 3, 1, 2];
// What pokes out, delivery by delivery. `slot` counts the places along the front of the coat, buttons and gaps, from the collar down.
const PEEPS = [
  () => [{ kind: 'nose', slots: [2, 4, 6] }, { kind: 'nose', slots: [2, 4, 6] }],
  () => [{ kind: 'nose', slots: [4, 6] }, { kind: 'nose', slots: [4, 6] }, { kind: 'face', slots: [1], who: 'pickle' }],
  () => [{ kind: 'nose', slots: [4, 1] }, { kind: 'bottom', slots: [7] }, { kind: 'paw', slots: [1] }, { kind: 'nose', slots: [4, 7] }],
];
const HELD_OUT = { x: -240, y: -250 };

// Nutmeg's head is in the collar, so only the other two can poke out. This is the one behind a height.
const pigAt = slot => (slot > 4 ? 'crumb' : 'pickle');

export class Shop {
  constructor(game, { round, kind }) {
    Object.assign(this, { game, round, kind, last: null });
  }

  async buttonUp() {
    const { game, round } = this;
    const { kit, tower } = game;
    tower.bouncing = true;
    game.phase = 'button';
    game.instruct(LINES.buttons[round], () => game.phase === 'button' && game.round === round);
    await new Promise(resolve => { game.onShut = resolve; });
    game.phase = 'quiet';
    tower.standUp();
    await kit.wait(500);
  }

  // The street wakes up, the shutter rolls up, and the first customer steps to the front.
  async open() {
    const { game, kind, round } = this;
    const { kit, street, queue, pegs, place } = game;
    game.phase = 'open';
    game.veil(0);
    game.tell(LINES.shut(kind));
    const { floor, awning, y } = place('shop');
    pegs.rollUp(floor - awning, y + awning, 750);
    await kit.wait(120);
    if (round === 0) this.first.off = true;
    await Promise.all([street.openShop(750), round === 0 ? this.firstTrotsIn() : null]);
    if (round === 3) return this.mountStage();
    queue.order[0].sprite.nod();
    await kit.wait(round === 0 ? 100 : 500);
  }

  get first() { return this.game.firstCustomer; }

  firstTrotsIn() {
    const { kit, queue } = this.game;
    const { first } = this;
    queue.order = [first, queue.mayor];
    first.set(queue.away);
    Object.assign(first, { off: false, place: 0 });
    kit.sfx('pop', { pitch: 1.2 });
    return first.walkTo(queue.spot(0), 900);
  }

  async run() {
    await this.buttonUp();
    await this.open();
    if (this.round === 3) return this.concert();
    const steps = PEEPS[this.round]();
    for (const [i, step] of steps.entries()) await this.deliver(step, i, i === steps.length - 1);
  }

  async deliver(step, i, last) {
    const { game, kind, round } = this;
    const { kit, tower, queue, sounds } = game;
    const customer = queue.order[0];
    const goods = await this.fetchGoods(customer);
    const p = this.popOut(step);
    if (i === 0) game.instruct(LINES.noses[round], () => game.phase === 'open' && game.round === round);
    else if (step.kind === 'bottom') game.tell(LINES.bottom);
    else if (kit.chance(0.6)) game.tell((this.line = kit.pick(LINES.moreNoses.filter(l => l !== this.line && (p.who === 'pickle' || !l.includes('Pickle'))))));
    if (step.kind === 'bottom') queue.everyone(n => n.face('wow', 'oh'));
    const nibbles = kind === 'florist' ? this.nibble(goods) : null;
    await game.pokeAny([p]);
    nibbles?.stop();
    goods.dangling = false;
    sounds.wheek(1.3);
    kit.sfx('squeak', { pitch: 1.1 });
    if (step.kind === 'bottom') { tower.giggle({ strength: 0.8 }); queue.everyone(n => n.rest || n.face('open')); }
    await this.push(p);
    if (step.kind === 'bottom') return this.flingTooFar(goods);
    await this.flingTo(customer, goods);
    if (customer !== queue.mayor) {
      customer.hold(this.art(goods.bites));
      customer.face('happy', 'open', 1500);
      customer.sprite.squash();
      kit.sfx('ding');
      await kit.wait(250);
      queue.served();
      if (!last) await kit.wait(500);
      return;
    }
    await this.serveMayor(goods);
  }

  art(bites = 0) { return GOODS[this.kind](bites); }

  // The sleeve on the shop side whips something off the counter; it crosses under the cloth and drops out of the other sleeve.
  async fetchGoods(customer) {
    const { kit, tower, street, place } = this.game;
    const { pickle } = tower.pigs;
    const [left, right] = pickle.arms;
    left.x.target = HELD_OUT.x - pickle.x;
    left.y.target = HELD_OUT.y - pickle.y;
    const [cx, cy] = tower.toLocal(place('counter'));
    right.x.target = cx - pickle.x;
    right.y.target = cy - pickle.y;
    kit.sfx('slide', { pitch: 0.8, vol: 0.6 });
    customer.face('up', 'oh');
    customer.sprite.to({ rot: 5 }, 300);
    await kit.wait(190);
    street.house.takeWare();
    kit.sfx('pop');
    pickle.rest(1);
    await kit.wait(90);
    await tower.coat.lump([[104, -262], [20, -226], [-104, -270]], 220);
    const goods = kit.stage.add(this.art(), { ...this.danglePoint(), scale: 0.2 });
    goods.dangling = true;
    goods.bites = 0;
    goods.to({ scale: 0.95 }, 200, 'back');
    goods.sway(9, 900);
    left.y.kick(260);
    kit.sfx('drop', { pitch: 1.3 });
    this.goods = goods;
    await kit.wait(110);
    return goods;
  }

  danglePoint() {
    const h = this.game.tower.handOnStage(-1);
    const { scale } = this.game.tower.sprite;
    return { x: h.x - 38 * scale, y: h.y + 52 * scale };
  }

  // Called every frame: the goods hang from the paw, the sleeve stays out while the shop is open.
  follow() {
    const { goods } = this;
    if (goods?.dangling && !goods.removed) goods.set(this.danglePoint());
  }

  popOut(step, at) {
    const { kit, tower } = this.game;
    const slot = kit.pick(step.slots.filter(s => s !== this.last || step.slots.length === 1));
    this.last = slot;
    const who = step.who || (step.kind === 'bottom' ? kit.pick(['crumb', 'pickle']) : pigAt(slot));
    kit.sfx('pop', { pitch: step.kind === 'bottom' ? 0.6 : 1.3 });
    const p = tower.coat.peep(step.kind, who, slot, at);
    if (step.kind === 'nose') kit.after(3000, () => { if (p.out && !this.game.ended) tower.coat?.showFace(p); });
    p.center = () => tower.toStage(...tower.coat.spotOf(p));
    return p;
  }

  // Poked in: the lump shoots straight into the arm that holds the goods.
  async push(p) {
    const { kit, tower } = this.game;
    const [x, y] = tower.coat.spotOf(p);
    tower.coat.pushIn(p);
    const spot = tower.toStage(x, y);
    kit.ring(spot.x, spot.y);
    tower.stack.forEach((b, i) => b.sway.kick(70 * (i + 1)));
    await tower.coat.lump([[x, y], [-60, (y - 270) / 2], [-104, -276]], 150, 1.2);
    const [left] = tower.pigs.pickle.arms;
    left.x.kick(-1500);
    left.y.kick(-1300);
    kit.sfx('whoosh', { pitch: 1.2 });
  }

  // An arc with a spin, all in one.
  async fly(sprite, to, ms, height = 90, turns = 0.5) {
    const from = { x: sprite.x, y: sprite.y };
    sprite.still();
    await this.game.kit.tween(ms, k => {
      const goal = typeof to === 'function' ? to() : to;
      sprite.set({ x: from.x + (goal.x - from.x) * k, y: from.y + (goal.y - from.y) * k - Math.sin(k * Math.PI) * height, rot: turns * 360 * k });
    }, 'linear');
  }

  async flingTo(customer, goods) {
    const { queue } = this.game;
    await this.fly(goods, () => queue.handsOf(customer), 330, 100, -1);
    goods.remove();
  }

  // Much too far: over the open hands and the Mayor, onto the head of somebody who already has one.
  async flingTooFar(goods) {
    const { kit, queue, tower } = this.game;
    const lucky = queue.order[queue.order.length - 1];
    kit.sfx('slide', { pitch: 1.3 });
    queue.order[0].sprite.nod();
    await this.fly(goods, () => queue.topOf(lucky), 620, 190, -2);
    goods.remove();
    lucky.wearOnHead(this.art());
    kit.sfx('boing');
    lucky.sprite.squash();
    lucky.face('wow', 'oh', 900);
    tower.giggle({ strength: 0.5 });
    queue.everyone(n => { if (n !== lucky) n.face('happy', 'open', 900); });
    await kit.wait(420);
  }

  // Guinea pigs cannot dangle a lettuce for long without having a bite.
  nibble(goods) {
    const { kit, tower } = this.game;
    let on = true;
    (async () => {
      for (let n = 1; n <= 2 && on; n++) {
        await kit.wait(2300);
        if (!on) return;
        const [left] = tower.pigs.pickle.arms;
        left.x.target += 95;
        await goods.to({ scale: 0.15 }, 200, 'in');
        if (on) { kit.sfx('munch'); tower.coat.wriggle(2, 300); }
        await kit.wait(380);
        if (on) { goods.bites = n; goods.art(this.art(n)); left.x.target -= 95; }
        goods.to({ scale: 0.95 }, 200, 'back');
      }
    })();
    return { stop: () => { on = false; goods.to({ scale: 0.95 }, 80); } };
  }

  // --- the Mayor ---
  async serveMayor(goods) {
    const { game, kind } = this;
    const { kit, queue: { mayor }, sounds } = game;
    const noise = NOISE[game.inside];
    kit.sfx('ding');
    game.phase = 'ping';
    kit.instruction('');
    if (kind === 'florist') {
      mayor.snatch(mayor.hold(this.art(goods.bites)));
      await kit.wait(340); // the coat pops while the lettuce is still on its way in
      game.tell(LINES.mayor.florist(noise));
      return;
    }
    game.tell(LINES.mayor[kind]());
    if (kind === 'baker') { mayor.tuckIn(mayor.hold(this.art())); return; }
    mayor.holdOut();
    for (let i = 0; i < 4; i++) {
      if (i) this.extraTicket();
      else mayor.hold(this.art(), { rot: -20 });
      await kit.wait(110);
      sounds.wheek(1.1 + i * 0.15, { vol: 0.05 });
    }
    await kit.wait(100);
    mayor.armsDown();
  }

  // The same sleeve, another ticket. And another.
  async extraTicket() {
    const { kit, tower, queue } = this.game;
    const n = queue.mayor.goods.length;
    const t = kit.stage.add(this.art(), { ...this.danglePoint(), scale: 0.8 });
    tower.pigs.pickle.arms[0].x.kick(-800);
    await this.fly(t, () => queue.handsOf(queue.mayor), 230, 60, -1);
    t.remove();
    queue.mayor.hold(this.art(), { rot: -20 + n * 16 });
    kit.sfx('ding', { pitch: 1 + n * 0.12 });
  }

  // --- the last shop is a bandstand ---
  async mountStage() {
    const { kit, queue } = this.game;
    const { mole, frog } = queue;
    kit.sfx('boing');
    await Promise.all([queue.sendTo(mole, 'stage', 0), kit.wait(120).then(() => queue.sendTo(frog, 'stage', 1))]);
    mole.instrument = kit.stage.add(tuba(), { x: 6, y: -66, scale: 0, parent: mole.sprite });
    frog.instrument = kit.stage.add(drum(), { x: 0, y: -30, scale: 0, parent: frog.sprite });
    [mole, frog].forEach(n => n.instrument.to({ scale: n === mole ? 1 : 0.82 }, 260, 'back'));
  }

  // The sleeves conduct, the band plays, and the coat gets fatter and fatter.
  async concert() {
    const { game } = this;
    const { kit, tower, sounds } = game;
    const { coat } = tower;
    this.play();
    const creak = this.creak = kit.steady({ type: 'sawtooth', pitch: 70, vol: 0 });
    const swell = (fat, vol) => {
      coat.fatness = fat;
      coat.puff.kick(1.5);
      creak.set({ vol, pitch: 70 + 40 * (fat - 1) });
      const b = coat.buttons[LOST[3]];
      b.droop.target = (fat - 1) * 46;
      b.size.kick(3);
    };
    const above = { kind: 'face', slots: [1], who: 'pickle' }, below = { kind: 'face', slots: [7], who: 'crumb' }, waving = { kind: 'paw', slots: [3], who: 'pickle' };
    const waves = [
      [[above, {}]],
      [[above, { dx: -14, dy: -8 }], [below, { dx: 10, dy: 6 }]],
      [[above, { dx: -20, dy: -14 }], [below, { dx: -14, dy: 8 }], [waving, { dx: 44, dy: 6 }]],
    ];
    const notes = ['E5', 'G5', 'C6'];
    for (const [i, wave] of waves.entries()) {
      swell([1.04, 1.13, 1.24][i], [0, 0.04, 0.06][i]);
      const out = wave.map(([step, at]) => { this.last = null; return this.popOut(step, at); });
      if (i === 0) game.instruct(LINES.noses[3], () => game.phase === 'open');
      await game.pokeAny(out);
      kit.note(notes[i], { type: 'marimba', vol: 0.6 });
      sounds.wheek(1.2);
      kit.sfx('squeak');
      if (i === 2) break;
      await Promise.all(out.map(p => coat.pushIn(p)));
      coat.wriggle(3, 420);
      await kit.wait(320);
    }
  }

  // Oom-pah.
  play() {
    const { kit, tower, queue: { mole, frog }, street } = this.game;
    const { pickle } = tower.pigs;
    let beat = 0;
    this.music = kit.every(480, () => {
      const down = beat % 2 === 0;
      if (down) kit.note(beat % 4 ? 'G2' : 'C3', { type: 'bass', ms: 260, vol: 0.55 });
      else [0, 1].forEach(i => kit.after(i * 120, () => kit.sfx('drum', { vol: 0.15 })));
      kit.note(['C4', 'E4', 'G4', 'E4', 'F4', 'A4', 'G4', 'E4'][beat % 8], { type: 'brass', ms: 200, vol: 0.22 });
      const up = beat % 2 ? 1 : -1;
      pickle.arms.forEach(a => { a.x.target = a.side * 225; a.y.target = 20 - up * a.side * 70; });
      (down ? mole : frog).sprite.squash();
      (down ? mole : frog).instrument.pop();
      street.house.lamp.pop();
      beat++;
    });
  }

  silence() {
    this.music?.();
    this.creak?.stop();
  }

  // --- one button less ---
  async ping() {
    const { game, round } = this;
    const { kit, tower, queue: { mayor }, sounds } = game;
    const { coat } = tower;
    tower.pigs.pickle.rest();
    sounds.wheeks();
    tower.giggle({ strength: 1.3, sound: false });
    coat.wriggle(3, 500);
    await kit.wait(260);
    const b = coat.buttons[LOST[round]];
    b.size.kick(8);
    await kit.wait(100);
    game.buttons[LOST[round]] = 0;
    game.queue.frog.off || game.queue.frog.secret(1500);
    const flying = await this.shootOff(b, game.place('ricochet').slice(0, round + 1).map((p, i) => ({ ...p, hit: ['lantern', 'window', 'awning'][i] })), 190);
    await this.catchIt(flying, mayor);
    const p = coat.peep('nose', pigAt(1 + LOST[round] * 2), 1 + LOST[round] * 2);
    p.out = true;
  }

  // Off it goes: lantern, window, awning, each a third higher.
  async shootOff(b, bounces, leg) {
    const { kit, tower, street, sounds } = this.game;
    const from = tower.toStage(tower.lean(b.y), b.y);
    const s = kit.stage.add(button(27), { ...from, layer: 'front' });
    tower.coat.drop(b);
    sounds.ping(0);
    tower.stack.forEach(x => x.face?.('startled', 1200));
    for (const [i, to] of bounces.entries()) {
      await this.fly(s, to, leg, 14, 1);
      sounds.ping(i + 1);
      kit.sparkle(to.x, to.y, { n: 6 });
      if (typeof to.hit === 'function') to.hit(); else street.shake(to.hit);
    }
    return s;
  }

  async catchIt(s, mayor) {
    const { kit } = this.game;
    mayor.holdOut();
    await this.fly(s, () => mayor.gloveSpot(), 220, 20, 1);
    kit.sfx('pop', { pitch: 0.8 });
    this.hiding = this.hideIt(s, mayor);
  }

  // Looks left, looks right... and it is on his coat.
  async hideIt(s, mayor) {
    await mayor.glance();
    mayor.armsDown();
    await s.to({ x: mayor.gloveSpot().x - 110, y: mayor.gloveSpot().y + 30, scale: 0.5 }, 160);
    s.remove();
    mayor.clip();
  }

  // The borrowed clothes fly back in at the window, folded.
  giveBack() {
    const { kit, tower, place } = this.game;
    const to = place('window');
    tower.takeAllOff().forEach(({ piece, x, y }, i) => {
      const s = kit.stage.add(centred(piece), { x, y, scale: 0.8, layer: 'front' });
      s.el.setAttribute('pointer-events', 'none');
      kit.after(i * 90, () => {
        kit.sfx('whoosh', { pitch: 1.2 + i * 0.2, vol: 0.6 });
        s.to({ scale: 0.16, rot: 200 }, 500, 'in');
        this.fly(s, to, 520, 120, 1).then(() => { s.remove(); kit.sfx('pop', { pitch: 0.9 + i * 0.2 }); });
      });
    });
  }
}
