// Things that are only what they seem to be. They are ticklish too: rubbing answers at once,
// and when their little tank is full they do their trick.
import { clamp, dot, lerp, move, show, tuft, write } from './paint.js';
import { berry, berryAt, boulder, bush, butterfly, flowers, groundShadow, ladybird, leaf, log, mushroom, sapling, sun } from './scenery.js';
import { Chuckle, Tank, shove } from './tickle.js';
import { Mover } from './mover.js';
import { spring } from './spring.js';

const TRICK_MS = 700;

const KINDS = {
  rock: {
    art: (kit, look, shape) => boulder(kit, look, shape), width: 86, gap: 90, every: 26, spring: { stiffness: 230, damping: 6 }, limit: 11,
    pose: (el, a, d) => {
      const rot = clamp(a * 0.7, -10, 10) - 17 * d.trick;
      write(el, 'transform', `rotate(${rot.toFixed(2)} ${rot > 0 ? 66 : -66} 0) scale(1 ${d.grown.toFixed(3)})`);
    },
    rub: ({ laughs }) => laughs.grind(),
    trick: ladybirdParade,
  },
  mushroom: {
    art: kit => mushroom(kit.color), width: 58, gap: 110, spring: {}, limit: 22,
    rub: ({ kit, size }, zest) => kit.sfx('squeak', { pitch: lerp(1.15, 0.7, size - 0.5) + zest * 0.35, vol: 0.8 }),
    trick: sitDownFlat,
  },
  bush: {
    art: (kit, look) => bush(kit.color, look), width: 100, gap: 120, spring: {}, limit: 16,
    rub: ({ kit }, zest) => kit.sfx('rustle', { pitch: 0.9 + zest * 0.4 }),
    trick: dropBerries,
  },
  sapling: {
    art: (kit, look) => sapling(kit.color, look), width: 34, gap: 130, spring: { stiffness: 900, damping: 5 }, limit: 26, strength: 2.2,
    rub: ({ kit }, zest) => kit.sfx('boing', { pitch: 1.6 + zest * 0.4, vol: 0.35 }),
    trick: spinLeaf,
  },
  log: {
    art: kit => log(kit.color), width: 100, r: 100, gap: 130, spring: { stiffness: 260, damping: 8 }, limit: 7,
    rub: ({ kit, mover }, zest, pt) => kit.note(['C5', 'D5', 'E5', 'G5', 'A5'][clamp(Math.floor((pt.x - mover.pos.x + 95) / 38), 0, 4)], { ms: 160, type: 'flute', vol: 0.4 }),
    trick: hoot,
  },
  flowers: {
    art: (kit, look) => flowers(kit.color, look), width: 0, r: 75, gap: 90, spring: { stiffness: 120, damping: 5 }, limit: 26,
    pose: (el, a, d, me) => me.heads.forEach((h, i) => write(h, 'transform', `translate(0 0) rotate(${(a * (0.7 + i * 0.25)).toFixed(1)})`)),
    rub: ({ kit }) => kit.note(kit.pick(['E6', 'G6', 'A6']), { ms: 120, type: 'bell', vol: 0.26 }),
    trick: sendButterfly,
  },
  sun: {
    art: kit => sun(kit.color), layer: 'back', width: 0, r: 80, centred: true, gap: 260, spring: { stiffness: 200, damping: 7 }, limit: 12,
    pose: (el, a, d, me, dt) => {
      me.spin = (me.spin || 0) + dt * (0.006 + me.speed * 0.3);
      me.speed *= 1 - Math.min(1, dt / 500);
      write(me.rays, 'transform', `rotate(${(me.spin % 360).toFixed(1)})`);
      write(el, 'transform', `scale(${(1 + Math.abs(a) / 80).toFixed(3)})`);
    },
    rub: (me, zest) => { me.speed = Math.min(1, me.speed + 0.35 + zest); me.kit.sfx('hum', { pitch: 1.1 + zest * 0.5 }); },
    trick: me => { me.speed = 2.4; me.kit.sfx('sparkle', { pitch: 0.8, vol: 0.7 }); me.kit.sparkle(me.mover.pos.x, me.mover.pos.y, { n: 8 }); },
  },
  cloud: {
    art: (kit, look, w) => kit.art.cloud(w), layer: 'back', width: 0, r: 80, centred: true, gap: 220, spring: { stiffness: 120, damping: 6 }, limit: 34,
    pose: (el, a) => write(el, 'transform', `scale(${(1 + Math.abs(a) / 60).toFixed(3)} ${(1 - Math.abs(a) / 90).toFixed(3)})`),
    rub: ({ kit }, zest) => kit.sfx('whoosh', { pitch: 0.8 + zest * 0.5, vol: 0.4 }),
    trick: rain,
  },
};

const jellyPose = (el, a, d) =>
  write(el, 'transform', `skewX(${(-a).toFixed(2)}) scale(${(1 - Math.abs(a) / 90 + d.flat * 0.32).toFixed(3)} ${((1 + Math.abs(a) / 90) * d.grown * (1 - d.flat * 0.68)).toFixed(3)})`);

export class Plain {
  constructor(world, name, spot, { variant = 0, grown = 1 } = {}) {
    const { kit, look } = world;
    this.kind = KINDS[name];
    this.name = name;
    this.world = world;
    this.kit = kit;
    this.laughs = world.laughs;
    const art = this.kind.art(kit, look, variant);
    this.sprite = kit.stage.add(`${this.kind.width ? groundShadow(this.kind.width) : ''}<g class="j">${art}</g>`, { ...spot(), layer: this.kind.layer || 'main' });
    this.mover = new Mover(kit, this.sprite, spot);
    this.el = this.sprite.find('.j');
    this.shade = this.sprite.find('.shade');
    this.rays = this.sprite.find('.rays');
    this.heads = this.sprite.findAll('.flower');
    this.jelly = spring(this.kind.spring);
    this.dials = { grown, trick: 0, flat: 0 };
    this.speed = 0;
    this.r = this.kind.r || 105;
    this.chuckle = new Chuckle(kit, { every: this.kind.every, gap: this.kind.gap });
    this.tank = new Tank(TRICK_MS, { onFull: () => this.doTrick() });
    this.active = true;
  }
  get size() { return this.mover.pos.scale; }

  at() {
    const { x, y, scale } = this.mover.pos;
    return this.kind.centred ? { x, y } : { x, y: y - (this.kind.r === 75 ? 40 : 75) * scale };
  }

  tickle(touch) {
    shove(this.jelly, touch, this.kind.strength);
    this.tank.touch(touch);
    if (this.chuckle.due(touch)) this.kind.rub(this, this.world.hand.zest, touch.pt);
  }

  async doTrick() {
    this.tank.open = false;
    this.world.onTrick?.(this);
    await this.kind.trick(this);
    this.tank.empty();
    this.tank.open = true;
  }

  dial(name, to, ms, ease = 'out') {
    const from = this.dials[name];
    return this.kit.tween(ms, k => { this.dials[name] = lerp(from, to, k); }, ease);
  }
  rise() {
    this.kit.sfx('pop', { pitch: 0.9 + (this.world.popped = ((this.world.popped || 0) + 1) % 6) * 0.13 });
    return this.dial('grown', 1, 350, 'back');
  }
  async sink() {
    this.active = false;
    await this.dial('grown', 0, 250, 'in');
    this.remove();
  }
  remove() {
    this.active = false;
    this.world.forget(this);
    this.sprite.remove();
  }

  update(dt) {
    this.jelly.step(dt, this.kind.limit);
    this.mover.update(dt);
    (this.kind.pose || jellyPose)(this.el, this.jelly.a, this.dials, this, dt);
    if (this.shade) write(this.shade, 'opacity', (0.15 * clamp(this.dials.grown, 0, 1)).toFixed(3));
  }
}

// --- the tricks ---
async function ladybirdParade({ kit, sprite, mover, dials, world }) {
  const lift = (to, ms) => kit.tween(ms, k => { dials.trick = to ? k : 1 - k; }, 'inOut');
  lift(1, 260);
  const { scale } = mover.pos;
  const walk = async i => {
    await kit.wait(180 + i * 190);
    if (sprite.removed) return;
    const bug = kit.stage.add(ladybird(kit.color), { x: 0, y: 0, scale: 0 });
    let steps = 0;
    await kit.tween(1300, k => {
      const angle = lerp(Math.PI * 0.62, -0.25, k);
      const { x, y } = mover.pos;
      bug.set({
        x: x + Math.cos(angle) * 108 * scale, y: y + 6 + Math.sin(angle) * 20 * scale - Math.abs(Math.sin(k * 22)) * 4,
        scale: 1.25 * scale * clamp(Math.min(k * 9, (1 - k) * 9), 0, 1), rot: Math.sin(k * 44) * 5,
      });
      if (k * 8 > steps) { steps++; kit.sfx('click', { pitch: 1.6, vol: 0.5 }); }
    }, 'linear');
    bug.remove();
  };
  await Promise.all([0, 1, 2, 3, 4].map(walk));
  await lift(0, 240);
  world.laughs.grind();
}

async function sitDownFlat(me) {
  const { kit, mover } = me;
  kit.synth(({ ctx, out, t, noise }) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400, t);
    f.frequency.exponentialRampToValueAtTime(300, t + 0.4);
    const n = noise();
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + 0.5);
  });
  kit.puff(mover.pos.x, mover.pos.y - 50, { color: kit.color.sand.light, n: 8 });
  await me.dial('flat', 1, 330, 'inOut');
  await kit.wait(420);
  kit.sfx('boing');
  await me.dial('flat', 0, 620, 'elastic');
}

async function dropBerries(me) {
  const { kit, sprite, mover, world } = me;
  const berries = sprite.findAll('.berry');
  for (let i = 0; i < 3; i++) {
    const { x, y, scale } = mover.pos;
    show(berries[i], false);
    world.debris.throw(berry(kit.color), { x: x + berryAt[i][0] * scale, y: y + berryAt[i][1] * scale, vx: [-150, 60, 190][i], vy: -260, floor: y + 10 + i * 6, scale: scale * 1.1, life: 1900 });
    kit.sfx('pluck', { pitch: [1.2, 1, 0.8][i] });
    await kit.wait(130);
  }
  await kit.wait(1700);
  berries.forEach((el, i) => {
    show(el, true);
    kit.tween(300, k => move(el, berryAt[i][0], berryAt[i][1], 0, k), 'back');
  });
}

async function spinLeaf(me) {
  const { kit, sprite, mover, world } = me;
  const top = sprite.find('.top-leaf');
  const { x, y, scale } = mover.pos;
  show(top, false);
  kit.sfx('pluck', { pitch: 1.5 });
  world.debris.throw(leaf(world.look.pine), { x, y: y - 130 * scale, vx: kit.rand(-120, 120), vy: -180, flutter: 1, spin: 500, floor: y + 4, bounce: 0, scale, life: 2200 });
  await kit.wait(900);
  show(top, true);
  kit.sfx('pop', { pitch: 1.4 });
  await kit.tween(420, k => write(top, 'transform', `translate(0 -120) scale(${k.toFixed(3)}) translate(0 120)`), 'back');
}

function hoot({ kit, mover, jelly }) {
  const { x, y } = mover.pos;
  kit.note('C4', { ms: 700, type: 'flute', vol: 0.75 });
  jelly.push(60);
  kit.puff(x - 80, y - 40, { color: kit.color.sand.base, n: 7 });
  return kit.wait(800);
}

async function sendButterfly({ kit, world, mover }) {
  kit.note('A6', { ms: 200, vol: 0.3 });
  const { x, y } = mover.pos;
  await world.butterfly.outing([{ x: x + 90, y: y - 190 }, { x: x - 110, y: y - 230 }]);
}

async function rain({ kit, mover, world }) {
  const { x, y } = mover.pos;
  for (let i = 0; i < 3; i++) {
    world.debris.throw(`<path d="M0-16C10-2 11 4 11 8A11 11 0 0 1-11 8C-11 4-10-2 0-16Z" fill="${kit.color.ocean.light}"/>${dot(-4, 5, 3, '#fff')}`, { x: x - 40 + i * 40, y: y + 40, vy: 80, floor: world.edge.y + 20, life: 1300, bounce: 0.2 });
    kit.sfx('bubble', { pitch: 1.3 - i * 0.2 });
    await kit.wait(150);
  }
}

// --- the butterfly lives in the flower patch, and knows who is hiding ---
export class Butterfly {
  constructor(kit, home) {
    this.kit = kit;
    this.home = home;
    this.sprite = kit.stage.add(butterfly(kit.color), { ...home(), scale: 0.8, layer: 'front' });
    this.wings = this.sprite.findAll('.wing');
    this.mover = new Mover(kit, this.sprite, home);
    this.busy = false;
  }
  async outing(stops, onStop) {
    if (this.busy) return;
    this.busy = true;
    for (const stop of stops) {
      await this.mover.fly(() => stop, { ms: 700, height: 60, ease: 'inOut' });
      await onStop?.();
    }
    await this.mover.fly(this.home, { ms: 900, height: 90, ease: 'inOut' });
    this.busy = false;
  }
  update(dt, t) {
    this.mover.update(dt);
    const flap = this.mover.flying ? 0.25 + 0.75 * Math.abs(Math.sin(t / 55)) : 0.55 + 0.45 * Math.sin(t / 500);
    this.wings.forEach((el, i) => write(el, 'transform', `scale(${((i ? 1 : -1) * flap).toFixed(2)} 1)`));
  }
}

// --- meadow and sky answer everywhere ---
export function meadowTouch(world) {
  const { kit, look } = world;
  let last = { x: -999, y: 0 };
  let blades = 0;
  return {
    tickle({ pt, rest }) {
      if (rest || Math.hypot(pt.x - last.x, pt.y - last.y) < 46 || blades > 10) return;
      last = pt;
      blades++;
      kit.sfx('rustle', { pitch: 1.3, vol: 0.45 });
      const grass = kit.stage.add(tuft(look.meadow.shade, 1.4), { x: pt.x, y: pt.y + 14, scale: 0, rot: kit.rand(-14, 14) });
      grass.to({ scale: 1 }, 260, 'elastic').then(() => kit.wait(260)).then(() => grass.to({ scale: 0 }, 200)).then(() => { grass.remove(); blades--; });
    },
  };
}
export function skyTouch(world) {
  const { kit } = world;
  let last = { x: -999, y: 0 };
  let ready = true;
  return {
    tickle({ pt, rest }) {
      if (rest || !ready || Math.hypot(pt.x - last.x, pt.y - last.y) < 70) return;
      last = pt;
      ready = false;
      kit.after(90, () => { ready = true; });
      kit.puff(pt.x, pt.y, { n: 4 });
      kit.sfx('whoosh', { pitch: clamp(1.7 - pt.y / 600, 0.6, 1.7), vol: 0.32 });
    },
  };
}

