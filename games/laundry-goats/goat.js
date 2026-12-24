// One goat: its springs, its rubber neck, its face and its painted coat. What it wants is decided in herd.js.
import { accessorySvg, BUILD, goatSvg } from './goat-art.js';
import { Ribbon } from './ribbon.js';
import { clamp, lerp, paintFront } from './shapes.js';
import { Spring } from './spring.js';

const DEG = 180 / Math.PI;
const REACH = [1, 0.74, 0.52, 0.34, 0.2, 0.1]; // how far each new layer runs down the coat
const MOUTH = { x: 7, y: 36 };
const EYE = 15;

const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none');

export class Goat {
  constructor(world, kind) {
    const { kit, cloth } = world;
    Object.assign(this, {
      world, kit, cloth, kind, build: BUILD[kind],
      home: { x: 0, y: 0, scale: 1, facing: 1 }, off: { x: 0, y: 0 }, grow: 1,
      pattern: null, dye: null, meals: [], layers: [], busy: null, waiting: [], keeps: [],
      aim: null, chewing: true, gait: { amp: 0, hz: 0, phase: 0 }, noodle: null, expression: 'open', nap: 0, tremble: 0,
    });
    this.upright = 0; // sitting like a hen: how far the neck stands up
    this.head = { x: new Spring(this.build.head.x, 17, 0.42), y: new Spring(this.build.head.y, 17, 0.42), turn: new Spring(0, 16, 0.45) };
    this.pose = {
      mouth: new Spring(0, 26, 0.5), ear: new Spring(0, 18, 0.7), lid: new Spring(this.baseLid, 16, 0.3), cheek: new Spring(1, 20, 0.5),
      cross: new Spring(0, 20, 0.4), wide: new Spring(1, 20, 0.6), lookX: new Spring(0, 14, 0.3), lookY: new Spring(0, 14, 0.3),
      lift: new Spring(0, 16, 0.5), tilt: new Spring(0, 14, 0.5), sx: new Spring(1, 20, 0.65), sy: new Spring(1, 20, 0.65), belly: new Spring(1, 14, 0.6),
      arch: new Spring(0, 12, 0.4), // how high the neck curves up on its way to the head
    };
    this.sprite = kit.stage.add(goatSvg(kit, kind));
    const find = c => this.sprite.find(`.${c}`);
    this.el = Object.fromEntries(['shadow', 'figure', 'body', 'coat', 'head', 'jaw', 'tooth', 'gullet', 'tongue', 'lips', 'grin', 'tail', 'crest', 'on-head', 'saddle', 'wings', 'muzzle-coat', 'puff-l', 'puff-r', 'beard', 'open', 'squeezed', 'happy'].map(c => [c, find(c)]));
    this.ears = this.sprite.findAll('.ear');
    this.legs = this.sprite.findAll('.leg');
    this.eyes = this.sprite.findAll('.eye');
    this.lids = this.sprite.findAll('.lid');
    this.eyes.forEach(e => { e.querySelector('.tp-eyes').style.animationDelay = `${-kind.charCodeAt(1) % 5}s`; });
    this.neck = new Ribbon(cloth, find('neck'), { count: 18, hem: 0 }).wear(null);
    this.neckWash = new Ribbon(cloth, find('neck-wash'), { count: 18, hem: 0 });
    this.noodleArt = new Ribbon(cloth, find('noodle'), { count: 8, hem: 5 });
    show(this.neckWash.host, false);
    this.noodleArt.show(false);
    this.jawTime = kit.rand(0, 5);
  }

  get eaten() { return this.meals.length; }
  get baseLid() { return this.kind === 'meh' ? lerp(0.55, 0.25, Math.min(1, this.meals.length / 6)) : 0; }
  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get size() { return this.home.scale * this.grow; }

  // --- places ---
  settle(home) { this.home = home; }

  // Moves in from wherever it stands now, with a waddle.
  async walkTo(home, ms = 900) {
    const from = { x: this.home.x + this.off.x, y: this.home.y + this.off.y, size: this.size };
    this.home = home;
    this.grow = from.size / home.scale;
    const start = { x: from.x - home.x, y: from.y - home.y, grow: this.grow };
    this.gait = { amp: 24, hz: 3.4, phase: 0 };
    await this.kit.tween(ms, k => {
      this.off = { x: start.x * (1 - k), y: start.y * (1 - k) };
      this.grow = lerp(start.grow, 1, k);
    }, 'inOut');
    this.gait.amp = 0;
    this.pose.sy.kick(-3);
  }

  toStage(lx, ly) {
    const { sx, sy, tilt, lift } = this.pose;
    const a = tilt.value / DEG;
    const px = lx * this.home.facing * sx.value, py = ly * sy.value;
    return {
      x: this.sprite.x + this.sprite.scale * (px * Math.cos(a) - py * Math.sin(a)),
      y: this.sprite.y + this.sprite.scale * (px * Math.sin(a) + py * Math.cos(a) - lift.value),
    };
  }

  toLocal(p) {
    const { sx, sy, tilt, lift } = this.pose;
    const a = -tilt.value / DEG;
    const px = (p.x - this.sprite.x) / this.sprite.scale;
    const py = (p.y - this.sprite.y) / this.sprite.scale + lift.value;
    return { x: (px * Math.cos(a) - py * Math.sin(a)) / (this.home.facing * sx.value), y: (px * Math.sin(a) + py * Math.cos(a)) / sy.value };
  }

  headPoint(dx = 0, dy = 0) {
    const a = this.head.turn.value / DEG, k = this.build.big;
    return this.toStage(this.head.x.value + (dx * Math.cos(a) - dy * Math.sin(a)) * k, this.head.y.value + (dx * Math.sin(a) + dy * Math.cos(a)) * k);
  }

  get mouth() { return this.headPoint(MOUTH.x, MOUTH.y); }
  get restingMouth() {
    const { head, big } = this.build;
    return this.toStage(head.x + MOUTH.x * big, head.y + MOUTH.y * big);
  }

  hornPoint(i) { return this.kind === 'mih' ? this.headPoint(i ? 92 : -82, 6) : this.headPoint(i ? 44 : -34, -78); }

  // --- moving on purpose ---
  // point: a function giving where the mouth should go. part: how much of the way. short: stops this far before it.
  reach(point, { part = 1, short = 0, speed = 20 } = {}) {
    this.aim = point && { point, part, short };
    this.head.x.speed = this.head.y.speed = speed;
  }

  rest(speed = 17) { this.reach(null, { speed }); }

  // The neck shoots out: the head travels to the point in exactly this time.
  shoot(point, ms = 220, easing = 'out') {
    const from = { x: this.head.x.value, y: this.head.y.value };
    this.aim = { point, part: 1, short: 0, fixed: true };
    return this.kit.tween(ms, k => {
      const to = this.headGoal();
      this.head.x.jump(lerp(from.x, to.x, k));
      this.head.y.jump(lerp(from.y, to.y, k));
    }, easing).then(() => { if (this.aim) this.aim.fixed = false; });
  }

  headGoal() {
    const { head } = this.build;
    const rest = this.upright ? { x: head.x - 18, y: head.y - this.upright } : head;
    if (!this.aim) return this.ducked ? { x: this.build.neck.x + 14, y: this.build.neck.y - 8 } : rest;
    const p = this.toLocal(this.aim.point());
    const k = this.build.big;
    const dx = p.x - MOUTH.x * k - rest.x, dy = p.y - MOUTH.y * k - rest.y;
    const far = Math.hypot(dx, dy) || 1;
    const go = clamp(far * this.aim.part - this.aim.short / this.sprite.scale, 0, far) / far;
    return { x: rest.x + dx * go, y: rest.y + dy * go };
  }

  hop(height = 40, ms = 340) {
    return this.kit.tween(ms, k => this.pose.lift.jump(Math.sin(Math.PI * k) * height), 'linear').then(() => {
      this.pose.lift.jump(0);
      this.pose.sy.kick(-4);
      this.pose.sx.kick(3);
    });
  }

  face(name) {
    if (this.expression === name) return;
    this.expression = name;
    for (const n of ['open', 'squeezed', 'happy']) show(this.el[n], n === name);
  }

  grin(on) {
    show(this.el.grin, on);
    for (const c of ['jaw', 'tooth', 'lips', 'gullet', 'tongue']) show(this.el[c], !on);
  }

  // --- voice ---
  call(options = {}) {
    this.world.sound.goat(this.kind, { eager: this.eaten, ...options });
    this.pose.mouth.goal = 0.7;
    this.head.turn.kick(-90);
    this.kit.after(260 + this.eaten * 30, () => { this.pose.mouth.goal = this.gaping ? 1 : 0; });
  }

  gape(on) {
    if (this.gaping === on) return;
    this.gaping = on;
    this.pose.mouth.goal = on ? 1 : 0;
  }

  // --- the coat ---
  paint(pattern, dye, origin = 0) {
    const { cloth, build } = this;
    const turn = pattern === 'stripy' ? 90 : 0;
    const at = {
      stripy: [build.left + 4 + 62 * build.fabric, 0], spotty: [build.left - 26, build.top - 8], starry: [build.left - 34, build.top - (this.kind === 'mih' ? 4 : 16)], checky: [build.left - 10, build.top - 24],
    }[pattern];
    return cloth.fabric(pattern, dye, { x: at[0] + origin, y: at[1], scale: build.fabric, turn });
  }

  addLayer(pattern, dye) {
    const fill = this.paint(pattern, dye);
    this.el.coat.insertAdjacentHTML('beforeend', `<g class="layer"><path class="cover" fill="${fill}"/><path class="lip" fill="none" stroke="${this.cloth.deep(dye)}" stroke-width="12" stroke-linecap="round"/></g>`);
    const el = this.el.coat.lastElementChild;
    return { pattern, dye, el, cover: el.querySelector('.cover'), lip: el.querySelector('.lip') };
  }

  flood(layer, x, phase = 0, wobble = 1) {
    const { top, bottom } = this.build;
    const { cover, line } = paintFront({ edge: x, lo: top - 20, hi: bottom + 24, phase, wobble });
    layer.cover.setAttribute('d', cover);
    layer.lip.setAttribute('d', line);
  }

  edgeFor(part) { return this.build.right + 20 - (this.build.right - this.build.left + 50) * part; }

  // The pattern spills over the goat from nose to tail. part: how far it gets.
  async wash(pattern, dye, part = REACH[Math.min(this.layers.length, 5)], ms = 600) {
    const layer = this.addLayer(pattern, dye);
    const from = this.edgeFor(0), to = this.edgeFor(part);
    this.neckWash.wear(pattern, dye);
    this.washing = 0;
    show(this.neckWash.host, true);
    layer.lip.setAttribute('opacity', 1);
    this.flood(layer, from);
    await this.kit.tween(ms, k => {
      this.washing = Math.min(1, k * 3);
      if (k > 0.12) this.tint(pattern, dye);
      const run = clamp((k - 0.18) / 0.82, 0, 1);
      // Runs a little too far, then washes back.
      const surge = run < 0.8 ? 1.06 * (1 - (1 - run / 0.8) ** 2) : lerp(1.06, 1, (run - 0.8) / 0.2);
      this.flood(layer, lerp(from, to, surge), k * 9, 1.3);
    }, 'linear');
    this.neck.wear(pattern, dye);
    this.washing = null;
    show(this.neckWash.host, false);
    await this.kit.tween(200, k => layer.lip.setAttribute('opacity', 1 - k));
    layer.lip.remove();
    return layer;
  }

  keepLayer(layer) { this.layers.push(layer); }

  // The wrong pattern runs back out of the coat.
  async unwash(layer, part, ms = 250) {
    show(layer.el, true);
    const from = this.edgeFor(part), to = this.edgeFor(0);
    await this.kit.tween(ms, k => this.flood(layer, lerp(from, to, k), k * 7), 'in');
    layer.el.remove();
    this.recolour();
  }

  // Ears, neck and tail wear the newest colour.
  recolour() {
    this.neck.wear(this.pattern, this.dye);
    this.tint(this.pattern, this.dye);
  }

  tint(pattern, dye) {
    const key = `${pattern}${dye}`;
    if (this.tinted === key) return;
    this.tinted = key;
    const fill = pattern ? this.cloth.fabric(pattern, dye, { scale: 0.62, x: pattern === 'starry' ? 12 : 8, y: -20, turn: pattern === 'stripy' ? 90 : 0 }) : 'none';
    this.sprite.findAll('.ear-coat,.tail-coat').forEach(e => e.setAttribute('fill', fill));
  }

  wearNose(pattern, dye) {
    this.el['muzzle-coat'].setAttribute('fill', this.cloth.fabric(pattern, dye, { scale: 0.5, x: pattern === 'starry' ? -15 : 7, y: pattern === 'starry' ? 8 : 4, turn: pattern === 'stripy' ? 90 : 0 }));
  }

  // --- things it wears ---
  putOn(name) {
    const parts = accessorySvg(this.kit, name, this.dye && this.cloth.deep(this.dye));
    const slots = { crest: 'crest', onHead: 'on-head', saddle: 'saddle', wings: 'wings' };
    for (const slot in parts) this.el[slots[slot]].innerHTML = `<g class="keep">${parts[slot]}</g>`;
    if (!this.keeps.includes(name)) this.keeps.push(name);
    const el = this.el[slots[Object.keys(parts)[0]]].firstElementChild;
    const base = name === 'melon' ? `translate(${(this.build.left + this.build.right) / 2 - 24} ${this.build.top + 8})` : '';
    const keep = { name, el, size: new Spring(0, 18, 0.72), turn: new Spring(0, 14, 0.75), up: new Spring(0, 15, 0.6), base };
    keep.size.goal = 1;
    this.accessories = [...(this.accessories || []), keep];
    return keep;
  }

  takeOff(name) {
    const keep = this.accessories?.find(a => a.name === name);
    keep?.el.remove();
    this.accessories = this.accessories?.filter(a => a !== keep);
  }

  // --- every frame ---
  step(dt, t) {
    const { sprite, home, off } = this;
    sprite.set({ x: home.x + off.x, y: home.y + off.y, scale: this.size });
    for (const k in this.pose) this.pose[k].step(dt);
    this.moveHead(dt, t);
    this.drawFigure(dt, t);
    this.drawNeck();
    this.drawFace(dt, t);
    this.drawNoodle(t);
    this.accessories?.forEach(a => {
      const y = a.up.step(dt);
      a.el.setAttribute('transform', `${a.base} translate(0 ${(-y).toFixed(1)}) rotate(${a.turn.step(dt).toFixed(1)}) scale(${Math.max(0, a.size.step(dt)).toFixed(3)})`);
    });
  }

  moveHead(dt, t) {
    const { head } = this;
    const goal = this.headGoal();
    const bob = this.aim ? 0 : 2.5 * Math.sin(t / 640 + this.build.big * 9);
    if (!this.aim?.fixed) {
      head.x.goal = goal.x;
      head.y.goal = goal.y + bob;
      head.x.step(dt);
      head.y.step(dt);
    }
    const dx = head.x.value - this.build.head.x;
    head.turn.goal = clamp(dx * 0.07, -28, 28) + (this.nodding || 0);
    head.turn.step(dt);
  }

  drawFigure(dt, t) {
    const { el, pose, home, build, gait } = this;
    const breath = 1 + 0.012 * Math.sin(t / 520 + build.big * 5);
    const shiver = this.tremble ? Math.sin(t / 14) * this.tremble : 0;
    el.figure.setAttribute('transform', `translate(${shiver.toFixed(1)} ${(-pose.lift.value).toFixed(1)}) rotate(${pose.tilt.value.toFixed(2)}) scale(${(home.facing * pose.sx.value).toFixed(4)} ${(pose.sy.value * breath).toFixed(4)})`);
    const flown = clamp(1 - pose.lift.value / 420, 0.35, 1);
    el.shadow.setAttribute('transform', `scale(${(home.facing * flown).toFixed(3)} ${flown.toFixed(3)})`);
    const fat = pose.belly.value;
    el.body.setAttribute('transform', `translate(0 ${build.bottom}) scale(${(1 + (fat - 1) * 0.6).toFixed(4)} ${fat.toFixed(4)}) translate(0 ${-build.bottom})`);
    gait.phase += dt * 0.00628 * gait.hz;
    this.legs.forEach((leg, i) => leg.setAttribute('transform', `rotate(${(gait.amp * Math.sin(gait.phase + [0, 2.6, 3.4, 5.9][i]) + (this.splay || 0) * [40, -40, 48, -48][i]).toFixed(1)})`));
    el.tail.setAttribute('transform', `rotate(${(9 * Math.sin(t / 230) * Math.max(0, Math.sin(t / 1900 + build.big * 4)) + (this.wag ? 25 * Math.sin(t / 45) : 0)).toFixed(1)})`);
    el.wings.setAttribute('transform', `translate(${(build.left + build.right) / 2} ${build.top + 22})`);
    this.sprite.findAll('.flapper').forEach(w => w.setAttribute('transform', `scale(1.25 ${(this.buzzing ? 0.55 + 0.45 * Math.sin(t / 12) : 0.8).toFixed(2)})`));
  }

  drawNeck() {
    const { head, build, neck } = this;
    const k = build.big;
    const a = { x: head.x.value - 8 * k, y: head.y.value + 26 * k };
    const b = build.neck;
    const length = Math.hypot(a.x - b.x, a.y - b.y);
    const width = clamp(66 / (1 + Math.max(0, length - 110) / 560), 44, 66);
    // Lags behind the head, like a rope.
    const bend = { x: (a.x + b.x) / 2 - head.x.velocity * 0.02, y: (a.y + b.y) / 2 - head.y.velocity * 0.02 + Math.min(40, length * 0.06) - this.pose.arch.value };
    const points = Array.from({ length: 9 }, (_, i) => {
      const q = i / 8, p = 1 - q;
      return { x: p * p * a.x + 2 * p * q * bend.x + q * q * b.x, y: p * p * a.y + 2 * p * q * bend.y + q * q * b.y };
    });
    const stretch = 1 + Math.min(0.7, Math.max(0, length - 100) / 700);
    neck.draw(points, { width, stretch });
    if (this.washing === null || this.washing === undefined) return;
    const n = Math.max(2, Math.ceil(points.length * this.washing));
    this.neckWash.draw(points.slice(0, n), { width: width + 1, stretch });
  }

  drawFace(dt, t) {
    const { el, pose, head } = this;
    el.head.setAttribute('transform', `translate(${head.x.value.toFixed(1)} ${head.y.value.toFixed(1)}) rotate(${head.turn.value.toFixed(1)})`);
    this.jawTime += this.chewing && !this.noodle ? dt / 1000 : 0;
    const open = clamp(pose.mouth.value, 0, 1.3);
    const side = this.chewing ? 9 * Math.sin(this.jawTime * 6.91) * (1 - Math.min(1, open)) : 0;
    const drop = open * 40 + (this.chewing ? 2.5 * Math.abs(Math.sin(this.jawTime * 6.91)) : 0);
    const jaw = `translate(${side.toFixed(1)} ${drop.toFixed(1)})`;
    el.jaw.setAttribute('transform', jaw);
    el.tooth.setAttribute('transform', jaw);
    el.beard.setAttribute('transform', `rotate(${clamp(head.x.velocity * 0.02 - side * 0.8, -30, 30).toFixed(1)} 8 76)`);
    el.gullet.setAttribute('d', `M-32 38Q7 52 46 38L${48 + side} ${56 + drop}Q7 ${74 + drop} ${-34 + side} ${56 + drop}Z`);
    el.tongue.setAttribute('transform', `translate(${side.toFixed(1)} ${(drop * 0.86).toFixed(1)})`);
    show(el.lips, open < 0.12);

    const perk = this.pose.ear.value;
    const spin = this.spinEars ? (t / 1.4) % 360 : 0;
    const flick = Math.max(0, Math.sin(t / 1500 + this.build.big * 7) - 0.96) * 420 * Math.sin(t / 30);
    this.ears.forEach((ear, i) => ear.setAttribute('transform', `rotate(${(this.build.ear - perk + (i ? flick : -flick) + spin * (i ? 1 : -1)).toFixed(1)})`));

    const puff = Math.max(0.6, pose.cheek.value);
    for (const [c, cx] of [['puff-l', -36], ['puff-r', 50]]) el[c].setAttribute('transform', `translate(${cx} 26) scale(${puff.toFixed(3)}) translate(${-cx} -26)`);

    const { lookX, lookY, cross, wide } = pose;
    this.eyes.forEach((eye, i) => {
      const inward = (i ? -1 : 1) * cross.value * 9;
      eye.setAttribute('transform', `translate(${(lookX.value * 6 + inward).toFixed(1)} ${(lookY.value * 4 + cross.value * 3).toFixed(1)}) scale(${wide.value.toFixed(3)})`);
    });
    this.drawLids(clamp(pose.lid.value, 0, 1));
  }

  drawLids(closed) {
    const key = Math.round(closed * 50);
    if (key === this.lidKey) return;
    this.lidKey = key;
    const y = -EYE + 2 * EYE * closed;
    const w = Math.sqrt(Math.max(0, EYE * EYE - y * y));
    const d = closed < 0.04 ? '' : `M${(-w).toFixed(1)} ${y.toFixed(1)}A${EYE} ${EYE} 0 ${closed > 0.5 ? 1 : 0} 1 ${w.toFixed(1)} ${y.toFixed(1)}Z`;
    this.lids.forEach(l => l.setAttribute('d', d));
  }

  tuckLegs() {
    this.legs.forEach(leg => show(leg, false));
    show(this.el.shadow, false);
  }

  // --- slurping ---
  // noodle: { eaten } runs from 0 to its length while the tail wiggles.
  startNoodle(piece, length = 170) {
    this.noodleArt.wear(piece.pattern, piece.dye).show(true);
    this.noodle = { eaten: 0, length };
  }

  endNoodle() {
    this.noodle = null;
    this.noodleArt.show(false);
  }

  drawNoodle(t) {
    if (!this.noodle) return;
    const { eaten, length } = this.noodle;
    const left = length - eaten;
    if (left < 6) return this.noodleArt.show(false);
    const swing = clamp(-this.head.x.velocity * 0.03, -40, 40);
    const points = Array.from({ length: 8 }, (_, i) => {
      const k = i / 7;
      return { x: 7 + 20 * k * Math.sin(t / 42 + k * 4) + swing * k * k, y: 44 + this.pose.mouth.value * 18 + left * k };
    });
    this.noodleArt.draw(points, { width: 58, pulled: eaten });
  }

  // A gleam runs over the coat from neck to tail.
  shimmer() {
    const { top, bottom, left, right } = this.build;
    this.el.coat.insertAdjacentHTML('beforeend', `<path d="M0 ${top - 10}H60L30 ${bottom + 10}H-40Z" fill="#fff" opacity=".7"/>`);
    const gleam = this.el.coat.lastElementChild;
    return this.kit.tween(520, k => gleam.setAttribute('transform', `translate(${lerp(right + 60, left - 80, k).toFixed(0)} 0)`), 'inOut').then(() => gleam.remove());
  }
}
