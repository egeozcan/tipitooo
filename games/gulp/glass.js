// The glass: bands that fill from the bottom, layers as firm as pudding, and the straw.
// It only draws. Who may land where is decided in recipe.js.
import { append, line, move, show, OFFSTAGE } from './shapes.js';
import { snackArt } from './snack-art.js';
import { lerp } from './motion.js';

const FOOT = 20;
const RIM = 30;

export class Glass {
  constructor(kit, spot, { count = 1, width = 180, band = 92 } = {}) {
    Object.assign(this, { kit, spot, width, band, count, layers: [], glow: [], lit: [], squeeze: 0 });
    this.straw = new Straw(kit, this);
    this.sprite = kit.stage.add(this.markup(), { layer: 'front', x: OFFSTAGE });
    this.parts = Object.fromEntries(['body', 'inside', 'slots', 'layers', 'shine', 'edge', 'foot'].map(n => [n, this.sprite.find(`.g-${n}`)]));
    kit.frame((dt, t) => this.render(dt, t));
  }

  markup() {
    const { color } = this.kit;
    return `<ellipse cx="6" cy="0" rx="${this.width * 0.62}" ry="13" fill="${color.ink.base}" opacity=".2"/>
      <clipPath id="gulp-glass-${this.width}"><path class="g-inside"/></clipPath>
      <path class="g-body" fill="${color.lagoon.light}" opacity=".34"/>
      <g class="g-slots"></g>
      <g clip-path="url(#gulp-glass-${this.width})"><g class="g-layers"></g></g>
      <path class="g-shine" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".75"/>
      <path class="g-edge" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>
      <path class="g-foot" fill="#fff" opacity=".95"/>`;
  }

  get height() { return this.count * this.band + FOOT + RIM; }
  top() { const s = this.spot(); return { x: s.x, y: s.y - this.height }; }
  middleOf(i) { const s = this.spot(); return { x: s.x, y: s.y - FOOT - (i + 0.5) * this.band }; }

  // Half the glass's width at a height above its base: it opens a little towards the rim.
  half(h) { return (this.width / 2) * lerp(0.86, 1.02, Math.min(1, h / (this.band * 3))); }

  grow(count, ms = 500) {
    const from = this.count;
    return this.kit.tween(ms, k => { this.count = lerp(from, count, k); }, 'back');
  }

  add(snack, slot) {
    const { kit } = this;
    const el = append(this.parts.layers, `<g><path class="l-fill" fill="url(#gulp-fill-${snack})"/><path class="l-shade" fill="${kit.color.ink.base}" opacity=".13"/>${line('', '#fff', 5, 'class="l-top" opacity=".55"')}<g class="l-mini">${snackArt(kit, snack)}</g></g>`);
    const layer = { snack, slot, y: slot, fill: 1, sx: 1, sy: 1, jig: 0, hop: 0, el };
    this.layers.push(layer);
    return layer;
  }

  // Is there still something in this band? The straw needs a moment to empty it.
  holds(slot) { return this.layers.some(l => l.slot === slot); }

  // Lands: spreads flat, bounces back, three wobbles.
  plop(layer) {
    this.squeeze = 1;
    this.kit.tween(450, k => { this.squeeze = 1 - k; });
    return this.kit.tween(620, (_, k) => {
      const swing = Math.cos(k * Math.PI * 6) * (1 - k) ** 1.6;
      layer.sy = 1 - 0.32 * swing;
      layer.sx = 1 + 0.2 * swing;
      layer.jig = (1 - k) * 9;
    }, 'linear');
  }

  jump(layer, height = 26, ms = 360) {
    return this.kit.tween(ms, (_, k) => {
      layer.hop = Math.sin(Math.PI * k) * height;
      layer.jig = (1 - k) * 8;
      layer.sy = 1 + Math.sin(Math.PI * 2 * k) * 0.12;
    }, 'linear');
  }

  quiver(ms = 600) {
    this.layers.forEach(l => this.kit.tween(ms, k => { l.jig = Math.max(l.jig * (1 - k), (1 - k) * 4); }, 'linear'));
  }

  drain(layer, ms) {
    return this.kit.tween(ms, k => { layer.fill = 1 - k; layer.jig = 5 * (1 - k); }, 'inOut').then(() => this.drop(layer));
  }

  slideTo(layer, slot, ms = 420) {
    const from = layer.y;
    layer.slot = slot;
    return this.kit.tween(ms, k => { layer.y = lerp(from, slot, k); layer.jig = 6 * (1 - k); }, 'bounce');
  }

  drop(layer) {
    layer.el.remove();
    this.layers = this.layers.filter(l => l !== layer);
  }

  render(dt, t) {
    const { parts, sprite } = this;
    const { x, y } = this.spot();
    sprite.set({ x, y });
    if (this.drawnCount !== this.count || this.squeeze > 0 || this.wasSqueezed) this.outline();
    this.wasSqueezed = this.squeeze > 0;
    this.slots(dt, t);
    this.layers.forEach((l, i) => this.renderLayer(l, t + i * 170));
    show(sprite.el, this.count > 0.05);
    parts.layers.setAttribute('transform', '');
  }

  outline() {
    const { parts } = this;
    const h = this.height, bulge = Math.sin(this.squeeze * Math.PI * 3) * this.squeeze * 5;
    const b = this.half(0), m = this.half(h * 0.5) + bulge, w = this.half(h);
    this.drawnCount = this.count;
    const sides = `M${-w} ${-h}Q${-m} ${-h * 0.5} ${-b} ${-16}Q${-b + 1} ${-3} ${-b + 16} -2H${b - 16}Q${b - 1} -3 ${b} -16Q${m} ${-h * 0.5} ${w} ${-h}`;
    parts.body.setAttribute('d', `${sides}Z`);
    parts.inside.setAttribute('d', `${sides}V-1200H${-w}Z`);
    parts.edge.setAttribute('d', sides);
    parts.foot.setAttribute('d', `M${-b} -18H${b}Q${b} 0 ${b - 18} 0H${-b + 18}Q${-b} 0 ${-b} -18Z`);
    parts.shine.setAttribute('d', `M${w - 24} ${-h + 26}Q${m - 25} ${-h * 0.6} ${m - 27} ${-h * 0.45}M${b - 27} ${-h * 0.34}V${-h * 0.3}`);
  }

  // Empty bands show as dashed beds; the one that is waiting glows.
  slots(dt, t) {
    const { color } = this.kit;
    const n = Math.ceil(this.count - 0.01);
    const { slots } = this.parts;
    while (slots.children.length < n) {
      slots.insertAdjacentHTML('beforeend', `<g><rect rx="24" fill="${color.sun.light}"/><rect rx="24" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="15 13" stroke-linecap="round"/></g>`);
      this.glow.push(0);
    }
    [...slots.children].forEach((bed, i) => {
      const target = this.lit[i] || 0;
      this.glow[i] += (target - this.glow[i]) * (1 - Math.exp(-dt / 90));
      const beat = Math.sin(t / 190), pulse = this.glow[i] * (0.86 + 0.14 * beat);
      const w = this.half(i * this.band + 40) * 2 - 34, h = this.band - 16;
      const grow = 1 + this.glow[i] * (0.02 + beat * 0.03);
      move(bed, 0, -FOOT - (i + 0.5) * this.band, 0, grow);
      for (const r of bed.children) {
        for (const [k, v] of [['x', -w / 2], ['y', -h / 2], ['width', w], ['height', h]]) r.setAttribute(k, v);
      }
      bed.firstChild.setAttribute('opacity', pulse.toFixed(2));
      bed.lastChild.setAttribute('opacity', (0.45 + pulse * 0.55).toFixed(2));
      show(bed, i < n);
    });
  }

  renderLayer(l, t) {
    const w = this.width * 0.56, h = this.band * l.fill * l.sy;
    const a = 3 + l.jig, p = t / (l.jig > 1 ? 70 : 420);
    const crest = i => (-h + Math.sin(p + i * 2.1) * a * Math.min(1, l.fill * 3)).toFixed(1);
    const wave = `C${-w * 0.7} ${crest(1)} ${-w * 0.35} ${crest(2)} 0 ${crest(3)}S${w * 0.6} ${crest(4)} ${w} ${crest(5)}`;
    const [fill, shade, top, mini] = l.el.children;
    fill.setAttribute('d', `M${-w} ${crest(0)}${wave}V3H${-w}Z`);
    shade.setAttribute('d', `M${w * 0.42} ${-h - 14}C${w * 0.5} ${-h * 0.4} ${w * 0.2} ${-4} ${-w * 0.5} 3H${w}V${-h - 14}Z`);
    top.setAttribute('d', `M${-w} ${crest(0)}${wave}`);
    move(mini, Math.sin(t / 700) * 6, -h * 0.5 + 28 * l.fill + Math.sin(t / 380) * 2.5, Math.sin(t / 520) * 7, 0.52 * Math.min(1, l.fill * 1.4));
    move(l.el, 0, -FOOT - l.y * this.band - l.hop, 0, l.sx, 1);
  }
}

// The straw rests curled up like a party blower and rolls out to wherever his beak is.
class Straw {
  constructor(kit, glass) {
    this.kit = kit;
    this.glass = glass;
    this.out = 0; // 0 curled up, 1 in his beak
    this.sniff = 0; // reaches out for the shelf
    this.twitch = 0; // and sniffs
    this.wag = 0; // cannot wait
    this.blob = null;
    this.target = () => ({ x: 0, y: 0 });
    const { color } = kit;
    this.sprite = kit.stage.add(`${line('', color.ink.base, 22, 'class="s-dark" opacity=".12"')}${line('', '#fff', 17, 'class="s-white"')}${line('', color.coral.base, 17, 'class="s-stripes" stroke-dasharray="15 15" style="stroke-linecap:butt"')}<g class="s-blob" display="none"><circle r="19"/><circle r="6" cx="-6" cy="-7" fill="#fff" opacity=".7"/></g>`, { layer: 'front' });
    this.sprite.el.setAttribute('pointer-events', 'none');
    this.paths = ['s-dark', 's-white', 's-stripes'].map(c => this.sprite.find(`.${c}`));
    this.blobEl = this.sprite.find('.s-blob');
    kit.frame((dt, t) => this.render(t));
  }

  points(t) {
    const { glass, sniff } = this;
    const base = glass.spot(), top = glass.top(), [sx, sy] = base.sniff || [104, -34];
    const out = Math.max(0, this.out);
    const rest = {
      x: top.x + lerp(104, sx, sniff) + Math.sin(t / 45) * 11 * this.wag + this.twitch * 7,
      y: top.y + lerp(-34, sy, sniff) + Math.sin(t / 600) * 3 - this.twitch * 5,
    };
    const goal = this.target();
    const tip = { x: lerp(rest.x, goal.x, out), y: lerp(rest.y, goal.y, out) };
    const p0 = { x: top.x + 44, y: top.y - 22 };
    const p1 = { x: top.x + 60, y: top.y - lerp(105, 190, out) };
    const p2 = { x: tip.x - lerp(10, 130, out), y: tip.y - lerp(78, 80, out) };
    const pts = [{ x: base.x + 24, y: base.y - 30 }];
    for (let i = 0; i <= 26; i++) {
      const k = i / 26, q = 1 - k;
      pts.push({
        x: q ** 3 * p0.x + 3 * q * q * k * p1.x + 3 * q * k * k * p2.x + k ** 3 * tip.x,
        y: q ** 3 * p0.y + 3 * q * q * k * p1.y + 3 * q * k * k * p2.y + k ** 3 * tip.y,
      });
    }
    // What has not rolled out yet is a coil hanging on the tip.
    const r = 25 * (1 - out) * (1 - sniff * 0.35 + this.twitch * 0.22);
    if (r > 1) {
      for (let i = 1; i <= 22; i++) {
        const a = (i / 22) * Math.PI * 3.1, q = r * (1 - i / 30);
        pts.push({ x: tip.x - r + Math.cos(a) * q, y: tip.y + Math.sin(a) * q });
      }
    }
    return pts;
  }

  render(t) {
    show(this.sprite.el, this.glass.count > 0.05);
    const pts = this.points(t);
    const d = `M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`;
    this.paths.forEach(p => p.setAttribute('d', d));
    show(this.blobEl, this.blob !== null);
    if (this.blob !== null) {
      const at = this.blob * 26 + 1, i = Math.min(26, Math.floor(at)), k = at - i;
      const a = pts[i], b = pts[i + 1] || a;
      move(this.blobEl, lerp(a.x, b.x, k), lerp(a.y, b.y, k), 0, 1 + Math.sin(t / 40) * 0.12);
    }
  }

  // Rolls out, sends one mouthful along, and leaves the straw in his beak.
  async drink(color, target, ms) {
    this.target = target;
    this.blobEl.firstChild.setAttribute('fill', color);
    const roll = this.kit.tween(ms * 0.36, k => { this.out = k; }, 'back');
    await this.kit.wait(ms * 0.24);
    this.blob = 0;
    await this.kit.tween(ms * 0.76, k => { this.blob = k; }, 'inOut');
    this.blob = null;
    await roll;
  }

  // Over to the snacks, sniff sniff, and back up: put something in me!
  dip(ms = 700) {
    return this.kit.tween(ms, (_, k) => {
      const near = Math.min(1, k / 0.34, (1 - k) / 0.3);
      this.sniff = near * near * (3 - 2 * near);
      this.twitch = Math.max(0, Math.sin(Math.min(1, Math.max(0, (k - 0.3) / 0.42)) * Math.PI * 4));
    }, 'linear');
  }

  beg() { return this.kit.tween(900, k => { this.wag = 1 - k; }, 'linear'); }

  remove() { this.sprite.remove(); }

  rollUp(ms = 260) {
    return this.kit.tween(ms, k => { this.out = 1 - k; }, 'inOut');
  }
}
