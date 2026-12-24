// The clothesline is made of rubber. Every pull is a "tug": a point on the rope and how far it is from its resting place.
// The rope's shape is worked out from the tugs, so it can never blow up.
import { clamp, lerp } from './shapes.js';

const SAG = 28;
const SAMPLES = 24;
const STEP = 8; // ms; tests run at three times the speed, so springs are always stepped finely
const SPRINGS = {
  free: { k: 576, c: 4.8 }, // the bare rope
  laden: { k: 240, c: 8.5 }, // with a garment riding on it
  soft: { k: 420, c: 9 }, // a pluck
};
const REST = 1.5;

const tent = (s, { s: at, half }) => {
  const from = at - half, to = at + half;
  if (s < from) return s / from;
  if (s > to) return (1 - s) / (1 - to);
  return 1;
};

export function createRopes(world) {
  const { kit } = world;
  const { color, mix } = kit;
  const base = mix(color.coral.shade, color.cocoa.base, 0.3);
  const art = kit.stage.add('<g class="ropes" fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"></g>', { layer: 'back' });
  let ropes = [];

  function lay(layout) {
    ropes = layout.ropes.map(({ a, b }) => ({ a, b, length: Math.hypot(b.x - a.x, b.y - a.y), sag: SAG, tugs: [] }));
    art.find('.ropes').innerHTML = ropes.map(() =>
      `<path class="rope" stroke="${base}"/><path class="shine" stroke="${color.coral.light}" transform="translate(0 -2)"/>`).join('');
    ropes.forEach((rope, i) => {
      rope.line = art.findAll('.rope')[i];
      rope.shine = art.findAll('.shine')[i];
    });
  }

  const resting = (r, s) => {
    const { a, b, sag } = ropes[r];
    return { x: lerp(a.x, b.x, s), y: lerp(a.y, b.y, s) + sag * Math.sin(Math.PI * s) };
  };

  // Where the rope is at s, leaving out one tug if asked.
  function at(r, s, except) {
    const p = resting(r, s);
    for (const tug of ropes[r].tugs) {
      if (tug === except) continue;
      const k = tent(s, tug);
      p.x += tug.x * k;
      p.y += tug.y * k;
    }
    return p;
  }

  function slope(r, s) {
    const p = at(r, clamp(s - 0.02, 0, 1)), q = at(r, clamp(s + 0.02, 0, 1));
    return (q.y - p.y) / Math.max(20, Math.hypot(q.x - p.x, 0));
  }

  function pull(r, s, { x = 0, y = 0, half = 45, spring = 'laden', held = false } = {}) {
    const tug = slide({ r, wide: half, x, y, vx: 0, vy: 0, spring, held }, s);
    ropes[r].tugs.push(tug);
    return tug;
  }

  // Moves a tug along its rope.
  function slide(tug, s) {
    tug.s = clamp(s, 0.03, 0.97);
    tug.half = Math.max(0.002, Math.min(tug.wide / ropes[tug.r].length, s - 0.01, 0.99 - s));
    return tug;
  }

  function release(tug, spring, limit = Infinity) {
    const size = Math.hypot(tug.x, tug.y);
    const k = size > limit ? limit / size : 1;
    Object.assign(tug, { held: false, spring, x: tug.x * k, y: tug.y * k, vx: 0, vy: 0 });
  }

  function pluck(r, s, depth = 45) {
    pull(r, s, { y: depth, half: 4, spring: 'soft' });
  }

  function step(dt) {
    for (const rope of ropes) {
      for (let left = dt; left > 0; left -= STEP) {
        const h = Math.min(STEP, left) / 1000;
        for (const tug of rope.tugs) {
          if (tug.held) continue;
          const { k, c } = SPRINGS[tug.spring];
          tug.vx += (-k * tug.x - c * tug.vx) * h;
          tug.vy += (-k * tug.y - c * tug.vy) * h;
          tug.x += tug.vx * h;
          tug.y += tug.vy * h;
        }
      }
      rope.tugs = rope.tugs.filter(t => t.held || t.owner || Math.abs(t.x) + Math.abs(t.y) + (Math.abs(t.vx) + Math.abs(t.vy)) / 20 > REST);
    }
    tieTogether();
    ropes.forEach(draw);
  }

  // Two ropes are really one, running over wheels: pulling one pulls the other tight.
  function tieTogether() {
    if (ropes.length < 2) return;
    ropes.forEach((rope, i) => {
      const other = ropes[1 - i].tugs.reduce((sum, t) => sum + Math.hypot(t.x, t.y), 0);
      rope.sag = SAG * (1 - Math.min(1, other / 200));
    });
  }

  function draw(rope) {
    const r = ropes.indexOf(rope);
    const stops = Array.from({ length: SAMPLES + 1 }, (_, i) => i / SAMPLES);
    let longest = 0;
    for (const tug of rope.tugs) {
      stops.push(tug.s - tug.half, tug.s + tug.half);
      longest = Math.max(longest, Math.hypot(tug.x, tug.y));
    }
    const d = 'M' + stops.sort((a, b) => a - b).map(s => {
      const p = at(r, s);
      return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join('L');
    const width = 10 - Math.min(5, longest / 90);
    rope.line.setAttribute('d', d);
    rope.line.setAttribute('stroke-width', width.toFixed(1));
    rope.shine.setAttribute('d', d);
    rope.shine.setAttribute('stroke-width', (width * 0.3).toFixed(1));
  }

  // The nearest point of any rope to p, with its distance.
  function nearest(p) {
    let best = null;
    ropes.forEach((rope, r) => {
      for (let s = 0.04; s < 0.97; s += 0.02) {
        const q = at(r, s);
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (!best || d < best.d) best = { r, s, d };
      }
    });
    return best;
  }

  return {
    lay, at, resting, slope, pull, slide, release, pluck, step, nearest,
    get count() { return ropes.length; },
    length: r => ropes[r].length,
    // The deepest pull somebody is holding right now on this rope.
    held: r => ropes[r].tugs.find(t => t.held),
    drop(tug) { ropes.forEach(rope => { rope.tugs = rope.tugs.filter(t => t !== tug); }); },
  };
}
