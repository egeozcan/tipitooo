// A piece of Bubble: it pops out of him, flips over, hangs on one of Pim's hooks,
// and flaps in the draught when it is held near a hole.
import { cloth, hookTip, SHAPES } from './art-shapes.js';
import { clamp, lerp, mixPoints } from './tools.js';
import { GLIDE_MS, Rider } from './rider.js';

export class Piece extends Rider {
  constructor(game, slot, hook) {
    const { kit, pim, bubble } = game;
    const start = slot.hole.point(slot);
    super(kit, kit.stage.add(`
      <g class="shade" opacity="0"><path d="${SHAPES[slot.shape].d}" fill="${kit.color.ink.base}" opacity=".2" transform="translate(14 24)"/></g>
      <g class="flap"><g class="front">${cloth(kit, slot.shape, null)}</g><g class="tip-host"></g></g>`, start), () => {
      const seat = pim.hook(hook);
      return { ...seat, scale: seat.scale * bubble.size };
    });
    Object.assign(this, { game, slot, hookIndex: hook, loose: 0, flutter: 0, tilt: 0, spin: 0 });
    this.flap = this.sprite.find('.flap');
    this.shade = this.sprite.find('.shade');
    this.lastX = this.sprite.x;
  }

  get shape() { return this.slot.shape; }

  // Out of the hole, over, and onto the hook.
  async leap() {
    const { kit, slot, sprite } = this;
    const from = { x: sprite.x, y: sprite.y };
    let turned = false;
    kit.sfx('pop', { pitch: 1.1 + this.hookIndex * 0.12 });
    kit.puff(from.x, from.y, { n: 5 });
    await kit.tween(430, (k, raw) => {
      const seat = this.seat();
      const p = mixPoints(from, seat, k);
      sprite.set({ x: p.x, y: p.y - Math.sin(Math.PI * raw) * 90, scale: seat.scale, rot: seat.rot });
      this.turn = Math.cos(raw * Math.PI);
      if (!turned && raw > 0.5) {
        turned = true;
        this.sprite.find('.front').innerHTML = cloth(kit, slot.shape, slot.fabric);
      }
    }, 'inOut');
    this.turn = 1;
    this.skewer(true);
    this.sit();
    this.game.pim.quiver(this.hookIndex);
  }

  skewer(on) {
    this.sprite.find('.tip-host').innerHTML = on ? hookTip(this.kit) : '';
  }

  // Blown off the wrong hole: it tumbles all the way back.
  tumble() {
    this.kit.tween(GLIDE_MS, k => { this.spin = 360 * k; }, 'out').then(() => { this.spin = 0; });
    this.glideHome();
  }

  onTick(dt, t) {
    const held = this.sprite.dragging;
    const pull = dt ? (this.sprite.x - this.lastX) / dt : 0;
    this.lastX = this.sprite.x;
    this.tilt = lerp(this.tilt, held ? clamp(pull * 12, -16, 16) : 0, 1 - Math.exp(-dt / 70));
    this.flutter = lerp(this.flutter, this.loose, 1 - Math.exp(-dt / 60));
    this.shade.setAttribute('opacity', held ? 1 : 0);
    const beat = Math.sin(t * 0.113) * this.flutter;
    const beat2 = Math.sin(t * 0.113 + 1.3) * this.flutter;
    const turn = Math.abs(this.turn ?? 1) < 0.04 ? 0.04 : Math.abs(this.turn ?? 1);
    this.flap.setAttribute('transform', `rotate(${(beat * 7 + this.tilt + this.spin).toFixed(2)}) skewX(${(beat2 * 5).toFixed(2)}) scale(${(turn * (1 + beat2 * 0.08)).toFixed(3)} ${(1 - beat * 0.08).toFixed(3)})`);
  }
}
