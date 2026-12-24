// Three pigeons on the wire: a chorus that leans in whenever Bernard dreams of flying.
// The big one is an old hand. The small one has ideas.
import { Puppet } from './puppet.js';
import { pigeonArt } from './pigeon-art.js';
import { move, show, OFFSTAGE } from './shapes.js';
import { lerp } from './motion.js';

const REST = { leg: 14, size: 1, lift: 0, roll: 0, lean: 0, sqx: 1, sqy: 1, flap: 0, near: 0.62, beak: 0, look: 0 };

class Pigeon extends Puppet {
  constructor(town, seat, options) {
    super(town.kit, REST);
    Object.assign(this, { town, seat, place: seat, home: true, sleepy: false });
    this.sprite = town.kit.stage.add(pigeonArt(town.kit, options), { layer: 'main', x: OFFSTAGE });
    const find = c => this.sprite.find(`.p-${c}`);
    this.parts = Object.fromEntries(['root', 'leg-l', 'leg-r', 'wing', 'beak-low', 'eye', 'lid', 'pupil'].map(c => [c, find(c)]));
    town.kit.tap(this.sprite, () => { this.poked(); }, { hit: 75 });
    town.kit.frame((dt, t) => this.render(t));
  }

  render(t) {
    const p = this.pose, { parts } = this;
    const at = this.place();
    const wing = p.flap ? Math.sin(t / 38) : 0;
    const h = (p.leg + 42) * p.size * p.near;
    this.sprite.set({ x: at.x, y: at.y - p.lift - h - (p.flap ? wing * 4 : 0) });
    move(parts.root, 0, 0, p.roll + p.lean + (this.home ? Math.sin(t / 700 + at.x) * 2 : 0), p.size * p.near * p.sqx, p.size * p.near * p.sqy);
    parts.root.setAttribute('transform', `${parts.root.getAttribute('transform')} translate(0 42)`);
    for (const [leg, x, s] of [['leg-l', -10, 0], ['leg-r', 10, 1]]) {
      const swing = p.leg > 40 ? Math.sin(t / 90 + s * 2) * 14 : 0;
      parts[leg].setAttribute('d', `M${x} -14Q${x + swing * 0.4} ${(p.leg - 14) / 2} ${x + swing} ${p.leg - 4}M${x + swing - 7} ${p.leg - 1}H${x + swing + 9}`);
    }
    parts.wing.setAttribute('transform', p.flap ? `translate(2 -52) rotate(${(34 + wing * 48).toFixed(1)}) scale(1.15 ${(1 + wing * 0.25).toFixed(2)}) translate(-2 52)` : '');
    parts['beak-low'].setAttribute('transform', `translate(0 ${(p.beak * 7).toFixed(1)})`);
    show(parts.eye, !this.sleepy);
    show(parts.lid, this.sleepy);
    parts.pupil.setAttribute('transform', `translate(${(p.look * 2.5).toFixed(1)} ${(Math.abs(p.look) > 0.5 ? 0 : 1.5).toFixed(1)})`);
  }

  // Flies over to another place; both ends may move meanwhile.
  async flyTo(place, ms = 500, { near = this.pose.near, arc = 70 } = {}) {
    const from = this.place;
    let k = 0;
    this.home = false;
    const mine = this.place = () => {
      const a = from(), b = place();
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * arc };
    };
    this.pose.flap = 1;
    this.to({ near }, ms);
    await this.kit.tween(ms, q => { k = q; }, 'inOut');
    if (this.place !== mine) return;
    this.place = place;
    this.pose.flap = 0;
  }

  // His workplace is the rim of the glass, in front of the counter.
  flyToWork(place, ms, options) {
    this.town.glass.sprite.el.before(this.sprite.el);
    return this.flyTo(place, ms, options);
  }

  async goHome(ms = 600) {
    this.sprite.front();
    await this.flyTo(this.seat, ms, { near: this.neutral.near });
    if (this.place !== this.seat) return;
    this.home = true;
    this.set(this.neutral);
    this.kit.stage.layers.main.append(this.sprite.el);
  }

  squawk(vol = 0.7) {
    this.kit.sfx('squeak', { pitch: 0.55, vol });
    this.kit.after(90, () => this.kit.sfx('squeak', { pitch: 0.45, vol }));
    this.set({ beak: 1 });
    this.to({ beak: 0 }, 260);
  }

  feathers(n = 8) {
    const c = this.sprite.center();
    this.kit.puff(c.x, c.y, { color: this.kit.color.stone.light, n });
  }

  poked() {
    if (this.town.touched(this.sprite.center()) || this.onPoke?.()) return;
    this.town.sounds.pigeon();
    this.set({ sqx: 1.25, sqy: 1.15 });
    this.to({ sqx: 1, sqy: 1 }, 420, 'elastic');
    if (this.home) this.town.pigeons.shuffle(this);
  }
}

export function createPigeons(town) {
  const { kit, layout, scenery } = town;
  const seats = [0, 1, 2].map(i => () => {
    const x = layout.wire.x + i * layout.wire.gap + pigeons.shift[i];
    return { x, y: scenery.wireY(x) + 3 };
  });
  const pigeons = {
    shift: [0, 0, 0],
    all: [],
    // The poked one moves aside and the others make room.
    shuffle(who) {
      const i = pigeons.all.indexOf(who);
      const go = pigeons.shift[i] > 0 ? -9 : 9;
      const from = [...pigeons.shift];
      kit.tween(300, k => pigeons.all.forEach((_, j) => { pigeons.shift[j] = lerp(from[j], j === i ? go * 1.6 : go * 0.5, k); }));
    },
    // They stop everything and lean in, a bit further each time.
    leanIn(amount, ms) {
      pigeons.all.filter(p => p.home).forEach(p => {
        p.to({ lean: 6 + amount * 12, look: 1 }, 160);
        kit.after(ms, () => p.home && p.to({ lean: 0, look: 0 }, 260));
      });
    },
    // Brings Bernard back down to earth by the strap of his bag.
    async carryDown(b, ms) {
      const p = pigeons.big;
      const above = () => { const s = b.spot(-20, -92); return { x: s.x, y: s.y + 4 }; };
      p.place = above;
      p.home = false;
      p.sprite.front();
      p.set({ near: 1.1, flap: 1, look: 0 });
      kit.sfx('hum', { pitch: 0.8, vol: 0.6 });
      const roll = kit.after(ms * 0.5, () => { p.to({ look: -1 }, 120); kit.sfx('hum', { pitch: 0.6, vol: 0.5 }); });
      await b.to({ lift: 0 }, ms, 'out');
      roll();
      p.goHome(800);
    },
  };
  pigeons.all = [
    new Pigeon(town, seats[0], { plump: 1.12 }),
    new Pigeon(town, seats[1], {}),
    new Pigeon(town, seats[2], { bent: true }),
  ];
  pigeons.big = pigeons.all[0];
  pigeons.small = pigeons.all[2];
  pigeons.small.neutral.size = pigeons.small.pose.size = 0.9;
  return pigeons;
}
