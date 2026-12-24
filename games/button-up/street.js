// The live street: the sky getting lighter, and one shopkeeper's house after the other sliding past.
import { color, at } from './art-base.js';
import {
  skyDefs, skyColor, backdrop, pavement, STREET_PERIOD, house, terrace, lantern, windowFrame, windowCurtains, windowSill, sleeper, bubble,
  awning, sign, shutter, interior, pigBun, ticket, bunch,
} from './art-street.js';
import { HOOK } from './wardrobe.js';

const NEXT_HOUSE = 2100;
const WARES = { baker: pigBun, driver: ticket, florist: bunch };
export const KEEPER = { baker: 'bear', driver: 'badger', florist: 'giraffe', band: 'rooster' };

// One house: window with a sleeper, lantern, shop with a shutter.
class House {
  constructor(kit, place, kind, state = {}) {
    Object.assign(this, { kit, place, kind, open: 0, lit: true, taken: 0, ...state });
    this.root = kit.stage.add('', { layer: 'back' }).back();
    this.build();
  }

  build() {
    const { kit, place, kind, root } = this;
    const { stage } = kit;
    const wall = place('house'), shop = this.shopSpot(), win = place('window'), lamp = place('lantern');
    [this.shop, this.pane, this.lamp, this.shutter].forEach(s => s?.remove());
    root.art(at(wall.x, 0, house({ kind, ground: wall.ground })) + (stage.portrait ? at(0, place('pavement').y + place('pavement').depth + 18, terrace({ kind })) : ''));

    this.shop = stage.add(`<g>${interior({ ...shop, kind })}${this.waresArt(shop)}</g>
      <clipPath id="button-up-shop-${kind}"><rect x="${-shop.w / 2 - 4}" y="${shop.awning}" width="${shop.w + 8}" height="${shop.floor - shop.awning}"/></clipPath><g class="opening" clip-path="url(#button-up-shop-${kind})"></g>
      ${awning({ w: shop.w + 34, h: shop.awning, kind })}${at(0, stage.portrait ? 6 : 34, sign(kind))}`, { x: shop.x, y: shop.y, parent: root });
    this.shutter = stage.add(shutter({ w: shop.w, h: shop.floor - shop.awning, pegs: this.pegSpots(shop) }), { parent: this.shop.find('.opening') });
    this.setOpen(this.open);
    this.showWares();

    this.lamp = stage.add(lantern(this.lit), { ...lamp, parent: root }).sway(1.5, 3400);
    this.pane = stage.add('', { ...win, parent: root });
    this.drawWindow();
    kit.tap(this.shutter, () => { this.onRattle?.(); });
    kit.tap(this.lamp, () => { this.switchLamp(); }, { hit: 70 });
    kit.tap(this.pane, () => { this.onSleeper?.(); });
  }

  // Behind the flower seller's awning there must be room for whole plants.
  shopSpot() { return { ...this.place('shop'), ...(this.kind === 'florist' && this.place('flowerShop')) }; }

  // Three pegs in the first round, six later; the hooks show where the pieces hang.
  pegSpots(shop) {
    const spots = this.sixPegs ? this.place('pegs6') : this.place('pegs3');
    return spots.map(p => ({ x: p.x - shop.x, y: p.y - shop.y - shop.awning - HOOK }));
  }

  waresArt(shop) {
    const ware = WARES[this.kind];
    if (!ware || this.kind === 'florist') return '';
    const wide = shop.w > 500, from = wide ? shop.w * 0.19 : -118, step = wide ? 62 : 47;
    return `<g class="wares">${Array.from({ length: 6 }, (_, i) => at(from + (i % 3) * step * (wide ? 1 : 1.9), shop.counter - 32 - Math.floor(i / 3) * 40, `<g class="ware">${ware()}</g>`, 'scale(.8)')).reverse().join('')}</g>`;
  }

  // One thing less on the counter, or in every bucket.
  takeWare() {
    this.taken++;
    this.showWares();
  }
  showWares() {
    this.shop.findAll('.wares').forEach(all => all.querySelectorAll('.ware').forEach((el, i) => el.setAttribute('visibility', i < this.taken ? 'hidden' : 'visible')));
  }

  drawWindow() {
    const keeper = KEEPER[this.kind], hangs = keeper === 'giraffe';
    const who = `<g class="sleeper">${sleeper(keeper)}</g>`;
    this.pane.art(windowFrame() + windowCurtains() + (hangs ? windowSill() + who : who + windowSill()) + `<g class="snot" transform="translate(${hangs ? '20 62' : '14 22'})"><g class="puffed">${bubble(17)}</g></g>`);
  }

  // Breathing, and a small bubble at the nose that grows with every snore.
  snore(t) {
    const el = this.pane.find('.sleeper');
    if (!el) return;
    const k = Math.sin(t / 700);
    el.setAttribute('transform', `translate(0 ${(-2 - k * 2).toFixed(2)}) scale(1 ${(1 + k * 0.022).toFixed(4)})`);
    const puffed = this.pane.find('.puffed');
    puffed?.setAttribute('transform', `scale(${Math.max(0.01, 0.55 + k * 0.6).toFixed(3)})`);
  }

  setOpen(k) {
    const { floor, awning: top } = this.place('shop');
    this.open = k;
    this.shutter.set({ y: top - k * (floor - top - 6) });
  }

  switchLamp(lit = !this.lit) {
    if (lit === this.lit) return;
    this.lit = lit;
    this.lamp.art(lantern(lit));
    this.lamp.wiggle();
    this.kit.sfx('click', { pitch: lit ? 1.2 : 0.9 });
  }

  ring() { this.lamp.wiggle(); this.lamp.pop(); }
  remove() { this.root.remove(); }
}

export class Street {
  constructor(kit, place) {
    Object.assign(this, { kit, place, sky: 0, moved: 0, kind: null });
    kit.stage.defs(skyDefs());
    kit.frame((dt, t) => this.house?.snore(t));
  }

  show(kind) {
    this.kind = kind;
    this.house = new House(this.kit, this.place, kind);
    this.hook(this.house);
  }

  hook(h) {
    h.onSleeper = () => this.onSleeper?.();
    h.onRattle = () => this.onRattle?.();
  }

  layout() {
    const { kit, place } = this;
    const { y, depth } = place('pavement');
    this.bg = kit.stage.background(`${backdrop()}<g class="ground" transform="translate(0 ${y})">${pavement({ depth })}</g>`);
    this.paint();
    this.house?.build();
  }

  // Sky colour, sun and roofs, read from the state.
  paint(k = this.sky) {
    const { stage } = this.kit;
    const ground = this.place('pavement').y;
    this.bg.querySelectorAll('.sky').forEach((el, i) => el.setAttribute('opacity', i ? Math.max(0, Math.min(1, k - i + 1)).toFixed(3) : 1));
    const up = Math.max(0, k - 2) * 60 + Math.max(0, k - 3) * 170;
    this.bg.querySelector('.sun').setAttribute('transform', `translate(${stage.portrait ? 520 : 560} ${ground - 190 - up})`);
    const slide = (sel, by, y) => this.bg.querySelector(sel).setAttribute('transform', `translate(${(-this.moved * by).toFixed(1)} ${y})`);
    slide('.far', 0.05, ground - 60);
    slide('.near', 0.11, ground);
    this.bg.querySelector('.cobbles').setAttribute('transform', `translate(${(-(this.moved % STREET_PERIOD)).toFixed(1)} 0)`);
  }

  dawn(step, ms = 1200) {
    const from = this.sky;
    return this.kit.tween(ms, k => { this.sky = from + (step - from) * k; this.paint(); }, 'inOut');
  }

  get veilColor() { return skyColor(Math.round(this.sky)); }

  // The street moves on to the next shop.
  async scrollTo(kind, ms = 900) {
    const { kit, house: old, moved } = this;
    const next = new House(kit, this.place, kind, { lit: this.sky < 1.6 });
    next.sixPegs = true;
    next.build();
    next.root.set({ x: NEXT_HOUSE });
    this.hook(next);
    this.house = next;
    this.kind = kind;
    await kit.tween(ms, k => {
      this.moved = moved + NEXT_HOUSE * k;
      old.root.set({ x: -NEXT_HOUSE * k });
      next.root.set({ x: NEXT_HOUSE * (1 - k) });
      this.paint();
    }, 'inOut');
    old.remove();
  }

  // Seen from further away there is no shop any more.
  async shrinkAway(ms = 800) {
    await this.house.root.to({ opacity: 0, scale: 0.75, x: 150, y: 190 }, ms, 'inOut');
    this.house.remove();
    this.house = null;
  }

  // The shutter rolls up, slat after slat.
  async openShop(ms = 750) {
    const { kit, house: h } = this;
    for (let i = 0; i < 9; i++) kit.after(i * 40, () => kit.sfx('click', { pitch: 0.8 + i * 0.08, vol: 0.8 }));
    await kit.tween(ms, k => h.setOpen(k), 'inOut');
  }

  rattle() {
    this.house.shutter.shake();
    this.kit.sfx('shaker', { pitch: 0.7 });
    this.kit.sfx('thud', { pitch: 1.6, vol: 0.4 });
  }

  snort() {
    this.house.pane.wiggle();
    this.kit.sfx('snore', { pitch: 1.2 });
  }

  shake(where) { where === 'lantern' ? this.house.ring() : where === 'window' ? this.house.pane.wiggle() : this.house.shop.squash(); }
}

export const veilArt = fill => `<rect x="-1500" y="-1500" width="4200" height="4200" fill="${fill || color.grape.light}"/>`;
