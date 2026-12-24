import { ease } from './clock.js';

const NS = 'http://www.w3.org/2000/svg';
const make = (tag, attrs = {}) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
};
const num = (v, fallback) => (Number.isFinite(v) ? v : fallback);

let blinkSeed = 0;

export class Sprite {
  constructor(stage, markup, opts = {}) {
    this.stage = stage;
    this.clock = stage.clock;
    this.x = num(opts.x, 0);
    this.y = num(opts.y, 0);
    this.scale = num(opts.scale, 1);
    this.rot = num(opts.rot, 0);
    this.opacity = num(opts.opacity, 1);
    this.dragging = false;
    this.removed = false;
    // Reactions add to the position instead of fighting over it.
    this.fx = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
    this.idle = { y: 0, rot: 0, sx: 1, sy: 1 };
    this.owner = {}; // property -> id of the tween that currently controls it
    this.goal = {}; // where those tweens are heading
    this.cleanups = [];
    this.el = make('g', { class: 'sprite' });
    this.hitEl = null;
    this.artEl = make('g');
    this.el.append(this.artEl);
    this.art(markup);
    this.rides = !!opts.parent;
    const parent = opts.parent ? opts.parent.artEl || opts.parent : stage.layers[opts.layer || 'main'];
    parent.append(this.el);
    this.render();
  }

  art(markup) {
    this.artEl.innerHTML = typeof markup === 'function' ? markup() : markup || '';
    // Blinks start at different moments, so a crowd doesn't blink in unison.
    for (const el of this.artEl.querySelectorAll('.tp-eyes')) {
      el.style.animationDelay = `${-((blinkSeed++ * 1.37) % 5).toFixed(2)}s`;
    }
    return this;
  }

  render() {
    if (this.removed) return;
    const { fx, idle } = this;
    const x = this.x + fx.x;
    const y = this.y + fx.y + idle.y;
    const rot = this.rot + fx.rot + idle.rot;
    const sx = this.scale * fx.sx * idle.sx;
    const sy = this.scale * fx.sy * idle.sy;
    this.el.setAttribute('transform',
      `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
    if (this.opacity !== this.shownOpacity) {
      this.el.setAttribute('opacity', this.opacity);
      this.shownOpacity = this.opacity;
    }
  }

  set(props) {
    for (const k of ['x', 'y', 'scale', 'rot', 'opacity']) {
      if (props[k] === undefined) continue;
      this[k] = num(props[k], this[k]);
      this.owner[k] = null;
    }
    this.render();
    return this;
  }

  to(props, ms = 400, easing = 'out') {
    const from = {};
    const id = {};
    const keys = ['x', 'y', 'scale', 'rot', 'opacity'].filter(k => Number.isFinite(props[k]));
    for (const k of keys) {
      from[k] = this[k];
      this.owner[k] = id;
      this.goal[k] = props[k];
    }
    return this.clock.tween(ms, (k, plain) => {
      for (const p of keys) {
        if (this.owner[p] !== id) continue; // a newer move took over
        this[p] = from[p] + (props[p] - from[p]) * k;
        if (plain === 1) this.owner[p] = null;
      }
      this.render();
    }, easing);
  }

  async hop(x, y, ms = 500, height = 120) {
    const from = { x: this.x, y: this.y };
    const id = {};
    this.owner.x = this.owner.y = id;
    await this.react(110, k => ({ sx: 1 + 0.14 * k, sy: 1 - 0.18 * k }));
    await this.clock.tween(ms, k => {
      if (this.owner.x === id) this.x = from.x + (x - from.x) * k;
      if (this.owner.y === id) this.y = from.y + (y - from.y) * k - Math.sin(Math.PI * k) * height;
      const stretch = Math.sin(Math.PI * k) * 0.1;
      this.fx.sx = 1 - stretch;
      this.fx.sy = 1 + stretch;
      this.render();
    }, 'linear');
    await this.squash();
  }

  // Runs a short reaction. shape(k) returns offsets; a newer reaction replaces the running one.
  react(ms, shape, easing = 'linear') {
    const id = (this.reaction = {});
    return this.clock.tween(ms, k => {
      if (this.reaction !== id) return;
      this.fx = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, ...(k === 1 && easing === 'settle' ? {} : shape(k)) };
      this.render();
    }, easing === 'settle' ? 'linear' : easing);
  }

  pop() {
    return this.react(320, k => {
      const s = 1 + Math.sin(Math.PI * k) * 0.2 * (1 - k * 0.4);
      return { sx: s, sy: s };
    }, 'settle');
  }

  wiggle() {
    return this.react(480, k => ({ rot: Math.sin(k * Math.PI * 5) * 10 * (1 - k) }), 'settle');
  }

  shake() {
    return this.react(460, k => ({ x: Math.sin(k * Math.PI * 6) * 14 * (1 - k) }), 'settle');
  }

  nod() {
    return this.react(520, k => ({ y: Math.abs(Math.sin(k * Math.PI * 2)) * 14 * (1 - k * 0.5) }), 'settle');
  }

  squash() {
    return this.react(340, k => {
      const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.22;
      return { sx: 1 + a, sy: 1 - a };
    }, 'settle');
  }

  loop(fn) {
    const phase = (blinkSeed++ * 0.618) % 1;
    const cancel = this.clock.frame((dt, t) => {
      fn((t, ms) => Math.sin((t / ms + phase) * Math.PI * 2), t);
      this.render();
    });
    this.cleanups.push(cancel);
    (this.idles ||= []).push(cancel);
    return this;
  }

  breathe(amount = 0.03, ms = 2400) {
    return this.loop((wave, t) => {
      const w = wave(t, ms) * amount;
      this.idle.sx = 1 - w * 0.6;
      this.idle.sy = 1 + w;
    });
  }

  float(dy = 10, ms = 2600) {
    return this.loop((wave, t) => { this.idle.y = wave(t, ms) * dy; });
  }

  sway(deg = 4, ms = 2800) {
    return this.loop((wave, t) => { this.idle.rot = wave(t, ms) * deg; });
  }

  still() {
    (this.idles || []).forEach(c => c());
    this.idles = [];
    this.idle = { y: 0, rot: 0, sx: 1, sy: 1 };
    this.render();
    return this;
  }

  // Where this sprite really is, in stage units, even when it rides on another sprite.
  center() {
    if (!this.rides) return { x: this.x, y: this.y };
    const m = this.el.getCTM();
    const { px, ox, oy } = this.stage;
    return { x: (m.e - ox) / px, y: (m.f - oy) / px };
  }

  find(sel) { return this.artEl.querySelector(sel); }
  findAll(sel) { return [...this.artEl.querySelectorAll(sel)]; }

  // Moves the others behind it instead of re-inserting this element: some touch browsers
  // drop the finger when the touched element leaves the document for a moment.
  front() {
    const { el } = this;
    while (el.nextSibling) el.parentNode.insertBefore(el.nextSibling, el);
    return this;
  }
  back() { this.el.parentNode?.prepend(this.el); return this; }

  hit(r) {
    if (!r) return;
    this.hitEl ||= this.el.insertBefore(make('circle', { fill: 'transparent' }), this.artEl);
    this.hitEl.setAttribute('r', Math.max(r, Number(this.hitEl.getAttribute('r')) || 0));
  }

  remove() {
    if (this.removed) return;
    this.removed = true;
    this.cleanups.forEach(c => c());
    this.cleanups = [];
    this.el.remove();
  }
}

// How much room the buttons need: a strip on top, or a gutter on each side of a wide screen.
const hudStrip = (w, h) => Math.max(58, Math.min(92, Math.min(w, h) * 0.115));

export class Stage {
  constructor(root, clock) {
    this.root = root;
    this.clock = clock;
    this.listeners = new Set();
    this.papers = new Set();

    this.bgSvg = make('svg', { class: 'stage stage-bg', 'aria-hidden': 'true' });
    this.svg = make('svg', { class: 'stage stage-main', 'aria-hidden': 'true' });
    this.paperHost = document.createElement('div');
    this.paperHost.className = 'stage stage-papers';
    this.bg = make('g');
    this.bgSvg.append(this.bg);
    this.defsEl = make('defs');
    this.svg.append(this.defsEl);
    this.layers = {};
    for (const name of ['back', 'main', 'front', 'fx']) {
      this.layers[name] = make('g', { class: `layer-${name}` });
      this.svg.append(this.layers[name]);
    }
    this.layers.fx.setAttribute('pointer-events', 'none');
    root.append(this.bgSvg, this.paperHost, this.svg);

    this.measure();
    this.observer = new ResizeObserver(() => this.measure());
    this.observer.observe(root);
  }

  measure() {
    const cw = this.root.clientWidth || innerWidth;
    const ch = this.root.clientHeight || innerHeight;
    if (cw === this.cw && ch === this.ch) return;
    this.cw = cw;
    this.ch = ch;
    this.portrait = ch > cw;
    this.w = this.portrait ? 800 : 1200;
    this.h = this.portrait ? 1200 : 800;

    const strip = hudStrip(cw, ch);
    // Notches and rounded corners. The buttons keep clear of them in style.css.
    const css = getComputedStyle(this.root);
    const [t, r, b, l] = ['top', 'right', 'bottom', 'left'].map(side => parseFloat(css.getPropertyValue(`--safe-${side}`)) || 0);
    const top = { x: l, y: Math.max(t - 8, 0) + strip, w: cw - l - r, h: ch - Math.max(t - 8, 0) - strip - Math.max(6, b) };
    const left = Math.max(l - 8, 0) + strip + 6, right = Math.max(r - 8, 0) + strip + 6;
    const sides = { x: left, y: Math.max(6, t), w: cw - left - right, h: ch - Math.max(6, t) - Math.max(6, b) };
    const fit = b => Math.min(b.w / this.w, b.h / this.h);
    this.hudSides = fit(sides) > fit(top);
    const box = this.hudSides ? sides : top;
    this.px = fit(box);
    this.ox = box.x + (box.w - this.w * this.px) / 2;
    this.oy = box.y + (box.h - this.h * this.px) / 2;
    this.view = { x: -this.ox / this.px, y: -this.oy / this.px, w: cw / this.px, h: ch / this.px };

    const viewBox = `${this.view.x} ${this.view.y} ${this.view.w} ${this.view.h}`;
    this.bgSvg.setAttribute('viewBox', viewBox);
    this.svg.setAttribute('viewBox', viewBox);
    this.root.classList.toggle('hud-sides', this.hudSides);
    this.root.style.setProperty('--hud', `${strip}px`);
    for (const p of this.papers) p.place({});
    for (const fn of [...this.listeners]) fn();
  }

  onLayout(fn) {
    this.listeners.add(fn);
    fn();
    return () => this.listeners.delete(fn);
  }

  background(markup) {
    this.bg.innerHTML = markup;
    return this.bg;
  }

  defs(markup) {
    // Ids resolve across the whole document, so the background can use these too.
    this.defsEl.insertAdjacentHTML('beforeend', markup);
  }

  add(markup, opts) {
    return new Sprite(this, markup, opts);
  }

  toClient(x, y) {
    const r = this.root.getBoundingClientRect();
    return { x: r.left + this.ox + x * this.px, y: r.top + this.oy + y * this.px };
  }

  fromClient(cx, cy) {
    const r = this.root.getBoundingClientRect();
    return { x: (cx - r.left - this.ox) / this.px, y: (cy - r.top - this.oy) / this.px };
  }

  paper({ w, h, x = 0, y = 0, scale = 1 }) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    el.className = 'paper';
    this.paperHost.append(el);
    const paper = {
      el, x, y, scale,
      ctx: el.getContext('2d'),
      place: p => {
        for (const k of ['x', 'y', 'scale']) if (Number.isFinite(p[k])) paper[k] = p[k];
        const s = this.px * paper.scale;
        el.style.width = `${w * s}px`;
        el.style.height = `${h * s}px`;
        el.style.left = `${this.ox + paper.x * this.px - (w * s) / 2}px`;
        el.style.top = `${this.oy + paper.y * this.px - (h * s) / 2}px`;
      },
      local: pt => ({ x: (pt.x - paper.x) / paper.scale + w / 2, y: (pt.y - paper.y) / paper.scale + h / 2 }),
      remove: () => { el.remove(); this.papers.delete(paper); },
    };
    this.papers.add(paper);
    paper.place({});
    return paper;
  }

  destroy() {
    this.observer.disconnect();
    this.listeners.clear();
    this.papers.clear();
    this.root.replaceChildren();
  }
}

export { make, ease };
