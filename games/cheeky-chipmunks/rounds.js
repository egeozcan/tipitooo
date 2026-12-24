// The rain and what comes before the wishes: slurping, the roll call, the swap, the cloth trick.
import { spots } from './layout.js';
import { LINES, fill, nameOf } from './lines.js';

export const ROUNDS = [
  { things: 2, drops: 22, puddle: 0.6, flowers: 0 },
  { things: 3, drops: 34, puddle: 0.75, flowers: 0 },
  { things: 3, drops: 46, puddle: 0.9, flowers: 1 },
  { things: 4, drops: 60, puddle: 1.1, flowers: 4 },
];
const ROLL_MS = 1050;

// Which things turn up in which round.
export function deal(kit) {
  const all = ['cup', 'cake', 'hat', 'boot', 'trumpet', 'umbrella', 'pillow', 'phone'];
  const first = kit.shuffle(all.slice(0, 4)).slice(0, 2);
  const rest = kit.shuffle(all.filter(id => !first.includes(id)));
  // The mouth is wanted for three of them; the last round must not be all drinking and tooting.
  const mouths = ids => ids.filter(id => ['cup', 'cake', 'trumpet'].includes(id)).length;
  let last;
  do last = kit.shuffle(all).slice(0, 4); while (mouths(last) > 2);
  return [first, rest.slice(0, 3), rest.slice(3), last];
}

export class Rain {
  constructor(party, ids) {
    this.party = party;
    this.kit = party.kit;
    this.things = ids.map(id => party.things[id]);
    this.queue = [];
    this.order = []; // as they were slurped
    this.strays = 0;
    this.askedNub = false;
    this.wave = 0;
  }

  setTable() {
    this.things.forEach((t, i) => Object.assign(t, { slot: i, of: this.things.length, claimed: false }));
  }

  get waiting() { return this.things.filter(t => t.at === 'table' && !t.claimed); }

  // Resolves when every thing is safe in a cheek.
  start(line) {
    const { party } = this;
    party.turn = this;
    this.things.forEach(t => t.droop(true));
    party.siblings.forEach(s => s.setHungry(!s.hidden));
    this.kit.instruction(line);
    return new Promise(resolve => { this.done = resolve; });
  }

  move() {
    const next = this.waiting[0];
    return next ? { tap: next.sprite } : null;
  }

  // In the first round the thing Tipi names hops until it is poked.
  tick(dt) {
    if (this.party.round > 0) return;
    this.wave += dt;
    if (this.wave < 1500) return;
    this.wave = 0;
    this.waiting[0]?.hop(20);
  }

  pokeThing(thing) {
    if (thing.at !== 'table') return false;
    this.strays = 0;
    thing.hop();
    thing.noise();
    if (thing.claimed || !this.things.includes(thing)) return true;
    thing.claimed = true;
    if (this.party.round > 0) this.kit.say(nameOf(thing.id));
    this.queue.push(thing);
    this.serve();
    return true;
  }

  async serve() {
    if (this.serving) return;
    this.serving = true;
    while (this.queue.length) {
      const thing = this.queue.shift();
      const free = this.party.siblings.filter(s => !s.hidden && !s.moving && !s.cheeks.R.full && !s.cheeks.R.thing);
      if (free.length) await this.stash(thing, this.kit.pick(free), 'R');
      else await this.squeeze(thing);
      this.order.push(thing);
      this.afterSlurp();
    }
    this.serving = false;
    if (this.order.length < this.things.length) return;
    await this.kit.wait(280);
    this.done();
  }

  async stash(thing, sib, side) {
    const cheek = sib.cheeks[side];
    cheek.thing = thing;
    this.party.everyoneLook(thing.sprite, 500);
    await sib.slurp(thing, cheek);
    thing.droop(false);
    if (this.party.round === 0) sib.stayClear(cheek);
    await this.kit.wait(120);
  }

  afterSlurp() {
    const next = this.waiting[0];
    if (this.party.round === 0 && next && this.order.length === 1) this.kit.instruction(fill(LINES.rain.second, { want: next.id }));
  }

  // Three full faces, one thing left. Nub? No. So one brave chipmunk fills both cheeks.
  async squeeze(thing) {
    const { party, kit } = this;
    kit.say(LINES.allFull);
    party.siblings.forEach((s, i) => kit.after(i * 110, () => s.strain()));
    await kit.wait(560);
    party.everyoneLook(party.nub.sprite, 0);
    await kit.wait(160);
    party.nub.refuse(0);
    await kit.wait(760);
    const [brave] = party.row;
    party.everyoneLook(brave.sprite, 900);
    brave.show('oh', 'half', 400);
    party.sounds.aaah();
    brave.bend(400, k => ({ sy: 1 - 0.1 * Math.sin(k * Math.PI), sx: 1 + 0.05 * Math.sin(k * Math.PI) }));
    await kit.wait(380);
    await this.stash(thing, brave, 'L');
    brave.wobble(6, 700);
  }

  pokeNub() {
    this.party.nub.refuse();
    if (!this.askedNub) this.party.nubLine();
    this.askedNub = true;
    this.stray();
    return true;
  }

  // Busy but missing the wet things: they wave, and later the hand comes.
  stray() {
    if (!this.waiting.length) return;
    this.strays++;
    if (this.strays % 4) return;
    this.waiting.forEach((t, i) => this.kit.after(i * 140, () => t.at === 'table' && t.hop(40)));
    this.party.siblings.forEach(s => { if (!s.full.length && !s.hidden) s.hop(12); });
    if (this.strays >= 8) this.kit.after(350, () => this.party.turn === this && this.kit.showHint());
  }
}

// Left to right, each cheek says what it holds: first the noise, then the name, and a picture or a shape.
export class RollCall {
  constructor(party, how) {
    Object.assign(this, { party, kit: party.kit, how, called: null });
  }

  async run() {
    const { party, kit } = this;
    party.turn = this;
    kit.instruction(LINES.rollCall);
    await kit.wait(850);
    for (const { sib, cheek } of party.fullCheeks) {
      this.called = cheek;
      sib.jiggle(cheek, 6);
      sib.hopCheek(cheek, 12);
      cheek.thing.noise();
      if (this.how === 'picture') sib.reveal(cheek, 700);
      else sib.bulge(cheek, { ms: 480 });
      kit.after(350, () => kit.say(nameOf(cheek.thing.id)));
      await kit.wait(ROLL_MS);
    }
    this.called = null;
    await kit.wait(300);
  }

  move() { return this.called && { tap: this.called.sprite }; }
}

// A drip lands on somebody, who leaps over a neighbour. "Watch the faces!"
export async function swapSeats(party, ms = 1000) {
  const { kit } = party;
  party.turn = null;
  const seat = kit.int(0, 1);
  const [a, b] = kit.shuffle([party.row[seat], party.row[seat + 1]]);
  kit.instruction(LINES.swap);
  const { x, y } = a.sprite;
  const drip = kit.stage.add(`<path d="M0-26C12-6 18 4 18 14A18 18 0 0 1-18 14C-18 4-12-6 0-26Z" fill="${kit.color.ocean.light}"/>`, { x, y: y - 420, layer: 'front' });
  await drip.to({ y: y - a.shape.h - 10 }, 240, 'in');
  drip.remove();
  kit.sfx('bubble', { pitch: 0.7 });
  kit.sfx('squeak', { pitch: a.pitch });
  kit.puff(x, y - a.shape.h - 10, { color: kit.color.ocean.light, n: 6 });
  a.show('oh', 'wide', 500);
  [a.seat, b.seat] = [b.seat, a.seat];
  a.sprite.front();
  kit.sfx('slide', { pitch: a.pitch, vol: 0.6 });
  party.siblings.filter(s => s !== a).forEach(s => s.lookAt({ x: a.spot.x, y: y - 200 }));
  await Promise.all([a.travel({ ms, height: 210 }), b.travel({ ms: ms - 200, height: 26, delay: 160 })]);
  party.sortRow();
  party.everyoneLook(a.sprite, 200);
  await kit.wait(120);
  return [a, b];
}

// Whoosh: the cloth is whipped away and everything on it sails off behind the shell.
export async function clearTable(party) {
  const { kit, crumpet } = party;
  crumpet.whipCloth();
  const { view } = kit.stage;
  Object.values(party.things).filter(t => t.at !== 'away').forEach((t, i) => {
    const away = { x: view.x - 160 - i * 40, y: spots(kit).crumpet.y - 60, scale: 0.7, rot: 0 };
    t.leave(() => away, { ms: 620 + i * 60, height: 260, spin: -540 });
    kit.stage.layers.back.insertBefore(t.sprite.el, crumpet.body.el);
  });
  await kit.wait(330);
  kit.sfx('thud', { pitch: 1.6, vol: 0.5 });
  kit.sfx('ding', { pitch: 0.8, vol: 0.5 });
  await kit.wait(170);
}
