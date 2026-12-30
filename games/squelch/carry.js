// Something for the Mud, held up by a guest. A touch anywhere brings it to the finger; let go, near or far,
// and it flies the rest of the way. If nobody takes it, it is thrown after a while.
import { clamp, lerp } from './layout.js';

const FLIGHT = 0.52;       // seconds

// from(now), goal(): places in stage units. ready(): may it be taken yet? draw({ where, x, y, vx, k }): where is
// 'held', 'hand' or 'fly', k the part of the flight that is over. Resolves when it has arrived.
export function carry(world, { from, goal, ready, draw, wait }) {
  const { kit, mud, hand } = world;
  return new Promise(resolve => {
    let where = 'held', { x, y } = from(kit.now()), movedAt = kit.now(), seen = null, start = null, t = 0;

    const take = () => {
      if (where !== 'held' || !ready()) return false;
      where = 'hand';
      movedAt = kit.now();
      kit.sfx('grab');
      return true;
    };
    const fly = () => {
      where = 'fly';
      start = { x, y };
      kit.sfx('whoosh');
      world.setMode(null);
    };
    const stop = world.paint((ms, now) => {
      let vx = 0;
      if (where === 'held') ({ x, y } = from(now));
      else if (where === 'hand') {
        const q = 1 - Math.exp(-ms / 60);
        vx = (hand.pt.x - x) * q;
        x += vx;
        y = lerp(y, hand.pt.y, q);
      } else {
        t = clamp(t + ms / 1000 / FLIGHT);
        const g = goal();
        x = lerp(start.x, g.x, t);
        y = lerp(start.y, g.y, t * t) - Math.sin(Math.PI * t) * 150;
      }
      draw({ where, x, y, vx, k: t, now });
      mud.lookAt = { x, y };
      if (t === 1) { stop(); resolve(); } else if (where !== 'fly' && now - movedAt > wait) fly();
    });
    world.setMode({
      answers: take,
      down() { movedAt = kit.now(); },
      // A finger that was on the glass before takes it as soon as it moves.
      move(pt) {
        take();
        if (seen && Math.hypot(pt.x - seen.x, pt.y - seen.y) < 14) return;
        seen = pt;
        movedAt = kit.now();
      },
      up() { if (where === 'hand') fly(); },
      next() {
        if (where !== 'held' || !ready()) return null;
        const g = goal(), n = 20;
        return { path: Array.from({ length: n + 1 }, (_, i) => ({ x: lerp(x, g.x, i / n), y: lerp(y, g.y, i / n) - Math.sin((Math.PI * i) / n) * 60 })) };
      },
    });
  });
}
