// A guest's face: eyes that look, squeeze shut and peek, and a mouth.
import { eyesOf, setMouth, show } from './rigs.js';

export class Face {
  constructor(el) {
    this.el = el;
    this.eyes = eyesOf(el);
    this.mood = 'open';
    this.squeezed = 0;
    this.peek = 0; // how much longer the one eye stays open
    this.mouth('smile');
  }

  mouth(name) {
    if (name === this.mouthName) return;
    this.mouthName = name;
    if (this.el.querySelector('.mouths')) setMouth(this.el, name);
  }

  // open | shut | wide
  set(mood) {
    this.mood = mood;
    this.refresh();
  }

  squeeze(ms = 500) {
    const fresh = this.squeezed <= 0;
    this.squeezed = ms;
    this.refresh();
    return fresh;
  }

  get isShut() { return this.squeezed > 0 || this.mood === 'shut'; }

  // One eye opens for a moment while the other stays shut. peeker is the index of the curious one.
  peekFor(ms, peeker) {
    this.peek = ms;
    this.peeker = peeker;
    this.refresh();
  }

  refresh() {
    const curious = i => this.peek > 0 && i === this.peeker;
    this.eyes.forEach((e, i) => e.set(!this.isShut ? this.mood : curious(i) ? 'wide' : 'shut'));
  }

  // Shows only one eye and nothing else, or everything again.
  only(index) {
    for (const part of this.el.querySelectorAll('.eye, .mouths, .cheek, .fin, .lashes, .brows, .mound')) show(part, index === null);
    if (index !== null) show(this.eyes[index].el, true);
  }

  look(dx, dy) { for (const e of this.eyes) e.look(dx, dy); }

  step(dt) {
    if (this.squeezed > 0 && (this.squeezed -= dt) <= 0) this.refresh();
    if (this.peek > 0 && (this.peek -= dt) <= 0) this.refresh();
  }
}
