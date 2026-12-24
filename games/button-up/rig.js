// Springs and strings for the puppets. Everything soft hangs on a damped spring, so any move can be
// interrupted at any time and carries on from where it is.
export class Spring {
  constructor(value = 0, hz = 3, damping = 0.4) {
    this.value = this.target = value;
    this.speed = 0;
    this.tune(hz, damping);
  }

  tune(hz, damping) {
    const w = hz * Math.PI * 2;
    this.stiffness = w * w;
    this.drag = 2 * damping * w;
    return this;
  }

  kick(speed) { this.speed += speed; }

  jump(value) {
    this.value = this.target = value;
    this.speed = 0;
  }

  step(s) {
    this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.drag) * s;
    this.value += this.speed * s;
  }
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function pose(el, x, y, rot = 0, sx = 1, sy = sx) {
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
}

// The elbow of an arm from shoulder to hand, and the direction the hand points in.
export function armBend(x0, y0, x1, y1, side) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const out = side * Math.min(34, len * 0.2);
  const x = (x0 + x1) / 2 + (dy / len) * out, y = (y0 + y1) / 2 - (dx / len) * out;
  return { x, y, angle: (Math.atan2(y1 - y, x1 - x) * 180) / Math.PI - 90 };
}

// Adds a group with this artwork to an element of the drawing.
export function addGroup(parent, markup) {
  parent.insertAdjacentHTML('beforeend', `<g>${markup}</g>`);
  return parent.lastElementChild;
}
