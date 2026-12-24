// Poff: eager, hopeful, very easily delighted. This is his body and his manners; what fills him is in drinking.js.
import { bodyOf, seatAt } from './layout.js';
import { SOUVENIRS } from './poff-art.js';
import { poffRig } from './poff-rig.js';
import { Rider } from './rider.js';
import { clamp, spring } from './spring.js';

export const TINY = 44;
const SIT_DEPTH = 5;
const GULP_MS = 300;

export class Poff extends Rider {
  constructor(game, layer) {
    super(TINY);
    this.game = game;
    this.rig = poffRig(game.kit, layer);
    this.rig.onSpike = () => game.kit.sfx('click', { pitch: 2, vol: 0.5 });
    this.sprite = this.rig.sprite;
    this.extra = spring({ stiffness: 320, damping: 17 }); // a passing swell that doesn't count
    this.puff = spring({ stiffness: 260, damping: 16 });
    this.capRot = spring({ stiffness: 140, damping: 7 });
    this.capLift = spring({ stiffness: 260, damping: 12 });
    this.gulpAge = GULP_MS;
    this.base = { mouth: 'smile', eyes: 'open' };
    this.face = null;
    this.attention = null;
    this.longing = false; // small, up in the air, and wishing
    this.longFor = 0;
    this.hups = 0;
    this.ribbon = 1;
  }

  // His seat on the log. A big Poff never crosses the middle.
  takeSeat() {
    this.sit(() => {
      const { L, log } = this.game;
      const seat = seatAt(L, -1, log.tilt);
      return { x: Math.min(seat.x, L.pivot.x - this.shape.rx), y: seat.y + SIT_DEPTH };
    });
  }

  get shape() { return bodyOf(this.S * (1 + this.extra.value), this.game.room, this.game.head); }
  get height() { return this.shape.ry * 2; }
  get top() { return this.y - this.height * this.stretch; }
  get eyePoint() { return { x: this.x, y: this.y - this.height * 0.64 }; }
  get middle() { return { x: this.x, y: this.y - this.height / 2 }; }
  get lips() {
    const { rx, ry } = this.shape;
    return { x: this.x + 0.05 * rx, y: this.y - 0.84 * ry };
  }

  setFace(mouth, eyes = 'open') { this.base = { mouth, eyes }; }
  react(face, ms = 600) {
    this.face = { ...this.base, ...face };
    this.faceFor = ms;
  }

  // Looks from one thing to the next. null is the child.
  async glance(...points) {
    const mine = (this.glancing = {});
    for (const point of points) {
      if (this.glancing !== mine) return;
      this.attention = point;
      await this.game.kit.wait(420);
    }
  }
  lookAt(point) {
    this.glancing = null;
    this.attention = point;
  }

  gulp() {
    this.gulpAge = 0;
    this.puff.push(9);
    this.squash.push(-1.5);
    if (this.S > 90 && this.S < 150) this.capRot.push(this.game.kit.rand(-1, 1) * 160);
  }

  // Like jelly: small Poff trembles fast and briefly, big Poff slowly and long.
  wobble(force = 1) {
    this.squash.push(-3.4 * force);
    this.extra.push(-0.5 * force);
  }

  // When there is nothing to fill, a touch still makes him swell a little and shrink back.
  playSwell(amount = 0.1) {
    this.extra.goal = amount;
    this.react({ mouth: 'O', eyes: 'wide' }, 260);
    this.puff.push(6);
    const mine = (this.swelling = {});
    this.game.kit.after(230, () => { if (this.swelling === mine) this.letGo(); });
  }
  letGo() {
    this.swelling = null;
    this.extra.goal = 0;
    this.squash.push(2);
  }

  // Hup, hup: he pushes, and the log doesn't care. Every second time he tries to be bigger, all by himself.
  hup() {
    const { kit, sounds } = this.game;
    if (this.hups++ % 2 && this.S < 60) {
      this.extra.goal = 0.23;
      this.react({ mouth: 'shut', eyes: 'wide' }, 820);
      this.puff.push(12);
      sounds.glug(TINY);
      this.lookAt(null);
      const mine = (this.swelling = {});
      kit.after(820, () => {
        if (this.swelling !== mine) return;
        this.letGo();
        sounds.pff();
        this.react({ mouth: 'blow', eyes: 'squeeze' }, 260);
        kit.after(500, () => this.lookAt(this.game.rivalEyes));
      });
      return;
    }
    [0, 330].forEach((ms, i) => kit.after(ms, () => {
      if (!this.longing) return;
      this.hop(26);
      kit.sfx('squeak', { pitch: 1.5 + i * 0.2, vol: 0.6 });
    }));
    this.react({ mouth: 'O' }, 640);
  }

  step(ms) {
    const small = 44 / this.S;
    this.squash.stiffness = 1200 * small ** 0.95;
    this.squash.damping = 15 * small ** 0.75;
    super.step(ms);
    for (const s of [this.extra, this.puff, this.capRot]) s.step(ms);
    this.capLift.goal = this.flight || !this.grounded ? clamp(this.speed / 55, 0, 26) : 0;
    this.capLift.step(ms);
  }

  draw(dt) {
    if (this.longing && (this.longFor += dt) > 3000) {
      this.longFor = 0;
      this.hup();
    }
    this.gulpAge = Math.min(GULP_MS, this.gulpAge + dt);
    if (this.face && (this.faceFor -= dt) <= 0) this.face = null;
    const { mouth, eyes } = this.face || this.base;
    this.rig.mouth = mouth;
    this.rig.eyes.mode = eyes;
    const seen = this.attention?.();
    const from = this.eyePoint;
    const reach = 60 + this.S * 0.4;
    this.rig.eyes.look = seen ? { x: (seen.x - from.x) / reach, y: (seen.y - from.y) / reach } : { x: 0, y: 0.12 };

    const { rx, ry } = this.shape;
    const breath = 1 + Math.sin(this.game.time / 430) * 0.012;
    const tall = ry * this.stretch * breath;
    const wide = rx * (1 - this.squash.value * 0.85) / breath;
    this.sprite.set({ x: this.x, y: this.y - tall, rot: this.lean.value });
    this.rig.draw(dt, {
      S: this.S * (1 + this.extra.value), rx: wide, ry: tall,
      gulp: this.gulpAge / GULP_MS, puff: clamp(this.puff.value * 1.6, 0, 1.2),
      buzz: this.S > 140, capRot: this.capRot.value, capLift: Math.max(0, this.capLift.value),
      drag: clamp(this.speed / 1400, -1, 1), ribbon: this.ribbon,
    });
  }

  moveTo(layer) { layer.artEl.append(this.sprite.el); }
  wear(souvenir) {
    this.souvenir = souvenir;
    this.sprite.find('.souvenir').innerHTML = SOUVENIRS[souvenir](this.game.kit.color);
  }
}
