// Snip the crayfish: two claws, one far too big, and the most serious face in the sea.
import { path, line, at, lit, tube, spline } from './shapes.js';
import { face } from './faces.js';

const HEAD = 'M-60-50C-64-94-34-114 0-114C34-114 64-94 60-50C57-20 32-2 0-2C-32-2-57-20-60-50Z';
const PLATE = w => `M${-w} -15Q0 -26 ${w} -15Q${w + 9} 2 ${w - 6} 15Q0 29 ${-w + 6} 15Q${-w - 9} 2 ${-w} -15Z`;
const FAN = 'M0 -6C-14 6-22 36-15 48Q0 58 15 48C22 36 14 6 0 -6Z';
// Open claw, drawn pointing up from its wrist at 0,0.
const CLAW = 'M-13 4C-40-12-44-52-20-76C-12-84-3-78-5-68C-8-54-2-46 4-40C8-52 16-62 26-68C34-72 40-64 38-54C36-26 28-4 13 4Q0 12-13 4Z';

function claw({ color: C, mix }, side, size, how) {
  const elbow = { up: [[0, 0], [26, 10], [32, -22]], down: [[0, 0], [22, 18], [36, 14]], ear: [[0, 0], [20, 10], [22, -14]] }[how];
  const wrist = elbow[2];
  const turn = { up: 6, down: 24, ear: -20 }[how];
  const light = mix(C.coral.light, '#ffffff', 0.2);
  return at(side * 46, -22, `<g class="arm${side < 0 ? 'L' : 'R'}"><g transform="scale(${side} 1)">` +
    path(tube(spline(elbow, 6), () => 17), C.coral.shade) +
    at(wrist[0], wrist[1], lit(CLAW, C.coral, { w: 82, h: 90, cy: -36, k: 0.92 }) +
      path('M-28-34C-28-52-20-64-13-70C-16-54-16-42-14-32C-16-26-28-26-28-34Z', light), `rotate(${turn}) scale(${size})`) +
    '</g></g>');
}

const feeler = (C, side) => `<g class="feeler${side < 0 ? 'L' : 'R'}">${line(`M${side * 18} -108C${side * 22} -128 ${side * 46} -136 ${side * 68} -120`, C.coral.shade, 6)}</g>`;

// Low, level brows: he is trying very hard not to laugh.
const BROWS = {
  idle: 'M-38-86L-12-80M38-86L12-80', call: 'M-38-90L-12-86M38-90L12-86', listen: 'M-40-94L-14-96M40-94L14-96',
  wow: 'M-42-98Q-28-106-14-100M42-98Q28-106 14-100', hic: 'M-38-88L-12-80M38-88L12-80',
  dizzy: 'M-40-92L-14-96M40-88L14-92', giggle: 'M-40-88Q-26-98-12-92M40-88Q26-98 12-92',
};
const HANDS = { call: ['up', 'up'], wow: ['up', 'up'], listen: ['ear', 'down'], giggle: ['down', 'down'] };

export function snip(kit, pose) {
  const { color: C, mix } = kit;
  const [left, right] = HANDS[pose] || ['down', 'down'];
  const light = mix(C.coral.light, '#ffffff', 0.15);
  const legs = [-1, 1].map(s => [0, 1, 2].map(i =>
    line(`M${s * (38 - i * 4)} ${14 + i * 21}q${s * 16} -4 ${s * 24} ${13 + i * 2}`, C.coral.shade, 9)).join('')).join('');
  return feeler(C, -1) + feeler(C, 1) + legs +
    `<g class="tail">${[-72, 72, 0, -36, 36].map(a => at(0, 68, path(FAN, Math.abs(a) === 36 ? C.coral.base : C.coral.shade) + line('M0 26V40', C.coral.light, 5), `rotate(${a})`)).join('')}</g>` +
    [[68, 30], [41, 39], [13, 46]].map(([y, w]) => at(0, y, lit(PLATE(w), C.coral, { w: w * 2, h: 42, k: 0.9 }) + line(`M${-w + 12} -7Q${-w / 2} -13 -4 -14`, C.coral.light, 5))).join('') +
    claw(kit, -1, 0.66, left) + claw(kit, 1, 1.02, right) +
    lit(HEAD, C.coral, { w: 124, h: 112, cy: -58, k: 0.93 }) +
    path('M-49-62C-48-90-30-104-8-106C-24-98-36-84-38-64C-39-54-49-54-49-62Z', light) +
    face(kit, pose, { y: -58, gap: 56, r: 12, mouth: 24, my: 27, cheekGap: 90, flat: true }) +
    at(0, 5, line(BROWS[pose] || BROWS.idle, C.coral.shade, 9));
}
export function rigSnip(sprite, t) {
  sprite.find('.tail')?.setAttribute('transform', `rotate(${(Math.sin(t / 420) * 7).toFixed(1)} 0 60)`);
  sprite.find('.feelerL')?.setAttribute('transform', `rotate(${(Math.sin(t / 500) * 8).toFixed(1)} -18 -108)`);
  sprite.find('.feelerR')?.setAttribute('transform', `rotate(${(Math.sin(t / 500 + 1) * 8).toFixed(1)} 18 -108)`);
}
