// Bruno: where his head is, what his face does, and the rubber lips on their tube.
import { CHEEKS, CORK, MOUTH, brunoBrows, brunoEyes, brunoSvg, corkSvg, hoofSvg, lipsSvg, shouldersSvg } from './art-bruno.js';
import { jarSvg, printSvg } from './art-print.js';
import { boardSvg } from './art-barn.js';
import { add, clamp, dough, ease, f1, lerp, turn } from './shapes.js';

export class Bruno {
  constructor(world) {
    const { kit } = world, { stage } = kit;
    Object.assign(this, { world, kit, mood: 'open', look: [0, 0], brow: -0.25, browNow: 9, ear: 0, earGoal: 0, blush: 0, jammy: true, flap: 0, puff: 0, cheeks: 0, jar: 1, busy: false });
    const rest = world.L.bruno;
    this.p = { x: rest.x, y: rest.y, rot: 0, scale: rest.scale, dip: 0 };
    this.tip = { k: 0, x: 0, y: 0 }; // the lips: 0 at the muzzle, 1 at the target
    this.target = null; // () => point, while they are out
    this.lag = null;
    this.shoulders = stage.add(shouldersSvg(kit), { layer: 'back' });
    this.board = stage.add('', { layer: 'back' });
    this.jarSprite = stage.add(`<path class="cord" fill="none" stroke="${kit.mix(kit.color.sand.shade, kit.color.cocoa.base, 0.35)}" stroke-width="9" stroke-linecap="round"/><g class="glass">${jarSvg(kit)}</g>`, { layer: 'back' });
    this.head = stage.add(brunoSvg(kit), { layer: 'back' });
    this.tube = stage.add('<path class="tube"/><path class="shade" opacity=".5"/>', { layer: 'front' });
    this.lips = stage.add('<g class="roll"></g>', { layer: 'front' });
    this.tubeEl = this.tube.find('.tube');
    this.tubeShade = this.tube.find('.shade');
    this.roll = this.lips.find('.roll');
    this.jam = this.jarSprite.find('.jam');
    this.ears = this.head.findAll('.ear');
    this.jamShown = 1;
    this.setLips(true);
    this.setFace('open');
    this.setBrow(-0.25);
    kit.stage.onLayout(() => {
      this.board.art(boardSvg(kit, world.L));
      if (!this.world.onGlass) { const r = this.world.L.bruno; world.glide(this.p, { x: r.x, y: r.y, scale: r.scale, rot: 0 }, 0); }
    });
  }

  setLips(jammy) {
    this.jammy = jammy;
    this.roll.innerHTML = lipsSvg(this.kit, jammy);
    this.head.find('.jammy').setAttribute('opacity', jammy ? 1 : 0.25);
    const { color, mix } = this.kit;
    // Only the rolls are full of jam; the tube is Bruno's own skin.
    this.tubeEl.setAttribute('fill', mix(color.cocoa.light, color.sand.base, 0.3));
    this.tubeShade.setAttribute('fill', color.cocoa.base);
  }
  setFace(mood, look = [0, 0]) {
    const key = mood + look;
    if (key === this.faceKey) return;
    this.faceKey = key;
    this.mood = mood;
    this.head.find('.eyes').innerHTML = brunoEyes(this.kit, mood, look);
  }
  lookAt(p, mood = 'open') {
    const dx = p.x - this.p.x, dy = p.y - this.p.y, d = Math.hypot(dx, dy) || 1;
    this.setFace(mood, [Math.round((dx / d) * 4) / 4 * 1.2, Math.round((dy / d) * 4) / 4 * 1.2]);
  }
  setBrow(v) {
    if (v === this.browNow) return;
    this.browNow = v;
    this.head.find('.brows').innerHTML = brunoBrows(this.kit, v);
  }

  local(q) { return add({ x: this.p.x, y: this.p.y + this.p.dip }, turn(q, this.p.rot, this.p.scale)); }
  mouth() { return this.local(MOUTH); }
  cheek(i) { return this.local(CHEEKS[i]); }
  setPrint(i) {
    const g = this.world.svg('g'), q = CHEEKS[i];
    g.innerHTML = `<g transform="translate(${q.x} ${q.y}) rotate(${q.rot * -1})"><g class="mark" transform="scale(1.08)">${printSvg(this.kit)}</g></g>`;
    this.head.find('.prints').append(g);
  }

  goTo(goal, ms, easing = 'inOut') { return this.world.glide(this.p, goal, ms, easing); }
  goHome(ms = 320) { const r = this.world.L.bruno; return this.goTo({ x: r.x, y: r.y, rot: 0 }, ms); }

  // Sends the lips out to a (moving) point.
  reach(target, ms) {
    this.target = target;
    this.tip.k = 0;
    return this.world.glide(this.tip, { k: 1 }, ms, 'out');
  }
  retract(ms = 130) {
    this.flap = 1;
    this.world.glide(this, { flap: 0 }, 260, 'linear');
    return this.world.glide(this.tip, { k: 0 }, ms, 'back').then(() => { if (this.tip.k === 0) this.target = null; });
  }

  hoof(on, ms = 200, x = -118, y = 96) {
    const el = this.head.find('.hoof');
    if (!el.firstChild) el.innerHTML = hoofSvg(this.kit);
    this.hoofAt ||= { k: 0 };
    this.hoofAt.x = x; this.hoofAt.y = y;
    return this.world.glide(this.hoofAt, { k: on ? 1 : 0 }, ms, 'back');
  }

  popCorks() {
    const { kit } = this;
    this.head.findAll('.cork').forEach((el, i) => {
      const side = i ? 1 : -1, from = this.local({ x: CORK.x * side, y: CORK.y });
      el.remove();
      const c = kit.stage.add(corkSvg(kit), { ...from, scale: this.p.scale, layer: 'fx' });
      const vx = side * kit.rand(260, 420), vy = -1050;
      kit.tween(1500, k => { const s = k * 1.5; c.set({ x: from.x + vx * s, y: from.y + vy * s + 1300 * s * s, rot: side * 900 * k }); }, 'linear').then(() => c.remove());
      kit.puff(from.x, from.y, { n: 6 });
    });
    kit.sfx('ding', { pitch: 1.5, vol: 0.3 });
  }

  // The small quick tongue that keeps his nose clean.
  flick() {
    const { kit } = this, { color } = kit;
    const m = this.local({ x: 0, y: 92 });
    const s = kit.stage.add(`<path d="M-30 10V-60Q-30-94 0-94Q30-94 30-60V10Z" fill="${color.coral.light}"/><path d="M0-6V-62" stroke="${color.coral.base}" stroke-width="6" stroke-linecap="round"/>`, { ...m, layer: 'front', scale: 0 });
    this.world.sound.lick();
    kit.tween(420, k => { const a = Math.sin(Math.PI * k); s.set({ scale: 0.95 * this.p.scale, rot: -26 + 52 * k }); s.el.setAttribute('transform', `translate(${f1(m.x)} ${f1(m.y)}) rotate(${f1(-26 + 52 * k)}) scale(${this.p.scale} ${f1(a * this.p.scale * 10) / 10 || 0.01})`); }, 'linear').then(() => s.remove());
  }

  step(dt, t) {
    const { p, world } = this, { L, kit } = world;
    this.t = t;
    const breath = Math.sin(t / 700);
    p.dip = world.onGlass ? 0 : 2.4 * breath;
    this.head.set({ x: p.x, y: p.y + p.dip, rot: p.rot, scale: p.scale });
    const rest = L.bruno;
    this.shoulders.set({ x: lerp(rest.x, p.x, 0.45), y: rest.y + 100 * rest.scale + breath * 2 + (p.y - rest.y) * 0.3, scale: L.portrait ? 0.95 : 1 });
    if (this.bulk !== undefined) this.shoulders.set({ x: p.x, y: p.y + 236 * p.scale + 700 * (1 - this.bulk), scale: 1.35 });
    this.ear += (this.earGoal - this.ear) * ease(dt, 160);
    this.ears.forEach(e => e.setAttribute('transform', `rotate(${f1(-this.ear * 38 + 2 * breath)})`));
    this.head.find('.blush').setAttribute('opacity', (this.blush * 0.5).toFixed(2));
    if (this.hoofAt) {
      const h = this.hoofAt, el = this.head.find('.hoof');
      el.setAttribute('opacity', h.k > 0.02 ? '1' : '0');
      el.setAttribute('transform', `translate(${h.x} ${f1(h.y + 230 * (1 - h.k))}) rotate(${h.x < 0 ? 12 : -12})`);
    }
    // the jar on its cord
    const side = this.jarSide || 1;
    this.jarX = (this.jarX ?? side) + (side - (this.jarX ?? side)) * ease(dt, 260);
    const neck = this.local({ x: this.jarX * 96, y: -30 }), j = this.jarAt ||= { rot: 0, x: 0, y: 0 };
    const hang = this.local({ x: this.jarX * 172, y: 88 });
    const swing = clamp(((this.lastHang?.x ?? hang.x) - hang.x) * 1.4, -24, 24);
    this.lastHang = hang;
    this.jarSwing = (this.jarSwing || 0) + (swing - (this.jarSwing || 0)) * ease(dt, 220);
    const jx = hang.x + j.x, jy = hang.y + j.y;
    this.jarSprite.find('.glass').setAttribute('transform', `translate(${f1(jx)} ${f1(jy)}) rotate(${f1(this.jarSwing + j.rot)}) scale(${(0.9 * p.scale).toFixed(3)})`);
    this.jarSprite.find('.cord').setAttribute('d', `M${f1(neck.x)} ${f1(neck.y)}Q${f1(lerp(neck.x, jx, 0.3))} ${f1(jy - 50)} ${f1(jx)} ${f1(jy - 42 * p.scale)}`);
    this.jamShown += (this.jar - this.jamShown) * ease(dt, 500);
    this.jam.setAttribute('transform', `translate(0 ${f1(74 * (1 - this.jamShown))})`);
    this.drawLips(dt, t);
  }

  drawLips(dt, t) {
    const { p, tip } = this;
    const m = this.mouth();
    const base = this.lag ||= { ...m };
    const e = ease(dt, 90);
    base.x += (m.x - base.x) * e; base.y += (m.y - base.y) * e;
    if (Math.hypot(m.x - base.x, m.y - base.y) > 60) { base.x = m.x; base.y = m.y; }
    const to = this.target ? this.target() : base;
    const at = { x: lerp(base.x, to.x, tip.k), y: lerp(base.y, to.y, tip.k) };
    this.tipAt = at;
    const dx = at.x - m.x, dy = at.y - m.y, len = Math.hypot(dx, dy);
    const out = len > 34;
    this.tube.el.setAttribute('display', out ? '' : 'none');
    if (out) {
      const w = 74 * Math.sqrt(190 / Math.max(190, len)) * p.scale;
      const lagging = base.x - m.x;
      const c1 = { x: m.x + dx * 0.15 + lagging, y: m.y + dy * 0.45 }, c2 = { x: m.x + dx * 0.62 + lagging * 2, y: m.y + dy * 0.6 };
      const width = k => w * (1 + 0.35 * Math.max(0, 1 - k * 3.5) * Math.min(1, len / 200));
      this.tubeEl.setAttribute('d', dough(m, c1, c2, at, width));
      this.tubeShade.setAttribute('d', dough({ x: m.x + w * 0.26, y: m.y }, { x: c1.x + w * 0.26, y: c1.y }, { x: c2.x + w * 0.26, y: c2.y }, { x: at.x + w * 0.26, y: at.y }, k => width(k) * 0.42));
    }
    const angle = out ? clamp((Math.atan2(dy, dx) * 180) / Math.PI - 90, -70, 70) * Math.min(1, len / 160) : p.rot;
    const flutter = this.flap > 0 ? Math.sin(t / 14) * this.flap * 0.4 : 0;
    const round = this.puff;
    this.lips.set({ x: at.x, y: at.y });
    this.roll.setAttribute('transform', `rotate(${f1(angle + (this.lipTurn || 0))}) scale(${(p.scale * (1 - 0.28 * round) * (this.fat || 1)).toFixed(3)} ${(p.scale * (1 + 0.3 * round + flutter) * (this.fat || 1)).toFixed(3)})`);
  }
}
