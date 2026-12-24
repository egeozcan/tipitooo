// The noisy things Olga swallows: how they look, how they move, and whose they are.
import { art, circle, color, crescent, cut, line, mix } from './paper.js';

const ball = () => `
  ${cut('ball', circle(72), color.coral.base, `
    <circle cx="-14" cy="-14" r="58" fill="${color.coral.light}" opacity=".4"/>
    ${crescent(72, color.coral.shade)}`)}
  <g transform="rotate(-12)">${art.star(34)}</g>
  <path d="M-52-26Q-44-46-26-53" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>`;

const clock = () => `
  ${line('M-36 54L-50 74M36 54L50 74', color.lagoon.shade, 15)}
  ${line('M-22-66Q0-92 22-66', color.lagoon.shade, 9)}
  ${[-1, 1].map(side => `<g transform="translate(${side * 42} -52) rotate(${side * 38})">
    <path d="M-28 6A28 28 0 0 1 28 6Z" fill="${color.sun.base}"/>
    <path d="M6-21A28 28 0 0 1 28 6H8Q14-8 6-21Z" fill="${color.sun.shade}"/></g>`).join('')}
  ${cut('clock', circle(66), color.lagoon.base, `
    <path d="M-66 0A66 66 0 0 1 0-66L-20-40L-50 20Z" fill="${color.lagoon.light}"/>
    <path d="M70-20A74 74 0 0 1-40 74L70 80Z" fill="${color.lagoon.shade}"/>`)}
  <circle r="47" fill="#fff"/>
  <path d="M47 0A47 47 0 0 1-24 40A54 54 0 0 0 40-24A47 47 0 0 1 47 0Z" fill="${color.snow.shade}"/>
  <g fill="${color.stone.base}"><circle cy="-36" r="4.5"/><circle cy="36" r="4.5"/><circle cx="-36" r="4.5"/><circle cx="36" r="4.5"/></g>
  ${line('M0 0L-14-20', color.ink.base, 9)}${line('M0 0L25-12', color.ink.base, 7)}
  <circle r="7" fill="${color.coral.base}"/>`;

const kettle = () => `
  <g class="steam" opacity="0" fill="#fff"><circle cx="86" cy="-62" r="12"/><circle cx="98" cy="-84" r="16"/><circle cx="92" cy="-110" r="11"/></g>
  ${line('M-40-28C-44-92 40-92 38-28', color.cocoa.base, 14)}
  ${line('M-26-56C-14-76 8-78 22-64', color.cocoa.light, 6)}
  <path d="M42 22C70 18 60-22 82-44L100-28C84-8 88 42 46 52Z" fill="${color.ocean.shade}"/>
  <path d="M76-50Q92-54 106-32L98-24Q88-42 74-40Z" fill="${color.ocean.base}"/>
  ${cut('kettle', 'M-66 18C-66-22-34-38 0-38C34-38 64-22 64 18C64 48 48 62 30 62H-32C-50 62-66 48-66 18Z', color.ocean.base, `
    <path d="M-70 20C-70-30-30-44 6-40C-26-30-48-6-48 30Z" fill="${color.ocean.light}"/>
    <path d="M70-20C64 30 30 52-46 54L-20 80H80Z" fill="${color.ocean.shade}"/>`)}
  <path d="M-34-36Q0-54 34-36Q0-26-34-36Z" fill="${color.ocean.light}"/>
  <circle cy="-50" r="10" fill="${color.sun.base}"/>
  <g fill="#fff"><circle cx="-18" cy="14" r="7"/><circle cx="12" cy="2" r="7"/><circle cx="8" cy="32" r="7"/></g>`;

const bikebell = () => `
  ${line('M-66 56H66', color.ink.light, 26)}${line('M-64 50H20', color.stone.shade, 7)}
  <path d="M-24 26H24V72H-24Z" fill="${color.coral.base}"/><path d="M6 26H24V72H6Z" fill="${color.coral.shade}"/>
  ${line('M34 26Q74 30 84 2', color.stone.shade, 12)}
  <ellipse cx="86" cy="-10" rx="17" ry="20" fill="${color.coral.base}"/><ellipse cx="81" cy="-16" rx="7" ry="9" fill="${color.coral.light}"/>
  ${cut('bikebell', 'M-70 26C-72-28-40-62 0-62C40-62 72-28 70 26Q70 36 60 36H-60Q-70 36-70 26Z', color.stone.light, `
    <path d="M-56 20C-54-20-30-48-4-52C-26-34-30-6-28 20Z" fill="#fff"/>
    <path d="M26-70C58-40 52 10 32 40H90V-60Z" fill="${color.stone.base}"/>
    <path d="M-76 18H76V40H-76Z" fill="${color.stone.shade}"/><path d="M-76 18H-10V40H-76Z" fill="${color.stone.base}"/>`)}
  <path d="M-15-59Q0-80 15-59Z" fill="${color.stone.shade}"/>`;

// One drawing in two sizes, so that only big and small, low and high, tell them apart.
const bell = (name, metal, clapper) => `
  <circle cy="62" r="15" fill="${clapper}"/><circle cx="-4" cy="58" r="5" fill="#fff" opacity=".5"/>
  ${cut(name, 'M-30-52Q-28-62-16-62H16Q28-62 30-52C38-6 52 26 72 46Q78 58 64 60H-64Q-78 58-72 46C-52 26-38-6-30-52Z', metal.base, `
    <path d="M-34-66H-6C-12 0-28 30-50 62H-90Z" fill="${metal.light}"/>
    <path d="M14-66C18 0 34 34 40 66H90V-66Z" fill="${metal.shade}"/>
    <path d="M-90 44H90V70H-90Z" fill="${metal.shade}" opacity=".55"/>`)}`;

const cowbell = () => `
  ${line('M-18-58C-22-88 22-88 18-58', color.cocoa.base, 12)}
  ${bell('cowbell', { base: color.sun.shade, light: color.sun.base, shade: mix(color.sun.shade, color.cocoa.base, 0.45) }, color.cocoa.shade)}`;

const tinybell = () => `<g transform="scale(.46)">
  ${bell('tinybell', { base: color.sun.base, light: '#FFF3C4', shade: color.sun.shade }, color.cocoa.base)}
  <path d="M0-66C-24-104-66-100-62-72C-60-52-26-54 0-66C24-104 66-100 62-72C60-52 26-54 0-66Z" fill="${color.berry.base}"/>
  <path d="M0-66C24-104 66-100 62-72C60-62 48-58 36-58C44-66 40-82 26-84C16-84 6-76 0-66Z" fill="${color.berry.shade}"/>
  <circle cy="-66" r="13" fill="${color.berry.light}"/></g>`;

// Lies across, 140 x 64, grip on the left.
const key = () => `
  <path d="M-14-8H58Q70-8 70 2V24Q70 30 64 30H56Q50 30 50 24V12H40V20Q40 26 34 26H28Q22 26 22 20V12H-14Z" fill="${color.sun.shade}"/>
  <path d="M-14-10H56Q66-10 66-2L-14 4Z" fill="${color.sun.light}"/>
  <path d="M-10 0C-30 38-66 38-69 12C-70 2-62-2-58 0C-62-2-70-4-69-14C-66-40-30-38-10 0Z" fill="${color.sun.base}"/>
  <path d="M-10 0C-30 38-66 38-69 12C-60 26-40 24-22 0Z" fill="${color.sun.shade}"/>
  <path d="M-26 0C-38 16-52 18-54 8C-54 3-51 1-49 0C-51-1-54-3-54-9C-52-18-38-16-26 0Z" fill="${color.coral.base}"/>
  <path d="M-62-16C-58-26-48-28-38-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;

export const THING_ART = { ball, clock, kettle, bikebell, cowbell, tinybell, key };

const jump = (t, from, ms, height) => {
  const k = (t - from) / ms;
  return k > 0 && k < 1 ? -4 * height * k * (1 - k) : 0;
};
const landing = (t, at) => (t > at && t < at + 110 ? Math.sin(((t - at) / 110) * Math.PI) : 0);

// How each thing moves while it sounds, on the very beats of its sound. The lump in the belly, the
// picture in the bubble, the thing itself and its owner all play the same function, so a child can
// match by wobble when the sound is off. sq squashes: wider and flatter.
const MOVES = {
  ball: t => ({
    dy: jump(t, 0, 260, 30) + jump(t, 260, 260, 30) + jump(t, 520, 190, 14),
    sq: 0.2 * (landing(t, 230) + landing(t, 490) + 0.6 * landing(t, 700)),
  }),
  clock: t => ({ dx: 12 * Math.sin(t * 0.126), rot: 3 * Math.sin(t * 0.126 + 1) }),
  kettle: t => ({ s: t < 900 ? 1 + 0.3 * (t / 900) ** 1.4 : 1 + 0.3 * Math.max(0, 1 - (t - 900) / 160) }),
  bikebell: t => {
    const side = t < 80 ? -t / 80 : t < 330 ? -1 : t < 400 ? -1 + (2 * (t - 330)) / 70 : t < 660 ? 1 : Math.max(0, 1 - (t - 660) / 120);
    return { dx: 28 * side, dy: 10 * Math.abs(side), rot: 16 * side };
  },
  cowbell: t => ({ dx: -32 * Math.sin((t / 1300) * 2 * Math.PI), rot: 14 * Math.sin((t / 1300) * 2 * Math.PI) }),
  tinybell: t => ({ dx: 11 * Math.sin(((t + 85) / 170) * Math.PI) * (t < 60 ? t / 60 : 1), dy: [0, 170, 340, 510].reduce((sum, at) => sum + jump(t, at, 165, 14), 0) }),
  tractor: t => {
    const kick = [0, 150, 330, 480, 660, 810].reduce((sum, at) => sum + jump(t, at, 130, 9), 0);
    return { dy: kick, dx: 4 * Math.sin(t * 0.05) };
  },
  key: t => ({ dx: t < 200 ? 8 * Math.sin((t / 200) * 6 * Math.PI) : 0, dy: jump(t, 260, 160, 6) + jump(t, 460, 160, 6) }),
};
export const LENGTH = { ball: 810, clock: 800, kettle: 1150, bikebell: 780, cowbell: 1300, tinybell: 690, tractor: 950, key: 640 };
const REST = { dx: 0, dy: 0, rot: 0, s: 1, sq: 0 };

// The movement of a thing, t ms after its sound began.
export const signature = (name, t) => (t >= 0 && t < LENGTH[name] ? { ...REST, ...MOVES[name](t) } : REST);

// The same movement as an SVG transform around the point x, y.
export function transformOf({ dx, dy, rot, s, sq }, x = 0, y = 0) {
  return `translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${(s * (1 + sq)).toFixed(3)} ${(s * (1 - sq)).toFixed(3)}) translate(${-x} ${-y})`;
}

export const OWNER = { ball: 'puppy', clock: 'rooster', kettle: 'pig', bikebell: 'duck', cowbell: 'cow', tinybell: 'chick' };
export const THING_OF = Object.fromEntries(Object.entries(OWNER).map(([thing, owner]) => [owner, thing]));
