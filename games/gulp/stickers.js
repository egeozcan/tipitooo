// The stickers on the side of the glass: which layer is for whom.
import { stickerArt } from './sticker-art.js';
import { lerp } from './motion.js';

const NOTES = ['C5', 'E5', 'G5'];

export class Sticker {
  constructor(town, door, slot, from) {
    Object.assign(this, { town, door, slot, y: slot, from, k: 0, hopping: 0, glow: 0 });
    this.sprite = town.kit.stage.add(stickerArt(town.kit, door), { layer: 'front', scale: 0 });
    town.kit.tap(this.sprite, () => { town.pokedSticker(this); }, { hit: 65 });
    this.off = town.kit.frame((dt, t) => this.step(t));
  }

  spot() {
    const { layout, glass } = this.town;
    return { x: layout.glass.x + layout.glass.sticker, y: glass.middleOf(this.y).y };
  }

  step(t) {
    const a = this.from(), b = this.spot(), k = this.k;
    const pulse = this.glow * (0.5 + 0.5 * Math.sin(t / 190));
    this.sprite.set({
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * 130 - this.hopping,
      rot: (1 - k) * 300 + pulse * 4,
      scale: Math.max(0.001, lerp(0.35, 1, k) * (1 + pulse * 0.08) * (this.shown ?? 1)),
    });
  }

  async clickOn(note = this.slot) {
    const { kit } = this.town;
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.25 });
    await kit.tween(300, k => { this.k = k; }, 'inOut');
    kit.note(NOTES[note] || 'C5', { type: 'marimba', ms: 200 });
    kit.sfx('click');
    this.sprite.squash();
  }

  hop() {
    this.town.kit.tween(340, (_, k) => { this.hopping = Math.sin(Math.PI * k) * 30; }, 'linear');
  }

  slideTo(slot) {
    const from = this.y;
    this.slot = slot;
    return this.town.kit.tween(420, k => { this.y = lerp(from, slot, k); }, 'bounce');
  }

  // Done: back to the door it belongs to.
  async flyTo(place) {
    this.from = place;
    this.town.kit.sfx('whoosh', { pitch: 1.3, vol: 0.3 });
    await this.town.kit.tween(420, k => { this.k = 1 - k; this.shown = 1 - k * 0.5; }, 'inOut');
    const p = place();
    this.town.kit.sparkle(p.x, p.y, { n: 8 });
    this.remove();
  }

  remove() {
    this.off();
    this.sprite.remove();
  }
}
