// How Waffle looks. The cords themselves are drawn by cords.js; colours come in as CSS
// variables, so that one assignment makes the whole dog soggy or golden.
const fur = name => `style="fill:var(--${name})"`;

// Where each cord grows. lean: resting direction in degrees from straight down, + is right.
// bow: how far the root half stands out before the cord falls.
const row = (n, make) => Array.from({ length: n }, (_, i) => make((i / (n - 1)) * 2 - 1, i));

export const ROWS = {
  tail: [
    { x: 72, y: 34, lean: 74, bow: 62, len: 66 }, { x: 74, y: 28, lean: 160, bow: -14, len: 78 }, { x: 74, y: 30, lean: 92, bow: 58, len: 82 },
    { x: 74, y: 28, lean: 134, bow: 12, len: 92 }, { x: 74, y: 30, lean: 112, bow: 44, len: 92 },
  ],
  back: row(9, (u, i) => ({ x: u * 66, y: -12 + Math.abs(u) * 26, lean: u * 24, bow: u * 26, len: 106 - Math.abs(u) * 14 + (i % 2) * 6 })),
  middle: row(9, (u, i) => ({ x: u * 58, y: 6 + Math.abs(u) * 10, lean: u * 15, bow: u * 22, len: 76 + (i % 2) * 9 })),
  front: [
    { x: -56, y: -66, lean: -8, bow: -44, len: 92 }, { x: 56, y: -66, lean: 8, bow: 44, len: 92 },
    { x: -42, y: -84, lean: -14, bow: -58, len: 88 }, { x: 42, y: -84, lean: 14, bow: 58, len: 88 },
    { x: -24, y: -95, lean: -30, bow: -52, len: 72 }, { x: 24, y: -95, lean: 30, bow: 52, len: 72 },
    { x: -5, y: -99, lean: -48, bow: -32, len: 50 }, { x: 7, y: -100, lean: 50, bow: 32, len: 46 },
  ],
};

const paw = (cls, w, h) => `<g class="${cls}">
  <path d="M${-w} ${h * 0.35}C${-w * 1.05} ${-h} ${w * 1.05} ${-h} ${w} ${h * 0.35}C${w * 1.02} ${h} ${-w * 1.02} ${h} ${-w} ${h * 0.35}Z" ${fur('fur-edge')}/>
  <path d="M${-w * 0.9} ${h * 0.2}C${-w * 0.95} ${-h * 0.95} ${w * 0.9} ${-h * 0.95} ${w * 0.86} ${h * 0.14}C${w * 0.84} ${h * 0.74} ${-w * 0.86} ${h * 0.78} ${-w * 0.9} ${h * 0.2}Z" ${fur('fur-paw')}/>
  <path d="M${-w * 0.3} ${h * 0.12}v${h * 0.42}M${w * 0.26} ${h * 0.12}v${h * 0.42}" fill="none" style="stroke:var(--fur-edge)" stroke-width="4.5" stroke-linecap="round"/></g>`;

const EAR = 'M-15 6C-20-24-10-52 2-78C10-94 28-92 34-74C42-46 36-10 18 10C8 20-10 18-15 6Z';
const earArt = ({ color, mix }, insideOut) => insideOut
  ? `<path d="${EAR}" fill="${mix(color.sand.shade, color.cocoa.light, 0.55)}"/>
     <path d="M-7 4C-11-22-2-48 8-70C14-82 25-80 28-68C33-44 28-12 14 4C7 11-5 12-7 4Z" fill="${color.berry.light}"/>
     <path d="M14 4C28-12 33-44 28-68C27-73 24-77 20-78C24-50 20-20 4 9C8 9 11 7 14 4Z" fill="${mix(color.berry.light, color.berry.base, 0.35)}"/>`
  : `<path d="${EAR}" fill="${color.cocoa.light}"/>
     <path d="M-11 2C-15-24-5-50 5-74C11-86 24-84 27-70C30-46 24-14 9 5C2 11-9 11-11 2Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.35)}"/>`;

const NOSE = 'M-32-6C-32-22-14-25 0-25C14-25 32-22 32-6C32 10 12 24 0 24C-12 24-32 10-32-6Z';
const nose = ({ color, mix }) => `<g class="d-nose"><path d="${NOSE}" fill="${color.cocoa.shade}"/>
  <path d="M32-6C32 10 12 24 0 24C-6 24-14 20-20 14C4 18 22 4 24-19C29-16 32-12 32-6Z" fill="${mix(color.cocoa.shade, color.ink.shade, 0.4)}"/>
  <path d="M-22-10C-20-18-8-20 2-19C6-18 5-13 0-13C-8-13-12-11-15-7C-18-4-23-5-22-10Z" fill="${color.cocoa.light}"/></g>`;

const line = (d, w, stroke) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const tongue = ({ color }, len) => `<g class="d-tongue"><path d="M-13-4C-15 ${len * 0.5}-15 ${len} 0 ${len}C15 ${len} 15 ${len * 0.5} 13-4Z" fill="${color.coral.base}"/>
  <path d="M4-4C5 ${len * 0.4} 6 ${len * 0.8} 0 ${len}C15 ${len} 15 ${len * 0.5} 13-4Z" fill="${color.coral.shade}" opacity=".55"/>
  <path d="M-1 2V${len * 0.6}" stroke="${color.coral.shade}" stroke-width="3.5" stroke-linecap="round"/></g>`;

function mouths(kit) {
  const { color } = kit;
  const dark = color.ink.base;
  return {
    grin: `<path d="M-36 12C-24 22-8 24 0 14C8 24 24 22 36 12C36 40 20 50 0 50C-20 50-36 40-36 12Z" fill="${color.ink.shade}"/>
      <path d="M-22 41C-12 33 12 33 22 41C14 48-14 48-22 41Z" fill="${color.coral.shade}"/>
      <g transform="translate(9 32)">${tongue(kit, 40)}</g>${line('M-36 12C-24 22-8 24 0 14C8 24 24 22 36 12', 5.5, dark)}`,
    shut: line('M-26 14C-18 24-5 24 0 14C5 24 18 24 26 14', 5.5, dark),
    tight: line('M-15 22C-9 17-4 26 1 21C6 16 10 25 16 20', 5.5, dark),
    oh: `<ellipse cx="0" cy="34" rx="13" ry="16" fill="${color.ink.shade}"/><ellipse cx="0" cy="43" rx="8" ry="6" fill="${color.coral.base}"/>`,
    blow: `<circle cx="0" cy="26" r="9" fill="${color.ink.shade}"/>`,
    lick: `${line('M-26 14C-18 24-5 24 0 14C5 24 18 24 26 14', 5.5, dark)}<g transform="translate(16 20) rotate(-24)">${tongue(kit, 34)}</g>`,
    yawn: `<path d="M-30 14C-14 6 14 6 30 14C38 46 22 74 0 74C-22 74-38 46-30 14Z" fill="${color.ink.shade}"/><path d="M-19 58C-10 42 10 42 19 58C12 72-12 72-19 58Z" fill="${color.coral.base}"/>`,
    sleep: `${line('M-20 14C-14 22-4 22 0 14C4 22 14 22 20 14', 5, dark)}`,
  };
}

function eyeSets(kit) {
  const { art, color } = kit;
  const spiral = x => line(`M${x} 0C${x + 5}-5 ${x + 10} 4 ${x + 3} 9C${x - 7} 14 ${x - 15} 4 ${x - 11}-6C${x - 6}-18 ${x + 14}-17 ${x + 18}-2`, 4.5, color.ink.base);
  const squeeze = line('M-46-9L-24 1L-46 11M46-9L24 1L46 11', 6.5, color.ink.base);
  const wide = [-33, 33].map(x => `<circle cx="${x}" r="25" fill="#fff"/><circle cx="${x}" r="25" fill="none" stroke="${color.sand.shade}" stroke-width="4"/><g class="d-pupil"><circle cx="${x}" r="14" fill="${color.ink.base}"/><circle cx="${x - 5}" cy="-5" r="5" fill="#fff"/></g>`).join('');
  return {
    open: art.eyes(0, 0, 66, 16),
    happy: art.eyes(0, 2, 66, 15, { happy: true }),
    asleep: art.eyes(0, 0, 66, 15, { asleep: true }),
    sleepy: art.eyes(0, 0, 66, 16, { lid: 0.5 }),
    squeeze, wide,
    peek: `<circle cx="-33" r="16" fill="${color.ink.base}"/><circle cx="-38" cy="-6" r="5.4" fill="#fff"/><g class="d-peek-right"><circle cx="33" r="16" fill="${color.ink.base}"/><circle cx="28" cy="-6" r="5.4" fill="#fff"/></g><g class="d-peek-shut">${line('M18-2Q33 14 48-2', 6.3, color.ink.base)}</g>`,
    dizzy: spiral(-33) + spiral(33),
    crossed: [-33, 33].map(x => `<circle cx="${x}" r="17" fill="#fff"/><circle cx="${x - Math.sign(x) * 7}" cy="5" r="10" fill="${color.ink.base}"/><circle cx="${x - Math.sign(x) * 10}" cy="1" r="3.5" fill="#fff"/>`).join(''),
  };
}

const choices = (cls, sets) => Object.entries(sets).map(([k, m]) => `<g class="${cls}" data-is="${k}" display="none">${m}</g>`).join('');

export function dogFace(kit) {
  const { art, color, mix } = kit;
  const muzzle = mix(color.sand.light, '#ffffff', 0.62);
  return `<g class="d-puff"><ellipse cx="-27" cy="14" rx="33" ry="27" fill="${mix(color.sand.base, color.sand.light, 0.3)}"/><ellipse cx="27" cy="14" rx="33" ry="27" fill="${mix(color.sand.base, color.sand.light, 0.1)}"/>
      <ellipse cx="-27" cy="10" rx="31" ry="25" fill="${muzzle}"/><ellipse cx="26" cy="10" rx="31" ry="25" fill="${muzzle}"/></g>
    ${art.cheeks(0, 8, 118, 15)}
    <g class="d-mouths">${choices('d-mouth', mouths(kit))}</g>
    <g class="d-eyes" transform="translate(0 -42)"><g class="d-gaze">${choices('d-eye', eyeSets(kit))}</g></g>
    <g transform="translate(0 -9)">${nose(kit)}</g>`;
}

// 26 rounded tufts round a disc: Waffle right after the POOF.
export function fluffOutline(r, tufts = 26, depth = 0.1) {
  const at = (i, q) => {
    const a = (i / tufts) * Math.PI * 2 - Math.PI / 2;
    return `${(Math.cos(a) * r * q).toFixed(1)} ${(Math.sin(a) * r * q).toFixed(1)}`;
  };
  let d = `M${at(0, 1 - depth)}`;
  for (let i = 0; i < tufts; i++) d += `C${at(i + 0.02, 1 + depth * 0.9)} ${at(i + 0.98, 1 + depth * 0.9)} ${at(i + 1, 1 - depth)}`;
  return `${d}Z`;
}

const ballArt = kit => {
  const { mix, color } = kit;
  const tuft = (a, q, s) => {
    const t = (a * Math.PI) / 180;
    return `<path transform="translate(${(Math.cos(t) * 112 * q).toFixed(1)} ${(Math.sin(t) * 112 * q).toFixed(1)}) rotate(${a + 90}) scale(${s})" d="M-14 6Q-10-9 0-9Q10-9 14 6" fill="none" stroke="${color.sand.base}" stroke-width="7" stroke-linecap="round"/>`;
  };
  return `<path d="${fluffOutline(119)}" ${fur('fur-edge')}/>
    <path d="${fluffOutline(114)}" ${fur('fur-a')} transform="translate(-2 -3)"/>
    <path d="M96-50C122 10 88 92 18 106C-26 114-66 96-84 70C-30 98 78 74 96-50Z" fill="${mix(color.sand.base, color.sand.shade, 0.25)}" opacity=".5"/>
    <path d="M-88-40C-78-76-44-98-8-100C-36-86-62-62-72-34C-76-24-92-26-88-40Z" fill="#fff" opacity=".7"/>
    ${[[200, 0.78, 1], [228, 0.8, 0.9], [318, 0.8, 1], [346, 0.78, 1.1], [18, 0.76, 1], [40, 0.8, 1.1], [66, 0.82, 0.9], [118, 0.82, 1], [144, 0.8, 1.1], [170, 0.76, 0.9], [272, 0.84, 1]].map(t => tuft(...t)).join('')}`;
};

export function dogMarkup(kit) {
  const { color } = kit;
  const rays = Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M-15-152C-9-172-5-186 0-196C5-186 9-172 15-152C9-146-9-146-15-152Z" fill="${i % 2 ? color.sun.base : color.sun.light}"/>`).join('');
  return `<g class="d-rays" opacity="0" pointer-events="none"><circle r="146" fill="${color.sun.light}" opacity=".3"/><circle r="122" fill="${color.sun.light}" opacity=".35"/><g class="d-spin">${rays}</g></g>
  <g class="d-swing"><g class="d-size">
    <g class="d-cords">
      <g class="d-tail"></g>
      <g class="d-body">
        <g class="d-back"></g>
        <path d="M-80 20C-80-30-50-50 0-50C50-50 80-30 80 20C86 72 60 96 0 96C-60 96-86 72-80 20Z" ${fur('fur-edge')}/>
        <path d="M-74 18C-74-30-46-46 0-46C46-46 74-30 74 18C80 66 54 89 0 89C-54 89-80 66-74 18Z" ${fur('fur-paw')}/>
        <path d="M-14 58Q0 72 14 58" fill="none" style="stroke:var(--fur-edge)" stroke-width="6" stroke-linecap="round"/>
        ${paw('d-paw', 23, 17)}${paw('d-paw', 23, 17)}
        <g class="d-middle"></g>
        <path class="d-dew" fill="${color.lagoon.base}" stroke="${color.lagoon.light}" stroke-width="2.5"/>
        ${paw('d-paw', 27, 20)}${paw('d-paw', 27, 20)}
        <g class="d-garden"></g>
      </g>
      <g class="d-head">
        <g class="d-ear" data-side="left">${earArt(kit, false)}</g>
        <g class="d-ear" data-side="right"><g class="d-flower" transform="translate(-14 -8)"></g><g class="d-inside">${earArt(kit, true)}</g><g class="d-outside" display="none">${earArt(kit, false)}</g></g>
        <path d="M-76-34C-80-82-44-106 0-106C44-106 80-82 76-34C76 12 48 34 0 34C-48 34-76 12-76-34Z" ${fur('fur-edge')}/>
        <path d="M-71-36C-74-80-42-101-1-101C40-101 72-80 69-38C68 6 44 27-2 27C-46 27-70 4-71-36Z" ${fur('fur-a')}/>
        <g class="d-face">${dogFace(kit)}</g>
        <g class="d-front"></g>
        <g class="d-offer" display="none" transform="translate(62 -64) rotate(196) scale(1.06)">${earArt(kit, true)}</g>
        <g class="d-crown" transform="translate(0 -100)"></g>
      </g>
    </g>
    <g class="d-ball" display="none">
      <g class="d-ballpaws">${paw('d-tiny', 24, 16)}${paw('d-tiny', 24, 16)}</g>
      <g class="d-ballears"><g transform="translate(-74 -82) rotate(-46) scale(.8)">${earArt(kit, false)}</g><g transform="translate(74 -82) scale(-1 1) rotate(-46) scale(.8)">${earArt(kit, false)}</g></g>
      ${ballArt(kit)}
      <g class="d-ballcrown" transform="translate(0 -112)"></g>
      <g class="d-ballface" transform="translate(0 -4) scale(.92)"></g>
    </g>
  </g></g>`;
}
