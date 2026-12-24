// Poff the pufferfish. The body is drawn with a radius of 100 and stretched; everything else is placed part by part,
// because his cap, his fins and his tail never grow.
import { eyesArt } from './eyes.js';
import { at, dot, line, oval, part, path } from './paint.js';

// Round the edge, clockwise from the top in degrees. The gap at the bottom is where he sits.
export const SPIKES = [-154, -132, -110, -88, -66, -45, -26, -9, 9, 26, 45, 66, 88, 110, 132, 154];
// Fractions of his half width and half height.
export const FRECKLES = [[-0.5, -0.66, 1], [-0.24, -0.76, 0.7], [0.58, -0.6, 1], [0.35, -0.78, 0.65], [0.84, -0.18, 0.8]];

const SPIKE = 'M-17 14C-13-6-9-26-5-34Q0-42 5-34C9-26 13-6 17 14Z';
const spike = c => path(SPIKE, c.tangerine.base) + path('M3-38C9-26 13-6 17 14H2Q9-10 3-38Z', c.tangerine.shade);

const body = c => `
  ${dot(0, 0, 100, c.sun.base)}
  ${path('M71-70.4A100 100 0 0 1-82.6 56.4A101 101 0 0 0 71-70.4Z', c.sun.shade)}
  ${path('M-88-28C-82-62-54-86-18-91C-44-76-66-52-74-22C-78-8-91-12-88-28Z', c.sun.light)}`;

const belly = c => oval(0, 0, 72, 55, c.sand.light) + path('M70-13A72 55 0 0 1-22 52.4C24 48 58 26 70-13Z', c.sand.base);

const LIP = { round: 'M0-46C34-46 54-26 54 0S34 46 0 46S-54 26-54 0S-34-46 0-46Z' };

// Lips are 100 wide and scaled. O: gulping. Shut: holding it in. Smile. Blow: puckered up.
const lips = c => `
  ${part('O', path(LIP.round, c.coral.shade) + path('M-3-46C30-46 48-26 48-3S28 38-3 38S-54 23-54-3S-34-46-3-46Z', c.coral.base) +
    oval(0, 0, 29, 25, c.ink.shade) + path('M-20 17Q0 2 20 17Q0 32-20 17Z', c.coral.shade) + line('M-38-18Q-28-36-8-37', c.coral.light, 9), 'display="none"')}
  ${part('shut', path('M0-31C38-33 60-18 60 1S38 34 0 33S-60 20-60 1S-38-33 0-31Z', c.coral.shade) + path('M-2-31C34-32 56-19 55-3S34 24-2 23S-59 13-59-3S-38-32-2-31Z', c.coral.base) +
    line('M-38 1Q-19-7 0 1T38 1', c.ink.shade, 7) + line('M-42-13Q-32-22-14-22', c.coral.light, 8), 'display="none"')}
  ${part('smile', path('M-66-12Q0 12 66-12Q62 50 0 52Q-62 50-66-12Z', c.ink.shade) + path('M-34 40Q0 14 34 40Q20 51 0 52Q-20 51-34 40Z', c.coral.shade) +
    line('M-68-14Q0 14 68-14', c.coral.base, 19) + line('M-52-12Q-30-4-12-2', c.coral.light, 6))}
  ${part('blow', path('M0-38C28-44 44-20 42 0S28 42 0 38S-42 22-42 0S-28-44 0-38Z', c.coral.shade) + path('M-3-37C22-42 37-20 36-2S22 33-3 31S-42 20-42-2S-26-42-3-37Z', c.coral.base) +
    oval(0, 0, 15, 14, c.ink.shade) + line('M-30-16L-40-22M-32 14L-42 20M30-16L40-22M32 14L42 20', c.coral.shade, 6), 'display="none"')}`;

const fan = c => path('M0-10C10-22 24-27 32-23Q36-18 31-12Q41-8 38 0Q41 8 31 12Q36 18 32 23C24 27 10 22 0 10Z', c.tangerine.base) +
  path('M31 12Q36 18 32 23C24 27 10 22 0 10Q18 14 31 12Z', c.tangerine.shade) + line('M9-5L25-11M10 0H29M9 5L24 11', c.tangerine.shade, 3);

const tail = c => path('M6 0C-6-8-14-24-30-27C-38-27-38-18-34-12Q-42-6-37 0Q-42 7-34 12C-38 19-37 28-29 27C-14 23-6 8 6 0Z', c.tangerine.shade) +
  path('M4-1C-7-8-15-22-29-24C-35-24-35-17-31-11Q-39-6-34-1Z', c.tangerine.base) + line('M-10 0H-24M-11 6L-23 15', c.cocoa.base, 2.6, 'opacity=".45"');

// What he brings back from above the sea after the whale has sent him there.
export const SOUVENIRS = {
  boat: c => `${path('M-22-6H22Q18 8 10 9H-12Q-19 8-22-6Z', c.snow.shade)}${path('M-22-6L0-32L22-6L8 0H-8Z', '#fff')}${path('M0-32L22-6L8 0Z', c.stone.light)}${path('M-22-6L-8 0L-12 9Q-19 8-22-6Z', '#fff')}`,
  feather: c => `<g transform="rotate(24)">${path('M0 6C-16-8-16-34 2-52C18-36 14-8 0 6Z', '#fff')}${path('M0 6C14-8 18-36 2-52C6-34 4-12 0 6Z', c.stone.light)}${line('M-2 12C0-10 0-28 2-42', c.stone.shade, 2.6)}</g>`,
  melon: c => `<g transform="rotate(-8)">${path('M-28-14A28 28 0 0 0 28-14Z', c.leaf.base)}${path('M-24-15A24 24 0 0 0 24-15Z', c.leaf.light)}${path('M-20-15A20 20 0 0 0 20-15Z', c.coral.base)}${dot(-8, -9, 2, c.ink.base)}${dot(1, -4, 2, c.ink.base)}${dot(9, -10, 2, c.ink.base)}</g>`,
};

const cap = c => `
  ${part('ribbon', part('tail-a', line('M0 0C-8 4-14 14-22 24', c.coral.shade, 7)) + part('tail-b', line('M0 0C-11 0-20 8-30 14', c.coral.base, 7)), 'transform="translate(-20 -6)"')}
  ${path('M-27-13C-31-27-14-33 1-32C17-33 31-26 27-13Z', c.snow.base)}
  ${path('M27-13C31-26 17-33 1-32C14-29 18-21 14-13Z', c.snow.shade)}
  ${path('M-23-15H23Q26-6 23 2Q0 8-23 2Q-26-6-23-15Z', c.ocean.base)}
  ${path('M23-15Q26-6 23 2Q12 5 2 5Q14-4 12-15Z', c.ocean.shade)}
  ${dot(1, -33, 5.5, c.coral.base)}
  ${part('souvenir', '', 'transform="translate(1 -34)"')}`;

// The flat patch where a very big cheek presses against the picture's glass: no curve and no shade any more,
// only a pale, even spot with a breath of mist around it and two reflections that belong to the glass.
const PRESSED = 'M-97 6C-101-50-66-90-8-94C48-98 95-66 97-8C99 50 62 92 4 95C-52 98-93 60-97 6Z';
const glass = (c, mix) => `
  ${path(PRESSED, '#fff', 'transform="scale(1.12)" opacity=".28"')}
  ${path(PRESSED, mix(c.sun.light, c.snow.base, 0.42))}
  ${path('M-62 30L18-62L42-46L-46 56Z', '#fff', 'opacity=".5"')}${path('M-32 64L56-34L66-22L-20 74Z', '#fff', 'opacity=".5"')}`;

export const poffArt = ({ color: c, mix }) => `
  ${part('behind', part('tail', tail(c)))}
  ${part('spikes', SPIKES.map(() => part('spike', spike(c))).join(''))}
  ${part('body', body(c))}
  ${part('belly', belly(c))}
  ${part('bulge', oval(0, 0, 100, 100, '#fff'), 'opacity="0"')}
  ${part('freckles', FRECKLES.map(() => part('freckle', oval(0, 0, 10, 8.5, c.tangerine.base))).join(''))}
  ${part('gloss', oval(0, 0, 100, 60, '#fff'), 'opacity="0"')}
  ${part('glass', glass(c, mix), 'opacity="0"')}
  ${[-1, 1].map(side => part('cheek', dot(0, 0, 100, mix(c.sun.base, c.sun.light, 0.6)) + path('M71-71A100 100 0 1 1-71 71A104 104 0 0 0 71-71Z', c.sun.shade, 'opacity=".5"') + dot(2, 4, 74, c.coral.base, 'opacity=".45"'), `data-side="${side}"`)).join('')}
  ${eyesArt()}
  ${part('lips', lips(c))}
  ${part('cap', cap(c))}
  ${[-1, 1].map(side => part('fin', `<g transform="scale(${side} 1)">${fan(c)}</g>`, `data-side="${side}"`)).join('')}`;
