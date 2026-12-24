// Leaves, berries and ladybirds that fly, fall, bounce and vanish.
import { leaf } from './scenery.js';

const LIMIT = 46;

export class Debris {
  constructor(kit, look) {
    this.kit = kit;
    this.look = look;
    this.bits = [];
  }

  // floor: where it comes to rest. flutter: falls like a leaf instead of a stone.
  throw(markup, { x, y, vx = 0, vy = 0, floor = Infinity, scale = 1, spin = 0, life = 1600, bounce = 0.45, flutter = 0, layer = 'main' }) {
    if (this.bits.length >= LIMIT) this.drop(this.bits[0]);
    const sprite = this.kit.stage.add(markup, { x, y, scale, layer });
    this.bits.push({ sprite, x, y, vx, vy, floor, scale, spin, rot: this.kit.rand(0, 360), age: 0, life, bounce, flutter });
  }
  drop(bit) {
    bit.sprite.remove();
    this.bits = this.bits.filter(b => b !== bit);
  }

  leaves(x, y, n, { power = 1, floor = Infinity, scale = 0.62 } = {}) {
    const { kit, look } = this;
    for (let i = 0; i < n; i++) {
      const a = kit.rand(-Math.PI * 0.95, -Math.PI * 0.05);
      const v = kit.rand(260, 620) * power;
      const base = kit.pick(look.leaves);
      const tone = { base, shade: kit.mix(base, kit.color.ink.base, 0.18), light: kit.mix(base, '#ffffff', 0.4) };
      this.throw(leaf(tone), { x: x + kit.rand(-40, 40), y: y + kit.rand(-30, 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: kit.rand(-420, 420), scale: scale * kit.rand(0.7, 1.15), floor, flutter: 1, life: kit.rand(1100, 1900), bounce: 0 });
    }
  }

  update(dt) {
    const s = dt / 1000;
    for (const b of [...this.bits]) {
      b.age += dt;
      if (b.age > b.life) {
        this.drop(b);
        continue;
      }
      b.vy += (b.flutter ? 640 : 1500) * s;
      if (b.flutter) {
        b.vx *= 1 - 1.6 * s;
        b.vy = Math.min(b.vy, 170);
      }
      b.x += (b.vx + (b.flutter ? Math.sin(b.age / 160) * 60 : 0)) * s;
      b.y += b.vy * s;
      b.rot += b.spin * s;
      if (b.y > b.floor) {
        b.y = b.floor;
        b.vy *= -b.bounce;
        b.vx *= 0.75;
        b.spin = b.flutter ? 0 : b.vx * 1.5;
      }
      b.sprite.set({ x: b.x, y: b.y, rot: b.rot, opacity: Math.min(1, (b.life - b.age) / 250) });
    }
  }
}
