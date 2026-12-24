// The sheet: everything painted lives in sheet units (u, v), origin in the middle of a square that fits
// both orientations. Turning the screen moves the sheet and changes nothing in it.

// What the canvases cover, in sheet units.
const AREA = { left: -790, top: -760, w: 1400, h: 1300 };
export const DENSITY = 1.25; // canvas pixels per unit
// The shadow below paint. Shadows pile up where a child rubs and rubs, so this is a mauve: navy would turn black.
export const SHADE = { colour: '#5F556E', alpha: 0.2, faint: 'rgba(95,85,110,.2)' };
export const EDGE = 395; // guests, bits and scenes stay inside

const SWIMMERS = 5; // as many as ever leave the picture at once

const fullOpacity = ctx => { ctx.globalAlpha = 1; };

export class Sheet {
  constructor(kit) {
    this.kit = kit;
    this.papers = {};
    // Bottom to top. The dry painting, then the wet stroke with its shadow, then whatever moves.
    for (const name of ['painting', 'shade', 'wet', 'live']) this.papers[name] = this.makePaper();
    this.papers.shade.el.style.opacity = SHADE.alpha;
    this.dirty = [];

    kit.stage.defs('<clipPath id="flat-flop-sand"><rect class="sand-edge" x="-2000" y="-2000"/></clipPath>');
    // The guests' bodies are on the canvas, which the reef hides, so their faces and hats go behind it too.
    this.under = kit.stage.add('', { layer: 'back' });
    this.under.el.setAttribute('clip-path', 'url(#flat-flop-sand)'); // or they would show in the picture frame
    this.over = kit.stage.add('', { layer: 'main' });
    this.top = kit.stage.add('', { layer: 'front' });
    this.groups = {};
    this.groups.peeping = this.addGroup(this.under);
    this.buildDecks(kit);
    for (const name of ['edges', 'guests']) this.groups[name] = this.addGroupTo(this.decks[0].below);
    for (const name of ['bits', 'crab']) this.groups[name] = this.addGroup(this.over);
    kit.onLayout(() => this.layout());
  }

  // Edges, faces and hats are drawings above the canvas with the bodies, so nobody's body can cover them. That is
  // why each swimmer has a deck: his own face and hats lie on it, and all that is below gets a hole where he is.
  // The decks lie one inside the other, so that a swimmer also covers the swimmers below him.
  buildDecks(kit) {
    this.decks = [];
    let on = this.under.artEl;
    for (let i = SWIMMERS - 1; i >= 0; i--) {
      kit.stage.defs(`<clipPath id="flat-flop-below-${i}"><path clip-rule="evenodd"/></clipPath>`);
      const below = this.addGroupTo(on);
      this.decks[i] = { on, below, hole: kit.stage.defsEl.querySelector(`#flat-flop-below-${i} path`), clip: `url(#flat-flop-below-${i})`, taken: false };
      on = below;
    }
  }

  makePaper() {
    const paper = this.kit.stage.paper({ w: AREA.w * DENSITY, h: AREA.h * DENSITY, scale: 1 / DENSITY });
    this.unitSpace(paper.ctx);
    paper.ctx.lineCap = paper.ctx.lineJoin = 'round';
    return paper;
  }

  addGroup(sprite) { return this.addGroupTo(sprite.artEl); }

  addGroupTo(el) {
    el.insertAdjacentHTML('beforeend', '<g></g>');
    return el.lastElementChild;
  }

  unitSpace(ctx) { ctx.setTransform(DENSITY, 0, 0, DENSITY, -AREA.left * DENSITY, -AREA.top * DENSITY); }

  // Draw at (x, y), turned by `angle` and scaled; undo with unitSpace().
  turnedSpace(ctx, x, y, angle, sx = 1, sy = sx) {
    const c = Math.cos(angle) * DENSITY, s = Math.sin(angle) * DENSITY;
    ctx.setTransform(c * sx, s * sx, -s * sy, c * sy, (x - AREA.left) * DENSITY, (y - AREA.top) * DENSITY);
  }

  // A phone held sideways ends right at the top of the sheet, where the party hats are.
  get lower() { return Math.max(0, Math.min(14, 28 + this.kit.stage.view.y)); }

  layout() {
    this.origin = this.kit.pos({ x: 410, y: 400 + this.lower }, { x: 400, y: 410 });
    for (const s of [this.under, this.over, this.top]) s.set(this.origin);
    const edge = this.kit.stage.defsEl.querySelector('.sand-edge'), { portrait } = this.kit.stage;
    edge.setAttribute('width', portrait ? 4000 : 2438);
    edge.setAttribute('height', portrait ? 2438 : 4000);
    const centre = { x: this.origin.x + AREA.left + AREA.w / 2, y: this.origin.y + AREA.top + AREA.h / 2 };
    for (const p of Object.values(this.papers)) p.place(centre);
  }

  fromStage(p) { return { x: p.x - this.origin.x, y: p.y - this.origin.y }; }
  toStage(p) { return { x: p.x + this.origin.x, y: p.y + this.origin.y }; }

  // The reef covers the right side in landscape and the bottom in portrait.
  onReef(p) { return this.kit.stage.portrait ? p.y > 412 : p.x > 418; }

  // swimmers: from the lowest to the highest, each with the group of his face and hats and his silhouette.
  putOnDecks(swimmers) {
    this.decks.forEach((deck, i) => {
      const swimmer = swimmers[i];
      if (swimmer) {
        if (swimmer.group.parentNode !== deck.on) deck.on.append(swimmer.group);
        deck.hole.setAttribute('d', `M-2000-2000H2000V2000H-2000ZM${swimmer.silhouette.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`);
      }
      if (deck.taken === !!swimmer) return;
      deck.taken = !!swimmer;
      if (swimmer) deck.below.setAttribute('clip-path', deck.clip);
      else deck.below.removeAttribute('clip-path');
    });
  }

  // --- the live canvas is wiped every frame, but only where something was drawn ---
  touched(x, y, r) { this.dirty.push(x - r, y - r, r * 2); }

  wipeLive() {
    const { ctx } = this.papers.live;
    for (let i = 0; i < this.dirty.length; i += 3) ctx.clearRect(this.dirty[i], this.dirty[i + 1], this.dirty[i + 2], this.dirty[i + 2]);
    this.dirty.length = 0;
  }

  // Moves the wet stroke inside `box` on to the dry painting, shadow first.
  dry(box) {
    const { painting, shade, wet } = this.papers;
    const x = Math.max(0, Math.floor((box.x0 - AREA.left) * DENSITY)), y = Math.max(0, Math.floor((box.y0 - AREA.top) * DENSITY));
    const w = Math.min(wet.el.width, Math.ceil((box.x1 - AREA.left) * DENSITY)) - x, h = Math.min(wet.el.height, Math.ceil((box.y1 - AREA.top) * DENSITY)) - y;
    if (w <= 0 || h <= 0) return;
    const { ctx } = painting;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = SHADE.alpha;
    ctx.drawImage(shade.el, x, y, w, h, x, y, w, h);
    fullOpacity(ctx);
    ctx.drawImage(wet.el, x, y, w, h, x, y, w, h);
    this.unitSpace(ctx);
    for (const p of [shade, wet]) p.ctx.clearRect(box.x0 - 1, box.y0 - 1, box.x1 - box.x0 + 2, box.y1 - box.y0 + 2);
  }

  // Copies a rectangle of a paper into another context, whose own space must already be in sheet units.
  copyPaper(ctx, paper, { x, y, w, h }) {
    ctx.drawImage(paper.el, (x - AREA.left) * DENSITY, (y - AREA.top) * DENSITY, w * DENSITY, h * DENSITY, x, y, w, h);
  }
}
