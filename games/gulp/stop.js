// One doorstep of the street with everybody on it.
import { tileArt } from './street-art.js';
import { parcelArt } from './parcel-art.js';
import { Neighbour } from './neighbour.js';
import { move, show, OFFSTAGE } from './shapes.js';
import { Puppet } from './puppet.js';

// Where Bernard stands, and where each head is, in tile units.
export const STAND = { cat: -85, mouse: -60, frog: -55, badger: -135 };
const FACES = {
  cat: [['cat', 48, -385]],
  mouse: [['mouse', 60, -45], ['hippo', 45, -385]],
  frog: [['frog', 50, -100], ['frog', 50, -230]],
  badger: [['badger', 60, -85]],
};
const SCENERY = {
  cat: [['pot', 112, -340], ['wall', 40, -100]],
  mouse: [['flap', 60, -146], ['wall', 0, -250]],
  frog: [['mat', 0, -30], ['washing', 0, -385]],
  badger: [['jam', -30, 12], ['jar', -50, -140], ['wall', 0, -330]],
};

export class Stop {
  constructor(town, kind, index, count) {
    const { kit } = town;
    Object.assign(this, { town, kit, kind, index, count, slide: 0, swell: 0, misses: 0, parcel: null, served: false });
    this.sprite = kit.stage.add(tileArt(kit, kind), { layer: 'back', x: OFFSTAGE });
    this.people = this.sprite.findAll('.n-figure').map(host => new Neighbour(kit, host.dataset.kind, host, host.dataset.kind === 'cat' && this.sprite.find('.n-figure-front')));
    this.main = this.people.find(p => p.kind === kind);
    this.hippo = this.people.find(p => p.kind === 'hippo');
    this.gift = new Puppet(kit, { x: 0, y: 0, rot: 0, s: 0.62 });
    this.giftEl = this.sprite.find('.n-gift');
    this.mat = this.sprite.find('.n-mat');
    this.air = 1; // how much of the frog's bounce is left to the common beat
    kit.tap(this.sprite, pt => { this.touched(pt); });
    this.off = kit.frame((dt, t) => this.step(dt, t));
  }

  get street() { return this.town.layout.streetOf(this.count); }
  get k() { return this.street.k; }
  x() { return this.street.x[this.index] + this.slide; }
  // A place on the tile, in stage units.
  at(x, y) { return { x: this.x() + x * this.k, y: this.town.layout.ground + y * this.k }; }
  // Where Bernard waits. He does not slide away with the street.
  standX() { return this.street.x[this.index] + STAND[this.kind] * this.k; }
  find(cls) { return this.sprite.find(`.${cls}`); }

  // Who can be handed a snack, and where.
  faces(r) {
    return FACES[this.kind].map(([kind, x, y]) => ({ ...this.at(x, y), r, kind: 'face', stop: this, person: this.people.find(p => p.kind === kind) }));
  }

  headOf(person) {
    const [, x, y] = FACES[this.kind].find(([kind]) => kind === person.kind);
    return this.at(x, person.kind === 'frog' ? -90 + person.pose.y : y);
  }

  touched(pt) {
    const x = (pt.x - this.x()) / this.k, y = (pt.y - this.town.layout.ground) / this.k;
    const face = this.people.find(p => {
      const [, fx, fy] = FACES[this.kind].find(([kind]) => kind === p.kind);
      return Math.hypot(x - fx, y - (p.kind === 'frog' ? -90 + p.pose.y : fy)) < 75;
    });
    if (face) return this.town.pokedFace(this, face);
    const spots = SCENERY[this.kind].map(([name, sx, sy]) => [name, Math.hypot(x - sx, y - sy)]).sort((a, b) => a[1] - b[1]);
    return this.town.pokedScenery(this, spots[0][0], pt);
  }

  step(dt, t) {
    const { layout, beat } = this.town;
    this.sprite.set({ x: this.x(), y: layout.ground, scale: this.k * (1 + this.swell * 0.04) });
    if (this.kind === 'frog') this.bounce(beat);
    this.people.forEach(p => { if (!this.town.still || p.acting) p.step(dt, t); });
    const g = this.gift.pose;
    if (this.parcel) move(this.giftEl, g.x, g.y + (this.riding ? this.main.pose.y : 0), g.rot, g.s);
  }

  // She lands exactly on the beat, and the mat gives.
  bounce({ phase }) {
    const p = this.main.pose, up = 4 * phase * (1 - phase);
    const land = Math.max(0, 1 - Math.min(phase, 1 - phase) * 8) * this.air;
    p.y = p.y * (1 - this.air) - 160 * up * this.air;
    p.legs = land;
    p.sqx = 1 + land * 0.14;
    p.sqy = 1 - land * 0.18 + up * 0.06 * this.air;
    const dip = -30 + land * 20;
    this.mat.setAttribute('d', `M-96-33C-60-46 60-46 96-33C70 ${dip} -10 ${dip + 4}-96-33Z`);
  }

  // The parcel is theirs now.
  give(name, x, y, s = 0.62) {
    this.parcel = name;
    this.giftEl.innerHTML = parcelArt(this.kit, name);
    this.gift.set({ x, y, s, rot: 0 });
    show(this.giftEl, true);
  }

  landed() {
    if (this.riding) this.town.sounds.parcel(this.parcel, 0.3);
  }

  remove() {
    this.off();
    this.sprite.remove();
  }
}
