// One party thing on its travels: table, air, cheek, tortoise, and sometimes somebody's head.
import { thingArt } from './art-things.js';
import { tableSpot } from './layout.js';
import { bounce, carry, flight, planted, release } from './motion.js';

export const GROUPS = {
  cup: 'mouth', trumpet: 'mouth', cake: 'mouth', hat: 'crown', umbrella: 'crown', pillow: 'nap', phone: 'ear', boot: 'foot',
};
export const THING_IDS = Object.keys(GROUPS);

export class Thing {
  constructor(kit, sounds, id) {
    this.kit = kit;
    this.sounds = sounds;
    this.id = id;
    this.group = GROUPS[id];
    this.at = 'away'; // away | table | air | cheek | crumpet | hat
    this.slot = 0;
    this.of = 2;
    this.claimed = false; // poked in the rain and waiting for a cheek
    this.sprite = kit.stage.add(thingArt(kit, id), { y: -900 });
    this.show(false);
  }

  get spot() { return tableSpot(this.kit, this.slot, this.of); }

  show(on) { this.sprite.el.style.display = on ? '' : 'none'; }

  place() {
    if (this.at === 'table' && !this.flying) this.sprite.set(this.spot);
  }

  noise(opts) { this.sounds.thing(this.id, opts); }

  hop(height = 26) { return bounce(this.sprite, height); }

  // A raindrop hits it.
  plink() {
    this.sprite.react(260, k => planted(62, { sy: 1 - Math.sin(k * Math.PI * 3) * 0.05 * (1 - k), rot: Math.sin(k * Math.PI * 4) * 2 * (1 - k) }), 'settle');
  }

  // Wet things hang their heads a little.
  droop(on) {
    this.sprite.idle = on ? { y: 2.5, rot: 0, sx: 1.02, sy: 0.96 } : { y: 0, rot: 0, sx: 1, sy: 1 };
    this.sprite.render();
  }

  // `landed` runs only if no other flight took over on the way, and in the same instant,
  // so nothing can start in between (on a slow tablet two flights may end in one frame).
  async fly(goal, { landed, ...opts } = {}) {
    const mine = (this.flying = {});
    await flight(this.kit, this.sprite, goal, { ...opts, alive: () => this.flying === mine });
    if (this.flying !== mine) return;
    this.flying = null;
    landed?.();
  }

  // Leaves whatever holds it, without a jump on screen.
  lift() {
    this.at = 'air';
    this.show(true);
    this.sprite.el.setAttribute('pointer-events', 'none');
    release(this.kit.stage, this.sprite, 'front');
  }

  appear(pose) {
    this.lift();
    this.sprite.set(pose);
  }

  goInside() {
    this.at = 'cheek';
    this.show(false);
  }

  ride(host, at, where) {
    this.at = where;
    this.sprite.el.setAttribute('pointer-events', 'none');
    carry(this.sprite, host, at);
  }

  toTable({ ms = 460, height = 90, spin = 0 } = {}) {
    this.lift();
    return this.fly(() => this.spot, { ms, height, spin, landed: () => this.settle() });
  }

  leave(goal, opts) {
    this.lift();
    return this.fly(goal, { ...opts, landed: () => { this.at = 'away'; this.show(false); } });
  }

  settle() {
    this.at = 'table';
    this.claimed = false;
    this.sprite.el.removeAttribute('pointer-events');
    this.kit.stage.layers.main.prepend(this.sprite.el);
    this.place();
    this.sprite.squash();
    this.kit.sfx('drop', { vol: 0.5 });
  }

  // Falls out of the sky onto the table and bounces.
  async drop(delay = 0) {
    const mine = (this.flying = {});
    this.lift();
    const fall = k => this.sprite.set({ ...this.spot, y: this.spot.y - 620 * (1 - k), rot: (1 - k) * 30 * (this.slot % 2 ? 1 : -1) });
    fall(0);
    await this.kit.wait(delay);
    await this.kit.tween(560, k => { if (this.flying === mine) fall(k); }, 'bounce');
    if (this.flying !== mine) return;
    this.flying = null;
    this.settle();
  }

  bite() { this.sprite.find('.cake')?.setAttribute('clip-path', 'url(#cheeky-chipmunks-bite)'); }
}

export const thingDefs = () => `<clipPath id="cheeky-chipmunks-bite"><path clip-rule="evenodd" d="M-90-90H90V90H-90ZM70-14A22 22 0 0 0 36-10A17 17 0 0 0 30 16A18 18 0 0 0 44 38A24 24 0 0 0 74 34Z"/></clipPath>`;
