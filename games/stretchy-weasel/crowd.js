// The animals of one round, and the longing they share while they wait.
import { KINDS } from './art-animals.js';
import { PLACES } from './levels.js';
import { Passenger } from './passenger.js';

const ON_ISLAND = { x: -6, y: -64 };
const WATERLINE = 306;
const DIP_EVERY = 4000;

export const dealKinds = kit => {
  const last = kit.load('last', {});
  const first = kit.pick(KINDS.filter(k => k !== last.animal));
  const [b, c] = kit.shuffle(KINDS.filter(k => k !== first));
  return { first, second: b, last: c, mixed: kit.shuffle(KINDS) };
};

export class Crowd {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    this.waiting = [];                 // everybody still to be fetched or crossing
    this.travellers = [];              // everybody ever met: { kind, scarfed, hasFlower }
    this.calm = false;                 // true while nobody should dip toes
    this.sinceDip = 1500;
    this.next = 0;
    this.kit.frame(dt => this.#longing(dt));
  }

  // Two of a kind tumble out from behind the burrow.
  async shuffleIn(kinds, { delay = 160 } = {}) {
    const { kit } = this;
    const arrivals = kinds.map((kind, i) => {
      const home = PLACES.bank[i];
      const p = new Passenger(this.world, kind, { spot: { x: -40, y: home.y + 60 }, scarfed: kinds.indexOf(kind) !== i });
      p.home = { ...home };
      return p;
    });
    this.waiting.push(...arrivals);
    await Promise.all(arrivals.map(async (p, i) => {
      await kit.wait(i * delay);
      p.speak(0.5);
      p.setArms(120);
      await p.leap({ x: (p.home.x - 40) / 2 + 10, y: p.home.y + 26 }, { ms: 240, height: 60, crouch: 0 });
      await p.leap(p.home, { ms: 240, height: 50, crouch: 0 });
      p.settle();
    }));
  }

  strand(kind, island) {
    const p = new Passenger(this.world, kind, { spot: island.a, shift: ON_ISLAND, scale: 0 });
    p.state = 'island';
    p.island = island;
    p.home = { ...island.a };
    p.sprite.to({ scale: 1 }, 380, 'back');
    p.groundShadow(false);
    this.waiting.push(p);
    return p;
  }

  get stranded() { return this.waiting.filter(p => p.state === 'island'); }
  get unfetched() { return this.waiting.filter(p => p.state === 'island' || p.state === 'bank'); }

  remember(p) { this.travellers.push({ kind: p.kind, scarfed: p.scarfed, hasFlower: p.hasFlower }); }
  clear() {
    this.waiting.forEach(p => p.remove());
    this.waiting = [];
  }

  // Everybody leans and squeaks towards where Wilf should go (a direction on the screen).
  urge(dir) {
    for (const p of this.unfetched) {
      const on = p.scene();
      p.speak(0.35);
      this.kit.tween(700, k => { if (on()) { p.tilt = Math.sin(Math.PI * k) * 14 * Math.sign(dir.x || 1); p.setArms(dir.x > 0 ? 20 : 120, dir.x > 0 ? -120 : -20); } }).then(() => { if (on()) p.settle(); });
    }
  }

  #longing(dt) {
    if (this.calm || !this.unfetched.length) return;
    this.sinceDip += dt;
    if (this.sinceDip < DIP_EVERY) return;
    this.sinceDip = 0;
    const who = this.unfetched[this.next++ % this.unfetched.length];
    const { rings, space } = this.world;
    const quiet = () => this.calm;
    if (who.state === 'island') {
      const p = space.toStage(who.spot);
      who.dipToe(null, space.toPuddle({ x: p.x + 24, y: p.y + 44 }), { rings, quiet });
    } else {
      who.dipToe({ x: WATERLINE - 36, y: who.home.y }, { x: WATERLINE + 10, y: who.home.y }, { rings, quiet });
    }
  }
}
