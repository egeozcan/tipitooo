// The thick ribbon behind the boots, laid over the tops of the heads: the shape of the tune.
import { lerp, strip } from './shapes.js';

const THICK = 22, THIN = 8;
const STEPS = 8; // samples from one head to the next

export function makeTrail(world) {
  const { kit, groups } = world;
  const sprite = kit.stage.add(`<path class="r-shade" fill="${kit.color.sun.base}"/><path class="r-light" fill="${kit.color.sun.light}"/>`, { parent: groups.trail });
  const shade = sprite.find('.r-shade'), light = sprite.find('.r-light');
  const trail = {
    reach: 0, // 0 = llama 1's cloud, 1 = the first head, 2 = the second …
    flat: [], // flat[i]: the step to head i+1 was level, so the ribbon is thin there
    row: [], // the llamas it is laid over
    tune: null, // set once the tune is over: then it keeps its shape, whatever the heads do
    sprite,
    clear() {
      trail.reach = 0;
      trail.flat = [];
      trail.tune = null;
      sprite.set({ opacity: 1 });
      shade.setAttribute('d', '');
      light.setAttribute('d', '');
    },
    fade: ms => sprite.to({ opacity: 0 }, ms).then(trail.clear),
    step() {
      if (trail.reach > 0.05 && sprite.opacity > 0) draw();
    },
  };

  function draw() {
    const llamas = trail.row;
    const first = llamas[0];
    const { layout } = world;
    const over = 58 * first.scale();
    const heads = trail.tune
      ? trail.tune.map((note, i) => ({ x: layout.seatX({ n: trail.tune.length, i }), y: layout.headY(note) - over }))
      : llamas.map(l => ({ x: l.head.x, y: l.head.y - over }));
    const knots = [{ x: first.x() - 70 * first.scale(), y: world.layout.bodyY - 46 * first.scale() }, ...heads];
    const end = Math.min(trail.reach, heads.length);
    const n = Math.max(2, Math.ceil(end * STEPS));
    const pts = Array.from({ length: n + 1 }, (_, i) => along(knots, (end * i) / n));
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      Object.assign(p, { s: (end * i) / n, nx: -(b.y - a.y) / len, ny: (b.x - a.x) / len });
    });
    const s = first.scale();
    const half = at => {
      const i = Math.floor(at), k = at - i;
      const w = j => (trail.flat[j] ? THIN : THICK);
      const wide = lerp(w(i), w(i + 1), k < 0.75 ? 0 : (k - 0.75) * 2) * Math.min(1, 0.35 + at * 1.4);
      return (wide / 2) * s;
    };
    shade.setAttribute('d', strip(pts, q => -half(q), q => half(q) + 3 * s));
    light.setAttribute('d', strip(pts, q => -half(q), q => half(q) * 0.45));
  }
  return trail;
}

// A point on the soft curve through all knots (Catmull-Rom).
function along(knots, at) {
  const i = Math.min(knots.length - 2, Math.floor(at));
  const k = at - i;
  const b = knots[i], c = knots[i + 1], a = knots[i - 1] || b, d = knots[i + 2] || c;
  const mix = key => 0.5 * (2 * b[key] + (c[key] - a[key]) * k + (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * k * k + (3 * b[key] - a[key] - 3 * c[key] + d[key]) * k ** 3);
  return { x: mix('x'), y: mix('y') };
}
