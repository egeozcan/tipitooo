// Bramble, a tiny hedgehog in a much too big acorn hat. Totally sure of herself, always wrong, never sad about it.
// She faces right; 0,0 is between her feet.
import { clamp, dot, group, lerp, line, lit, move, oval, path, put, show, write } from './paint.js';
import { leaf, snail } from './scenery.js';
import { Mover } from './mover.js';
import { spring } from './spring.js';

const BACK = 'M30-6C6 4-22 2-32-6L-46-4L-40-18L-56-22L-45-33L-58-42L-44-49L-54-62L-38-65L-42-80L-24-77L-20-90L-4-82C22-88 34-70 34-50C34-34 38-20 30-6Z';
const FACE = 'M0-16C-10-34-4-68 16-74C32-78 40-68 46-61C54-54 66-56 68-49C70-42 58-37 50-33C44-22 34-6 18-6C8-6 4-8 0-16Z';
const HAT = 'M-57 2C-62-34-34-48 0-48S62-34 57 2C44 14-44 14-57 2Z';
export const HAT_HOME = { x: 4, y: -74, rot: -5 };
export const HAT_OVER_HEAD = { x: 6, y: -46, rot: 86 }; // its rim towards her, all of her face inside
export const HAT_OVER_FACE = { x: 18, y: -50, rot: 84, scale: 1.12 }; // when she lies on her back
export const HAT_OVER_ALL = { x: 4, y: -24, rot: 0, scale: 1.45 }; // hiding under it, both feet showing

const MOODS = {
  sure: ['open', 'smile'], gasp: ['wide', 'oh'], shut: ['shut', 'smile'], happy: ['happy', 'ha'], talk: ['open', 'ha'], puzzled: ['open', 'flat'],
};

function brambleArt(kit) {
  const { art, color: c, mix } = kit;
  const prickles = { base: c.cocoa.base, shade: c.cocoa.shade, light: c.cocoa.light };
  const eyeAt = [28, -54, 21];
  const eyes = {
    open: art.eyes(...eyeAt, 6), wide: art.eyes(eyeAt[0], eyeAt[1], 24, 11, { white: true, look: [0.3, 0] }),
    shut: art.eyes(...eyeAt, 6.5, { asleep: true }), happy: art.eyes(...eyeAt, 7.5, { happy: true }),
  };
  const mouths = {
    smile: line('M30-32Q38-26 46-33', c.ink.base, 3.6), oh: oval(38, -30, 5, 6, c.ink.shade),
    ha: path('M26-34Q38-32 49-36Q47-20 37-19T26-34Z', c.ink.shade) + oval(37, -23, 5, 3, c.coral.base), flat: line('M31-29Q38-32 45-30', c.ink.base, 3.6),
  };
  const net = Array.from({ length: 7 }, (_, i) => `M${-66 + i * 20}-50Q${-50 + i * 20}-18 ${-62 + i * 22} 14M${66 - i * 20}-50Q${50 - i * 20}-18 ${62 - i * 22} 14`).join('');
  const hat = path('M-6-46C-4-58-12-62-18-66L-8-72C2-66 8-56 7-46Z', c.cocoa.shade) + lit(HAT, { base: c.cocoa.light, shade: c.cocoa.base, light: mix(c.cocoa.light, c.sand.light, 0.55) }, {
    shade: 'M24-54C44-30 40 0-10 14H70V-54Z', light: 'M-50-10C-50-30-30-40-10-41C-26-34-36-22-37-6C-40 0-50-2-50-10Z',
    over: line(net, c.cocoa.shade, 2.6, 'opacity=".55"') + path('M-60 0Q0 16 60 0V16H-60Z', c.cocoa.shade, 'opacity=".45"'),
  });
  const arm = i => line('', c.cocoa.light, 9, `class="arm arm${i}"`) + group(`hand hand${i}`, dot(0, 0, 7, c.cocoa.light));
  const foot = `${path('M-10 5C-13-7 12-9 17 1Q19 6 12 6H-5Q-9 6-10 5Z', c.cocoa.shade)}`;
  return `<ellipse class="shade" cx="2" cy="4" rx="42" ry="7" fill="${c.ink.base}" opacity=".15"/>
    <g class="turn"><g class="lie"><g class="j">
      <g class="sole">${foot}</g><g class="sole">${foot}</g>
      ${arm(0)}
      ${lit(BACK, prickles, { shade: 'M10-90C24-50 14-14-40-4V10H60V-90Z', light: 'M-46-34C-46-60-30-72-16-76C-28-62-34-46-34-28Z' })}
      ${line('M-30-52l-7-3M-26-34l-8 0M-16-62l-5-5M-14-22l-7 3M-12-44l-7 0', c.cocoa.light, 3.5)}
      ${lit(FACE, c.sand, { shade: 'M34-78C36-50 34-30 6-4H70V-46C60-40 52-40 48-44Z', light: 'M2-30C-4-48 4-66 16-70C10-56 8-44 9-28Z' })}
      ${art.cheeks(27, -42, 34, 6.5)}
      ${Object.entries(eyes).map(([n, a]) => group(`eyes-${n}`, a)).join('')}${Object.entries(mouths).map(([n, a]) => group(`mouth-${n}`, a)).join('')}
      ${dot(67, -50, 7.5, c.ink.base)}${oval(65, -52.5, 2.6, 1.8, '#fff')}
      <g class="hat">${hat}</g>
      <g class="prop prop-leaf">${put(0, 0, leaf(kit.color.leaf), { rot: 60, scale: 0.7 })}</g><g class="prop prop-snail">${snail(c)}</g>
      ${arm(1)}
    </g></g></g>`;
}

export class Bramble {
  constructor(kit, spot) {
    this.kit = kit;
    this.sprite = kit.stage.add(brambleArt(kit), { ...spot() });
    this.mover = new Mover(kit, this.sprite, spot);
    this.mover.onLand = () => this.hatFalls();
    this.jelly = spring();
    this.hatLag = spring({ stiffness: 300, damping: 11 });
    this.facing = 1;
    this.turned = 1;
    this.lying = 0; // 1: flat on her back, head to the left
    this.hatPose = { ...HAT_HOME, scale: 1 };
    this.hands = [{ x: 22, y: -14 }, { x: 40, y: -12 }];
    this.pose = 'proud';
    this.walking = false;
    this.lean = 0;
    const all = name => this.sprite.findAll(name);
    const one = name => this.sprite.find(name);
    this.part = Object.fromEntries(['shade', 'turn', 'lie', 'j', 'hat'].map(n => [n, one(`.${n}`)]));
    this.soles = all('.sole');
    this.arms = [0, 1].map(i => ({ line: one(`.arm${i}`), hand: one(`.hand${i}`) }));
    this.props = { leaf: one('.prop-leaf'), snail: one('.prop-snail') };
    this.faces = [...all('[class^="eyes-"]'), ...all('[class^="mouth-"]')];
    this.setMood('sure');
    this.hold(null);
  }

  at() { const { x, y, scale } = this.mover.pos; return { x, y: y - this.mover.lift - 45 * scale }; }

  setMood(mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    const [eyes, mouth] = MOODS[mood];
    for (const el of this.faces) show(el, el.classList.contains(`eyes-${eyes}`) || el.classList.contains(`mouth-${mouth}`));
  }
  hold(name) { for (const n in this.props) show(this.props[n], n === name); }

  // Her mouth goes while one of her lines is spoken.
  async speak(ms) {
    const id = (this.speaking = {});
    const calm = this.mood === 'talk' ? 'sure' : this.mood;
    for (let i = 0; i * 150 < ms; i++) {
      if (this.speaking !== id) return;
      this.setMood(i % 2 ? calm : 'talk');
      await this.kit.wait(150);
    }
    if (this.speaking === id) this.setMood(calm);
  }

  // --- the hat ---
  hatTo(to, ms = 260, ease = 'out') {
    const from = { ...this.hatPose };
    const id = (this.hatTrip = {});
    return this.kit.tween(ms, k => {
      if (this.hatTrip !== id) return;
      for (const n in to) this.hatPose[n] = lerp(from[n], to[n], k);
    }, ease);
  }
  // It lands after her, drops over her eyes, and she shoves it up again.
  async hatFalls() {
    if (this.pose === 'hatHead' || this.lying) return;
    this.hatLag.push(-420);
    await this.kit.wait(90);
    if (this.pose === 'hatHead' || this.lying) return;
    this.hatLag.a = 0;
    this.hatLag.v = 0;
    this.hatTo({ x: 12, y: -56, rot: 7 }, 70, 'in');
    this.kit.sfx('tap', { pitch: 0.6, vol: 0.5 });
    await this.kit.wait(330);
    this.shoving = true;
    await this.hatTo(HAT_HOME, 200, 'back');
    this.shoving = false;
  }

  // --- drawing ---
  handGoal(i, t) {
    const side = i ? 1 : -1;
    if (this.shoving && i) return { x: 40, y: -74 };
    switch (this.pose) {
      case 'picture': return i ? { x: 72, y: -48 } : { x: 40, y: -20 };
      case 'pictureUp': return i ? { x: 36, y: -8 } : { x: 48, y: -14 }; // she lies on her back: these are the card's lower left edge
      case 'hatHead': return i ? { x: 42, y: -8 } : { x: 34, y: -88 };
      case 'peer': return i ? { x: 60, y: -26 } : { x: 50, y: -20 };
      case 'gasp': return { x: 34 + side * 16, y: -30 };
      case 'scold': return i ? { x: 72, y: -40 + Math.sin(t / 70) * 14 } : { x: 6, y: -20 };
      case 'hug': return { x: 56 + side * 4, y: -36 + side * 20 };
      case 'fling': return { x: 30 + side * 34, y: -78 };
      case 'armLength': return i ? { x: 106, y: -52 } : { x: 10, y: -22 };
      case 'elbow': return i ? { x: 62, y: -40 } : { x: 10, y: -22 };
      default: return this.walking ? { x: 26 + side * 12 * Math.sin(t / 80), y: -16 } : { x: 25 + side * 13, y: -15 };
    }
  }

  update(dt, t) {
    const { part, mover, jelly } = this;
    mover.update(dt);
    this.hatLag.step(dt, 60);
    this.turned = lerp(this.turned, this.facing, Math.min(1, dt / 60));
    const breath = Math.sin(t / 420) * 0.02;
    const a = jelly.a;
    write(part.shade, 'transform', `translate(0 ${(mover.lift / (mover.pos.scale || 1)).toFixed(1)})`);
    write(part.shade, 'opacity', (0.15 * (this.onHill ? 0.8 : 1) * clamp(1 - mover.lift / 160, 0, 1)).toFixed(3));
    write(part.turn, 'transform', `scale(${(Math.abs(this.turned) < 0.1 ? 0.1 : this.turned).toFixed(3)} 1)`);
    write(part.lie, 'transform', `translate(${(50 * this.lying).toFixed(1)} ${(-48 * this.lying).toFixed(1)}) rotate(${(-90 * this.lying + this.lean).toFixed(1)})`);
    write(part.j, 'transform', `skewX(${(-a).toFixed(2)}) scale(${(1 - Math.abs(a) / 90 - breath).toFixed(3)} ${(1 + Math.abs(a) / 90 + breath).toFixed(3)})`);
    const h = this.hatPose;
    const snooze = Math.sin(t / 480) * 3 * this.lying; // lying down, it goes up and down with her breath
    move(part.hat, h.x + snooze, h.y + this.hatLag.a, h.rot + this.hatLag.a * 0.2 + Math.sin(t / 600) * 1.5, h.scale);
    this.soles.forEach((el, i) => {
      const raised = this.kick ? Math.max(0, Math.sin(t / 50 + i * Math.PI)) * 14 : this.walking ? Math.max(0, Math.sin(t / 70 + i * Math.PI)) * 9 : 0;
      move(el, i ? 18 : -10, 5 * this.lying - raised, this.lying ? 0 : -raised, 1 + 0.25 * this.lying);
    });
    this.arms.forEach(({ line: el, hand }, i) => {
      const goal = this.handGoal(i, t);
      const p = this.hands[i];
      const k = Math.min(1, dt / 60);
      p.x = lerp(p.x, goal.x, k);
      p.y = lerp(p.y, goal.y, k);
      const s = i ? { x: 26, y: -26 } : { x: 6, y: -26 };
      write(el, 'd', `M${s.x} ${s.y}Q${((s.x + p.x) / 2 - 4).toFixed(1)} ${((s.y + p.y) / 2 + 9).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      move(hand, p.x, p.y);
    });
    for (const n in this.props) move(this.props[n], this.hands[1].x + 6, this.hands[1].y - 4);
  }
}
