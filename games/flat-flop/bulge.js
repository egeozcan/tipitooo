// A covered guest who can't stop giggling: his piece of the painting swells and wobbles under the finger.
import { Spring } from './rigs.js';

const LINGER = 260;

export class Bulge {
  constructor(guest, strength = 1) {
    this.guest = guest;
    this.strength = strength;
    this.size = new Spring(0, 4.6, 0.16);
    this.most = 0;
    this.swollen = 0; // set by a scene, for somebody who is about to burst
    this.time = 0;
    this.centre = { x: guest.at.x, y: guest.at.y };
  }

  // Each giggle is bigger than the last.
  grow(step) {
    this.most = Math.min(0.1, 0.04 + (step - 1) * 0.016) * this.strength;
    this.size.kick(this.most * 22);
  }

  nudge(power = 1) { this.size.kick(1.1 * power * this.strength); }

  step(dt) {
    const { guest } = this, { finger } = guest.game;
    this.time += dt;
    if (!guest.giggling) {
      this.size.target = this.swollen;
      this.size.step(dt);
      return;
    }
    const tickled = finger.down && finger.at && guest.isClose(finger.at);
    if (tickled) {
      this.lastTickle = this.time;
      this.centre.x += (finger.at.x - this.centre.x) * 0.25;
      this.centre.y += (finger.at.y - this.centre.y) * 0.25;
    } else {
      // Nobody tickles him: he wriggles by himself, asking for more.
      this.centre.x += (guest.at.x + Math.cos(this.time / 420) * 110 - this.centre.x) * 0.06;
      this.centre.y += (guest.at.y + Math.sin(this.time / 310) * 40 - this.centre.y) * 0.06;
    }
    const lively = this.time - (this.lastTickle ?? -1e6) < LINGER;
    this.size.target = this.most * (lively ? 1 : 0.45) * (0.72 + 0.28 * Math.sin(this.time / (lively ? 38 : 75)));
    this.size.step(dt);
  }

  draw(ctx) {
    const k = this.size.value;
    const { guest, centre } = this;
    if (k < 0.004 || !guest.inPicture) return;
    const { sheet } = guest.game, { frame } = guest, { painting, shade, wet } = sheet.papers;
    const wobble = Math.sin(this.time / 47) * k * 0.3;
    const sx = 1 + k + wobble, sy = 1 + k - wobble;
    ctx.save();
    ctx.translate(centre.x + 6, centre.y + 40 * k * 3);
    ctx.scale(sx, sy);
    ctx.translate(-centre.x, -centre.y);
    ctx.fillStyle = `rgba(43,35,80,${Math.min(0.16, k * 2.4)})`;
    ctx.fill(guest.outline);
    ctx.restore();
    ctx.save();
    ctx.translate(centre.x, centre.y);
    ctx.scale(sx, sy);
    ctx.translate(-centre.x, -centre.y);
    ctx.clip(guest.outline);
    sheet.copyPaper(ctx, painting, frame);
    ctx.globalAlpha = 0.14;
    sheet.copyPaper(ctx, shade, frame);
    ctx.globalAlpha = 1;
    sheet.copyPaper(ctx, wet, frame);
    ctx.restore();
    sheet.touched(frame.x + frame.w / 2, frame.y + frame.h / 2, frame.w * 0.64);
  }
}
