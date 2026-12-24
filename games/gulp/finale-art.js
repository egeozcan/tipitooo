// Pictures for the last act: the row of windows, Bernard's own parcel, and the roofs he flies over.
import { cut, line, blot } from './shapes.js';
import { stickerArt } from './sticker-art.js';

const haze = ({ color, mix }) => mix(color.lagoon.light, color.snow.base, 0.62);

// One long house behind all five windows, 0,0 in the middle of the window line.
export const rowHouse = (kit, width, drop) => {
  const { color, mix } = kit;
  const wall = mix(color.berry.light, haze(kit), 0.5), dim = mix(wall, color.berry.light, 0.4), roof = mix(color.grape.base, wall, 0.45);
  const w = width / 2;
  const brick = Array.from({ length: 12 }, (_, i) => `<rect x="${(-w + 40 + ((i * 197) % (width - 100))).toFixed(0)}" y="${130 + ((i * 83) % Math.max(60, drop - 190))}" width="34" height="15" rx="5" fill="${dim}"/>`).join('');
  return `${cut('row-house', `M${-w} ${drop}V-130H${w}V${drop}Z`, wall, `<rect x="${w - 40}" y="-140" width="50" height="${drop + 200}" fill="${dim}" opacity=".6"/>${brick}`)}
    <path d="M${-w - 34}-112L${-w + 40}-214H${w - 40}L${w + 34}-112Z" fill="${roof}" stroke="${roof}" stroke-width="18" stroke-linejoin="round"/>
    <path d="M${-w - 20}-118L${-w + 44}-206H${-w + 150}" stroke="${mix(roof, '#ffffff', 0.35)}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    ${line(`M${-w + 10} ${drop - 14}H${w - 10}`, dim, 26)}`;
};

export const windowArt = (kit, kind) => {
  const { color, mix } = kit;
  return `<rect x="-78" y="-88" width="156" height="164" rx="34" fill="${mix(color.snow.base, color.berry.light, 0.12)}"/>
    ${cut('row-window', 'M-64 70V-50Q-64-74-40-74H40Q64-74 64-50V70Z', mix(color.sun.base, color.tangerine.light, 0.4), `
      <circle cx="0" cy="14" r="52" fill="${color.sun.light}" opacity=".7"/>
      <path d="M-70-80H70V-52C40-34 20-54 0-54C-20-54-40-34-70-52Z" fill="${mix(color.grape.base, color.berry.base, 0.25)}"/>
      <path d="M-70-80H-44C-40-40-46 0-70 26Z" fill="${color.grape.shade}"/><path d="M70-80H44C40-40 46 0 70 26Z" fill="${color.grape.shade}"/>`)}
    <clipPath id="gulp-row-view"><path d="M-300-400H300V70H-300Z"/></clipPath>
    <g clip-path="url(#gulp-row-view)"><g class="n-figure" data-kind="${kind}" transform="translate(0 4)"></g></g>
    <rect x="-86" y="64" width="172" height="20" rx="10" fill="#fff"/><path d="M-78 82H78Q72 92 62 92H-62Q-72 92-78 82Z" fill="${mix(color.berry.light, color.snow.shade, 0.4)}"/>`;
};

export const lastParcelArt = kit => {
  const { color } = kit;
  return `${kit.art.shadow(64, 12, 62)}<g class="lp">${cut('last-parcel', 'M-56-40Q-56-50-46-50H46Q56-50 56-40V50Q56 60 46 60H-46Q-56 60-56 50Z', color.sand.shade, `
      <path d="M66-40V70H-30C20 60 40 20 34-60Z" fill="${color.cocoa.light}" opacity=".7"/><path d="M-60-54H50V-36H-44V20H-60Z" fill="${color.sand.base}"/>`)}
    ${line('M0-50V60M-56 6H56', color.berry.base, 9)}
    <g transform="translate(0 6) scale(.86)">${stickerArt(kit, 'penguin')}</g>
    <path d="M0-50C-18-74-42-66-34-54C-26-44-10-46 0-50ZM0-50C18-74 42-66 34-54C26-44 10-46 0-50Z" fill="${color.berry.base}"/><circle cy="-52" r="8" fill="${color.berry.shade}"/></g>`;
};

// The hippo was never sent anything, but she has her brush.
const scrubber = ({ color }) => `${line('M0 34L46-44', color.cocoa.light, 18)}<rect x="-52" y="22" width="92" height="26" rx="12" fill="${color.berry.base}"/>${line('M-40 52V66M-22 52V66M-4 52V66M14 52V66M30 52V66', color.snow.base, 9)}`;

// A roof with somebody standing on it. The ridge is at 0, the house goes on far below.
const ROOFS = [
  ({ color }) => ({ wall: color.coral.light, roof: color.coral.shade }),
  ({ color }) => ({ wall: color.grape.light, roof: color.grape.shade }),
  ({ color }) => ({ wall: color.lime.light, roof: color.leaf.shade }),
  ({ color }) => ({ wall: color.sand.base, roof: color.tangerine.shade }),
  ({ color }) => ({ wall: color.lagoon.light, roof: color.ocean.shade }),
];
export const roofArt = (kit, i, kind) => {
  const { color, mix } = kit;
  const { wall, roof } = ROOFS[i](kit);
  const sunset = mix(color.tangerine.light, color.berry.light, 0.4);
  const w = mix(wall, sunset, 0.3), r = mix(roof, sunset, 0.22), dark = mix(r, color.ink.base, 0.18), light = mix(r, '#ffffff', 0.25);
  const lamp = (x, y) => `<rect x="${x - 30}" y="${y}" width="60" height="74" rx="12" fill="${mix(w, '#ffffff', 0.5)}"/><rect x="${x - 21}" y="${y + 9}" width="42" height="56" rx="7" fill="${color.sun.base}"/>`;
  const person = `<g class="n-figure" data-kind="${kind}"></g>`; // the cat looks over the ridge, the others stand on it
  const tiles = [0, 1, 2].map(n => `<path d="M${-150 - n * 34} ${38 + n * 38}q14 16 28 0${'q14 16 28 0'.repeat(10 + n * 2)}" fill="none" stroke="${dark}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`).join('');
  return `<rect x="-190" y="120" width="380" height="1400" fill="${w}"/><rect x="130" y="120" width="60" height="1400" fill="${mix(w, color.ink.base, 0.12)}"/>
    ${kind === 'cat' ? person : ''}${lamp(-90, 176)}${lamp(20, 176)}${lamp(-90, 320)}${lamp(20, 320)}
    <g transform="translate(-104 0)"><rect x="-26" y="-96" width="52" height="130" rx="6" fill="${mix(color.cocoa.light, sunset, 0.3)}"/><rect x="4" y="-96" width="22" height="130" rx="6" fill="${mix(color.cocoa.base, sunset, 0.3)}"/><rect x="-34" y="-108" width="68" height="20" rx="8" fill="${light}"/></g>
    ${cut(`roof${i}`, 'M-160 0Q-168-6-150-10H150Q168-6 160 0L226 128Q230 144 212 144H-212Q-230 144-226 128Z', r, `${tiles}<path d="M170-20L250 160H110C150 100 150 40 120-20Z" fill="${dark}" opacity=".6"/>`)}
    ${line('M-148-4H120', light, 9)}
    ${kind === 'cat' ? '' : person}
    ${kind === 'hippo' ? `<g transform="translate(40 0)">${cut('roof-tub', 'M-88-52H88C88-10 64 4 40 4H-40C-64 4-88-10-88-52Z', '#ffffff', `<path d="M100-60V10H0C50-4 62-20 60-60Z" fill="${color.snow.shade}"/>`)}
      <rect x="-98" y="-62" width="196" height="18" rx="9" fill="#fff"/>${[[-70, 15], [-44, 19], [-14, 15], [16, 18], [46, 15], [70, 17]].map(([x, q]) => blot(x, -64, q, q * 0.85, '#fff')).join('')}${blot(-50, -70, 5, 5, color.lagoon.light)}${blot(30, -68, 5, 5, color.berry.light)}</g>` : ''}
    <g class="n-gift">${kind === 'hippo' ? scrubber(kit) : ''}</g>`;
};

// Far below, the rest of the town in the last of the sun. Repeats every 900.
export const farTown = kit => {
  const { color, mix } = kit;
  const near = mix(color.berry.light, color.tangerine.light, 0.4), far = mix(near, color.sun.light, 0.5);
  const skyline = 'M0 900V60L70 0L140 60V20H230V-60H252V-100H270V-60H300V70L380 10L460 70V-10Q520-80 580-10V50H660L730-20L800 50V0H900V900Z';
  const strip = (fill, y, cls, windows = '') => `<g class="${cls}">${[-3, -2, -1, 0, 1, 2, 3, 4].map(i => `<g transform="translate(${i * 900} ${y})"><path d="${skyline}" fill="${fill}"/>${windows}</g>`).join('')}</g>`;
  const lights = [[52, 90], [96, 130], [260, 20], [262, 90], [360, 90], [410, 120], [510, 40], [545, 90], [715, 60], [745, 110], [850, 60]].map(([x, y]) => `<rect x="${x - 9}" y="${y}" width="18" height="24" rx="5" fill="${color.sun.light}"/>`).join('');
  return `<circle cx="300" cy="-150" r="230" fill="${color.sun.light}" opacity=".35"/><circle cx="300" cy="-150" r="170" fill="${color.sun.light}" opacity=".5"/><circle cx="300" cy="-150" r="118" fill="${mix(color.sun.light, '#ffffff', 0.55)}"/>
    ${strip(far, -30, 'far-a')}${strip(near, 90, 'far-b', lights)}`;
};
