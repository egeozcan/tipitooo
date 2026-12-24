// A sign with one stroke on it. Once it is answered it wears the child's own line.
import { card } from './art-scenery.js';
import { signLine } from './guides.js';
import { humPitch } from './sounds.js';

const MARGIN = 24;

export class SignCard {
  constructor(kit, space, stroke, lane) {
    Object.assign(this, { kit, space, lane });
    this.points = signLine(stroke).points;
    this.sprite = kit.stage.add('', { scale: 0 }).back(); // behind the friend who holds it
    this.sprite.el.style.pointerEvents = 'none';
    this.shown = 1;
    this.stop = kit.onLayout(() => this.layout());
  }

  layout() {
    const { kit, space } = this;
    const [w, h] = (this.size = space.of([[150, 120], [120, 150]]));
    const stick = space.of([[-96, 0], [0, 96]]);
    this.sprite.art(card(kit, w, h, stick));
    this.sprite.set(space.toStage({ u: 1115, v: this.lane }));
    this.sprite.find('.tick').setAttribute('opacity', this.answered ? 1 : 0);
    const path = this.sprite.find('.stroke');
    if (this.answered) {
      path.setAttribute('stroke', kit.color.leaf.base);
      path.setAttribute('stroke-width', 11);
    }
    this.line = fit(this.points.map(space.toStage), w, h, this.answered ? 1.4 : 1);
    this.render(this.shown);
  }

  render(k) {
    this.shown = k;
    const n = Math.max(2, Math.round(this.line.length * k));
    this.sprite.find('.stroke').setAttribute('d', `M${this.line.slice(0, n).map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`);
  }

  unfold() { return this.sprite.to({ scale: 1 }, 320, 'back'); }
  fold() {
    this.stop();
    return this.sprite.to({ scale: 0 }, 260, 'in').then(() => this.sprite.remove());
  }

  // Draws the stroke afresh, humming its ups and downs.
  async draw(ms, silent) {
    const id = (this.drawing = {});
    if (!silent) this.sprite.pop();
    const hum = silent ? null : this.kit.steady({ type: 'triangle', pitch: 330, vol: 0.12 });
    await this.kit.tween(ms, k => {
      if (this.drawing !== id || this.sprite.removed) return;
      this.render(k);
      hum?.set({ pitch: humPitch(this.points[Math.min(this.points.length - 1, Math.floor(k * this.points.length))].v) });
    }, 'linear');
    hum?.stop();
  }

  // The child's line goes up on the sign, for good.
  answer(points) {
    this.answered = true;
    this.points = points;
    this.layout();
    this.draw(700, true);
    this.sprite.react(700, k => ({ y: -Math.abs(Math.sin(k * Math.PI * 2)) * 40 * (1 - k * 0.6), rot: Math.sin(k * Math.PI * 4) * 8 * (1 - k) }), 'settle');
    this.kit.sparkle(this.sprite.x, this.sprite.y, { n: 12 });
  }
}

// Fits a line into the sign; its swing may be stretched a little more, so loops stay open.
function fit(pts, w, h, stretch) {
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const room = [(w - MARGIN * 2) / (x1 - x0 || 1), (h - MARGIN * 2) / (y1 - y0 || 1)];
  const k = Math.min(...room);
  const kx = Math.min(room[0], k * stretch), ky = Math.min(room[1], k * stretch);
  return pts.map(p => ({ x: (p.x - (x0 + x1) / 2) * kx, y: (p.y - (y0 + y1) / 2) * ky }));
}
