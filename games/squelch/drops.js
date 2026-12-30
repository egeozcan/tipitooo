// Flying blobs of mud, and the muddy fingerprints on the grass.
import { drop } from './art-mud.js';
import { MUD, move, put } from './shapes.js';

const HOW_MANY = 26;

export function createDrops(world, parent) {
  const { kit } = world;
  const pool = Array.from({ length: HOW_MANY }, () => ({ s: kit.stage.add(drop(12), { parent, scale: 0 }), life: 0 }));
  const prints = Array.from({ length: 6 }, () => ({ s: kit.stage.add(`<ellipse rx="26" ry="19" fill="${MUD.base}"/><ellipse cx="-6" cy="-5" rx="9" ry="5" fill="${MUD.light}"/>`, { parent: world.layers.ground, opacity: 0 }), life: 0 }));
  let next = 0, nextPrint = 0;

  return {
    burst(x, y, { n = 10, speed = 420, floor = world.L.S + 30, spread = 1 } = {}) {
      for (let i = 0; i < n; i++) {
        const d = pool[next++ % HOW_MANY];
        const a = kit.rand(-1, 1) * spread, v = speed * kit.rand(0.55, 1.15);
        Object.assign(d, { x: x + a * 40, y, vx: Math.sin(a) * v, vy: -Math.cos(a * 0.8) * v, size: kit.rand(0.5, 1.25), life: 1.6, floor });
      }
    },
    clear() { for (const d of pool) if (d.life > 0) { d.life = 0; move(d.s.el, d.x, d.y, 0, 0); } },
    print(pt) {
      const p = prints[nextPrint++ % prints.length];
      p.life = 2;
      p.s.set({ x: pt.x, y: pt.y });
    },
    tick(dt) {
      for (const d of pool) {
        if (d.life <= 0) continue;
        d.life -= dt;
        d.vy += 1500 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.vy > 0 && d.y > d.floor) d.life = 0;
        move(d.s.el, d.x, d.y, 0, d.life > 0 ? d.size * Math.min(1, d.life * 4) : 0);
      }
      for (const p of prints) {
        if (p.life <= 0) continue;
        p.life -= dt;
        put(p.s.el, 'opacity', Math.max(0, Math.min(0.55, p.life * 0.6)).toFixed(2));
      }
    },
  };
}
