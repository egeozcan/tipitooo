// Olga's six friends. Everyone stands on 0,0 and looks left, at her. Classes the cast moves:
//   .figure  all of the friend except the shadow       .slot   where its own thing belongs
//   .eyes / .joy   open eyes / happy eyes              .shut / .open   the two mouths
import { art, circle, color, crescent, cut, line, mix } from './paper.js';

const LOOK = { look: [-0.7, -0.2] };

const face = (x, y, gap, r, extra = {}) => `
  <g class="eyes">${art.eyes(x, y, gap, r, { ...LOOK, ...extra })}</g>
  <g class="joy" display="none">${art.eyes(x, y, gap, r, { happy: true })}</g>`;

const mouth = (x, y, w) => `
  <g class="shut">${art.smile(x, y, w)}</g>
  <g class="open" display="none">${art.smile(x, y - w * 0.12, w * 0.9, { open: true })}</g>`;

const puppy = () => {
  const { base, shade, light } = color.sand;
  const patch = color.cocoa.light;
  return `
  <path d="M44-30C78-30 92-52 84-74C76-80 70-72 70-64C68-50 58-46 40-48Z" fill="${patch}" class="tail"/>
  ${cut('puppy-body', 'M-46-20C-52-74-30-104 0-104C30-104 52-74 46-20Q46 0 30 0H-30Q-46 0-46-20Z', base, `
    <path d="M14-110C40-60 30-20 6 10H60V-110Z" fill="${shade}"/><ellipse cx="-4" cy="-34" rx="26" ry="36" fill="${light}"/>`)}
  <ellipse cx="-34" cy="-9" rx="27" ry="13" fill="${light}"/><ellipse cx="34" cy="-9" rx="27" ry="13" fill="${base}"/>
  <g class="head">
    ${cut('puppy-head', 'M-74-138C-74-176-44-198 0-198C44-198 74-176 74-138C74-104 44-88 0-88C-44-88-74-104-74-138Z', base, `
      <path d="M80-150C76-110 30-88-50-92L-20-70H90Z" fill="${shade}"/>
      <path d="M-70-150C-66-178-40-192-8-194C-40-182-56-166-60-140Z" fill="${light}"/>
      <ellipse cx="38" cy="-146" rx="29" ry="33" fill="${patch}" transform="rotate(18 38 -146)"/>`)}
    <path class="ear-l" d="M-52-184C-86-196-104-160-98-118C-96-100-78-98-70-116C-62-138-60-160-40-178Z" fill="${shade}"/>
    <path class="ear-r" d="M52-184C86-196 104-160 98-118C96-100 78-98 70-116C62-138 60-160 40-178Z" fill="${color.cocoa.base}"/>
    <ellipse cx="-4" cy="-116" rx="34" ry="24" fill="${light}"/>
    ${face(-4, -146, 66, 11)}
    <path d="M-19-134Q-4-142 11-134Q10-120-4-118Q-18-120-19-134Z" fill="${color.ink.base}"/>
    ${mouth(-4, -112, 24)}
    <path d="M4-104q16 0 15 10q-2 13-13 11q-8-3-8-20z" fill="${color.berry.light}"/>
  </g>
  <g class="slot"></g>
  <g class="paws">
    <path d="M-46-70C-66-58-58-22-36-18C-22-16-14-26-20-38" fill="none" stroke="${shade}" stroke-width="24" stroke-linecap="round"/>
    <path d="M46-70C66-58 56-22 32-18C18-16 8-26 12-38" fill="none" stroke="${shade}" stroke-width="24" stroke-linecap="round"/>
    ${[-24, 14].map(x => `<ellipse cx="${x}" cy="-34" rx="17" ry="15" fill="${light}"/><ellipse cx="${x}" cy="-37" rx="8" ry="6" fill="${color.berry.light}"/>`).join('')}
  </g>`;
};

const rooster = () => `
  <g class="tail">
    <path d="M30-60C60-150 128-160 132-112C130-84 80-60 40-34Z" fill="${color.leaf.base}"/>
    <path d="M30-60C84-130 140-112 134-72C124-46 80-40 40-26Z" fill="${color.lagoon.base}"/>
    <path d="M30-50C84-84 126-58 114-26C98-6 66-14 36-14Z" fill="${color.leaf.shade}"/></g>
  ${line('M-20-20V-4M22-20V-4', color.sun.shade, 10)}${line('M-36-3H-8M8-3H36', color.sun.shade, 9)}
  ${cut('rooster-body', 'M-58-74C-66-116-52-172-10-176C28-178 38-148 42-122C68-108 76-84 68-54C58-24 28-14 0-14C-34-14-52-36-58-74Z', color.tangerine.base, `
    <path d="M44-130C76-90 56-24-30-22L-10 0H90V-130Z" fill="${color.tangerine.shade}"/>
    <path d="M-52-120C-48-160-30-172-8-172C-30-150-38-120-44-80Z" fill="${color.tangerine.light}"/>`)}
  <path d="M-46-112C-52-92-34-86-32-102C-30-84-12-90-18-110Z" fill="${color.coral.base}"/>
  <path class="shut" d="M-38-136L-82-122Q-60-104-34-110Z" fill="${color.sun.base}"/>
  <g class="open" display="none"><path d="M-38-138L-86-142Q-68-120-36-122Z" fill="${color.sun.base}"/><path d="M-36-124L-74-100Q-48-94-34-108Z" fill="${color.sun.shade}"/></g>
  ${art.cheeks(-2, -114, 0, 10)}
  <g class="eyes">${art.eyes(-18, -142, 34, 10, { ...LOOK, lid: 0.45 })}</g>
  <g class="joy" display="none">${art.eyes(-18, -142, 36, 12, LOOK)}</g>
  <g class="cap">
    ${cut('rooster-cap', 'M-52-158C-42-196 0-208 30-186C56-168 74-148 78-120C66-130 50-138 34-140C10-160-20-164-52-158Z', color.grape.light, `
      <path d="M-30-210L-14-150H8L-4-210ZM22-210L30-130H52L50-210ZM62-190L62-110H86V-190Z" fill="${color.grape.base}"/>`)}
    <path d="M-54-160C-20-172 14-164 36-140" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>
    <circle cx="78" cy="-114" r="13" fill="#fff"/></g>
  <path d="M-36-158C-62-160-66-186-48-186C-50-204-24-206-24-190C-14-202 2-190-8-172Q-20-160-36-158Z" fill="${color.coral.base}"/>
  <path d="M-36-158C-50-159-58-166-59-174C-44-166-24-166-9-178Q-10-168-20-162Q-28-158-36-158Z" fill="${color.coral.shade}"/>
  <g class="slot"></g>
  <path class="wing" d="M34-92C6-104-34-58-72-36C-84-26-74-14-60-18C-54-8-40-10-34-18C-22-10-8-18-4-26C26-32 50-60 34-92Z" fill="${color.tangerine.shade}"/>
  <path d="M20-84C4-84-20-58-44-42C-20-46 8-56 20-84Z" fill="${color.tangerine.base}" opacity=".7"/>`;

const pig = () => {
  const skin = { base: color.coral.light, shade: mix(color.coral.light, color.coral.base, 0.55), light: mix(color.coral.light, '#FFFFFF', 0.4) };
  return `
  <path d="M-34-20H-10V-4Q-10 0-16 0H-34Q-40 0-38-8ZM10-20H34L38-8Q40 0 34 0H16Q10 0 10-4Z" fill="${color.coral.shade}"/>
  <path class="tail" d="M66-54c18-2 20-20 8-20c-10 2-4 16 10 10" fill="none" stroke="${skin.shade}" stroke-width="8" stroke-linecap="round"/>
  ${cut('pig-body', 'M0-196C42-196 62-168 64-136C66-116 78-92 78-60C78-26 48-10 0-10C-48-10-78-26-78-60C-78-92-66-116-64-136C-62-168-42-196 0-196Z', skin.base, `
    <path d="M50-200C70-120 50-30-60-20V10H100V-200Z" fill="${skin.shade}"/>
    <path d="M-60-130C-60-166-40-186-8-192C-34-172-46-140-50-100C-60-80-70-60-72-40L-90-60Z" fill="${skin.light}"/>
    <ellipse cx="-4" cy="-44" rx="40" ry="30" fill="${skin.light}" opacity=".7"/>`)}
  <path class="ear-l" d="M-56-164C-76-184-72-210-58-214C-42-212-26-200-20-188Z" fill="${skin.shade}"/>
  <path class="ear-r" d="M56-164C76-184 72-210 58-214C42-212 26-200 20-188Z" fill="${skin.shade}"/>
  ${face(-4, -152, 72, 10)}${art.cheeks(-4, -124, 104, 12)}
  <ellipse cx="-6" cy="-126" rx="32" ry="24" fill="${color.coral.base}"/><ellipse cx="-10" cy="-131" rx="24" ry="15" fill="${mix(color.coral.base, color.coral.light, 0.6)}"/>
  <ellipse cx="-17" cy="-126" rx="6" ry="9" fill="${color.coral.shade}"/><ellipse cx="5" cy="-126" rx="6" ry="9" fill="${color.coral.shade}"/>
  ${mouth(-4, -96, 28)}
  <g class="slot"></g>
  ${line('M-62-88Q-88-72-92-46', skin.shade, 24)}<circle cx="-92" cy="-46" r="15" fill="${skin.base}"/>
  ${line('M62-92Q92-88 88-62', skin.shade, 24)}
  <g class="cup"><path d="M60-94H122Q122-48 94-44H88Q60-48 60-94Z" fill="#fff"/><path d="M100-94H122Q122-48 94-44Q106-62 100-94Z" fill="${color.snow.shade}"/>
    <path d="M61-80H121L118-68H64Z" fill="${color.ocean.base}"/><ellipse cx="91" cy="-94" rx="31" ry="8" fill="${color.stone.light}"/>
    ${line('M62-82Q42-82 46-66Q50-56 68-58', '#fff', 8)}</g>
  <circle cx="84" cy="-52" r="14" fill="${skin.base}"/>`;
};

const wheel = (x, y, r) => `
  <g class="wheel" transform="translate(${x} ${y})"><circle r="${r}" fill="${color.ink.light}"/><circle r="${r * 0.66}" fill="${color.stone.light}"/>
  <g class="spokes">${line(`M0${-r * 0.6}V${r * 0.6}M${-r * 0.6} 0H${r * 0.6}`, color.stone.base, 4)}</g><circle r="${r * 0.2}" fill="${color.coral.base}"/></g>`;

const duck = () => `
  ${wheel(60, -21, 21)}
  ${line('M-50-92L-62-30M-56-60L20-40L60-22', color.coral.base, 12)}
  ${line('M-54-58L20-37', color.coral.light, 4)}
  ${wheel(-62, -30, 30)}
  <path d="M0-56H52Q58-44 46-42H8Q-4-44 0-56Z" fill="${color.ink.light}"/>
  <path class="tail" d="M58-94L98-116Q100-84 66-66Z" fill="${color.snow.shade}"/>
  ${cut('duck-body', 'M-24-92C-26-120 0-122 10-120C40-116 76-112 76-84C74-58 48-50 24-50C-6-50-24-66-24-92Z', '#fff', `
    <path d="M80-100C70-70 30-58-20-66L0-30H90Z" fill="${color.snow.shade}"/>`)}
  <g class="head"><g transform="translate(14 -4)">
    <path d="M-26-150C-28-178-8-192 14-192C40-192 54-172 52-148C50-126 34-108 12-108C-10-108-24-126-26-150Z" fill="#fff"/>
    <path d="M52-148C50-126 34-108 12-108C2-108-6-111-12-117C18-114 38-132 42-160L50-166C52-160 52-154 52-148Z" fill="${color.snow.shade}"/>
    <g class="shut"><path d="M-20-146C-40-152-60-142-72-130C-78-120-58-116-46-119C-34-116-22-120-16-128Z" fill="${color.sun.base}"/><path d="M-72-130C-54-127-36-126-17-132L-16-128C-22-120-34-116-46-119C-58-116-78-120-72-130Z" fill="${color.sun.shade}"/></g>
    <g class="open" display="none"><path d="M-20-149C-40-160-60-156-74-148C-58-138-36-134-17-138Z" fill="${color.sun.base}"/><path d="M-19-137C-36-132-54-122-62-112C-46-104-24-108-15-124Z" fill="${color.sun.shade}"/></g>
    ${face(8, -155, 32, 9)}${art.cheeks(20, -133, 0, 10)}
    <g class="helmet">${cut('duck-helmet', 'M-34-162C-34-196-10-212 16-212C44-212 62-192 60-164Q12-176-34-162Z', color.leaf.base, `
      <path d="M-34-160C-30-190-12-206 6-210C-8-196-14-180-14-160Z" fill="${color.leaf.light}"/><path d="M40-214C52-190 50-170 44-150H80V-214Z" fill="${color.leaf.shade}"/>`)}
      ${line('M-34-162Q12-176 60-164', color.leaf.shade, 8)}${line('M44-160Q44-128 22-112', color.ink.light, 5)}</g>
  </g></g>
  <g class="legs">${line('M4-62Q-30-60-46-34', color.tangerine.base, 11)}<path d="M-62-32Q-46-46-32-30Q-46-22-62-32Z" fill="${color.tangerine.shade}"/></g>
  ${line('M-76-96Q-54-90-32-98', color.ink.base, 12)}
  <path class="wing" d="M48-104C24-114-10-112-38-104C-50-100-46-88-34-88C-12-78 30-70 48-104Z" fill="${color.snow.shade}"/>
  <g class="slot"></g>`;

const cow = () => {
  const { base: patch, shade: dark } = color.cocoa;
  const muzzle = mix(color.berry.light, '#FFFFFF', 0.45);
  return `
  <g fill="${color.snow.shade}"><path d="M-84-40H-50V0H-80Q-86 0-84-10ZM50-40H84V-10Q86 0 80 0H50Z"/></g>
  <path d="M-42-40H-12V0H-42ZM14-40H44V0H14Z" fill="#fff"/><path d="M-85-14H-50V0H-80Q-86 0-85-14ZM-42-14H-12V0H-42ZM14-14H44V0H14ZM50-14H85Q86 0 80 0H50Z" fill="${dark}"/>
  <path class="tail" d="M96-96Q122-80 112-40" fill="none" stroke="${color.snow.shade}" stroke-width="9" stroke-linecap="round"/><path d="M102-46Q112-54 122-44Q124-20 110-16Q98-26 102-46Z" fill="${patch}"/>
  ${cut('cow-body', 'M-100-84C-104-128-66-150 0-150C66-150 104-128 100-84C98-40 70-24 0-24C-70-24-98-40-100-84Z', '#fff', `
    <path d="M110-120C104-60 40-40-70-40L-40 0H120Z" fill="${color.snow.shade}"/>
    <path d="M-110-130C-60-140-50-100-70-80C-80-68-94-70-110-66Z" fill="${patch}"/><path d="M46-160C30-120 60-96 84-104C104-110 110-130 110-160Z" fill="${patch}"/><path d="M30-20C30-46 62-54 76-34L70 0H40Z" fill="${patch}"/>`)}
  <g class="head">
    <path d="M-62-196C-96-206-104-184-96-174C-86-164-70-168-58-178ZM42-196C76-206 84-184 76-174C66-164 50-168 38-178Z" fill="${color.snow.shade}"/>
    <path d="M-50-206C-60-226-46-236-40-232C-42-222-38-212-28-206ZM30-206C40-226 26-236 20-232C22-222 18-212 8-206Z" fill="${color.sand.base}"/>
    ${cut('cow-head', 'M-64-178C-64-204-40-214-10-214C20-214 44-204 44-178C44-156 48-140 44-124C40-104 16-96-10-96C-36-96-60-104-64-124C-68-140-64-156-64-178Z', '#fff', `
      <path d="M-70-220H-34C-22-196-30-168-42-160C-56-154-70-158-80-160Z" fill="${patch}"/><path d="M50-190C52-140 30-104-40-100L0-80H60Z" fill="${color.snow.shade}"/>`)}
    ${face(-10, -168, 62, 11)}
    <g class="jaw"><ellipse cx="-10" cy="-126" rx="54" ry="32" fill="${mix(muzzle, color.berry.light, 0.5)}"/><ellipse cx="-13" cy="-130" rx="48" ry="26" fill="${muzzle}"/>
      <ellipse cx="-32" cy="-136" rx="7" ry="5" fill="${color.berry.base}" opacity=".6"/><ellipse cx="10" cy="-136" rx="7" ry="5" fill="${color.berry.base}" opacity=".6"/>
      ${mouth(-11, -121, 34)}</g>
  </g>
  <path d="M-66-104Q-10-68 46-104L48-90Q-10-52-68-90Z" fill="${color.coral.base}"/><path d="M-10-77Q22-80 46-104L48-90Q24-66-10-64Z" fill="${color.coral.shade}"/>
  <circle cx="-10" cy="-66" r="7" fill="none" stroke="${color.sun.shade}" stroke-width="5"/>
  <g class="slot"></g>`;
};

const chick = () => `
  ${line('M-14-12V-3M14-12V-3', color.tangerine.base, 7)}${line('M-24-3H-6M6-3H24', color.tangerine.base, 7)}
  <path class="tuft" d="M-6-92C-24-104-22-118-14-118C-6-114-2-106 0-98C-2-116 6-126 12-122C14-114 10-104 6-96C14-108 26-108 26-102C22-94 14-90 8-88Z" fill="${color.sun.shade}"/>
  <g transform="translate(0 -52)">${cut('chick', circle(46), color.sun.base, `<circle cx="-10" cy="-12" r="34" fill="${color.sun.light}" opacity=".7"/>${crescent(46, color.sun.shade)}`)}</g>
  <path class="wing-l" d="M-40-58C-62-56-68-40-60-32C-48-30-38-38-34-46Z" fill="${color.sun.shade}"/><path class="wing-r" d="M40-58C62-56 68-40 60-32C48-30 38-38 34-46Z" fill="${color.sun.shade}"/>
  ${face(-4, -66, 40, 8)}${art.cheeks(-4, -54, 56, 8)}
  <path class="shut" d="M-14-58Q-4-66 6-58Q0-46-4-46Q-10-46-14-58Z" fill="${color.tangerine.base}"/>
  <g class="open" display="none"><path d="M-16-60Q-4-72 8-60Q-4-54-16-60Z" fill="${color.tangerine.base}"/><path d="M-12-56Q-4-52 4-56Q0-42-4-42Q-8-42-12-56Z" fill="${color.tangerine.shade}"/></g>
  <path d="M-40-36Q0-16 40-36L41-28Q0-6-41-28Z" fill="${color.berry.base}"/>
  <g class="slot"></g>`;

// slot: where its thing goes, with its size · hat: where a thing that isn't its own is tried on
// bubble: size of the picture · step: how it walks · head: where a cap lands
export const FRIENDS = {
  puppy: { art: puppy, height: 200, width: 96, slot: [-6, -62, 0.56], hat: [0, -206, 0.7], voice: 'puppy' },
  rooster: { art: rooster, height: 200, width: 90, slot: [-72, -62, 0.6], hat: [-10, -210, 0.7], voice: 'rooster' },
  pig: { art: pig, height: 210, width: 96, slot: [-84, -88, 0.58], hat: [0, -220, 0.7], voice: 'pig' },
  duck: { art: duck, height: 210, width: 100, slot: [-58, -122, 0.44], hat: [14, -222, 0.7], voice: 'duck' },
  cow: { art: cow, height: 230, width: 112, slot: [-10, -40, 0.5], hat: [-10, -236, 0.75], voice: 'cow' },
  chick: { art: chick, height: 122, width: 60, slot: [0, -13, 0.68], hat: [0, -104, 0.75], voice: 'chick' },
};

// The farmer never speaks and can't see much: the straw hat sits right down on the nose.
// Arms are drawn by poseFarmer from the hands' places. Everything above the legs is .top, so it can sit down.
const SKIN = () => ({ base: mix(color.cocoa.light, color.sand.base, 0.5), shade: mix(color.cocoa.light, color.sand.shade, 0.25) });

export const farmer = () => {
  const skin = SKIN();
  return `
  <g class="stand"><path d="M-44-96H44L40-26H8L0-70L-8-26H-40Z" fill="${color.ocean.shade}"/>
    <path d="M-44-96H20L-6-60L-10-26H-40Z" fill="${color.ocean.base}"/>
    ${[-1, 1].map(side => boot(side * 25, side)).join('')}</g>
  <g class="sit" display="none"><path d="M-46-52C-60-20-70-14-84-12V-38L-40-64ZM46-52C60-20 70-14 84-12V-38L40-64Z" fill="${color.ocean.shade}"/>
    <path d="M-48-58H48V-6Q0 4-48-6Z" fill="${color.ocean.shade}"/>
    ${[-1, 1].map(side => `<g transform="translate(${side * 78} -24)"><circle r="24" fill="${color.coral.base}"/><circle r="15" fill="${color.coral.shade}"/></g>`).join('')}</g>
  <g class="top">
    <g class="arm-r">${line('M0 0', color.sun.shade, 24)}</g>
    ${cut('farmer-body', 'M-46-84C-50-126-34-148 0-148C34-148 50-126 46-84Z', color.sun.base, `<path d="M14-150C34-120 30-100 24-80H60V-150Z" fill="${color.sun.shade}"/>`)}
    ${cut('farmer-bib', 'M-30-128H30V-104L47-94V-62H-47V-94L-30-104Z', color.ocean.base, `<path d="M14-130V-60H60V-130Z" fill="${color.ocean.shade}"/>`)}
    ${line('M-28-126L-32-144M28-126L32-144', color.ocean.shade, 10)}<circle cx="-27" cy="-124" r="6" fill="${color.sun.light}"/><circle cx="27" cy="-124" r="6" fill="${color.sun.light}"/>
    <path d="M-15-112H15V-94Q15-88 9-88H-9Q-15-88-15-94Z" fill="${color.ocean.light}" opacity=".6"/>
    <g class="arm-l">${line('M0 0', color.sun.base, 24)}</g>
    <g class="head">
      ${cut('farmer-head', 'M-42-180C-42-212 42-212 42-180C44-146 26-130 0-130C-26-130-44-146-42-180Z', skin.base, `<path d="M20-200C36-170 20-138-30-134V-120H50V-200Z" fill="${skin.shade}"/>`)}
      <path d="M-44-184Q-58-160-46-146Q-34-158-36-182ZM44-184Q58-160 46-146Q34-158 36-182Z" fill="${color.tangerine.shade}"/>
      ${art.cheeks(-5, -154, 60, 9)}
      <g class="shut">${art.smile(-5, -147, 24)}</g><g class="sad" display="none">${art.smile(-5, -138, 20, { sad: true })}</g><g class="open" display="none">${art.smile(-5, -150, 24, { open: true })}</g>
      <g class="hat"><path d="M-75-188C-60-206 60-206 75-188C60-170-60-170-75-188Z" fill="${color.sand.shade}"/>
        ${cut('farmer-hat', 'M-42-192C-44-226-30-240 0-240C30-240 44-226 42-192Q0-178-42-192Z', color.sand.base, `<path d="M10-244C28-220 26-200 20-180H60V-244Z" fill="${color.sand.shade}"/><path d="M-50-206Q0-190 50-206V-186Q0-172-50-190Z" fill="${color.coral.base}"/>`)}
        <path d="M-75-188C-58-178-20-174 0-174C20-174 58-178 75-188C66-168 30-162 0-162C-30-162-66-168-75-188Z" fill="${color.sand.base}"/></g>
      <ellipse cx="-6" cy="-163" rx="17" ry="14" fill="${mix(skin.base, color.coral.base, 0.45)}"/><ellipse cx="-11" cy="-168" rx="6" ry="4" fill="#fff" opacity=".5"/>
    </g>
    <circle class="hand-l" r="13" fill="${skin.base}"/><circle class="hand-r" r="13" fill="${skin.base}"/>
  </g>`;
};

const boot = (x, side) => `<path d="M${x - 14}-34H${x + 14}V-14Q${x + 16} 0 ${x + 6} 0H${x - 16}Q${x - 28}-2 ${x - 24}-12Q${x - 14}-16 ${x - 14}-22Z" fill="${side < 0 ? color.coral.base : color.coral.shade}"/>
  <path d="M${x - 17}-36H${x + 17}V-26H${x - 17}Z" fill="${color.coral.light}"/>`;

// l, r: where the hands are.
export function poseFarmer(find, l, r) {
  const arm = (side, [x, y]) => {
    const sx = side * 40, sy = -126;
    const bend = Math.max(0, 1 - Math.hypot(x - sx, y - sy) / 90) * 46;
    return `M${sx} ${sy}Q${(sx + x) / 2 + side * bend} ${(sy + y) / 2 + bend * 0.5} ${x} ${y}`;
  };
  find('.arm-l path').setAttribute('d', arm(-1, l));
  find('.arm-r path').setAttribute('d', arm(1, r));
  find('.hand-l').setAttribute('transform', `translate(${l[0]} ${l[1]})`);
  find('.hand-r').setAttribute('transform', `translate(${r[0]} ${r[1]})`);
}
