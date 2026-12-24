// What goes up comes down: first somebody nobody expected, then everybody else, and the rope ties
// them all up in a bow. The last call is the child's to answer.
import { visitor as visitorArt, bow, SPOUT } from './art-visitors.js';
import { visitorNoise } from './visitors.js';
import { Actor } from './actor.js';
import { bendFriend, pancake } from './bend.js';
import { cordMarkup } from './art-cord.js';
import { armsFor } from './call.js';
import { CAST } from './rounds.js';
import { LINES } from './lines.js';

export async function landInAHeap(world, party) {
  const heap = new Heap(world, party);
  await heap.visitorFalls();
  await heap.findsItsThing();
  await heap.everybodyElse();
  await heap.tieBow();
  await heap.ringForAnswer();
  await heap.lastJoke();
}

// Where each visitor holds the phone, so that its face stays in view.
const EARS = { snowman: [-76, -62], gull: [-150, -6], duck: [52, -74], rowing: [-72, -76], whale: [-196, -14] };

// How far Trudy sinks in behind each of them.
const SEAT = { snowman: 34, gull: 66, duck: 34, rowing: -10, whale: 6 };

class Heap {
  constructor(world, party) {
    Object.assign(this, { world, party, kit: world.kit, id: world.visitor.id });
  }

  // Trudy and whoever sits on her head, right down to the visitor.
  seat(place, i) {
    const p = this.world.space.place(place, i);
    return { ...p, y: p.y + SEAT[this.id] };
  }

  above() { return this.kit.stage.view.y - 260; }

  async visitorFalls() {
    const { kit, world, party } = this;
    await kit.wait(350);
    kit.sfx('thud', { pitch: 1.6, vol: 0.35 });
    kit.sfx('drum', { pitch: 1.4, vol: 0.4 });
    await kit.wait(220);
    const sprite = kit.stage.add(visitorArt(kit, this.id));
    this.guest = new Actor(kit, sprite, () => ({ x: world.space.place('visitor').x, y: this.above(), scale: 1 }));
    kit.tap(sprite, () => this.poke(), { hit: 110 });
    kit.sfx('whoosh', { pitch: 0.6 });
    if (this.id === 'gull') this.guest.off.rot = -160;
    if (this.id === 'gull') this.guest.lean({ rot: 0 }, 560, 'linear');
    await this.guest.go(() => world.space.place('visitor'), 560, { ease: 'in' });
    world.visitor.remember();
    this.touchDown();
    // Who could resist giving it a poke?
    world.move = () => ({ tap: this.guest.sprite });
    party.quake(this.id === 'whale' ? 30 : 14);
    if (this.id === 'snowman') await this.stackUp();
    else await kit.wait(200);
  }

  touchDown() {
    const { kit, world } = this;
    const { x } = this.guest;
    const y = world.space.place('visitor').y + 105;
    kit.sfx('thud', { pitch: this.id === 'whale' ? 0.5 : 0.9 });
    if (this.id === 'whale') kit.sfx('splash');
    this.guest.sprite.squash();
    for (const s of [-1, 1]) kit.puff(x + s * 90, y, { color: kit.color.sand.light, n: 7 });
    world.scenery.weeds.forEach(w => { w.push = 1; });
    world.pile.things.forEach(t => t.hop(t.where, 280, 50));
  }

  // The snowman arrives as three balls, which bounce about and climb up again.
  async stackUp() {
    const { kit } = this;
    const balls = this.guest.sprite.findAll('.ball');
    const at = [[-120, 0], [96, 70], [6, 128]];
    await kit.tween(520, k => balls.forEach((b, i) => {
      const spread = Math.sin(Math.PI * Math.min(1, k)) ;
      const hop = Math.abs(Math.sin(k * Math.PI * 2 + i)) * 60 * (1 - k);
      b.setAttribute('transform', k === 1 ? '' : `translate(${(at[i][0] * spread).toFixed(1)} ${(at[i][1] * spread - hop).toFixed(1)}) rotate(${(spread * at[i][0]).toFixed(0)} 0 ${b.dataset.y})`);
    }), 'linear');
    kit.sfx('pop');
  }

  // "Who's THAT?" It looks round, and there among the wrong guesses lies what it lost.
  async findsItsThing() {
    const { kit, world } = this;
    const { sprite } = this.guest;
    kit.say(LINES.who);
    this.guest.lean({ rot: -6 }, 160).then(() => this.guest.lean({ rot: 6 }, 240)).then(() => this.guest.lean({ rot: 0 }, 160));
    await kit.wait(620);
    const thing = world.pile.things.find(t => t.clue);
    if (thing) {
      kit.stage.layers.front.append(thing.sprite.el);
      kit.sfx('pop', { pitch: 1.4 });
      await thing.hop(() => this.thingSpot(), 420, 180);
      thing.gone = true;
      thing.remove();
    }
    sprite.art(visitorArt(kit, this.id, { thing: true, mood: 'happy' }));
    sprite.squash();
    visitorNoise(kit, this.id);
    await this.showJoy();
  }

  thingSpot() {
    const { x, y } = this.guest;
    const [dx, dy] = { snowman: [-10, -62], gull: [-96, 80], duck: [0, 96], rowing: [80, 50], whale: [SPOUT[0], SPOUT[1] - 60] }[this.id];
    return { x: x + dx, y: y + dy, scale: 1 };
  }

  async showJoy() {
    const { kit, guest, world } = this;
    if (this.id === 'duck') {
      // Off it slides on the soap, and back.
      const far = world.space.of([330, 190]);
      kit.sfx('whoosh');
      await guest.lean({ x: far, rot: 8 }, 330, 'inOut');
      await guest.lean({ x: 0, rot: 0 }, 330, 'back');
    } else if (this.id === 'rowing') {
      kit.tween(620, k => guest.sprite.findAll('.oar').forEach((o, i) => o.setAttribute('transform', `rotate(${(Math.sin(k * Math.PI * 4 + i) * 22 * (1 - k)).toFixed(1)})`)), 'linear');
      await guest.lean({ x: 70 }, 330, 'inOut');
      await guest.lean({ x: 0 }, 300, 'inOut');
    } else if (this.id === 'whale') {
      const spout = guest.sprite.find('.spout');
      await kit.tween(520, k => spout.setAttribute('transform', `scale(${(0.6 + 0.4 * k).toFixed(2)} ${k.toFixed(2)})`), 'elastic');
    } else {
      await guest.hop(guest.where, 330, this.id === 'gull' ? 18 : 60);
    }
  }

  // The friends rain down round it, and Trudy last of all: FLUMP.
  async everybodyElse() {
    const { kit, world, party } = this;
    const { friends, space, trudy } = world;
    const [a, b, sitter] = party.order;
    world.move = () => null;
    trudy.sprite.back();
    await Promise.all([a, b].map(async (id, i) => {
      await kit.wait(i * 230);
      const f = friends[id];
      const spot = () => {
        const p = space.place('heapFriends', i);
        const out = this.id === 'whale' ? space.of([50, 40]) : 0;
        return { ...p, x: p.x + (i ? out : -out) };
      };
      f.sprite.front();
      await this.drop(f, spot, 380);
      kit.sfx('thud', { pitch: 1.3 - i * 0.2 });
      visitorNoise(kit, this.id, 0.3);
      this.guest.sprite.squash();
      f.face('dizzy');
    }));
    trudy.setPose('rest');
    trudy.setEyes('dizzy');
    trudy.hush('small');
    const s = friends[sitter];
    s.sprite.front();
    const down = this.drop(s, () => this.seat('heapFriends', 2), 520);
    await this.drop(trudy, () => this.seat('heapTrudy'), 420);
    kit.sfx('thud', { pitch: 0.5 });
    kit.sfx('splash');
    party.quake(22);
    trudy.sprite.squash();
    for (const x of [-220, -110, 0, 110, 220]) kit.puff(trudy.x + x, world.space.of([660, 780]), { color: kit.color.sand.light, n: 7 });
    trudy.setPose('fan');
    await down;
    s.face('giggle');
    kit.sfx('squeak');
  }

  async drop(actor, where, ms) {
    actor.trip = null;
    actor.off = { x: 0, y: 0, rot: 0, scale: 1 };
    const y = this.above();
    actor.where = () => ({ x: where().x, y, scale: where().scale || 1 });
    await actor.go(where, ms, { ease: 'in' });
    actor.sprite.squash();
  }

  // The rope has tied them all up, and Trudy's guesses rain on their heads.
  async tieBow() {
    const { kit, world, party } = this;
    const { space, friends, trudy, pile, phone } = world;
    party.rope.tied = true;
    party.rope.remove();
    kit.sfx('whoosh', { pitch: 1.3 });
    this.bow = kit.stage.add(bow(kit, cordMarkup), { ...space.place('bow'), scale: 0, layer: 'front' });
    this.bow.back();
    kit.onLayout(() => this.bow.set(space.place('bow')));
    kit.tap(this.bow, () => this.touched(), { hit: 150 });
    this.bow.to({ scale: 1 }, 420, 'back');
    phone.onSand = () => { const p = space.place('bow'); return { x: p.x, y: p.y + 34 }; };
    phone.body.go(phone.onSand, 380, { height: 120, ease: 'linear' });
    phone.sprite.front();
    kit.sfx('boing', { pitch: 1.3 });
    const heads = [friends[party.order[0]], friends[party.order[1]], this.guest];
    pile.things.filter(t => !t.gone).forEach((t, i) => {
      const under = heads[i % heads.length];
      kit.stage.layers.front.append(t.sprite.el);
      t.go(() => ({ x: under.x, y: under.y - 105 * under.sprite.scale, scale: 0.8 }), 420, { height: 200, ease: 'linear' }).then(() => { t.off.rot = i ? 14 : -14; });
    });
    CAST.forEach(id => friends[id].face('giggle'));
    trudy.setEyes();
    trudy.hush('smile');
    await kit.wait(450);
  }

  // Ding rings in the middle of the bow and waits for the child.
  async ringForAnswer() {
    const { kit, world } = this;
    const { phone } = world;
    kit.instruction(LINES.answer);
    phone.sprite.pop();
    world.move = () => ({ tap: this.bow });
    this.waiting = true;
    const ring = () => {
      phone.ring();
      phone.jumpUp(30);
      const p = this.bow.center();
      kit.ring(p.x, p.y);
    };
    ring();
    const stop = kit.every(900, ring);
    const everyone = [...CAST.map(id => world.friends[id]), world.trudy];
    everyone.forEach(a => { a.onTap = () => this.touched(); });
    kit.after(3000, () => { if (this.waiting) kit.showHint(); });
    kit.after(8000, () => this.answer?.());
    await new Promise(go => { this.answer = go; });
    this.waiting = false;
    stop();
  }

  poke() {
    if (!this.touched()) {
      this.guest.sprite.squash();
      visitorNoise(this.kit, this.id, 0.6);
    }
  }

  // Any touch on the heap answers the phone; later it tickles.
  touched() {
    if (this.waiting) {
      this.answer();
      return true;
    }
    this.tickled = this.world.phone.t + 400;
    this.bow?.squash();
    this.kit.sfx('squeak', { pitch: 1.2, vol: 0.6 });
    return !!this.joking;
  }

  // The visitor's noise runs along the rope, and everyone bends once more the way the child drew it.
  async lastJoke() {
    const { kit, world } = this;
    const { phone, trudy, friends, lines } = world;
    this.joking = true; // and the bow still tickles them all
    const [ex, ey] = EARS[this.id];
    phone.body.go(() => ({ x: this.guest.x + ex, y: this.guest.y + ey + 30, scale: 0.6 }), 260, { ease: 'back' });
    kit.sfx('ding');
    kit.progress(5, 5);
    this.guest.sprite.squash();
    await kit.wait(400);
    visitorNoise(kit, this.id);
    this.guest.sprite.wiggle();
    this.bow.wiggle();
    let boost = 1;
    const grow = kit.frame(dt => { boost += ((phone.t < (this.tickled || 0) ? 1.5 : 1) - boost) * Math.min(1, dt / 60); });
    await Promise.all(CAST.map(async (id, i) => {
      await kit.wait(i * 500);
      const f = friends[id];
      if (lines[i].flat) await pancake(kit, f, { hold: 260, quiet: true });
      else await bendFriend(kit, f, lines[i], { ms: 700, spins: 1, strips: 10, quiet: true, boost: () => boost });
      f.face('giggle');
      visitorNoise(kit, this.id, 0.5);
    }));
    grow();
    trudy.setEyes('happy');
    trudy.hush('grin');
    for (const shape of lines.slice(0, 3)) {
      kit.sfx('giggle', { pitch: 0.8, vol: 0.7 });
      trudy.bend(armsFor(shape), 260);
      await kit.wait(400);
    }
    visitorNoise(kit, this.id);
    [...CAST.map(id => friends[id]), trudy, this.guest].forEach(a => a.sprite.squash());
    await kit.wait(500);
    kit.win();
  }
}
