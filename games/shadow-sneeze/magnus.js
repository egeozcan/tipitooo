// Magnus the bear, enormous, sniffly and very sorry. The big red nose belongs to the child.
import { Critter, BEAR_FEET, BOTTLE_TOP } from './actor.js';
import { drawBearSilhouette, drawMagnus, face, NOSE, scarfShape } from './magnus-art.js';
import { shadowColour } from './goo-art.js';
import { Spring, about, attr, chain, lerp, rotate, scale, shift } from './motion.js';

const NECK = [0, -6];
const WRINGING = { armL: -58, armR: 58 };
const { sin, PI } = Math;

export class Magnus extends Critter {
  constructor(forest) {
    super(forest, 'bear', BEAR_FEET);
    Object.assign(this, { status: 'grass', spot: 'bear', slot: 'giant', tether: 60, floatScale: 0.75, grip: 0, eager: false, pokes: 0, choos: 0 });
    this.springs = {
      head: new Spring(170, 11), nose: new Spring(260, 9, 1), noseTurn: new Spring(300, 8),
      bottle: new Spring(90, 5), bottleY: new Spring(160, 9), wind: new Spring(60, 8),
      armL: new Spring(120, 11), armR: new Spring(120, 11), legL: new Spring(140, 9), legR: new Spring(140, 9),
    };
    this.glow = 0;
    this.nextSniff = 6000;
    this.lean.stiffness = 80;
    this.setMood('idle');
  }

  redraw() {
    const { kit } = this;
    this.draw(`<g class="cast" pointer-events="none">${drawBearSilhouette(kit, shadowColour(kit))}</g><g class="body-all">${drawMagnus(kit)}</g>`);
    const one = s => this.sprite.find(s);
    this.parts = { face: one('.face'), nose: one('.nose'), glow: one('.glow'), scarf: this.sprite.findAll('.scarf-piece'), shade: one('.scarf-shade'), fringe: one('.scarf-fringe') };
    this.byName = Object.fromEntries(['headpiece', 'features', 'bottle', 'armL', 'armR', 'legL', 'legR'].map(n => [n, this.sprite.findAll(`.${n}`)]));
  }

  setMood(mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    this.parts.face.innerHTML = face(this.kit, mood);
    this.tear = this.parts.face.querySelector('.tear');
  }

  nose() { return this.point(NOSE); }

  // Upside down his lowest point is the hot-water bottle; the goo slides to his feet as he turns upright.
  anchor() {
    const feet = { x: 0, y: this.feet };
    const top = this.point({ x: 0, y: BOTTLE_TOP }), bottom = this.point(feet);
    return { x: lerp(bottom.x, top.x, this.grip), y: lerp(bottom.y, top.y, this.grip) };
  }

  // --- the sneeze ---

  // Aah… aaah… and then he waits for a poke. Resolves the moment he sneezes.
  windUp({ step = 500, patience, hintAt = Infinity, size = 1 }) {
    this.act = null;
    return new Promise(resolve => {
      this.wind = { t: 0, step, patience, hintAt, size, resolve, level: 0, wobble: 0 };
      if (this.eager) this.sneeze(true);
    });
  }

  swell(level) {
    this.setMood(`aah${level}`);
    this.forest.sounds.aah(level);
    this.springs.nose.to = 1 + level * 0.2;
    this.springs.nose.kick(2);
    this.springs.head.to = -8 * level;
    this.springs.bottle.kick(-120);
    this.squish.kick(-1.2);
    this.ringNose();
  }

  ringNose() {
    const n = this.nose();
    this.kit.ring(n.x, n.y, { color: this.kit.color.coral.light });
  }

  stepWind(dt) {
    const w = this.wind;
    w.t += dt;
    const level = Math.min(3, Math.floor(w.t / w.step) + 1);
    if (level > w.level) this.swell((w.level = level));
    if (w.t > w.hintAt) { w.hintAt = Infinity; this.kit.showHint(); }
    if (w.t >= w.patience) return this.sneeze(false);
    const beat = Math.floor((w.t - w.step * 3) / 900);
    if (beat >= 1 && beat > w.wobble) this.teeter((w.wobble = beat));
  }

  // The longer he has to wait, the further everything slips.
  teeter(beat) {
    const { nose, head, armL, armR, legR, bottle } = this.springs;
    nose.x = 1.4;
    nose.kick(3);
    head.to = -24 - 2 * beat;
    this.lean.to = -2 * beat;
    this.forest.sounds.aah(3 + beat);
    this.ringNose();
    this.kit.sfx('squeak', { pitch: 0.45, vol: 0.25 });
    if (beat >= 1) { armL.x = armL.x % 360; armL.to = armL.x + 360; }
    if (beat >= 2) { armR.x = armR.x % 360; armR.to = armR.x - 360; }
    if (beat >= 3) { legR.to = -26; this.forest.sitters().forEach(c => c.squish.kick(4)); }
    if (beat >= 4) { bottle.to = 16; bottle.kick(140); }
  }

  sneeze(byChild) {
    const w = this.wind;
    this.wind = null;
    this.eager = false;
    this.byChild = byChild;
    this.chooAt = this.forest.now;
    this.choos++;
    const { head, nose, wind, bottle, bottleY, armL, armR, legL, legR } = this.springs;
    this.setMood('choo');
    this.forest.sounds.choo(w.size > 1 ? 1.3 : 1);
    head.to = 20;
    head.kick(900);
    nose.to = 1;
    nose.kick(6);
    wind.to = 1;
    wind.kick(9);
    bottleY.kick(-1150);
    bottle.to = this.choos % 2 ? 11 : -9; // it never lands straight
    bottle.kick(420);
    armL.snap(armL.x % 360);
    armR.snap(armR.x % 360);
    armL.to = 46; armR.to = -70;
    legL.to = legR.to = 0;
    legL.kick(300); legR.kick(-300);
    this.lean.to = 0;
    this.lean.kick(110);
    this.squish.kick(5.5);
    const n = this.nose();
    this.kit.puff(n.x + 60, n.y + 20, { n: 12 });
    this.forest.gust({ from: n, leaves: 14, size: w.size });
    this.apologise();
    w.resolve(byChild);
  }

  // Hums a small sorry and wrings his paws.
  async apologise() {
    const act = (this.act = {});
    const { kit, springs } = this;
    await kit.wait(620);
    if (this.act !== act) return;
    springs.wind.to = 0;
    springs.head.to = 6;
    springs.armL.to = WRINGING.armL;
    springs.armR.to = WRINGING.armR;
    this.setMood('sorry');
    this.forest.sounds.sorry();
    await kit.wait(2600);
    if (this.act === act) this.relax();
  }

  relax(mood = 'idle') {
    this.act = null;
    const { head, armL, armR, wind, nose } = this.springs;
    head.to = 0; armL.to = 0; armR.to = 0; wind.to = 0; nose.to = 1;
    this.setMood(mood);
  }

  sniff() {
    this.springs.nose.kick(-3);
    this.springs.noseTurn.kick(-60);
    this.springs.bottle.kick(60);
    this.sniffAt = this.forest.now;
    this.kit.sfx('squeak', { pitch: 0.5, vol: 0.3 });
  }

  // Loses his own shadow: up he goes, upside down.
  drift() {
    this.act = null;
    this.setMood('wide');
    this.forest.sounds.sorry();
    this.springs.wind.to = 0;
    this.springs.head.to = 0;
    this.sprite.to({ rot: 180, scale: this.floatScale }, 1200, 'inOut');
    this.kit.tween(1200, k => { this.grip = k; }, 'inOut');
    this.kit.after(1300, () => { if (this.status === 'air') this.setMood('sorry'); });
  }

  land() {
    const { kit, springs } = this;
    kit.after(90, () => kit.sfx('thud', { pitch: 0.6, vol: 0.7 }));
    kit.after(260, () => kit.sfx('splash', { pitch: 0.6, vol: 0.5 }));
    kit.after(700, () => this.sniff());
    springs.bottleY.kick(-700);
    springs.bottle.kick(300);
    springs.head.kick(200);
    this.setMood('wide');
    const { x, y } = this.sprite;
    this.forest.leaves.fall(20, { x: x + 260, y: y - 420, spread: 420 });
  }

  // --- the last, enormous sneeze ---
  // k: 0…1 how far it has grown. waiting: nobody is pressing, so he peeks at the child.
  strain(k, waiting) {
    this.act = null;
    this.glowing = true;
    const { nose, head, armL, armR } = this.springs;
    nose.to = 1.2 + 0.75 * k;
    head.to = -8 - 24 * k;
    this.lean.to = -9 * k;
    armL.to = 40 * k;
    armR.to = -40 * k;
    this.setMood(waiting ? 'peek' : k < 0.3 ? 'aah2' : 'aah3');
  }

  hugeSneeze() {
    const { head, nose, wind, armL, armR } = this.springs;
    this.glowing = false;
    this.setMood('choo');
    this.forest.sounds.choo(1.4);
    head.to = 24;
    head.kick(1100);
    nose.to = 1;
    nose.kick(8);
    wind.to = 1;
    armL.to = 60; armR.to = -80;
    this.lean.to = 6;
    this.lean.kick(140);
    this.squish.kick(7);
    const n = this.nose();
    this.kit.puff(n.x + 70, n.y + 20, { n: 16 });
  }

  // Bottle and scarf have gone with the wind.
  undress() {
    for (const el of this.sprite.findAll('.bottle, .neck')) el.setAttribute('display', 'none');
  }

  tinyChoo() {
    this.springs.head.kick(320);
    this.springs.nose.kick(5);
    this.squish.kick(1.5);
    this.forest.leaves.fall(1, { ...this.nose(), spread: 10 });
  }

  // Offers his big head for a pat.
  bow() {
    this.act = {};
    const { head, armL, armR, wind } = this.springs;
    wind.to = 0;
    head.to = 20;
    armL.to = WRINGING.armL;
    armR.to = WRINGING.armR;
    this.lean.to = 7;
    this.setMood('sorry');
  }

  patted() {
    this.setMood('happy');
    this.squish.kick(4);
    this.springs.head.kick(120);
    this.springs.armL.to = this.springs.armR.to = 0;
    this.kit.sfx('hum', { pitch: 0.7 });
  }

  // Being tickled makes him sniffle and giggle at once.
  giggle() {
    this.squish.kick(4);
    this.kit.sfx('giggle', { pitch: 0.55 });
    this.sniff();
  }

  // --- a poke, anywhere on him ---
  poke() {
    if (this.wind) return this.sneeze(true);
    if (this.forest.arriving) this.eager = true;
    const { kit, forest, springs } = this;
    if (!this.byChild && forest.now - (this.chooAt ?? -1e4) < 400) {
      this.byChild = true;
      springs.bottleY.kick(-900);
      forest.leaves.blow(10, this.nose());
      kit.sfx('pop');
      return;
    }
    springs.noseTurn.kick(420);
    springs.nose.kick(-4);
    springs.bottle.kick(kit.pick([-200, 200]));
    this.squish.kick(1.6);
    kit.sfx('splash', { pitch: 0.7, vol: 0.3 });
    if (++this.pokes % 3) return forest.sounds.sorry();
    kit.sfx('sneeze', { pitch: 1.8, vol: 0.4 });
    kit.after(420, () => {
      springs.head.kick(260);
      forest.leaves.blow(5, { ...this.nose(), force: 0.6 });
      forest.flutter();
    });
  }

  // --- every frame ---
  tick(dt, now) {
    this.stepBody(dt);
    if (this.wind) this.stepWind(dt);
    const s = this.springs;
    for (const key in s) s[key].step(dt);
    const t = now / 1000;
    const aloft = this.status === 'air' || this.status === 'falling';
    if (!this.wind && !this.act && this.status === 'grass' && now > this.nextSniff) {
      this.nextSniff = now + this.kit.rand(5000, 8000);
      this.sniff();
    }

    const p = this.pose || {};
    const kick = aloft ? 24 * sin(t * (this.held ? 14 : 6)) : 0;
    const wring = this.mood === 'sorry' && !aloft ? 5 * sin(t * 9) : 0;
    const flail = aloft ? 40 + 16 * sin(t * 5) : 0;
    this.limb('armL', s.armL.x + wring + flail + (p.armL || 0));
    this.limb('armR', s.armR.x - wring - flail);
    this.limb('legL', s.legL.x + kick + (p.legA || 0));
    this.limb('legR', s.legR.x - kick + (p.legB || 0));

    const head = about(...NECK, rotate(s.head.x + 1.2 * sin(t * 1.1)));
    const bottle = chain(head, shift(0, Math.min(6, s.bottleY.x)), about(0, -138, rotate(s.bottle.x)));
    this.put('headpiece', head);
    this.put('features', head);
    this.put('bottle', bottle);
    const itching = this.wind || this.glowing;
    const noseSize = s.nose.x + (itching ? 0.05 * sin(now / 45) : 0);
    this.parts.nose.setAttribute('transform', attr(about(NOSE.x, NOSE.y, chain(shift(0, now - (this.sniffAt ?? -1e4) < 160 ? -8 : 0), rotate(s.noseTurn.x), scale(noseSize)))));
    const glow = itching ? 0.5 + 0.35 * sin(now / 130) : 0;
    if (glow !== this.glow) this.parts.glow.setAttribute('opacity', (this.glow = glow).toFixed(2));
    this.tear?.setAttribute('transform', `translate(${(2 * sin(t * 6)).toFixed(1)} ${(3 + 3 * sin(t * 4)).toFixed(1)})`);
    this.drawScarf(aloft, now);

    const steps = this.footwork();
    const breath = 0.03 * sin((t * 2 * PI) / 3);
    let m = about(0, this.feet, scale(1 - breath * 0.5, 1 + breath));
    if (this.status === 'air') m = chain(this.tug(0.12), shift(0, 12 * sin(t * 2.2)), rotate(5 * sin(t * 1.9)), m);
    this.matrix = chain(m, steps);
    this.body.setAttribute('transform', attr(this.matrix));
    this.drawCast(steps);
  }

  limb(name, deg) {
    const [x, y] = { armL: [-88, 42], armR: [88, 42], legL: [-60, 100], legR: [60, 100] }[name];
    for (const el of this.byName[name]) el.setAttribute('transform', `rotate(${deg.toFixed(1)} ${x} ${y})`);
  }

  put(name, matrix) {
    for (const el of this.byName[name]) el.setAttribute('transform', attr(matrix));
  }

  drawScarf(aloft, now) {
    const { pieces, shade, fringe } = scarfShape(Math.max(0, Math.min(1.05, this.springs.wind.x)), now, aloft);
    this.parts.scarf.forEach((el, i) => el.setAttribute('d', pieces[i]));
    this.parts.shade.setAttribute('d', shade);
    this.parts.fringe.setAttribute('d', fringe);
  }
}
