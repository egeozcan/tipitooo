// The rooster from the neck down. In units of his head, below it.
import { relief } from './shapes.js';

const CHEST = 'M-72 58C-104 84-118 126-112 172C-106 214-60 240 0 240C60 240 106 214 112 172C118 126 104 84 72 58Z';
export const roosterDefs = () => `<clipPath id="jammy-kisses-chest"><path d="${CHEST}"/></clipPath>`;

export function chestSvg({ color, mix }) {
  const { snow, stone, ink } = color;
  const feather = mix(snow.shade, stone.light, 0.35);
  const wing = `<g class="wing"><path d="M92 92C140 96 160 146 146 206C136 198 130 204 122 214C116 202 106 204 98 212C84 176 78 130 92 92Z" fill="${feather}"/><path d="M96 100C128 106 146 146 140 184C124 170 104 140 96 100Z" fill="${snow.base}"/></g>`;
  return `<g class="tail"><path d="M-84 168C-150 160-186 96-160 34C-134 48-124 74-120 92C-122 58-108 36-88 28C-78 70-70 120-64 160Z" fill="${color.leaf.shade}"/><path d="M-90 158C-140 146-166 96-154 52C-130 76-120 104-108 128C-112 90-104 62-92 48C-82 84-76 120-74 150Z" fill="${mix(color.leaf.shade, ink.base, 0.35)}"/></g>` +
    `<g class="legs"><path d="M-30 226V262M30 226V262" stroke="${color.sun.shade}" stroke-width="11" stroke-linecap="round"/><path d="M-54 268Q-30 252-6 268M6 268Q30 252 54 268M-30 256V270M30 256V270" stroke="${color.sun.shade}" stroke-width="10" stroke-linecap="round" fill="none"/></g>` +
    `<g transform="scale(-1 1)">${wing}</g><path d="${CHEST}" fill="${snow.base}"/>${relief(CHEST, 'jammy-kisses-chest', { dx: 12, dy: 10, shade: 0.12, light: 0, tint: '#37437E' })}${wing}` +
    `<g class="slots"></g><g class="straws"></g>`;
}

// Bits of hay glued to his wings and tail.
export const gluedStraws = ({ color }) => [[-128, 150, 40], [130, 130, -50], [-104, 96, 80], [142, 180, 20], [-134, 196, -10], [112, 214, 65]].map(([x, y, r], i) =>
  `<g class="straw" data-i="${i}" transform="translate(${x} ${y}) rotate(${r})"><path d="M-22 2Q0-6 22 0" stroke="${color.sun.shade}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-20 0Q0-8 20-2" stroke="${color.sun.light}" stroke-width="3" fill="none"/></g>`).join('');
