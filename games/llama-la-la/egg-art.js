// The Egg in yellow rain boots, and everything that pokes out of it, crack by crack.
// Drawn round 0,0 with the soles at y 97.
import { babyEar, boot, pompom } from './baby-art.js';

export const SHELL = 'M0-84C36-84 60-38 60-6C60 30 33 52 0 52C-33 52-60 30-60-6C-60-38-36-84 0-84Z';
export const PATTERNS = ['spots', 'stripes', 'zigzag', 'checks'];

const PAINT = {
  spots: c => [[-34, -30, 11], [2, -52, 10], [34, -34, 9], [-16, 2, 12], [24, 4, 12], [-44, 14, 9], [2, 34, 10], [44, 28, 9], [-28, 40, 8]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join(''),
  stripes: c => [-52, -20, 12, 44].map(y => `<path d="M-70 ${y}Q0 ${y + 18} 70 ${y}" fill="none" stroke="${c}" stroke-width="13"/>`).join(''),
  zigzag: c => [-44, -6, 32].map(y => `<path d="M-72 ${y}l18-16 18 16 18-16 18 16 18-16 18 16 18-16 18 16" fill="none" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`).join(''),
  checks: c => [0, 1, 2, 3, 4, 5].flatMap(r => [0, 1, 2, 3].map(i => `<rect x="${-66 + i * 38 + (r % 2) * 19}" y="${-86 + r * 24}" width="18" height="23" rx="3" fill="${c}"/>`)).join(''),
};

const CRACKS = [
  'M-22-68L-12-58L-2-68L8-56L20-68',
  'M-42-46L-32-36L-36-24L-22-20',
  'M30 4L40 12L32 22L46 30',
  'M42-48L30-42L34-32L22-30',
  'M-34 4L-46 12L-36 22L-48 32',
  'M-20 46L-10 32L2 40L12 28L24 40',
  'M-58 14L-40 24L-28 14L-12 26L2 14L18 26L32 14L44 24L58 12',
];

const hole = (x, y, r, ink) => {
  const pts = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + x;
    const q = r * [1.14, 0.95, 1.04, 0.92, 1.18, 0.96][i % 6];
    return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q * 0.94).toFixed(1)}`;
  });
  return `<path d="M${pts.join('L')}Z" fill="${ink}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`;
};

export function eggSvg(kit, pattern, c) {
  const { color, art, mix } = kit;
  const ink = color.ink.base;
  const eye = (cls, x, y) => `<g class="part ${cls}" display="none">${hole(x, y, 18.5, ink)}<g class="${cls}-ball">${art.eyes(x, y, 0, 14, { white: true })}</g></g>`;
  const tuft = 'M-16 6C-30-2-26-22-13-20C-16-38 4-42 6-28C18-38 32-24 22-14C30-4 18 8 8 4C0 10-10 10-16 6Z';
  return `
    <g class="part tail" display="none" transform="translate(-60 20)"><g class="tail-wag">${pompom(c)}</g></g>
    <path class="leg-l" fill="none" stroke="${color.tangerine.base}" stroke-width="13" stroke-linecap="round"/>
    <path class="leg-r" fill="none" stroke="${color.tangerine.shade}" stroke-width="13" stroke-linecap="round"/>
    <g class="boot-l">${boot(kit)}</g><g class="boot-r">${boot(kit)}</g>
    <g class="shell">
      <g class="part earA" display="none" transform="translate(-36 -54) rotate(-34)"><g class="earA-tip">${babyEar(c)}</g></g>
      <g class="part earB" display="none" transform="translate(36 -54) rotate(34)"><g class="earB-tip"><g transform="scale(-1 1)">${babyEar(c)}</g></g></g>
      <path d="${SHELL}" fill="${color.sand.base}"/>
      <path d="${SHELL}" fill="${color.sand.light}" transform="translate(-4 -3) scale(.93 .955)"/>
      <g clip-path="url(#llama-la-la-shell)">${PAINT[pattern](color.lagoon.light)}
        <path d="M30-78C62-30 52 20 8 56H70V-78Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.3)}" opacity=".32"/></g>
      <path d="M-44-22C-40-48-26-66-10-71C-20-54-28-40-32-20C-36-10-45-12-44-22Z" fill="#fff" opacity=".75"/>
      <g fill="none" stroke="${color.ink.light}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        ${CRACKS.map((d, i) => `<path class="crack crack-${i}" d="${d}" display="none"/>`).join('')}</g>
      <path class="flash" d="" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      ${eye('eyeA', 25, -14)}${eye('eyeB', -27, -14)}
      <g class="part tuft" display="none" transform="translate(0 -80)"><g class="tuft-tip"><path d="${tuft}" fill="${c.shade}"/><path d="${tuft}" fill="${kit.mix(c.fur, '#ffffff', 0.4)}" transform="translate(-2 -3) scale(.94 .9)"/></g></g>
    </g>`;
}
export const crackPath = i => CRACKS[i];

// Six pieces of shell for the burst.
export const shellPieces = (kit, pattern) => {
  const { color } = kit;
  const cuts = [
    'M-60-90L-14-60L-34-26L-70-20Z', 'M-14-60L-60-90L60-90L20-58L2-70Z', 'M20-58L60-90L70-20L34-26Z',
    'M-70-20L-34-26L-22 6L-40 60L-70 60Z', 'M-22 6L4-6L26 8L40 60H-40Z', 'M34-26L70-20V60H40L26 8Z',
  ];
  return cuts.map((d, i) => ({
    x: [-36, 0, 36, -42, 0, 42][i], y: [-46, -66, -46, 14, 30, 14][i],
    svg: `<clipPath id="llama-la-la-cut${i}"><path d="${d}"/></clipPath><g clip-path="url(#llama-la-la-cut${i})" transform="translate(${-[-36, 0, 36, -42, 0, 42][i]} ${-[-46, -66, -46, 14, 30, 14][i]})">
      <path d="${SHELL}" fill="${i % 3 === 2 ? color.sand.base : color.sand.light}"/>${PAINT[pattern](color.lagoon.light)}</g>`,
  }));
};
