// One wooden doll: a lower half, a top that comes off, a seat, and a face. Everybody is one of these: Auntie Pom,
// the ones inside her, the hat on the teapot, and in the end giant Pip with the whole street in his tummy.
// All movement goes through numbers in `p` that are animated with to(), plus short reactions with kick().
import { SIZE, drawingOf } from './cast.js';
import { bowl, lining } from './art-parts.js';

let serial = 0;
const REST = { x: 0, y: 0, depth: 0, lift: 0, dx: 0, rot: 0, back: 0, tilt: 0, spin: 0, sx: 1, sy: 1, stick: 0, faceX: 0, faceY: 0, opacity: 1 };
const put = (el, name, value) => { if (el && el[`_${name}`] !== value) { el[`_${name}`] = value; el.setAttribute(name, value); } };
const show = (el, on) => put(el, 'display', on ? 'inline' : 'none');
const n2 = v => v.toFixed(2);

export class Doll {
  // squash: how flat the top is drawn when it is tipped back; open: how high its lining is then, for its width.
  constructor(world, who, kind, { scale, squash = 0.78, open = 0.36, mark = '', keep = null, sky = world.sky } = {}) {
    const { kit } = world, id = `d${++serial}`;
    this.world = world;
    this.kit = kit;
    this.who = who;
    this.kind = kind;
    this.id = id;
    const s = (this.art = drawingOf(kit, kind, id));
    this.scale = scale ?? s.size;
    this.squash = squash;
    this.open = open;
    this.half = SIZE[who].half;
    this.p = { ...REST };
    this.moves = {};
    this.kicks = {};
    this.host = this.guest = null;
    this.phase = (serial * 0.618 % 1) * 6.28;
    const { j, jw } = s, r = jw * 0.2, C = kit.color;
    const arc = `${j}H${jw}Q0 ${j + r * 2} ${-jw} ${j}`, edge = `M${-jw} ${j}Q0 ${j + r * 2} ${jw} ${j}`;
    const ref = part => `clip-path="url(#in-you-go-${id}${part})"`;
    const stroke = (cls, c, w, dy = 0) => `<path class="${cls}" d="${edge}" ${dy ? `transform="translate(0 ${dy})"` : ''} fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const svg = `${s.outline ? `<clipPath id="in-you-go-${id}"><path d="${s.outline}"/></clipPath>` : ''}<clipPath id="in-you-go-${id}u"><path d="M-900-1200H900V${arc}H-900Z"/></clipPath>
      <clipPath id="in-you-go-${id}l"><path d="M-900 200H900V${arc}H-900Z"/></clipPath>
      <clipPath id="in-you-go-${id}i"><path d="M-900-1500H900V${j}H${jw - 5}Q0 ${j + r * 2} ${5 - jw} ${j}H-900Z"/></clipPath>
      <ellipse class="shadow" rx="${jw * 1.1}" ry="${jw * 0.2}" fill="${C.ink.base}" opacity=".15"/>
      <g class="stick"></g><g class="limbs">${s.limbs || ''}</g>
      <g class="lid"><g class="flat">${s.under || ''}<g ${ref('u')}>${s.skin}</g>${s.over || ''}<g class="face"></g>${s.scarf ? `<g ${ref('u')}>${s.scarf}</g>` : ''}</g>
        <g class="edge">${stroke('', C.sand.shade, s.w * 0.045)}${stroke('', C.sand.base, s.w * 0.028, -1)}</g>
        <g class="lining">${lining(kit, `${id}v`, jw * 1.01, j, jw * 0.36, sky, { mark, keep })}</g></g>
      <g class="bowl">${bowl(C, jw, j, r)}</g><g ${ref('i')}><g class="slot" transform="translate(0 ${j}) scale(${1 / this.scale})"></g></g>
      <g ${ref('l')}>${s.skin}</g>${stroke('rim', C.sand.base, Math.max(6, s.w * 0.028))}
      <g class="front"></g>${stroke('seam', kit.mix(s.c.shade, C.ink.base, 0.35), Math.max(4, s.w * 0.018))}
      <g class="waves" fill="none" stroke-linecap="round">${this.wavesSvg(C)}</g>`;
    const holder = kit.stage.add(`<g>${svg}</g>`);
    this.el = holder.artEl.firstElementChild;
    this.el.remove();
    holder.remove();
    for (const name of ['shadow', 'stick', 'limbs', 'lid', 'flat', 'face', 'edge', 'lining', 'rings', 'bowl', 'slot', 'rim', 'front', 'seam', 'waves']) this[`${name}El`] = this.el.querySelector(`.${name}`);
    this.topInFront = false;
    this.layer = false;
    this.express({ mouth: 'smile' });
  }

  // One fat blue wave with a white edge at each shoulder: brrr.
  wavesSvg(C) {
    const [w, t] = { P: [56, 150], B: [88, 206], T: [138, 268], S: [106, 126], G: [0, 0] }[this.who];
    const k = 1 / this.scale;
    const d = [-1, 1].map(s => `M${s * w * k} ${-t * k}q${s * 18 * k} ${-15 * k} 0 ${-30 * k}t0 ${-30 * k}`).join('');
    return `<path d="${d}" stroke="#fff" stroke-width="${28 * k}"/><path d="${d}" stroke="${C.ocean.base}" stroke-width="${13 * k}"/>`;
  }

  // --- movement ---
  set(props) {
    for (const k in props) { this.p[k] = props[k]; delete this.moves[k]; }
    return this;
  }
  to(props, ms = 300, ease = 'out', delay = 0) {
    const start = this.kit.now() + delay;
    const curve = this.kit.ease[ease];
    for (const k in props) this.moves[k] = { goal: props[k], start, ms, curve, from: null };
    return this;
  }
  // A short extra on top of everything else; `shape(k)` gives {x, y, sx, sy, tilt, spin, lift}. One per channel.
  kick(channel, ms, shape) { this.kicks[channel] = { start: this.kit.now(), ms, shape }; return this; }
  squashDown(amount = 0.16, ms = 360) {
    return this.kick('squash', ms, k => { const a = Math.sin(k * Math.PI * 2.5) * (1 - k) * amount; return { sx: a, sy: -a }; });
  }
  jump(height = 60, ms = 420) {
    return this.kick('jump', ms, k => ({ y: -4 * k * (1 - k) * height, sx: -Math.sin(Math.PI * k) * 0.05, sy: Math.sin(Math.PI * k) * 0.06 }));
  }
  wobble(deg = 8, ms = 520) { return this.kick('wobble', ms, k => ({ tilt: Math.sin(k * Math.PI * 5) * deg * (1 - k) })); }
  hopTop(height = 34, ms = 260) { return this.kick('top', ms, k => ({ lift: Math.sin(Math.PI * k) * height })); }

  // --- nesting, as it is drawn; the laws live in state.js ---
  sitIn(host) {
    host.guest = this;
    this.host = host;
    host.slotEl.append(this.el);
    this.set({ x: 0, tilt: 0, spin: 0 });
    return this;
  }
  // Out into the street, exactly where he is seen now.
  leave(layer = this.world.streetEl) {
    const at = this.base();
    if (this.host?.guest === this) this.host.guest = null;
    this.host = null;
    this.perch = 0;
    layer.append(this.el);
    this.set({ x: at.x, y: at.y, depth: 0 });
    return this;
  }
  // The middle of the base, in stage units.
  base() {
    if (!this.host) return { x: this.p.x, y: this.p.y };
    const at = this.host.base();
    return { x: at.x + this.p.x, y: at.y + this.host.art.j * this.host.scale + this.p.depth };
  }
  // The middle of the body, where a finger lands.
  mid() { const b = this.base(); return { x: b.x, y: b.y - this.half[1] }; }
  get jy() { return this.art.j * this.scale; }

  // --- looks ---
  express(o) {
    const key = JSON.stringify(o);
    if (key === this.faceKey) return;
    this.faceKey = key;
    this.faceEl.innerHTML = this.art.face(o);
    for (const el of this.faceEl.querySelectorAll('.tp-eyes')) el.style.animationDelay = `${(-this.phase - this.kit.now() / 1000 % 5).toFixed(2)}s`;
  }
  // The things of the big guest stick out of whoever closed her top on him.
  setStick(markup) { if (this.stickEl._art !== markup) { this.stickEl._art = markup; this.stickEl.innerHTML = markup; } }
  setLayer(on) {
    if (this.layer === on) return;
    this.layer = on;
    this.tuck(false);
    if (this.art.sprung) this.limbsEl.innerHTML = on ? this.art.sprung : this.art.limbs;
  }
  // On the way down into her he pulls his things in; they would stick out over her rim.
  tuck(on) { if (this.art.sprung && this.tucked !== on) { this.tucked = on; this.limbsEl.setAttribute('display', on ? 'none' : 'inline'); } }
  // One ring in this lining for every top that hangs in it.
  setRings(dolls) {
    const { j, jw } = this.art;
    const size = this.who === 'G' ? { T: 0.8, B: 0.62 } : { B: 0.72 };
    this.ringsEl.innerHTML = dolls.map(d => { const r = jw * (size[d.who] || 0.6); return `<ellipse cy="${j}" rx="${r}" ry="${r * 0.36}" fill="${this.world.sky.base}" stroke="${d.art.c.base}" stroke-width="15"/>`; }).join('');
  }
  // Behind whoever looks out of the bowl, or in front of him like a hat.
  setTopInFront(on) {
    if (this.topInFront === on) return;
    this.topInFront = on;
    this.el.insertBefore(this.lidEl, on ? this.seamEl : this.bowlEl);
  }

  // --- every frame ---
  step(now) {
    const { p } = this;
    for (const k in this.moves) {
      const m = this.moves[k];
      if (now < m.start) continue;
      m.from ??= p[k];
      const q = m.ms <= 0 ? 1 : Math.min(1, (now - m.start) / m.ms);
      p[k] = m.from + (m.goal - m.from) * m.curve(q);
      if (q === 1) { p[k] = m.goal; if (this.moves[k] === m) delete this.moves[k]; }
    }
    const add = { x: 0, y: 0, sx: 0, sy: 0, tilt: 0, spin: 0, lift: 0 };
    for (const c in this.kicks) {
      const { start, ms, shape } = this.kicks[c], q = Math.min(1, (now - start) / ms);
      if (q >= 1) { delete this.kicks[c]; continue; }
      const o = shape(q);
      for (const k in o) add[k] += o[k];
    }
    this.draw(now, add);
  }

  draw(now, add) {
    const { p, art: s } = this, k = this.scale;
    const breath = Math.sin(now / 420 + this.phase) * 0.011;
    const sx = k * (p.sx + add.sx - breath * 0.5), sy = k * (p.sy + add.sy + breath);
    const shiver = this.shivers ? Math.sin(now / 27 + this.phase) * 3 : 0;
    const x = p.x + add.x + shiver, y = (this.host ? p.depth : p.y) + add.y;
    const mid = -this.half[1];
    const turn = p.spin + add.spin, spin = turn ? ` rotate(${n2(turn)} 0 ${mid})` : '';
    put(this.el, 'transform', `translate(${n2(x)} ${n2(y)})${spin} rotate(${n2(p.tilt + add.tilt + (this.sway || 0))}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`);
    put(this.el, 'opacity', p.opacity.toFixed(2));
    const lift = Math.max(0, p.lift + add.lift), open = lift > 0.6 || this.layer;
    show(this.lidEl, !this.layer);
    show(this.bowlEl, open);
    show(this.slotEl, open);
    show(this.rimEl, open);
    show(this.seamEl, !open);
    if (!this.layer) {
      const back = open ? Math.max(0, Math.min(1.15, p.back)) : 0, pivot = s.j - s.h * 0.28 * (1 - Math.min(1, back));
      put(this.lidEl, 'transform', `translate(${n2(p.dx / k)} ${n2(-lift / k)}) rotate(${n2(p.rot)} 0 ${n2(pivot)})`);
      put(this.flatEl, 'transform', `translate(0 ${s.j}) scale(1 ${(1 - (1 - this.squash) * back).toFixed(3)}) translate(0 ${-s.j})`);
      put(this.faceEl, 'transform', `translate(${n2(p.faceX)} ${n2(p.faceY)})`);
      show(this.liningEl, back > 0.03);
      if (back > 0.03) put(this.liningEl, 'transform', `translate(0 ${s.j}) scale(1 ${(back * this.open / 0.36).toFixed(3)}) translate(0 ${-s.j})`);
      show(this.edgeEl, open && back < 0.6);
    }
    show(this.shadowEl, !this.host && this.shaded !== false);
    show(this.stickEl, p.stick > 0.02);
    if (p.stick > 0.02) put(this.stickEl, 'transform', `translate(0 -150) scale(${p.stick.toFixed(3)}) translate(0 150)`);
    const waves = this.shivers && !add.lift ? 1 : 0;
    show(this.wavesEl, !!waves);
    if (waves) put(this.wavesEl, 'transform', `translate(0 ${n2(Math.sin(now / 160 + this.phase) * 6)})`);
  }
}
