// Olga's rig: turns numbers (pose, lumps, mood) into the drawing. It decides nothing by itself.
import { LUMP_R, olgaMarkup } from './olga-art.js';
import { BOW_AT, blend, clamp, lerp, measure, up } from './neck.js';

const RX = 238, RY = 162;
const ROUND = 2.3; // 2 would be a plain ellipse, more is fuller at the corners
const NECK_W = 25;
const f1 = v => v.toFixed(1);
const xy = p => `${f1(p.x)} ${f1(p.y)}`;
const bell = (d, width) => Math.exp(-((d / width) ** 2));

// How far the outline of a bump reaches in one direction from the middle of the body.
function reachOf(bump, cos, sin) {
  const along = bump.x * cos + bump.y * sin;
  const aside = bump.x * sin - bump.y * cos;
  const left = bump.r * bump.r - aside * aside;
  return left <= 0 ? 0 : along + Math.sqrt(left);
}
// The larger of two, with the corner between them rounded off, so that a bump swells out of the body.
function smoothMax(a, b, soft) {
  const h = Math.max(soft - Math.abs(a - b), 0) / soft;
  return Math.max(a, b) + h * h * soft * 0.25;
}

function bodyLine(bumps, w, h, inset = 0) {
  const n = 120;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, cos = Math.cos(a), sin = Math.sin(a);
    let r = (Math.abs(cos / (RX * w)) ** ROUND + Math.abs(sin / (RY * h)) ** ROUND) ** (-1 / ROUND);
    for (const bump of bumps) r = smoothMax(r, reachOf(bump, cos, sin), 22);
    return `${f1(cos * r - inset)} ${f1(sin * r - inset)}`;
  });
  return `M${pts.join('L')}Z`;
}

// Half the neck's width, s units up the curve. A swelling squeezes the tube shut behind itself.
function widthAt(s, swells, thick) {
  let extra = 0, squeeze = 0;
  for (const w of swells) {
    extra = Math.max(extra, w.size * (0.75 * bell(s - w.s, 42) + 0.25 * bell(s - w.s, 88))); // a ball, and the skin stretched over it
    squeeze = Math.max(squeeze, Math.min(1, w.size / 41) * 8 * bell(s - w.s + 95, 34));
  }
  return NECK_W * thick + extra - squeeze;
}

// One side of the neck, as if a ball had rolled all the way up inside it, growing and shrinking to the neck's width.
// Points that lie within another ball don't count, so a lump stays round on the inside of a bend too.
function edge(balls, side) {
  const last = balls.length - 1;
  // lean: how much the skin faces forward there, from -1 to 1. It does where the neck gets thinner.
  const skin = (b, lean) => {
    const out = side * b.half * Math.sqrt(1 - lean * lean), along = b.half * lean;
    return { x: b.x + b.nx * out + b.ny * along, y: b.y + b.ny * out - b.nx * along };
  };
  const leans = balls.map((b, i) => {
    const before = balls[Math.max(0, i - 1)], after = balls[Math.min(last, i + 1)];
    return clamp((before.half - after.half) / (after.s - before.s || 1), -0.95, 0.95);
  });
  const roundEnd = [0.33, 0.66, 1].map(k => skin(balls[last], Math.sin(lerp(Math.asin(leans[last]), Math.PI / 2, k))));
  const all = [...balls.map((b, i) => skin(b, leans[i])), ...roundEnd];
  const outside = all.filter(p => balls.every(b => (p.x - b.x) ** 2 + (p.y - b.y) ** 2 > (b.half - 1) ** 2));
  return outside.length > 2 ? outside : all;
}
// A line that flows through the middles between its points, so that no point shows as a corner.
const flowing = pts => pts.slice(1, -1).reduce((d, p, i) => `${d}Q${xy(p)} ${f1((p.x + pts[i + 2].x) / 2)} ${f1((p.y + pts[i + 2].y) / 2)}`, xy(pts[0])) + `L${xy(pts[pts.length - 1])}`;

// A tractor in a neck: how far it sticks out to the left and right, from the back wheel to the lamps.
const TRACTOR = [[25, 25], [30, 35], [45, 40], [60, 40], [85, 45], [88, 70], [60, 85], [30, 60], [25, 25]];
const TRACTOR_LONG = 270;
function tractorHalf(d, side) {
  const at = clamp((d / TRACTOR_LONG + 0.5) * (TRACTOR.length - 1), 0, TRACTOR.length - 1);
  const i = Math.min(TRACTOR.length - 2, Math.floor(at)), k = at - i;
  return lerp(TRACTOR[i][side], TRACTOR[i + 1][side], k * k * (3 - 2 * k));
}

export class Olga {
  // hump: something so big that it pokes the feathers up, drawn behind the body. inside: drawn on the body.
  constructor(kit, { name = 'olga', bow = kit.color.coral, layer, parent, hump = '', inside = '' } = {}) {
    this.kit = kit;
    this.sprite = kit.stage.add(olgaMarkup({ name, bow, hump, inside }), { layer, parent });
    const one = sel => this.sprite.find(sel);
    this.parts = Object.fromEntries(['shadow', 'tail', 'head', 'tuft', 'beak-low', 'beak-up', 'gullet', 'cheek', 'puff', 'sweat', 'bow', 'wing', 'glow', 'collar', 'collar-shade',
      'body-shade', 'body-light', 'neck-shade', 'neck-light', 'eyes-open', 'eyes-happy', 'eyes-shut'].map(n => [n, one(`.${n}`)]));
    this.all = Object.fromEntries(['body-line', 'neck-line', 'pupil', 'lid', 'lash'].map(n => [n, this.sprite.findAll(`.${n}`)]));
    this.legs = ['far', 'near'].map(n => ({ limb: one(`.leg-${n} .limb`), knee: one(`.leg-${n} .knee`), foot: one(`.leg-${n} .foot`) }));
    this.lumpEls = this.sprite.findAll('.lump');
    this.look = {
      pose: up(kit.stage.portrait),
      sway: 0,            // sideways drift of the upper neck
      thick: 1,           // neck width
      body: { w: 1, h: 1, y: 0 },
      wing: 0,            // degrees: 0 folded, 125 raised in front of the face, -70 over the belly
      tail: 0,
      headTilt: 0,
      beak: 0,            // 0 shut, 1 wide open
      cheeks: 0,          // 0 normal, 1 like a hamster
      eyes: { size: 1, x: 0.3, y: -0.8, lid: 0.3, mood: 'open' },
      sweat: 0,
      glow: 0,
      bow: { rot: 0, scale: 1, shown: true },
      feet: [{ x: -52, y: 0 }, { x: 62, y: 0 }], // where the feet stand, measured from their resting height
      bumps: [],          // { x, y, r, rot, s, sq, ghost, shown } per lump in the belly
      swells: [],         // { s, size, dx } per lump in the neck, s in units along the curve
      tractor: null,      // { s, k }: the tractor stuck in the neck, k from 0 not there to 1
    };
    this.draw();
  }

  get p0() { return this.look.pose[0]; }

  // The neck as it is right now, for everything that has to sit on it.
  curve() { return (this.measured ||= measure(this.look.pose)); }

  setPose(points) {
    this.look.pose = points;
    this.measured = null;
  }

  draw() {
    const { look } = this;
    this.measured = null;
    const swayed = [look.pose[0], look.pose[1], { x: look.pose[2].x + look.sway, y: look.pose[2].y }, { x: look.pose[3].x + look.sway, y: look.pose[3].y }];
    this.measured = measure(swayed);
    this.drawNeck();
    this.drawHead(swayed[3]);
    this.drawBody();
    this.drawLumps();
    this.drawLegs();
  }

  // Half the neck's width to the right and to the left.
  halves(s) {
    const { swells, thick, tractor } = this.look;
    const w = widthAt(s, swells, thick);
    if (!tractor) return [w, w];
    return [1, 0].map(side => lerp(w, Math.max(w, tractorHalf(s - tractor.s, side)), tractor.k));
  }

  drawNeck() {
    const { look, parts } = this;
    const { length, at } = this.measured;
    const n = 72;
    const balls = Array.from({ length: n + 1 }, (_, i) => {
      const p = at(i / n), s = (i / n) * length;
      const [half, other] = this.halves(s);
      const shift = look.swells.reduce((sum, w) => sum + (w.dx || 0) * bell(s - w.s, 70), 0);
      return { ...p, x: p.x + shift, s, half, other };
    });
    const beside = (b, d) => ({ x: b.x + b.nx * d, y: b.y + b.ny * d });
    // A tractor may have corners, and its two sides differ.
    const right = look.tractor ? balls.map(b => beside(b, b.half)) : edge(balls, 1);
    const left = look.tractor ? balls.map(b => beside(b, -b.other)) : edge(balls, -1);
    const shade = balls.map(b => beside(b, b.half * 0.34)), light = balls.map(b => beside(b, -b.other * 0.56));
    const downRight = `L${flowing(right.reverse())}Z`;
    const outline = `M${flowing(left)}${downRight}`;
    this.all['neck-line'].forEach(el => el.setAttribute('d', outline));
    parts['neck-shade'].setAttribute('d', `M${flowing(shade)}${downRight}`);
    parts['neck-light'].setAttribute('d', `M${flowing(light.slice(5, -5))}`);

    const knot = at(BOW_AT);
    const { bow } = look;
    const swell = this.halves(BOW_AT * length)[0] / NECK_W;
    parts.bow.setAttribute('display', bow.shown ? 'inline' : 'none');
    parts.bow.setAttribute('transform', `translate(${f1(knot.x)} ${f1(knot.y)}) rotate(${f1(bow.rot + (Math.atan2(knot.ny, knot.nx) * 180) / Math.PI)}) scale(${(bow.scale * lerp(1, swell, 0.22)).toFixed(3)})`);
    this.knot = knot;
    this.drawCollar(at(0.09), Math.max(...this.halves(0.09 * length)));
  }

  // A white ruffle hides the line where the pink neck enters the feathers.
  drawCollar(p, half) {
    const balls = 5, r = half * 0.42 + 6;
    const row = (dy, size) => Array.from({ length: balls }, (_, i) => {
      const k = lerp(-half - 2, half + 2, i / (balls - 1)), sag = 10 * (1 - (2 * i / (balls - 1) - 1) ** 2);
      return `M${xy({ x: p.x + p.nx * k - size - p.ny * sag, y: p.y + p.ny * k + p.nx * sag + dy })}a${f1(size)} ${f1(size)} 0 1 0 ${f1(2 * size)} 0a${f1(size)} ${f1(size)} 0 1 0 ${f1(-2 * size)} 0Z`;
    }).join('');
    this.parts.collar.setAttribute('d', row(0, r));
    this.parts['collar-shade'].setAttribute('d', row(7, r));
  }

  drawHead(p) {
    const { look, parts } = this;
    const { eyes } = look;
    parts.head.setAttribute('transform', `translate(${xy(p)}) rotate(${f1(look.headTilt)})`);
    parts['beak-up'].setAttribute('transform', `rotate(${f1(-24 * look.beak)} 20 0)`);
    parts['beak-low'].setAttribute('transform', `rotate(${f1(26 * look.beak)} 20 6)`);
    parts.gullet.setAttribute('transform', `translate(22 6) scale(1 ${f1(0.2 + 2.6 * look.beak)}) translate(-22 -6)`);
    parts.cheek.setAttribute('r', f1(13 + 9 * look.cheeks));
    parts.puff.setAttribute('display', look.cheeks > 0.05 ? 'inline' : 'none');
    parts.puff.setAttribute('transform', `translate(-18 14) scale(${lerp(0.7, 1.1, look.cheeks).toFixed(3)}) translate(18 -14)`);
    parts.sweat.setAttribute('opacity', look.sweat);
    parts['eyes-open'].setAttribute('display', eyes.mood === 'open' ? 'inline' : 'none');
    parts['eyes-happy'].setAttribute('display', eyes.mood === 'happy' ? 'inline' : 'none');
    parts['eyes-shut'].setAttribute('display', eyes.mood === 'shut' ? 'inline' : 'none');
    parts['eyes-open'].setAttribute('transform', `translate(6 -30) scale(${eyes.size.toFixed(3)}) translate(-6 30)`);
    const lid = lerp(-4, 40, clamp(eyes.lid, 0, 1));
    this.all.lid.forEach(el => el.setAttribute('transform', `translate(0 ${f1(lid)})`));
    this.all.lash.forEach(el => el.setAttribute('transform', `translate(0 ${f1(lid)})`));
    this.all.pupil.forEach((el, i) => {
      const cross = (eyes.cross || 0) * (i ? -1 : 1);
      el.setAttribute('transform', `translate(${f1(clamp(eyes.x + cross, -1, 1) * 9)} ${f1(eyes.y * 9)})`);
    });
  }

  drawBody() {
    const { look, parts } = this;
    const { w, h, y } = look.body;
    const bumps = look.bumps.filter(b => b.shown > 0.02).map(b => ({ x: b.x, y: b.y - y, r: LUMP_R * b.shown * (b.s ?? 1) * (b.big ?? 1) }));
    const d = bodyLine(bumps, w, h);
    this.all['body-line'].forEach(el => el.setAttribute('d', d));
    parts['body-shade'].setAttribute('d', `M-600-600H600V600H-600Z${bodyLine(bumps, w * 0.98, h * 0.98, 26)}`);
    parts['body-light'].setAttribute('d', `M${f1(-218 * w)} ${f1(-30 * h)}C${f1(-190 * w)} ${f1(-118 * h)} ${f1(-90 * w)} ${f1(-152 * h)} ${f1(0)} ${f1(-154 * h)}C${f1(-80 * w)} ${f1(-128 * h)} ${f1(-160 * w)} ${f1(-90 * h)} ${f1(-218 * w)} ${f1(-30 * h)}Z`);
    parts.wing.setAttribute('transform', `translate(${f1(64 * w)} ${f1(-74 * h + y)}) rotate(${f1(look.wing)})`);
    parts.tail.setAttribute('transform', `translate(${f1(-200 * w)} ${f1(-56 * h + y)}) rotate(${f1(look.tail)})`);
    parts.glow.setAttribute('opacity', look.glow);
  }

  drawLumps() {
    this.lumpEls.forEach((el, i) => {
      const b = this.look.bumps[i];
      const on = b && b.shown > 0.02;
      el.setAttribute('display', on ? 'inline' : 'none');
      if (!on) return;
      const s = b.shown * (b.s ?? 1) * (b.big ?? 1), sq = b.sq || 0;
      el.setAttribute('transform', `translate(${f1(b.x)} ${f1(b.y)}) scale(${(s * (1 + sq)).toFixed(3)} ${(s * (1 - sq)).toFixed(3)})`);
      const strokes = el.querySelector('.strokes');
      strokes.setAttribute('transform', `rotate(${f1(b.rot || 0)})`);
      strokes.setAttribute('opacity', b.ghost ? 0.25 : 1);
      el.querySelector('.ghost').setAttribute('opacity', b.ghost || 0);
    });
  }

  drawLegs() {
    const { feet, body } = this.look;
    this.legs.forEach((leg, i) => {
      const hip = { x: (i ? 58 : -40) * body.w, y: 118 };
      const foot = { x: feet[i].x, y: 243 + feet[i].y };
      const span = Math.hypot(foot.x - hip.x, foot.y - hip.y);
      const bend = Math.sqrt(Math.max(0, 64 * 64 - (span / 2) ** 2)) * (feet[i].bend ?? -1);
      const knee = { x: (hip.x + foot.x) / 2 + bend, y: (hip.y + foot.y) / 2 + 12 };
      leg.limb.setAttribute('d', `M${xy(hip)}L${xy(knee)}L${xy({ x: foot.x, y: foot.y - 10 })}`);
      leg.knee.setAttribute('transform', `translate(${xy(knee)})`);
      leg.foot.setAttribute('transform', `translate(${xy(foot)}) rotate(${f1(feet[i].rot || 0)})`);
    });
  }

  // --- poses ---
  poseTo(points, ms, ease = 'inOut') {
    const from = this.look.pose;
    const id = (this.posing = {});
    return this.kit.tween(ms, k => { if (this.posing === id) this.setPose(blend(from, points, k)); }, ease);
  }
}
