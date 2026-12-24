// The Moon's height is the sea's wish. This turns finger moves into that wish: 1:1, from the
// first unit, whatever the finger did before.
import { clamp } from './rig.js';

const YANK = 900, WIGGLE_LEG = 60;

export class Tide {
  // game: { L, goal(), limits(), near(): how far the drift reaches, onTurnedBack, onEnd(end, over), onYank(dir), onWiggle(), onRelease(info) }
  constructor(game) {
    Object.assign(this, { game, y: 0, dx: 0, over: 0, held: false, drift: null, show: 0, showing: null, pulled: 0, now: 0, speed: 0 });
    this.turns = [];
  }
  get L() { return this.game.L; }
  get want() { return this.L.seaAt(this.y + this.show); }
  set(sea) { this.y = this.L.moonAt(sea); this.drift = null; }
  range() { const [top, low] = this.game.limits(); return [this.L.moonAt(top), this.L.moonAt(low)]; }

  // --- finger ---
  grab(pt) {
    Object.assign(this, { held: true, drift: null, y0: this.y, sy: pt.y, sx: pt.x, from: this.y, over: 0, dx0: this.dx });
    this.leg = { at: pt.y, dir: 0, len: 0, t: this.now };
    this.travel = 0;
    this.wiggled = false;
    this.ended = { top: false, low: false };
  }
  drag(pt, d) {
    const y = this.y0 + pt.y - this.sy;
    this.y = clamp(y, ...this.range());
    this.pulled += Math.abs(d.y);
    this.travel += Math.abs(d.y);
    if (y !== this.y) {
      const beyond = y - this.y;
      this.over = (this.over * beyond > 0 ? this.over : 0) + beyond;
      this.y0 = this.y; // take hold again here, so the way back counts at once
      this.sy = pt.y;
      this.atEnd();
    } else if (Math.abs(y - this.y0) > 6) {
      this.over = 0;
      this.ended.top = this.ended.low = false;
    }
    this.dx = (this.dx0 || 0) + 0.5 * (pt.x - this.sx);
    this.countTurns(d.y);
  }
  atEnd() {
    const end = this.over < 0 ? 'top' : 'low';
    if (this.ended[end]) return;
    if (this.game.onEnd(end, Math.abs(this.over))) this.ended[end] = true;
  }
  release() {
    this.held = false;
    this.over = 0;
    const moved = this.y - this.from;
    this.game.onRelease({ moved, travel: this.travel, wiggled: this.wiggled });
    this.finishTheirMove(moved);
  }

  // A finger that lifts just short of the goal has the rest done for it.
  finishTheirMove(moved) {
    const goal = this.game.goal();
    if (!goal || Math.abs(moved) < 30) return;
    const gap = this.gapTo(goal, this.want);
    if (!gap || Math.sign(gap) !== Math.sign(moved) || Math.abs(gap) > this.game.near()) return;
    this.drift = clamp(this.L.moonAt(gap < 0 ? goal.max - 20 : goal.min + 20), ...this.range());
  }
  // Signed distance from a level to a window: negative means "up a bit".
  gapTo(goal, level) { return level > goal.max ? goal.max - level : level < goal.min ? goal.min - level : 0; }

  // --- wiggles and yanks ---
  countTurns(dy) {
    if (!dy) return;
    const dir = Math.sign(dy), { leg } = this;
    if (dir !== leg.dir) {
      if (leg.len > WIGGLE_LEG) this.turns.push(this.now);
      Object.assign(leg, { dir, len: 0, t: this.now, yanked: false });
    }
    leg.len += Math.abs(dy);
    this.turns = this.turns.filter(t => this.now - t < 1500);
    if (this.turns.length >= 3) {
      this.turns = [];
      this.wiggled = true;
      this.game.onWiggle();
    }
  }
  measure(dt) {
    const v = (this.y - (this.lastY ?? this.y)) / dt;
    this.lastY = this.y;
    this.speed += (v - this.speed) * Math.min(1, dt * 30);
    const { leg } = this;
    if (this.held && leg && !leg.yanked && leg.len > 110 && Math.abs(this.speed) > YANK) {
      leg.yanked = true;
      this.game.onYank(Math.sign(this.speed));
    }
  }

  // --- the Moon shows it himself: up 26 units and back ---
  tick(dt, t) {
    this.now = t;
    this.measure(dt);
    if (this.drift !== null) {
      const d = this.drift - this.y;
      this.y += clamp(d, -170 * dt, 170 * dt);
      if (Math.abs(d) < 0.5) this.drift = null;
    }
    const [top, low] = this.range();
    if (!this.held && this.drift === null) this.y += (clamp(this.y, top, low) - this.y) * Math.min(1, dt * 8);
    if (!this.held) this.dx *= Math.exp(-dt * 5);
    const target = this.showing && !this.held ? this.showing() * 26 * Math.max(0, Math.sin((t / 2600) * Math.PI * 2)) : 0;
    this.show += (target - this.show) * Math.min(1, dt * (this.held ? 18 : 7));
  }
}
