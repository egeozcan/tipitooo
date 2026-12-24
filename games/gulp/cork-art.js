// Bernard from behind, or as much of him as did not fit through the mouse's door.
import { cut, line, blot } from './shapes.js';

const foot = ({ color }, cls, sock) => `<g class="${cls}">${sock ? line('M0 0V18', color.lime.base, 22) + `<path d="M-11 4H11M-11 15H11" stroke="${color.berry.base}" stroke-width="6"/>` : line('M0 0V16', color.tangerine.shade, 13)}
  <g transform="translate(0 30)">${blot(0, 0, 21, 17, color.tangerine.base)}${blot(-10, 9, 7, 7, color.tangerine.shade)}${blot(1, 11, 7, 7, color.tangerine.shade)}${blot(12, 8, 7, 7, color.tangerine.shade)}</g></g>`;

export const corkArt = kit => {
  const { color, mix } = kit;
  return `<g>${foot(kit, 'cork-l')}${foot(kit, 'cork-r', true)}
    ${cut('cork', 'M0-52C30-52 50-32 50-2C50 30 28 48 0 48C-28 48-50 30-50-2C-50-32-30-52 0-52Z', color.ink.base, `
      <path d="M60-30C60 50 0 70-34 44C12 44 38 14 28-56Z" fill="${color.ink.shade}"/>
      <path d="M-42 0C-42-24-26-42-4-44C-22-32-30-18-30 4Z" fill="${color.ink.light}" opacity=".8"/>`)}
    <path d="M-15 0C-9 18-10 32 0 40C10 32 9 18 15 0C6-7-6-7-15 0Z" fill="${mix(color.ink.base, color.ink.light, 0.55)}"/>
    ${line('M-38-30C-14-12 16-8 44-14', color.cocoa.base, 9)}</g>`;
};
