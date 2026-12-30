// After a rescue the Mud tries something on. It is never a boot.
import { mudFoot } from './art-mud.js';
import { THINGS, ON_FOOT } from './art-things.js';
import { clamp, lerp, smooth } from './layout.js';
import { move, put, show } from './shapes.js';

const STAYS = 4000;
const HIDDEN = 250;            // how far below the lip a foot waits

// One bare foot (or a pair of them) that can come up out of the lip.
export class BareFoot {
  constructor(world, side = 0) {
    Object.assign(this, { world, side, up: 0, rot: 0, wiggle: 0, stretch: 0, hop: 0 });
    this.s = world.kit.stage.add(`<g class="flip">${mudFoot()}</g><g class="wear"></g>`, { parent: world.layers.well, y: 3000 });
    this.toes = this.s.findAll('.toe');
    this.wear = this.s.find('.wear');
    if (side > 0) this.s.find('.flip').setAttribute('transform', 'scale(-1 1)');
  }
  place(L) { return this.side ? { x: L.cx + this.side * L.feet.dx, y: L.feet.y, k: L.feet.k } : L.foot; }
  draw(now) {
    const p = this.place(this.world.L);
    const breath = Math.sin(now / 500 + this.side) * 0.015;
    Object.assign(this.s, { x: p.x, y: p.y + (1 - this.up) * HIDDEN * p.k - this.hop });
    put(this.s.el, 'transform', `translate(${p.x.toFixed(1)} ${this.s.y.toFixed(1)}) rotate(${(this.rot + this.side * 6).toFixed(1)}) scale(${(p.k * (1 - breath)).toFixed(3)} ${(p.k * (1 + breath + this.stretch)).toFixed(3)})`);
    show(this.s.el, this.up > 0.01);
    this.toes.forEach((el, i) => move(el, 0, Math.sin(now / 90 + i * 0.9) * 7 * this.wiggle, 0, 1));
  }
  remove() { this.s.remove(); }
}

export async function tryOn(world, thing, guest, line) {
  const { kit, mud, sounds, talk, drops, L } = world;
  const foot = new BareFoot(world);
  let stop = kit.frame((dt, now) => {
    foot.draw(now);
    foot.wiggle = Math.max(0.25, foot.wiggle - dt / 900);
  });
  mud.noPillar();
  mud.mood = 'up';
  mud.width = 0.95;

  // the guest throws it back
  const item = kit.stage.add(THINGS[thing](), { parent: world.layers.top });
  const from = guest.headTop(), size = guest.k;
  guest.wear(null);
  guest.squash = -0.1;
  kit.sfx('whoosh', { vol: 0.5 });
  mud.lookAt = item;
  await kit.tween(420, k => {
    item.set({ x: lerp(from.x, world.L.cx, k), y: lerp(from.y, world.L.S - 20, k) - Math.sin(Math.PI * k) * 190, rot: 360 * k, scale: lerp(size, 1, k) });
  }, 'linear');
  sounds.blup(0.8);
  drops.burst(L.cx, L.S - 10, { n: 6, speed: 330 });
  item.remove();

  // and up it comes, dressed for the occasion
  const on = ON_FOOT[thing];
  foot.wear.innerHTML = `<g transform="translate(${on.x} ${on.y}) rotate(${on.rot}) scale(${on.k || 1})"><g class="thing">${THINGS[thing]()}</g></g>`;
  const hung = foot.wear.querySelector('.thing'), trick = foot.wear.querySelector('.trick');
  foot.wiggle = 1.4;
  mud.lookAt = { x: foot.place(L).x, y: L.S - 260 };
  sounds.bloop();
  await kit.tween(460, k => { foot.up = k; }, 'back');
  sounds.trick[thing]();
  talk.later(line);

  // every touch makes it do its trick again
  let since = 0, again = 1, falling = false;
  const play = () => {
    since = 0;
    foot.wiggle = 1.5;
    foot.stretch = -0.08;
    mud.jolt(0.8);
    sounds.trick[thing]();
    if (++again % 3 === 0) sounds.giggle(0.8);
  };
  const stopTrick = kit.frame(ms => {
    since += ms / 1000;
    foot.stretch *= Math.exp(-ms / 120);
    if (falling) return;
    TRICK[thing](trick, hung, foot, since);
  });
  const mode = {
    answers(pt) {
      const p = foot.place(world.L);
      const near = Math.abs(pt.x - p.x) < 170 && pt.y > p.y - 360 * p.k && pt.y < p.y + 60;
      play();
      return near;
    },
    next: () => (foot.up > 0.9 && !falling ? { tap: { x: foot.place(world.L).x, y: foot.place(world.L).y - 100 * foot.place(world.L).k } } : null),
  };
  world.setMode(mode);
  await kit.wait(STAYS);

  // off it falls, and the foot sighs
  falling = true;
  foot.wiggle = 0;
  mud.mood = 'rest';
  kit.sfx('slide', { pitch: 0.5, vol: 0.3 });
  sounds.aah();
  await kit.tween(380, k => {
    move(hung, 90 * k, 330 * k * k - 60 * Math.sin(Math.PI * k), 200 * k, 1);
    foot.rot = -7 * k;
  }, 'linear');
  sounds.blup(0.7);
  world.setMode(null);
  kit.tween(520, k => { foot.up = 1 - smooth(k); }, 'linear').then(() => { stop(); stopTrick(); foot.remove(); stop = null; });
  mud.lookAt = null;
}

const TRICK = {
  cup(trick, hung, foot, t) {
    // spins on the big toe like a top
    const k = clamp(1 - t / 0.9);
    move(trick, 0, 0, Math.sin(t * 22) * 9 * k, Math.cos(t * 17 * k) * 0.35 * k + 1 - 0.35 * k, 1);
    move(hung, 0, -30 * Math.sin(Math.PI * clamp(t / 0.35)));
  },
  bucket(trick, hung, foot, t) {
    const k = clamp(t / 0.42);
    move(hung, 0, -86 * Math.sin(Math.PI * k), 10 * Math.sin(Math.PI * k * 2));
    move(trick, 0, 0, 0, 1, k >= 1 ? 1 - 0.12 * Math.max(0, Math.sin(clamp((t - 0.42) / 0.2) * Math.PI)) : 1);
  },
  umbrella(trick, hung, foot, t) {
    // shuts, opens with a foomp, and lifts the foot on tiptoe
    const shut = t < 0.14 ? 1 - t / 0.14 : clamp((t - 0.14) / 0.16);
    const over = 1 + 0.16 * Math.sin(clamp((t - 0.3) / 0.35) * Math.PI);
    put(trick, 'transform', `scale(${(lerp(0.16, 1, shut) * over).toFixed(3)} ${lerp(1.15, 1, shut).toFixed(3)})`);
    foot.hop = 38 * Math.sin(Math.PI * clamp((t - 0.24) / 0.7));
  },
  bell(trick, hung, foot, t) {
    const k = clamp(1 - t / 1.4);
    put(trick, 'transform', `translate(0 -50) rotate(${(Math.sin(t * 13) * 34 * k).toFixed(1)}) translate(0 50)`);
  },
};
