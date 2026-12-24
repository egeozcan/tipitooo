// Free gardening on open ground. The same law as in the patch: what goes into the fur comes out,
// seeds and water make flowers, and sunshine makes everything grow and turn its face to the dog.
import { tuftArt, seedArt } from './bits-art.js';
import { smallFlower } from './garden-art.js';

const MOST = 24;

export function createMeadow(kit, layout, farm) {
  const { stage } = kit;
  const things = []; // fx, fy: their place as a fraction of the safe box, so they survive a turn

  const at = th => ({ x: th.fx * stage.w, y: th.fy * stage.h });
  const spots = () => [layout.pond(), layout.seeds(), layout.sun(), layout.bucket()];

  // Keeps things on open ground: off the spots, off the patch, inside the picture.
  function ground(p) {
    const patch = layout.patch();
    let x = Math.max(40, Math.min(stage.w - 40, p.x));
    let y = Math.max(layout.horizon() + 50, Math.min(stage.h - 20, p.y));
    for (const s of spots()) {
      const dx = x - s.x, dy = (y - s.y) * 1.6, d = Math.hypot(dx, dy) || 1;
      if (d < 165) { x = s.x + (dx / d) * 170; y = s.y + (dy / d) * 106; }
    }
    if (x > patch.x - 10 && x < patch.x + patch.w + 10 && y > patch.y - 10 && y < patch.y + patch.h) y = patch.y + patch.h + 26;
    return { x: Math.max(40, Math.min(stage.w - 40, x)), y: Math.min(stage.h - 14, y) };
  }

  function add(kind, p, flower) {
    const g = ground(p);
    if (things.some(th => th.kind === kind && kit.near(at(th), g, 34))) return null;
    const markup = kind === 'tuft' ? tuftArt(kit) : kind === 'seed' ? `<g transform="translate(0 -6) rotate(70) scale(.75)">${seedArt(kit)}</g>` : smallFlower(kit, flower, 62);
    const sprite = stage.add(markup, { parent: farm.layers.meadow, ...g, scale: 0 });
    const th = { kind, sprite, fx: g.x / stage.w, fy: g.y / stage.h, size: kind === 'tuft' ? kit.rand(0.75, 1.1) : 0.8 };
    sprite.to({ scale: th.size }, 420, 'elastic');
    farm.addHit(sprite, -24, 40);
    kit.tap(sprite, pt => { sprite.wiggle(); kit.sfx(kind === 'seed' ? 'shaker' : 'rustle'); farm.onTouch?.(pt); });
    things.push(th);
    if (things.length > MOST) sink(things.shift());
    sort();
    return th;
  }
  const sink = th => th.sprite.to({ scale: 0 }, 260, 'in').then(() => th.sprite.remove());
  const sort = () => [...things].sort((a, b) => a.fy - b.fy).forEach(th => th.sprite.front());

  return {
    things,
    // One blob of a load comes down here.
    splat(kind, p, flower) {
      if (kind === 'seeds') return add('seed', p);
      if (kind === 'water') {
        const seed = things.find(th => th.kind === 'seed' && kit.near(at(th), p, 220));
        if (!seed) return add('tuft', p);
        things.splice(things.indexOf(seed), 1);
        const spot = at(seed);
        sink(seed);
        kit.sfx('slide', { pitch: 1.5, vol: 0.4 });
        return add('flower', spot, flower);
      }
      return null;
    },
    shine(p) {
      for (const th of things) if (kit.near(at(th), p, 260) && th.kind !== 'seed') {
        th.size = Math.min(1.6, th.size * 1.33);
        th.sprite.to({ scale: th.size, rot: Math.max(-22, Math.min(22, (p.x - th.sprite.x) / 6)) }, 500, 'back');
      }
    },
    gust(p) {
      for (const th of things) if (kit.near(at(th), p, 340)) th.sprite.react(520, k => ({ rot: Math.sign(at(th).x - p.x || 1) * Math.sin(k * Math.PI * 3) * 22 * (1 - k) }), 'settle');
    },
    clear() { things.splice(0).forEach(sink); },
    place() { for (const th of things) th.sprite.set(at(th)); },
  };
}
