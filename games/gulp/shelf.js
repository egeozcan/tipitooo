// The four snacks. Each one never stops doing its trick, does it big when poked,
// and keeps it up in the child's hand.
import { SNACKS, snackArt } from './snack-art.js';
import { move } from './shapes.js';
import { lerp } from './motion.js';

const FOOT = 72; // the snack stands this far below the middle of its touch area
const PLAIN = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, skew: 0, leaves: 0 };
const TRICK_MS = { carrot: 1000, blueberry: 1050, jelly: 1000, cream: 1500 };
const STILL_A_POKE = 40;

const hump = k => Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
const part = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const easeOut = k => 1 - (1 - k) ** 3;
const spring = k => 1 - Math.cos(k * Math.PI * 4.5) * (1 - k) ** 2;

// The trick after a poke, t ms in.
const POKED = {
  carrot(t) {
    const up = easeOut(part(t, 70, 210)), down = part(t, 620, 1000);
    const tall = 1 - 0.24 * hump(part(t, 0, 110)) + 0.9 * (up - spring(down) * (down > 0));
    return { sy: tall, sx: 1 / Math.sqrt(Math.max(0.6, tall)), leaves: up * (1 - down) * Math.sin(t / 32) * 16, rot: up * (1 - down) * Math.sin(t / 90) * 3 };
  },
  blueberry(t) {
    const small = easeOut(part(t, 0, 200)), back = part(t, 780, 1050);
    const s = 1 - 0.65 * small + 0.65 * spring(back) * (back > 0);
    return { sx: s, sy: s, x: small * (1 - back) * Math.sin(t / 85) * 13, rot: small * (1 - back) * Math.sin(t / 85) * 14 };
  },
  jelly(t) {
    const hops = [[0, 380, 70], [380, 710, 50], [710, 980, 30]];
    const [from, to, h] = hops.find(([, end]) => t < end) || hops[2];
    const k = part(t, from, to), land = Math.max(0, 1 - Math.min(k, 1 - k) * 7);
    return { y: -hump(k) * h, sx: 1 + 0.26 * land - 0.1 * hump(k), sy: 1 - 0.3 * land + 0.14 * hump(k), skew: Math.sin(t / 45) * 7 };
  },
  cream(t) {
    const up = easeOut(part(t, 0, 800)), down = part(t, 950, 1500);
    return { y: -80 * (up - down * down), rot: 360 * easeOut(part(t, 120, 1050)), sx: 1 + Math.sin(t / 130) * 0.05, sy: 1 - Math.sin(t / 130) * 0.05 };
  },
};

// The small version, for ever. beat runs from 0 to 1 between two landings of the frog.
const IDLE = {
  carrot: t => ({ sy: 1.03 + 0.12 * Math.max(0, Math.sin(t / 420)) ** 2, sx: 1 - 0.04 * Math.max(0, Math.sin(t / 420)) ** 2, leaves: Math.sin(t / 260) * 5 }),
  blueberry: t => { const s = 0.9 + 0.1 * Math.cos(t / 520); return { sx: s, sy: s, rot: Math.sin(t / 700) * 4 }; },
  jelly: (t, beat) => { const land = Math.max(0, 1 - Math.min(beat, 1 - beat) * 8); return { y: -hump(beat) * 16, sx: 1 + 0.1 * land, sy: 1 - 0.13 * land + 0.04 * hump(beat) }; },
  cream: t => ({ y: -20 + Math.sin(t / 560) * 6, rot: Math.sin(t / 900) * 5 }),
};

// Carried by a finger. v is how fast it moves, in units per frame.
const IN_HAND = {
  carrot: t => ({ sy: 1.4, sx: 0.88, leaves: Math.sin(t / 60) * 10, y: 20 }),
  blueberry: t => ({ sx: 0.7, sy: 0.7, x: Math.sin(t / 40) * 2.5, y: -18 }),
  jelly: (t, beat, v) => ({ skew: Math.max(-20, Math.min(20, -v.x * 1.6)), sy: 1 + Math.sin(t / 60) * 0.05, sx: 1 - Math.sin(t / 60) * 0.05 }),
  cream: (t, beat, v) => ({ y: -34 + Math.sin(t / 240) * 5, x: -v.x * 1.4, rot: Math.max(-24, Math.min(24, -v.x * 1.3)) }),
};

class Snack {
  constructor(shelf, name, place) {
    const { kit } = shelf;
    Object.assign(this, { shelf, kit, name, place, pose: { ...PLAIN }, grown: 0, poked: -9999, v: { x: 0, y: 0 }, last: null });
    this.sprite = kit.stage.add(`<g class="sn-shadow">${kit.art.shadow(46, 9, FOOT + 2)}</g><g class="sn" data-snack="${name}">${snackArt(kit, name)}</g>`, { ...shelf.home(place), layer: 'front' });
    this.body = this.sprite.find('.sn');
    this.shadow = this.sprite.find('.sn-shadow');
    this.leaves = this.sprite.find('.sn-leaves');
    this.tap = kit.tap(this.sprite, pt => this.poke(pt), { hit: 85 });
    this.drag = kit.drag(this.sprite, {
      home: shelf.home(place), hit: 85, lift: 1, keep: true,
      get quiet() { return shelf.closed; },
      targets: () => (kit.near(this.sprite, this.drag.home, 100) ? [] : shelf.targets(this)),
      onGrab: () => { this.moved = false; },
      onMove: (pt, target) => this.carry(pt, target),
      onDrop: target => this.drop(target),
    });
    this.grow();
  }

  get ready() { return this.grown > 0.5; }
  get held() { return this.sprite.dragging; }
  get tricking() { return this.now - this.poked < TRICK_MS[this.name]; }

  poke(pt) {
    this.touchedAt = pt;
    if (this.shelf.poked(this, pt)) this.trick();
  }

  // Shows off. Also the way a snack says "take me".
  trick(vol = 1) {
    this.stopTune?.();
    this.stopTune = this.shelf.sounds.motif(this.name, vol);
    this.poked = this.now;
  }

  carry(pt, target) {
    if (!this.moved && this.touchedAt && this.kit.near(pt, this.touchedAt, STILL_A_POKE)) return;
    if (!this.moved) {
      this.moved = true;
      this.poked = -9999;
      this.stopTune?.();
      if (this.name === 'blueberry' && !this.shelf.closed) this.kit.sfx('squeak', { pitch: 1.5, vol: 0.5 });
      this.shelf.lifted(this);
    }
    this.shelf.hovered(this, target);
  }

  drop(target) {
    this.shelf.hovered(this, null);
    if (!this.shelf.dropped(this, target)) return false;
    this.sprite.set(this.drag.home);
    this.grown = 0;
    this.kit.after(400, () => this.grow());
    return true;
  }

  grow() {
    this.grown = 0.01;
    this.kit.sfx('pop', { pitch: 1.3, vol: 0.5 });
    this.kit.tween(380, k => { this.grown = Math.max(0.01, k); }, 'back');
  }

  step(dt, t) {
    this.now = t;
    const { sprite, name } = this;
    if (!this.held && this.moved) {
      this.moved = false;
      this.shelf.hovered(this, null);
    }
    const last = this.last || sprite;
    const k = Math.min(1, dt / 50);
    this.v = { x: lerp(this.v.x, (sprite.x - last.x) * (16 / dt), k), y: 0 };
    this.last = { x: sprite.x, y: sprite.y };

    const beat = this.shelf.beat();
    const t0 = t - this.poked;
    const tricking = t0 < TRICK_MS[name];
    const wish = { ...PLAIN, ...(this.held && this.moved ? IN_HAND[name](t, beat, this.v) : tricking ? POKED[name](t0) : IDLE[name](t + this.place * 700, beat)) };
    const follow = 1 - Math.exp(-dt / (tricking ? 16 : 45));
    for (const key in PLAIN) this.pose[key] = lerp(this.pose[key], wish[key], follow);
    if (!tricking && Math.abs(this.pose.rot) > 90) this.pose.rot = 0;
    this.render();
  }

  render() {
    const p = this.pose, g = this.grown;
    // The cream spins round its middle, everything else is moved at the foot.
    const pivot = this.name === 'cream' ? 62 : 0;
    this.body.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(FOOT + p.y - pivot * g).toFixed(1)}) rotate(${p.rot.toFixed(1)}) skewX(${p.skew.toFixed(1)}) scale(${(p.sx * g).toFixed(3)} ${(p.sy * g).toFixed(3)}) translate(0 ${pivot})`);
    this.leaves?.setAttribute('transform', `rotate(${p.leaves.toFixed(1)} 0 -104)`);
    const near = this.held ? 0 : Math.max(0.35, 1 + p.y / 130) * g;
    move(this.shadow, 0, 0, 0, near, 1);
  }
}

export class Shelf {
  // hooks: targets(snack), lifted(snack), hovered(snack, target), dropped(snack, target), beat(), sounds,
  // poked(snack, point), which says whether the snack may answer with its trick
  constructor(kit, layout, hooks) {
    Object.assign(this, { kit, layout, ...hooks, snacks: [], closed: false });
    kit.onLayout(() => this.snacks.forEach(s => {
      s.drag.home = this.home(s.place);
      if (!s.held) s.sprite.set(s.drag.home);
    }));
    kit.frame((dt, t) => this.snacks.forEach(s => s.step(dt, t)));
  }

  home(place) {
    const [x, y] = this.layout.snacks[place];
    return { x, y };
  }

  add(name) {
    const snack = new Snack(this, name, this.snacks.length);
    this.snacks.push(snack);
    return snack;
  }

  // Nothing more to pick up, and not a sound: something is about to happen.
  close() {
    this.closed = true;
    this.snacks.forEach(s => {
      s.stopTune?.();
      s.drag.enabled = false;
    });
  }

  get missing() { return SNACKS.filter(n => !this.find(n)); }
  get held() { return this.snacks.find(s => s.held && s.moved); }
  find(name) { return this.snacks.find(s => s.name === name); }
}
