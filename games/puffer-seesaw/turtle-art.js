import { eyesArt } from './eyes.js';
import { cheeks, EYE_LINE, limb, mouths, sheen } from './friend-parts.js';
import { dot, line, lit, part, path } from './paint.js';

const SHELL = 'M-97-60C-97-106-60-134 0-134S97-106 97-60C97-24 70-6 0-6S-97-24-97-60Z';
const HEAD = 'M-54-134C-54-168-32-187 0-187S54-168 54-134C54-104 32-88 0-88S-54-104-54-134Z';
const CHEST = 'M-54-74C-54-96-30-104 0-104S54-96 54-74C54-30 36-4 0-4S-54-30-54-74Z';

const patch = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M-13-14Q0-20 13-14L18 3Q12 15 0 17Q-12 15-18 3Z', c.sun.base)}${line('M-10-8Q-4-12 2-12', c.sun.light, 5)}</g>`;
const shell = c => lit(SHELL, { base: c.tangerine.shade, shade: '#B8602F', light: c.tangerine.light }, {
  shade: 'M40-134C80-90 76-30-70-14V20H130V-134Z',
  light: 'M-92-62C-90-100-60-124-22-129C-54-112-72-92-76-62C-77-46-91-48-92-62Z',
}, patch(-76, -54, 0.95, c) + patch(-66, -96, 0.9, c) + patch(77, -54, 0.95, c) + patch(67, -96, 0.9, c) + patch(-60, -20, 0.7, c) + patch(62, -20, 0.7, c));

// Under the shell she wears a stripy vest. It only shows while the shell is somewhere else.
const vest = c => lit('M-62-70C-62-96-36-106 0-106S62-96 62-70C62-28 42-2 0-2S-62-28-62-70Z', { base: '#fff', shade: c.snow.shade, light: '#fff' }, { shade: 'M36-106C60-60 40-20-30-6V10H80V-106Z' },
  [-90, -66, -42, -18].map(y => line(`M-70 ${y}Q0 ${y + 14} 70 ${y}`, c.ocean.base, 11)).join(''));

const flipper = c => path('M-13-4C-16 18-14 46-4 62C4 72 16 66 18 52C20 32 18 10 12-4C8-14-10-14-13-4Z', c.leaf.base) + path('M4 65C14 66 18 58 18 52C20 32 18 10 12-4C10-9 6-11 2-11C10 16 12 40 4 65Z', c.leaf.shade) + sheen('M-5 12Q-5 28 0 42', 6, 0.35);
const foot = (k, c) => path(`M${k * 14} -4C${k * 14} -26 ${k * 62} -30 ${k * 66} -8Q${k * 66} 0 ${k * 56} 0H${k * 22}Q${k * 14} 0 ${k * 14} -4Z`, c.leaf.shade) + line(`M${k * 50} -5V-10M${k * 58} -6V-11`, c.leaf.light, 4);

// She is always chewing on something.
const sprig = c => `<g class="sprig" transform="translate(17 -103)">${line('M0 0Q14 4 27-5', c.lime.shade, 4)}${path('M24-4C22-16 32-22 42-20C44-10 36-2 24-4Z', c.lime.base)}${path('M16 1C20 12 30 12 36 6C32-1 24-3 16 1Z', c.lime.shade)}</g>`;

export const turtleArt = c => `
  ${part('shell', shell(c))}
  ${part('vest', vest(c), 'display="none"')}
  ${part('feet', foot(-1, c) + foot(1, c))}
  ${part('chest', lit(CHEST, { base: c.sun.light, shade: c.sand.shade, light: '#fff' }, { shade: 'M30-104C52-60 40-20-30-4H70V-104Z' }, line('M-60-72Q0-60 60-72M-60-42Q0-30 60-42M0-100V0', c.sand.shade, 4)))}
  ${part('head', `${lit(HEAD, c.leaf, { shade: 'M26-190C66-150 44-96-34-94V-80H70V-190Z', light: 'M-50-132C-50-160-32-178-8-182C-28-168-36-152-38-132C-39-122-49-122-50-132Z' })}
    ${part('face', dot(30, -168, 5, c.leaf.shade) + dot(40, -154, 4, c.leaf.shade) + dot(20, -176, 3.5, c.leaf.shade) + cheeks(c, { y: -106, gap: 84, r: 11 }) + eyesArt({ y: EYE_LINE - 6, gap: 54, r: 15, skin: c.leaf.shade, lid: true }) + mouths(c, { y: -107, w: 34 }) + sprig(c))}`)}
  ${limb(58, -86, flipper(c))}`;
