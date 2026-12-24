// Small things that fly, stick and lie about: drops, seeds, sunshine, dust, flowers.
const drop = 'M0-24C9-9 17 0 17 10A17 17 0 0 1-17 10C-17 0-9-9 0-24Z';
const seedShape = 'M0-25C9-16 13-4 12 8C11 26-11 26-12 8C-13-4-9-16 0-25Z';

export const dropArt = ({ color }) => `<path d="${drop}" fill="${color.lagoon.base}"/>
  <path d="M0-24C9-9 17 0 17 10A17 17 0 0 1 2 27C10 18 10 2 0-24Z" fill="${color.lagoon.shade}"/>
  <path d="M-10 8C-10 2-7-3-4-7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
export const seedArt = ({ color }) => `<path d="${seedShape}" fill="${color.cocoa.base}"/>
  <path d="M0-25C9-16 13-4 12 8C11 20 6 24 0 23C8 10 6-10 0-25Z" fill="${color.cocoa.shade}"/>
  <path d="M-1-16C-6-6-7 4-5 14M4-10C6-2 6 6 4 13" fill="none" stroke="${color.sand.light}" stroke-width="3.6" stroke-linecap="round"/>`;
export const sunArt = ({ color, art }) => `<circle r="27" fill="${color.sun.light}" opacity=".45"/><path d="${art.starPath(24, 0.72, 8)}" fill="${color.sun.base}" stroke="${color.sun.base}" stroke-width="5" stroke-linejoin="round"/><circle r="13" fill="${color.sun.light}"/>`;
export const dustArt = ({ color, mix }) => `<circle r="15" fill="${mix(color.sand.base, color.cocoa.light, 0.25)}" opacity=".85"/><circle cx="-4" cy="-4" r="9" fill="${color.sand.light}" opacity=".7"/>`;
const splatArt = ({ color }) => `<path d="M-30 0C-22-12-8-6 0-14C8-6 24-12 30 0C20 10-20 10-30 0Z" fill="${color.lagoon.light}"/>`;

// What a finger digs up: a crumb of soil, or a blade of grass where the ground is green already.
const clodArt = ({ color, mix }) => `<path d="M-17 5C-19-7-8-15 2-13C13-13 19-3 16 6C12 14-12 15-17 5Z" fill="${color.cocoa.base}"/><path d="M-15 3C-16-7-7-13 1-11C8-11 11-5 9 1C4 8-11 9-15 3Z" fill="${mix(color.cocoa.light, color.cocoa.base, 0.35)}"/>`;
const bladeArt = ({ color }) => `<path d="M-4 18C-12 2-8-14 4-24C12-12 10 6 4 18Z" fill="${color.leaf.base}"/><path d="M-4 18C-12 2-8-14 4-24C1-10 0 4 0 18Z" fill="${color.lime.base}"/>`;

export const flyers = kit => ({ water: dropArt(kit), seeds: seedArt(kit), sun: sunArt(kit), dust: dustArt(kit), splat: splatArt(kit), clod: clodArt(kit), blade: bladeArt(kit) });

// --- the six flowers, about 70 wide, centred on 0,0 ---
const petals = (n, d, fill, turn = 0) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${(i * 360) / n + turn})" d="${d}" fill="${fill}"/>`).join('');

export const FLOWERS = {
  daisy: ({ color }) => `${petals(9, 'M-9-12C-14-34-6-40 0-40C6-40 14-34 9-12Z', color.snow.shade)}${petals(9, 'M-7-12C-11-31-5-37 0-37C5-37 11-31 7-12Z', '#fff')}
    <circle r="15" fill="${color.sun.shade}"/><circle cx="-1.5" cy="-2" r="13" fill="${color.sun.base}"/><circle cx="-5" cy="-6" r="4" fill="${color.sun.light}"/>`,
  blossom: ({ color, mix }) => `${petals(4, 'M0 0C-30-14-26-42 0-36C26-42 30-14 0 0Z', mix(color.berry.light, color.berry.base, 0.45), 45)}${petals(4, 'M0-4C-23-14-21-36 0-31C21-36 23-14 0-4Z', color.berry.light, 45)}
    <circle r="9" fill="${color.sun.base}"/>`,
  pumpkin: ({ color, art }) => `<path d="${art.starPath(33, 0.5)}" fill="${color.tangerine.shade}" stroke="${color.tangerine.shade}" stroke-width="9" stroke-linejoin="round"/>
    <path d="${art.starPath(29, 0.5)}" fill="${color.tangerine.base}" stroke="${color.tangerine.base}" stroke-width="7" stroke-linejoin="round"/><path d="M0-24V0L22-7M0 0L14 19M0 0L-14 19M0 0L-22-7" stroke="${color.tangerine.light}" stroke-width="4" fill="none" stroke-linecap="round"/><circle r="8" fill="${color.sun.light}"/>`,
  cotton: ({ color }) => `<g fill="${color.leaf.shade}"><path d="M-34 14Q-24-2 0 6Q24-2 34 14Q16 30 0 22Q-16 30-34 14Z"/></g>
    <g fill="${color.snow.shade}"><circle cx="-15" cy="4" r="17"/><circle cx="15" cy="4" r="17"/><circle cx="0" cy="-16" r="18"/></g><g fill="#fff"><circle cx="-16" cy="1" r="15"/><circle cx="13" cy="1" r="15"/><circle cx="-2" cy="-18" r="16"/><circle cx="-1" cy="2" r="11"/></g>`,
  trumpet: ({ color }) => `<path d="M-6-36C-10-14-22-2-38 8C-30 30 30 30 38 8C22-2 10-14 6-36Z" fill="${color.grape.base}"/><path d="M2-36H6C10-14 22-2 38 8C33 21 14 26-2 25C18 14 8-10 2-36Z" fill="${color.grape.shade}"/>
    <ellipse cx="0" cy="12" rx="36" ry="12" fill="${color.grape.light}"/><ellipse cx="0" cy="13" rx="24" ry="7" fill="${color.grape.shade}"/><circle cx="0" cy="17" r="6" fill="${color.sun.base}"/>`,
  tulip: ({ color }) => `<path d="M-30-22C-24-24-18-18-14-12C-10-26-4-34 0-36C4-34 10-26 14-12C18-18 24-24 30-22C36 12 22 32 0 32C-22 32-36 12-30-22Z" fill="${color.coral.base}"/>
    <path d="M30-22C36 12 22 32 0 32C-4 32-9 31-13 29C8 28 20 8 14-12C18-18 24-24 30-22Z" fill="${color.coral.shade}"/><path d="M-22-8C-22 6-17 16-10 21" fill="none" stroke="${color.coral.light}" stroke-width="6" stroke-linecap="round"/>`,
};
export const FLOWER_TINT = { daisy: 'snow', blossom: 'berry', pumpkin: 'tangerine', cotton: 'snow', trumpet: 'grape', tulip: 'coral' };
export const flowerArt = (kit, kind) => FLOWERS[kind](kit);

export const leafPair = ({ color }, s = 1) => `<g transform="scale(${s})"><path d="M0 0C-8-22-30-26-44-18C-38-2-18 8 0 0Z" fill="${color.leaf.base}"/><path d="M0 0C8-26 30-32 46-22C40-4 20 8 0 0Z" fill="${color.leaf.shade}"/><path d="M-6-4C-14-12-24-15-34-14" stroke="${color.leaf.light}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
// A little sprout: stem and two leaves, about 30 tall.
export const sproutArt = kit => `<path d="M0 2C1-8 0-16 0-22" fill="none" stroke="${kit.color.leaf.shade}" stroke-width="6" stroke-linecap="round"/><g transform="translate(0 -20)">${leafPair(kit, 0.5)}</g>`;
export const tuftArt = ({ color }) => `<path d="M-34 0C-32-16-40-26-46-34C-28-30-20-20-18-10C-18-30-22-44-12-58C-2-46-4-26-4-14C2-30 12-42 26-46C20-32 20-20 18-10C24-18 32-24 44-24C34-14 34-6 34 0C20 6-20 6-34 0Z" fill="${color.leaf.base}"/>
  <path d="M-4-14C2-30 12-42 26-46C20-32 20-20 18-10C24-18 32-24 44-24C34-14 34-6 34 0C24 5 8 5-6 4C-2-2-4-8-4-14Z" fill="${color.leaf.shade}"/>`;

// --- what turns up in his fur ---
export const LOST = {
  sock: ({ color }) => `<path d="M-16-34H14V4C14 12 26 12 32 18C40 28 30 36 20 36H-4C-14 36-18 28-18 18Z" fill="${color.snow.base}"/><path d="M-16-22H14V-10H-17ZM-17 2H14C14 8 17 11 21 13L18 14H-18Z" fill="${color.coral.base}"/><path d="M-18-36H16V-24H-17Z" fill="${color.ocean.base}"/><path d="M32 18C40 28 30 36 20 36H12C14 24 22 18 32 18Z" fill="${color.ocean.base}"/>`,
  spoon: ({ color }) => `<ellipse cx="0" cy="-20" rx="15" ry="20" fill="${color.stone.base}"/><path d="M-4-4H4L6 34Q0 42-6 34Z" fill="${color.stone.base}"/><ellipse cx="-2" cy="-22" rx="10" ry="14" fill="${color.stone.light}"/><ellipse cx="-5" cy="-27" rx="4" ry="6" fill="#fff"/>`,
  boot: ({ color }) => `<path d="M-20-36H12V4C24 6 36 10 36 24V32H-20Z" fill="${color.lime.shade}"/><path d="M-20-36H4V10C14 12 24 14 26 24H-20Z" fill="${color.lime.base}"/><path d="M-22 26H38V36H-22Z" fill="${color.cocoa.shade}"/><path d="M-22-38H14V-26H-22Z" fill="${color.lime.light}"/>`,
  ball: ({ color }) => `<circle r="28" fill="${color.lime.shade}"/><circle cx="-3" cy="-3" r="25" fill="${color.lime.base}"/><path d="M-24-14C-6-14-4 14-20 20M22-18C6-12 6 12 22 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  trumpet: ({ color }) => `<path d="M-36-6H8C16-6 24-14 34-22V24C24 16 16 8 8 8H-36Z" fill="${color.sun.base}"/><path d="M-36 2H8C16 2 26 10 34 18V24C24 16 16 8 8 8H-36Z" fill="${color.sun.shade}"/><ellipse cx="34" cy="1" rx="7" ry="23" fill="${color.sun.light}"/><path d="M-18 6V20H4V6" fill="none" stroke="${color.sun.shade}" stroke-width="6"/><path d="M-14-6V-14M-4-6V-14M6-6V-14" stroke="${color.sun.shade}" stroke-width="5" stroke-linecap="round"/>`,
  sandwich: ({ color }) => `<path d="M-32 20L2-28L36 20Z" fill="${color.sand.shade}" stroke="${color.sand.shade}" stroke-width="8" stroke-linejoin="round"/><path d="M-34 12Q-22 24-12 13Q0 24 10 13Q22 24 36 12V22H-34Z" fill="${color.leaf.base}"/><path d="M-30 6L2-32L32 6Z" fill="${color.sand.light}" stroke="${color.sand.base}" stroke-width="6" stroke-linejoin="round"/>`,
};
export const LOST_SOUND = { sock: ['boing', 1.2], spoon: ['ding', 1.3], boot: ['thud', 1], ball: ['drum', 1.4], trumpet: ['toot', 1.6], sandwich: ['munch', 1] };
