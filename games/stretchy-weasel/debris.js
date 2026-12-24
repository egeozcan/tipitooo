// Light things that sail down and are gone: leaves from the trees, feathers from the bed.
import { leaf } from './art-forest.js';

const MOST = 16;
const FEATHER = '<path d="M-20 5C-10-10 10-12 22-6C12 6-6 10-20 5Z" fill="#fff"/><path d="M-26 8L14-4" stroke="#DDE6F5" stroke-width="2.5" stroke-linecap="round"/>';

export function createDebris(kit) {
  let flying = 0;

  async function drift(markup, from, { fall, sway, ms }) {
    if (flying >= MOST) return;
    flying++;
    const piece = kit.stage.add(markup, { ...from, scale: 0, layer: 'back' });
    const phase = kit.rand(0, 6), dir = kit.chance(0.5) ? 1 : -1;
    await kit.tween(ms, k => piece.set({
      x: from.x + Math.sin(phase + k * 7) * sway + dir * k * sway, y: from.y + fall * k,
      rot: Math.sin(phase + k * 9) * 50, scale: Math.min(1, k * 8), opacity: Math.min(1, (1 - k) * 4),
    }), 'linear');
    piece.remove();
    flying--;
  }

  return {
    leaves(at, n = 3) {
      for (let i = 0; i < n; i++) drift(leaf(kit, kit.int(0, 2)), { x: at.x + kit.rand(-60, 60), y: at.y - kit.rand(90, 170) }, { fall: 200, sway: 26, ms: 1300 + i * 200 });
    },
    feathers(at, n = 2) {
      for (let i = 0; i < n; i++) drift(FEATHER, { x: at.x + kit.rand(-50, 50), y: at.y - kit.rand(20, 70) }, { fall: 130, sway: 34, ms: 1500 + i * 250 });
    },
  };
}
