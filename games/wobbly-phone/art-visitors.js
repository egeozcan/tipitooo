// Whoever falls down from above in the finale. Origin: the middle of a box 220 high, feet at 110.
import { path, line, dot, oval, at, lit } from './shapes.js';
import { guess, openUmbrella } from './art-things.js';
import { staring } from './faces.js';

const ball = (C, r) => lit(`M0 ${-r}A${r} ${r} 0 1 1-.1 ${-r}Z`, { base: '#ffffff', shade: C.stone.light }, { w: r * 2, h: r * 2, k: 0.91 });

function snowman({ color: C, art }, { thing, mood }) {
  const nose = thing ? at(-4, 8, `<g transform="rotate(200) scale(.62)">${path('M0-13C20-12 50-4 62 4C46 12 18 14 0 13Q-8 0 0-13Z', C.tangerine.base)}${path('M6 13C20 13 46 11 62 4C46 6 20 4 4 6Z', C.tangerine.shade)}</g>`) : '';
  const eyes = mood === 'happy' ? art.eyes(0, -8, 30, 7, { happy: true }) : art.eyes(0, -8, 30, 7, { look: [0, 0.2] });
  return art.shadow(74, 12, 110) +
    `<g class="ball" data-y="56">${at(0, 56, ball(C, 55))}</g>` +
    `<g class="ball" data-y="-14">${at(0, -14, line('M36-6L78-34M62-24L66-42M62-24L82-20', C.cocoa.base, 8) + line('M-36-6L-78-30M-62-21L-64-40M-62-21L-82-14', C.cocoa.base, 8) + ball(C, 41) + [-6, 14].map(y => dot(0, y, 5, C.ink.light)).join(''))}</g>` +
    `<g class="ball" data-y="-72">${at(0, -72, ball(C, 35) + path('M-30 20Q0 36 30 20L33 31Q0 48-33 31Z', C.lagoon.base) + path('M12 30L30 28L34 58L18 60Z', C.lagoon.shade) + eyes + nose + (mood === 'happy' ? art.smile(0, 14, 24, {}) : line('M-7 17h14', C.ink.base, 4)) + art.cheeks(0, 8, 50, 7))}</g>`;
}

// Fast asleep on his back, feet in the air.
function gull({ color: C, art }, { thing }) {
  return art.shadow(112, 13, 110) +
    line('M24 14L18-44M56 18L62-36', C.tangerine.base, 8) + [[14, -48, -12], [66, -40, 14]].map(([x, y, a]) => at(x, y, path('M-16-6C-10-24 10-24 16-6L6-10L0 0L-6-10Z', C.tangerine.base), `rotate(${a})`)).join('') +
    (thing ? at(-100, 82, guess({ color: C }, 'pillow'), 'scale(1.35)') : '') +
    path('M84 56C108 44 128 46 140 34C142 60 124 88 92 88Z', C.stone.base) +
    path('M-70 62C-60 20-10 2 34 8C82 14 104 46 96 76C86 106 20 114-26 106C-60 100-76 86-70 62Z', C.stone.light) +
    path('M-70 62C-60 20-10 2 34 8C70 14 88 36 82 60C70 88 10 98-30 94C-60 90-74 80-70 62Z', '#ffffff') +
    path('M-10 78C6 54 60 52 118 98C70 112 10 116-10 78Z', C.stone.base) + path('M70 74C92 80 108 90 118 98C100 104 80 106 62 106Z', C.stone.shade) +
    at(-86, thing ? 38 : 58, path('M-40 6C-42-26-18-42 6-38C32-34 44-12 38 12C32 36 6 44-14 38C-32 34-40 22-40 6Z', C.stone.light) + path('M-40 6C-42-26-18-42 6-38C28-34 36-14 31 8C26 28 4 36-14 33C-32 30-40 20-40 6Z', '#ffffff') +
      path('M-28-20C-44-34-64-44-72-34C-74-26-54-10-38-4Z', C.tangerine.base) + path('M-34-10C-48-14-62-22-68-24C-64-16-52-4-40 0Z', C.tangerine.shade) + art.eyes(-6, -8, 26, 8, { asleep: true }) + art.cheeks(0, 8, 42, 8));
}

function duck({ color: C, art }, { thing, mood }) {
  const eye = mood === 'happy' ? art.eyes(-30, -50, 0, 12, { happy: true }) : art.eyes(-30, -50, 0, 11, { look: [-0.5, 0] });
  return art.shadow(108, 13, 110) + (thing ? at(0, 98, guess({ color: C }, 'soap').replace(/<circle[^>]*>/g, ''), 'scale(2.3 .7)') : '') +
    lit('M-86 40C-88 6-40 8-22 0C10-14 50 18 72 2C88-10 100-32 110-22C122 10 112 104 14 104C-54 104-84 80-86 40Z', C.sun, { w: 204, h: 130, cx: 14, cy: 38, k: 0.93 }) +
    path('M-14 34C16 16 58 32 84 20C82 60 44 82 12 74C-10 68-22 50-14 34Z', C.sun.shade) + path('M-8 34C16 20 52 32 76 24C70 52 40 70 14 64C-6 58-16 46-8 34Z', C.sun.light) +
    lit('M-80-46C-80-84-54-106-24-106C8-106 32-82 32-48C32-14 8 6-24 6C-56 6-80-12-80-46Z', C.sun, { w: 112, h: 112, cx: -24, cy: -50, k: 0.92 }) +
    path('M-66-64C-62-84-46-96-28-96C-42-86-50-74-52-60C-54-52-66-54-66-64Z', C.sun.light) +
    path('M-66-46C-84-52-104-48-116-38C-124-28-116-20-104-22C-116-16-112-6-100-6C-84-6-70-14-62-24Z', C.coral.base) + path('M-104-22C-92-26-78-28-62-24C-70-14-84-6-100-6C-112-6-116-16-104-22Z', C.coral.shade) +
    eye + art.cheeks(-4, -30, 0, 11);
}

function rowing({ color: C, art }, { thing, mood }) {
  const oar = (x, blade) => at(x, 34, `<g class="oar">${line('M-14-44L34 62', C.cocoa.shade, 11)}${blade}</g>`);
  return art.shadow(140, 13, 110) + at(-4, -36, art.tipi({ pose: mood === 'happy' ? 'toot' : 'idle' }), 'scale(.86)') +
    path('M-146 26C-120 40 110 40 146 22C142 70 118 104 82 104H-86C-120 104-140 70-146 26Z', C.cocoa.shade) +
    path('M-146 26C-120 40 110 40 146 22C143 52 130 78 106 88H-104C-126 80-142 56-146 26Z', C.cocoa.base) +
    line('M-136 54C-80 66 80 66 136 50', C.cocoa.shade, 5) + path('M-150 18C-120 34 110 34 150 14Q152 26 146 31C110 46-120 46-147 35Q-153 26-150 18Z', C.cocoa.light) +
    [-86, 86].map(x => dot(x, 74, 9, C.sun.base)).join('') +
    oar(-30, path('M26 46C44 50 56 76 48 100C30 96 18 72 26 46Z', C.cocoa.light)) +
    (thing ? at(74, 34, `<g class="oar" >${at(6, 26, guess({ color: C }, 'spoon'), 'rotate(118) scale(1.35)')}</g>`) : '');
}

export const SPOUT = [-120, -92];
function whale({ color: C, art, mix }, { thing, mood }) {
  const belly = mix(C.ocean.light, '#ffffff', 0.55);
  const spout = `<g class="spout">${path('M-9 0C-8-30-14-50-34-52C-48-52-52-40-44-34C-60-40-58-66-36-68C-18-70-4-58 0-44C4-58 18-70 36-68C58-66 60-40 44-34C52-40 48-52 34-52C14-50 8-30 9 0Z', mix(C.ocean.light, '#ffffff', 0.45))}${line('M-22-58C-8-54-2-40-2-10', '#ffffff', 7)}${thing ? at(0, -78, openUmbrella({ color: C }), 'scale(.72)') : ''}</g>`;
  const wide = mood === 'happy' ? art.eyes(-20, 0, 170, 22, { happy: true }) : staring(art.eyes(-20, 0, 170, 29, { white: true }));
  return art.shadow(180, 15, 110) + at(...SPOUT, spout) +
    path('M150 46C176 40 180 4 164-22C184-30 200-20 204-4C210-20 226-26 240-14C238 24 214 66 176 92Z', C.ocean.shade) + path('M150 46C176 40 180 4 164-22C178-26 190-16 194 0C194 34 180 62 160 76Z', C.ocean.base) +
    path('M-206 16C-206-56-140-94-50-94C60-94 126-40 176 30C186 62 160 108 40 108H-90C-170 108-206 74-206 16Z', C.ocean.shade) +
    path('M-206 16C-206-56-140-94-50-94C52-94 112-44 154 22C130 60 60 84-50 84C-140 84-200 66-206 16Z', C.ocean.base) +
    path('M-196 54C-150 78 60 90 160 40C176 74 140 108 40 108H-90C-150 108-186 90-196 54Z', belly) + line('M-120 82C-70 94 20 94 76 78M-96 98C-50 106 0 104 40 98', C.ocean.light, 5) +
    path('M-184-20C-172-58-130-80-84-84C-120-68-146-46-156-14C-160-4-186-8-184-20Z', C.ocean.light) +
    path('M96 56C122 52 146 70 148 98C122 104 98 88 96 56Z', C.ocean.shade) + wide +
    (mood === 'happy' ? path('M-70 34Q-20 46 30 34C28 74 6 84-20 84C-46 84-68 74-70 34Z', C.ink.shade) + oval(-20, 70, 24, 10, C.coral.base) : `<g class="mouth">${oval(-20, 50, 25, 29, C.ink.shade)}${oval(-20, 65, 15, 11, C.coral.base)}</g>`) +
    art.cheeks(-20, 38, 236, 17, C.berry.base);
}

const VISITORS = { snowman, gull, duck, rowing, whale };
// look: { thing: has what it lost, mood: 'happy' }
export const visitor = (kit, id, look = {}) => VISITORS[id](kit, look);

// The rope tied in one enormous bow, in the four colours of the child's own cords.
export function bow({ color: C }, cordMarkup) {
  const tones = [C.tangerine, C.lagoon, C.berry, C.leaf];
  const loops = ['M0 0C-60-86-170-70-164-6C-158 56-60 50 0 0', 'M0 0C60-86 170-70 164-6C158 56 60 50 0 0', 'M0 0C-30 40-70 60-104 78', 'M0 0C30 40 70 60 104 78'];
  return [2, 3, 0, 1].map(i => cordMarkup(loops[i], tones[i], 1.1)).join('');
}
