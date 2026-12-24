// The bubbles a friend leaves behind on the way: they show the stroke and burst under the phone.
import { guideBubble } from './art-things.js';

const GAP = 60;

// From the tip along a guide, for the hint hand: even steps from corner to corner.
export function handPath(space, tip, guide, from = 0) {
  const pts = [tip];
  let last = from;
  guide.points.forEach((p, i) => {
    if (p.at <= from || (!p.corner && i < guide.points.length - 1)) return;
    const n = Math.ceil((p.at - last) / space.handStep());
    for (let k = 1; k <= n; k++) pts.push(guide.pointAt(last + ((p.at - last) * k) / n));
    last = p.at;
  });
  return pts.map(space.toStage);
}

export class Trail {
  // big: larger bubbles for a child who asked twice. onPoke(pt): the bubbles were jabbed at.
  constructor(kit, space, guide, { big = 1, onPoke } = {}) {
    Object.assign(this, { kit, space, guide, big });
    this.reached = 0;
    this.reachR = guide.kind === 'loop' ? 62 : 78;
    this.touch = kit.stage.add('<path class="reach" fill="none" stroke="transparent" stroke-width="130" stroke-linecap="round" stroke-linejoin="round"/>');
    this.poke = kit.tap(this.touch, pt => { this.pokeAt(pt); onPoke?.(pt); });
    const n = Math.floor((guide.length - 50) / GAP);
    this.bubbles = Array.from({ length: n }, (_, i) => {
      const at = 70 + i * GAP;
      const sprite = kit.stage.add(guideBubble(kit, 22), { scale: 0 });
      sprite.el.style.pointerEvents = 'none';
      return { at, sprite, spot: guide.pointAt(at), popped: false, shown: false };
    });
    this.stops = [kit.onLayout(() => this.layout()), kit.frame((dt, t) => this.frame(t))];
  }

  layout() {
    const { space, guide } = this;
    this.touch.find('.reach').setAttribute('d', guide.points.map((p, i) => {
      const { x, y } = space.toStage(p);
      return `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`;
    }).join(''));
    for (const b of this.bubbles) b.sprite.set(space.toStage(b.spot));
  }

  // Bubbles appear behind the swimming friend.
  showUpTo(distance) {
    if (this.gone) return;
    for (const b of this.bubbles) {
      if (b.shown || b.at > distance) continue;
      b.shown = true;
      if (!b.popped) b.sprite.to({ scale: this.big }, 260, 'back');
    }
  }

  // The next three bubbles swell in turn: this way!
  frame(t) {
    const next = this.bubbles.filter(b => b.shown && !b.popped && !b.busy && b.at > this.reached - 30);
    const turn = Math.floor(t / 300) % 4;
    next.forEach((b, i) => {
      const k = i === turn && i < 3 ? Math.sin(Math.PI * ((t % 300) / 300)) : 0;
      if (!k && !b.swollen) return;
      b.swollen = k > 0;
      b.sprite.idle.sx = b.sprite.idle.sy = 1 + 0.42 * k;
      b.sprite.render();
    });
  }

  // The phone is at `tip`. Returns how many bubbles burst.
  pass(tip) {
    this.advance(tip);
    let burst = 0;
    for (const b of this.bubbles) {
      if (b.popped || Math.hypot(b.spot.u - tip.u, b.spot.v - tip.v) > this.reachR) continue;
      b.popped = true;
      burst++;
      this.burst(b);
    }
    return burst;
  }

  burst(b) {
    const { kit, guide } = this;
    kit.sfx('bubble', { pitch: 0.8 + 0.8 * (b.at / guide.length), vol: 0.6 });
    if (!b.shown) return;
    kit.sparkle(b.sprite.x, b.sprite.y, { color: '#ffffff', n: 4 });
    b.sprite.to({ scale: this.big * 1.7, opacity: 0 }, 130).then(() => b.sprite.remove());
  }

  // A finger on the bubbles: the nearest one pops and grows back.
  pokeAt(pt) {
    let best = null, bestD = Infinity;
    for (const b of this.bubbles) {
      const d = Math.hypot(b.sprite.x - pt.x, b.sprite.y - pt.y);
      if (!b.popped && b.shown && d < bestD) { best = b; bestD = d; }
    }
    this.kit.sfx('bubble', { pitch: this.kit.rand(0.9, 1.5) });
    if (!best) return this.kit.ring(pt.x, pt.y);
    this.kit.sparkle(best.sprite.x, best.sprite.y, { color: '#ffffff', n: 5 });
    best.busy = true;
    best.sprite.set({ scale: 0 });
    best.sprite.to({ scale: this.big }, 300, 'back').then(() => { best.busy = false; });
  }

  // How far along the guide the phone has come: the nearest point a short way ahead, so loops can't be skipped.
  advance(tip) {
    let bestD = 90;
    for (const p of this.guide.points) {
      if (p.at < this.reached || p.at > this.reached + 160) continue;
      const d = Math.hypot(p.u - tip.u, p.v - tip.v);
      if (d < bestD) { bestD = d; this.best = p.at; }
    }
    if (bestD < 90) this.reached = this.best;
  }

  // The nearest point of the guide a little ahead, to draw a shaky hand towards it.
  nearestAhead(goal, look = 150) {
    let best = null, bestD = 170;
    for (const p of this.guide.points) {
      if (p.at < this.reached || p.at > this.reached + look) continue;
      const d = Math.hypot(p.u - goal.u, p.v - goal.v);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  // What is left to draw, from the tip on, as a path for the hint hand.
  rest(tip) {
    return handPath(this.space, tip, this.guide, this.reached);
  }

  remove() {
    this.gone = true;
    this.stops.forEach(stop => stop());
    this.poke.off();
    this.touch.remove();
    for (const b of this.bubbles) if (!b.popped && !b.sprite.removed) b.sprite.to({ scale: 0 }, 180).then(() => b.sprite.remove());
  }
}
