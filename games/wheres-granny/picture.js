// The picture of Granny that Bramble keeps in her hat. It is the real Granny, sitting up, drawn small,
// so everything on it can be found again on the hill.
import { Giant } from './giant.js';
import { newId, path, show } from './paint.js';
import { Mover } from './mover.js';

const SITTING_UP = {
  raise: 1, moss: 0, bristle: 1, spikes: 1, ears: 1, smile: 1, blush: 0.5, specs: 1, lidL: 1.5, lidR: 1.5,
};
const FRAME = 'M-42-52.5H42Q45-52.5 45-49.5V49.5Q45 52.5 42 52.5H-42Q-45 52.5-45 49.5V-49.5Q-45-52.5-42-52.5Z';

export class Picture {
  constructor(kit, look, spot) {
    const { color: c } = kit;
    const cut = newId();
    this.sprite = kit.stage.add(`${path(FRAME, c.ink.base, 'opacity=".16" transform="translate(3 5)"')}${path(FRAME, c.cocoa.base)}
      <path d="M-40-47.500H40V47.500H-40Z" fill="${c.sand.light}"/>
      <clipPath id="${cut}"><path d="M-36-43.500H36V43.500H-36Z"/></clipPath>
      <g clip-path="url(#${cut})"><path d="M-36-43.500H36V43.500H-36Z" fill="${look.sky[1]}"/><g class="sitter" transform="translate(0 45) scale(.142)"></g></g>
      <path d="M-7-58H7V-47H-7Z" fill="${c.sun.base}" opacity=".9" transform="rotate(-4)"/>`, { ...spot(), layer: 'front' });
    const granny = new Giant(kit, { who: 'granny', look, parent: this.sprite.find('.sitter') });
    granny.at = { x: 0, y: 0, scale: 1 };
    granny.set(SITTING_UP);
    granny.phase = 0;
    granny.update(0, 0);
    this.mover = new Mover(kit, this.sprite, spot);
    this.shown = 0;
    this.hung = false; // up in the sky for everybody to see; then it's no longer Bramble's to put away
    this.kit = kit;
  }

  async show(on, ms = 220) {
    const id = (this.turn = {});
    const from = this.shown;
    await this.kit.tween(ms, k => { if (this.turn === id) this.shown = from + ((on ? 1 : 0) - from) * k; }, on ? 'back' : 'in');
  }

  update(dt) {
    this.mover.update(dt);
    const { sprite, mover, shown } = this;
    show(sprite.el, shown > 0.02);
    sprite.set({ scale: mover.pos.scale * Math.max(0.001, shown) });
  }
}
