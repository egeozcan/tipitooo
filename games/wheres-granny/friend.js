// The rig of one friend: in hiding, bursting out, sitting on the hill, laughing, pointing.
// What an animal looks like is in animals.js; this file only makes it move.
import { ANIMALS } from './animals.js';
import { clamp, dot, group, lerp, line, move, newId, oval, path, show, write } from './paint.js';
import { groundShadow } from './scenery.js';
import { Mover } from './mover.js';
import { spring } from './spring.js';

const EYES = ['open', 'laugh', 'wide', 'tight'];
const MOODS = {
  open: { eyes: 'open', mouth: 'smile' },
  laugh: { eyes: 'laugh', mouth: 'ha' },
  wide: { eyes: 'wide', mouth: 'oh' },
  held: { eyes: 'tight', mouth: 'wobble' }, // about to burst out laughing
};

function faceArt(kit, { eyes, mouth, cheeks }) {
  const { art, color: c } = kit;
  const { y, gap, r } = eyes;
  const tint = eyes.dozy ? '#EDE9FB' : c.ink.base;
  const tight = [-1, 1].map(k => `<g transform="translate(${(k * gap) / 2} ${y}) scale(${k} 1)">${line(`M${r} ${-r}L${-r * 0.9} 0L${r} ${r}`, tint, r * 0.6)}</g>`).join('');
  const sets = {
    open: eyes.dozy ? art.eyes(0, y, gap, r, { asleep: true, tint }) : eyes.goggle ? art.eyes(0, y, gap, 14, { white: true }) : art.eyes(0, y, gap, r, { lid: eyes.lid }),
    laugh: art.eyes(0, y + 2, gap, r * 1.25, { happy: true, tint }),
    wide: art.eyes(0, y - 1, gap, eyes.goggle ? 17 : eyes.dozy ? 9 : r * 1.75, { white: true }),
    tight,
  };
  const w = mouth.w;
  const m = mouth.y;
  const mouths = {
    smile: art.smile(0, m, w),
    ha: art.smile(0, m - 4, w * 1.7, { open: true }),
    oh: oval(0, m + 3, w * 0.26, w * 0.32, c.ink.shade),
    wobble: line(`M${-w * 0.6} ${m + 2}Q${-w * 0.3} ${m - 5} 0 ${m + 2}T${w * 0.6} ${m + 2}`, c.ink.base, 3.6),
  };
  return art.cheeks(0, cheeks.y, cheeks.gap, cheeks.r) +
    EYES.map(n => group(`eyes-${n}`, sets[n], 'display="none"')).join('') +
    Object.entries(mouths).map(([n, art]) => group(`mouth-${n}`, art, 'display="none"')).join('');
}

const armArt = ({ w }, skin) => line('', skin.shade, w, 'class="sleeve"') + line('', skin.base, w - 5, 'class="limb"');
const pawArt = ({ r, paw, fingers }) =>
  (fingers ? [-40, 0, 40].map(a => `<g transform="rotate(${a})">${oval(0, r * 0.8, r * 0.3, r * 0.5, paw)}</g>`).join('') : '') + dot(0, 0, r, paw);

function peekArt(c, { y, gap = 44, one, small }) {
  const r = small ? 10 : 14;
  const at = one ? [gap / 2] : [-gap / 2, gap / 2];
  return `<g transform="translate(0 ${y})">
    <g class="peek-open">${at.map(x => dot(x, 0, r + 4, c.ink.shade) + dot(x, 0, r, '#fff') + `<g class="iris">${dot(x, 0, r * 0.62, c.ink.base)}${dot(x - r * 0.22, -r * 0.24, r * 0.24, '#fff')}</g>`).join('')}</g>
    <g class="peek-shut">${[-gap / 2, gap / 2].map((x, i) => dot(x, 0, r + 4, c.ink.shade) + line(i ? `M${x + 7} -7L${x - 6} 0L${x + 7} 7` : `M${x - 7} -7L${x + 6} 0L${x - 7} 7`, '#fff', 4.5)).join('')}</g></g>`;
}

function friendArt(kit, a) {
  const { color: c } = kit;
  const ground = newId();
  const leg = k => `<g class="leg"><g class="shin">${a.leg}</g><g class="sole" transform="translate(0 8)">${a.foot}</g></g>`;
  return `${groundShadow(a.width)}<g class="j">
    ${a.runs ? group('legs', leg(-1) + leg(1)) : ''}
    ${group('behind', a.behind || '')}
    <clipPath id="${ground}"><rect x="-300" y="-700" width="600" height="702"/></clipPath>
    <g class="soil" data-ground="url(#${ground})"><g class="animal">
      ${a.back || ''}${a.body}<g class="head">${a.head}<g class="face">${faceArt(kit, a)}</g></g>
      ${armArt(a.arm, a.skin)}${armArt(a.arm, a.skin)}<g class="paw">${pawArt(a.arm)}</g><g class="paw">${pawArt(a.arm)}</g>
    </g></g>
    ${group('cover', a.cover || '')}${group('hat', a.hat)}${group('front', a.front || '')}
    ${group('glow', [-1, 1].map(k => oval(k * ((a.peek.gap || 44) / 2 + 20), a.peek.y + 24, 15, 10, c.berry.base)).join(''), 'opacity="0"')}
    ${group('peek', peekArt(c, a.peek), 'display="none"')}
  </g>`;
}

export class Friend {
  constructor(kit, kind, look, spot) {
    this.kit = kit;
    this.kind = kind;
    this.art = ANIMALS[kind](kit, look);
    this.sprite = kit.stage.add(friendArt(kit, this.art), { ...spot() });
    this.mover = new Mover(kit, this.sprite, spot);
    this.jelly = spring();
    this.bob = spring({ stiffness: 420, damping: 13 }); // one push per syllable of laughter
    this.clock = kit.rand(0, 2000);
    this.dials = { out: 0, legs: 0, peep: 0, swell: 0, shiver: 0, glow: 0, eyes: 0, zest: 0, grown: 1, flip: 0, squint: 0, gazeX: 0, gazeY: 0, tilt: 0, shade: 1, wriggle: 0 };
    this.hat = this.hatAtHome();
    this.hatOn = false;
    this.pose = 'rest';
    this.steps = 0;
    const find = name => this.sprite.find(`.${name}`);
    const all = name => this.sprite.findAll(`.${name}`);
    this.part = Object.fromEntries(['j', 'animal', 'head', 'face', 'cover', 'hat', 'behind', 'front', 'glow', 'peek', 'peek-open', 'peek-shut', 'shade', 'legs', 'soil'].map(n => [n, find(n)]));
    this.legs = all('leg');
    this.shins = all('shin');
    this.toes = all('toe');
    this.irises = all('iris');
    this.moodParts = Object.fromEntries(Object.entries(MOODS).map(([n, m]) => [n, [find(`eyes-${m.eyes}`), find(`mouth-${m.mouth}`)]]));
    const sleeves = all('sleeve'), limbs = all('limb'), paws = all('paw');
    this.arms = [-1, 1].map((side, i) => ({ side, sleeve: sleeves[i], limb: limbs[i], paw: paws[i], ...this.pawHome(side) }));
    this.setMood('open');
  }

  at() { const { x, y, scale } = this.mover.pos; return { x, y: y - this.mover.lift - 75 * scale }; }
  center() { return this.at(); }

  dial(name, to, ms = 200, ease = 'out') {
    const from = this.dials[name];
    const id = ((this.turning ||= {})[name] = {});
    return this.kit.tween(ms, k => { if (this.turning[name] === id) this.dials[name] = lerp(from, to, k); }, ease);
  }
  set(dials) {
    for (const name in dials) if (this.turning) this.turning[name] = null;
    Object.assign(this.dials, dials);
  }

  setMood(mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    for (const parts of Object.values(this.moodParts)) parts.forEach(el => show(el, false));
    this.moodParts[mood].forEach(el => show(el, true));
  }

  // --- the hat ---
  hatAtHome() { return { x: 0, y: 0, rot: 0, scale: 1, ...this.art.hatHome }; }
  get hatOnHead() { return { ...this.art.hatAt }; }
  // From where it is to `to`, up in the air and once round.
  tossHat(to, { ms = 620, height = 160, turns = 1, scale } = {}) {
    const from = { ...this.hat };
    const goal = { ...to, scale: scale ?? to.scale };
    const id = (this.hatTrip = {});
    return this.kit.tween(ms, (_, k) => {
      if (this.hatTrip !== id) return;
      const e = this.kit.ease.inOut(k);
      this.hat = {
        x: lerp(from.x, goal.x, e), y: lerp(from.y, goal.y, e) - Math.sin(Math.PI * k) * height,
        rot: lerp(from.rot, goal.rot + turns * 360, e), scale: lerp(from.scale, goal.scale, e),
      };
      if (k === 1) this.hat.rot = goal.rot;
    }, 'linear');
  }

  // --- big moments ---
  async burstOut() {
    const { kit } = this;
    this.hatOn = true;
    this.setMood('laugh');
    this.pose = 'up';
    this.set({ swell: 0, shiver: 0, glow: 0, eyes: 0, peep: 0 });
    this.set({ legs: 0 });
    this.dial('out', 1, 450, 'back');
    this.tossHat(this.hatOnHead, { scale: Math.min(1, this.art.hatAt.scale * 1.5) }).then(() => { this.bob.push(3.2); });
    await kit.wait(450);
    if (this.pose === 'up') this.pose = 'belly';
  }
  shrinkHat(ms = 500) { return this.tossHat(this.hatOnHead, { ms, height: 12, turns: 0 }); }

  // Tiptoes to a new place, looking left and right. onStep(i) plays the plinks.
  walk(spot, { ms = 1600, steps = 8, onStep }) {
    this.walking = true;
    let done = 0;
    this.kit.tween(ms, k => {
      this.steps = k * steps;
      this.dials.tilt = Math.sin(k * Math.PI * 4) * 6;
      if (k * steps >= done && done < steps) onStep?.(done++);
    }, 'linear');
    return this.mover.fly(spot, { ms, height: 0 }).then(() => { this.walking = false; });
  }

  // One small sign of life while it hides; a big one when the child needs help.
  async tell(big = false) {
    if (this.telling || this.hatOn) return;
    this.telling = true;
    this.dials.wriggle = 1;
    if (big) this.jelly.push(this.kit.pick([-130, 130]));
    if (this.kind === 'tortoise' && !this.peeking) this.blink();
    if (this.kind === 'mole') this.peep(0.14, 420);
    await this.kit.wait(big ? 800 : 620);
    this.telling = false;
  }
  async blink() {
    await this.dial('eyes', 1, 140, 'back');
    await this.kit.wait(260);
    this.dials.squint = 1;
    await this.kit.wait(110);
    this.dials.squint = 0;
    await this.kit.wait(160);
    if (!this.peeking) this.dial('eyes', 0, 120);
  }
  // Lifts its disguise and looks out from under it.
  async peep(height, ms) {
    if (this.peeping || this.hatOn) return;
    this.peeping = true;
    await this.dial('peep', height, 220, 'back');
    await this.kit.wait(ms);
    await this.dial('peep', 0, 200, 'in');
    this.peeping = false;
  }

  // Back into the disguise, ears and toes sticking out as badly as ever.
  async tuckIn() {
    this.pose = 'rest';
    this.tossHat(this.hatAtHome(), { ms: 420, height: 90, turns: 0 }).then(() => this.sprite.squash());
    await this.dial('out', 0, 380, 'in');
    this.hatOn = false;
    this.peeking = false;
    this.setMood('open');
  }

  // Its feet are up on something else, a sprite with toes of its own: those wriggle, and the ones below are gone.
  lendToes(sprite) {
    this.feetUp = !!sprite;
    this.toes = (sprite || this.sprite).findAll('.toe');
  }

  // --- drawing ---
  update(dt, t) {
    this.clock += dt;
    const { mover, part, dials: d } = this;
    mover.update(dt);
    this.bob.step(dt, 0.5);
    const shiver = d.shiver * Math.sin(t / 22) * 3;
    const breath = Math.sin(this.clock / 350) * 0.018 * (1 + d.wriggle * 2);
    const { a } = this.jelly;
    const sy = (1 + Math.abs(a) / 90 + breath - this.bob.a * 0.32) * (1 + d.swell) * d.grown;
    const sx = (1 - Math.abs(a) / 90 + this.bob.a * 0.24) * (1 + d.swell);
    write(part.j, 'transform', `translate(${shiver.toFixed(1)} 0) rotate(${d.flip.toFixed(1)} 0 -70) skewX(${(-a).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    write(part.shade, 'opacity', (0.15 * d.shade * clamp(1 - mover.lift / 300, 0.3, 1)).toFixed(3));
    write(part.shade, 'transform', `translate(0 ${(mover.lift / (mover.pos.scale || 1)).toFixed(1)})`);
    this.drawDisguise(t);
    this.drawAnimal(t, dt);
  }

  drawDisguise(t) {
    const { part, dials: d, art, hat } = this;
    const rise = d.legs * 45;
    const lift = -150 * d.peep - rise;
    const hidden = !this.hatOn;
    show(part.cover, hidden);
    show(part.behind, hidden);
    show(part.front, hidden && d.peep < 0.3);
    if (part.legs) show(part.legs, hidden && !this.feetUp && d.peep < 0.3);
    move(part.hat, hat.x, hat.y + lift - (this.hatOn ? this.bob.a * 26 : 0), hat.rot + 10 * d.peep + (this.hatOn ? d.tilt : 0), hat.scale);
    if (hidden) {
      move(part.cover, 0, lift, 10 * d.peep);
      // A shy one shows its tail or toes only now and then.
      const out = art.shy ? clamp(d.wriggle * 1.4, 0, 1) : 1;
      move(part.behind, art.shy ? -34 * (1 - out) : 0, -rise, Math.sin(t / 380) * 3 + Math.sin(t / 45) * 9 * d.wriggle);
      move(part.front, 0, 0, 0, 1, out);
      if (part.legs) this.drawLegs(t);
    }
    this.toes.forEach((el, i) => this.wriggleToe(el, i, t));
    show(part.peek, d.eyes > 0.02 && hidden);
    if (d.eyes > 0.02) {
      move(part.peek, 0, art.peek.y * (1 - d.eyes) - rise, 0, d.eyes);
      show(part['peek-shut'], d.squint > 0.4);
      show(part['peek-open'], d.squint <= 0.4);
      const roll = d.zest > 0.8 ? 5 : 0;
      for (const el of this.irises) move(el, Math.cos(t / 60) * roll, Math.sin(t / 60) * roll);
    }
    write(part.glow, 'opacity', (hidden ? d.glow * 0.6 : 0).toFixed(2));
  }

  wriggleToe(el, i, t) {
    el.home ||= /translate\(([-\d.]+) ([-\d.]+)\)/.exec(el.getAttribute('transform') || 'translate(0 0)').slice(1).map(Number);
    const up = Math.max(0, Math.sin(t / 90 + i * 1.7)) * 6 * this.dials.wriggle;
    move(el, el.home[0], el.home[1] - up);
  }

  // Two legs under a bush: it can tiptoe away.
  drawLegs(t) {
    const { legs: up } = this.dials;
    const apart = this.art.thin ? 15 : 34;
    this.legs.forEach((el, i) => {
      const side = i ? 1 : -1;
      const raised = Math.max(0, Math.sin(this.steps * Math.PI + (i ? Math.PI : 0))) * 24 * up;
      move(el, side * apart, -raised, side * -raised * 0.4);
      move(this.shins[i], 0, 0, 0, 1, Math.max(0.1, up));
    });
  }

  drawAnimal(t, dt) {
    const { part, dials: d, art } = this;
    const out = Math.max(d.out, d.peep);
    // Antlers and long ears show from the start; everybody else is nothing but a disguise.
    show(part.animal, out > 0.01 || (art.crouch > 0 && art.crouch < 100));
    move(part.animal, 0, art.crouch * (1 - out) - d.legs * 45);
    write(part.soil, 'clip-path', out > 0.9 ? 'none' : part.soil.dataset.ground); // while it hides, nothing shows below the ground line
    const pivot = art.eyes.y + 40;
    const nod = -this.bob.a * 26 + d.gazeY * 3;
    write(part.head, 'transform', `translate(0 ${nod.toFixed(1)}) rotate(${d.tilt.toFixed(1)} 0 ${pivot})`);
    write(part.face, 'transform', `translate(${(d.gazeX * 5).toFixed(1)} ${(d.gazeY * 5).toFixed(1)})`);
    for (const arm of this.arms) this.drawArm(arm, dt, t);
  }

  // --- arms ---
  pawHome(side) { const { x, y } = this.art.arm; return { px: side * (x + 12), py: y + 32 }; }
  pawGoal({ side }, t) {
    const { arm, mouth } = this.art;
    const out = side * (arm.x + 14);
    switch (this.pose) {
      case 'mouth': return side > 0 ? [5, mouth.y + 1] : [-14, arm.y + 28];
      case 'belly': return [side * 15, arm.y + 24 + Math.sin(t / 60 + side) * 3];
      case 'up': return [side * (arm.x + 34), arm.y - 52];
      case 'point': return side === (this.pointTo.x < 0 ? -1 : 1) ? [side * arm.x + this.pointTo.x * 52, arm.y + this.pointTo.y * 52] : [-side * 4, mouth.y + 1];
      case 'down': return [out, 4 + Math.sin(t / 110) * 7];
      case 'tickle': return [side * (arm.x + 10) + Math.sin(t / 48 + side) * 11, 2 + Math.cos(t / 55 + side) * 6];
      case 'hug': return [side * (arm.x + 24), arm.y - 4];
      default: { const h = this.pawHome(side); return [h.px, h.py]; }
    }
  }
  drawArm(arm, dt, t) {
    const [gx, gy] = this.pawGoal(arm, t);
    const k = Math.min(1, dt / 75);
    arm.px = lerp(arm.px, gx, k);
    arm.py = lerp(arm.py, gy, k);
    const sx = arm.side * this.art.arm.x, sy = this.art.arm.y;
    const bend = clamp(60 - Math.hypot(arm.px - sx, arm.py - sy), 6, 30);
    const d = `M${sx} ${sy}Q${((sx + arm.px) / 2 + arm.side * bend).toFixed(1)} ${((sy + arm.py) / 2 + bend * 0.3).toFixed(1)} ${arm.px.toFixed(1)} ${arm.py.toFixed(1)}`;
    write(arm.sleeve, 'd', d);
    write(arm.limb, 'd', d);
    move(arm.paw, arm.px, arm.py);
  }
  point(target) {
    const { x, y } = this.at();
    const d = Math.hypot(target.x - x, target.y - y) || 1;
    this.pointTo = { x: (target.x - x) / d, y: (target.y - y) / d };
    this.pose = 'point';
  }
}

