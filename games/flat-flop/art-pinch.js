// Pinch the crab and everything she brings to a picnic. Her joints are moved by pinch.js.
import { eyeMarkup } from './art-parts.js';

const SHELL = 'M-66 8C-70-28-40-47 0-47C40-47 70-28 66 8C62 34 36 45 0 45C-36 45-62 34-66 8Z';
const CLAW_LOW = 'M-6 8C-26 2-36-22-26-44C-20-58-4-66 8-62C-4-52-8-40-2-28C6-32 18-28 22-18C28-2 12 14-6 8Z';
const CLAW_TOP = 'M-2-28C-10-42 0-58 8-62C26-66 40-50 38-32C36-18 28-10 20-10C16-20 8-26-2-28Z';

const claw = (c, side) => `
  <g class="claw claw-${side}"><g transform="scale(${side === 'left' ? -1 : 1} 1)">
    <path class="arm" d="M0 0Q14-4 18-22" fill="none" stroke="${c.shade}" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(20-28)">
      <path d="${CLAW_LOW}" fill="${c.shade}"/><path d="${CLAW_LOW}" fill="${c.base}" transform="translate(-3-2) scale(.92 .94)"/>
      <path d="M-24-40C-20-52-10-57-3-58C-12-48-15-36-12-24C-20-24-26-30-24-40Z" fill="${c.light}" opacity=".8"/>
      <g class="jaw"><path d="${CLAW_TOP}" fill="${c.shade}"/><path d="${CLAW_TOP}" fill="${c.base}" transform="translate(1-3) scale(.93)"/></g>
    </g></g></g>`;

const leg = (c, side, i) => {
  const s = side === 'left' ? -1 : 1;
  const [x, y, kx, ky, fx, fy] = [[52, 16, 82, 14, 92, 38], [46, 27, 76, 32, 82, 56], [34, 36, 58, 48, 58, 70]][i];
  return `<g class="leg leg-${side}-${i}"><path d="M${s * x} ${y}Q${s * kx} ${ky - 8} ${s * kx} ${ky}L${s * fx} ${fy}" fill="none" stroke="${c.shade}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>`;
};

export const pinchArt = kit => {
  const c = kit.color.tangerine;
  const each = fn => ['left', 'right'].map(fn).join('');
  return `<g class="crab">
    <ellipse class="ground" cx="4" cy="66" rx="92" ry="17" fill="#2B2350" opacity=".16"/>
    ${each(side => [0, 1, 2].map(i => leg(c, side, i)).join(''))}
    <g class="body">
      <g class="stalks">${each(side => `<path class="stalk stalk-${side}" fill="none" stroke="${c.shade}" stroke-width="13" stroke-linecap="round"/>`)}</g>
      <path d="${SHELL}" fill="${c.shade}"/>
      <g clip-path="url(#flat-flop-shell)"><path d="${SHELL}" fill="${c.base}" transform="translate(-5-7)"/>
        <path d="M-56-6C-54-30-28-42 4-41C-20-34-36-22-42-4C-46 8-58 6-56-6Z" fill="${c.light}"/>
        <path d="M24-32q8-2 12 4M38-18q7 0 9 6" stroke="${c.shade}" stroke-width="6" stroke-linecap="round" fill="none"/>
        <g class="dabs"></g></g>
      <ellipse cx="-36" cy="17" rx="12" ry="8" fill="#DE3F47" opacity=".45"/><ellipse cx="34" cy="17" rx="12" ry="8" fill="#DE3F47" opacity=".45"/>
      <g class="mouths" fill="none" stroke="#2B2350" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path class="m-stern" d="M-15 20Q-1 11 13 20"/><path class="m-smile" d="M-17 11Q-1 29 15 11"/>
        <path class="m-open" d="M-20 8Q-1 14 18 8Q18 34-1 34Q-20 34-20 8Z" fill="#1B1538" stroke="none"/>
        <circle class="m-oh" cx="-1" cy="18" r="9" fill="#1B1538" stroke="none"/><path class="m-wave" d="M-18 18Q-11 10-4 17T10 17T18 13"/></g>
      ${each(side => `<g class="eye-top eye-top-${side}">${eyeMarkup(side, 0, 0, 18, { skin: c.base })}
        <path class="brow" d="M-20-2C-20-26 20-26 20-2Q0-10-20-2Z" fill="${c.base}"/></g>`)}
      ${each(side => claw(c, side))}
      <g class="wearing"></g>
    </g></g>`;
};
export const pinchClip = `<clipPath id="flat-flop-shell"><path d="${SHELL}"/></clipPath>`;
// Where dabs of the child's paint stick to her shell.
export const DAB_SPOTS = [[-18, -28], [26, -6], [-50, 2], [48, 12], [4, -16], [-24, -6], [36, -26], [0, 34]];

export const cupcake = (kit, { lit = true, bite = false, cream = true } = {}) => {
  const { berry, sun, lagoon, coral, cocoa } = kit.color;
  const topping = 'M-40 4C-54-6-46-26-32-26C-34-44-14-52-4-46C6-58 28-50 28-34C44-34 52-10 38 4C20 14-24 14-40 4Z';
  return `<ellipse cx="4" cy="48" rx="40" ry="9" fill="#2B2350" opacity=".16"/><g ${bite ? 'clip-path="url(#flat-flop-bite)"' : ''}>
    <path d="M-36 0H36L27 42Q26 48 20 48H-20Q-26 48-27 42Z" fill="${lagoon.shade}"/>
    <path d="M-36 0H22L16 48H-20Q-26 48-27 42Z" fill="${lagoon.base}"/>
    <path d="M-22 4L-17 46M-6 4L-4 46M11 4L9 46M27 4L21 44" stroke="${lagoon.light}" stroke-width="5" stroke-linecap="round" opacity=".75"/>
    ${cream ? `<path d="${topping}" fill="${berry.base}"/><path d="${topping}" fill="${berry.light}" transform="translate(-3-4) scale(.93 .92)"/>
      <path d="M-28-18Q-26-38-8-40" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>
      <path d="M-30-6l8 4M-10-22l7-5M8-10l9 3M26-18l5 7" stroke="${sun.base}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M-37 3C-34-16 34-16 37 3Q0 16-37 3Z" fill="${cocoa.base}"/><path d="M-34 0C-26-11 4-14 18-11Q-4-4-34 0Z" fill="${cocoa.light}"/>`}
    <g class="candle" ${cream ? '' : 'display="none"'}><rect x="-6" y="-78" width="12" height="34" rx="4" fill="${coral.base}"/><path d="M-6-70L6-64M-6-58L6-52" stroke="#fff" stroke-width="5"/>
      <g class="flame" ${lit ? '' : 'display="none"'}><path d="M0-112C14-98 15-80 0-80C-15-80-14-98 0-112Z" fill="${sun.shade}"/><path d="M0-100C8-92 8-82 0-82C-8-82-8-92 0-100Z" fill="${sun.light}"/></g></g></g>`;
};
export const biteClip = '<clipPath id="flat-flop-bite"><path clip-rule="evenodd" d="M-90-130H90V80H-90ZM60-48C40-50 28-40 31-28C18-30 9-18 17-7C10 3 20 16 33 11C38 22 52 20 60 10Z"/></clipPath>';
export const creamHat = kit => `<path d="M-34 6C-46-4-38-22-26-22C-28-38-10-46-2-40C8-50 26-42 26-28C40-26 44-4 32 6C18 14-20 14-34 6Z" fill="${kit.color.berry.base}"/>
  <path d="M-36 2C-46-6-38-23-27-22C-28-38-11-45-4-39C6-48 22-42 22-28C34-26 38-8 26 0C10 8-24 10-36 2Z" fill="${kit.color.berry.light}"/>
  <path d="M-24-14Q-22-30-8-32" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>`;

export const cloth = kit => {
  const c = kit.color.coral;
  const squares = [];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) if ((row + col) % 2 === 0) squares.push(`<rect x="${-115 + col * 29}" y="${-75 + row * 30}" width="29" height="30"/>`);
  const edge = 'M-112-66Q-60-78 0-72T113-68Q120-10 112 66Q50 78-8 70T-114 68Q-120 0-112-66Z';
  return `<path d="${edge}" fill="#2B2350" opacity=".15" transform="translate(6 9)"/><path d="${edge}" fill="#fff"/>
    <g clip-path="url(#flat-flop-cloth)" fill="${c.light}" opacity=".9">${squares.join('')}</g><path d="${edge}" fill="none" stroke="${c.base}" stroke-width="5"/>`;
};
export const clothClip = '<clipPath id="flat-flop-cloth"><path d="M-112-66Q-60-78 0-72T113-68Q120-10 112 66Q50 78-8 70T-114 68Q-120 0-112-66Z"/></clipPath>';

export const plate = (kit, i) => {
  const c = kit.color[['lagoon', 'berry', 'sun', 'leaf', 'grape'][i % 5]];
  return `<path d="M-46-4C-46 12-20 17 0 17C20 17 46 12 46-4Z" fill="${c.shade}"/><ellipse cy="-5" rx="47" ry="13" fill="${c.base}"/>
    <ellipse cy="-6" rx="31" ry="7" fill="${c.light}"/><path d="M-38 3Q-30 10-16 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>`;
};

export const pillow = kit => `<path d="M-50-22C-58-34-44-38-34-32Q0-38 34-32C44-38 58-34 50-22Q56 0 50 22C58 34 44 38 34 32Q0 38-34 32C-44 38-58 34-50 22Q-56 0-50-22Z" fill="${kit.color.grape.light}"/>
  <path d="M-50 22C-58 34-44 38-34 32Q0 38 34 32C44 38 58 34 50 22Q54 6 52-8Q30 22-50 22Z" fill="${kit.color.grape.base}"/>
  <path d="M-34-20Q-10-26 12-24" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;

export const noseBubble = () => `<circle r="50" fill="#7FE0E4" opacity=".55"/><circle r="50" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>
  <path d="M-32-14Q-26-32-8-36" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="20" cy="22" r="6" fill="#fff" opacity=".8"/>`;
