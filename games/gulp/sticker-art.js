// The round stickers. They carry the whole question of round 4, so every face fills its disc
// and wears one bold mark that still reads small and in grey.
import { cut, line, blot } from './shapes.js';
import { slipper } from './figure-art.js';

const cat = ({ color, art }) => `
  <path d="M-36-10L-34-42C-34-46-30-47-27-44L-8-26ZM36-10L34-42C34-46 30-47 27-44L8-26Z" fill="${color.tangerine.shade}"/>
  ${cut('st-cat', 'M0-27C28-27 38-8 37 6C35 26 18 33 0 33C-18 33-35 26-37 6C-38-8-28-27 0-27Z', color.tangerine.base, `
    <path d="M44-10C44 34 10 44-14 32C18 26 28 4 22-30Z" fill="${color.tangerine.shade}"/>`)}
  ${blot(0, 17, 16, 11, color.sand.light)}
  ${[-24, 0, 24].map((x, i) => `<g transform="translate(${x} ${i === 1 ? -31 : -25}) rotate(${(i - 1) * 22})">
    <rect x="-12" y="-10" width="24" height="20" rx="8" fill="${color.berry.base}"/><rect x="-12" y="-3.5" width="24" height="7" fill="${color.berry.light}"/></g>`).join('')}
  ${art.eyes(0, 1, 36, 10)}<path d="M-30 2C-30-14-6-14-6 0Z" fill="${color.tangerine.light}"/><path d="M30 2C30-14 6-14 6 0Z" fill="${color.tangerine.light}"/>
  ${line('M-30 2.5L-6 0M30 2.5L6 0', color.ink.base, 3)}
  <path d="M-5 10H5L0 15Z" fill="${color.coral.base}"/>${line('M-6 20Q0 25 6 20', color.ink.base, 3.2)}`;

const mouse = ({ color, art, mix }) => `
  ${blot(-31, -6, 20, 21, color.stone.base)}${blot(31, -6, 20, 21, color.stone.shade)}${blot(-31, -4, 12, 13, color.berry.light)}${blot(31, -4, 12, 13, color.berry.light)}
  ${cut('st-mouse', 'M0-22C24-22 30-4 28 10C26 26 14 36 0 36C-14 36-26 26-28 10C-30-4-24-22 0-22Z', color.stone.light, `<path d="M34-10C34 30 8 44-10 36C12 26 20 6 14-24Z" fill="${color.stone.base}"/>`)}
  ${art.eyes(0, 6, 26, 8)}${blot(0, 20, 6.5, 5, color.berry.base)}${line('M-6 27Q0 31 6 27', color.ink.base, 3.2)}
  <g transform="translate(0 -20) rotate(-7)">${slipper(color, mix)}</g>`;


const frog = ({ color, art }) => `
  ${[-20, 20].map(x => blot(x, -25, 17, 17, x < 0 ? color.leaf.base : color.leaf.shade)).join('')}
  ${cut('st-frog', 'M0-20C28-20 40-4 40 10C39 27 20 34 0 34C-20 34-39 27-40 10C-40-4-28-20 0-20Z', color.leaf.base, `
    <path d="M46-10C46 34 8 46-16 34C20 28 30 6 24-24Z" fill="${color.leaf.shade}"/>
    ${blot(0, 34, 28, 13, color.lime.light)}`)}
  ${art.eyes(0, -26, 40, 12, { white: true })}
  ${line('M-26 6Q0 24 26 6', color.ink.base, 4.5)}${blot(-31, 8, 5, 4, color.coral.base, 'opacity=".5"')}${blot(31, 8, 5, 4, color.coral.base, 'opacity=".5"')}`;

const badger = ({ color, art, mix }) => `
  ${blot(-28, -23, 11, 11, color.ink.base)}${blot(28, -23, 11, 11, color.ink.base)}${blot(-28, -22, 5.5, 5.5, color.snow.shade)}${blot(28, -22, 5.5, 5.5, color.snow.shade)}
  ${cut('st-badger', 'M0-34C26-34 40-12 36 6C32 24 16 36 0 36C-16 36-32 24-36 6C-40-12-26-34 0-34Z', color.snow.base, `
    <path d="M-30-40C-6-34-8-6-12 14C-14 22-24 24-28 18C-36 4-40-24-30-40ZM30-40C6-34 8-6 12 14C14 22 24 24 28 18C36 4 40-24 30-40Z" fill="${color.ink.base}"/>
    <path d="M40 0C36 34 8 44-10 36C12 32 26 16 28-4Z" fill="${color.snow.shade}" opacity=".9"/>`)}
  ${art.eyes(0, -3, 38, 8, { white: true })}
  ${blot(0, 24, 17, 10, color.coral.base)}${blot(0, 15, 9, 6.5, color.ink.base)}${blot(-3, 13, 2.6, 1.8, mix(color.ink.light, '#ffffff', 0.4))}${line('M-7 25Q0 30 7 25', color.coral.shade, 3.4)}`;

const penguin = ({ color, art }) => `
  ${cut('st-penguin', 'M0-34C26-34 38-14 38 4C38 26 20 37 0 37C-20 37-38 26-38 4C-38-14-26-34 0-34Z', color.ink.base, `<path d="M0-10C6-24 31-22 31 2C31 26 16 40 0 40C-16 40-31 26-31 2C-31-22-6-24 0-10Z" fill="${color.snow.base}"/>`)}
  ${art.eyes(0, 2, 30, 8)}
  <path d="M-11 15C-8 9 8 9 11 15C8 22 3 24 0 24C-3 24-8 22-11 15Z" fill="${color.tangerine.base}"/>
  <g transform="translate(2 -26) rotate(9)"><path d="M-30 4C-42-14-26-24 0-24C26-24 40-14 30 4Z" fill="${color.coral.base}"/><path d="M-34 3Q0 12 34 3L33 11Q0 20-33 11Z" fill="${color.ink.light}"/><rect x="-10" y="-17" width="20" height="14" rx="3" fill="#fff"/><path d="M-8-15L0-8L8-15" stroke="${color.coral.base}" stroke-width="2.6" fill="none"/></g>`;

const FACES = { cat, mouse, frog, badger, penguin };

export const stickerArt = (kit, name) => `
  <circle cx="2" cy="4" r="45" fill="${kit.color.ink.base}" opacity=".18"/>
  <circle r="44" fill="${kit.color.snow.base}"/>
  <circle r="40" fill="${kit.color.sun.light}"/>
  <path d="M28-28A40 40 0 1 1-28 28A44 44 0 0 0 28-28Z" fill="${kit.color.sun.base}" opacity=".45"/>
  ${FACES[name](kit)}`;
