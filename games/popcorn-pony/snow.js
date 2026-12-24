// Popcorn that falls from the sky, and the finger that makes it pop again.
import { crumbSvg, POPCORN_SHAPES, popcornSvg } from './art-corn.js';
import { SNOW_NOTES } from './sounds.js';

const FINGER = 75;
const SWEEP_STEP = 40;
const LIGHT_FALL = 10; // pieces in the thin fall that never stops

export function createSnow(kit, { tints, onPop }) {
  const { stage } = kit;
  // From pop ten on this pane covers everything, so all touches end up in one place.
  const glass = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
  const pieces = new Set();
  let wanted = 0;
  let mode = 'hush'; // hush, first, snow
  let touches = 0, lastTouch = null, now = 0;
  let step = 0;

  const xOf = p => stage.view.x + p.u * stage.view.w + 20 * Math.sin(p.phase + p.y / 90);

  // u is the place across the screen as a fraction, so it survives turning; end is where it settles.
  function piece({ x, u = x === undefined ? kit.rand(0.02, 0.98) : (x - stage.view.x) / stage.view.w, y = stage.view.y - kit.rand(40, 260), v = kit.rand(110, 170), size = kit.rand(0.95, 1.6) } = {}) {
    const tint = kit.pick(tints);
    const p = { u, y, v, tint, phase: kit.rand(0, 7), falling: true, end: kit.rand(0.8, 1.02), spin: kit.rand(-40, 40) };
    p.sprite = stage.add(popcornSvg(kit, kit.int(0, POPCORN_SHAPES - 1), tint), { x: xOf(p), y, scale: size, rot: kit.rand(-90, 90), layer: 'front' });
    pieces.add(p);
    return p;
  }

  kit.frame((dt, t) => {
    now = t;
    let falling = 0;
    for (const p of pieces) {
      if (!p.falling) continue;
      falling++;
      p.y += (p.v * dt) / 1000;
      p.sprite.set({ x: xOf(p), y: p.y, rot: p.sprite.rot + (p.spin * dt) / 1000 });
      if (p.y > stage.view.y + stage.view.h * p.end) settle(p);
    }
    if (falling < wanted) piece();
  });

  function settle(p) {
    p.falling = false;
    p.sprite.to({ scale: 0, opacity: 0 }, 500).then(() => drop(p));
  }
  function drop(p) {
    p.sprite.remove();
    pieces.delete(p);
  }

  function crumbs({ x, y }, tint, n = 3) {
    for (let i = 0; i < n; i++) {
      const s = stage.add(crumbSvg(kit, tint), { x, y, layer: 'front', scale: kit.rand(0.8, 1.4) });
      const dx = kit.rand(-110, 110), up = kit.rand(30, 90);
      kit.tween(kit.rand(420, 640), k => s.set({
        x: x + dx * k, y: y - 4 * up * k * (1 - k) + 90 * k * k, opacity: k < 0.7 ? 1 : (1 - k) / 0.3, rot: 300 * k,
      }), 'linear').then(() => s.remove());
    }
  }

  // Pops once more, to double its size.
  function burst(p, loud = true) {
    p.falling = false;
    const { sprite } = p, big = sprite.scale * 2;
    sprite.front();
    if (loud) {
      kit.sfx('pop', { pitch: kit.rand(0.9, 1.5), vol: 0.7 });
      kit.note(SNOW_NOTES[step++ % SNOW_NOTES.length], { type: 'marimba', vol: 0.45 });
    }
    crumbs(sprite, p.tint);
    sprite.to({ scale: big, rot: sprite.rot + kit.rand(-60, 60) }, 130, 'back')
      .then(() => sprite.to({ scale: 0, y: sprite.y + 70 }, 340, 'in'))
      .then(() => drop(p));
    onPop(sprite);
  }

  const nearFinger = (pt, r) => [...pieces].filter(p => p.falling && kit.near(p.sprite, pt, r));

  function touch(pt) {
    touches++;
    lastTouch = now;
    if (mode === 'snow') {
      const near = nearFinger(pt, FINGER);
      if (!near.length) near.push(piece({ ...pt }));
      near.forEach((p, i) => burst(p, i < 2));
      return;
    }
    const [first] = mode === 'first' ? nearFinger(pt, 90) : [];
    if (first) return burst(first);
    kit.sfx('tap', { vol: 0.25 });
    kit.ring(pt.x, pt.y);
  }

  // The first finger sweeps. Every further finger pops where it lands.
  const others = kit.tap(glass, pt => { touch(pt); });
  others.enabled = false;
  let last = null;
  kit.pointer({
    down(pt) {
      others.enabled = true;
      last = pt;
      touch(pt);
    },
    move(pt) {
      if (mode === 'hush' || !last || Math.hypot(pt.x - last.x, pt.y - last.y) < SWEEP_STEP) return;
      last = pt;
      touch(pt);
    },
    up() { others.enabled = false; },
  });

  return {
    piece, settle, crumbs,
    set mode(m) { mode = m; },
    get touches() { return touches; },
    get quietFor() { return lastTouch === null ? null : now - lastTouch; },
    forget() { touches = 0; lastTouch = null; },
    fall(n) { wanted = n; },
    thin() { wanted = LIGHT_FALL; },
    // The piece nearest the middle and two neighbours: a good place for a sweep.
    sweepPath() {
      const { w, h } = stage;
      const inside = [...pieces].filter(p => p.falling && p.sprite.x > 60 && p.sprite.x < w - 60 && p.sprite.y > 60 && p.sprite.y < h - 60);
      if (inside.length < 3) return null;
      const far = (p, to) => Math.hypot(p.sprite.x - to.x, p.sprite.y - to.y);
      const nearest = (list, to) => [...list].sort((a, b) => far(a, to) - far(b, to));
      const [first] = nearest(inside, { x: w / 2, y: h / 2 });
      const next = nearest(inside.filter(p => p !== first), first.sprite).slice(0, 2);
      return [first, ...next].map(p => ({ x: p.sprite.x, y: p.sprite.y }));
    },
  };
}
