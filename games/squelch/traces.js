// What a stamp leaves behind. It depends on the boots: splats that dance, frogs that croak, or stars that stay in the sky.
import { frog } from './art-guests.js';
import { art, color as C } from './house.js';
import { MUD, at } from './shapes.js';

export function createTraces(world, kind) {
  const { kit, sounds } = world;
  const all = [];
  const most = { plain: 8, frog: 3, star: 16 }[kind];
  let seat = 0;

  const splat = () => {
    const c = kit.pick([MUD.base, MUD.light, '#9B5C86']);
    return `<path d="${art.blob(44, 9, kit.int(1, 9))}" transform="scale(1.5 .5)" fill="${c}"/>${at(-26, -6, `<ellipse rx="15" ry="5" fill="${MUD.hi}"/>`)}${at(74, 12, `<ellipse rx="13" ry="7" fill="${c}"/>`)}${at(-76, -10, `<ellipse rx="10" ry="6" fill="${c}"/>`)}`;
  };

  // Every old one hops along with the new stamp.
  const dance = () => all.forEach((s, i) => {
    if (kind === 'frog') { s.react(300, k => ({ y: -Math.sin(Math.PI * k) * 46 })); if (i % 2 === 0) sounds.quaak(0.8 + i * 0.12); } else s.pop();
  });

  return {
    leave(foot) {
      dance();
      const { L } = world;
      if (kind === 'star') {
        for (let i = 0; i < 2; i++) {
          const high = L.p ? kit.rand(120, 800) : kit.rand(90, 420), side = kit.chance(0.5) ? 1 : -1;
          const to = { x: L.cx + side * (L.p ? kit.rand(200, 370) : kit.rand(300, 570)), y: high };
          const s = kit.stage.add(art.star(kit.rand(20, 34)), { parent: world.layers.back, x: foot.x, y: foot.y, scale: 0.2 });
          s.to({ x: to.x, y: to.y, scale: 1, rot: kit.rand(200, 380) }, 620, 'out');
          keep(s);
        }
        kit.sparkle(foot.x, foot.y - 20, { color: C.sun.base, n: 8 });
      } else if (kind === 'frog') {
        const s = kit.stage.add(frog(), { parent: world.layers.fore, x: foot.x, y: foot.y, scale: 0.2 });
        // three seats in front, between the two dancers and clear of the boots; a new frog takes the seat of the oldest
        const [dx, low] = (L.p ? [[-105, 120], [105, 120], [0, 205]] : [[-300, 48], [300, 48], [0, 56]])[seat++ % 3];
        const x = L.cx + dx, y = Math.min(L.giant.G + low, L.view.y + L.view.h - 34);
        s.to({ scale: 0.85 }, 200, 'back');
        s.hop(x, y, 420, 170);
        sounds.quaak(kit.rand(0.8, 1.3));
        keep(s);
      } else {
        const s = kit.stage.add(splat(), { parent: world.layers.back, x: foot.x + kit.rand(-30, 30), y: foot.y + kit.rand(8, 34), scale: 0.1 });
        s.to({ scale: kit.rand(0.75, 1.15) }, 180, 'back');
        world.drops.burst(foot.x, foot.y - 10, { n: 9, speed: 560, spread: 1.5, floor: foot.y + 20 });
        keep(s);
      }
    },
    clear() { all.splice(0).forEach(s => s.to({ opacity: 0 }, 500).then(() => s.remove())); },
    wipe() { all.splice(0).forEach(s => s.remove()); },
  };
  function keep(s) {
    all.push(s);
    if (all.length > most) { const old = all.shift(); old.to({ scale: 0, opacity: 0 }, 240).then(() => old.remove()); }
  }
}
