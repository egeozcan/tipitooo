// The paint wakes up: round eyes that open in the child's own picture, blink and follow the finger.
// They are the first of the forty fish.
import { dist } from './geometry.js';
import { FIVE } from './sounds.js';
import { Spring } from './rigs.js';

const R = 15;
const APART = 110, MOST = 10;
const EVERY = 700; // units of open sand painted for each new eye
const ROOM = 90; // eyes keep this far from whoever is being painted
const EDGE = 360;

class PaintedEye {
  constructor(x, y, note) {
    Object.assign(this, { x, y, note, look: { x: 0, y: 0 }, big: 1 });
    this.lid = new Spring(0, 4.5, 0.32); // 0 shut, 1 open
    this.lid.target = 1;
    this.shutFor = 0;
    this.blinkIn = 1500 + note * 700;
  }

  squint(ms) { this.shutFor = Math.max(this.shutFor, ms); }

  step(dt, target) {
    this.shutFor -= dt;
    this.blinkIn -= dt;
    if (this.blinkIn < -110) this.blinkIn = 2600 + ((this.x * 13 + this.y * 7) % 1900 + 1900) % 1900;
    this.lid.target = this.shutFor > 0 || this.blinkIn < 0 || this.leaving ? 0 : 1;
    this.lid.step(dt);
    const to = this.staring || target;
    if (!to) return;
    const dx = to.x - this.x, dy = to.y - this.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 70) / d;
    this.look.x += (dx * k - this.look.x) * Math.min(1, dt / 70);
    this.look.y += (dy * k - this.look.y) * Math.min(1, dt / 70);
  }

  draw(ctx, sheet) {
    const open = this.lid.value;
    drawEye(ctx, sheet, this, { open, look: this.look, r: R * this.big });
    sheet.touched(this.x, this.y, R * this.big + 14);
  }
}

// Also used for the fish that are cut out round their eyes. angle and flip turn with the fish.
export function drawEye(ctx, sheet, { x, y }, { open = 1, look = { x: 0, y: 0 }, r = R, happy = false, angle = 0, flip = 1 } = {}) {
  sheet.turnedSpace(ctx, x, y, angle, 1, flip);
  if (open < 0.18 || happy) {
    ctx.strokeStyle = '#2B2350';
    ctx.lineWidth = r * 0.36;
    ctx.beginPath();
    if (happy) {
      ctx.moveTo(-r * 0.8, r * 0.25);
      ctx.quadraticCurveTo(0, -r * 0.95, r * 0.8, r * 0.25);
    } else {
      ctx.moveTo(-r * 0.85, 0);
      ctx.quadraticCurveTo(0, r * 0.75, r * 0.85, 0);
    }
    ctx.stroke();
  } else {
    sheet.turnedSpace(ctx, x, y, 0, 1, Math.min(1.15, open));
    circle(ctx, 1.5, 2.5, r + 2, 'rgba(43,35,80,.18)');
    circle(ctx, 0, 0, r, '#FFFFFF');
    circle(ctx, look.x * r * 0.34, look.y * r * 0.34, r * 0.62, '#2B2350');
    circle(ctx, look.x * r * 0.34 - r * 0.2, look.y * r * 0.34 - r * 0.24, r * 0.21, '#FFFFFF');
  }
  sheet.unitSpace(ctx);
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}

export class PaintedEyes {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.list = [];
    this.awake = false; // from round 2 on
    this.sandUnits = 0;
    this.stare = null;
  }

  // Counts open sand that is painted; every so often an eye opens there a moment later.
  hear({ a, b, length, reach, echo, splat }) {
    if (echo) return;
    for (const e of this.list) {
      if (e.leaving || dist(e, b) > reach + 4 || e.shutFor > 200) continue;
      e.squint(620);
      this.kit.note(FIVE[e.note % 5], { type: 'flute', ms: 220, vol: 0.4 });
    }
    if (!this.awake || this.game.guests.some(g => g.contains(b))) return;
    this.sandUnits += splat ? 90 : length;
    if (this.sandUnits < EVERY) return;
    this.sandUnits = 0;
    const spot = { x: (a.x + b.x) / 2 + this.kit.rand(-20, 20), y: (a.y + b.y) / 2 + this.kit.rand(-20, 20) };
    this.kit.after(900, () => this.open(spot));
  }

  canOpen(p) {
    if (Math.abs(p.x) > EDGE || Math.abs(p.y) > EDGE || this.list.length >= MOST) return false;
    if (!this.game.cells.has(p.x, p.y) || this.list.some(e => dist(e, p) < APART)) return false;
    return !this.game.guests.some(g => g.shy && this.crowds(p, g));
  }

  crowds(p, guest) { return guest.contains(p) || guest.points.some(q => dist(p, q) < ROOM); }

  open(p, { force = false } = {}) {
    if (!force && !this.canOpen(p)) return null;
    const eye = this.make(p.x, p.y);
    this.kit.sfx('pop', { pitch: 1.8, vol: 0.3 });
    return eye;
  }

  make(x, y) {
    const eye = new PaintedEye(x, y, this.list.length);
    this.list.push(eye);
    return eye;
  }

  // Everybody under or near a new guest shuts with one shared eep.
  makeRoomFor(guest) {
    const crowded = this.list.filter(e => !e.leaving && this.crowds(e, guest));
    if (!crowded.length) return;
    crowded.forEach(e => { e.leaving = true; });
    this.game.sounds.eep();
    this.kit.after(260, () => { this.list = this.list.filter(e => !crowded.includes(e)); });
  }

  near(p, r) { return this.list.find(e => !e.leaving && dist(e, p) < r) || null; }

  allLookAt(p, ms) {
    this.lookAway?.();
    this.lookAway = ms ? this.kit.after(ms, () => this.allLookAt(null)) : null;
    this.list.forEach(e => { e.staring = p; e.big = p ? 1.25 : 1; });
  }

  step(dt) { for (const e of this.list) if (!e.asleep) e.step(dt, this.game.finger.at); }
  draw(ctx) { for (const e of this.list) if (!e.asleep && !e.gone) e.draw(ctx, this.game.sheet); }
}
