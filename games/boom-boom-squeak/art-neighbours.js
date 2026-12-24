import { arm, body, button, leg, lids, mouths } from './art-parts.js';
import { ball } from './art-hugo.js';

const slipper = (c, pom) => `
  <path d="M-11-9H11C13 0 22 4 32 8C42 12 41 26 30 26H-8C-15 26-14 4-11-9Z" fill="${c.shade}"/>
  <path d="M-11-9H9C11 0 20 4 29 8C37 12 35 20 28 20H-8C-13 18-13 2-11-9Z" fill="${c.base}"/>
  <circle cx="26" cy="6" r="9" fill="${pom}"/>`;

// --- Giraffe: a rollneck that has to go a very long way -------------------------------------

const patches = (list, fill) => list.map(([x, y, r, a]) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${r / 10})" d="M-8-6L2-10L10-3L7 8L-5 9L-11 2Z" fill="${fill}"/>`).join('');

export function giraffeHead(kit) {
  const { color } = kit;
  const c = color.sun, ink = color.ink.base;
  const ossicone = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-5 6L-4-22H5L6 6Z" fill="${c.shade}"/><circle cy="-26" r="10" fill="${color.cocoa.base}"/><circle cx="-2" cy="-28" r="7" fill="${color.cocoa.light}"/></g>`;
  const ear = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M8 8C-10 14-36 6-44-8C-28-20-4-16 10-4Z" fill="${c.shade}"/><path d="M2 3C-10 6-26 2-34-6C-22-12-6-10 4-4Z" fill="${color.berry.light}" opacity=".8"/></g>`;
  return `
    ${ear(-24, -322, -4)}
    ${ossicone(6, -346, -10)}${ossicone(32, -346, 12)}
    <path d="M-34-318C-34-344-10-356 20-352C44-349 56-336 66-318C84-314 98-300 96-282C94-262 72-256 46-260C20-262-2-268-14-278C-28-288-34-300-34-318Z" fill="${c.shade}"/>
    <path d="M-34-318C-34-344-10-356 20-352C44-349 54-337 62-320C78-316 90-306 88-292C84-276 64-272 42-274C18-276-2-280-14-286C-28-294-34-304-34-318Z" fill="${c.base}"/>
    <path d="M58-314C80-316 97-302 96-284C94-264 72-257 50-262C42-280 44-304 58-314Z" fill="${color.sand.light}"/>
    <ellipse cx="66" cy="-298" rx="4" ry="5.5" fill="${color.cocoa.light}"/><ellipse cx="86" cy="-296" rx="3.6" ry="5" fill="${color.cocoa.light}"/>
    ${patches([[-14, -334, 9, 10], [-24, -308, 8, 60]], color.cocoa.light)}
    ${lids(26, -318, 40, 9.5, ink)}
    <ellipse cx="6" cy="-300" rx="11" ry="7" fill="${color.coral.base}" opacity=".4"/>
    <g transform="translate(72 -278)">${mouths(0, 0, 0.8, { ink, inside: color.coral.base })}</g>
    <g class="cap"><g transform="translate(-34 -330) rotate(-14)">
      <path d="M-15-2C-12-26 10-28 15-6L30 0C44 20 38 44 28 60L18 58C18 36 10 18-2 10Z" transform="scale(-1 1)" fill="${color.berry.shade}"/>
      <path d="M-15-2C-12-26 10-28 13-8L26 2C36 20 32 42 24 58L18 58C18 36 10 18-2 10Z" transform="scale(-1 1)" fill="${color.berry.base}"/>
      <path d="M-18-6Q0-16 19-4Q22 4 17 9Q0-3-15 6Q-22 2-18-6Z" fill="${color.lagoon.light}"/><circle cx="-23" cy="66" r="13" fill="${color.lagoon.base}"/><circle cx="-25" cy="64" r="10.5" fill="${color.lagoon.light}"/>
    </g></g>
    <g class="beard" display="none" fill="#fff"><circle cx="46" cy="-262" r="13"/><circle cx="66" cy="-256" r="15"/><circle cx="84" cy="-264" r="12"/></g>`;
}

function giraffe(kit) {
  const { color, mix } = kit;
  const c = color.lagoon, dark = color.ink.shade;
  const cuff = c.light;
  const limb = { len: 75, w: 32, fill: c.base, cuff, skin: color.sun.base, skinShade: color.sun.shade };
  const trousers = { len: 34, w: 32, fill: c.base, cuff, foot: slipper(color.berry, color.snow.base) };
  const rib = mix(c.base, c.shade, 0.5);
  return body(kit, {
    behind: arm('B', limb) + leg('B', trousers) + leg('F', trousers),
    torso: `
      <path d="M-32-190C-56-168-64-130-61-96C-58-58-36-42 2-42C40-42 62-60 62-98C62-136 52-170 30-190Z" fill="${c.base}"/>
      <g class="belly"><ellipse cx="14" cy="-100" rx="40" ry="42" fill="${c.base}"/>${button(24, -126, 8, color.sun)}${button(27, -98, 8, color.sun)}${button(25, -70, 8, color.sun)}</g>
      <path d="M30-190C52-170 62-136 62-98C62-60 40-42 2-42C-24-42-42-50-52-66C-10-52 34-58 44-98C50-130 44-166 30-190Z" fill="${dark}" opacity=".16"/>
      <path d="M-32-190C-56-168-64-130-61-96C-54-130-42-160-18-180Z" fill="#fff" opacity=".3"/>`,
    puff: ball(c.base, 95, color, dark, color.sun),
    front: arm('F', limb),
    neck: `<g class="neck"><path d="M-30-168C-24-210-24-250-22-290H24C24-250 26-210 30-168C16-156-16-156-30-168Z" fill="${c.base}"/>
      <path d="M6-290H24C24-250 26-210 30-168C24-162 14-159 4-159C12-200 10-250 6-290Z" fill="${dark}" opacity=".16"/>
      <path d="M-23-262H24M-24-236H25M-25-210H27M-27-186H29" stroke="${rib}" stroke-width="5" opacity=".7"/></g>`,
    head: `<path d="M-27-296Q0-284 29-296L31-272Q2-258-29-272Z" fill="${c.light}"/><path d="M8-289Q20-291 29-296L31-272Q20-266 8-265Z" fill="${c.base}" opacity=".6"/>${giraffeHead(kit)}`,
    foam: { w: 176, h: 82, back: { w: 150, h: 100, x: -6 } },
  });
}

// --- Crocodile: never without his teddy -----------------------------------------------------

function teddyHead({ color }) {
  const c = color.cocoa;
  const stitch = x => `<path d="M${x - 6}-5q6 5 12 0M${x - 3}-6v7M${x + 3}-6v7" stroke="${color.ink.base}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  return `<circle cx="-15" cy="-19" r="9" fill="${c.base}"/><circle cx="17" cy="-19" r="9" fill="${c.base}"/><circle cx="-15" cy="-19" r="4.5" fill="${color.berry.light}"/><circle cx="17" cy="-19" r="4.5" fill="${color.berry.light}"/>
    <ellipse cx="1" cy="-2" rx="24" ry="21" fill="${c.base}"/><path d="M-22-6C-20-20-6-24 6-22C-8-18-16-12-22-6Z" fill="${c.light}"/>
    <ellipse cx="4" cy="6" rx="12" ry="9" fill="${color.sand.base}"/><ellipse cx="5" cy="2" rx="4.5" ry="3.2" fill="${color.ink.base}"/><g class="stitches">${stitch(-9)}${stitch(14)}</g>`;
}

export const teddy = kit => {
  const c = kit.color.cocoa;
  return `<g class="teddy"><ellipse cx="-12" cy="34" rx="9" ry="8" fill="${c.shade}"/><ellipse cx="16" cy="34" rx="9" ry="8" fill="${c.shade}"/>
    <ellipse cx="2" cy="18" rx="18" ry="20" fill="${c.base}"/><ellipse cx="4" cy="20" rx="10" ry="12" fill="${c.light}"/>
    <path d="M-14 8q-12 4-12 14M18 8q12 2 14 11" stroke="${c.base}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <g transform="translate(0 -14)">${teddyHead(kit)}</g></g>`;
};

export function crocodileHead(kit) {
  const { color, mix } = kit;
  const c = color.leaf, ink = color.ink.base;
  const bump = (x, y) => `<path d="M${x - 9} ${y + 6}L${x - 2} ${y - 9}L${x + 8} ${y + 4}Z" fill="${c.shade}"/>`;
  return `
    ${bump(-46, -196)}${bump(-52, -174)}
    <path d="M-52-166C-58-198-38-220-8-222C14-223 26-214 34-202C62-200 96-198 118-190C136-183 136-160 118-155C84-146 40-142 8-142C-26-142-47-146-52-166Z" fill="${c.shade}"/>
    <path d="M-52-166C-58-198-38-220-8-222C14-223 26-214 34-202C62-200 96-198 116-190C130-184 130-172 116-168C80-160 36-156 2-157C-26-158-46-154-52-166Z" fill="${c.base}"/>
    <path d="M-44-178C-44-200-26-213-6-214C8-214 18-210 24-204C-2-206-26-200-44-178Z" fill="${c.light}" opacity=".85"/>
    <path d="M-10-150C30-148 84-150 124-164" stroke="${mix(c.shade, ink, 0.35)}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M84-156L91-140L100-159Z" fill="#fff"/>
    <ellipse cx="116" cy="-182" rx="5" ry="4" fill="${mix(c.shade, ink, 0.3)}"/><ellipse cx="102" cy="-188" rx="4" ry="3.2" fill="${mix(c.shade, ink, 0.3)}"/>
    <path d="M-26-212C-24-232 2-232 6-214ZM12-214C14-230 34-228 36-206Z" fill="${c.base}"/>
    ${lids(5, -208, 36, 9, ink)}
    <ellipse cx="-20" cy="-176" rx="12" ry="8" fill="${color.coral.base}" opacity=".45"/>
    <g transform="translate(60 -152)">${mouths(0, 0, 0.01, { ink, inside: color.coral.base })}</g>
    <g class="cap"><g transform="translate(-34 -214) rotate(-24)">
      <path d="M-20 4C-18-20 4-34 14-22C0-24-34-22-46 14L-58 12C-56-10-40-30-20 4Z" fill="${color.ocean.base}"/>
      <path d="M-22 6C-24-22 0-34 20-20L24 2Z" fill="${color.ocean.light}"/>
      <path d="M-27 4Q0-8 28-3Q32 5 26 10Q0 4-24 15Q-32 10-27 4Z" fill="${color.sun.light}"/><circle cx="-52" cy="20" r="12" fill="${color.sun.base}"/><circle cx="-54" cy="18" r="9.5" fill="${color.sun.light}"/>
    </g></g>
    <g class="beard" display="none" fill="#fff"><circle cx="-10" cy="-142" r="13"/><circle cx="12" cy="-136" r="16"/><circle cx="36" cy="-140" r="13"/></g>`;
}

function crocodile(kit) {
  const { color } = kit;
  const c = color.leaf, n = color.berry, dark = color.ink.shade;
  const cloth = n.light;
  const limb = { len: 75, w: 30, fill: cloth, cuff: n.base, skin: c.base, skinShade: c.shade };
  const foot = `<path d="M-10-16H12C13 2 22 6 32 10C40 14 38 26 28 26H-6C-14 26-12 0-10-16Z" fill="${c.shade}"/><path d="M-10-16H9C10 0 20 6 28 10C35 14 32 21 26 21H-6C-11 20-11 0-10-16Z" fill="${c.base}"/><path d="M12 26l4-8 5 8zM23 26l4-8 6 7z" fill="#fff"/>`;
  const bare = { len: 24, w: 24, fill: c.base, cuff: c.base, foot };
  return body(kit, {
    behind: `<path d="M-40-40C-70-30-96-38-112-62C-108-36-92-10-58-10C-40-10-24-20-18-34Z" fill="${c.shade}"/><path d="M-78-24l-10 12-6-20zM-58-16l-6 14-10-16z" fill="${c.base}"/>${arm('B', limb)}${leg('B', bare)}${leg('F', bare)}`,
    torso: `
      <path d="M-40-152C-62-132-72-96-76-40C-50-28 46-26 74-40C74-92 66-130 40-152Z" fill="${cloth}"/>
      <g class="belly"><ellipse cx="16" cy="-90" rx="46" ry="42" fill="${cloth}"/></g>
      <path d="M40-152C66-130 74-92 74-40C46-26-34-28-70-37C-6-40 44-48 52-86C56-112 50-134 40-152Z" fill="${dark}" opacity=".13"/>
      <path d="M-40-152C-62-132-72-96-76-40C-62-84-52-120-26-146Z" fill="#fff" opacity=".4"/>
      <path d="M-77-46Q-52-34 0-33T75-46L76-33Q50-20 0-20T-79-33Z" fill="${n.base}"/>
      <g fill="#fff" opacity=".75"><circle cx="-34" cy="-112" r="5"/><circle cx="-46" cy="-70" r="5"/><circle cx="-10" cy="-62" r="5"/><circle cx="-18" cy="-92" r="5"/><circle cx="54" cy="-66" r="5"/><circle cx="8" cy="-122" r="5"/></g>`,
    puff: ball(cloth, 95, color, dark, n),
    front: `<g class="pal" transform="translate(36 -68)">${teddy(kit)}</g>${arm('F', limb)}`,
    head: crocodileHead(kit),
    foam: { w: 184, h: 80, back: { w: 150, h: 96, x: -14 } },
  });
}

// --- Sheep: five curlers, set for the night -------------------------------------------------

export function sheepHead(kit) {
  const { color, mix, art } = kit;
  const wool = color.snow, face = mix(color.ink.light, color.stone.shade, 0.25), ink = color.ink.shade;
  const curler = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-19" y="-11" width="38" height="22" rx="10" fill="${color.berry.shade}"/><rect x="-19" y="-12" width="36" height="18" rx="9" fill="${color.berry.base}"/><path d="M-9-11V6M0-12V7M9-11V6" stroke="${color.berry.light}" stroke-width="4" stroke-linecap="round"/></g>`;
  return `
    <path d="M-40-150C-62-154-72-142-70-130C-56-122-40-126-32-138Z" fill="${mix(face, ink, 0.3)}"/>
    <path transform="translate(2 -160)" d="${art.leafy(58, 9)}" fill="${wool.shade}"/><path transform="translate(-1 -164)" d="${art.leafy(53, 9)}" fill="${wool.base}"/>
    <path d="M4-168C26-184 58-176 66-150C72-128 62-108 42-106C20-104 2-116-2-136C-4-150-2-162 4-168Z" fill="${mix(face, ink, 0.35)}"/>
    <path d="M4-168C26-184 56-176 62-152C64-134 54-118 38-116C18-114 2-122-2-138C-4-150-2-162 4-168Z" fill="${face}"/>
    <path d="M6-160C18-172 36-172 46-164C30-164 14-156 6-142Z" fill="#fff" opacity=".18"/>
    ${lids(30, -146, 30, 8, color.snow.shade)}
    <ellipse cx="10" cy="-130" rx="9" ry="6" fill="${color.coral.base}" opacity=".6"/><ellipse cx="52" cy="-130" rx="7" ry="6" fill="${color.coral.base}" opacity=".5"/>
    <path d="M28-131q5 5 10 0" stroke="${color.berry.light}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <g transform="translate(34 -120)">${mouths(0, 0, 0.62, { ink: color.snow.shade, inside: color.coral.base })}</g>
    <path d="M-2-172C-8-190 12-198 20-190C28-204 50-198 50-184C64-184 64-168 52-166C36-160 8-160-2-172Z" fill="#fff"/><path d="M4-168C20-160 40-160 56-166C50-158 14-156 4-168Z" fill="${wool.shade}"/>
    <g class="curlers">${curler(-42, -170, -62)}${curler(-22, -202, -28)}${curler(14, -212, 2)}${curler(46, -196, 34)}${curler(-46, -134, -86)}</g>
    <g class="beard" display="none" fill="#fff"><circle cx="24" cy="-104" r="11"/><circle cx="42" cy="-100" r="13"/><circle cx="58" cy="-108" r="10"/></g>`;
}

function sheep(kit) {
  const { color, mix, art } = kit;
  const wool = color.snow, n = color.grape, dark = color.ink.shade;
  const skin = mix(color.ink.light, color.stone.shade, 0.25);
  const limb = { len: 75, w: 34, fill: wool.base, cuff: n.light, skin, skinShade: mix(skin, dark, 0.3) };
  const socks = { len: 22, w: 24, fill: skin, cuff: color.sun.base, foot: slipper(color.sun, color.coral.base) };
  return body(kit, {
    behind: arm('B', limb) + leg('B', socks) + leg('F', socks),
    torso: `
      <path transform="translate(0 -88)" d="${art.leafy(74, 11)}" fill="${wool.shade}"/><path transform="translate(-4 -92)" d="${art.leafy(68, 11)}" fill="${wool.base}"/>
      <g class="belly">
        <path d="M-46-104C-58-78-66-54-74-34C-48-22 46-20 76-34C70-56 62-80 48-104C20-92-18-92-46-104Z" fill="${n.light}"/>
        <path d="M48-104C62-80 70-56 76-34C46-20-40-22-68-32C0-34 44-44 46-70C48-86 48-96 48-104Z" fill="${n.base}" opacity=".45"/>
        <g fill="${color.sun.light}">${[[-40, -66], [-14, -50], [8, -74], [32, -52], [-24, -86]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="${art.starPath(8)}"/>`).join('')}</g>
        <path d="M-76-38q8 14 18 4q8 14 20 5q9 13 20 4q9 13 20 3q9 13 20 2q9 12 20 0q9 11 18-3q9 8 18-8" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      </g>`,
    puff: `<g transform="translate(0 -92)"><path d="${art.leafy(98, 13)}" fill="${wool.shade}"/><path transform="translate(-4 -5)" d="${art.leafy(92, 13)}" fill="#fff"/></g>${ball(n.light, 80, color, dark, color.sun)}`,
    front: arm('F', limb),
    head: sheepHead(kit),
    foam: { w: 184, h: 84, back: { w: 150, h: 112, x: -4 } },
  });
}

// --- Penguin: a onesie with a flap, and a sock for a hat -------------------------------------

export function penguinHead(kit) {
  const { color, mix } = kit;
  const c = color.ink, ink = c.base;
  return `
    <path d="M-44-138C-48-172-24-190 4-190C34-190 54-170 52-138C50-114 30-102 4-102C-24-102-42-114-44-138Z" fill="${mix(c.light, ink, 0.45)}"/>
    <path d="M-44-138C-48-172-24-190 4-190C30-190 46-172 42-142C36-120 20-112 0-112C-24-112-42-118-44-138Z" fill="${c.light}"/>
    <path d="M4-154C2-176 26-178 30-162C36-178 55-170 51-142C48-118 32-108 14-110C-6-112-12-130 6-152Z" fill="#fff"/>
    <path d="M50-142C48-118 32-108 14-110C8-111 3-113 0-116C22-114 38-126 42-160C48-158 51-152 50-142Z" fill="${color.snow.shade}"/>
    ${lids(24, -150, 30, 7.5, ink)}
    <ellipse cx="6" cy="-128" rx="9" ry="6" fill="${color.coral.base}" opacity=".45"/>
    <path d="M20-132C32-141 58-139 73-127C62-118 40-115 23-119Z" fill="${color.tangerine.base}"/><path d="M22-122C40-120 58-122 73-127C62-116 40-111 25-115Z" fill="${color.tangerine.shade}"/>
    <g transform="translate(44 -118)">${mouths(0, 0, 0.01, { ink, inside: color.coral.base })}</g>
    <g class="cap"><g transform="translate(-4 -184) rotate(-8)">
      <path d="M-26 8C-30-20-30-48-16-66C-6-78 20-84 40-82C54-80 54-62 42-56C28-50 16-46 14-34C14-18 22-6 24 6Z" fill="${color.coral.shade}"/>
      <path d="M-26 8C-30-20-30-48-16-66C-6-78 20-84 38-82C46-80 46-66 38-62C22-58 8-52 6-34C6-18 14-6 16 8Z" fill="${color.coral.base}"/>
      <path d="M-29-24Q-8-16 7-24L6-38Q-10-32-30-40ZM-22-58Q-6-42 11-48L22-54Q4-62-12-70Z" fill="${color.sun.light}"/>
      <path d="M38-82C54-80 54-62 42-56C36-62 34-74 38-82Z" fill="${color.sun.light}"/>
      <path d="M-30 4Q-2-8 26 2L27 12Q0 4-29 15Z" fill="${color.sun.base}"/>
    </g></g>
    <g class="beard" display="none" fill="#fff"><circle cx="16" cy="-104" r="11"/><circle cx="34" cy="-100" r="13"/><circle cx="50" cy="-108" r="10"/></g>`;
}

function penguin(kit) {
  const { color } = kit;
  const c = color.lime, dark = color.ink.shade;
  const limb = { len: 66, w: 32, fill: c.base, cuff: c.light, skin: color.ink.light, skinShade: color.ink.base };
  const foot = `<path d="M-12-8H12C16 4 30 6 40 14C46 22 40 28 30 27H-8C-16 26-14 4-12-8Z" fill="${color.tangerine.shade}"/><path d="M-12-8H10C14 3 26 6 35 13C40 19 34 23 27 22H-8C-13 20-13 4-12-8Z" fill="${color.tangerine.base}"/>`;
  const legs = { len: 14, w: 34, fill: c.base, cuff: c.light, foot };
  return body(kit, {
    behind: arm('B', limb) + leg('B', legs) + leg('F', legs),
    torso: `
      <path d="M-30-136C-52-116-64-84-62-58C-60-32-34-20 2-20C40-20 62-34 62-62C62-90 50-118 30-136Z" fill="${c.base}"/>
      <g class="belly"><ellipse cx="14" cy="-70" rx="42" ry="40" fill="${c.base}"/><path d="M22-126C32-100 32-60 24-24" stroke="${c.shade}" stroke-width="4" fill="none"/>${button(28, -98, 6.5, color.coral)}${button(30, -74, 6.5, color.coral)}${button(28, -50, 6.5, color.coral)}</g>
      <path d="M30-136C50-118 62-90 62-62C62-34 40-20 2-20C-24-20-44-26-54-40C-10-26 34-32 44-66C48-92 42-116 30-136Z" fill="${dark}" opacity=".15"/>
      <path d="M-30-136C-52-116-64-84-62-58C-54-90-42-112-18-130Z" fill="#fff" opacity=".45"/>
      <path d="M-61-66C-50-72-34-72-24-68L-26-34C-36-28-46-30-54-38C-60-46-62-56-61-66Z" fill="${c.light}"/><path d="M-61-66C-50-72-34-72-24-68L-24-61C-36-66-50-65-61-60Z" fill="${c.shade}"/>${button(-53, -60, 5, color.coral)}${button(-31, -61, 5, color.coral)}`,
    puff: ball(c.base, 95, color, dark, color.coral),
    front: arm('F', limb),
    head: penguinHead(kit),
    foam: { w: 170, h: 78, back: { w: 138, h: 98, x: -4 } },
  });
}

// --- Mouse: very small. Remember that. ------------------------------------------------------

function mouseHead(kit) {
  const { color } = kit;
  const c = color.stone, ink = color.ink.base;
  const ear = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.base}"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="${r * 0.88}" fill="${c.light}"/><circle cx="${x + 1}" cy="${y + 1.5}" r="${r * 0.6}" fill="${color.berry.light}" opacity=".85"/>`;
  return `
    ${ear(16, -76, 14)}${ear(-17, -72, 17)}
    <path d="M-20-48C-22-64-8-72 6-70C20-68 26-58 38-50C42-46 40-40 34-38C22-34 4-32-6-34C-15-36-19-40-20-48Z" fill="${c.base}"/>
    <path d="M-20-48C-22-64-8-72 6-70C18-68 24-58 35-50C36-46 32-44 26-43C14-40 0-39-8-40C-15-41-19-43-20-48Z" fill="${c.light}"/>
    <circle cx="38" cy="-48" r="5" fill="${color.berry.base}"/>
    ${lids(11, -53, 17, 4.6, ink)}
    <ellipse cx="-3" cy="-46" rx="5.5" ry="3.8" fill="${color.coral.base}" opacity=".5"/>
    <g transform="translate(24 -41)">${mouths(0, 0, 0.34, { ink, inside: color.coral.base })}</g>
    <g class="beard" display="none" fill="#fff"><circle cx="8" cy="-34" r="6"/><circle cx="19" cy="-32" r="7"/><circle cx="29" cy="-36" r="6"/></g>`;
}

export function mouse(kit) {
  const { color } = kit;
  const c = color.stone, n = color.coral, dark = color.ink.shade;
  const limb = { len: 24, w: 13, fill: n.light, cuff: '#fff', skin: c.light, skinShade: c.base };
  const foot = `<path d="M-4-4H5C8 1 14 2 14 6Q14 9 9 9H-4Q-8 6-4-4Z" fill="${color.berry.light}"/>`;
  const legs = { len: 6, w: 10, fill: c.base, cuff: c.base, foot };
  return body(kit, {
    behind: `<path d="M-14-10C-40-4-44-22-58-16" stroke="${color.berry.light}" stroke-width="5" fill="none" stroke-linecap="round"/>${arm('B', limb)}${leg('B', legs)}${leg('F', legs)}`,
    torso: `
      <path d="M-12-42C-20-30-26-14-48-6C-52 2-40 3-30 2C-10 2 14 2 23 0C24-16 20-32 12-42Z" fill="${n.light}"/>
      <g class="belly"></g>
      <path d="M12-42C20-32 24-16 23 0C14 2-10 2-30 2C-10-2 10-6 13-20C14-30 14-36 12-42Z" fill="${dark}" opacity=".14"/>
      <path d="M-12-42C-20-30-26-14-48-6C-26-8-14-24-6-38Z" fill="#fff" opacity=".45"/>
      <circle cx="9" cy="-26" r="2.6" fill="${n.shade}"/><circle cx="10.5" cy="-16" r="2.6" fill="${n.shade}"/>`,
    puff: ball(n.light, 35, color, dark, n),
    front: arm('F', limb),
    head: mouseHead(kit),
    foam: { w: 70, h: 32, back: { w: 56, h: 40, x: -4 } },
  });
}

const draw = { giraffe, crocodile, sheep, penguin, mouse };
export const neighbour = (kit, kind) => draw[kind](kit);

const beside = (f, b, of, ob) => ({ rest: { F: f, B: b }, open: { F: of, B: ob } });

export const NEIGHBOURS = {
  giraffe: {
    kind: 'giraffe', height: 360, width: 120, foam: 176, mid: 170, headDrop: 0, headPivot: [0, -276], headUp: 0,
    armLen: 75, legLen: 34, hip: { F: [18, -60], B: [-18, -60] }, capPivot: [-34, -330], caps: 0.35, swing: 7,
    shoulder: beside([8, -148], [24, -152], [-42, -162], [42, -162]), neck: { base: -168, len: 122 },
  },
  crocodile: {
    kind: 'crocodile', height: 230, width: 145, foam: 184, mid: 115, neck: null, headDrop: 82, headPivot: [-10, -156], headUp: 40,
    armLen: 75, legLen: 24, hip: { F: [24, -50], B: [-22, -50] }, capPivot: [-34, -214], caps: 0.4, swing: 6,
    shoulder: beside([14, -124], [36, -128], [-50, -136], [48, -136]),
  },
  sheep: {
    kind: 'sheep', height: 215, width: 145, foam: 184, mid: 108, neck: null, headDrop: 112, headPivot: [0, -120], headUp: 62,
    armLen: 75, legLen: 22, hip: { F: [22, -48], B: [-20, -48] }, capPivot: null, caps: 0, swing: 0,
    shoulder: beside([10, -92], [34, -96], [-54, -104], [52, -104]),
  },
  penguin: {
    kind: 'penguin', height: 190, width: 120, foam: 170, mid: 95, neck: null, headDrop: 62, headPivot: [2, -112], headUp: 72,
    armLen: 66, legLen: 14, hip: { F: [22, -41], B: [-20, -41] }, capPivot: [-4, -184], caps: 0.3, swing: 5,
    shoulder: beside([10, -94], [30, -98], [-44, -110], [44, -110]),
  },
  mouse: {
    kind: 'mouse', height: 78, width: 45, foam: 70, mid: 38, neck: null, headDrop: 24, headPivot: [0, -38], headUp: 28,
    armLen: 24, legLen: 6, hip: { F: [8, -15], B: [-7, -15] }, capPivot: null, caps: 0, swing: 0,
    shoulder: beside([4, -30], [10, -31], [-12, -34], [12, -34]),
  },
};
