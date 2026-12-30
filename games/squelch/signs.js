// Wavy lines on both sides of a head that is being shaken.
import { put, show } from './shapes.js';

export function createSigns(world) {
  const s = world.kit.stage.add([-1, 1].flatMap(q => [0, 1].map(j => `<path d="M${q * j * 26} -44q${q * 16} 22 0 44t0 44" stroke="#5A5088" stroke-width="10" fill="none" stroke-linecap="round" opacity="${j ? 0.45 : 0.85}"/>`)).reduce((a, b, i) => (i % 2 ? `${a}${b}</g>` : `${a}<g class="waves">${b}`), ''), { parent: world.layers.top });
  const sides = s.findAll('.waves');
  world.signs = {
    shaking(guest, L, now) {
      show(s.el, !!guest);
      if (!guest) return;
      const k = L.p ? 1 : 0.8, head = guest.y - (guest.who === 'ped' ? 170 : 120) * guest.k;
      const dx = { stork: 150, hare: 150, ped: 130, bear: guest.passengers ? 330 : 190 }[guest.who] * guest.k + 14;
      sides.forEach((el, i) => put(el, 'transform', `translate(${(L.cx + (i ? dx : -dx)).toFixed(0)} ${(head + Math.sin(now / 40 + i) * 6).toFixed(0)}) scale(${k})`));
    },
  };
}
