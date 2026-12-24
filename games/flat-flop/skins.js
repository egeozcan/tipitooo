// Scissors and swimmers. A skin is a picture cut out of the painting and kept in one big atlas;
// a spine is the line it bends along. Drawing a skin in thin upright slices along a spine is all the
// animation a flat fish needs.
import { DENSITY } from './sheet.js';

const ATLAS = 2048;
export const RIM = 12; // the white paper edge round everything that comes loose, half of it outside his outline

export class Spine {
  constructor(slices, length) {
    this.length = length;
    this.points = Array.from({ length: slices + 1 }, (_, i) => ({ x: (i / slices) * length, y: 0 }));
  }

  // shape(s) gives the place of the point s units from the tail.
  lay(shape) {
    const n = this.points.length - 1;
    this.points.forEach((p, i) => Object.assign(p, shape((i / n) * this.length, i)));
    return this;
  }

  // Glides k of the way from the points in `from` to `shape`.
  blend(from, shape, k) {
    return this.lay((s, i) => {
      const to = shape(s);
      return { x: from[i].x + (to.x - from[i].x) * k, y: from[i].y + (to.y - from[i].y) * k };
    });
  }

  // The head goes somewhere and the rest is towed behind it.
  follow(head) {
    const { points } = this, n = points.length - 1, gap = this.length / n;
    Object.assign(points[n], head);
    for (let i = n - 1; i >= 0; i--) {
      const p = points[i], q = points[i + 1];
      const d = Math.hypot(p.x - q.x, p.y - q.y) || 1;
      p.x = q.x + ((p.x - q.x) / d) * gap;
      p.y = q.y + ((p.y - q.y) / d) * gap;
    }
  }

  copy() { return this.points.map(p => ({ ...p })); }
  get head() { return this.points.at(-1); }
  get middle() { return this.at(this.length / 2); }

  // Where the point s units from the tail is, and which way the body runs there.
  at(s, points = this.points) {
    const n = points.length - 1;
    const f = Math.max(0, Math.min(n - 0.001, (s / this.length) * n)), i = Math.floor(f), k = f - i;
    const p = points[i], q = points[i + 1];
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, angle: Math.atan2(q.y - p.y, q.x - p.x) };
  }

  // The other way round: how far from the tail p is, and how far off to the side.
  measure(p) {
    const { points } = this, n = points.length - 1;
    let best = null;
    for (let i = 0; i < n; i++) {
      const a = points[i], dx = points[i + 1].x - a.x, dy = points[i + 1].y - a.y, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (d * d)));
      const far = Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
      if (!best || far < best.far) best = { far, s: ((i + k) / n) * this.length, side: (dx * (p.y - a.y) - dy * (p.x - a.x)) / d };
    }
    return best;
  }

  // The same points with a wave running through them, growing towards the tail.
  rippled(amount, time) {
    if (amount < 0.05) return this.points;
    const n = this.points.length - 1;
    return this.points.map((p, i) => {
      const a = this.points[Math.max(0, i - 1)], b = this.points[Math.min(n, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const w = Math.sin(time / 140 + i * 0.6 * (12 / n)) * amount * (1.25 - (0.8 * i) / n);
      return { x: p.x - ((b.y - a.y) / d) * w, y: p.y + ((b.x - a.x) / d) * w };
    });
  }
}

export class Skins {
  constructor(kit, sheet) {
    this.kit = kit;
    this.sheet = sheet;
    // A paper gives us a real canvas; taken out of the page it goes on working as an atlas.
    const paper = kit.stage.paper({ w: ATLAS, h: ATLAS });
    paper.el.remove();
    this.el = paper.el;
    this.ctx = paper.ctx;
    this.shelf = { x: 0, y: 0, h: 0 };
  }

  // A place in the atlas for a picture of w x h units.
  slot(w, h) {
    const [pw, ph] = [Math.ceil(w * DENSITY), Math.ceil(h * DENSITY)];
    const s = this.shelf;
    if (s.x + pw > ATLAS) Object.assign(s, { x: 0, y: s.y + s.h + 2, h: 0 });
    const slot = { x: s.x, y: s.y, w, h, pw, ph };
    s.x += pw + 2;
    s.h = Math.max(s.h, ph);
    return slot;
  }

  // Runs draw(ctx) with (0, 0) of the slot at (left, top) in units, clipped to the slot.
  into(slot, left, top, draw) {
    const { ctx } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.rect(slot.x, slot.y, slot.pw, slot.ph);
    ctx.clip();
    ctx.setTransform(DENSITY, 0, 0, DENSITY, slot.x - left * DENSITY, slot.y - top * DENSITY);
    draw(ctx);
    ctx.restore();
  }

  // Cuts `path` (sheet units) out of the painting into a slot whose corner is at (left, top).
  cut(slot, path, left, top) {
    this.into(slot, left, top, ctx => {
      ctx.clearRect(left, top, slot.w, slot.h);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = RIM;
      ctx.stroke(path);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill(path);
      ctx.clip(path);
      this.sheet.copyPaper(ctx, this.sheet.papers.painting, { x: left, y: top, w: slot.w, h: slot.h });
    });
  }

  // Puts a cut picture back into the painting, without its rim. The soft edges of cut and hole would leave
  // a hairline between them, so a few copies pushed outwards by a pixel go in underneath.
  paste(slot, path, left, top) {
    const { ctx } = this.sheet.papers.painting;
    const lay = (dx, dy) => {
      ctx.save();
      ctx.translate(dx, dy);
      ctx.clip(path);
      ctx.drawImage(this.el, slot.x, slot.y, slot.w * DENSITY, slot.h * DENSITY, left, top, slot.w, slot.h);
      ctx.restore();
    };
    lay(0, 0);
    ctx.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 8; i++) lay(Math.cos((i / 4) * Math.PI) * 1.4, Math.sin((i / 4) * Math.PI) * 1.4);
    ctx.globalCompositeOperation = 'source-over';
  }

  // Turns a picture that lies along a curve into a straight one, slice by slice.
  straighten(from, left, top, to, spine) {
    const slices = spine.points.length - 1, w = to.w / slices;
    this.into(to, 0, 0, ctx => ctx.clearRect(0, 0, to.w, to.h));
    for (let i = 0; i < slices; i++) {
      const p = spine.at(spine.length * ((i + 0.5) / slices));
      this.into(to, 0, 0, ctx => {
        ctx.beginPath();
        ctx.rect(i * w - 0.4, 0, w + 0.8, to.h);
        ctx.clip();
        ctx.translate((i + 0.5) * w, to.h / 2);
        ctx.rotate(-p.angle);
        ctx.translate(-p.x, -p.y);
        ctx.drawImage(this.el, from.x, from.y, from.w * DENSITY, from.h * DENSITY, left, top, from.w, from.h);
      });
    }
  }

  // Draws a slot along points (tail to nose). flip -1 turns it belly up, fat scales it across, and
  // skip leaves out that many slices at the tail.
  swim(ctx, slot, points, { flip = 1, fat = 1, shadow = 0, skip = 0 } = {}) {
    if (shadow) this.drawShadow(ctx, slot, points, fat, shadow);
    const n = points.length - 1, w = slot.w / n;
    const angles = Array.from({ length: n }, (_, i) => Math.atan2(points[i + 1].y - points[i].y, points[i + 1].x - points[i].x));
    for (let i = skip; i < n; i++) {
      const p = points[i], q = points[i + 1], long = Math.hypot(q.x - p.x, q.y - p.y);
      // Every slice reaches in under the next one, the further the sharper the bend, so that no gap opens
      // on the outside of it.
      const bend = i < n - 1 ? Math.abs(Math.sin(angles[i + 1] - angles[i])) * slot.h * 0.5 : 0;
      const a = Math.max(0, i * w - 1.6), b = Math.min(slot.w, (i + 1) * w + (n > 1 ? 1.6 + bend : 0)), k = long / w;
      this.sheet.turnedSpace(ctx, p.x, p.y, angles[i], 1, flip * fat);
      ctx.drawImage(this.el, slot.x + a * DENSITY, slot.y, (b - a) * DENSITY, slot.ph, (a - i * w) * k, -slot.h / 2, (b - a) * k, slot.h);
      this.sheet.touched((p.x + q.x) / 2, (p.y + q.y) / 2, slot.h * 0.5 * fat + long + 34);
    }
    this.sheet.unitSpace(ctx);
  }

  // A soft shadow below, roughly in the shape of whoever swims there.
  drawShadow(ctx, slot, points, fat, lift) {
    this.sheet.unitSpace(ctx);
    ctx.fillStyle = 'rgba(43,35,80,.13)';
    ctx.beginPath();
    const [dx, dy] = [8 * lift, 24 * lift], half = (slot.h / 2) * fat;
    if (points.length === 2) ctx.arc((points[0].x + points[1].x) / 2 + dx, (points[0].y + points[1].y) / 2 + dy, half * 0.72, 0, 7);
    else {
      const rope = slot.w > slot.h * 5, sides = [[], []];
      points.forEach((p, i) => {
        const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const w = half * (rope ? 0.62 : widthAt(i / (points.length - 1)));
        const [nx, ny] = [(-(b.y - a.y) / d) * w, ((b.x - a.x) / d) * w];
        sides[0].push([p.x + dx + nx, p.y + dy + ny]);
        sides[1].unshift([p.x + dx - nx, p.y + dy - ny]);
      });
      const rim = sides.flat();
      rim.forEach(([x, y], i) => { const [u, v] = rim[(i + 1) % rim.length]; ctx.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); });
    }
    ctx.fill();
  }
}

// How wide a fish is from tail (0) to nose (1), as a part of its height.
const WIDTHS = [0.56, 0.24, 0.6, 0.84, 0.92, 0.88, 0.7, 0.28];
function widthAt(k) {
  const f = Math.min(k * (WIDTHS.length - 1), WIDTHS.length - 1.001), i = Math.floor(f);
  return WIDTHS[i] + (WIDTHS[i + 1] - WIDTHS[i]) * (f - i);
}
