// Ripples on the water: a small pool of rings, each one a spot in the puddle.
import { spot } from './paint.js';

const POOL = 18;

export function createRings(kit, space) {
  const sprite = kit.stage.add(spot(0, 0, 1, 1, 'none', 'stroke="#fff" opacity="0"').repeat(POOL), { layer: 'back' });
  const rings = [...sprite.artEl.children].map(el => ({ el, age: Infinity, ms: 0 }));

  kit.frame(dt => {
    for (const r of rings) {
      if (r.age >= r.ms) continue;
      r.age += dt;
      const k = Math.max(0, r.age / r.ms);
      const p = space.toStage(r.at);
      const w = 10 + (r.size - 10) * (1 - (1 - k) ** 2);
      r.el.setAttribute('cx', p.x.toFixed(1));
      r.el.setAttribute('cy', p.y.toFixed(1));
      r.el.setAttribute('rx', w.toFixed(1));
      r.el.setAttribute('ry', (w * 0.55).toFixed(1));
      r.el.setAttribute('stroke-width', (9 * (1 - k) + 1).toFixed(1));
      r.el.setAttribute('opacity', r.age < 0 || k >= 1 ? 0 : (r.strength * (1 - k)).toFixed(2));
    }
  });

  return {
    // On top of whatever water was added since.
    surface: () => sprite.front(),
    // `at` is in puddle space; `delay` lets a second ring follow the first.
    drop(at, { size = 60, ms = 700, strength = 0.8, delay = 0 } = {}) {
      const free = rings.find(r => !(r.age < r.ms)) || rings.reduce((a, b) => (b.age / b.ms > a.age / a.ms ? b : a));
      Object.assign(free, { at: { ...at }, size, ms, strength, age: -delay });
    },
  };
}
