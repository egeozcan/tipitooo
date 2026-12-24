// Dumpling, drawn from the front quarter. The origin is on the ground between his feet.
// The groups named here are moved by pony-rig.js.
import { blend, clipDefs, clipped, ink, paper } from './art-base.js';
import { popcornSvg } from './art-corn.js';

const OUTLINES = {
  'pony-body': 'M-86-78C-88-118-56-141-10-141C38-141 72-118 72-78C72-38 40-15-8-15C-56-15-84-38-86-78Z',
  'pony-head': 'M61-174C96-174 116-154 114-126C113-106 104-84 62-80C22-84 10-106 9-126C8-154 26-174 61-174Z',
  'pony-muzzle': 'M23-104C22-122 42-130 63-130C85-130 105-122 104-104C104-95 102-91 98-87C88-76 77-72 63-72C50-72 39-76 29-87C25-91 23-95 23-104Z',
  'pony-mane': 'M30-160C25-184 46-198 65-187C82-200 108-187 104-164C102-153 96-146 91-139C87-146 83-151 78-155C78-144 71-135 60-129C61-139 59-148 55-154C50-146 44-141 35-138C38-146 34-152 30-160Z',
  'pony-tail': 'M6-8C-8-24-32-14-34 8C-36 26-28 36-40 52C-30 54-24 50-20 44C-20 54-24 60-30 66C-14 68-4 56-2 44C2 52 2 58 0 64C16 52 18 14 6-8Z',
  'pony-leg': 'M-15-14C-14-26 14-26 15-14L14 20C14 28-14 28-14 20Z',
  'pony-crest': 'M52-178C22-190-4-172-4-150C-16-144-18-130-12-120C-18-112-16-100-6-94C-6-100-2-104 4-104C2-96 6-90 14-86C14-94 20-100 28-102L60-130Z',
  'pony-tummy': 'M-85-66C-85-86-50-94-8-94C36-94 66-86 66-66C66-46 36-36-8-36C-50-36-85-46-85-66Z',
  'pony-rug': 'M-70-136C-46-152 10-160 34-150C38-136 38-122 34-104L23-115L11-101L-1-113L-13-99L-25-111L-37-97L-49-109L-60-96L-73-106C-76-118-75-129-70-136Z',
};
export const ponyDefs = clipDefs(OUTLINES);

const LEAF = {
  outer: 'M-12 4C-19-6-20-18-15-30C-11-41-4-49 3-54C8-46 13-38 15-28C18-16 17-4 11 4C5 9-6 9-12 4Z',
  inner: 'M-5 0C-10-7-11-17-8-27C-6-35-2-41 2-45C5-39 7-33 8-26C10-15 10-6 6 0C3 3-2 3-5 0Z',
  gloss: 'M-11-12C-13-18-12-24-9-30C-9-30-9-29-9-29C-12-24-12-18-10-12C-10-11-11-11-11-12Z',
};
const BAG = {
  outer: 'M-9 3C-12-10-38-18-42-46C-45-72-26-87 0-87C26-87 45-72 42-46C38-18 12-10 9 3C4 8-4 8-9 3Z',
  inner: 'M-4-2C-7-14-27-22-30-46C-32-66-18-77 1-77C20-77 32-66 30-46C27-22 7-14 4-2C2 0-2 0-4-2Z',
  gloss: 'M-24-42C-27-54-21-64-10-69C-7-70-6-66-8-65C-16-60-19-52-17-43C-17-39-23-38-24-42Z',
};
// Ear shapes for any amount of air: 0 is a leaf, 1 a full paper bag, more is a very full one.
export const earShape = Object.fromEntries(Object.keys(LEAF).map(part => [part, blend(LEAF[part], BAG[part])]));

const leg = (name, tone, { color }) => `<g class="${name}">
  ${paper(OUTLINES, 'pony-leg', tone, { dx: 7, dy: 0, light: 0 })}
  <path d="M-15 26H15L19 41C19 44-19 44-19 41Z" fill="${ink}"/>
  <path d="M-14 26H-5L-8 40H-16Z" fill="${color.ink.light}"/>
  <path d="M-15 11C-6 5 8 5 15 11C19 17 20 23 20 29C15 27 11 27 8 31C2 26-6 27-9 31C-12 28-16 28-20 30C-20 23-19 17-15 11Z" fill="${color.sand.base}"/>
  <path d="M15 11C19 17 20 23 20 29C15 27 11 27 8 31C11 23 12 15 8 8Z" fill="${color.sand.shade}"/>
</g>`;

export const ear = (name, { color }) => `<g class="${name}">
  <path class="outer" d="${LEAF.outer}" fill="${color.cocoa.base}"/>
  <path class="inner" d="${LEAF.inner}" fill="${color.coral.light}"/>
  <path class="gloss" d="${LEAF.gloss}" fill="#fff" opacity=".55"/>
</g>`;

const eye = (side, x) => `<g class="eye ${side}" transform="translate(${x} -137)"><g class="ball tp-eyes">
  <circle r="14" fill="#fff"/>
  <g class="pupil"><circle r="9.4" fill="${ink}"/><circle cx="-3" cy="-3.6" r="3.4" fill="#fff"/><circle cx="3.6" cy="3.6" r="1.6" fill="#fff" opacity=".8"/></g>
</g></g>`;

// The faces he can pull instead of his normal eyes.
const arc = (x, d) => `<path transform="translate(${x} -136)" d="${d}" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`;
const happyEyes = arc(35, 'M-12 5Q0-15 12 5') + arc(87, 'M-12 5Q0-15 12 5');
const SPIRAL = 'M0 0C4-4 8 2 3 6C-4 10-11 3-8-5C-4-14 9-14 13-4C16 6 9 15-1 15';
const dizzyEyes = arc(35, SPIRAL) + arc(87, SPIRAL);

// The mouth hangs from the upper lip. open: 0 shut to 1 as wide as a barn door.
export function mouthShapes(open) {
  const drop = open * 40, side = 22 + open * 6;
  const cx = 63, lip = -84;
  return {
    hole: `M${cx - side} ${lip}C${cx - side} ${lip + 8 + drop * 1.1} ${cx - 14} ${lip + 10 + drop} ${cx} ${lip + 10 + drop}C${cx + 14} ${lip + 10 + drop} ${cx + side} ${lip + 8 + drop * 1.1} ${cx + side} ${lip}Z`,
    chin: `M${cx - side - 7} ${lip - 4}C${cx - side - 8} ${lip + 18 + drop * 1.1} ${cx - 16} ${lip + 20 + drop * 1.1} ${cx} ${lip + 20 + drop * 1.1}C${cx + 16} ${lip + 20 + drop * 1.1} ${cx + side + 8} ${lip + 18 + drop * 1.1} ${cx + side + 7} ${lip - 4}Z`,
    tongue: `translate(${cx} ${lip + 9 + drop * 0.82}) scale(1 ${(0.2 + open * 0.8).toFixed(2)})`,
  };
}

// A popcorn hairdo for the very end.
const WIG = [[24, -168, 10, 0], [104, -166, 80, 1], [40, -188, 200, 2], [88, -186, 140, 3], [64, -200, 30, 1], [10, -146, 60, 3], [64, -174, 90, 0]];

const head = kit => {
  const { color, art } = kit;
  const shut = mouthShapes(0);
  return `<g class="head">
    ${paper(OUTLINES, 'pony-crest', color.sand, { dx: 8, dy: 6 })}
    ${ear('earR', kit)}
    ${paper(OUTLINES, 'pony-head', color.cocoa, { dx: 11, dy: 9, light: 0.45 })}
    ${art.cheeks(62, -112, 82, 12, color.coral.light)}
    <path class="chin" d="${shut.chin}" fill="${color.sand.shade}"/>
    <path class="hole" d="${shut.hole}" fill="${color.ink.shade}"/>
    <g class="tongue" transform="${shut.tongue}"><ellipse rx="17" ry="11" fill="${color.coral.base}"/><ellipse cx="-4" cy="-3" rx="8" ry="4" fill="${color.coral.light}"/></g>
    <g class="teeth" transform="translate(63 -74)"><path d="M-17-6H-1V7C-1 11-15 11-16 7Z" fill="#fff"/><path d="M1-6H17L16 7C15 11 1 11 1 7Z" fill="${color.snow.shade}"/></g>
    ${paper(OUTLINES, 'pony-muzzle', color.sand, { dx: 8, dy: 7 })}
    <g class="lip"><path d="M22-94C30-78 46-72 63-72C81-72 96-78 105-94" fill="none" stroke="${color.cocoa.base}" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M40-108C44-115 52-112 51-105C49-99 39-100 40-108ZM87-108C83-115 75-112 76-105C78-99 88-100 87-108Z" fill="${color.cocoa.base}"/>
    <g class="eyes">${eye('left', 36)}${eye('right', 87)}</g>
    <g class="happy" display="none">${happyEyes}</g>
    <g class="dizzy" display="none">${dizzyEyes}</g>
    ${ear('earL', kit)}
    ${paper(OUTLINES, 'pony-mane', color.sand, { dx: 7, dy: 6 })}
    <path d="M58-182C52-172 53-162 56-153M80-180C84-170 82-162 78-154" fill="none" stroke="${color.sand.shade}" stroke-width="4" stroke-linecap="round"/>
    <g class="wig" display="none">${WIG.map(([x, y, turn, shape]) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1.05)">${popcornSvg(kit, shape)}</g>`).join('')}</g>
  </g>`;
};

const rug = ({ color }) => clipped('pony-rug',
  `<rect x="-90" y="-165" width="140" height="75" fill="#fff"/>` +
  [-86, -58, -30, -2, 26].map(x => `<path d="M${x}-160C${x + 1}-140 ${x}-116 ${x + 2}-90H${x + 16}C${x + 14}-116 ${x + 15}-140 ${x + 14}-160Z" fill="${color.coral.base}"/>`).join('') +
  `<path d="M12-165C20-140 20-115 12-90H60V-165Z" fill="${ink}" opacity=".13"/>`);

export const MAX_LUMPS = 10;
const lump = (i, { color }) => `<g class="lump lump${i}" display="none">
  <circle class="glow" r="24" fill="${color.sun.light}" opacity=".6"/>
  <circle r="15" fill="${color.tangerine.base}"/><circle r="12.5" cx="-1" cy="-1" fill="${color.sun.base}"/>
  <ellipse cx="-5" cy="-6" rx="4.5" ry="3" transform="rotate(-35 -5 -6)" fill="#fff" opacity=".85"/>
</g>`;

export const ponySvg = kit => {
  const { color, mix } = kit;
  const far = { base: color.cocoa.shade, shade: mix(color.cocoa.shade, ink, 0.25) };
  return `<g class="rig" pointer-events="none">
    ${leg('farBack', far, kit)}
    <g class="tailRoot">${paper(OUTLINES, 'pony-tail', color.sand, { dx: 8, dy: 5 })}</g>
    ${leg('farFront', far, kit)}
    <g class="body">
      ${paper(OUTLINES, 'pony-body', color.cocoa, { dx: 13, dy: 12, light: 0.45 })}
      ${clipped('pony-body', `<path d="${OUTLINES['pony-tummy']}" fill="${color.sand.light}"/><path d="M66-66C66-46 36-36-8-36C-50-36-85-46-85-66C-72-52-40-45-6-45C30-45 56-52 66-66Z" fill="${color.sand.base}"/>`)}
      ${rug(kit)}
      <g class="lumps">${Array.from({ length: MAX_LUMPS }, (_, i) => lump(i, kit)).join('')}</g>
    </g>
    ${leg('nearBack', color.cocoa, kit)}
    ${leg('nearFront', color.cocoa, kit)}
    ${head(kit)}
    <g class="wander" display="none">${lump(99, kit).replace(' display="none"', '')}</g>
  </g>`;
};
