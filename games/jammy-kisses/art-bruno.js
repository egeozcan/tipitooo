// Bruno the bull. Units of his head, its middle at 0,0: about 330 wide and 290 tall, horns 500 wide.
import { relief } from './shapes.js';

const HEAD = 'M0-142C52-142 104-128 126-88C146-54 150-8 134 40C118 98 74 134 0 134C-74 134-118 98-134 40C-150-8-146-54-126-88C-104-128-52-142 0-142Z';
const MUZZLE = 'M0 0C44-12 96-2 108 40C118 86 82 126 0 126C-82 126-118 86-108 40C-96-2-44-12 0 0Z';
const HORN = 'M78-112C104-116 150-104 178-126C198-144 200-176 226-206C234-212 244-208 246-198C256-150 240-96 196-72C156-54 112-62 92-72Z';
const HORN_DARK = 'M246-198C256-150 240-96 196-72C156-54 112-62 92-72L86-92C130-84 176-84 204-108C228-130 236-168 238-206C242-207 245-203 246-198Z';
export const CORK = { x: 236, y: -212 };
export const CHEEKS = [{ x: -103, y: 6, rot: -26 }, { x: 103, y: 6, rot: 26 }];
export const MOUTH = { x: 0, y: 104 }; // where the lips grow out of the muzzle

export const brunoDefs = () => `<clipPath id="jammy-kisses-bull"><path d="${HEAD}"/></clipPath><clipPath id="jammy-kisses-bull-muzzle"><path d="${MUZZLE}"/></clipPath>`;

export const corkSvg = ({ color, mix }) =>
  `<path d="M-20-16Q0-24 20-16L15 18Q0 24-15 18Z" fill="${color.sand.shade}"/><path d="M4-20Q14-19 20-16L15 18Q8 21 2 21Z" fill="${mix(color.sand.shade, color.cocoa.base, 0.35)}"/><path d="M-20-16Q0-24 20-16Q0-9-20-16Z" fill="${color.sand.base}"/><g fill="${mix(color.sand.shade, color.cocoa.base, 0.5)}"><circle cx="-7" cy="0" r="2.6"/><circle cx="2" cy="9" r="2.2"/><circle cx="-9" cy="11" r="2"/></g>`;

export function shouldersSvg({ color, mix }) {
  const { cocoa, ink } = color;
  const fur = mix(cocoa.base, ink.base, 0.18), dark = mix(cocoa.shade, ink.base, 0.3);
  return `<path d="M-470 420C-470 160-360-30-190-70C-90-92 90-92 190-70C360-30 470 160 470 420Z" fill="${dark}"/>` +
    `<path d="M-456 420C-450 170-352-20-196-58C-100-80 60-80 150-58C290-20 400 150 404 420Z" fill="${fur}"/>`;
}

export function brunoSvg({ color, mix }) {
  const { cocoa, sand, ink, coral } = color;
  const fur = mix(cocoa.base, cocoa.light, 0.12), dark = cocoa.shade;
  const horn = `<path d="${HORN}" fill="${sand.base}"/><path d="${HORN_DARK}" fill="${sand.shade}"/><path d="M116-110L112-70M148-108L150-62" stroke="${sand.shade}" stroke-width="7" stroke-linecap="round"/><g class="cork" transform="translate(${CORK.x} ${CORK.y}) rotate(14)">${corkSvg({ color, mix })}</g>`;
  const ear = `<g class="ear"><path d="M0-16C30-38 76-34 92-6C96 14 74 26 48 24C24 26 4 20 0 10Z" fill="${dark}"/><path d="M12-8C34-22 64-20 76-4C62 12 34 14 12 6Z" fill="${mix(coral.light, cocoa.base, 0.5)}"/></g>`;
  const skin = mix(cocoa.light, sand.base, 0.35);
  return `<g transform="scale(-1 1)">${horn}</g>${horn}` +
    `<g transform="translate(-128 -62) scale(-1 1)">${ear}</g><g transform="translate(128 -62)">${ear}</g>` +
    `<path d="${HEAD}" fill="${fur}"/>${relief(HEAD, 'jammy-kisses-bull', { dx: 16, dy: 14, shade: 0.22, light: 0.14, tint: ink.base })}` +
    `<g clip-path="url(#jammy-kisses-bull)"><path d="M0-150C-34-100-26-40-46 10H46C26-40 34-100 0-150Z" fill="${mix(fur, sand.base, 0.25)}" opacity=".7"/><rect class="blush" x="-180" y="-160" width="360" height="320" fill="${mix(coral.base, coral.light, 0.45)}" opacity="0"/><g fill="${mix(cocoa.light, sand.base, 0.6)}"><ellipse cx="-104" cy="8" rx="50" ry="40" transform="rotate(-24 -104 8)"/><ellipse cx="104" cy="8" rx="50" ry="40" transform="rotate(24 104 8)"/></g></g>` +
    `<path d="M-52-128C-70-172-20-190-4-164C14-194 66-176 54-130C64-96 36-78 22-96C12-74-12-72-20-96C-38-80-62-100-52-128Z" fill="${mix(dark, ink.base, 0.35)}"/><path d="M-30-134C-32-156-12-162-2-148M14-140C20-154 36-150 36-136" stroke="${cocoa.base}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<g class="eyes"></g><g class="brows"></g>` +
    `<path d="${MUZZLE}" fill="${skin}"/>${relief(MUZZLE, 'jammy-kisses-bull-muzzle', { dx: 12, dy: 12, shade: 0.16, light: 0.35, tint: cocoa.shade })}` +
    `<g class="nostrils" fill="${mix(cocoa.shade, ink.base, 0.45)}"><ellipse cx="-46" cy="36" rx="15" ry="11" transform="rotate(-18 -46 36)"/><ellipse cx="46" cy="36" rx="15" ry="11" transform="rotate(18 46 36)"/></g>` +
    `<g class="jammy" clip-path="url(#jammy-kisses-bull-muzzle)"><path d="M-84 128C-96 92-72 72-52 82C-40 64-14 74 0 70C16 62 34 78 48 76C70 66 92 92 82 130Z" fill="${color.berry.base}"/><path d="M-60 98Q-52 84-38 90" stroke="${color.berry.light}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="-88" cy="66" r="7" fill="${color.berry.base}"/><circle cx="78" cy="62" r="9" fill="${color.berry.base}"/></g>` +
    '<g class="speck"></g><g class="prints"></g><g class="hoof" opacity="0"></g>';
}

export const hoofSvg = ({ color, mix }) =>
  `<path d="M-36 210C-48 100-46 20-34-6H34C46 20 48 100 36 210Z" fill="${color.cocoa.shade}"/><path d="M-34 210C-46 100-44 20-34-6H16C26 30 26 110 14 210Z" fill="${color.cocoa.base}"/><path d="M-46-2C-46-44-26-56-5-54L-3-10V0ZM46-2C46-44 26-56 5-54L3-10V0Z" fill="${mix(color.sand.shade, color.cocoa.shade, 0.5)}"/><path d="M-46-2C-46-44-26-56-5-54L-6-40C-24-40-32-24-32-2Z" fill="${mix(color.sand.shade, color.cocoa.shade, 0.2)}"/>`;

// mood of the eyes: open, wide, half, shut, happy, squeeze. look: where they look, -1 to 1.
export function brunoEyes({ art, color, mix }, mood, look = [0, 0]) {
  const y = -34, g = 124, lidFill = mix(color.cocoa.base, color.cocoa.shade, 0.55);
  const curve = (dy, w = 9) => `<path d="M${-g / 2 - 24} ${y}Q${-g / 2} ${y + dy} ${-g / 2 + 24} ${y}M${g / 2 - 24} ${y}Q${g / 2} ${y + dy} ${g / 2 + 24} ${y}" fill="none" stroke="${color.ink.base}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (mood === 'shut') return curve(22);
  if (mood === 'happy') return curve(-26);
  if (mood === 'squeeze') return `<path d="M-84-50L-46-34L-84-20M84-50L46-34L84-20" fill="none" stroke="${color.ink.base}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  const r = mood === 'wide' ? 29 : 24;
  const balls = art.eyes(0, y, g, r, { white: true, look });
  if (mood !== 'half') return balls;
  const lid = x => `<path d="M${x - 28} ${y - 3}A28 28 0 0 1 ${x + 28} ${y - 3}Q${x} ${y + 5} ${x - 28} ${y - 3}Z" fill="${lidFill}"/>`;
  return balls + lid(-g / 2) + lid(g / 2);
}

// kind 1: raised in the middle, soft. 0: heavy and level, -1: thunderous.
export function brunoBrows({ color, mix }, kind) {
  const inner = -62 - kind * 26, outer = -80 + kind * 10;
  const brow = s => `<path d="M${s * 104} ${outer}Q${s * 66} ${(inner + outer) / 2 - 16} ${s * 26} ${inner}" fill="none" stroke="${mix(color.cocoa.shade, color.ink.base, 0.55)}" stroke-width="21" stroke-linecap="round"/>`;
  return brow(-1) + brow(1);
}

// The two fat lip rolls at the end of the tube, middle at 0,0, the seam along x. pursed: 0 flat, 1 a ring.
export function lipsSvg({ color, mix }, jammy) {
  const { berry, cocoa, ink, sand } = color;
  const base = jammy ? berry.base : mix(cocoa.light, sand.base, 0.45), shade = jammy ? berry.shade : cocoa.light, light = jammy ? berry.light : mix(sand.light, cocoa.light, 0.2);
  return `<path d="M-60 3C-70-18-40-40-16-35C-8-33-4-28 0-26C4-28 8-33 16-35C40-40 70-18 60 3C40 6 20 3 0 5C-20 3-40 6-60 3Z" fill="${shade}"/>` +
    `<path d="M-54-2C-58-18-36-34-16-30C-8-28-4-23 0-20C4-23 8-28 16-30C32-33 48-24 53-12C36-8 16-10 0-6C-18-10-36-6-54-2Z" fill="${base}"/>` +
    `<path d="M-58 4C-40 8-20 4 0 7C20 4 40 8 58 4C58 30 30 44 0 43C-30 44-58 30-58 4Z" fill="${shade}"/><path d="M-52 9C-38 12-20 9 0 12C16 9 32 11 46 9C42 28 22 36-4 36C-28 36-48 26-52 9Z" fill="${base}"/>` +
    `<path d="M-56 4Q-28 9 0 6Q28 9 56 4" stroke="${mix(shade, ink.base, 0.45)}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M-34 20Q-22 16-10 19M-34-19Q-26-25-18-23" stroke="${light}" stroke-width="${jammy ? 9 : 5}" stroke-linecap="round" fill="none"/>` +
    (jammy ? '<path d="M-31 20Q-24 17-18 18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>' : `<path d="M20 14V28M32 13V24M8 16V30M24-24V-14M12-22V-13" stroke="${shade}" stroke-width="3.5" stroke-linecap="round"/>`);
}
