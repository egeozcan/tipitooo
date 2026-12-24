// Pinch the crab, out and about: she scuttles, looks everywhere except down, and goes home again.
import { DAB_SPOTS, pinchArt } from './art-pinch.js';
import { dist } from './geometry.js';
import { CrabRig, Spring, mixNum, place, show } from './rigs.js';

const PEEP_OUT = 34; // how far behind the edge of the reef she stands when only her eyes show

export class Pinch {
  constructor(game) {
    this.game = game;
    this.kit = game.kit;
    this.el = game.sheet.addGroupTo(game.sheet.groups.crab);
    this.el.innerHTML = pinchArt(this.kit);
    this.rig = new CrabRig(this.el);
    this.x = this.y = this.rot = this.air = this.dabs = 0;
    this.size = 1;
    this.spot = null; // while she sits still: where, so that a turned screen can't lose her
    this.hopping = new Spring(0, 3.4, 0.4);
    this.home = true;
    this.lastStep = 0;
    show(this.el, false);
  }

  get wearing() { return this.el.querySelector('.wearing'); }
  get middle() { return { x: this.x, y: this.y - 20 }; }
  get out() { return !this.home && !this.peeping; }

  show() {
    this.home = false;
    show(this.el, true);
  }

  layer(name) { this.game.sheet.groups[name].append(this.el); }

  // --- walking ---
  // to: a point, or a function giving one, asked again every frame.
  go(to, ms, { easing = 'inOut', high = 0, silent = false, turn = 0 } = {}) {
    const from = { x: this.x, y: this.y, rot: this.rot };
    const target = typeof to === 'function' ? to : () => to;
    this.walk = { silent: silent || high > 0 };
    return this.kit.tween(ms, (e, k) => {
      const t = target();
      this.x = mixNum(from.x, t.x, e);
      this.y = mixNum(from.y, t.y, e);
      this.air = Math.sin(Math.PI * k) * high;
      this.rot = mixNum(from.rot, turn, k);
      if (k === 1) {
        this.walk = null;
        if (high) this.rig.flat.kick(7);
      }
    }, easing);
  }

  // Two stalks lean out over the edge of the reef.
  peep(beside) {
    this.show();
    this.layer('peeping');
    this.peeping = true;
    this.peepAt = far => (this.kit.stage.portrait ? { x: beside.x, y: 412 + far, rot: 0 } : { x: 418 + far, y: beside.y, rot: -74 });
    this.rig.glad(0.35);
    this.peepOut = new Spring(130, 2.2, 0.5);
    this.peepOut.target = PEEP_OUT;
    this.kit.sfx('bubble', { pitch: 0.7, vol: 0.5 });
  }

  // Whether something as long as an arm at p gets in the way of her eyes and claws while she peeps at `beside`,
  // whichever way the screen is turned.
  peepsOver(beside, p) { return [{ x: 372, y: beside.y + 40 }, { x: beside.x, y: 370 }].some(q => dist(p, q) < 165); }

  async comeOut(to, ms) {
    if (!this.peeping) this.peep(to);
    this.peeping = false;
    this.show();
    const { portrait } = this.kit.stage;
    const start = this.peepAt(this.peepOut.value);
    Object.assign(this, { x: start.x, y: start.y, rot: start.rot });
    this.rig.glad(0.2);
    // She changes layers only when she is clear of the reef, so nobody sees the paper being swapped.
    const watch = this.kit.frame(() => {
      if (portrait ? this.y < 330 : this.x < 300) {
        this.layer('crab');
        watch();
      }
    });
    await this.go(to, ms);
    watch();
    this.layer('crab');
  }

  // The very first thing there is to see: she goes in and shuts her door.
  async slipIn() {
    Object.assign(this, this.doorstep());
    this.show();
    this.rig.mouth('m-wave');
    this.rig.glad(-0.6);
    this.game.reef.openDoor(true);
    await this.kit.wait(420);
    await this.enter(380);
  }

  comeOutOfDoor() {
    this.show();
    this.layer('crab');
    Object.assign(this, this.doorstep(), { size: 0.55, rot: 0 });
    this.game.reef.openDoor(true);
    return this.kit.tween(300, k => { this.size = mixNum(0.55, 1, k); });
  }

  doorstep() {
    const d = this.game.sheet.fromStage(this.game.reef.places.door);
    return { x: d.x, y: d.y + 40 };
  }

  async goHome(ms = 1100, how = {}) {
    this.layer('crab');
    this.game.reef.openDoor(true);
    await this.go(() => this.doorstep(), ms * 0.8, how);
    await this.enter(ms * 0.2);
  }

  async enter(ms = 220) {
    await this.kit.tween(ms, k => { this.size = 1 - k * 0.55; });
    this.home = true;
    show(this.el, false);
    this.size = 1;
    this.air = 0;
    this.takeOff();
    this.rig.glad(0);
    this.rig.eyes('open');
    this.rig.mouth('m-stern');
    this.rig.cheeks.target = 0;
    this.rig.claws(0);
    this.rig.stern = 1;
    this.game.reef.openDoor(false);
  }

  // --- acting ---
  look(dx, dy) { this.rig.look = [dx, dy]; }

  // Left, right. Nobody. The stalks droop.
  async lookAround() {
    const { rig, kit } = this;
    rig.glad(0.7);
    this.look(-1, 0);
    rig.lean.target = -8;
    this.game.sounds.clack();
    await kit.wait(260);
    this.look(1, 0);
    rig.lean.target = 8;
    this.game.sounds.clack();
    await kit.wait(260);
    this.look(0, 0.3);
    rig.lean.target = 0;
    rig.glad(-0.9);
    rig.mouth('m-wave');
  }

  bounce(power = 1) {
    this.hopping.kick(420 * power);
    this.kit.after(170, () => this.rig.flat.kick(5 * power));
  }

  clack(big = false) {
    this.rig.open(34);
    this.kit.after(90, () => { this.rig.open(-2); this.game.sounds.clack(); });
    if (big) this.kit.after(260, () => this.rig.open(8));
  }

  // The child paints right over her: she hops over it without a look, and some of it sticks.
  paintedOver(paint) {
    this.bounce(0.8);
    this.rig.claws(-6, 62);
    this.kit.after(700, () => { if (this.rig.sides[1].clawTurn.target === 62) this.rig.claws(0); }); // unless they are busy with something else
    this.game.sounds.clack();
    if (this.dabs >= DAB_SPOTS.length) return;
    const [x, y] = DAB_SPOTS[this.dabs++], tilt = this.kit.int(0, 90);
    this.el.querySelector('.dabs').insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y}) rotate(${tilt})"><path d="${this.kit.art.blob(14, 6, this.dabs)}" fill="${paint.a}"/><circle cx="-4" cy="-3" r="4" fill="${paint.b}"/><circle cx="5" cy="4" r="3.4" fill="${paint.b}"/></g>`);
  }

  wear(art) { this.wearing.innerHTML = art; }
  takeOff() { this.wearing.innerHTML = ''; }

  // --- every frame ---
  step(dt) {
    if (this.home) return;
    const before = { x: this.shownX ?? this.x, y: this.shownY ?? this.y };
    if (this.peeping) {
      Object.assign(this, this.peepAt(this.peepOut.step(dt)));
      const t = this.game.now;
      this.look(Math.sin(t / 420), Math.cos(t / 700) * 0.6);
    }
    this.hopping.target = 0;
    const hop = Math.max(0, this.hopping.step(dt));
    const speed = Math.hypot(this.x - before.x, this.y - before.y) / dt;
    this.shownX = this.x;
    this.shownY = this.y;
    if (this.walk && !this.walk.silent && speed > 0.05 && this.game.now - this.lastStep > 90) {
      this.lastStep = this.game.now;
      this.game.sounds.steps();
    }
    const up = this.air + hop;
    place(this.el, this.x, this.y - up, this.rot, this.size);
    this.rig.ground.setAttribute('transform', `translate(0 ${up.toFixed(1)}) scale(${(1 / (1 + up / 260)).toFixed(3)})`);
    show(this.rig.ground, !this.peeping && Math.abs(this.rot) < 20);
    this.rig.step(dt, this.walk && !this.walk.silent ? speed : 0);
  }
}
