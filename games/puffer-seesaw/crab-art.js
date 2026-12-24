import { eyesArt } from './eyes.js';
import { EYE_LINE, limb, mouths, sheen } from './friend-parts.js';
import { dot, line, lit, oval, part, path } from './paint.js';

const SHELL = 'M-80-70C-90-92-84-120-71-142Q-68-152-58-155Q-52-167-41-171Q-31-184-16-183Q0-191 16-183Q31-184 41-171Q52-167 58-155Q68-152 71-142C84-120 90-92 80-70C70-40 42-26 0-26S-70-40-80-70Z';
const leg = (x, k, c) => line(`M${k * x} -38Q${k * (x + 21)} -34 ${k * (x + 13)} -5`, c.coral.shade, 12);

const FINGER = 'M2-8C-22-10-34 8-32 29C-31 47-20 60-3 67C-8 55-9 45-3 37C2 31 12 32 17 24C24 12 18-7 2-8Z';
const JAW = 'M9 19C23 14 32 26 30 42C28 55 18 63 6 66C11 57 11 50 7 43C3 36 1 24 9 19Z';
// Two huge castanets. The jaw is a part of its own, so they can clack. The dark rim lifts them off the shell.
const claw = c => {
  const rim = `stroke="${c.coral.shade}" stroke-width="9" stroke-linejoin="round"`;
  return `${line('M0 0V14', c.coral.shade, 18)}<g transform="translate(0 16) scale(.96)">
    ${part('jaw', path(JAW, c.coral.shade, rim) + path(JAW, c.tangerine.base))}
    ${path(FINGER, c.coral.shade, rim)}${path(FINGER, c.coral.base)}
    ${path('M17 24C24 12 18-7 2-8C14 6 6 20-8 24C-20 30-20 50-3 67C-8 55-9 45-3 37C2 31 12 32 17 24Z', c.coral.shade, 'opacity=".55"')}
    ${sheen('M-23 24Q-22 6-6 1', 7, 0.55)}
  </g>`;
};

const stalk = (x, c) => line(`M${x * 0.72} -92L${x} ${EYE_LINE + 6}`, c.coral.shade, 15) + dot(x, EYE_LINE, 21, c.coral.shade) + dot(x - 1, EYE_LINE - 1, 19.5, c.coral.light);
const spot = (x, y, r, c) => dot(x, y, r, c.coral.shade, 'opacity=".55"');

export const crabArt = c => `
  ${[-1, 1].map(k => leg(18, k, c) + leg(36, k, c) + leg(54, k, c)).join('')}
  ${lit(SHELL, c.coral, {
    shade: 'M50-174C86-124 72-56-56-36V0H120V-190Z',
    light: 'M-76-88C-80-126-54-164-14-176C-42-156-58-126-61-94C-62-76-74-74-76-88Z',
  }, path('M-60-48Q0-70 60-48Q50-14 0-14T-60-48Z', c.sand.base) + spot(4, -168, 8, c) + spot(40, -152, 6, c) + spot(60, -128, 4.5, c))}
  ${part('face', stalk(-28, c) + stalk(28, c) + [-1, 1].map(k => oval(k * 52, -88, 13, 9, c.berry.base, 'opacity=".5"')).join('') + eyesArt({ y: EYE_LINE, gap: 56, r: 15.5 }) + mouths(c, { y: -85, w: 38 }))}
  ${limb(76, -78, claw(c))}`;
