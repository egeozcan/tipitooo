// The whale sits upright like a very big person. Her body is drawn with a radius of 100 and stretched;
// her face, flippers and flukes keep their own scale.
import { eyesArt } from './eyes.js';
import { mouths, sheen } from './friend-parts.js';
import { line, newId, oval, part, path } from './paint.js';

export const WHALE_LOOKS = ['plain', 'spots', 'stripes'];

const ROUND = 'M0-100C56-100 100-60 100-2C100 58 58 100 0 100S-100 58-100-2C-100-60-56-100 0-100Z';
const BELLY = 'M-86 22C-60 2-30-4 0-4S60 2 86 22C96 70 50 110 0 110S-96 70-86 22Z';

const marks = {
  plain: () => '',
  spots: c => [[-62, -44, 7], [-44, -64, 5], [-20, -80, 6.5], [18, -84, 5], [44, -68, 7], [66, -44, 5.5], [78, -14, 4], [-82, -16, 4.5], [0, -66, 4]]
    .map(([x, y, r]) => oval(x, y, r, r * 0.9, c.snow.base, 'opacity=".75"')).join(''),
  stripes: c => [-0.92, -0.62, -0.32, 0.32, 0.62, 0.92].map(k => path(`M${k * 46 - 3} -104Q${k * 78} -74 ${k * 92} -38Q${k * 66} -70 ${k * 46 + 4} -104Z`, c.ocean.light, 'opacity=".8"')).join(''),
};

function body(c, look) {
  const id = newId();
  return `<clipPath id="${id}"><path d="${ROUND}"/></clipPath>${path(ROUND, c.ocean.base)}<g clip-path="url(#${id})">
    ${path('M64-84C104-20 74 60-70 76V110H120V-110Z', c.ocean.shade)}
    ${marks[look](c)}
    ${path(BELLY, c.snow.base)}${path('M86 22C96 70 50 110 0 110H-40C30 96 66 66 70 14Z', c.snow.shade)}
    ${[-46, -16, 16, 46].map(x => line(`M${x} ${2 + Math.abs(x) * 0.13}Q${x * 1.12} 50 ${x * 0.5} 98`, c.stone.light, 2.2)).join('')}
    ${path('M-93-20C-92-58-62-88-24-93C-50-78-70-56-76-22C-78-8-92-8-93-20Z', c.ocean.light)}
  </g>`;
}

const flukes = c => `<g transform="scale(1.3)">
  ${path('M-26-46C10-44 40-22 52 14L20 30C10 4-6-10-34-14Z', c.ocean.shade)}
  ${path('M30 12C24 38 0 60-30 58Q-44 56-36 68C-20 90 24 84 42 52C62 84 106 88 120 66Q126 54 112 56C84 58 62 38 56 10Q42 2 30 12Z', c.ocean.base)}
  ${path('M42 52C62 84 106 88 120 66Q126 54 112 56C84 58 62 38 56 10Q62 34 42 52Z', c.ocean.shade)}</g>`;

// Hangs down from the shoulder; long enough to cover her mouth.
const flipper = c => path('M-26-14C-40 30-36 96-8 146C2 162 26 158 34 138C48 96 44 34 24-12C16-30-18-32-26-14Z', c.ocean.base) +
  path('M6 156C22 158 30 150 34 138C48 96 44 34 24-12C20-20 12-24 4-25C26 30 28 100 6 156Z', c.ocean.shade) + sheen('M-14 14Q-18 58-6 100', 11, 0.3);

const spout = c => part('spout', `${path('M-7 6C-10-24-34-40-60-30Q-74-24-70-12C-62-22-46-22-34-10C-26-2-18 6-14 8ZM7 6C10-24 34-40 60-30Q74-24 70-12C62-22 46-22 34-10C26-2 18 6 14 8ZM-8 8C-6-20-10-36-4-52Q0-60 4-52C10-36 6-20 8 8Z', '#fff', 'opacity=".9"')}`);
const barnacle = (c, x, y, k) => `<g transform="translate(${x} ${y}) rotate(${x * 0.16}) scale(${k})">${path('M-15 9Q-10-13 0-13T15 9Q0 16-15 9Z', c.stone.light)}${path('M15 9Q10-13 0-13Q8 2 2 12Q10 12 15 9Z', c.stone.base)}${oval(0, -10, 6, 3.6, c.ink.light)}</g>`;

export const whaleArt = ({ color: c }, look) => `
  ${part('flukes', flukes(c))}
  ${part('blow', oval(0, 2, 24, 8, c.ocean.shade) + spout(c))}
  ${part('body', body(c, look))}
  ${part('face', `
    ${[-1, 1].map(k => part('cheek', oval(0, 0, 50, 40, c.berry.light, 'opacity=".55"') + sheen('M-28-10Q-22-24-6-26', 7, 0.5), `data-side="${k}"`)).join('')}
    ${eyesArt({ gap: 236, r: 25 })}
    ${mouths(c, { x: 0, y: 34, w: 44 })}
    ${look === 'plain' ? barnacle(c, 104, -112, 1.25) + barnacle(c, 134, -88, 0.95) : ''}`)}
  ${[-1, 1].map(side => `<g class="arm" data-side="${side}"><g transform="scale(${side} 1)"><g class="upper">${flipper(c)}</g></g></g>`).join('')}`;
