// The eight things people get in the post, each with a bow, and each with its own noise.
import { cut, line, blot } from './shapes.js';

const bow = ({ color }, x, y) => `<g transform="translate(${x} ${y})">
  <path d="M0 0C-14-14-26-6-22 4C-18 12-8 8 0 0ZM0 0C14-14 26-6 22 4C18 12 8 8 0 0Z" fill="${color.berry.base}"/>
  <path d="M0 0L-10 18M0 0L10 18" stroke="${color.berry.base}" stroke-width="6" stroke-linecap="round"/><circle r="6" fill="${color.berry.shade}"/></g>`;

const trumpet = kit => {
  const { color } = kit;
  return `${line('M-34-2H-6M-6-2C-22-2-26 24-10 24H12C28 24 26-2 12-2', color.sun.shade, 10)}
    ${line('M-46-4H26', color.sun.base, 12)}
    ${cut('trumpet', 'M20-12C36-12 44-24 52-32C58-32 58 24 52 24C44 14 36 4 20 4Z', color.sun.base, `<path d="M64-10V34H20C44 20 48 4 46-34Z" fill="${color.sun.shade}"/>`)}
    ${blot(53, -4, 6, 27, color.sun.light)}${[-10, 0, 10].map(x => `<rect x="${x - 3}" y="-20" width="6" height="14" rx="3" fill="${color.coral.base}"/>`).join('')}
    <rect x="-56" y="-11" width="10" height="14" rx="4" fill="${color.sun.shade}"/>${bow(kit, -28, 6)}`;
};
const drum = kit => {
  const { color } = kit;
  return `${line('M-48-44L-10-24M46-46L10-24', color.cocoa.light, 7)}${blot(-10, -24, 7, 7, color.cocoa.base)}${blot(10, -24, 7, 7, color.cocoa.base)}
    ${cut('drum', 'M-44-16V26C-44 44 44 44 44 26V-16Z', color.coral.base, `<path d="M50-20V50H-20C20 44 26 20 22-20Z" fill="${color.coral.shade}"/>${line('M-44-10L-30 34L-15-8L0 38L15-8L30 34L44-10', color.sun.base, 5)}`)}
    ${blot(0, -16, 44, 14, color.sun.base)}${blot(0, -18, 38, 10.5, color.snow.base)}${bow(kit, 0, 14)}`;
};
const cheese = kit => {
  const { color } = kit;
  return `${cut('cheese', 'M-50 4L28-34C46-28 52-12 52 0V32H-50Z', color.sun.base, `
      <path d="M-50 4H60V40H-50Z" fill="${color.sun.shade}"/>
      ${blot(-22, 20, 9, 8, color.tangerine.shade, 'opacity=".55"')}${blot(26, 14, 11, 9, color.tangerine.shade, 'opacity=".55"')}${blot(18, -12, 9, 5, color.sun.shade)}${blot(-6, 32, 8, 6, color.tangerine.shade, 'opacity=".55"')}`)}
    ${line('M-46 2L28-32', color.sun.light, 5)}${bow(kit, 6, 4)}`;
};
const wool = kit => {
  const { color } = kit;
  return `${line('M20 30C40 44 60 30 56 16', color.grape.base, 6)}
    ${cut('wool', 'M0-40C24-40 40-22 40 0C40 24 24 40 0 40C-24 40-40 24-40 0C-40-22-24-40 0-40Z', color.grape.base, `
      <path d="M46-20C46 40 0 54-30 34C10 32 30 6 20-44Z" fill="${color.grape.shade}"/>
      ${line('M-34-14C-10-30 14-30 34-16M-40 2C-12-16 16-14 40 2M-36 20C-10 0 14 4 34 22M-14-38C-26-10-22 16-6 40M6-40C-4-12-2 16 14 38', color.grape.light, 4.5, 'opacity=".85"')}`)}${bow(kit, 0, -6)}`;
};
const pan = kit => {
  const { color } = kit;
  return `${line('M30-2L62-14', color.cocoa.base, 13)}${line('M34-6L60-16', color.cocoa.light, 4)}
    ${blot(-8, 8, 46, 20, color.ink.light)}${blot(-8, 3, 46, 19, color.stone.shade)}${blot(-8, 3, 38, 14, color.ink.light)}
    ${blot(-8, -1, 31, 11, color.tangerine.shade)}${blot(-9, -4, 31, 11, color.sand.shade)}${blot(-10, -5, 25, 8, color.sand.base)}
    <path d="M-18-12H-2Q2-12 1-8L-1-3Q-9 1-18-3Q-21-11-18-12Z" fill="${color.sun.light}"/>${bow(kit, 30, 4)}`;
};
const umbrella = kit => {
  const { color } = kit;
  return `${line('M0-30V34C0 48 20 48 20 34', color.cocoa.base, 7)}
    ${cut('umbrella', 'M-52 2C-50-32-26-48 0-48C26-48 50-32 52 2C44-6 36-6 27 2C18-6 9-6 0 2C-9-6-18-6-27 2C-36-6-44-6-52 2Z', color.lagoon.base, `
      <path d="M-28 6C-26-20-14-42 0-50C14-42 26-20 28 6Z" fill="${color.sun.light}"/><path d="M0 6C2-20 2-42 0-50C14-42 26-20 28 6Z" fill="${color.sun.base}"/><path d="M28 6C26-20 14-42 0-50C40-48 56-20 56 6Z" fill="${color.lagoon.shade}"/>`)}
    ${line('M0-48V-55', color.cocoa.base, 6)}${bow(kit, 0, 14)}`;
};
const duck = kit => {
  const { color, art } = kit;
  return `${cut('duck', 'M-46 0C-54-6-50-18-40-12C-30-6-20-8-14-10C-22-30-6-46 12-44C32-42 38-22 28-8C48 0 48 34 14 36H-22C-44 34-50 16-46 0Z', color.sun.base, `
      <path d="M50-20C56 40 10 50-34 36C14 36 34 16 24-14C30-30 24-42 16-48Z" fill="${color.sun.shade}"/><path d="M-26 6C-10-4 10 0 10 12C6 26-20 26-26 6Z" fill="${color.sun.light}"/>`)}
    <path d="M30-28C44-32 54-26 54-20C50-12 36-12 28-16Z" fill="${color.tangerine.base}"/>${art.eyes(16, -28, 0, 6)}${bow(kit, 6, -4)}`;
};
const clock = kit => {
  const { color } = kit;
  return `${line('M-22 32L-30 42M22 32L30 42', color.ink.light, 9)}
    ${blot(-24, -36, 15, 12, color.lagoon.shade, 'transform="rotate(-32 -24 -36)"')}${blot(24, -36, 15, 12, color.lagoon.shade, 'transform="rotate(32 24 -36)"')}${line('M-14-48Q0-58 14-48', color.ink.light, 5)}
    ${cut('clock', 'M0-38C24-38 40-20 40 0C40 22 24 38 0 38C-24 38-40 22-40 0C-40-20-24-38 0-38Z', color.lagoon.base, `<path d="M46-20C46 40 0 50-30 34C10 32 30 6 20-44Z" fill="${color.lagoon.shade}"/>`)}
    <circle r="28" fill="${color.snow.base}"/>${[0, 90, 180, 270].map(a => `<rect x="-2.5" y="-25" width="5" height="7" rx="2" fill="${color.stone.base}" transform="rotate(${a})"/>`).join('')}
    ${line('M0 0V-16M0 0L11 6', color.ink.base, 5.5)}${bow(kit, 0, 36)}`;
};

const ART = { trumpet, drum, cheese, wool, pan, umbrella, duck, clock };
export const PARCELS = Object.keys(ART);
export const parcelArt = (kit, name) => ART[name](kit);
