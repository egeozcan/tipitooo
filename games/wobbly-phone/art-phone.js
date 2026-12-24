// Shell phones, and Ding, the tiny hermit crab who lives in the travelling one.
import { path, line, dot, oval, at, dizzyEyes } from './shapes.js';

// The turns of the shell, from its point to its mouth: x, y, half width, half height, lean.
const TURNS = [[76, -40, 10, 10, 0], [60, -31, 17, 21, 24], [34, -19, 30, 34, 22], [-10, 0, 54, 46, 12]];

// Each turn is an egg with a coral band round it and its own light and shade.
function turn({ color: C, mix }, [x, y, w, h, lean]) {
  const cream = mix(C.sand.light, '#ffffff', 0.4);
  const band = k => `M${w * (k - 0.16)} ${-h * 0.98}C${w * (k + 0.2)} ${-h * 0.4} ${w * (k + 0.2)} ${h * 0.4} ${w * (k - 0.16)} ${h * 0.96}L${w * (k + 0.18)} ${h * 0.86}C${w * (k + 0.5)} ${h * 0.4} ${w * (k + 0.5)} ${-h * 0.4} ${w * (k + 0.18)} ${-h * 0.88}Z`;
  return at(x, y, oval(0, 0, w, h, C.sand.shade) + oval(-w * 0.05, -h * 0.07, w * 0.94, h * 0.92, cream) +
    (w > 12 ? path(band(0.3), C.coral.base) + path(`M${w * 0.42} ${h * 0.8}C${w * 0.7} ${h * 0.5} ${w * 0.76} ${h * 0.1} ${w * 0.74} ${-h * 0.1}L${w * 0.42} ${h * 0.35}L${w * 0.2} ${h * 0.94}Z`, C.coral.shade, 'opacity=".6"') : '') +
    path(`M${-w * 0.55} ${-h * 0.62}C${-w * 0.2} ${-h * 0.95} ${w * 0.3} ${-h * 0.95} ${w * 0.55} ${-h * 0.66}C${w * 0.2} ${-h * 0.76} ${-w * 0.2} ${-h * 0.72} ${-w * 0.55} ${-h * 0.62}Z`, '#ffffff', 'opacity=".8"'),
  `rotate(${lean})`);
}

// A shell w units wide around 0,0, with its mouth on the left and little round buttons.
export function shell(kit, w = 130) {
  const { color: C } = kit;
  const buttons = [0, 1, 2].flatMap(c => [0, 1].map(r => dot(-22 + c * 13 + r * 1, -10 + r * 14 + c * 2, 5, C.ink.light))).join('');
  return `<g transform="scale(${w / 150})">` + TURNS.map(t => turn(kit, t)).join('') +
    path('M-64-4C-66-30-52-46-36-46C-24-26-24 22-40 42C-56 38-63 18-64-4Z', C.berry.light) +
    path('M-58-4C-59-22-51-35-42-36C-33-18-34 16-45 32C-54 26-58 12-58-4Z', C.berry.shade) +
    buttons + '</g>';
}

const stalk = (C, x, tip, r, eye) => line(`M${x} -30Q${x + (tip[0] - x) * 0.2} ${tip[1] + 8} ${tip[0]} ${tip[1]}`, C.tangerine.base, 8) + at(tip[0], tip[1], eye(r));

function dingEyes({ color: C, art }, pose) {
  const ball = look => r => dot(0, 0, r, '#ffffff') + `<g class="tp-eyes">${dot(look[0] * r * 0.34, look[1] * r * 0.34, r * 0.62, C.ink.base)}${dot(look[0] * r * 0.34 - r * 0.2, look[1] * r * 0.34 - r * 0.24, r * 0.2, '#ffffff')}</g>`;
  const closed = d => r => dot(0, 0, r, C.tangerine.light) + line(d(r), C.ink.base, 4.5);
  const eye = {
    ring: ball([0.2, -0.2]), held: ball([0, 0]), wait: ball([1, 0]),
    whee: closed(r => `M${-r * 0.6} ${r * 0.3}Q0 ${-r} ${r * 0.6} ${r * 0.3}`),
    hic: closed(r => `M${-r * 0.5} ${-r * 0.5}L${r * 0.4} 0L${-r * 0.5} ${r * 0.5}`),
    dizzy: r => dot(0, 0, r, '#ffffff') + dizzyEyes(0, 0, 0, r * 0.8, C.ink.base).split('</g>')[0] + '</g>',
  }[pose];
  const r = pose === 'held' ? 16 : 14;
  return stalk(C, -44, [-62, -66], r, eye) + stalk(C, -34, [-28, -72], r, eye);
}

const bell = C => path('M-15 12C-15-4-10-16 0-16C10-16 15-4 15 12Q0 18-15 12Z', C.sun.base) + path('M4-15C12-12 15-2 15 12Q10 15 4 15Z', C.sun.shade) +
  path('M-9 6C-9-4-6-10-1-12C-4-6-4 2-5 8Z', C.sun.light) + dot(0, 17, 5, C.sun.shade) + line('M0-16v-6', C.sun.shade, 5);

// Ding's phone. Its origin is the end of the cord; the shell stands above it, clear of the finger.
export function dingPhone(kit, pose) {
  const { color: C } = kit;
  return at(0, 0, `<g class="bell" data-x="-66" data-y="-22">${line('M-52-32Q-74-24-84-34', C.tangerine.base, 10)}${dot(-86, -36, 9, C.tangerine.base)}${at(-90, -14, bell(C))}</g>`) +
    at(6, -52, shell(kit, 138)) +
    path('M-60-46C-58-30-46-22-36-26C-28-30-26-42-30-50C-40-58-56-58-60-46Z', C.tangerine.base) +
    path('M-36-26C-28-30-26-42-30-50C-34-40-42-32-54-30C-48-24-42-24-36-26Z', C.tangerine.shade) +
    dingEyes(kit, pose) +
    (pose === 'held' || pose === 'dizzy' ? oval(-45, -38, 4.5, 5.5, C.ink.shade) : line('M-51-40q6 6 12 0', C.ink.base, 4)) +
    // the plug where the cord goes in
    path('M-13 0C-14-14-8-20 0-20C8-20 14-14 13 0Q0 7-13 0Z', C.ink.light) + path('M4-19C11-17 14-10 13 0Q8 3 4 3Z', C.ink.base);
}
