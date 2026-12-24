// Jelly the jellyfish: a round bell on five loose tentacles. She giggles at everything.
import { path, line, dot, at, lit, flow } from './shapes.js';
import { face } from './faces.js';

const BELL = 'M-88 0C-100-72-58-115 0-115C58-115 100-72 88 0Q74 22 54 5Q37 24 18 7Q0 24-18 7Q-37 24-54 5Q-74 22-88 0Z';

// One tentacle hanging from (x, 4); `t` moves the ripple along it.
export function tentacle(x, length, t, lean = 0) {
  return flow(Array.from({ length: 9 }, (_, i) => {
    const k = i / 8;
    return { x: x + lean * k * k + Math.sin(k * 5 - t + x * 0.05) * 9 * k, y: 4 + length * k };
  }));
}
const INNER = [[-50, 96], [-17, 110], [17, 104], [50, 98]];

const ARMS = {
  down: 'M0 0C-10 22-6 40-20 58C-26 66-34 66-38 60',
  up: 'M0 0C-26 4-36-16-34-38C-32-54-40-62-50-60',
  hug: 'M0 0C-16 14-8 34 8 38C16 40 24 36 26 30',
};
const arm = (C, side, how) => at(side * 80, 2,
  `<g class="arm${side < 0 ? 'L' : 'R'}"><g transform="scale(${-side < 0 ? -1 : 1} 1)">${line(ARMS[how], C.berry.base, 21)}</g></g>`);

const bowTie = C => `<g class="bow">${path('M0 0C-14-24-40-28-40-4C-40 20-14 18 0 0C14-24 40-28 40-4C40 20 14 18 0 0Z', C.berry.shade)}${path('M-8-4C-18-14-32-16-32-4C-32 6-18 6-8-1ZM8-4C18-14 32-16 32-4C32 6 18 6 8-1Z', C.berry.light)}${dot(0, -1, 9, C.berry.base)}</g>`;

export function jelly(kit, pose, { tied } = {}) {
  const { color: C, mix } = kit;
  const skin = { base: C.berry.light, shade: mix(C.berry.light, C.berry.base, 0.42) };
  const pale = mix(C.berry.light, '#ffffff', 0.45);
  const arms = { call: 'up', wow: 'up', giggle: 'hug' }[pose] || 'down';
  return INNER.map(([x, len], i) =>
    `<path class="tentacle" d="${tentacle(x, len, i)}" data-x="${x}" data-len="${len}" fill="none" stroke="${i % 2 ? C.berry.light : C.berry.base}" stroke-width="17" stroke-linecap="round"/>`).join('') +
    (tied ? at(18, 78, bowTie(C)) : '') +
    arm(C, -1, pose === 'listen' ? 'up' : arms) + arm(C, 1, arms) +
    path(BELL, C.berry.base, 'transform="translate(0 9)"') +
    lit(BELL, skin, { w: 180, h: 138, cy: -46, k: 0.93 }) +
    path('M-70-52C-66-88-40-104-14-104C-34-94-50-78-54-50C-56-40-70-42-70-52Z', pale) +
    [[34, -92, 8], [54, -72, 6], [8, -98, 5]].map(([x, y, r]) => dot(x, y, r, pale)).join('') +
    face(kit, pose, { y: -42, gap: 68, r: 12.5, mouth: 26, cheekGap: 112, skin: pale });
}

export function rigJelly(sprite, t) {
  for (const el of sprite.findAll('.tentacle')) {
    el.setAttribute('d', tentacle(Number(el.dataset.x), Number(el.dataset.len), t / 260));
  }
}
