// The stage of the seesaw: camera, layers, everybody on it, and who is in charge of a touch right now.
import { anemoneArt, clamArt, defs, scenery, SKIES } from './scenery.js';
import { bubbleDefs, Bubbles } from './bubbles.js';
import { chooser } from './lines.js';
import { createHands } from './hands.js';
import { createSounds } from './sounds.js';
import { layoutOf } from './layout.js';
import { Poff } from './poff.js';
import { Seesaw } from './seesaw.js';
import { clamp, inSteps, lerp } from './spring.js';

const WIDE_HEAD = 700;

export class Game {
  constructor(kit) {
    this.kit = kit;
    this.sounds = createSounds(kit);
    this.choose = chooser(kit);
    this.time = 0;
    this.tremble = 0;
    this.wide = 0; // 1: the camera has glided back for the finale
    this.instruction = '';
    this.spoken = Promise.resolve(); // until Tipi has ended his last line
    this.friends = [];
    this.rival = null; // whom he compares himself with
    this.rivalEyes = () => (this.rival ? this.rival.eyePoint : { x: this.L.pivot.x + 300, y: this.L.pivot.y });
    this.part = {}; // the act that is in charge: touch, lift, step, move, touchFriend, touchLog
    this.sky = this.nextSky();

    kit.stage.defs(defs(kit) + bubbleDefs(kit.color));
    this.water = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
    kit.tap(this.water, pt => this.touchWater(pt));
    this.world = kit.stage.add('');
    this.world.el.setAttribute('pointer-events', 'none');
    const layer = () => kit.stage.add('', { parent: this.world });
    this.layers = { back: layer(), far: layer(), log: layer(), seat: layer(), poff: layer(), near: layer(), air: layer(), front: layer() };
    this.addNeighbours();
    this.log = new Seesaw(this, this.layers.log);
    this.logSide = kit.stage.add('<rect fill="transparent" pointer-events="all"/>', { parent: this.layers.far });
    kit.tap(this.logSide, () => this.touchLog());
    this.poff = new Poff(this, this.layers.poff);
    this.bubbles = new Bubbles(this, this.layers);
    this.hands = createHands(this);

    this.shot = () => ({ x: 0, y: 0, z: 1 });
    this.shotBefore = this.shot;
    this.pan = 1;
    this.log.onSand = (side, speed) => this.landOnSand(side, speed);
    this.log.onTing = () => this.pearlSettles();
    kit.onLayout(() => this.layout());
    this.poff.takeSeat();
    this.poff.onLand = () => this.sounds.bomp(this.poff.S);
    kit.nextMove(() => this.part.move?.() ?? null);
    kit.frame(dt => this.frame(dt));
  }

  get L() { return layoutOf(this.kit.stage); }
  // How wide and how tall (half of each) the very big ones may get before the glass and the neighbour squeeze them.
  get room() { return lerp(this.L.room, this.L.wideRoom, this.wide); }
  get head() { return lerp(this.L.head, WIDE_HEAD, this.wide); }

  nextSky() {
    const { kit } = this;
    const last = kit.load('sky', null);
    const sky = kit.pick(SKIES.filter(s => s !== last));
    kit.save('sky', sky);
    return sky;
  }

  layout() {
    const { L, kit } = this;
    this.background = kit.stage.background(scenery(kit, L, this.sky));
    this.log.layout(L);
    this.hands.layout(L);
    this.clam.set(L.clam);
    this.anemone.set(L.anemone);
    const side = this.logSide.find('rect');
    for (const [k, v] of Object.entries({ x: 40, y: -65, width: L.half - 40, height: 130 })) side.setAttribute(k, v);
    for (const rider of [this.poff, ...this.friends]) rider?.settle();
    this.aimCamera();
    for (const f of this.friends) f.resizeTouchArea(this.cam.z);
  }

  // --- acts take turns ---
  // Hands the touches to an act and waits until it is over.
  play(part) {
    this.hands.rest();
    this.part = part;
    return part.done;
  }
  interlude() { return this.play({}); }

  say = (line, ...args) => (this.spoken = this.kit.say(Array.isArray(line) ? this.choose(line, ...args) : line));
  instruct(line) {
    this.instruction = line;
    return (this.spoken = this.kit.instruction(line));
  }
  // The task is new from now on, but Tipi waits for `quiet` before he says it. A child who has got it by then (`until`)
  // doesn't need to hear it any more.
  instructWhen(quiet, line, until) {
    this.instruction = line;
    this.kit.instruction(line, { silent: true });
    let needed = true;
    until.then(() => { needed = false; });
    quiet.then(() => { if (needed) this.say(line); });
  }
  repeatInstruction() { this.say(this.instruction); }

  // --- touches ---
  touchPoff() {
    if (this.part.touch) this.part.touch();
    else this.nudgePoff();
  }
  nudgePoff() {
    this.poff.playSwell();
    this.sounds.glug(this.poff.S);
    this.kit.after(240, () => this.sounds.pip(this.poff.S, 0.6));
  }
  touchFriend(friend) {
    if (friend.gone) return;
    friend.bounce();
    friend.play(0.45);
    if (friend === this.log.friend) this.jolt(-1.6);
    this.part.touchFriend?.(friend);
  }
  touchLog() {
    this.kit.sfx('drum', { pitch: 1.4, vol: 0.6 });
    this.log.hopPearl();
    this.jolt(-0.8);
    this.part.touchLog?.();
  }
  // Her end gets a knock, but a swing or a flight that has begun runs its course.
  jolt(speed) { if (!this.part.swinging && !this.log.friend?.flight) this.log.push(speed); }
  touchWater(pt) {
    this.kit.ring(pt.x, pt.y);
    this.kit.sfx('bubble', { pitch: this.kit.rand(0.8, 1.3), vol: 0.6 });
    this.bubbles.hic(3, this.toWorld(pt));
  }

  addNeighbours() {
    const { kit } = this;
    const { color } = kit;
    const poke = (sprite, fn) => {
      sprite.hit(120);
      sprite.el.setAttribute('pointer-events', 'all');
      kit.tap(sprite, fn);
    };
    this.clam = kit.stage.add(clamArt(color), { parent: this.layers.back });
    const lid = this.clam.find('.lid');
    const open = k => lid.setAttribute('transform', `translate(0 ${(-k * 16).toFixed(1)}) rotate(${(-k * 16).toFixed(1)} -60 8)`);
    poke(this.clam, () => {
      kit.sfx('pluck', { pitch: 1.5 });
      kit.tween(240, k => open(k), 'back').then(() => kit.wait(260)).then(() => kit.tween(110, k => open(1 - k), 'in')).then(() => kit.sfx('click', { pitch: 0.7 }));
    });
    this.anemone = kit.stage.add(anemoneArt(color), { parent: this.layers.back });
    const feelers = this.anemone.find('.feelers');
    const pull = k => feelers.setAttribute('transform', `scale(${(1 - 0.45 * k).toFixed(3)} ${(1 - 0.85 * k).toFixed(3)})`);
    poke(this.anemone, () => {
      kit.sfx('squeak', { pitch: 0.7, vol: 0.6 });
      kit.tween(90, k => pull(k)).then(() => kit.wait(500)).then(() => kit.tween(700, k => pull(1 - k), 'elastic'));
    });
    let shown = 0;
    this.sway = dt => {
      shown += dt;
      this.anemone.findAll('.feeler').forEach((el, i) => el.setAttribute('transform', `rotate(${(Math.sin(shown / 620 + i * 0.7) * 5).toFixed(1)})`));
    };
  }

  // --- camera ---
  // `shot` is a function returning { x, y, z }, so a picture survives turning the screen.
  look(shot, ms, easing = 'inOut') {
    const frozen = { ...this.cam };
    this.shotBefore = this.pan < 1 ? () => frozen : this.shot;
    this.shot = shot;
    this.pan = 0;
    const mine = (this.panning = {});
    return this.kit.tween(ms, k => { if (this.panning === mine) this.pan = k; }, easing);
  }
  aimCamera() {
    const a = this.shotBefore();
    const b = this.shot();
    const k = this.pan;
    const shake = this.tremble * 2;
    const jitter = shake ? { x: Math.sin(this.time * 0.09) * shake, y: Math.cos(this.time * 0.11) * shake } : { x: 0, y: 0 };
    this.cam = { x: a.x + (b.x - a.x) * k + jitter.x, y: a.y + (b.y - a.y) * k + jitter.y, z: a.z + (b.z - a.z) * k };
    const moved = `translate(${this.cam.x.toFixed(2)} ${this.cam.y.toFixed(2)}) scale(${this.cam.z.toFixed(4)})`;
    if (moved === this.camShown) return;
    this.camShown = moved;
    this.background.setAttribute('transform', moved);
    this.world.set({ x: this.cam.x, y: this.cam.y, scale: this.cam.z });
    for (const f of this.friends) f.resizeTouchArea(this.cam.z);
  }
  toStage({ x, y }) { return { x: this.cam.x + x * this.cam.z, y: this.cam.y + y * this.cam.z }; }
  toWorld({ x, y }) { return { x: (x - this.cam.x) / this.cam.z, y: (y - this.cam.y) / this.cam.z }; }

  // Where the hint hand presses: on Poff, but inside his touch area.
  get poffPoint() {
    const { x, y, w, h } = this.L.touch;
    const p = this.toStage(this.poff.middle);
    return { x: clamp(p.x, x + 62, x + w - 62), y: clamp(p.y, y + 62, y + h - 62) };
  }

  // --- things that happen ---
  bomp(friend) {
    this.sounds.bomp(friend.S);
    this.log.hopPearl();
  }
  landOnSand(side, speed) {
    const S = side > 0 ? this.poff.S : (this.log.friend?.S ?? 40);
    this.sounds.thud(S, Math.min(0.6, 0.2 + 0.07 * speed));
    const { L } = this;
    const at = this.toStage({ x: L.pivot.x - side * L.half * 0.94, y: L.ground });
    this.kit.puff(at.x, at.y, { color: this.kit.color.sand.light, n: 5 });
    this.part.sand?.(side);
  }

  // The log is level and the pearl lies in its dish. That is what "the same" sounds like.
  pearlSettles() {
    const { friend } = this.log;
    if (!friend) return;
    this.sounds.ting(friend.spec.note);
    this.log.star.pop(); // the starfish who holds the pearl is glad
  }
  // She has landed: everybody who is not nailed down jumps.
  quake() {
    this.kit.sfx('thud', { pitch: 0.45, vol: 1 });
    this.kit.sfx('drum', { pitch: 0.4 });
    this.sounds.bomp(280);
    this.tremble = 5;
    for (const f of this.friends) f.hop(50);
    this.log.hopPearl();
    this.clam.squash();
    this.anemone.squash();
  }

  add(friend) {
    this.friends.push(friend);
    friend.resizeTouchArea(this.cam?.z ?? 1);
    return friend;
  }
  drop(friend) {
    this.friends = this.friends.filter(f => f !== friend);
    friend.remove();
  }

  frame(dt) {
    this.time += dt;
    this.part.step?.(dt);
    inSteps(dt, ms => {
      this.log.step(ms);
      this.poff.step(ms);
      for (const f of this.friends) f.step(ms);
    });
    this.log.reach = this.pearlReach();
    this.log.draw();
    const { x, y } = this.log.log;
    this.logSide.set({ x, y, rot: this.log.log.rot });
    this.poff.draw(dt);
    for (const f of this.friends) f.draw(dt);
    this.bubbles.draw(dt);
    this.sway(dt);
    this.tremble = this.tremble > 0.05 ? this.tremble * Math.exp(-dt / 170) : 0;
    this.aimCamera();
  }

  // The pearl rolls until it bumps into somebody's belly.
  pearlReach() {
    const { L, poff } = this;
    const friend = this.log.friend;
    const gap = (x, rx, ry) => {
      const k = Math.min(1, 24 / ry);
      return Math.abs(x - L.pivot.x) - rx * Math.sqrt(Math.max(0, 1 - (1 - k) ** 2)) - 18;
    };
    const left = poff.up < 40 && poff.x < L.pivot.x ? gap(poff.x, poff.shape.rx, poff.shape.ry) : L.arm;
    const right = friend && friend.up < 40 && !friend.flight ? gap(friend.x, friend.rx, friend.ry) : L.arm;
    return [-Math.max(8, left), Math.max(8, right)];
  }
}
