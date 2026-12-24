// Small helpers that make drawings move: springs, transforms and swappable faces.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const TAU = Math.PI * 2;

const STEP = 0.008; // springs explode on the long frames of a slow phone, so time is cut into slices
export function slices(dt, fn) {
  const n = Math.max(1, Math.ceil(dt / STEP));
  for (let i = 0; i < n; i++) fn(dt / n);
}

export class Spring {
  constructor(x = 0, k = 170, d = 14) { Object.assign(this, { x, v: 0, to: x, k, d }); }
  step(dt) {
    slices(dt, h => {
      this.v += ((this.to - this.x) * this.k - this.v * this.d) * h;
      this.x += this.v * h;
    });
    return this.x;
  }
  kick(v) { this.v += v; }
  jump(x) { this.x = this.to = x; this.v = 0; }
}

const n2 = v => Math.round(v * 100) / 100;
const n4 = v => Math.round(v * 10000) / 10000;
export function place(el, { x = 0, y = 0, rot = 0, sx = 1, sy = 1, pivot }) {
  const [px, py] = pivot || [0, 0];
  let t = `translate(${n2(x + px)} ${n2(y + py)})`;
  if (rot) t += ` rotate(${n2(rot)})`;
  if (sx !== 1 || sy !== 1) t += ` scale(${n4(sx)} ${n4(sy)})`;
  if (px || py) t += ` translate(${-px} ${-py})`;
  if (t !== el.placed) { el.setAttribute('transform', t); el.placed = t; }
}

export const visible = (el, on) => {
  if (el.shown === on) return;
  el.shown = on;
  if (on) el.removeAttribute('display');
  else el.setAttribute('display', 'none');
};
export const fade = (el, o) => {
  const v = n2(o);
  if (el.faded === v) return;
  el.faded = v;
  el.setAttribute('opacity', v);
  visible(el, v > 0);
};

// Several drawings of the same part, of which one shows at a time: eyes, mouths.
export class Faces {
  constructor(root, part) {
    this.all = [...root.querySelectorAll(`.${part}`)];
    this.is = null;
  }
  show(name) {
    if (this.is === name) return;
    this.is = name;
    for (const el of this.all) visible(el, el.classList.contains(name));
  }
}

export const once = fn => { let done = false; return (...a) => { if (!done) { done = true; fn(...a); } }; };
export const near = (v, goal, step) => (Math.abs(goal - v) <= step ? goal : v + Math.sign(goal - v) * step);
