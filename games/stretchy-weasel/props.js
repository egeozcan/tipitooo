// What lies in the puddle: stumps, logs, islands, reeds and lilies. They rise and sink with each
// round, and every one of them answers a touch or a bump in its own way.
import * as draw from './art-forest.js';
import { dist, nearestOn, unit } from './geometry.js';
import { show, part } from './paint.js';

const TUFT_GAP = 36;
const SHORE_REEDS = [[-112, 2], [-78, 8], [-46, 6], [-18, 10], [14, 6], [44, 10], [76, 5], [106, 8]];  // a wall grows wide where it meets the far shore
const STAGGER = [-13, 9, -3, 14, -9, 4];   // sideways, so that a wall seen lengthwise isn't a pole
const LILY_REACH = 75;
const OFFSCREEN = 420;               // how far a wall goes on beyond the edge of the puddle
const SHORE_Y = 40;

export class Props {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    this.space = world.space;
    this.items = [];
    this.lilies = [];
    this.tufts = [];
    this.growth = 1;
    this.reeds = this.kit.stage.add('', { layer: 'front' });
    this.kit.onLayout(() => this.#redraw());
    this.kit.frame(dt => this.#sway(dt));
  }

  get obstacles() { return this.items; }

  // --- a round's landscape ---

  async rise(layout) {
    const { kit } = this;
    const mine = layout.obstacles.map(o => ({ ...o, sprite: kit.stage.add('', { layer: 'back', scale: 0 }) }));
    const buds = layout.lilies.map(at => ({ at, open: false, taken: false, sprite: kit.stage.add('', { layer: 'back', scale: 0 }) }));
    this.items = mine;
    this.lilies = buds;
    this.#redraw();
    this.#grow(0, 1, 700);
    [...mine, ...buds].forEach((item, i) => kit.after(i * 90, () => {
      kit.sfx('bubble', { pitch: 0.7 + i * 0.12, vol: 0.5 });
      item.sprite.to({ scale: 1 }, 420, 'back');
    }));
  }

  sink() {
    const { kit } = this;
    const old = [...this.items, ...this.lilies];
    this.items = [];
    this.lilies = [];
    if (old.length) kit.sfx('bubble', { pitch: 0.6 });
    this.#grow(1, 0, 260);
    return Promise.all(old.map(async item => {
      await item.sprite.to({ scale: 0 }, 280, 'in');
      item.sprite.remove();
    }));
  }

  // Reeds shoot up (or duck away) one after the other.
  #grow(from, to, ms) {
    const mine = (this.growing = {});
    this.growth = from;
    this.kit.tween(ms, k => {
      if (this.growing !== mine) return;
      if (k === 1 && to === 0) { this.#drawReeds(); return; }
      this.growth = from + (to - from) * k;
      this.tufts.forEach(t => { t.stir = true; });
    }, 'linear');
  }

  // --- drawing: some things look different when the screen is turned ---

  #redraw() {
    for (const item of this.items) this.#drawItem(item);
    for (const lily of this.lilies) {
      lily.sprite.art(draw.lily(this.kit)).set(this.space.toStage(lily.at));
      show(lily.sprite.find('.bud'), !lily.open);
      show(lily.sprite.find('.bloom'), lily.open);
    }
    this.#drawReeds();
  }

  #drawItem(item) {
    const { kit, space } = this;
    const a = space.toStage(item.a), b = space.toStage(item.b);
    if (item.kind === 'stump') item.sprite.art(draw.stump(kit, item.r)).set(a);
    if (item.kind === 'island') item.sprite.art(draw.island(kit)).set(a);
    if (item.kind === 'log' || item.kind === 'reeds') {
      const far = this.#outerEnd(item);
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const local = p => ({ x: p.x - middle.x, y: p.y - middle.y });
      const [from, to] = far.end === 'b' ? [local(far.at), local(a)] : [local(far.at), local(b)];
      item.sprite.set(middle);
      if (item.kind === 'log') item.sprite.art(draw.log(kit, from, to, item.r) + (far.shore ? `<g transform="translate(${from.x} ${from.y})">${draw.shoreBush(kit)}</g>` : ''));
      else item.sprite.art(draw.mudBank(kit, from, to, item.r));
    }
  }

  // A wall that leaves the puddle goes on beyond the picture, or comes out of the bushes on the far shore.
  #outerEnd(item) {
    const outside = p => p.y < 0 || p.y > 800;
    const end = outside(item.b) ? 'b' : 'a';
    const at = this.space.toStage(item[end]);
    if (!outside(item[end])) return { end, at };
    if (at.y < 0) return { end, at: { x: at.x, y: SHORE_Y - 14 }, shore: true };
    const out = unit(this.space.toStage(item[end === 'a' ? 'b' : 'a']), at);
    return { end, at: { x: at.x + out.x * OFFSCREEN, y: at.y + out.y * OFFSCREEN } };
  }

  #drawReeds() {
    const spots = [];
    for (const wall of this.items.filter(i => i.kind === 'reeds')) {
      const far = this.#outerEnd(wall);
      const near = this.space.toStage(wall[far.end === 'a' ? 'b' : 'a']);
      const root = far.shore ? { x: far.at.x, y: SHORE_Y + 40 } : far.at;
      const along = dist(root, near), steps = Math.max(1, Math.round(along / TUFT_GAP));
      const upright = Math.abs(near.y - root.y) > Math.abs(near.x - root.x);
      for (let i = 0; i <= steps; i++) {
        const zigzag = upright ? STAGGER[i % STAGGER.length] : 0;
        spots.push({ x: root.x + ((near.x - root.x) * i) / steps + zigzag, y: root.y + ((near.y - root.y) * i) / steps });
      }
      if (far.shore) spots.push(...SHORE_REEDS.map(([dx, dy]) => ({ x: far.at.x + dx, y: SHORE_Y + dy })));
    }
    spots.sort((p, q) => p.y - q.y);
    this.reeds.art(spots.map((p, i) => part('tuft', draw.tuft(this.kit, i))).join(''));
    const els = this.reeds.findAll('.tuft');
    this.tufts = spots.map((p, i) => ({ ...p, el: els[i], angle: 0, speed: 0, lean: 0, delay: i / spots.length, stir: true }));
  }

  #sway(dt) {
    const h = Math.min(dt, 40) / 1000;
    for (const t of this.tufts) {
      if (!t.stir) continue;
      t.speed += ((t.lean - t.angle) * 170 - t.speed * 7) * h;
      t.angle += t.speed * h;
      t.el.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.angle.toFixed(1)}) scale(${this.#height(t).toFixed(3)})`);
      t.stir = Math.abs(t.speed) > 0.5 || Math.abs(t.angle - t.lean) > 0.1;
    }
  }

  #height(t) {
    const k = Math.max(0, Math.min(1, this.growth * 2 - t.delay));
    return Math.max(0.01, k + Math.sin(Math.PI * k) * 0.18);
  }

  // Reeds near a spot on the screen swing away from it.
  rustle(stagePt, strength = 1) {
    for (const t of this.tufts) {
      const d = Math.hypot(t.x - stagePt.x, t.y - 20 - stagePt.y);
      if (d > 95) continue;
      t.speed += (t.x >= stagePt.x ? 1 : -1) * 190 * strength * (1 - d / 140);
      t.stir = true;
    }
  }
  // Reeds beside the way lean aside for a while.
  partAlong(route, ms = 3000) {
    const way = route.map(p => this.space.toStage(p));
    for (const t of this.tufts) {
      const near = way.reduce((a, b) => (dist(b, t) < dist(a, t) ? b : a));
      if (dist(near, t) > 110) continue;
      t.lean = near.x > t.x ? -16 : 16;
      t.stir = true;
      this.kit.after(ms, () => { t.lean = 0; t.stir = true; });
    }
  }

  // --- answers ---

  // The nose has bumped into it, or a finger has touched it.
  answer(item, pt) {
    const { kit } = this;
    if (item.kind === 'stump') {
      kit.sfx('drum', { pitch: 1.3, vol: 0.7 });
      item.sprite.squash();
      this.#peep(item);
    } else if (item.kind === 'log') {
      kit.sfx('thud', { vol: 0.5 });
      item.sprite.react(420, k => ({ rot: Math.sin(k * 16) * 1.4 * (1 - k) }), 'settle');
      const cap = item.sprite.find('.mushroom');
      kit.tween(460, k => cap.setAttribute('transform', `translate(0 ${(-26 * Math.sin(Math.PI * k)).toFixed(1)}) rotate(${(Math.sin(k * 9) * 14 * (1 - k)).toFixed(1)})`));
    } else if (item.kind === 'reeds') {
      kit.sfx('rustle');
      this.rustle(this.space.toStage(pt));
    } else if (item.kind === 'island') {
      kit.sfx('bubble', { pitch: 0.8 });
      const dome = item.sprite.find('.dome'), tuft = item.sprite.find('.tuft');
      kit.tween(520, k => {
        const q = Math.sin(k * 14) * (1 - k);
        dome.setAttribute('transform', `translate(0 ${(26 * q * 0.16).toFixed(1)}) scale(${(1 + q * 0.07).toFixed(3)} ${(1 - q * 0.16).toFixed(3)})`);
        tuft.setAttribute('transform', `translate(50 2) rotate(${(q * 26).toFixed(1)})`);
      }, 'linear');
    }
  }

  async #peep(item) {
    if (item.peeping) return;
    item.peeping = true;
    const { kit } = this;
    const rise = (from, to, ms, ease) => kit.tween(ms, k => item.sprite.find('.snail')?.setAttribute('transform', `translate(0 ${(from + (to - from) * k).toFixed(1)})`), ease);
    await rise(26, -34, 220, 'back');
    await kit.wait(900);
    await rise(-34, 26, 200, 'in');
    item.peeping = false;
  }

  touchLily(lily) {
    if (!lily.open) {
      this.kit.sfx('bubble', { pitch: 1.2 });
      lily.sprite.wiggle();
    } else {
      this.kit.note(this.kit.pick(['C5', 'E5', 'G5', 'A5']), { type: 'bell' });
      lily.sprite.react(520, k => ({ rot: 360 * k }), 'settle');
    }
  }

  // Buds open where Wilf comes by.
  passLilies(nose) {
    for (const lily of this.lilies) {
      if (lily.open || dist(lily.at, nose) > LILY_REACH) continue;
      lily.open = true;
      show(lily.sprite.find('.bud'), false);
      show(lily.sprite.find('.bloom'), true);
      lily.sprite.pop();
      this.kit.note('G5', { type: 'bell', vol: 0.4 });
      this.kit.note('C6', { type: 'bell', vol: 0.3, delay: 110 });
      const p = this.space.toStage(lily.at);
      this.kit.sparkle(p.x, p.y - 14, { n: 6, color: this.kit.color.berry.light });
    }
  }
  flowerNear(p) { return this.lilies.find(l => l.open && !l.taken && dist(l.at, p) < 95); }

  // Which thing is under a touch (puddle space)?
  under(pt) {
    const lily = this.lilies.find(l => dist(l.at, pt) < 75);
    if (lily) return { lily };
    const margin = { stump: 15, log: 35, reeds: 49, island: 30 };
    const item = this.items.find(o => dist(pt, nearestOn(pt, o.a, o.b)) < o.r + margin[o.kind]);
    return item ? { item } : null;
  }
}
