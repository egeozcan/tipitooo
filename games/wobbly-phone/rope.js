// The skipping rope: all four of the child's cords tied together between two coral posts, still a
// little wavy, zigzaggy and loopy from what she drew. Its loose end runs on to Ding.
import { cordMarkup } from './art-cord.js';
import { coralPost } from './art-scenery.js';
import { piece } from './cord.js';
import { ROPE } from './layout.js';
import { ROUND_TONES } from './world.js';

const PART = 11; // points in each of the four colours

export class Rope {
  constructor(world) {
    const { kit, space, lines, phone } = world;
    Object.assign(this, { kit, space, phone });
    this.turn = 0;      // in circles; 0 is up high, .5 passes the floor
    this.open = 0;      // grows from a straight line to its full swing
    this.profiles = lines.map(l => l.profile);
    this.posts = [0, 1].map(i => {
      const s = kit.stage.add('', { layer: 'back', scale: 0 });
      s.el.style.pointerEvents = 'none';
      s.side = i;
      return s;
    });
    this.sprite = kit.stage.add('', { layer: 'front' });
    this.loose = kit.stage.add('', { layer: 'back' });
    for (const s of [this.sprite, this.loose]) s.el.style.pointerEvents = 'none';
    this.stops = [kit.onLayout(() => this.layout()), kit.frame(() => this.draw())];
  }

  layout() {
    const [a, b] = [0, 1].map(i => this.space.place('posts', i));
    const foot = this.space.of(ROPE.floor) - a.y;
    this.posts.forEach((s, i) => s.art(coralPost(this.kit, foot)).set({ x: [a, b][i].x, y: a.y }));
  }

  async rise() {
    this.kit.sfx('whoosh', { pitch: 0.8 });
    await Promise.all([...this.posts.map(p => p.to({ scale: 1 }, 420, 'back')), this.kit.tween(520, k => { this.open = k; }, 'back')]);
  }

  points() {
    const [a, b] = [0, 1].map(i => this.space.place('posts', i));
    const H = this.space.of(ROPE.height) * this.open;
    const swing = -Math.cos(this.turn * 2 * Math.PI) * H;
    const n = PART * 4;
    return Array.from({ length: n + 1 }, (_, i) => {
      const s = i / n, q = Math.min(3, Math.floor(s * 4));
      const belly = Math.min(1, 1.8 * Math.sin(Math.PI * s)) ** 0.8;
      const own = 18 * (this.profiles[q]?.(s * 4 - q) || 0);
      return { x: a.x + (b.x - a.x) * s, y: a.y + swing * (belly || 0) + own };
    });
  }

  // Coming down it passes in front of everybody, going up behind them.
  get inFront() { return this.turn % 1 < 0.5; }

  draw() {
    const { kit } = this;
    const pts = this.points();
    const front = this.inFront;
    if (front !== this.wasFront) {
      this.wasFront = front;
      kit.stage.layers[front ? 'front' : 'back'].append(this.sprite.el);
    }
    const size = front ? 1.08 : 0.86;
    this.sprite.art(ROUND_TONES.map((tone, q) => cordMarkup(piece(pts, q * PART, (q + 1) * PART), kit.color[tone], size, q * PART * 20)).join(''));
    if (this.tied) return;
    const end = pts[pts.length - 1], ding = this.phone.body.center();
    const low = Math.max(end.y, ding.y) + 36;
    const way = Array.from({ length: 15 }, (_, i) => {
      const k = i / 14, m = 1 - k;
      const cx = (end.x + ding.x) / 2;
      return { x: m * m * end.x + 2 * m * k * cx + k * k * ding.x, y: m * m * end.y + 2 * m * k * low + k * k * ding.y };
    });
    this.loose.art(cordMarkup(piece(way, 0, 14), kit.color.leaf, 0.8));
  }

  remove() {
    this.stops.forEach(stop => stop());
    this.sprite.remove();
    this.loose.remove();
    this.posts.forEach(p => p.to({ scale: 0 }, 260, 'in').then(() => p.remove()));
  }
}
