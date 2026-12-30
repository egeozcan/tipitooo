// After a rescue the Mud tries something on. It is never a boot.
import { mudFoot } from './art-mud.js';
import { THINGS, ON_FOOT } from './art-things.js';
import { carry } from './carry.js';
import { clamp, lerp, smooth } from './layout.js';
import { LINES } from './lines.js';
import { move, put, show } from './shapes.js';

const WAITS = 3500;            // ms without a finger, and the guest throws it himself
const STAYS = 3000;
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

// The bare foot comes up and wants something. The guest holds up what was lying in the mud, the child brings it.
export async function tryOn(world, thing, guest, first = false) {
  const { kit, mud, sounds, talk, drops } = world;
  const foot = new BareFoot(world);
  const stop = kit.frame((dt, now) => {
    foot.draw(now);
    foot.wiggle = Math.max(0.25, foot.wiggle - dt / 900);
  });
  mud.noPillar();
  mud.mood = 'up';
  mud.width = 0.95;

  const on = ON_FOOT[thing], size = on.k || 1, held = guest.k * 1.25;
  const item = kit.stage.add(THINGS[thing](), { parent: world.layers.top, y: 3000 });
  guest.wear(null);
  guest.squash = -0.1;
  foot.wiggle = 1.4;
  sounds.bloop();
  kit.tween(460, k => { foot.up = k; }, 'back');
  // the voice button knows what the foot wants, but only the first foot says so
  if (first) talk.task(LINES.footOne); else kit.instruction(LINES.footOne, { silent: true });
  let shown = 0;
  await carry(world, {
    wait: WAITS,
    ready: () => foot.up > 0.9,
    goal: () => { const p = foot.place(world.L); return { x: p.x + on.x * p.k, y: p.y + on.y * p.k }; },
    from(now) {
      shown = Math.min(1, shown + 0.08);
      const h = guest.headTop();
      return { x: h.x, y: h.y - (20 + 26 * Math.abs(Math.sin(now / 190))) * shown };
    },
    draw({ where, x, y, vx, k, now }) {
      if (where !== 'fly') { foot.wiggle = Math.max(foot.wiggle, 1); guest.wave = 1; }
      const turn = where === 'held' ? Math.sin(now / 190) * 9 : where === 'hand' ? clamp(vx * 1.2, -26, 26) : (360 + on.rot) * k;
      item.set({ x, y, rot: turn, scale: where === 'fly' ? lerp(held, size * foot.place(world.L).k, k) : where === 'hand' ? Math.max(held, 0.8) : held });
    },
  });
  item.remove();

  // and there it sits
  foot.wear.innerHTML = `<g transform="translate(${on.x} ${on.y}) rotate(${on.rot}) scale(${size})"><g class="thing">${THINGS[thing]()}</g></g>`;
  const hung = foot.wear.querySelector('.thing'), trick = foot.wear.querySelector('.trick');
  foot.wiggle = 1.5;
  foot.stretch = -0.16;
  mud.lookAt = { x: world.L.cx, y: world.L.S - 260 };
  mud.jolt(1.2);
  drops.burst(world.L.cx, world.L.S - 10, { n: 6, speed: 330 });
  sounds.trick[thing]();
  talk.later(LINES.notABoot[thing]);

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
  kit.tween(520, k => { foot.up = 1 - smooth(k); }, 'linear').then(() => { stop(); stopTrick(); foot.remove(); });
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
