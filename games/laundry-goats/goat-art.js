// The three goats, drawn facing right with their feet on y 0. goat.js moves the parts.
import { relief } from './shapes.js';
import { ribbonSvg } from './ribbon.js';

// left, right, top, bottom: the body. neck: where it leaves the body. head: where the head rests.
export const BUILD = {
  meh: { left: -135, right: 105, top: -194, bottom: -50, neck: { x: 66, y: -140 }, head: { x: 116, y: -232 }, big: 1, legs: [-98, 46], far: [-60, 80], ear: 38, fabric: 1.3 },
  muh: { left: -176, right: 134, top: -204, bottom: -46, neck: { x: 88, y: -146 }, head: { x: 146, y: -232 }, big: 1.04, legs: [-134, 70], far: [-90, 106], ear: 28, fabric: 1.3 },
  mih: { left: -122, right: 82, top: -162, bottom: -44, neck: { x: 50, y: -112 }, head: { x: 96, y: -206 }, big: 1.16, legs: [-88, 30], far: [-54, 60], ear: 52, fabric: 1.42 },
};

export const bodyPath = ({ left: l, right: r, top: t, bottom: b }) => {
  const x = k => (l + (r - l) * k).toFixed(0);
  return `M${l} ${t + 78}C${l} ${t + 18} ${x(0.08)} ${t} ${x(0.24)} ${t - 2}C${x(0.42)} ${t + 7} ${x(0.6)} ${t + 6} ${x(0.78)} ${t}` +
    `C${x(0.95)} ${t - 2} ${r} ${t + 26} ${r} ${t + 66}C${r} ${b - 34} ${x(0.92)} ${b} ${x(0.72)} ${b + 1}` +
    `C${x(0.56)} ${b + 9} ${x(0.36)} ${b + 9} ${x(0.2)} ${b + 1}C${x(0.04)} ${b - 6} ${l} ${b - 44} ${l} ${t + 78}Z`;
};

const HEAD = 'M-38-50C-28-68 34-68 42-50C54-34 58-10 58 14C58 44 36 60 6 60C-26 60-50 46-50 14C-50-10-48-34-38-50Z';
const EAR = 'M-6-9C14-26 44-24 66-6C74 2 70 12 58 14C34 20 10 20-6 11Z';
const EAR_LONG = 'M-6-11C24-32 78-30 112-8C122 1 118 14 104 16C66 26 20 24-6 13Z';
const MUZZLE = 'M-42 27C-42 6-22 1 6 1C36 1 56 6 56 27C56 47 34 55 7 55C-20 55-42 47-42 27Z';
const JAW = 'M-38 45Q7 64 52 45C56 70 36 82 8 82C-20 82-42 70-38 45Z';

export const goatDefs = kinds => kinds.map(kind =>
  `<clipPath id="laundry-goats-body-${kind}"><path d="${bodyPath(BUILD[kind])}"/></clipPath>`).join('') +
  `<clipPath id="laundry-goats-head"><path d="${HEAD}"/></clipPath><clipPath id="laundry-goats-muzzle"><path d="${MUZZLE}"/></clipPath>`;

export function goatSvg(kit, kind) {
  const { color, mix, art } = kit;
  const { snow, sand, stone, coral, ink } = color;
  const g = BUILD[kind];
  const body = bodyPath(g);
  const skin = mix(sand.light, coral.light, 0.38);
  const skinDark = mix(skin, coral.shade, 0.25);
  const horn = sand.shade;
  const hornDark = mix(sand.shade, color.cocoa.base, 0.45);

  const leg = (x, back) => {
    const h = -g.bottom + 14; // from under the belly to the ground
    return `<g transform="translate(${x} ${g.bottom - 14})"><g class="leg">
      <path d="M-22-14Q0-26 22-14L18 ${h - 10}H-18Z" fill="${back ? mix(snow.shade, stone.light, 0.55) : snow.base}"/>
      ${back ? '' : `<path d="M4-18Q16-18 22-14L18 ${h - 10}H5Z" fill="${snow.shade}"/>`}
      <path d="M-19 ${h - 20}H19L23 ${h - 3}Q22 ${h + 2} 14 ${h + 2}L3 ${h + 1}L0 ${h - 10}L-3 ${h + 1}L-14 ${h + 2}Q-22 ${h + 2}-23 ${h - 3}Z" fill="${back ? stone.shade : mix(stone.shade, ink.light, 0.3)}"/>
    </g></g>`;
  };

  const horns = {
    meh: `<path d="M-38-42C-46-74-44-104-34-122Q-28-130-23-120C-16-98-14-74-12-50Z" fill="${horn}"/><path d="M-24-118C-16-98-14-74-12-50L-22-48C-22-76-24-98-29-122Z" fill="${hornDark}"/>
      <path d="M12-50L15-80Q16-96 30-100L62-110Q73-110 67-100L45-82Q38-76 38-66L40-46Z" fill="${horn}"/><path d="M38-66Q38-76 45-82L67-100Q73-110 62-110Q62-102 40-90Q28-82 28-48L40-46Z" fill="${hornDark}"/>
      <path d="M-39-68L-22-72M-39-90L-24-94M16-70L34-68" stroke="${hornDark}" stroke-width="4" stroke-linecap="round"/>`,
    muh: ['', 'translate(10 0) scale(-1 1)'].map(t => `<g transform="${t}"><path d="M-16-42C-28-86-84-98-96-62C-104-36-76-20-62-36C-54-48-66-56-72-50" fill="none" stroke="${hornDark}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 4)"/>
      <path d="M-16-42C-28-86-84-98-96-62C-104-36-76-20-62-36C-54-48-66-56-72-50" fill="none" stroke="${horn}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-34-82L-26-62M-60-92L-58-70M-88-82L-76-66" stroke="${hornDark}" stroke-width="4" stroke-linecap="round"/></g>`).join(''),
    mih: `<path d="M-34-46Q-34-72-24-74Q-14-72-12-48Z" fill="${horn}"/><path d="M16-48Q18-72 28-74Q38-72 38-46Z" fill="${horn}"/>
      <path d="M-22-74Q-14-72-12-48H-20ZM30-74Q38-72 38-46H28Z" fill="${hornDark}"/>`,
  }[kind];

  const earPath = kind === 'mih' ? EAR_LONG : EAR;
  const ear = (side, x) => `<g transform="translate(${x} -24) scale(${side} 1)"><g class="ear"><path d="${earPath}" fill="${snow.base}"/><path class="ear-coat" d="${earPath}" fill="none"/>
      <path d="${earPath}" fill="${ink.base}" opacity=".08"/>
      <path d="${kind === 'mih' ? 'M8 0C36-16 72-14 98 0C70 14 34 14 8 6Z' : 'M8 0C22-12 40-12 54 0C40 10 22 12 8 6Z'}" fill="${mix(coral.light, snow.base, 0.35)}"/></g></g>`;

  const lashes = kind === 'muh'
    ? `<path d="M-15-7L-25-15M-13-13L-19-23" stroke="${ink.base}" stroke-width="5" stroke-linecap="round" transform="translate(-22 -12)"/><path d="M15-7L25-15M13-13L19-23" stroke="${ink.base}" stroke-width="5" stroke-linecap="round" transform="translate(34 -12)"/>` : '';
  const eye = (side, x) => `<g transform="translate(${x} -12)"><g class="eye" data-side="${side}">${art.eyes(0, 0, 0, 13)}</g><path class="lid" fill="${mix(skinDark, snow.shade, 0.25)}"/></g>`;

  const face = `
    <g class="eyes open">${eye(-1, -22)}${eye(1, 34)}${lashes}</g>
    <g class="eyes squeezed" display="none" fill="none" stroke="${ink.base}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M-34-22L-14-12L-34-2M46-22L26-12L46-2"/></g>
    <g class="eyes happy" display="none">${art.eyes(6, -10, 56, 14, { happy: true })}</g>`;

  const mouth = `
    <g class="puff"><ellipse class="puff-l" cx="-36" cy="26" rx="22" ry="21" fill="${mix(snow.base, coral.light, 0.35)}"/><ellipse class="puff-r" cx="50" cy="26" rx="22" ry="21" fill="${mix(snow.base, coral.light, 0.35)}"/></g>
    <path class="gullet" d="M-30 40Q7 54 44 40L42 58Q7 72-28 58Z" fill="${ink.shade}"/>
    <ellipse class="tongue" cx="8" cy="56" rx="22" ry="12" fill="${coral.base}"/>
    <g class="jaw"><g class="beard"><path d="M-20 72C-22 98-12 118 4 126C4 118 8 116 12 112C16 124 26 134 38 136C32 118 40 98 38 72Z" fill="${mix(snow.shade, stone.light, 0.45)}"/>
      <path d="M-20 72C-22 92-14 108-2 116C-4 104 4 98 8 92C12 104 18 112 26 118C24 104 30 92 30 72Z" fill="${snow.base}"/></g>
      <path d="${JAW}" fill="${skinDark}"/><path d="M-37 48Q7 67 51 48" fill="none" stroke="${mix(skin, '#ffffff', 0.35)}" stroke-width="5" stroke-linecap="round"/></g>
    ${ribbonSvg('noodle')}
    <path d="${MUZZLE}" fill="${skin}"/><path class="muzzle-coat" d="${MUZZLE}" fill="none"/>
    ${relief(MUZZLE, 'laundry-goats-muzzle', { dx: 7, dy: 8, shade: 0.12, light: 0.45 })}
    <path d="M-12 14Q-20 14-20 22Q-14 26-8 21ZM26 14Q34 14 34 22Q28 26 22 21Z" fill="${mix(skinDark, ink.base, 0.45)}"/>
    <path class="lips" d="M-26 50Q7 58 40 50" fill="none" stroke="${mix(skinDark, ink.base, 0.45)}" stroke-width="5" stroke-linecap="round"/>
    ${kind === 'meh' ? `<g class="tooth"><path d="M26 58L27 40Q34 34 41 40L41 57Z" fill="${snow.base}"/><path d="M36 37Q40 38 41 40V57L36 58Z" fill="${snow.shade}"/></g>` : '<g class="tooth"></g>'}
    <g class="grin" display="none"><path d="M-48 30Q7 50 62 30Q64 92 7 94Q-50 92-48 30Z" fill="${ink.shade}"/>
      <ellipse cx="8" cy="80" rx="30" ry="13" fill="${coral.base}"/>
      <path d="M-44 34Q7 52 58 34L57 46Q7 62-43 46Z" fill="${snow.base}"/><path d="M27 82L28 58Q36 51 44 58L43 78Z" fill="${snow.base}"/></g>`;

  const tuft = {
    meh: 'M-22-54C-26-40-14-34-8-42C-4-30 12-30 14-42C22-34 32-42 26-56C12-66-10-66-22-54Z',
    muh: 'M-32-52C-38-34-22-28-14-38C-8-24 14-24 20-38C28-28 44-34 38-52C22-70-16-70-32-52Z',
    mih: 'M-10-56C-26-70-8-82-2-68C-2-88 18-88 14-68C24-80 38-66 20-54C12-48-2-48-10-56Z',
  }[kind];

  const hitX = (g.left + g.right) / 2;
  return `
    <ellipse class="shadow" rx="${(g.right - g.left) * 0.56}" ry="22" cx="${hitX}" fill="${ink.base}" opacity=".15"/>
    <g class="figure">
      <g class="far-legs">${leg(g.far[0], true)}${leg(g.far[1], true)}</g>
      <g transform="translate(${g.left + 8} ${g.top + 40})"><g class="tail"><path d="M12 14C-6 14-30 0-36-26C-14-30 12-20 20-2Z" fill="${snow.base}"/><path class="tail-coat" d="M12 14C-6 14-30 0-36-26C-14-30 12-20 20-2Z" fill="none"/><path d="M12 14C-6 14-26 2-34-16C-16-4 4 2 20 0Z" fill="${ink.base}" opacity=".12"/></g></g>
      <g id="laundry-goats-neck-${kind}">${ribbonSvg('neck')}${ribbonSvg('neck-wash')}</g>
      <g class="wings"></g>
      ${leg(g.legs[0])}${leg(g.legs[1])}
      <g class="body">
        <path d="${body}" fill="${snow.base}"/>
        <g class="coat" clip-path="url(#laundry-goats-body-${kind})"></g>
        ${relief(body, `laundry-goats-body-${kind}`, { dx: 20, dy: 20, shade: 0.13, light: 0.2, tint: '#37437E' })}
      </g>
      <g class="saddle"></g>
      <g class="head" id="laundry-goats-face-${kind}"><g transform="scale(${g.big})">
        <g class="crest"></g><g class="horns">${horns}</g>
        ${ear(-1, -40)}${ear(1, 48)}
        <path d="${HEAD}" fill="${snow.base}"/>
        ${relief(HEAD, 'laundry-goats-head', { dx: 10, dy: 8, shade: 0.12, light: 0, tint: '#37437E' })}
        <path d="${tuft}" fill="${snow.base}" stroke="${snow.shade}" stroke-width="3"/>
        ${art.cheeks(6, 14, 84, 14)}
        ${face}<g transform="translate(7 32) scale(.88) translate(-7 -32)">${mouth}</g>
        <g class="on-head"></g>
        <circle class="hit head-hit" r="105" fill="transparent"/>
      </g></g>
      <rect class="hit body-hit" x="${g.left - 10}" y="${g.top - 20}" width="${g.right - g.left + 20}" height="${-g.top + 30}" rx="60" fill="transparent"/>
    </g>`;
}

// What a goat keeps from its act. crest: behind the head. onHead: in front of it. saddle: on the back. wings: behind the body.
export function accessorySvg(kit, name, dye) {
  const { color, mix } = kit;
  const { ink, sun, leaf, coral, lagoon } = color;
  if (name === 'mane') {
    const spikes = Array.from({ length: 7 }, (_, i) => {
      const a = (-0.62 + i * 0.36) * 1.0;
      const x = 2 - Math.sin(a) * 66 - i * 3, y = 4 - Math.cos(a) * 70 + i * 5;
      return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-a * 57).toFixed(0)})" d="M-19 16C-18-14-12-36 2-48C14-34 20-12 19 16Z" fill="${i % 2 ? ink.light : ink.base}"/>`;
    });
    return { crest: spikes.join('') };
  }
  if (name === 'feelers') {
    const feeler = (x, dx) => `<path d="M${x}-52Q${x}-92 ${x + dx}-112" fill="none" stroke="${ink.base}" stroke-width="8" stroke-linecap="round"/><circle cx="${x + dx}" cy="-116" r="14" fill="${dye}"/><circle cx="${x + dx - 4}" cy="-121" r="5" fill="#fff" opacity=".6"/>`;
    return { onHead: `<g class="wobbly">${feeler(-8, -22)}${feeler(20, 22)}</g>` };
  }
  if (name === 'wings') {
    const wing = side => `<g transform="scale(${side} 1)"><path d="M0 4C-16-76-90-112-128-72C-142-36-74 14 0 4Z" fill="${mix(lagoon.light, '#ffffff', 0.35)}"/><path d="M-10-6C-34-60-86-86-112-66" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>`;
    return { wings: `<g class="flapper" opacity=".92">${wing(1)}<g transform="translate(-14 0) scale(.8)">${wing(-1)}</g></g>` };
  }
  if (name === 'moon') {
    return { onHead: `<g transform="translate(-34 -112)"><g class="wobbly"><path d="M10-30A34 34 0 1 0 34 20A28 28 0 1 1 10-30Z" fill="${sun.shade}"/><path d="M6-28A32 32 0 1 0 30 18A28 28 0 1 1 6-28Z" fill="${sun.base}"/><path d="M-14-20A30 30 0 0 0-20 6" fill="none" stroke="${sun.light}" stroke-width="6" stroke-linecap="round"/></g></g>` };
  }
  return { saddle: `<g class="wobbly"><path d="M-52-2A54 54 0 0 0 52-2Z" transform="translate(0 -46) rotate(6)" fill="${leaf.base}"/><path d="M-45-2A46 46 0 0 0 45-2Z" transform="translate(0 -46) rotate(6)" fill="${mix(leaf.light, '#ffffff', 0.5)}"/>
    <path d="M-40-2A41 41 0 0 0 40-2Z" transform="translate(0 -46) rotate(6)" fill="${coral.base}"/><g transform="translate(0 -46) rotate(6)" fill="${ink.base}"><ellipse cx="-20" cy="10" rx="4" ry="6"/><ellipse cx="0" cy="20" rx="4" ry="6"/><ellipse cx="20" cy="10" rx="4" ry="6"/><ellipse cx="0" cy="4" rx="4" ry="6"/></g></g>` };
}
