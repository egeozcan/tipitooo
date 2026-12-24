// Everything made of cloth: the four patterns, the six dyes, the garments and the clean washing.
import { relief } from './shapes.js';

export const PATTERNS = ['stripy', 'spotty', 'starry', 'checky'];
export const DYES = ['red', 'blue', 'green', 'purple', 'orange', 'pink'];
export const KINDS = ['sock', 'jumper', 'towel', 'shorts', 'hat', 'pyjamas'];
export const BIG_KINDS = ['jumper', 'towel', 'shorts', 'pyjamas'];

// Outlines hang from y -92 and are about 190 tall. `at` is where each pattern starts, so that whole motifs show.
const OUTLINES = {
  sock: {
    d: 'M-46-92Q0-86 42-92Q45-40 44 0Q44 18 60 26Q88 38 86 66Q84 98 46 98H-4Q-48 98-48 52Q-44-20-46-92Z',
    at: { stripy: [0, -58], spotty: [-40, -84], starry: [-46, -78], checky: [-38, -72] },
  },
  jumper: {
    d: 'M-30-92Q0-74 30-92L52-90Q70-86 78-62L93 22Q95 38 82 42L68 45Q56 46 53 34L49 12L51 84Q51 97 38 97H-38Q-51 97-51 84L-49 12L-53 34Q-56 46-68 45L-82 42Q-95 38-93 22L-78-62Q-70-86-52-90Z',
    at: { stripy: [0, -48], spotty: [-38, -84], starry: [-44, -78], checky: [-36, -72] },
  },
  towel: {
    d: 'M-66-92Q0-82 66-92Q72-10 67 76Q0 86-67 76Q-72-10-66-92Z',
    at: { stripy: [0, -48], spotty: [-38, -84], starry: [-44, -76], checky: [-36, -66] },
  },
  shorts: {
    d: 'M-58-92Q0-86 58-92L80 52Q82 66 68 69L24 76Q12 77 10 66L0 12L-10 66Q-12 77-24 76L-68 69Q-82 66-80 52Z',
    at: { stripy: [0, -56], spotty: [-38, -72], starry: [-44, -70], checky: [-36, -64] },
  },
  hat: {
    d: 'M-72 44Q-78-70-34-90Q0-104 34-90Q78-70 72 44Z',
    at: { stripy: [0, -50], spotty: [-38, -78], starry: [-44, -72], checky: [-36, -64] },
  },
  pyjamas: {
    d: 'M-54-92Q0-86 54-92L68 92Q68 106 56 107L24 109Q12 109 11 97L0-14L-11 97Q-12 109-24 109L-56 107Q-68 106-68 92Z',
    at: { stripy: [0, -56], spotty: [-38, -76], starry: [-44, -70], checky: [-36, -64] },
  },
};
const PEG_X = { hat: 40 };
export const pegX = kind => PEG_X[kind] || 45;

// Tile sizes. Every other row of spots and stars is shifted by half, so they tumble.
const TILES = { stripy: [62, 62], spotty: [76, 124], starry: [88, 152], checky: [72, 72] };
const clipId = kind => `laundry-goats-cut-${kind}`;

export function createCloth(kit) {
  const { color, mix, art, stage } = kit;
  const { snow, stone, cocoa, ink } = color;
  const dyes = {
    red: [color.coral.base, color.coral.light],
    blue: [color.ocean.base, color.ocean.light],
    green: [color.leaf.shade, color.leaf.light],
    purple: [color.grape.base, color.grape.light],
    orange: [color.tangerine.shade, color.tangerine.light],
    pink: [color.berry.base, color.berry.light],
  };
  const deep = dye => dyes[dye][0];
  const ground = dye => mix(snow.base, dyes[dye][1], 0.22);

  const star = (x, y, dye) =>
    `<path transform="translate(${x} ${y})" d="${art.starPath(30, 0.5)}" fill="${deep(dye)}" stroke="${deep(dye)}" stroke-width="7" stroke-linejoin="round"/>`;
  const spot = (x, y, dye) => `<circle cx="${x}" cy="${y}" r="24" fill="${deep(dye)}"/>`;
  const motifs = {
    stripy: dye => `<rect width="62" height="34" fill="${deep(dye)}"/>`,
    spotty: dye => spot(38, 31, dye) + spot(0, 93, dye) + spot(76, 93, dye),
    starry: dye => star(44, 38, dye) + star(0, 114, dye) + star(88, 114, dye),
    checky: dye => `<path d="M0 0H36V72H72V36H0Z" fill="${deep(dye)}"/>`,
  };

  // Returns a fill, adding its <pattern> to the stage the first time it is needed.
  const made = new Set();
  function fabric(pattern, dye, { x = 0, y = 0, scale = 1, turn = 0 } = {}) {
    const id = `laundry-goats-${pattern}-${dye}-${[x, y, scale * 100, turn].map(Math.round).join('_')}`;
    if (!made.has(id)) {
      made.add(id);
      const [w, h] = TILES[pattern];
      stage.defs(`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"
        patternTransform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><rect width="${w}" height="${h}" fill="${ground(dye)}"/>${motifs[pattern](dye)}</pattern>`);
    }
    return `url(#${id})`;
  }

  stage.defs(KINDS.map(kind => `<clipPath id="${clipId(kind)}"><path d="${OUTLINES[kind].d}"/></clipPath>`).join(''));

  const fringe = c => {
    const d = Array.from({ length: 8 }, (_, i) => `M${-59 + i * 17} ${80 + 4 * Math.sin(i)}V${97 + 3 * Math.cos(i * 2)}`).join('');
    return `<path d="${d}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
  };
  const string = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
  const ribs = d => `<path d="${d}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".42"/>`;
  const trims = {
    sock: c => `<path d="M-49-94Q0-88 45-94L45-62Q0-56-48-62Z" fill="${c}"/>${ribs('M-26-86V-66M-2-84V-64M22-85V-65')}
      <path d="M52 98Q44 74 56 54Q66 40 80 42Q88 54 86 66Q84 96 52 98Z" fill="${c}"/>
      <path d="M-48 46Q-26 50-18 70Q-14 86-22 96Q-48 90-48 46Z" fill="${c}"/>`,
    jumper: c => `<path d="M-33-93Q0-72 33-93L25-96Q0-82-25-96Z" fill="${c}" stroke="${c}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M-51 78H51V84Q51 97 38 97H-38Q-51 97-51 84Z" fill="${c}"/>
      <path d="M-94 26L-54 32Q-56 46-68 45L-82 42Q-95 38-94 26ZM94 26L54 32Q56 46 68 45L82 42Q95 38 94 26Z" fill="${c}"/>
      <path d="M-49 14L-55-38M49 14L55-38" stroke="${ink.base}" stroke-width="4" stroke-linecap="round" opacity=".2"/>`,
    towel: c => `<path d="M-66-92Q0-82 66-92L67-80Q0-70-67-80ZM-68 62Q0 72 68 62L67 76Q0 86-67 76Z" fill="${c}"/>`,
    shorts: c => `<path d="M-58-92Q0-86 58-92L62-66Q0-60-62-66Z" fill="${c}"/>
      <path d="M-81 50L-9 60L-10 66Q-12 77-24 76L-68 69Q-82 66-81 50ZM81 50L9 60L10 66Q12 77 24 76L68 69Q82 66 81 50Z" fill="${c}"/>
      ${string('M-6-74Q-16-50-12-38M6-74Q16-54 14-42')}`,
    hat: c => `<path d="M-76 36Q0 22 76 36Q88 40 87 58Q86 78 72 80Q0 68-72 80Q-86 78-87 58Q-88 40-76 36Z" fill="${c}"/>
      <path d="M87 58Q86 78 72 80Q0 68-72 80Q-80 79-84 70Q0 52 87 58Z" fill="${ink.base}" opacity=".16"/>
      ${ribs('M-56 44V68M-28 40V64M0 38V62M28 40V64M56 44V68')}
      <path transform="translate(0 -104)" d="${art.blob(31, 9, 4)}" fill="${c}"/>
      <path transform="translate(-6 -111)" d="${art.blob(19, 7, 2)}" fill="#fff" opacity=".3"/>`,
    pyjamas: c => `<path d="M-54-92Q0-86 54-92L56-68Q0-62-56-68Z" fill="${c}"/>
      <path d="M-67 82L-12 86L-11 97Q-12 109-24 109L-56 107Q-68 106-67 82ZM67 82L12 86L11 97Q12 109 24 109L56 107Q68 106 67 82Z" fill="${c}"/>
      ${string('M-6-74Q-18-48-13-34M6-74Q18-52 16-40')}`,
  };

  function garment({ kind, pattern, dye }) {
    const { d, at } = OUTLINES[kind];
    const [x, y] = at[pattern];
    const planes = relief(d, clipId(kind));
    const cut = `<path d="${d}" fill="${fabric(pattern, dye, { x, y })}"/>`;
    // The brim is thicker than the hat, so it lies on top of the hat's shading.
    if (kind === 'hat') return cut + planes + trims.hat(deep(dye));
    return `${kind === 'towel' ? fringe(deep(dye)) : ''}${cut}${trims[kind](deep(dye))}${planes}`;
  }

  const peg = (x = 0, y = 0) => `<g transform="translate(${x} ${y})"><path d="M-8-20Q0-25 8-20L6 18Q0 24-6 18Z" fill="${cocoa.light}"/>
    <path d="M2-22L8-20L6 18L1 21Z" fill="${cocoa.base}" opacity=".55"/><path d="M-7-2H7" stroke="${stone.shade}" stroke-width="5"/></g>`;

  // Clean washing: a plump folded parcel with a ghost of the garment pressed into it, and a tiny bow.
  function bundle(kind) {
    const ghost = OUTLINES[kind]?.d || (kind === 'pompom' ? 'M0-80A80 80 0 1 1-1-80Z' : 'M-90-50Q0 10 90-50V0Q0 60-90 0Z');
    return `<path d="M-34-12Q-36-25-22-26L20-27Q35-26 35-12L36 10Q36 24 22 25H-22Q-37 24-36 10Z" fill="${mix(snow.shade, stone.light, 0.5)}"/>
      <path d="M-34-13Q-35-26-22-27L18-28Q32-27 32-13L32 6Q31 18 18 18H-20Q-35 18-34 6Z" fill="${snow.base}"/>
      <path d="M-34 5Q0 13 32 4" fill="none" stroke="${snow.shade}" stroke-width="4"/>
      <path d="${ghost}" transform="translate(-9 -8) scale(.17)" fill="${snow.shade}"/>
      <path d="M17-14Q8-24 8-14Q8-6 17-13Q27-6 27-14Q27-24 17-14Z" fill="${stone.light}"/><circle cx="17.5" cy="-14" r="3.5" fill="${stone.base}"/>`;
  }

  return { deep, ground, fabric, garment, peg, bundle, star, spot };
}
