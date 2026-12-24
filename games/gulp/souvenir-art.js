// Ten things that stick to Bernard when a try goes sideways. He keeps them on until the end.
import { cut, line, blot } from './shapes.js';

const strawberry = ({ color }) => cut('strawberry', 'M0 30C-22 18-30-6-20-18C-10-26-4-20 0-20C4-20 12-26 22-18C32-4 20 20 0 30Z', color.coral.base, `
    <path d="M34-20C36 14 10 36-10 30C10 20 22 4 18-22Z" fill="${color.coral.shade}"/>
    ${[[-12, -4], [4, -8], [-4, 8], [12, 4], [2, 18]].map(([x, y]) => blot(x, y, 2.2, 3.4, color.sun.light)).join('')}`) +
  `<path d="M-20-20C-10-34-4-26 0-34C4-26 12-34 22-20C12-14 8-18 1-11C-6-18-12-14-20-20Z" fill="${color.leaf.base}"/>`;

const daisy = ({ color }) => `
  <g fill="${color.snow.base}">${[0, 45, 90, 135].map(a => `<rect x="-7.5" y="-25" width="15" height="50" rx="7.5" transform="rotate(${a})"/>`).join('')}</g>
  <path d="M10 22A24 24 0 0 0 24 0L10 4Z" fill="${color.snow.shade}"/>
  <circle r="10.5" fill="${color.sun.base}"/><path d="M10 0A10 10 0 0 1-4 9Q6 8 10 0Z" fill="${color.sun.shade}"/>`;

const beard = ({ color }) => cut('beard', 'M-46-14C-62-6-56 14-44 14C-48 32-30 40-20 34C-14 48 14 48 20 34C32 40 48 30 44 14C58 12 60-8 46-14C40-4 24-4 16-2C6 4-8 4-16-2C-26-4-40-4-46-14Z', color.snow.base, `
    <path d="M64-10C64 40 10 60-30 40C10 42 40 24 42-12Z" fill="${color.snow.shade}"/>
    ${blot(-26, 14, 6, 6, color.lagoon.light, 'opacity=".7"')}${blot(6, 24, 8, 8, color.lagoon.light, 'opacity=".55"')}${blot(30, 8, 4.5, 4.5, color.lagoon.light, 'opacity=".8"')}`);

const showercap = ({ color }) => cut('showercap', 'M-34 14C-46-24-20-42 2-42C28-42 48-20 36 14Z', color.lagoon.light, `
    <path d="M50-20C50 20 0 24-20 16C10 8 26-14 18-46Z" fill="${color.lagoon.base}" opacity=".6"/>
    ${[[-18, -14], [2, -28], [8, -4], [26, -18]].map(([x, y]) => blot(x, y, 5.5, 5.5, color.snow.base)).join('')}`) +
  `<path d="M-38 12q6 9 12 0q6 9 13 0q6 9 13 0q6 9 13 0q6 9 13 0q6 9 13 0" fill="none" stroke="${color.snow.base}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;

// A ring of leaves, worn round the neck. Only its lower half is in front of him.
const wreath = ({ color, mix }) => {
  const leaves = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.02 + (i / 10) * 0.96);
    const x = Math.cos(a) * 62, y = Math.sin(a) * 26;
    const tone = [color.leaf.base, color.leaf.shade, mix(color.leaf.base, color.lime.base, 0.4)][i % 3];
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="17" ry="10" fill="${tone}" transform="rotate(${(i % 2 ? 34 : -28)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }).join('');
  return `${line('M-62 2C-50 34 50 34 62 2', color.leaf.shade, 14)}${leaves}
    ${[[-40, 18], [-6, 28], [30, 24]].map(([x, y]) => blot(x, y, 6, 6, color.coral.base) + blot(x - 2, y - 2, 2, 2, color.coral.light)).join('')}
    <g transform="translate(14 32)"><path d="M0 0C-16-16-26-4-22 8C-14 12-6 8 0 0ZM0 0C16-16 26-4 22 8C14 12 6 8 0 0Z" fill="${color.berry.base}"/><circle r="6" fill="${color.berry.shade}"/></g>`;
};

const lilypad = ({ color }) => cut('lilypad', 'M-54 2C-54-10-28-16 0-16C10-16 18-15 26-14L10 0L52-6C58 6 32 16 0 16C-30 16-54 12-54 2Z', color.leaf.base, `
    <path d="M58-6C56 20 0 24-40 14C0 12 34 6 40-10Z" fill="${color.leaf.shade}"/>
    <path d="M-44 0C-38-8-20-11-4-12" stroke="${color.leaf.light}" stroke-width="5" fill="none" stroke-linecap="round"/>`) +
  `<g transform="translate(-14 -14)"><path d="M0 2C-22 0-22-16-16-20C-10-16-6-14-5-10C-6-20-2-26 0-28C2-26 6-20 5-10C6-14 10-16 16-20C22-16 22 0 0 2Z" fill="${color.berry.light}"/><path d="M0 2C22 0 22-16 16-20C12-10 8-4 0 2Z" fill="${color.berry.base}"/></g>`;

const feather = ({ color }) => `
  <path d="M0 6C-16-14-14-46 6-62C22-42 20-12 6 6Z" fill="${color.stone.light}"/>
  <path d="M6-62C22-42 20-12 6 6L3 4C8-18 9-40 6-62Z" fill="${color.stone.base}"/>
  ${line('M2 14C4-10 6-34 6-52', color.stone.shade, 3.5)}`;

const moustache = ({ color }) => `
  <path d="M0 0C-10-10-26-8-32 4C-36 12-46 10-48 4C-48 20-30 26-18 18C-10 14-4 12 0 6C4 12 10 14 18 18C30 26 48 20 48 4C46 10 36 12 32 4C26-8 10-10 0 0Z" fill="${color.berry.shade}"/>
  <path d="M-30 6C-24-2-12-4-4 3" stroke="${color.berry.light}" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${blot(22, 9, 3, 3, color.berry.light)}`;

export const antArt = ({ color, mix }, saluting = false) => {
  const c = mix(color.cocoa.shade, color.coral.shade, 0.35);
  return `${line('M-12 8L-18 18M0 9L0 19M12 8L18 18', c, 3.4)}
    ${saluting ? line('M6-10L18-16L14-30', c, 3.4) : ''}
    ${blot(-15, 2, 12, 9, c)}${blot(2, 2, 8, 7, c)}${blot(17, -6, 11, 10.5, c)}
    ${line('M14-15L10-26M22-15L26-25', c, 2.6)}
    <circle cx="20" cy="-7" r="4" fill="#fff"/><circle cx="21" cy="-7" r="2.2" fill="${color.ink.base}"/>
    ${blot(-18, -2, 5, 3, color.coral.light, 'opacity=".5"')}`;
};

export const pantsArt = ({ color }) => cut('pants', 'M-56-34C-20-44 20-44 56-34C62-10 62 12 58 30C40 38 22 34 14 26C10 10 4 4 0 4C-4 4-10 10-14 26C-22 34-40 38-58 30C-62 12-62-10-56-34Z', color.berry.light, `
    <path d="M70-40C76 40 30 50-10 34C30 30 42 0 36-46Z" fill="${color.berry.base}" opacity=".55"/>
    ${[[-36, -14], [-10, -24], [18, -16], [42, -22], [-44, 12], [40, 12], [-22, 6]].map(([x, y]) => blot(x, y, 7.5, 7.5, color.snow.base)).join('')}`) +
  `<path d="M-58-36C-20-47 20-47 58-36L57-24C20-34-20-34-57-24Z" fill="${color.berry.shade}"/>`;

export const souvenirArt = kit => ({
  beard: beard(kit),
  showercap: showercap(kit),
  wreath: wreath(kit),
  lilypad: lilypad(kit),
  pants: pantsArt(kit),
  feather: feather(kit),
  moustache: moustache(kit),
  strawberry: strawberry(kit),
  ant: antArt(kit, true),
  daisy: daisy(kit),
});
