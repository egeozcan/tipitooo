import { eyesArt } from './eyes.js';
import { cheeks, EYE_LINE, limb, mouths, sheen } from './friend-parts.js';
import { bezier, line, lit, newId, oval, part, path, tube } from './paint.js';

const curl = bezier([0, -96], [98, -104], [92, 8], [-36, -19]);
const WIDE = [92, 26];
const HEAD = 'M-74-120C-76-162-46-187-8-187C36-187 60-158 58-120C56-84 32-62-8-62C-48-62-72-84-74-120Z';

function stripe(t, c) {
  const [x, y] = curl(t);
  const [ax, ay] = curl(t - 0.03);
  const [bx, by] = curl(t + 0.03);
  const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const half = (WIDE[0] + (WIDE[1] - WIDE[0]) * t) / 2 + 3;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})">${path(`M-2 ${-half}Q14 0-2 ${half}L-11 ${half}Q4 0-11 ${-half}Z`, c.berry.base)}</g>`;
}

const body = c => {
  const d = tube(curl, ...WIDE, 16);
  const id = newId();
  const fan = path('M2-10C-18-30-40-34-46-28Q-50-22-42-17Q-56-14-55-7Q-55 0-42 1Q-46 8-40 11C-28 15-12 10 4 4Z', c.berry.base) + path('M4 4C-12 10-28 15-40 11Q-46 8-42 1Q-20 4 2-4Z', c.berry.shade) + line('M-8-9L-34-20M-10-4L-42-7', c.berry.shade, 3);
  return `<g transform="translate(-34 -17)">${fan}</g>
    <clipPath id="${id}"><path d="${d}"/></clipPath>${path(d, c.berry.light)}
    <g clip-path="url(#${id})">${path('M60-120C110-90 104 10 0 12H-60V-6C10-2 74-20 70-66Z', c.berry.base, 'opacity=".45"')}${[0.36, 0.52, 0.67, 0.81].map(t => stripe(t, c)).join('')}</g>`;
};

const legs = c => line('M-34-68Q-44-54-38-44M-16-64Q-24-48-16-38M4-62Q0-46 8-38', c.berry.base, 6);
const brow = side => `<g class="brow" transform="translate(${-8 + side * 25} -146) scale(${side} 1)">${path('M-11 4C-12-3 6-10 14-7Q18-4 13 0C6 3-4 7-11 4Z', '#8E1E52')}</g>`;
// Two very long whiskers: they whip about behind every move he makes.
const whisker = (c, side) => `<g transform="translate(${-8 + side * 17} -172)"><g class="whip" data-side="${side}">${path(tube(bezier([0, 0], [side * 8, -46], [side * 48, -82], [side * 92, -66]), 7, 2.5), c.berry.shade)}</g></g>`;

const arm = c => line('M0 0V25', c.berry.shade, 9.5) + part('biceps', oval(-3, 13, 8, 9, c.berry.shade));
const hand = c => line('M0 0V20', c.berry.shade, 8.5) + path('M-7 18C-13 28-10 40-4 43Q-3 34 0 32Q3 34 5 42C12 38 12 26 6 18Q0 14-7 18Z', c.berry.shade);

export const shrimpArt = c => `
  ${whisker(c, 1)}${whisker(c, -1)}
  ${body(c)}
  ${path('M-40-176Q-42-196-30-202Q-22-196-16-186Q-14-202-2-208Q6-200 10-188Q18-198 28-198Q32-184 28-172Z', c.berry.base)}
  ${lit(HEAD, c.berry, { shade: '', light: '' }).replace(c.berry.base, c.berry.light)}
  ${path('M34-174C74-146 62-66-8-62C-30-62-50-68-60-80C10-62 50-110 34-174Z', c.berry.base, 'opacity=".45"')}
  ${sheen('M-60-134C-56-158-40-172-22-176', 9, 0.5)}
  ${legs(c)}
  ${part('face', cheeks(c, { x: -8, y: -101, gap: 88, r: 12 }) + eyesArt({ x: -8, y: EYE_LINE, gap: 50, r: 15 }) + brow(-1) + brow(1) + mouths(c, { x: -8, y: -97, w: 28 }))}
  ${limb(40, -78, arm(c), hand(c), 25)}`;
