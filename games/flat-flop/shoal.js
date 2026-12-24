// Forty fish cut from the child's own paint, and the guests, all swimming together.
import { TURN, dist, turnTowards } from './geometry.js';
import { FISH_EYE, OUTLINE } from './outlines.js';
import { Cells } from './cells.js';
import { clamp, mixNum } from './rigs.js';
import { drawEye } from './eyes.js';

const RIM = 9;
const FISH_SIZE = { round: [120 + RIM * 2, 96 + RIM * 2], long: [168 + RIM * 2, 78 + RIM * 2], tall: [106 + RIM * 2, 126 + RIM * 2] };
const PATHS = Object.fromEntries(Object.keys(FISH_SIZE).map(k => [k, new Path2D(OUTLINE[k])]));
const SLICES = 3;
const ROOM = 100;
const DEG = 180 / Math.PI;

// Everybody swims by the same rules; only how they are drawn differs.
class Swimmer {
  constructor(shoal, who, x, y, i) {
    Object.assign(this, { shoal, who, x, y, vx: 0, vy: 0, angle: 0, face: 1, flip: 1, scale: 1, fat: 1, spin: 0, loose: false, phase: i * 1.7, orbit: i * 2.399, big: 0.84, far: 105 + ((i * 53) % 240) });
  }

  // How it is drawn when it turns over: quickly, and never so thin that only its eye is left.
  get tilt() { return this.face * Math.max(0.4, Math.abs(this.flip)); }

  turnOver(dt) { this.flip = mixNum(this.flip, this.face, Math.min(1, dt / 80)); }

  // Chases its own place in the swirl round `goal`.
  chase(dt, goal, spread) {
    const s = Math.min(dt, 50) / 1000, t = this.shoal.time;
    const a = this.orbit + t / 900 + Math.sin(t / 1700 + this.phase) * 0.5;
    const x = clamp(goal.x + Math.cos(a) * this.far * spread, -380, 380), y = clamp(goal.y + Math.sin(a) * this.far * spread * 0.85, -380, 380);
    this.vx += ((x - this.x) * 16 - this.vx * 5.2) * s;
    this.vy += ((y - this.y) * 16 - this.vy * 5.2) * s;
    this.x += this.vx * s;
    this.y += this.vy * s;
    this.steer(dt);
  }

  steer(dt) {
    const v = Math.hypot(this.vx, this.vy);
    if (v > 25) this.angle = turnTowards(this.angle, Math.atan2(this.vy, this.vx), Math.min(1, dt / 90));
    // Belly down, whichever way it swims.
    this.face = Math.cos(this.angle) < -0.15 ? -1 : Math.cos(this.angle) > 0.15 ? 1 : this.face;
    this.turnOver(dt);
    this.scale = mixNum(this.scale, this.big, Math.min(1, dt / 280));
    this.fat = mixNum(this.fat, 1, Math.min(1, dt / 200));
  }

  // Swims to its place in a picture and stays there. eager: 0 to 1, how much the picture pulls.
  settle(dt, place, eager) {
    const k = 1 - Math.exp((-dt / 1000) * mixNum(1.5, 15, eager));
    this.x = mixNum(this.x, place.x, k);
    this.y = mixNum(this.y, place.y, k);
    this.vx = this.vy = 0;
    this.angle = turnTowards(this.angle, place.angle / DEG, k);
    this.face = 1;
    this.turnOver(dt);
    this.scale = mixNum(this.scale, place.scale, k);
    this.fat = mixNum(this.fat, place.fat ?? 1, k);
  }

  startle(from) {
    const dx = this.x - from.x, dy = this.y - from.y, d = Math.hypot(dx, dy) || 1, push = 90000 / (d + 60);
    this.vx += (dx / d) * push;
    this.vy += (dy / d) * push;
  }

  twirl() { this.spin = TURN; }

  spinStep(dt) {
    this.spin = Math.max(0, this.spin - (dt / 380) * TURN);
    return this.angle + this.spin;
  }
}

class Fish extends Swimmer {
  constructor(shoal, shape, spot, i) {
    const [ex, ey] = FISH_EYE[shape];
    super(shoal, shape, spot.eye.x - ex * spot.side, spot.eye.y - ey, i);
    this.eye = spot.eye;
    this.side = spot.side; // -1: cut out looking left
    this.look = { x: 0, y: 0 };
    this.slot = shoal.game.skins.slot(...FISH_SIZE[shape]);
    if (spot.side < 0) Object.assign(this, { angle: Math.PI, flip: -1, face: -1 });
  }

  // Exactly the piece of painting that lies round its eye. Its belly is always down in the atlas.
  cut() {
    const { game } = this.shoal, [w, h] = FISH_SIZE[this.who];
    game.skins.into(this.slot, -w / 2, -h / 2, ctx => {
      ctx.clearRect(-w / 2, -h / 2, w, h);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = RIM * 1.6;
      ctx.stroke(PATHS[this.who]);
      ctx.fill(PATHS[this.who]);
      ctx.clip(PATHS[this.who]);
      ctx.scale(this.side, 1);
      ctx.translate(-this.x, -this.y);
      game.sheet.copyPaper(ctx, game.sheet.papers.painting, { x: this.x - w / 2, y: this.y - h / 2, w, h });
    });
  }

  draw(ctx, dt) {
    const { game, time, lookAt } = this.shoal, [w] = FISH_SIZE[this.who];
    const angle = this.spinStep(dt), c = Math.cos(angle), s = Math.sin(angle), { scale, tilt: flip, fat } = this;
    const at = (x, y) => ({ x: this.x + (x * c - y * s) * scale, y: this.y + (x * s + y * c) * scale });
    const wag = Math.sin(time / 85 + this.phase) * (this.shoal.still ? 3 : 8);
    const points = Array.from({ length: SLICES + 1 }, (_, i) => at((i / SLICES - 0.5) * w, wag * [1, 0.35, -0.12, 0][i]));
    game.skins.swim(ctx, this.slot, points, { flip, fat: scale * fat, shadow: this.shoal.still ? 0.22 : 0.5 });
    const [ex, ey] = FISH_EYE[this.who], eye = at(ex, ey * flip);
    if (lookAt) {
      const dx = lookAt.x - eye.x, dy = lookAt.y - eye.y, d = Math.hypot(dx, dy) || 1;
      this.look = { x: mixNum(this.look.x, dx / d, 0.2), y: mixNum(this.look.y, dy / d, 0.2) };
    }
    drawEye(ctx, game.sheet, eye, { r: 15 * Math.max(0.55, scale), look: this.look, open: (time + this.phase * 900) % 3400 < 110 ? 0 : 1, happy: this.spin > 0, angle, flip });
  }
}

// A guest among the fish.
class Friend extends Swimmer {
  constructor(shoal, guest, i) {
    const p = guest.spine.middle;
    super(shoal, guest.kind === 'star' ? `star${guest.index}` : guest.kind, p.x, p.y, i);
    this.guest = guest;
    this.fishy = guest.kind === 'tiny' || guest.kind === 'flop';
    this.big = guest.kind === 'tiny' ? 0.62 : guest.kind === 'eel' ? 0.8 : 0.85;
    this.far = guest.kind === 'tiny' ? 110 : 150 + i * 14;
  }

  cut() { this.guest.cutSkin(); }

  steer(dt) {
    super.steer(dt);
    if (!this.fishy) this.flip = this.face = 1;
    if (this.guest.kind === 'star') this.angle = this.shoal.time / 700 + this.phase;
  }

  draw(ctx, dt) {
    const { guest } = this, angle = this.spinStep(dt), { spine } = guest;
    const c = Math.cos(angle), s = Math.sin(angle), half = spine.length / 2;
    if (guest.kind === 'eel') this.tow(dt);
    else spine.lay(q => ({ x: this.x + c * (q - half), y: this.y + s * (q - half) }));
    guest.grow = this.scale;
    guest.fatness = this.fat;
    guest.flip = this.tilt;
    guest.calm = this.shoal.still ? 1.2 : 10;
    guest.lift = !this.shoal.still ? 0.6 : guest.kind === 'tiny' ? 0 : 0.22;
    guest.drawAsSwimmer(ctx, dt);
  }

  // Part of a picture now: without a face, and Tiny, who has to be round, without his tail.
  becomeShape() {
    this.guest.showExtras(false);
    this.guest.tailless = this.guest.kind === 'tiny';
  }

  // The eel is a rope: his head swims, the rest is towed. In a picture he lies along a curve.
  tow(dt) {
    const { spine } = this.guest, { curve } = this;
    if (!curve) {
      const head = spine.head, k = Math.min(1, dt / 130);
      spine.follow({ x: mixNum(head.x, this.x + Math.cos(this.angle) * 60, k), y: mixNum(head.y, this.y + Math.sin(this.angle) * 60, k) });
      return;
    }
    const k = 1 - Math.exp((-dt / 1000) * mixNum(1.5, 15, curve.eager)), old = spine.copy();
    this.scale = mixNum(this.scale, 1, k);
    this.fat = mixNum(this.fat, curve.width / 92, k);
    spine.blend(old, q => bow(curve.through, q / spine.length), k);
  }
}

// A point on the curve from a over m to b.
function bow([a, m, b], k) {
  const q = [0, 1].map(i => 2 * m[i] - (a[i] + b[i]) / 2);
  const [x, y] = [0, 1].map(i => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * q[i] + k * k * b[i]);
  return { x, y };
}

export class Shoal {
  constructor(game) {
    Object.assign(this, { game, kit: game.kit, time: 0, fish: [], friends: [], still: false, lookAt: null, layout: null, eager: 0 });
  }

  // Finds a place for every fish: first round the eyes that are open already, then wherever there is enough paint.
  pick(wanted) {
    const { kit, game } = this;
    const shapes = kit.shuffle(Object.entries(wanted).flatMap(([shape, n]) => Array(n).fill(shape)));
    const spots = [...game.eyes.list.filter(e => !e.leaving).map(eye => ({ eye })), ...this.grid()];
    for (const { eye, x, y } of spots) {
      if (!shapes.length) break;
      const at = eye || { x, y };
      if (!eye && this.fish.some(f => dist(f.eye, at) < 84)) continue;
      const fits = this.fit(at, shapes);
      if (!fits) continue;
      shapes.splice(shapes.indexOf(fits.shape), 1);
      this.addFish(fits.shape, at, fits.side, eye);
    }
    // Not enough paint for all of them: some pieces are cut twice, looking the other way.
    const twins = [...this.fish];
    shapes.forEach((shape, i) => {
      const twin = twins[i % Math.max(1, twins.length)];
      const at = twin ? { x: clamp(twin.eye.x + (i % 2 ? 34 : -34), -330, 330), y: clamp(twin.eye.y + 46, -330, 330) } : { x: kit.rand(-300, 300), y: kit.rand(-300, 300) };
      this.addFish(shape, at, twin ? -twin.side : 1, null);
    });
  }

  addFish(shape, at, side, eye) {
    const own = eye || Object.assign(this.game.eyes.make(at.x, at.y), { asleep: true });
    this.fish.push(new Fish(this, shape, { eye: own, side }, this.fish.length));
  }

  // Open sand first, then on top of the guests.
  grid() {
    const { kit, game } = this, points = [];
    for (let x = -330; x <= 330; x += 94) for (let y = -330; y <= 330; y += 94) points.push({ x: x + kit.rand(-14, 14), y: y + kit.rand(-14, 14) });
    const mixed = kit.shuffle(points), onGuest = p => game.guests.some(g => g.contains(p));
    return [...mixed.filter(p => !onGuest(p)), ...mixed.filter(onGuest)];
  }

  fit(at, shapes) {
    const { cells } = this.game;
    for (const shape of new Set(shapes)) {
      const [w, h] = FISH_SIZE[shape], [ex, ey] = FISH_EYE[shape];
      for (const side of this.kit.shuffle([1, -1])) {
        const x = at.x - ex * side, y = at.y - ey;
        const inside = Cells.where(c => Math.abs(c.x - x) < w * 0.45 && Math.abs(c.y - y) < h * 0.42);
        if (Math.abs(x) < 345 && Math.abs(y) < 350 && cells.share(inside) >= 0.7) return { shape, side };
      }
    }
    return null;
  }

  addFriends() { this.friends = this.game.guests.map((g, i) => new Friend(this, g, i)); }

  get all() { return [...this.friends.filter(f => f.guest.kind === 'tiny'), ...this.fish, ...this.friends.filter(f => f.guest.kind !== 'tiny')]; }

  cutAll() { for (const s of [...this.fish, ...this.friends]) s.cut(); }

  release(s, from) {
    s.loose = true;
    s.scale = 1.35;
    s.startle(from);
    if (s.guest) {
      s.guest.state = 'loose';
      s.guest.setFree();
    } else s.eye.gone = true;
  }

  // Hands out the places of a giant picture.
  arrange(layout) {
    const queue = {};
    for (const s of [...this.fish, ...this.friends]) (queue[s.who] ||= []).push(s);
    this.order = layout.map(place => queue[place.who].shift());
    this.layout = layout;
  }

  // Everybody keeps a little room, so that no fish is hidden for long behind the others.
  keepApart(dt) {
    const { all } = this, push = Math.min(dt, 50) * 11;
    all.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = all[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > ROOM) continue;
        const k = ((1 - d / ROOM) * push) / d;
        a.vx += dx * k;
        a.vy += dy * k;
        b.vx -= dx * k;
        b.vy -= dy * k;
      }
    });
  }

  step(dt, goal, spread) {
    this.time += dt;
    if (!this.layout) {
      this.keepApart(dt);
      for (const s of this.all) if (s.loose) s.chase(dt, goal, spread);
      return;
    }
    this.layout.forEach((place, i) => {
      const s = this.order[i];
      if (place.through) s.curve = { ...place, eager: this.eager };
      else s.settle(dt, place, this.eager);
    });
  }

  draw(ctx, dt) {
    if (!this.layout) {
      for (const s of this.all) if (s.loose) s.draw(ctx, dt);
      return;
    }
    this.order.forEach((s, i) => {
      if (this.layout[i].glow) this.drawGlow(ctx, s, this.layout[i].glow);
      s.draw(ctx, dt);
    });
    if (this.still) this.order.forEach((s, i) => { if (this.layout[i].eye) this.drawGiantEye(ctx, s, this.layout[i].eye); });
  }

  drawGiantEye(ctx, s, r) {
    const { sheet } = this.game, to = this.lookAt || { x: 0, y: 0 };
    const dx = to.x - s.x, dy = to.y - s.y, d = Math.hypot(dx, dy) || 1;
    drawEye(ctx, sheet, s, { r, look: { x: dx / d, y: dy / d }, open: this.time % 3700 < 130 ? 0 : 1 });
    sheet.touched(s.x, s.y, r + 12);
  }

  // The light of the candle.
  drawGlow(ctx, { x, y }, strength) {
    const flicker = 1 + Math.sin(this.time / 90) * 0.05;
    this.game.sheet.unitSpace(ctx);
    for (const [r, fill] of [[104, 'rgba(255,200,61,.3)'], [76, 'rgba(255,222,138,.75)']]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r * flicker * strength, 0, TURN);
      ctx.fill();
    }
    this.game.sheet.touched(x, y, 116);
  }
}
