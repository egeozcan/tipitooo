// Springs, eyes and Pinch's joints: what makes flat drawings move like something alive.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const mixNum = (a, b, k) => a + (b - a) * k;

export function place(el, x, y, rot = 0, sx = 1, sy = sx) {
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
}

export function show(el, visible) {
  if (visible) el.removeAttribute('display');
  else el.setAttribute('display', 'none');
}

// A damped spring: it can be sent somewhere else at any time and carries on from where it is.
export class Spring {
  constructor(value = 0, hz = 3, damping = 0.4) {
    this.value = this.target = value;
    this.speed = 0;
    this.stiffness = (hz * Math.PI * 2) ** 2;
    this.drag = 4 * damping * hz * Math.PI;
  }

  kick(speed) { this.speed += speed; }

  jump(value) {
    this.value = this.target = value;
    this.speed = 0;
  }

  step(ms) {
    // Small steps, so that a slow frame can't make it explode.
    for (let left = Math.min(ms, 120); left > 0; left -= 16) {
      const s = Math.min(left, 16) / 1000;
      this.speed += ((this.target - this.value) * this.stiffness - this.speed * this.drag) * s;
      this.value += this.speed * s;
    }
    return this.value;
  }
}

// Works the markup of eyeMarkup() in art-parts.js.
export class Eye {
  constructor(el) {
    this.el = el;
    this.r = Number(el.dataset.r);
    this.home = el.getAttribute('transform');
    this.openEl = el.querySelector('.open');
    this.pupil = el.querySelector('.pupil');
    this.shutEl = el.querySelector('.shut');
    this.state = 'open';
  }

  // state: open | shut | wide
  set(state) {
    if (state === this.state) return;
    this.state = state;
    show(this.openEl, state !== 'shut');
    show(this.shutEl, state === 'shut');
    this.el.setAttribute('transform', state === 'wide' ? `${this.home} scale(1.22)` : this.home);
  }

  look(dx, dy) {
    const far = Math.hypot(dx, dy) || 1;
    const k = (Math.min(1, far / 60) * this.r * 0.34) / far;
    this.pupil.setAttribute('transform', `translate(${(dx * k).toFixed(1)} ${(dy * k).toFixed(1)})`);
  }
}

export const eyesOf = el => [...el.querySelectorAll('.eye')].map(e => new Eye(e));

// Shows one of the mouths in a .mouths group, by class name.
export function setMouth(el, name) {
  for (const m of el.querySelector('.mouths').children) show(m, m.classList.contains(name));
}

const HIP = [[52, 16], [46, 27], [34, 36]];
const SIDES = [['left', -1], ['right', 1]];

export class CrabRig {
  constructor(el) {
    const get = sel => el.querySelector(sel);
    this.el = el;
    this.body = get('.body');
    this.ground = get('.ground');
    this.sides = SIDES.map(([side, s]) => ({
      s,
      stalk: get(`.stalk-${side}`),
      eyeTop: get(`.eye-top-${side}`),
      eye: new Eye(get(`.eye-${side}`)),
      brow: get(`.eye-top-${side} .brow`),
      claw: get(`.claw-${side}`),
      jaw: get(`.claw-${side} .jaw`),
      legs: HIP.map((_, i) => get(`.leg-${side}-${i}`)),
      // glad: 1 stalks shoot up, 0 at rest, -1 they droop. claw: degrees outwards. open: degrees.
      glad: new Spring(0, 3.2, 0.24),
      clawTurn: new Spring(0, 3.4, 0.35),
      open: new Spring(8, 6, 0.35),
    }));
    this.lean = new Spring(0, 3, 0.3);
    this.lift = new Spring(0, 4, 0.35);
    this.flat = new Spring(0, 4.5, 0.22);
    this.cheeks = new Spring(0, 4, 0.3); // 1: claws on her cheeks
    this.stern = 1;
    this.look = [0, 0];
    this.phase = 0;
    this.walking = 0;
    this.mouth('m-stern');
    this.step(0);
  }

  glad(v) { this.sides.forEach(p => { p.glad.target = v; }); }
  claws(left, right = left) { [left, right].forEach((v, i) => { this.sides[i].clawTurn.target = v; }); }
  open(left, right = left) { [left, right].forEach((v, i) => { this.sides[i].open.target = v; }); }
  eyes(state) { this.sides.forEach(p => p.eye.set(state)); }
  mouth(name) { if (name !== this.mouthName) setMouth(this.el, (this.mouthName = name)); }

  step(ms, speed = 0) {
    this.phase += (ms / 1000) * (6 + Math.abs(speed) * 26) * (Math.abs(speed) > 0.03 ? 1 : 0);
    this.walking = mixNum(this.walking, Math.min(1, Math.abs(speed) * 4), 0.3);
    const flat = this.flat.step(ms);
    const bob = Math.abs(Math.sin(this.phase)) * 7 * this.walking;
    place(this.body, 0, -bob - this.lift.step(ms) + flat * 34, this.lean.step(ms), 1 + flat * 0.24, 1 - flat * 0.3);
    this.cheeks.step(ms);
    this.sides.forEach(p => this.stepSide(p, ms));
  }

  stepSide(p, ms) {
    const { s } = p;
    const glad = p.glad.step(ms);
    const droop = clamp(-glad, 0, 1.3), up = clamp(glad, -0.3, 1.5);
    const length = 54 + up * 26 - droop * 4;
    const angle = (-80 + droop * 96) * (Math.PI / 180);
    const [x0, y0] = [s * 21, -36];
    const x = x0 + s * Math.cos(angle) * length, y = y0 + Math.sin(angle) * length - droop * 8;
    p.stalk.setAttribute('d', `M${x0} ${y0}Q${(x0 + s * droop * 14).toFixed(1)} ${(y0 - length * 0.72).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
    place(p.eyeTop, x, y);
    p.eye.look(this.look[0] * 60, this.look[1] * 60);
    show(p.brow, p.eye.state !== 'shut');
    place(p.brow, 0, up > 0.4 ? -8 : -3, s * (droop * 26 - this.stern * 15 * (1 - droop)), 1, up > 0.4 ? 0.7 : 1);
    const cheek = this.cheeks.value;
    place(p.claw, s * (58 - cheek * 2), -4 + cheek * 40, s * (p.clawTurn.step(ms) - cheek * 26));
    p.jaw.setAttribute('transform', `rotate(${(p.open.step(ms)).toFixed(1)} 2 -26)`);
    p.legs.forEach((leg, i) => {
      const swing = Math.sin(this.phase + i * 2.1 + (s > 0 ? 0 : 1.6)) * 15 * this.walking;
      leg.setAttribute('transform', `rotate(${swing.toFixed(1)} ${s * HIP[i][0]} ${HIP[i][1]})`);
    });
  }
}
