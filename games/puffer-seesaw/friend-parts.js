// What every friend's drawing is made of. All friends are drawn for size 100: feet at 0,0, top of the head at y -187, eyes at y -120.
import { dot, line, oval, part, path } from './paint.js';

export const EYE_LINE = -120;

// A limb hangs down from its shoulder and has one or two joints. The left one is the right one mirrored.
export const limb = (x, y, upper, lower = '', elbow = 0) => [-1, 1].map(side =>
  `<g class="arm" data-side="${side}" transform="translate(${side * x} ${y}) scale(${side} 1)"><g class="upper">${upper}${
    lower && `<g transform="translate(0 ${elbow})"><g class="lower">${lower}</g></g>`}</g></g>`).join('');

export const mouths = (c, { x = 0, y = -96, w = 30, stroke = c.ink.base }) => `<g class="mouth" transform="translate(${x} ${y}) scale(${w / 30})">
  ${part('smile', line('M-15-2Q0 12 15-2', stroke, 4.6))}
  ${part('open', path('M-17-4Q0 3 17-4C18 14 8 20 0 20S-18 14-17-4Z', c.ink.shade) + path('M-9 14Q0 6 9 14Q5 20 0 20T-9 14Z', c.coral.base), 'display="none"')}
  ${part('oh', oval(0, 4, 7, 9, c.ink.shade), 'display="none"')}
  ${part('snug', line('M-8 4Q0-3 8 4', stroke, 4.6), 'display="none"')}</g>`;

export const cheeks = (c, { x = 0, y = -102, gap = 84, r = 12 }) =>
  [-1, 1].map(side => oval(x + (side * gap) / 2, y, r, r * 0.74, c.coral.base, 'opacity=".45"')).join('');

export const sheen = (d, width, opacity = 0.35) => line(d, '#fff', width, `opacity="${opacity}"`);
