// The official bus to the moon: a bathtub with a very large moose in it. Floats, falls, tips and
// squashes by physics; everything Captain Moose does is laid on top of that.
import { ANTLERS, BELL_PIVOT, CAPS, EARS, HEAD_PIVOT, SHOULDERS, bell, brush, hoof, moose, stowaways, tub } from './art-bus.js';
import { art, color } from './paper.js';
import { Faces, Spring, clamp, fade, place, slices, visible } from './rig.js';
import { lerp } from './layout.js';

export const SEATS = [{ x: -108, y: -206, on: 'left' }, { x: 112, y: -240, on: 'right' }, { x: 0, y: -190 }];
const HIDING = [{ x: -60, y: -52 }, { x: 60, y: -52 }, { x: 0, y: -52 }]; // behind the rim, at scale .6
const HAND = {
  left: { rest: [-72, -40, 176], salute: [-34, -170, 42], up: [-124, -128, -12], brace: [-104, -48, 170] },
  right: { rest: [74, -40, 184], hold: [92, -158, 8], up: [124, -128, 12], brace: [104, -48, 190], point: [118, -78, 100] },
};
const GRAVITY = 1500, DUCKED = 112;

const markup = (cap, dot) => `<g class="paddle">${brush()}</g>
  <g clip-path="url(#bathtub-moose-rim)">${moose(cap)}<g class="riders"></g></g>
  <g class="stowaways">${stowaways()}</g>${tub(dot)}
  ${['left', 'right'].map(s => `<g class="reach-${s}"><path class="sleeve" fill="none" stroke="${color.cocoa.shade}" stroke-width="31" stroke-linecap="round"/><path class="sleeve" fill="none" stroke="${color.cocoa.base}" stroke-width="23" stroke-linecap="round"/><g class="hoof">${hoof()}</g></g>`).join('')}
  <g class="bell">${bell()}</g>
  <g class="stars">${[0, 1, 2].map(() => `<g>${art.star(15)}</g>`).join('')}</g>`;

export class Bus {
  constructor(g, el, pointerEl) {
    this.g = g;
    this.kit = g.kit;
    this.el = el;
    this.capName = g.kit.pick(CAPS);
    el.innerHTML = markup(this.capName, g.kit.pick([color.berry.base, color.tangerine.base, color.leaf.base]));
    pointerEl.innerHTML = brush();
    this.pointerEl = pointerEl;
    const q = s => el.querySelector(s);
    this.parts = {
      head: q('.head'), cap: q('.cap'), paddle: q('.paddle'), bell: q('.bell'), stars: q('.stars'), stowaways: q('.stowaways'), riders: q('.riders'),
      earLeft: q('.ear-left'), earRight: q('.ear-right'), antlerLeft: q('.antler-left'), antlerRight: q('.antler-right'),
      browLeft: q('.brow-left'), browRight: q('.brow-right'), looks: [...el.querySelectorAll('.head .eyes')],
      left: q('.reach-left'), right: q('.reach-right'),
    };
    this.eyes = new Faces(q('.head'), 'eyes');
    this.mouth = new Faces(q('.head'), 'mouth');
    visible(this.parts.stars, false);
    fade(this.parts.stowaways, 0);
    visible(pointerEl, false);

    Object.assign(this, { x: 0, y: 0, vy: 0, vx: 0, scale: 1, lean: 0, hang: 0, scripted: false, landed: false, wet: true, turn: 0, dizzyUntil: 0, paddling: 0, capSide: 1, leg: { from: 'home', to: 'home', k: 1 }, seats: [null, null, null] });
    this.rot = new Spring(0, 70, 5);
    this.squash = new Spring(1, 260, 13);
    this.head = { x: new Spring(0, 180, 15), y: new Spring(0, 190, 17), rot: new Spring(0, 160, 11) };
    this.ears = { left: new Spring(0, 320, 17), right: new Spring(0, 320, 17) };
    this.antlers = { left: new Spring(0, 240, 7), right: new Spring(0, 240, 7) };
    this.cap = { y: new Spring(0, 70, 7), rot: new Spring(0, 90, 6) };
    this.swing = new Spring(0, 130, 2.6);
    this.look = { x: new Spring(0, 120, 16), y: new Spring(0, 120, 16) };
    this.brow = new Spring(0, 200, 14);
    this.hands = Object.fromEntries(['left', 'right'].map(s => [s, HAND[s].rest.map(v => new Spring(v, 230, 19))]));
    this.moodToken = null;
    this.gaze = null; // a function returning a world point he looks at
    this.eyes.show('open');
    this.mouth.show('smile');
  }

  setLayout(L) {
    this.L = L;
    this.vy = 0;
    if (!this.scripted) this.scale = L.s;
    this.x = this.legX();
    this.lastX = this.x;
  }
  legX() {
    const at = stop => (typeof stop === 'number' ? stop : this.L.tub[stop]);
    return lerp(at(this.leg.from), at(this.leg.to), this.leg.k);
  }
  // Drives to a stop. ease: how k runs from 0 to 1.
  drive(to, ms, ease = 'inOut') {
    this.leg = { from: this.leg.k === 1 ? this.leg.to : this.x, to, k: 0 };
    const { leg } = this;
    return this.kit.tween(ms, k => { leg.k = k; }, ease);
  }

  toWorld([x, y]) {
    const a = (this.rot.x * Math.PI) / 180, s = this.scale;
    return { x: this.x + (x * Math.cos(a) - y * Math.sin(a)) * s, y: this.y + (x * Math.sin(a) + y * Math.cos(a)) * s };
  }
  center() { const p = this.toWorld([0, -90]); return { x: p.x + this.g.cam.x, y: p.y + this.g.cam.y }; }

  // --- physics ---
  step(dt) {
    const { L, g } = this;
    if (!this.scripted) this.x = this.legX();
    this.vx += ((this.x - (this.lastX ?? this.x)) / dt - this.vx) * Math.min(1, dt * 14);
    this.lastX = this.x;
    if (!this.scripted) this.floatOrFall(dt, L.ground);
    const tilt = this.wet && !this.scripted ? g.sea.slope(this.x) * 42 : 0;
    this.rot.to = this.lean + tilt + clamp(this.vx * 0.012, -5, 5);
    this.rot.step(dt);
    this.squash.step(dt);
  }
  floatOrFall(dt, ground) {
    if (this.hang > 0) {
      this.hang -= dt;
      this.vy = 0;
      return;
    }
    const sunk = 1.3 * this.seats.filter(Boolean).length * this.scale;
    const surface = this.g.sea.surface(this.x) + sunk, rest = Math.min(surface, ground), aground = surface >= ground;
    const airborne = this.y < rest - 6;
    let hit = 0;
    slices(dt, h => {
      this.vy += this.y < rest - 6 ? GRAVITY * h : ((rest - this.y) * 90 - this.vy * 8) * h;
      this.y += this.vy * h;
      if (this.y > ground) {
        hit = Math.max(hit, this.vy);
        this.y = ground;
        this.vy *= -0.22;
      }
    });
    if (this.ceiling && this.y < this.ceiling) { this.y = this.ceiling; this.vy = Math.max(0, this.vy); }
    if (airborne && !aground && this.y >= rest - 6 && this.vy > 260) this.g.onSplash(this.vy);
    const wasLanded = this.landed;
    this.landed = aground && this.y > ground - 3;
    this.wet = !this.landed;
    if (this.landed && !wasLanded) this.land(Math.max(hit, 160));
  }
  land(speed) {
    this.squash.kick(-Math.min(4.5, speed / 130));
    this.rot.kick(this.kit.rand(-20, 20));
    this.g.onLand(speed);
  }
  hop(height) { this.vy = -Math.sqrt(2 * GRAVITY * height); this.squash.kick(2.2); }

  // --- acting ---
  mood(eyes, mouth, ms = 900) {
    const token = (this.moodToken = {});
    this.eyes.show(eyes);
    this.mouth.show(mouth);
    if (ms) this.kit.after(ms, () => { if (this.moodToken === token) this.calm(); });
  }
  calm() {
    this.moodToken = null;
    this.eyes.show('open');
    this.mouth.show('smile');
  }
  hand(side, pose) {
    if (this.hands[side].pose === pose) return;
    this.hands[side].pose = pose;
    HAND[side][pose].forEach((v, i) => { this.hands[side][i].to = v; });
  }
  // So eager that the hoof bonks his own forehead and the tub rocks.
  salute() {
    if (this.saluting) return;
    this.saluting = true;
    this.hand('left', 'salute');
    this.brow.to = -9;
    this.kit.after(190, () => {
      this.kit.sfx('drum', { pitch: 2.2, vol: 0.3 });
      this.rot.kick(34);
      this.head.rot.kick(90);
      this.head.y.kick(60);
      this.mood('happy', 'smile', 420);
    });
    this.kit.after(720, () => { this.hand('left', 'rest'); this.brow.to = 0; this.saluting = false; });
  }
  ring(times = 2, gap = 130) {
    for (let i = 0; i < times; i++) this.kit.after(i * gap, () => this.swing.kick(i % 2 ? -330 : 330));
    this.g.sounds.bell(times, gap);
  }
  greet() { this.salute(); this.ring(); this.g.sounds.mwup(); this.squash.kick(-1.6); }
  capFlies(power = 1) { this.cap.y.kick(-520 * power); this.cap.rot.kick(this.kit.rand(-160, 160)); }
  swapCap() { this.capSide *= -1; this.cap.y.jump(-60); this.kit.sfx('squeak', { pitch: 0.6 }); }
  bendAntler(i, power = 1) {
    const { on } = SEATS[i];
    if (on) this.antlers[on].kick((on === 'left' ? -1 : 1) * 150 * power);
    else this.head.y.kick(260 * power);
    if (on === 'right') this.kit.sfx('squeak', { pitch: 0.6 });
  }
  duck(on) { this.head.y.to = on ? DUCKED : 0; this.ducking = on; }
  bow(x, y, rot) { this.head.x.to = x; this.head.y.to = y; this.head.rot.to = rot; }
  twirl(turns = 3, ms = 1400) {
    this.dizzyUntil = this.g.now + ms + 500;
    this.mood('wide', 'laugh', ms);
    return this.kit.tween(ms, k => { this.turn = k * turns * Math.PI * 2; }, 'inOut').then(() => { this.turn = 0; });
  }
  point(on) {
    this.pointing = on;
    this.hand('right', on ? 'point' : 'rest');
  }

  // --- drawing ---
  tick(dt, t) {
    this.step(dt);
    const hasty = Math.abs(this.g.sea.v) > 500 || this.fright;
    if (hasty) this.calmAt = t + 0.35;
    const flat = t < (this.calmAt || 0);
    this.ears.left.to = flat ? 1 : 0;
    this.ears.right.to = flat || t < (this.calmAt || 0) + 0.18 ? 1 : 0; // they come up one after the other
    if (!this.pointing) this.hand('right', flat ? 'hold' : this.cheering ? 'up' : 'rest');
    if (!this.saluting) this.hand('left', this.cheering ? 'up' : flat && this.scripted ? 'brace' : 'rest');
    if (this.gaze) this.lookAt(this.gaze());
    for (const s of [this.head.x, this.head.y, this.head.rot, this.ears.left, this.ears.right, this.antlers.left, this.antlers.right, this.cap.y, this.cap.rot, this.swing, this.look.x, this.look.y, this.brow, ...this.hands.left, ...this.hands.right]) s.step(dt);
    if (this.cap.y.x > 4) { this.cap.y.x = 4; this.cap.y.v *= -0.3; }
    this.draw(dt, t);
  }
  lookAt(p) {
    const e = this.toWorld([0, -142 + this.head.y.x]), dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 160);
    this.look.x.to = (dx / d) * 6 * reach;
    this.look.y.to = (dy / d) * 5 * reach;
  }
  headTransform(t) {
    const breath = Math.sin(t * 2.3) * 1.6;
    return { x: this.head.x.x, y: this.head.y.x + breath, rot: this.head.rot.x + clamp(-this.vx * 0.02, -8, 8), pivot: HEAD_PIVOT };
  }
  draw(dt, t) {
    const { parts: p } = this;
    const sq = clamp(this.squash.x, 0.72, 1.3);
    place(this.el, { x: this.x, y: this.y, rot: this.rot.x, sx: this.scale * (2 - sq) * (this.turn ? Math.cos(this.turn) : 1), sy: this.scale * sq });
    const head = this.headTransform(t);
    place(p.head, head);
    place(p.earLeft, { rot: -this.ears.left.x * 60 + (this.earTwitch || 0) - (this.earSpin || 0), pivot: EARS.left });
    place(p.earRight, { rot: this.ears.right.x * 60 + (this.earSpin || 0), pivot: EARS.right });
    place(p.antlerLeft, { rot: this.antlers.left.x, pivot: ANTLERS.left });
    place(p.antlerRight, { rot: this.antlers.right.x, pivot: ANTLERS.right });
    place(p.cap, this.capSide > 0
      ? { y: this.cap.y.x, rot: this.cap.rot.x + this.antlers.right.x, pivot: [112, -160] }
      : { y: this.cap.y.x, rot: this.cap.rot.x, sx: -1 });
    for (const el of p.looks) place(el, { x: this.look.x.x, y: this.look.y.x });
    place(p.browLeft, { y: this.brow.x });
    place(p.browRight, { y: this.brow.x * 0.6 });
    place(p.bell, { rot: clamp(this.swing.x, -42, 42), pivot: BELL_PIVOT });
    this.drawPaddle(dt, t);
    this.drawArms();
    this.drawStars(t);
    this.riders(head, dt, t);
  }
  drawPaddle(dt, t) {
    const speed = Math.min(1, Math.abs(this.vx) / 120), busy = Math.max(speed, this.paddling);
    this.stroke = (this.stroke || 0) + dt * (8 + 10 * busy);
    place(this.parts.paddle, { x: -112, y: -40, rot: 22 + busy * 25 * Math.sin(this.stroke), sx: 0.8, sy: 0.8 });
    visible(this.parts.paddle, !this.pointing && !this.stowed);
    visible(this.pointerEl, !!this.pointing);
    if (!this.pointing) return;
    const at = this.toWorld([this.hands.right[0].x, this.hands.right[1].x]);
    place(this.pointerEl, { x: at.x, y: at.y, rot: -52 + (this.wag || 0), sx: this.scale * 0.96, sy: this.scale * 0.96 });
  }
  drawArms() {
    for (const side of ['left', 'right']) {
      const [x, y, rot] = this.hands[side].map(s => s.x), [sx, sy] = SHOULDERS[side], out = side === 'left' ? -1 : 1;
      const el = this.parts[side], down = y > -62, d = `M${sx} ${sy}Q${((sx + x) / 2 + out * (down ? 8 : 34)).toFixed(1)} ${((sy + y) / 2 + (down ? -20 : 14)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      for (const s of (el.sleeves ||= el.querySelectorAll('.sleeve'))) s.setAttribute('d', d);
      place((el.hoofEl ||= el.querySelector('.hoof')), { x, y, rot });
    }
  }
  drawStars(t) {
    const on = this.g.now < this.dizzyUntil;
    visible(this.parts.stars, on);
    if (!on) return;
    [...this.parts.stars.children].forEach((el, i) => {
      const a = t * 7 + (i * Math.PI * 2) / 3;
      place(el, { x: Math.cos(a) * 74, y: -196 + Math.sin(a) * 20 + this.head.y.x, rot: t * 200, sx: 1, sy: 1 });
    });
  }

  // --- passengers ---
  // Where a seat is, in tub units, with the head's and the antler's own movement in it.
  seatAt(i, head = this.headTransform(this.g.t)) {
    const seat = SEATS[i];
    let { x, y } = seat, rot = 0;
    if (seat.on) {
      const bend = this.antlers[seat.on].x;
      [x, y] = turnAround(x, y, ANTLERS[seat.on], bend);
      rot += bend;
    }
    [x, y] = turnAround(x, y, HEAD_PIVOT, head.rot);
    return { x: x + head.x, y: y + head.y, rot: rot + head.rot };
  }
  seatWorld(i) { const s = this.seatAt(i); return { ...this.toWorld([s.x, s.y]), scale: 0.82 * this.scale, rot: s.rot * 0.5 + this.rot.x }; }
  riders(head, dt, t) {
    this.seats.forEach((guest, i) => {
      if (!guest || guest.place !== 'seat') return;
      const seat = this.seatAt(i, head), hide = HIDING[i], k = guest.hiding || 0;
      const arc = Math.sin(Math.PI * k) * 70;
      guest.pose({ x: lerp(seat.x, hide.x, k), y: lerp(seat.y, hide.y, k) - arc, rot: lerp(seat.rot, 0, k), scale: lerp(0.82, 0.6, k) }, dt, t, { vx: this.vx, vy: this.g.sea.v });
    });
  }
  sit(guest, i) {
    this.seats[i] = guest;
    guest.place = 'seat';
    this.parts.riders.append(guest.el);
    this.lean = this.seats[0] && !this.seats[1] ? -5 : 0;
    this.rot.kick([-60, 50, 0][i]);
    this.squash.kick(-2.4);
    this.vy += 130;
    this.bendAntler(i);
  }
  stand(i) {
    const guest = this.seats[i];
    this.seats[i] = null;
    this.lean = 0;
    return guest;
  }
  hideAll(on, ms = 380) {
    this.seats.forEach((guest, i) => guest && this.kit.after(i * 90, () => {
      const from = guest.hiding || 0;
      this.kit.sfx(on ? 'drop' : 'pop', { pitch: 1 + i * 0.15, vol: 0.7 });
      this.kit.tween(ms, k => { guest.hiding = lerp(from, on ? 1 : 0, k); }, 'inOut').then(() => { if (on) this.squash.kick(-0.9); else this.bendAntler(i, 0.6); });
    }));
  }
}

function turnAround(x, y, [px, py], deg) {
  const a = (deg * Math.PI) / 180, dx = x - px, dy = y - py;
  return [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)];
}
