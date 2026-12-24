// Trudy: arms that ripple and copy every stroke, a mouth that never stops, and a growing tangle of cord.
import { Actor } from './actor.js';
import { ARMS, armLine, armPaths, trudyArms, trudyHead, trudyEyes, mouth, coil } from './art-trudy.js';
import { welly } from './art-wellies.js';
import { chatter } from './sounds.js';

const HOLD_UP = [78, -138]; // in portrait the cord starts above her
const RAISED = { lowL: [-150, -30], lowR: [150, -30], midL: [-128, -92], earL: [-78, -150], earR: [78, -150], legL: [-62, 160], legR: [62, 160] };
// Eight feet in a row, for eight wellies.
const FEET = { midL: -138, lowL: -100, legL: -60, earL: -20, earR: 20, legR: 60, lowR: 100, hold: 138 };
const LEGS = Object.fromEntries(Object.entries(FEET).map(([id, x]) => [id, [x, 160 - Math.abs(x) * 0.06]]));
// On top of the heap: eight wellies fanned out like a peacock's tail.
const FAN = { earL: [-104, -158], earR: [104, -158], midL: [-170, -96], hold: [170, -96], lowL: [-196, -18], lowR: [196, -18], legL: [-176, 58], legR: [176, 58] };
const POINTING = { midL: [150, 30], lowR: [160, 60] };

export class Trudy extends Actor {
  constructor(kit, space) {
    super(kit, kit.stage.add(trudyArms(kit) + trudyHead(kit)), () => space.place('trudy'));
    this.space = space;
    this.arms = ARMS.map((a, i) => {
      const el = this.sprite.find(`.${a.id}`);
      return { ...a, i, at: [...a.to], skin: el.querySelector('.skin'), suckers: el.querySelector('.suckers'), tip: el.querySelector('.tip') };
    });
    this.head = this.sprite.find('.head');
    this.pupils = null;
    this.gaze = { x: 0, y: 0 };
    this.shape = { kind: 'rest', amount: 0 };
    this.coils = 0;
    this.pose = 'rest';
    this.nod = 0;
    this.t = 0;
    this.wear('legL', 'plain');
    this.setEyes();
    this.setMouth('smile');
    this.sprite.breathe(0.025);
    kit.frame(dt => this.frame(dt));
    this.tap = kit.tap(this.sprite, () => this.poke(), { hit: 130 / 0.8 });
  }

  poke() {
    this.sprite.squash();
    if (this.onTap?.()) return;
    this.talk(420);
    this.bend('wave', 500);
  }

  // --- arms ---

  // kind: rest, wave, bump, zig, curl or stiff.
  async bend(kind, ms) {
    const shape = (this.shape = { kind, amount: 0 });
    await this.kit.tween(140, k => { shape.amount = k; }, 'out');
    await this.kit.wait(ms);
    if (this.shape !== shape) return;
    await this.kit.tween(260, k => { shape.amount = 1 - k; }, 'inOut');
  }

  setPose(pose) { this.pose = pose; }

  goalOf(arm) {
    if (this.pose === 'up' && RAISED[arm.id]) return RAISED[arm.id];
    if (this.pose === 'legs') return this.legGoal(arm);
    if (this.pose === 'fan') return FAN[arm.id];
    if (this.pose === 'point' && POINTING[arm.id]) return POINTING[arm.id];
    if (arm.id === 'hold' && this.kit.stage.portrait && !this.sideways) return HOLD_UP;
    return arm.to;
  }

  legGoal(arm) {
    const [x, y] = LEGS[arm.id];
    const step = this.marching ? Math.max(0, Math.sin(this.t / 48 + arm.i * 1.7)) * 26 : 0;
    return [x, y - step];
  }

  // All eight feet stamp.
  async march(ms) {
    this.marching = true;
    await this.kit.wait(ms);
    this.marching = false;
    this.sprite.squash();
  }

  // The old yellow welly takes the first step.
  stampOld() {
    this.sprite.squash();
    this.kit.sfx('thud', { pitch: 1.2 });
  }

  // Where the sole of one foot will be, in stage units.
  footAt(id) {
    const [x, y] = LEGS[id];
    const { scale } = this.sprite;
    return { x: this.x + x * scale, y: this.y + (y + 14) * scale, scale: 1.12 * scale };
  }

  // Where the cord begins: the tip of the arm that holds it, without its ripple.
  hand() {
    const [x, y] = this.kit.stage.portrait ? HOLD_UP : ARMS.find(a => a.id === 'hold').to;
    const p = this.space.place('trudy');
    return { x: p.x + x * p.scale, y: p.y + y * p.scale };
  }

  frame(dt) {
    this.t += dt;
    this.lookAround(dt);
    this.wobbleHead();
    this.skipFrame = !this.skipFrame;
    if (this.skipFrame) return; // every other frame is plenty for eight arms
    for (const arm of this.arms) this.drawArm(arm, dt * 2);
  }

  drawArm(arm, dt) {
    const goal = this.goalOf(arm);
    const pull = 1 - Math.exp(-dt / 80);
    arm.at[0] += (goal[0] - arm.at[0]) * pull;
    arm.at[1] += (goal[1] - arm.at[1]) * pull;
    const calm = arm.id === 'hold' && !this.sideways; // this one holds the cord
    const { kind, amount } = calm ? { kind: 'rest', amount: 0 } : this.shape;
    const base = calm && this.kit.stage.portrait ? [58, -50] : arm.from;
    const straight = this.pose === 'legs' && kind === 'rest';
    const pts = armLine(base, arm.at, straight ? 'stiff' : kind, straight ? 1 : arm.leg ? amount * 0.6 : amount, this.t / 420 + arm.i, calm);
    const { d, dots } = armPaths(arm, pts);
    arm.skin.setAttribute('d', d);
    arm.suckers.setAttribute('d', dots);
    const end = pts[pts.length - 1];
    arm.tip.setAttribute('transform', `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${this.turnWelly(arm, pts).toFixed(1)})`);
  }

  // A welly stands flat on the floor, but on a raised arm its sole points up and away.
  turnWelly(arm, pts) {
    if (!arm.welly) return 0;
    const a = pts[pts.length - 4], b = pts[pts.length - 1];
    const down = (Math.atan2(a.x - b.x, b.y - a.y) * 180) / Math.PI;
    const goal = this.pose === 'legs' || Math.abs(down) < 45 ? 0 : down;
    arm.turn = (arm.turn || 0) + (goal - (arm.turn || 0)) * 0.25;
    return arm.turn;
  }

  // Puts a welly on the end of one arm.
  wear(id, style) {
    const arm = this.arms.find(a => a.id === id);
    arm.welly = style;
    const flip = arm.to[0] < 0 ? 'scale(-1 1)' : '';
    arm.tip.innerHTML = `<g transform="translate(0 14) ${flip} scale(1.12)">${welly(this.kit, style)}</g>`;
  }

  dropShells() {
    for (const arm of this.arms) if (!arm.welly) arm.tip.replaceChildren();
  }

  // --- face ---

  setEyes(mood = '') {
    if (mood === this.eyeMood) return;
    this.eyeMood = mood;
    const el = this.sprite.find('.eyes');
    el.innerHTML = trudyEyes(this.kit, mood);
    this.pupils = mood && mood !== 'wide' ? null : [...el.querySelectorAll('circle')].filter((_, i) => i % 4 !== 0);
  }

  setMouth(name) {
    if (name === this.mouthName) return;
    this.mouthName = name;
    this.sprite.find('.mouth').innerHTML = mouth(this.kit, name);
  }

  // Her eyes follow whatever `watch` returns.
  lookAround(dt) {
    const target = this.glancing || this.watch?.();
    let x = 0, y = 0;
    if (target) {
      const dx = target.x - this.x, dy = target.y - this.y, d = Math.hypot(dx, dy) || 1;
      x = (dx / d) * 7;
      y = (dy / d) * 7;
    }
    const pull = 1 - Math.exp(-dt / 90);
    this.gaze.x += (x - this.gaze.x) * pull;
    this.gaze.y += (y - this.gaze.y) * pull;
    const shift = `translate(${this.gaze.x.toFixed(1)} ${this.gaze.y.toFixed(1)})`;
    this.pupils?.forEach(p => p.setAttribute('transform', shift));
  }

  // Looks somewhere for a moment.
  async glance(point, ms = 700) {
    this.glancing = point;
    await this.kit.wait(ms);
    if (this.glancing === point) this.glancing = null;
  }

  wobbleHead() {
    this.head.setAttribute('transform', `rotate(${(Math.sin(this.t / 900) * 1.5 + this.nod).toFixed(2)} 0 60)`);
  }

  async shakeHead(ms = 420) {
    await this.kit.tween(ms, k => { this.nod = Math.sin(k * Math.PI * 5) * 13 * (1 - k); }, 'linear');
    this.nod = 0;
  }

  // Blah-blah: the mouth flaps eight times a second.
  async talk(ms, silent) {
    if (!silent) chatter(this.kit);
    const id = (this.talking = {});
    for (let i = 0; i < ms / 62; i++) {
      this.setMouth(i % 2 ? 'small' : 'flap');
      await this.kit.wait(62);
      if (this.talking !== id) return;
    }
    this.setMouth('smile');
  }
  hush(mouthName) {
    this.talking = null;
    this.setMouth(mouthName);
  }

  // --- the tangle ---

  addCoil(tone) {
    this.sprite.find('.coils').insertAdjacentHTML('beforeend', coil(this.kit, this.coils++, tone));
    this.sprite.squash();
  }
  clearCoils() { this.sprite.find('.coils').replaceChildren(); }
}
