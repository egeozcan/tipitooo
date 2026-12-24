// The Moon: round, sleepy, ticklish, and hoping nobody asks about the plug.
import { MOON_R, moon } from './art-moon.js';
import { Faces, Spring, clamp, fade, place, visible } from './rig.js';

export class Moon {
  constructor(g, el, halo) {
    Object.assign(this, { g, kit: g.kit, el, halo, x: 0, y: 0, r: 80, touched: false, free: false, blushUntil: 0, strainUntil: 0, lasting: null });
    el.innerHTML = `<g class="moon">${moon()}</g>`;
    this.root = el.firstChild;
    const q = s => el.querySelector(s);
    this.parts = { body: q('.body'), face: q('.face'), puff: q('.puff'), brows: q('.brows'), cheeks: q('.cheeks'), hush: q('.hush'), tear: q('.tear') };
    this.eyes = new Faces(el, 'eyes');
    this.mouth = new Faces(el, 'mouth');
    this.springs = { squash: new Spring(1, 230, 10), give: new Spring(0, 320, 18), bob: new Spring(0, 120, 7), tilt: new Spring(0, 90, 6), puff: new Spring(0, 200, 14), lookX: new Spring(0, 140, 16), lookY: new Spring(0, 140, 16) };
    fade(this.parts.hush, 0);
    visible(this.parts.tear, false);
    this.default();
  }
  setLayout(L) { this.L = L; if (!this.free) this.r = L.moon.r; }
  center() { return { x: this.x, y: this.y }; }

  default() {
    const [eyes, mouth] = this.lasting || ['sleepy', 'smile'];
    this.eyes.show(eyes);
    this.mouth.show(mouth);
    this.mooded = !!this.lasting;
  }
  // eyes: sleepy open happy tight shut; mouth: smile laugh oh tight whistle
  // Without ms the face lasts, and he comes back to it after every shorter one.
  mood(eyes, mouth, ms) {
    if (!ms) this.lasting = [eyes, mouth];
    const token = (this.token = {});
    this.mooded = true;
    this.eyes.show(eyes);
    this.mouth.show(mouth);
    if (ms) this.kit.after(ms, () => { if (this.token === token) this.default(); });
  }
  lookAt(p, ms = 0) {
    const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 60);
    this.springs.lookX.to = (dx / d) * 9 * reach;
    this.springs.lookY.to = (dy / d) * 8 * reach;
    if (ms) this.kit.after(ms, () => { this.springs.lookX.to = this.springs.lookY.to = 0; });
  }
  touch(p) {
    this.touched = true;
    this.springs.squash.kick(-1.7);
    this.kit.sfx('hum', { vol: 0.3, pitch: this.kit.rand(0.95, 1.1) });
    this.lookAt(p);
  }
  letGo() { this.touched = false; this.springs.lookX.to = this.springs.lookY.to = 0; }
  giggle() {
    this.kit.sfx('giggle', { pitch: 0.8 });
    this.mood('happy', 'laugh', 700);
    this.springs.squash.kick(3);
    this.springs.tilt.kick(this.kit.pick([-90, 90]));
  }
  // Caught thinking about the plug: a glance down, quickly up again, and a hum.
  innocent() {
    if (this.mooded) return;
    this.mood('open', 'whistle', 1500);
    this.springs.lookY.to = 9;
    this.kit.after(420, () => { this.springs.lookY.to = -8; this.springs.lookX.to = -5; this.kit.sfx('hum', { pitch: 1.2, vol: 0.35 }); });
    this.kit.after(1400, () => { if (!this.touched) this.springs.lookX.to = this.springs.lookY.to = 0; });
  }
  // A little cloud slips across his lips like a finger.
  hush() {
    this.blushUntil = this.g.now + 1500;
    this.mood('open', 'tight', 1500);
    const { hush } = this.parts;
    this.kit.tween(1500, k => {
      fade(hush, Math.min(1, k * 6, (1 - k) * 6));
      place(hush, { x: 60 - Math.min(1, k * 3) * 60, y: 32 });
    }, 'linear');
  }

  // At rest he hangs where the tide puts him; from the POP on the finale moves him.
  follow(tide, floorY) {
    const { L, springs: s } = this, sideways = this.sideways();
    s.give.to = clamp(tide.over * 0.25, -30, 30);
    this.x = L.moon.x + clamp(tide.dx, -sideways, 30);
    this.y = Math.min(tide.y + tide.show, floorY) + s.give.x + s.bob.x;
    return this;
  }
  sideways() { return this.g.crowded() ? 10 : 70; }

  tick(dt, speed) {
    const { springs: s, parts: p, g } = this, up = clamp(-speed / 700, 0, 1), down = clamp(speed / 900, 0, 1), straining = g.now < this.strainUntil;
    s.puff.to = straining ? 1 : up;
    s.squash.to = straining ? 1.06 : 1 - down * 0.08 + up * 0.04;
    if (!this.mooded) {
      this.eyes.show(straining ? 'tight' : this.touched || Math.abs(speed) > 260 ? 'open' : 'sleepy');
      this.mouth.show(straining || up > 0.35 ? 'tight' : down > 0.4 ? 'oh' : 'smile');
    }
    for (const k in s) s[k].step(dt);
    const k = this.r / MOON_R, sq = clamp(s.squash.x, 0.75, 1.3), shake = straining ? Math.sin(g.now * 0.07) * 2.5 : 0;
    place(this.root, { x: this.x + shake, y: this.y, rot: s.tilt.x + (this.rot || 0), sx: k * (2 - sq), sy: k * sq });
    place(this.halo, { x: this.x, y: this.y, sx: k, sy: k });
    place(p.face, { x: s.lookX.x, y: s.lookY.x });
    const puff = clamp(s.puff.x, 0, 1.3);
    fade(p.puff, Math.min(1, puff * 3));
    place(p.puff, { y: 0, sx: 0.8 + puff * 0.24, sy: 0.7 + puff * 0.34, pivot: [0, 20] });
    place(p.brows, { y: -puff * 7 - (this.mooded ? 2 : 0) });
    place(p.cheeks, { sx: g.now < this.blushUntil ? 1.35 : 1, sy: g.now < this.blushUntil ? 1.35 : 1, pivot: [0, 16] });
    p.cheeks.style.opacity = g.now < this.blushUntil ? 1 : '';
  }
}
