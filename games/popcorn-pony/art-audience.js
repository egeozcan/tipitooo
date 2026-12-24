// Dumpling's audience: a chewing cow, two ducks and a mouse in the hayloft. All face left.
import { clipDefs, clipped, paper } from './art-base.js';

const OUTLINES = {
  'cow-body': 'M-34-118C6-126 62-122 78-96C90-74 88-40 74-24C56-10-30-10-46-24C-60-42-62-104-34-118Z',
  'cow-head': 'M-46-168C-22-170-6-156-6-132C-6-108-18-92-46-92C-74-92-86-108-86-132C-86-156-70-170-46-168Z',
  'cow-muzzle': 'M-82-112C-82-128-66-132-46-132C-26-132-10-128-10-112C-10-96-26-88-46-88C-66-88-82-96-82-112Z',
  'duck-body': 'M-26-34C-14-40 14-38 24-34C32-34 40-40 46-46C48-26 40-4 14-3C-12-2-32-8-32-22C-32-28-30-32-26-34Z',
  'duck-head': 'M-20-78C-4-78 4-66 2-54C0-46-2-40 0-30H-30C-28-40-40-46-40-58C-40-70-32-78-20-78Z',
};
export const audienceDefs = clipDefs(OUTLINES);

const flip = (face, markup) => `<g transform="scale(${face} 1)" pointer-events="none">${markup}</g>`;

export const cowSvg = (kit, face) => {
  const { color, mix, art } = kit;
  const coat = { base: mix(color.sand.light, color.snow.base, 0.45), shade: mix(color.sand.base, color.stone.light, 0.35), light: '#fff' };
  const patch = mix(color.cocoa.base, color.sand.base, 0.28), pink = { base: mix(color.coral.light, color.snow.base, 0.4), shade: mix(color.coral.light, color.sand.shade, 0.35), light: mix(color.coral.light, color.snow.base, 0.7) };
  const legs = [-36, -8, 42, 66].map((x, i) => `<path d="M${x - 11}-36H${x + 11}L${x + 9}-8H${x - 9}Z" fill="${i % 2 ? coat.shade : coat.base}"/><path d="M${x - 10}-10H${x + 10}L${x + 11} 0H${x - 11}Z" fill="${color.ink.light}"/>`);
  const ear = (x, s) => `<g transform="translate(${x} -152) scale(${s} 1)"><path d="M0-6C14-20 34-20 42-8C34 6 14 10 0 6Z" fill="${patch}"/><path d="M8-3C18-12 28-12 34-7C28 1 16 4 8 3Z" fill="${pink.base}"/></g>`;
  const horn = (x, s) => `<path transform="translate(${x} -166) scale(${s} 1)" d="M-7 4C-8-10 2-22 14-24C10-14 10-4 8 4Z" fill="${color.sand.base}"/>`;
  return art.shadow(88, 12, 0) + flip(face, `
    <g class="tail"><path d="M82-92C104-88 98-58 102-38" stroke="${coat.shade}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M96-42C106-46 114-28 106-14C96-18 90-32 96-42Z" fill="${patch}"/></g>
    ${legs[1]}${legs[3]}
    <g class="body">${paper(OUTLINES, 'cow-body', coat, { dx: 10, dy: 10 })}
      ${clipped('cow-body', `<path d="M20-130C52-132 66-104 52-90C38-78 14-86 10-104C8-116 10-128 20-130ZM66-50C82-54 96-40 88-20C70-14 52-24 54-38C56-46 60-49 66-50ZM-20-44C-8-48 6-38 2-24C-6-14-28-18-30-30C-30-38-26-42-20-44Z" fill="${patch}"/>`)}</g>
    ${legs[0]}${legs[2]}
    <g class="head">
      ${ear(-84, -1)}${ear(-8, 1)}${horn(-68, -1)}${horn(-24, 1)}
      ${paper(OUTLINES, 'cow-head', coat, { dx: 8, dy: 7 })}
      ${clipped('cow-head', `<path d="M-30-172C-8-172 0-150-6-132C-20-130-34-138-36-152C-37-162-36-170-30-172Z" fill="${patch}"/>`)}
      <path d="M-58-170C-56-180-48-178-46-172C-42-180-34-176-36-168C-40-160-54-160-58-170Z" fill="${patch}"/>
      <g class="face"><g class="look">${art.eyes(-46, -140, 44, 7)}</g></g>
      <g class="jaw"><path d="M-66-94C-64-78-28-78-26-94Z" fill="${pink.shade}"/><path d="M-22-92C-8-90 0-96 8-106" stroke="${color.leaf.base}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      ${paper(OUTLINES, 'cow-muzzle', pink, { dx: 6, dy: 6 })}
      <ellipse cx="-60" cy="-114" rx="5" ry="6.5" fill="${pink.shade}"/><ellipse cx="-32" cy="-114" rx="5" ry="6.5" fill="${pink.shade}"/>
      <path d="M-58-100Q-46-94-34-100" stroke="${mix(color.coral.shade, color.cocoa.base, 0.5)}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="cap"></g>
    </g>`);
};

// Popcorn snow that has piled up on the cow. She does not mind.
export const cowCapSvg = ({ color, mix }, cream) => {
  const snow = mix(cream, color.grape.light, 0.35);
  const lobes = 'M-86-158A18 18 0 0 1-72-178A20 20 0 0 1-46-190A20 20 0 0 1-18-178A17 17 0 0 1-6-158C-26-166-66-166-86-158Z';
  return `<path d="${lobes}" fill="${mix(snow, color.grape.light, 0.4)}"/><path d="${lobes}" fill="${snow}" transform="translate(-2 -4)"/>`;
};

export const duckSvg = (kit, face, fringe) => {
  const { color, mix, art } = kit;
  const coat = { base: mix(color.snow.base, color.sand.light, 0.25), shade: mix(color.snow.shade, color.stone.light, 0.35), light: '#fff' };
  return art.shadow(40, 8, 0) + flip(face, `
    <path d="M-10-6H-4V2H-16C-16-2-13-4-10-4ZM10-6H16V2H4C4-2 7-4 10-4Z" fill="${color.tangerine.base}"/>
    ${paper(OUTLINES, 'duck-body', coat, { dx: 6, dy: 6 })}
    <path class="wing" d="M-6-28C6-34 24-30 34-32C30-16 16-10 4-12C-6-14-12-22-6-28Z" fill="${coat.shade}"/>
    <g class="head">
      ${paper(OUTLINES, 'duck-head', coat, { dx: 5, dy: 4 })}
      <path d="M-36-60C-48-62-58-58-60-52C-50-46-40-46-32-50Z" fill="${color.tangerine.base}"/><path d="M-60-52C-50-46-40-46-32-50L-34-53C-42-51-52-50-60-52Z" fill="${color.tangerine.shade}"/>
      <g class="look">${art.eyes(-19, -63, 16, 4.4)}</g>
      ${fringe ? `<path d="M-34-74C-38-86-26-94-14-88C-4-92 6-80 0-70C-4-74-8-76-12-74C-16-70-20-68-22-72C-26-68-30-70-34-74Z" fill="${color.sun.base}"/><path d="M-14-88C-4-92 6-80 0-70C-4-74-8-76-12-74C-8-80-10-86-14-88Z" fill="${color.sun.shade}"/>` : `<path d="M-20-77C-24-86-18-90-14-88C-14-86-12-84-10-87C-6-85-8-79-14-76Z" fill="${coat.base}"/>`}
    </g>`);
};

export const mouseSvg = kit => {
  const { color, art, mix } = kit;
  const fur = mix(color.stone.base, color.sand.base, 0.2), light = mix(fur, color.snow.base, 0.4);
  return `<g pointer-events="none"><circle cx="-17" cy="-20" r="13" fill="${fur}"/><circle cx="17" cy="-20" r="13" fill="${fur}"/><circle cx="-17" cy="-20" r="8" fill="${color.coral.light}"/><circle cx="17" cy="-20" r="8" fill="${color.coral.light}"/>
    <path d="M0-24C16-24 24-12 24 0C24 14 12 22 0 22C-12 22-24 14-24 0C-24-12-16-24 0-24Z" fill="${fur}"/><path d="M0 2C10 2 15 9 13 15C9 20-9 20-13 15C-15 9-10 2 0 2Z" fill="${light}"/>
    <g class="look">${art.eyes(0, -5, 20, 4.6)}</g><circle cy="5" r="4" fill="${color.coral.base}"/>
    <path d="M-9 20h7v7h-7zM3 20h7v7H3z" fill="${light}"/></g>`;
};
