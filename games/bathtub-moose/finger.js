// One finger for everything. It answers whatever it lands on at once, and then pulls.
// Hands that hold the screen must not take that finger away, so quiet strips lie along the edges.
import { clamp } from './rig.js';

export class Finger {
  constructor(g) {
    this.g = g;
    this.on = false;
    this.at = { x: 0, y: 0 };
    this.mode = null; // { grab(pt), drag(pt, d), release(pt, moved) }
    g.kit.pointer({ down: p => this.down(p), move: p => this.move(p), up: p => this.up(p) });
    this.strips = this.makeStrips();
  }
  use(mode) {
    if (this.on) this.mode?.release?.(this.at, this.moved);
    this.mode = mode;
    if (this.on) this.takeHold();
  }
  takeHold() {
    this.g.help.mark();
    this.mode?.grab?.(this.at);
  }
  down(p) {
    Object.assign(this, { on: true, at: p, start: p, moved: 0, hit: this.g.touch(p) });
    this.takeHold();
  }
  move(p) {
    if (this.stale) { // the screen has turned under the finger: take hold again where it is now
      this.stale = false;
      this.at = p;
      this.takeHold();
      return;
    }
    const d = { x: p.x - this.at.x, y: p.y - this.at.y };
    this.moved = Math.max(this.moved, Math.hypot(p.x - this.start.x, p.y - this.start.y));
    this.at = p;
    this.mode?.drag?.(p, d);
  }
  up(p) {
    this.on = false;
    this.stale = false;
    this.mode?.release?.(p, this.moved);
    this.g.onLift(this.moved);
  }
  turned() { this.stale = this.on; }

  // --- strips ---
  makeStrips() {
    const strip = () => {
      const sprite = this.g.stage.add('<rect fill="transparent"/>', { layer: 'front' });
      const tap = this.g.kit.tap(sprite, p => { this.g.touch(p, { resting: true }); });
      return { sprite, tap, rect: sprite.find('rect') };
    };
    return { left: strip(), above: strip(), below: strip(), outer: strip(), bottom: strip(), bottomMid: strip(), bottomEnd: strip() };
  }
  size({ rect, sprite }, x, y, w, h, at = { x: 0, y: 0 }) {
    for (const [k, v] of Object.entries({ x, y, width: Math.max(0, w), height: Math.max(0, h) })) rect.setAttribute(k, v);
    sprite.set(at);
  }
  setLayout(L) {
    const { strips: s } = this, v = this.g.stage.view, far = 3000, top = v.y - 50, low = v.y + v.h + 50;
    const bottom = Math.max(L.strips.bottom, v.y + v.h - 110);
    const [plugA, plugB] = L.strips.plug;
    this.size(s.left, -far, top, far + L.strips.left, low - top);
    this.size(s.above, L.strips.right, -far, L.strips.outer - L.strips.right, far);
    this.size(s.below, L.strips.right, 0, L.strips.outer - L.strips.right, far);
    this.size(s.outer, L.strips.outer, top, far, low - top);
    this.size(s.bottom, -far, bottom, far + plugA, 400);
    this.size(s.bottomMid, plugA, bottom, plugB - plugA, 400);
    this.size(s.bottomEnd, plugB, bottom, far, 400);
  }
  // What the child must pull is never behind a strip: a gap follows the Moon, and the plug lies free.
  tick(moonY, plugFree, hasGap) {
    const { above, below, bottomMid } = this.strips, y = clamp(moonY, -2000, 3000);
    above.sprite.set({ y: hasGap ? y - 130 : 3000 });
    below.sprite.set({ y: hasGap ? y + 130 : 3000 });
    below.tap.enabled = !plugFree;
    bottomMid.tap.enabled = !plugFree;
  }
}
