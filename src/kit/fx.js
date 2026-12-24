import { color } from './art.js';

const BRIGHT = [color.sun.base, color.coral.base, color.lagoon.base, color.grape.light, color.lime.base, '#ffffff'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// All particles share one canvas above the stage; it only runs while something is flying.
export class Fx {
  constructor(stage, clock) {
    this.stage = stage;
    this.clock = clock;
    this.parts = [];
    this.el = document.createElement('canvas');
    this.el.className = 'stage stage-fx';
    this.ctx = this.el.getContext('2d');
    stage.root.append(this.el);
    stage.onLayout(() => this.resize());
  }

  resize() {
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.el.width = this.stage.cw * this.dpr;
    this.el.height = this.stage.ch * this.dpr;
  }

  add(list) {
    this.parts.push(...(calm.matches ? list.slice(0, Math.ceil(list.length / 4)) : list));
    if (this.parts.length > 400) this.parts.splice(0, this.parts.length - 400);
    this.stop ||= this.clock.frame(dt => this.step(dt));
  }

  step(dt) {
    const { ctx, stage, dpr } = this;
    const s = dt / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.el.width, this.el.height);
    ctx.setTransform(stage.px * dpr, 0, 0, stage.px * dpr, stage.ox * dpr, stage.oy * dpr);
    this.parts = this.parts.filter(p => (p.age += dt) < p.life);
    for (const p of this.parts) {
      if (p.age < 0) continue;
      const k = p.age / p.life;
      p.vy += (p.g || 0) * s;
      p.vx *= 1 - (p.drag || 0) * s;
      p.vy *= 1 - (p.drag || 0) * s;
      p.x += p.vx * s;
      p.y += p.vy * s;
      p.rot += (p.spin || 0) * s;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.fade === 'late' ? Math.min(1, (1 - k) * 3) : 1 - k * k;
      ctx.fillStyle = ctx.strokeStyle = p.color;
      SHAPES[p.shape](ctx, p, k);
      ctx.restore();
    }
    if (!this.parts.length) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.el.width, this.el.height);
      this.stop();
      this.stop = null;
    }
  }

  sparkle(x, y, { color: c, n = 12 } = {}) {
    this.add(Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const v = 180 + Math.random() * 260;
      return part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, drag: 1.6, r: 9 + Math.random() * 11, shape: 'star', color: c || BRIGHT[i % BRIGHT.length], life: 620 + Math.random() * 380, spin: 4 });
    }));
  }

  puff(x, y, { color: c = '#ffffff', n = 9 } = {}) {
    this.add(Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random();
      const v = 60 + Math.random() * 130;
      return part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 2.4, r: 16 + Math.random() * 18, shape: 'puff', color: c, life: 480 + Math.random() * 320 });
    }));
  }

  ring(x, y, { color: c = '#ffffff' } = {}) {
    this.add([part({ x, y, r: 90, shape: 'ring', color: c, life: 480 })]);
  }

  confetti() {
    const v = this.stage.view;
    this.add(Array.from({ length: 110 }, (_, i) => part({
      x: v.x + Math.random() * v.w, y: v.y - 40 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 160, vy: 120 + Math.random() * 220, g: 190, drag: 0.35,
      r: 11 + Math.random() * 10, shape: i % 3 ? 'paper' : 'dot', color: BRIGHT[i % BRIGHT.length],
      life: 3000 + Math.random() * 1600, age: -Math.random() * 900, spin: (Math.random() - 0.5) * 12, fade: 'late',
    })));
  }
}

const part = p => ({ vx: 0, vy: 0, rot: Math.random() * 6, age: 0, ...p });

const SHAPES = {
  star(c, p, k) {
    const r = p.r * (1 - k * 0.6);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, q = i % 2 ? r * 0.38 : r;
      c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    c.fill();
  },
  puff(c, p, k) { c.beginPath(); c.arc(0, 0, p.r * (0.5 + k * 0.8), 0, 7); c.fill(); },
  dot(c, p) { c.beginPath(); c.arc(0, 0, p.r * 0.55, 0, 7); c.fill(); },
  ring(c, p, k) { c.lineWidth = 12 * (1 - k); c.beginPath(); c.arc(0, 0, 20 + p.r * k, 0, 7); c.stroke(); },
  paper(c, p) { c.scale(1, Math.sin(p.age / 130 + p.r)); c.fillRect(-p.r / 2, -p.r * 0.8, p.r, p.r * 1.6); },
};
