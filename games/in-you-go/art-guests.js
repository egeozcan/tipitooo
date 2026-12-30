// The big guests (teapot, cactus, elephant) and the small ones (snail, mouse). Same units and fields as art-dolls.js.
// limbs: what they hold against their body. sprung: the same things once there is room for them.
// stick: how those things look poking out of Auntie Pom, in her own units.
import { line } from './art-parts.js';

function features({ art, color: C }, x, y, gap, r, o) {
  return `${art.eyes(x, y, gap, r, o.eyes || {})}
    ${[-1, 1].map(k => `<ellipse cx="${x + k * gap * 0.8}" cy="${y + r * 2.3}" rx="${r * (o.puff ? 1.75 : 1.35)}" ry="${r * (o.puff ? 1.3 : 1)}" fill="${C.coral.light}"/>`).join('')}
    ${o.cold ? `<ellipse cx="${x}" cy="${y + r * 1.4}" rx="${r * 0.95}" ry="${r * 0.75}" fill="${C.ocean.base}"/>` : ''}`;
}
function mouthOf({ art, color: C }, x, y, w, o) {
  if (o.mouth === 'shiver') return line(`M${x - w / 2} ${y}l${w / 4} -9l${w / 4} 9l${w / 4} -9l${w / 4} 9`, C.ink.base, 7);
  if (o.mouth === 'o') return `<ellipse cx="${x}" cy="${y}" rx="${w * 0.2}" ry="${w * 0.26}" fill="${C.ink.shade}"/>`;
  return art.smile(x, y - 5, w, { open: o.mouth === 'open' });
}
const TEAPOT = 'M-60 0C-108-8-125-64-125-120C-125-200-80-244 0-244C80-244 125-200 125-120C125-64 108-8 60 0Z';
const CACTUS = 'M-70 0C-112-6-123-50-123-110C-123-210-80-256 0-256C80-256 123-210 123-110C123-50 112-6 70 0Z';
const ELEPHANT = 'M-66 0C-110-8-124-58-124-112C-124-212-82-256 0-256C82-256 124-212 124-112C124-58 110-8 66 0Z';
const MOUSE = 'M-40 0C-66-4-71-40-71-78C-71-150-44-186 0-186C44-186 71-150 71-78C71-40 66-4 40 0Z';
// Clipped to `outline` by the doll itself.
const shell = (id, d, c, inside = '') => `<g clip-path="url(#in-you-go-${id})">
    <rect x="-300" y="-400" width="600" height="450" fill="${c.shade}"/><path d="${d}" transform="translate(-14 -7)" fill="${c.base}"/>${inside}</g>`;

const teapot = (kit, id) => {
  const { color: C, mix } = kit;
  const pale = mix(C.lagoon.base, C.lagoon.light, 0.25);
  return {
    c: C.lagoon, size: 1, w: 250, h: 289, j: -80, jw: 119,
    limbs: `<g transform="translate(8 0)">${line('M-104-168C-160-178-160-84-108-92', C.lagoon.shade, 24)}${line('M-104-171C-156-180-156-90-108-97', pale, 14)}</g>
      <g transform="translate(-8 0)"><path d="M96-60C142-66 116-160 126-206L158-198C150-150 168-26 92-22Z" fill="${C.lagoon.shade}"/><path d="M120-207Q140-219 163-205L157-188Q140-197 122-190Z" fill="${C.lagoon.light}"/></g>`,
    sprung: `${line('M-108-150C-206-170-206-50-104-66', C.lagoon.shade, 30)}${line('M-108-154C-200-172-200-56-104-72', pale, 18)}
      <path d="M96-52C176-56 146-150 166-206L200-196C190-140 206-14 92-14Z" fill="${C.lagoon.shade}"/><path d="M158-208Q180-220 206-204L200-186Q180-198 160-190Z" fill="${C.lagoon.light}"/>`,
    stick: `<g class="trick-l">${line('M-160-190C-240-206-240-84-164-100', C.lagoon.shade, 34)}${line('M-160-194C-234-208-234-90-164-106', pale, 20)}</g>
      <g class="trick-r"><path d="M150-60C226-62 176-224 184-296L232-292C228-220 262-6 146-6Z" fill="${C.lagoon.shade}"/><path d="M150-74C218-74 170-226 180-296L220-294C216-220 240-26 150-26Z" fill="${C.lagoon.base}"/><path d="M170-300Q204-320 240-298L232-274Q204-290 174-278Z" fill="${C.lagoon.light}"/></g>`,
    outline: TEAPOT,
    skin: `${shell(id, TEAPOT, C.lagoon,
      `<path d="M-120-186Q0-150 120-186V-260H-120Z" fill="${C.lagoon.light}"/><ellipse cx="-88" cy="-72" rx="12" ry="28" fill="${C.lagoon.light}" opacity=".8"/>`)}
      <circle cy="-262" r="27" fill="${C.sun.shade}"/><circle cx="-4" cy="-265" r="22" fill="${C.sun.base}"/>`,
    face: o => features(kit, 0, -146, 92, 14, o) + mouthOf(kit, 0, -102, 46, o),
  };
};

const cactus = (kit, id) => {
  const { color: C, art } = kit;
  const arm = (d, w) => line(d, C.lime.shade, w) + line(d, C.lime.base, w * 0.68);
  return {
    c: C.lime, size: 1, w: 246, h: 292, j: -78, jw: 119,
    limbs: `${line('M-110-104L-128-150', C.lime.shade, 46)}${line('M-110-106L-130-152', C.lime.base, 32)}${line('M110-94L128-140', C.lime.shade, 46)}`,
    sprung: `${arm('M-104-60H-160V-150', 40)}${arm('M104-60H160V-150', 40)}`,
    stick: `<g class="trick-l">${line('M-150-180H-206V-290', C.lime.shade, 48)}${line('M-150-182H-208V-292', C.lime.base, 34)}</g>
      <g class="trick-r">${line('M150-180H206V-290', C.lime.shade, 48)}${line('M150-182H204V-292', C.lime.base, 34)}</g>`,
    outline: CACTUS,
    skin: `${shell(id, CACTUS, C.lime,
      `<path d="${[-78, -28, 28, 78].map(x => `M${x}-10V-250`).join('')}" stroke="${C.lime.shade}" stroke-width="7"/><ellipse cy="-128" rx="86" ry="62" fill="${C.lime.base}"/>`)}
      <path transform="translate(0 -262)" d="${art.starPath(34)}" fill="${C.berry.base}"/><circle cy="-262" r="12" fill="${C.sun.base}"/>`,
    face: o => features(kit, 0, -150, 92, 14, o) + mouthOf(kit, 0, -104, 48, o),
  };
};

const elephant = (kit, id) => {
  const { color: C } = kit;
  const ears = (x, y, rx, ry, ix, irx, iry) => [-1, 1].map(k => `<g class="trick-${k < 0 ? 'l' : 'r'}"><ellipse cx="${k * x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.stone.shade}"/><ellipse cx="${k * ix}" cy="${y - 1}" rx="${irx}" ry="${iry}" fill="${C.coral.light}"/></g>`).join('');
  return {
    c: C.stone, size: 1, w: 248, h: 292, j: -78, jw: 117, eyes: 172,
    limbs: ears(112, -176, 40, 72, 116, 24, 52),
    sprung: ears(146, -104, 48, 62, 150, 31, 44),
    stick: ears(176, -250, 60, 80, 180, 40, 58),
    outline: ELEPHANT,
    skin: `${shell(id, ELEPHANT, C.stone)}
      ${line('M-10-256q-14-24-28-24M4-256q2-28 18-32', C.stone.shade, 9)}`,
    // His mouth is behind the trunk; it shows only when it is wide open.
    face: o => features(kit, 0, -172, 112, 14, o) + (o.mouth === 'shiver' ? line('M-62-92l10-9l10 9l10-9l10 9', C.ink.base, 7) : o.mouth === 'o' ? `<ellipse cx="-22" cy="-94" rx="17" ry="20" fill="${C.ink.shade}"/>` : o.mouth === 'open' ? kit.art.smile(-18, -112, 58, { open: true }) : '')
      + line('M0-150C0-98 0-88 32-88Q54-90 52-110', C.stone.shade, 36) + line('M-3-152C-3-100 0-92 32-92Q50-94 49-110', C.stone.light, 24)
      + (o.cold ? line('M46-97Q50-100 49-110', C.ocean.base, 26) : ''),
  };
};

const snail = (kit, id) => {
  const { color: C, art } = kit;
  // Blinking squashes the white away and leaves the orange lid.
  const eye = (x, { look = [0, 0], happy, asleep }) => {
    if (happy) return line(`M${x - 15}-211Q${x}-238 ${x + 15}-211`, C.ink.base, 8);
    if (asleep) return line(`M${x - 15}-218Q${x}-196 ${x + 15}-218`, C.ink.base, 8);
    return `<circle cx="${x}" cy="-216" r="20" fill="#fff"/><circle cx="${x + look[0] * 6.4}" cy="${-216 + look[1] * 6.4}" r="10.4" fill="${C.ink.base}"/><circle cx="${x + look[0] * 6.4 - 3}" cy="${-220 + look[1] * 6.4}" r="3.4" fill="#fff"/>`;
  };
  return {
    c: C.tangerine, size: 0.9, w: 148, h: 240, j: -58, jw: 72, limbs: '',
    skin: `${line('M-50-165L-62-206M-16-165L-6-206', C.tangerine.shade, 13)}<g fill="${C.tangerine.shade}"><circle cx="-63" cy="-214" r="26"/><circle cx="-5" cy="-214" r="26"/></g>
      <path d="M-66 0Q-78-2-76-30C-78-130-78-186-28-186C26-186 30-150 40-90L74-16Q78 0 62 0Z" fill="${C.tangerine.shade}"/>
      <path d="M-66 0Q-78-2-76-30C-78-130-78-186-32-186C10-186 6-140 10-60L40-10L30 0Z" fill="${C.tangerine.base}"/>
      <circle cx="22" cy="-66" r="54" fill="${C.lagoon.shade}"/><circle cx="18" cy="-70" r="47" fill="${C.lagoon.base}"/>
      ${line('M20-68Q36-84 38-64Q34-42 10-46Q-14-56-4-82Q10-108 36-99', C.lagoon.light, 10)}`,
    face: o => `<g ${o.eyes?.happy || o.eyes?.asleep ? '' : 'class="tp-eyes"'}>${eye(-63, o.eyes || {})}${eye(-5, o.eyes || {})}</g>
      ${o.cold ? `<ellipse cx="-34" cy="-150" rx="10" ry="8" fill="${C.ocean.base}"/>` : ''}${art.cheeks(-34, -146, 66, o.puff ? 13 : 9, C.coral.base)}${mouthOf(kit, -34, -136, 32, o)}`,
  };
};

const mouse = (kit, id) => {
  const { color: C } = kit;
  const ear = x => `<circle cx="${x}" cy="-190" r="38" fill="${C.stone.shade}"/><circle cx="${x - 1}" cy="-192" r="23" fill="${C.coral.light}"/>`;
  return {
    c: C.stone, size: 0.9, w: 142, h: 228, j: -58, jw: 69,
    limbs: `<g class="tail">${line('M50-14C100 0 110-40 88-62', C.coral.light, 13)}</g>`,
    outline: MOUSE,
    skin: `${ear(-48)}${ear(48)}${shell(id, MOUSE, C.stone, `<ellipse cy="-22" rx="44" ry="36" fill="${C.stone.light}"/>`)}`,
    face: o => `${features(kit, 0, -130, 58, 10, o)}<circle cy="-114" r="9" fill="${o.cold ? C.ocean.base : C.berry.base}"/>${line('M-22-110h-30M22-110h30', C.stone.light, 4)}${mouthOf(kit, 0, -90, 26, o)}`,
  };
};

export const GUESTS = { teapot, cactus, elephant, snail, mouse };
