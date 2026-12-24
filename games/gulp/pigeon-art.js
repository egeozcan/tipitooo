// A pigeon from the side, about 100 wide, standing on 0,0. The small one has a bent tail feather.
import { cut, line } from './shapes.js';

const BODY = 'M-46-34C-44-60-16-72 4-74C6-88 16-100 32-98C50-96 56-80 50-66C46-54 46-46 42-36C34-14 10-8-8-10C-30-12-48-18-46-34Z';
const WING = 'M10-56C-10-66-36-58-50-36C-58-24-66-20-72-20C-58-10-34-10-14-18C6-26 18-40 10-56Z';

export const pigeonArt = (kit, { bent = false, plump = 1 } = {}) => {
  const { color, mix } = kit;
  const grey = mix(color.stone.base, color.ocean.light, 0.12), wingTone = color.stone.light;
  return `<g class="p-root">
    <g class="p-legs">${line('', color.coral.base, 5, 'class="p-leg-l"')}${line('', color.coral.base, 5, 'class="p-leg-r"')}</g>
    <path d="M-36-30L-76-24C-82-20-80-12-74-12L-32-14Z" fill="${color.stone.shade}"/>
    ${bent ? `<path d="M-40-28L-66-34L-72-54C-70-60-62-60-60-54L-56-42L-36-36Z" fill="${mix(color.stone.shade, color.ink.light, 0.35)}"/>` : ''}
    <g transform="scale(${plump} 1)">${cut('pigeon', BODY, grey, `
      <path d="M62-90C66-30 30 6-30-6C10-12 32-40 28-100Z" fill="${color.stone.shade}"/>
      <path d="M0-78C14-66 34-62 52-66L50-50C30-44 6-50-4-62Z" fill="${color.lagoon.base}" opacity=".75"/><path d="M-4-64C10-50 32-46 50-52L46-42C28-36 4-42-8-54Z" fill="${color.berry.base}" opacity=".55"/>
      <path d="M8-80C10-90 18-96 28-96" stroke="${color.stone.light}" stroke-width="6" stroke-linecap="round" fill="none"/>`)}</g>
    <g class="p-face"><path class="p-beak-low" d="M46-78L62-73L46-70Z" fill="${color.tangerine.shade}"/><path d="M44-86C54-88 64-82 66-76C58-76 50-76 44-77Z" fill="${color.tangerine.base}"/>
      <circle cx="45" cy="-85" r="4.5" fill="${color.snow.base}"/>
      <g class="p-eye"><circle cx="34" cy="-82" r="8.5" fill="${color.sun.light}"/><circle class="p-pupil" cx="35" cy="-82" r="5" fill="${color.ink.base}"/><circle cx="33" cy="-84" r="1.8" fill="#fff"/></g>
      <path class="p-lid" display="none" d="M26-82Q34-76 42-82" stroke="${color.ink.base}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g class="p-wing">${cut('pigeon-wing', WING, wingTone, `<path d="M20-50C10-14-40 0-80-12L-70-26C-40-24-10-34 4-60Z" fill="${color.stone.base}"/>${line('M-24-40C-34-34-42-28-52-24M-10-36C-20-28-30-22-40-18', color.stone.shade, 4)}`)}</g>
  </g>`;
};
