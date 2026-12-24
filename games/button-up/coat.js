// The coat the pigs wear: panels, sleeves and buttons that follow the wobbling tower, lumps that run about
// under the cloth, and whoever pokes out of the gaps.
import { color, crescent, oval } from './art-base.js';
import { COATS, SMALL, BIG, bigCoatStyle, gapHeights, coatOutline, panels, collar, epaulettes, sleeve, button, thread } from './art-coat.js';
import { PEEPERS, paw } from './art-pigs.js';
import { Spring, pose, armBend, addGroup } from './rig.js';

const PEEP_WIDTH = { nose: 104, face: 128, paw: 78, bottom: 132 };
const HOLE = { nose: [50, 35, 4], face: [80, 58, 4], paw: [40, 19, 30], bottom: [76, 56, 4] }; // half width, half height, how far down
const PEEP_SCALE = { nose: 1.24, face: 0.92, paw: 0.95, bottom: 0.82 };
const LUMP = () => oval(5, 8, 50, 42, color.ink.base, 'opacity=".13"') + oval(-3, -4, 46, 38, '#fff', 'opacity=".26"');

export class Coat {
  // slots: elements { lining, cloth, sleeves, buttons } inside the tower's drawing.
  constructor(kit, slots, piece, alive) {
    this.kit = kit;
    this.slots = slots;
    this.piece = piece;
    this.big = piece.kind === 'big';
    this.spec = this.big ? BIG : SMALL;
    this.style = this.big ? bigCoatStyle(piece.options) : COATS[piece.kind](piece.options);
    this.heights = gapHeights(this.spec);
    this.gaps = this.heights.map(() => new Spring(0, 3.4, 0.3));
    this.puff = new Spring(1.35, 2.2, 0.3);
    this.rise = new Spring(this.big ? 120 : 190, 3, 0.35);
    this.fall = new Spring(-330, 1.5, 0.75);
    this.fall.target = 0;
    this.wrapped = true; // closed around everybody, like a parachute
    this.flung = false; // wide open, like curtains
    this.lumps = [];
    this.peepers = [];
    this.fatness = 1;
    this.draw(alive);
  }

  draw(alive) {
    const { slots, style, spec } = this;
    const outline = coatOutline(spec, { gaps: this.gaps.map(g => g.value) });
    slots.lining.innerHTML = `<path fill="${style.lining}"/>`;
    slots.cloth.innerHTML = panels(outline, style) + '<g class="lumps"></g><g class="collar"></g>';
    slots.cloth.querySelector('.collar').innerHTML = collar(style);
    slots.sleeves.innerHTML = `<g class="paw">${paw('pickle')}</g><g class="paw">${paw('pickle')}</g>` + sleeve('l', '', style) + sleeve('r', '', style) + `<g class="epaulettes">${epaulettes(style)}</g>`;
    slots.buttons.innerHTML = spec.buttons.map(() => `<g class="bit">${thread()}</g>`).join('') + alive.map(on => `<g class="button">${on ? button(spec.radius) : ''}</g>`).join('') + '<g class="peepers"></g>';
    const all = (host, sel) => [...host.querySelectorAll(sel)];
    this.parts = {
      lining: slots.lining.firstChild,
      sides: ['l', 'r'].map(s => {
        const g = slots.cloth.querySelector(`.panel-${s}`);
        return { shapes: all(g, '.shape'), crescents: all(g, '.crescent'), edge: g.querySelector('.edge'), pattern: g.querySelector('.pattern') };
      }),
      collar: slots.cloth.querySelector('.collar'),
      lumps: slots.cloth.querySelector('.lumps'),
      peepers: slots.buttons.querySelector('.peepers'),
      threads: all(slots.buttons, '.bit'),
      paws: all(slots.sleeves, '.paw'),
      epaulettes: slots.sleeves.querySelector('.epaulettes'),
      sleeves: ['l', 'r'].map(s => { const g = slots.sleeves.querySelector(`.sleeve-${s}`); return { arms: all(g, '.arm'), cuff: g.querySelector('.cuff') }; }),
    };
    this.buttons = all(slots.buttons, '.button').map((el, i) => ({
      el, y: spec.buttons[i], state: alive[i] ? 'loose' : 'gone', turn: new Spring(0, 3, 0.35), size: new Spring(1, 5, 0.25), droop: new Spring(0, 2.2, 0.2), bounce: 0,
    }));
  }

  remove() { Object.values(this.slots).forEach(el => { el.innerHTML = ''; }); }

  // --- buttons ---
  get nextButton() { return this.buttons.filter(b => b.state === 'loose').pop() || null; }
  get shut() { return !this.wrapped && !this.flung && !this.nextButton; }

  doUp(b) {
    b.state = 'done';
    b.turn.target += 180;
    b.size.kick(5);
    const i = 1 + this.buttons.indexOf(b) * 2;
    [i - 1, i, i + 1].forEach(j => this.gaps[j].kick(-900));
  }

  drop(b) {
    b.state = 'gone';
    b.el.innerHTML = '';
  }

  // --- under the cloth ---
  async lump(path, ms, size = 1) {
    const [first] = path;
    const lump = { x: first[0], y: first[1], size, el: addGroup(this.parts.lumps, LUMP()) };
    pose(lump.el, 0, 0, 0, 0);
    this.lumps.push(lump);
    const legs = path.length - 1;
    await this.kit.tween(ms, (k, raw) => {
      const s = Math.min(legs - 1e-6, k * legs), i = Math.floor(s), q = s - i;
      lump.x = path[i][0] + (path[i + 1][0] - path[i][0]) * q;
      lump.y = path[i][1] + (path[i + 1][1] - path[i][1]) * q;
      lump.size = size * Math.min(1, raw * 8, (1 - raw) * 8);
    }, 'linear');
    this.lumps = this.lumps.filter(l => l !== lump);
    lump.el.remove();
  }

  wriggle(n = 3, ms = 420) {
    const { kit, spec } = this;
    const spot = () => [kit.rand(-95, 95), kit.rand(spec.buttons[0] - 10, spec.buttons[3] + 10)];
    for (let i = 0; i < n; i++) this.lump([spot(), spot(), spot()], ms * kit.rand(0.8, 1.3), kit.rand(0.6, 0.9));
  }

  // --- what pokes out ---
  peep(kind, who, slot, { dx = 0, dy = 0, scale = 1 } = {}) {
    const p = { kind, who, slot, dx, dy, size: new Spring(0, 4.2, 0.32), full: PEEP_SCALE[kind] * scale, born: null, out: true, seed: this.kit.rand(0, 6), width: PEEP_WIDTH[kind] * scale };
    p.el = addGroup(this.parts.peepers, this.peeperArt(p));
    pose(p.el, 0, 0, 0, 0); // nothing to see before it has found its gap
    p.size.target = p.full;
    this.gaps[slot].kick(700);
    this.peepers.push(p);
    return p;
  }

  // In the hole it has pushed open, so that a pale nose shows on a white coat.
  peeperArt({ kind, who }) {
    const [rx, ry, y] = HOLE[kind];
    return oval(0, y, rx, ry, this.style.lining) + PEEPERS[kind](who);
  }

  // The eyes follow when nobody pokes the nose.
  showFace(p) {
    if (!p.out || p.kind !== 'nose') return;
    Object.assign(p, { kind: 'face', full: PEEP_SCALE.face * 0.86, width: PEEP_WIDTH.face * 0.86 });
    p.el.innerHTML = this.peeperArt(p);
    p.size.target = p.full;
    p.size.kick(3);
  }

  async pushIn(p) {
    p.out = false;
    p.size.kick(-6);
    p.flat = true;
    await this.kit.wait(90);
    p.size.target = 0;
    p.size.tune(6, 0.9);
    await this.kit.wait(130);
    this.peepers = this.peepers.filter(q => q !== p);
    p.el.remove();
  }

  spotOf(p) { return [p.x ?? p.dx, p.y ?? this.heights[p.slot] + p.dy]; }

  aim() {
    const { spec, gaps, buttons, shut } = this;
    const at = i => (this.wrapped ? 0 : this.flung ? spec.spread * 1.5 : buttons[i].state === 'done' ? 0 : shut ? 34 : spec.spread);
    const want = gaps.map((_, i) => (i % 2 ? at((i - 1) / 2) : 0));
    for (const i of [2, 4, 6]) want[i] = (want[i - 1] + want[i + 1]) / 2;
    want[0] = shut ? Math.min(want[1], 26) : want[1] * 0.66;
    want[8] = shut ? Math.min(want[7] * 1.3, 44) : want[7] * 1.1;
    for (const p of this.peepers) {
      if (!p.out) continue;
      want[p.slot] = Math.max(want[p.slot], p.width);
      for (const j of [p.slot - 1, p.slot + 1]) if (j % 2 === 0 || buttons[(j - 1) / 2]?.state === 'gone') want[j] = Math.max(want[j], p.width * 0.55);
    }
    gaps.forEach((g, i) => { g.target = want[i]; });
    this.puff.target = this.fatness;
  }

  step(s) {
    this.aim();
    for (const g of this.gaps) g.step(s);
    for (const g of [this.puff, this.rise, this.fall]) g.step(s);
    for (const b of this.buttons) [b.turn, b.size, b.droop].forEach(v => v.step(s));
    for (const p of this.peepers) p.size.step(s);
  }

  // body: { lean(y), hands: [l, r], stretch, down } from the tower, in tower units.
  render(t, { lean, hands, stretch, down, bouncing }) {
    const { spec, parts, lumps } = this;
    const gaps = this.gaps.map(g => g.value);
    const bulge = (y, side) => lumps.reduce((sum, l) => sum + (l.x * side > 20 ? 20 * l.size * Math.exp(-(((y - l.y) / 46) ** 2)) : 0), 0);
    const outline = coatOutline(spec, { gaps, lean, puff: this.puff.value, rise: Math.max(0, this.rise.value), bulge });
    parts.lining.setAttribute('d', outline.back);
    [outline.left, outline.right].forEach(({ d, edge }, i) => {
      const side = parts.sides[i];
      side.shapes.forEach(el => el.setAttribute('d', d));
      side.crescents.forEach(el => el.setAttribute('d', crescent(d)));
      side.edge.setAttribute('d', edge);
      side.pattern.setAttribute('transform', `translate(${((i ? 1 : -1) * gaps[4] * 0.32 + lean(spec.buttons[2])).toFixed(1)} 0)`);
    });
    const fall = this.fall.value, y = v => v * stretch + down;
    const whole = `translate(0 ${(down + fall).toFixed(1)}) scale(1 ${stretch.toFixed(3)})`;
    this.slots.cloth.setAttribute('transform', whole);
    this.slots.lining.setAttribute('transform', whole);
    this.slots.buttons.setAttribute('transform', whole);
    const s = this.big ? 0.72 : 1, open = gaps[0] / 2;
    pose(parts.collar, lean(spec.top), spec.top + 5 - Math.max(0, this.rise.value), lean(spec.top) * 0.2, s * (1 + open / 160), s);
    lumps.forEach(l => pose(l.el, l.x + lean(l.y), l.y, 0, l.size));
    this.renderButtons(t, lean, gaps, bouncing);
    this.renderPeepers(t, lean);
    this.renderSleeves(lean, hands, y, fall);
  }

  // Whoever squeezes out pushes the buttons above and below apart.
  shove(y) {
    return this.peepers.reduce((sum, p) => {
      const d = y - this.heights[p.slot];
      return Math.abs(d) < 5 || Math.abs(d) > 80 ? sum : sum + Math.sign(d) * 15 * Math.min(1.2, Math.max(0, p.size.value) / p.full);
    }, 0);
  }

  renderButtons(t, lean, gaps, bouncing) {
    const next = this.nextButton;
    this.buttons.forEach((b, i) => {
      const x = lean(b.y) - gaps[1 + i * 2] / 2;
      const hop = bouncing && b.state === 'loose' ? Math.abs(Math.sin(t / 230 - i * 0.7)) * (b === next ? 1 : 0.45) : 0;
      const droop = b.droop.value, shove = this.shove(b.y);
      pose(b.el, x + droop * 0.35, b.y - hop * 13 + droop + shove, b.turn.value + droop + shove * 0.8, b.size.value * (1 + hop * 0.16) * (this.wrapped ? 0 : 1));
      pose(this.parts.threads[i], x + (b.state === 'gone' ? 7 : 2), b.y, 0, b.state === 'gone' ? (this.big ? 1.4 : 1.05) : 0);
    });
  }

  renderPeepers(t, lean) {
    for (const p of this.peepers) {
      const y = this.heights[p.slot] + p.dy, sniff = Math.sin(t / 170 + p.seed), wave = p.kind === 'paw' ? 17 : p.kind === 'bottom' ? 7 : 5;
      p.x = lean(y) + p.dx + (p.kind === 'nose' ? sniff * 5 : 0);
      p.y = y;
      const size = Math.max(0, p.size.value);
      pose(p.el, p.x, y + Math.cos(t / 110 + p.seed) * 1.6, sniff * wave, size * (p.flat ? 1.35 : 1), size * (p.flat ? 0.55 : 1));
    }
  }

  renderSleeves(lean, hands, y, fall) {
    const { shoulder } = this.spec;
    hands.forEach((h, i) => {
      const side = i ? 1 : -1;
      const x0 = lean(shoulder.y) + side * shoulder.x * this.puff.value, y0 = y(shoulder.y) + fall, x1 = h.x, y1 = h.y + fall;
      const bend = armBend(x0, y0, x1, y1, side);
      const d = `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${bend.x.toFixed(1)} ${bend.y.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      this.parts.sleeves[i].arms.forEach(el => el.setAttribute('d', d));
      const turn = ((bend.angle + 90) * Math.PI) / 180;
      pose(this.parts.sleeves[i].cuff, x1, y1, bend.angle);
      pose(this.parts.paws[i], x1 + Math.cos(turn) * 34, y1 + Math.sin(turn) * 34, bend.angle, 1.1);
    });
    pose(this.parts.epaulettes, lean(shoulder.y), y(0) + fall, 0, this.puff.value, 1);
  }
}
