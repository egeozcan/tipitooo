// The raspberry jam: lip prints, dimples, clean places, jars. The only berry colour in the game.
const UPPER = 'M-38 1C-31-13-18-28-9-27C-4-26-2-21 0-19C2-21 4-26 9-27C18-28 31-13 38 1C26-4 12-4 0-1C-12-4-26-4-38 1Z';
const LOWER = 'M-36 5C-24 1-10 2 0 5C10 2 24 1 36 5C29 21 15 28 0 28C-15 28-29 21-36 5Z';
export const LIPS = 'M-38 1C-31-13-18-28-9-27C-4-26-2-21 0-19C2-21 4-26 9-27C18-28 31-13 38 1C32 20 16 28 0 28C-16 28-32 20-38 1Z';

export function printSvg({ color, mix }) {
  const { berry } = color;
  const dark = mix(berry.shade, color.ink.base, 0.18);
  const seeds = [[-18, -10, 30], [15, -12, -20], [-14, 16, -10], [8, 19, 15], [22, 11, 40]];
  return `<path d="${UPPER}" fill="${berry.shade}"/><path d="${LOWER}" fill="${berry.shade}"/>` +
    `<path d="M-32-3C-25-14-16-23-9-23C-5-22-3-18 0-15C2-18 5-22 8-23C13-23 19-17 24-10C12-10 4-8 0-6C-10-9-22-8-32-3Z" fill="${berry.base}"/>` +
    `<path d="M-30 8C-20 5-8 6 0 9C6 7 12 6 19 6C14 17 4 22-6 22C-17 21-26 16-30 8Z" fill="${berry.base}"/>` +
    seeds.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.9" transform="rotate(${r} ${x} ${y})" fill="${dark}"/>`).join('') +
    '<path d="M-22 10Q-15 8-8 10" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>';
}

// The underside of a print that has come loose.
export const undersideSvg = ({ color, mix }) =>
  `<path d="${LIPS}" fill="${mix(color.berry.light, color.berry.base, 0.25)}"/><path d="M-30 3Q0-6 30 3" stroke="${color.berry.base}" stroke-width="4" fill="none" stroke-linecap="round"/>`;

// "Here is one missing": pressed into the bare cheek.
export const dimpleSvg = ({ color, mix }, fur) =>
  `<path d="${LIPS}" fill="${mix(fur, color.cocoa.base, 0.42)}"/><path d="${LIPS}" transform="translate(4 5) scale(.9)" fill="${mix(fur, color.cocoa.base, 0.22)}"/>` +
  `<path d="M-26 3Q0-4 26 3" stroke="${mix(fur, color.cocoa.base, 0.5)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;

// The clean place a print leaves behind.
export const cleanSvg = ({ color, mix }, fur) =>
  `<path d="${LIPS}" fill="${mix(fur, '#ffffff', 0.5)}" stroke="${mix(fur, color.cocoa.base, 0.3)}" stroke-width="3" stroke-linejoin="round"/>`;

const JAR = 'M-30-34C-38-26-40-16-40 0V30C-40 42-32 48-20 48H20C32 48 40 42 40 30V0C40-16 38-26 30-34Z';
export const jarDefs = () => `<clipPath id="jammy-kisses-jar"><path d="${JAR}"/></clipPath>`;

// A glass jar, about 90 wide and 100 tall. The .jam group slides down as it empties.
export function jarSvg({ color, mix }, { lid = false } = {}) {
  const { berry, sand, snow, lagoon } = color;
  return `<path d="${JAR}" fill="${mix(lagoon.light, snow.base, 0.55)}" opacity=".5"/>` +
    `<g clip-path="url(#jammy-kisses-jar)"><g class="jam"><path d="M-60-20Q-30-28 0-20T60-20V60H-60Z" fill="${berry.shade}"/><path d="M-60-14Q-30-22 0-14T18-12V60H-60Z" fill="${berry.base}"/>` +
    `<g fill="${mix(berry.shade, color.ink.base, 0.2)}"><ellipse cx="-14" cy="12" rx="4" ry="2.6"/><ellipse cx="12" cy="24" rx="4" ry="2.6"/><ellipse cx="22" cy="4" rx="4" ry="2.6"/><ellipse cx="-24" cy="32" rx="4" ry="2.6"/></g></g>` +
    `<path d="M24-40H50V60H24Q34 10 24-40Z" fill="${color.ink.base}" opacity=".12"/><path d="M-29-20V28" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".75"/></g>` +
    `<path d="M-32-44H32Q38-44 38-38Q38-31 32-31H-32Q-38-31-38-38Q-38-44-32-44Z" fill="${mix(snow.shade, lagoon.light, 0.35)}"/><path d="M4-44H32Q38-44 38-38Q38-31 32-31H4Z" fill="${color.stone.light}" opacity=".6"/>` +
    `<path d="M-26 4Q0-4 26 4V26Q0 18-26 26Z" fill="${sand.light}"/><path d="M-4 9C-10 5-14 12-4 19C6 12 2 5-4 9Z" transform="translate(4 0)" fill="${berry.base}"/>` +
    (lid ? `<path d="M-36-46Q0-66 36-46L42-32Q0-42-42-32Z" fill="${sand.base}"/><path d="M-36-46Q0-66 36-46L38-40Q0-52-38-40Z" fill="${sand.light}"/>` : '');
}
