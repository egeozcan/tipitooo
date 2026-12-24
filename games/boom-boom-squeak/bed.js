// Hugo's room and the bed everybody ends up in. All positions are street units measured from the
// floor under the middle of the bed.
import { bedBack, drop, footboard, hugoFeet, lampBobble, lampDome, mitten, quilt, quiltPaths, room, roomFloor } from './art-room.js';
import { hugoHead, hugoSkin } from './art-hugo.js';
import { crocodileHead, giraffeHead, mouse, penguinHead, sheepHead, teddy } from './art-neighbours.js';
import { thing, TOP } from './art-things.js';
import { SLOT } from './world.js';

const BED_SLOT = 46.2;
const BED_X = SLOT * BED_SLOT;

// centre: the middle of the head in its walker's own drawing. eyes: where its lids are.
const HEADS = {
  hugo: { art: hugoHead, centre: [40, -232], eyes: [42, -238, 62, 20], at: [150, -168, 6], place: 'behind' },
  giraffe: { art: giraffeHead, centre: [28, -308], eyes: [26, -318, 40, 15], at: [80, -238, 15], place: 'behind' },
  crocodile: { art: crocodileHead, centre: [20, -180], eyes: [5, -208, 36, 15], at: [-125, -236, -15], place: 'behind' },
  sheep: { art: sheepHead, centre: [0, -160], eyes: [30, -146, 30, 13], at: [-190, -172, 172], place: 'behind' },
  penguin: { art: penguinHead, centre: [4, -146], eyes: [24, -150, 30, 13], at: [-30, -100, 78], place: 'before' },
  teddy: { art: kit => `<g transform="scale(1.15)">${teddy(kit)}</g>`, centre: [0, 0], eyes: [2, -21, 25, 10], at: [-140, -136, -12], place: 'before' },
  mouse: { art: kit => `<g transform="scale(1.1)">${mouse(kit)}</g>`, centre: [0, -20], eyes: [12, -58, 19, 9], at: [-36, -250, -4], place: 'before' },
};
export const HEAP = Object.keys(HEADS);

const hill = (x, at, wide) => Math.exp(-(((x - at) / wide) ** 2));

// What a lump under the quilt looks like while somebody dreams of a thing.
const DREAM = {
  drum: (d, k) => 34 * k * hill(d, 0, 74) - 16 * k * hill(d, 0, 24),
  duck: (d, k) => 92 * k * hill(d, 0, 22),
  mattress: (d, k) => 46 * k * (hill(d, -34, 20) + hill(d, 34, 20)),
  washtub: (d, k) => -58 * k * hill(d, 0, 40) + 20 * k * (hill(d, -58, 18) + hill(d, 58, 18)),
  cushion: (d, k) => 66 * k * Math.sqrt(Math.max(0, 1 - (d / 62) ** 2)),
};
const LUMPS = [-150, -62, 26];

export class Bed {
  constructor(g) {
    const { kit, world } = g;
    this.g = g;
    this.x = BED_X;
    const add = (markup, lane, o = {}) => kit.stage.add(markup, { parent: world.lane(lane), x: BED_X, ...o });
    this.room = add(room(kit), 'houses');
    this.floor = add(roomFloor(kit), 'floor');
    this.lamp = add(lampDome(kit), 'houses', { y: -410 });
    this.frame = add(bedBack(kit), 'floor');
    this.front = add(`<g class="behind"></g><g class="quilt">${quilt(kit)}</g><g class="before"></g>${footboard(kit)}`, 'bedFront');
    this.drip = add(drop(kit), 'floor', { x: SLOT * 44, y: -440, scale: 0 });
    this.patches = this.front.findAll('.patch');
    this.lines = Object.fromEntries(['seams', 'hem', 'gloss', 'under'].map(n => [n, this.front.find(`.${n}`)]));
    this.wrap = this.front.find('.quilt');
    this.heads = {};
    this.bobble = null;
    this.heap = 0; // 0 flat … 1 the hill
    this.billow = 0; // 0 lying … 1 a sail under the ceiling
    this.bulges = []; // { x, k } for everybody sitting in bed
    this.dents = []; // { x, at }
    this.dreams = LUMPS.map(() => ({ kind: null, at: -1e9 }));
    this.asleep = false;
    this.dark = false;
    this.drawQuilt(0);
    this.layout();
  }

  point(x, up) { return this.g.world.point(BED_SLOT + x / SLOT, up); }

  layout() {
    const { kit } = this.g;
    this.lampAt = kit.pos({ x: 290, y: -295 }, { x: -364, y: -276 });
    this.lamp.set({ x: BED_X + this.lampAt.x, y: this.lampAt.y - 115 });
    this.bobble?.set({ x: BED_X + this.lampAt.x, y: this.lampAt.y });
  }

  // --- the quilt ---

  top(x, t) {
    let y = -112 - 5 * Math.sin(x / 38);
    y -= this.heap * (128 * hill(x, -30, 105) + 22 * hill(x, -190, 50) - 4);
    for (const b of this.bulges) y -= b.k * 26 * hill(x, b.x, 60);
    for (const d of this.dents) {
      const age = t - d.at;
      if (age < 900) y += 44 * Math.exp(-age / 240) * Math.cos(age / 70) * hill(x, d.x, 80);
    }
    this.dreams.forEach((d, i) => {
      const age = t - d.at;
      if (d.kind && age < 620) y -= DREAM[d.kind](x - LUMPS[i], Math.sin(Math.PI * Math.min(1, age / 620)) * (1 + 0.15 * Math.sin(age / 40)));
    });
    if (this.asleep) y -= 5 * Math.sin(t / 520 + x / 90);
    if (this.billow > 0) y -= this.billow * (360 + 40 * Math.cos((x + 60) / 120) + 26 * Math.sin(x / 34 + t / 60));
    return y;
  }

  hem(x, t) { return -34 + 7 * Math.sin(x / 25) - this.billow * (70 + 30 * Math.sin(x / 40 + t / 70)); }

  drawQuilt(t) {
    const p = quiltPaths(x => this.top(x, t), x => this.hem(x, t));
    this.patches.forEach((el, i) => el.setAttribute('d', p.patches[i]));
    for (const n in this.lines) this.lines[n].setAttribute('d', p[n]);
    const wide = 1 + 0.62 * this.billow;
    this.wrap.setAttribute('transform', `translate(${(-60 + 40 * this.billow).toFixed(1)} 0) scale(${wide.toFixed(3)} 1) translate(60 0)`);
  }

  get moving() { return this.asleep || this.billow > 0 || this.dents.length || this.bulges.length; }

  tick(dt, t) {
    this.dents = this.dents.filter(d => t - d.at < 900);
    if (this.moving) this.drawQuilt(t);
    if (!this.dark) this.dripFrame(t);
    for (const h of Object.values(this.heads)) this.breathe(h, t);
  }

  dripFrame(t) {
    const wet = this.g.path.get(44);
    const k = (t % 1900) / 1900;
    const fall = Math.max(0, (k - 0.55) / 0.45);
    if (fall < (this.fell || 0) && this.g.world.inView(SLOT * 44) && !wet?.kind) this.g.path.ripple(44);
    this.fell = fall;
    this.drip.set({ y: -440 + 440 * fall * fall, scale: wet?.kind ? 0 : Math.min(1, k * 2.2) });
  }

  breathe(h, t) {
    if (h.settling) return;
    const b = this.dark ? 0 : Math.sin(t / 520 + h.phase);
    h.sprite.set({ y: h.y - 4 * b, rot: h.rot + 1.5 * b });
  }

  dent(x) {
    this.dents.push({ x, at: this.g.now });
    this.g.kit.sfx('thud', { pitch: 0.9, vol: 0.6 });
  }

  // --- the heap ---

  // Heads behind the quilt come down with it; whoever ends up on top of it arrives a little later.
  addHead(kind) {
    const { g } = this;
    const { kit } = g;
    const h = HEADS[kind];
    const [x, y, rot] = h.at, [cx, cy] = h.centre;
    const under = h.place === 'behind';
    const sprite = kit.stage.add(`<g transform="translate(${-cx} ${-cy})">${h.art(kit)}</g>`, { parent: this.front.find(`.${h.place}`), x, y: under ? -330 : y, rot: rot - 30, scale: under ? 1 : 0 });
    const head = { kind, under, sprite, x, y, rot, phase: x / 60, settling: true, eyes: h.eyes, centre: h.centre };
    this.heads[kind] = head;
    if (kind !== 'teddy') g.on(sprite, () => this.tapped(head), { hit: 75 });
    return head;
  }

  async settle(head) {
    const { sprite, x, y, rot, kind } = head;
    const { kit, sound } = this.g;
    if (head.under) await sprite.to({ y, rot }, 560, 'bounce');
    else if (kind === 'mouse') {
      sprite.set({ x: x + 60, y: y - 420, scale: 1, rot: rot - 200 });
      await sprite.to({ x, y, rot }, 480, 'in');
      sound.mip();
      sprite.squash();
      this.dent(x);
    } else {
      kit.sfx('pop', { vol: 0.5 });
      await sprite.to({ scale: 1, rot }, 380, 'back');
    }
    head.settling = false;
  }

  tapped(head) {
    const { sound, kit } = this.g;
    head.sprite.squash();
    sound.snore(head.kind, 1.4);
    if (head.kind === 'mouse') kit.after(120, () => sound.mip());
    const i = LUMPS.reduce((best, x, k) => (Math.abs(x - head.x) < Math.abs(LUMPS[best] - head.x) ? k : best), 0);
    this.dream(i, this.g.mine[i]);
  }

  // The catapult, held like a teddy, and the feet that never fit into this bed.
  addKeepsake(kind) {
    const { kit } = this.g;
    const skin = hugoSkin(kit);
    const art = `<g transform="translate(0 ${TOP[kind] * 0.3})"><g transform="scale(.62)">${thing(kit, kind)}</g></g><g transform="translate(26 12) scale(.8) scale(-1 1)">${mitten(skin)}</g>`;
    const add = (markup, place, at) => kit.stage.add(markup, { parent: this.front.find(`.${place}`), scale: 0, ...at });
    this.keepsake = add(art, 'before', { x: 82, y: -108, rot: -10 });
    this.feet = add(hugoFeet(skin, kit.color.sand.light), 'behind', { x: -268, y: -112 });
    this.feet.front();
    for (const s of [this.keepsake, this.feet]) s.to({ scale: 1 }, 380, 'back');
  }

  dream(i, kind) {
    this.dreams[i] = { kind, at: this.g.now };
    this.g.sound.note(kind, { type: 'marimba', vol: 0.4 });
  }

  // --- the lamp ---

  letDownCord() {
    const { g } = this;
    const { kit } = g;
    this.bobble = kit.stage.add(lampBobble(kit), { parent: g.world.lane('flying'), x: BED_X + this.lampAt.x, y: this.lampAt.y - 80, scale: 0.4 });
    this.bobble.to({ y: this.lampAt.y, scale: 1 }, 700, 'bounce');
    this.bobble.sway(5, 1900);
  }

  lightsOut() {
    this.dark = true;
    const { y } = this.lampAt;
    this.bobble.still().to({ y: y + 16 }, 90).then(() => this.bobble.to({ y }, 260, 'back'));
    this.lamp.find('.cone').setAttribute('display', 'none');
    this.asleep = false;
  }
}
