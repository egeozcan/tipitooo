// The party guests: plain paper bodies, and the faces, hats and fins that lie on top of them.
import { EEL, OUTLINE, eelV } from './outlines.js';
import { cone, eyeMarkup } from './art-parts.js';

const PLAIN = '#FEF8EC';
const EDGE = '#E9CC98';
const CREASE = '#EAD9B8';

// A body is a list of layers { d, fill | stroke, width, dx, dy }, all clipped to its outline.
const paperBody = (outline, details = []) => [
  { d: outline, fill: EDGE },
  { d: outline, fill: PLAIN, dx: -6, dy: -8 },
  ...details,
];

const frillLines = [-64, -30, 6, 42, 78, 110].map(x => `M${x} ${-96 + Math.abs(x - 30) * 0.16}l-3 20M${x} ${96 - Math.abs(x - 30) * 0.16}l-3-20`).join('');
const grooves = [0, 1, 2].map(i => `M${84 + i * 10} ${104 + i * 17}Q${224 + i * 4} ${128 + i * 14} ${344 - i * 30} ${70 + i * 27}`).join('');

const BODY = {
  flop: paperBody(OUTLINE.flop, [
    { d: 'M-88-6C-40-22 20 14 70 0', stroke: CREASE, width: 6 },
    { d: frillLines, stroke: CREASE, width: 6 },
    { d: 'M-128-22L-168-44M-134 0H-172M-128 22L-168 44', stroke: CREASE, width: 6 },
    { d: 'M-70-52C-44-84 0-96 44-94C10-82-30-66-52-36C-62-24-82-34-70-52Z', fill: '#FFFFFF' },
  ]),
  star: paperBody(OUTLINE.star, [
    { d: 'M0-44h.1M40-14h.1M25 34h.1M-25 34h.1M-40-14h.1', stroke: CREASE, width: 9 },
  ]),
  eel: paperBody(OUTLINE.eel, [
    { d: `M${Array.from({ length: 30 }, (_, i) => EEL.from + 60 + i * 20).map(u => `${u} ${(eelV(u) - 22).toFixed(1)}`).join('L')}`, stroke: '#FFFFFF', width: 13 },
  ]),
  tiny: paperBody(OUTLINE.tiny, [
    { d: 'M-60 170C-10 96 60 84 130 92C230 104 320 84 372 14V200H-60Z', fill: '#F6E8CB' },
    { d: grooves, stroke: '#E3CFA6', width: 7 },
    { d: 'M-150-66C-90-116 0-128 84-128C20-112-60-92-104-48C-122-32-168-46-150-66Z', fill: '#FFFFFF' },
  ]),
};

// Draws a plain body; the context must be in the guest's own units.
export function paintBody(ctx, kind) {
  ctx.save();
  ctx.clip(new Path2D(OUTLINE[kind]));
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const l of BODY[kind]) {
    ctx.save();
    ctx.translate(l.dx || 0, l.dy || 0);
    const path = new Path2D(l.d);
    if (l.fill) {
      ctx.fillStyle = l.fill;
      ctx.fill(path);
    } else {
      ctx.strokeStyle = l.stroke;
      ctx.lineWidth = l.width;
      ctx.stroke(path);
    }
    ctx.restore();
  }
  ctx.restore();
}

const mouthLine = (cls, d, w = 7) => `<path class="${cls}" d="${d}" fill="none" stroke="#2B2350" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const blush = (x, y, rx, ry = rx * 0.7) => `<ellipse class="cheek" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#FF5F5D" opacity=".38"/>`;

// --- Flop: both eyes on one side, a mouth that can't stay straight ---
export const flopFace = () => `
  <g class="fin"><path d="M-14 6C-22-14-10-32 8-30C34-28 62-16 70 0C74 10 64 16 56 12C58 22 46 28 38 20C34 30 20 30 16 20C4 24-8 20-14 6Z" fill="${EDGE}"/>
    <path d="M-14 2C-20-16-8-30 8-28C32-26 58-14 66-2C68 6 60 10 52 6C54 16 42 20 34 14C30 22 18 22 14 14C2 18-8 14-14 2Z" fill="${PLAIN}"/>
    <path d="M8-8L30-4M6 2L22 6" stroke="${CREASE}" stroke-width="5" stroke-linecap="round"/></g>
  ${blush(74, 14, 17)}
  <g class="mound"><circle cx="90" cy="-40" r="32" fill="${EDGE}"/><circle cx="87" cy="-43" r="32" fill="${PLAIN}"/>
    <circle cx="137" cy="6" r="20" fill="${EDGE}"/><circle cx="135" cy="4" r="20" fill="${PLAIN}"/></g>
  ${eyeMarkup('big', 88, -42, 24)}${eyeMarkup('small', 136, 4, 14)}
  <g class="mouths">${mouthLine('smile', 'M96 44Q112 66 134 52Q142 47 146 38')}
    <path class="laugh" d="M92 40Q118 48 146 34Q150 66 124 70Q98 72 92 40Z" fill="#1B1538"/><path class="laugh" d="M106 62Q120 52 136 60Q126 70 116 70Q110 68 106 62Z" fill="#FF5F5D"/>
    ${mouthLine('bite', 'M96 52Q104 44 112 52T128 50T144 44')}</g>`;

export const flopHat = kit => cone(kit.color.coral, kit.color.sun.base, 78, 32);

// --- the five starfish ---
export const starFace = () => `
  ${blush(-24, 10, 9)}${blush(24, 10, 9)}
  ${eyeMarkup('left', -14, -6, 10.5)}${eyeMarkup('right', 14, -6, 10.5)}
  <g class="mouths">${mouthLine('smile', 'M-8 13Q0 21 8 13', 5)}
    <path class="laugh" d="M-10 11Q0 14 10 11Q10 26 0 26Q-10 26-10 11Z" fill="#1B1538"/>
    ${mouthLine('bite', 'M-8 16Q-4 12 0 16T8 16', 5)}</g>`;

export const starHat = (kit, i) => {
  const c = kit.color;
  const [main, dots] = [[c.coral, '#fff'], [c.lagoon, c.sun.base], [c.grape, c.sun.light], [c.leaf, '#fff'], [c.tangerine, c.sun.light]][i];
  return cone(main, dots, 42, 17);
};

// --- Shush: a very stern head on a very long noodle ---
export const eelFace = () => `
  <g class="puff-left">${blush(-34, 14, 17, 15)}</g><g class="puff-right">${blush(36, 14, 17, 15)}</g>
  <path d="M-34-44l-9-9M-22-49l-5-12M-9-50v-12M34-44l9-9M22-49l5-12M9-50v-12" transform="translate(0 6)" stroke="#2B2350" stroke-width="4.5" stroke-linecap="round" class="lashes"/>
  ${eyeMarkup('left', -21, -16, 15, { lid: 0.34 })}${eyeMarkup('right', 21, -16, 15, { lid: 0.34 })}
  <path class="brows" d="M-37-34L-9-24M37-34L9-24" stroke="#2B2350" stroke-width="6" stroke-linecap="round"/>
  <g class="mouths"><circle class="smile" cx="1" cy="20" r="8" fill="#1B1538"/>
    <g class="laugh"><circle cx="1" cy="22" r="15" fill="#F68CB8"/><circle cx="1" cy="22" r="10" fill="#1B1538"/></g>
    ${mouthLine('bite', 'M-12 21Q-6 15 1 21T14 21', 6)}</g>`;

export const eelHat = (kit, i) => cone(...[[kit.color.sun, kit.color.coral.base], [kit.color.berry, '#fff'], [kit.color.lagoon, kit.color.sun.light]][i], 52, 21);

// --- Tiny: a whale who hides behind his own fins ---
export const tinyFace = () => `
  ${blush(172, 34, 26)}${blush(322, 30, 20, 17)}
  ${eyeMarkup('left', 200, -18, 21)}${eyeMarkup('right', 290, -20, 21)}
  <g class="mouths">${mouthLine('smile', 'M196 48Q250 92 312 42', 9)}
    <path class="laugh" d="M196 46Q250 62 312 40Q304 104 250 102Q206 102 196 46Z" fill="#1B1538"/><path class="laugh" d="M220 86Q250 66 284 84Q268 102 248 102Q230 100 220 86Z" fill="#FF5F5D"/>
    ${mouthLine('bite', 'M204 62Q222 50 240 62T276 60T306 50', 9)}</g>`;

export const tinyFin = () => `
  <path d="M-8 60C-40 34-50-14-22-42C2-62 38-40 44-8C48 18 36 46 16 62C8 68-2 66-8 60Z" fill="#D9BD85"/>
  <path d="M-10 54C-40 30-50-14-24-40C-2-58 32-40 38-10C42 14 30 40 12 56C4 62-4 60-10 54Z" fill="${PLAIN}"/>
  <path d="M-20-22C-14-32-2-36 6-32M-8 34L-14-6M8 34L8-4" fill="none" stroke="${CREASE}" stroke-width="6" stroke-linecap="round"/>`;

export const tinyHat = kit => cone(kit.color.leaf, kit.color.sun.base, 66, 26);

// He lifts one fin to check whether he is still invisible: a whole bare cheek.
export const tinyPeek = () => `
  <path d="M-82 8C-88-40-52-78-4-80C48-82 86-46 84 2C82 50 46 82-2 80C-48 78-78 52-82 8Z" fill="#2B2350" opacity=".18" transform="translate(6 9)"/>
  <path d="M-82 8C-88-40-52-78-4-80C48-82 86-46 84 2C82 50 46 82-2 80C-48 78-78 52-82 8Z" fill="${EDGE}"/>
  <path d="M-84 4C-88-42-54-80-8-82C42-84 78-48 77-4C75 44 42 73-6 73C-50 72-80 48-84 4Z" fill="${PLAIN}"/>
  ${blush(-30, 34, 26, 18)}${eyeMarkup('peek', 14, -12, 24)}
  <path d="M-8 52Q16 64 40 46" fill="none" stroke="#2B2350" stroke-width="8" stroke-linecap="round"/>
  <g class="lifted" transform="translate(52 -78) rotate(42)">${tinyFin()}</g>`;

// Bits that still show, poking out of a slit in the paint. The slit is at 0,0 and they point up.
const slit = w => `<ellipse cx="0" cy="22" rx="${w}" ry="${w * 0.3}" fill="#2B2350" opacity=".42"/>`;
const FIN_TIP = 'M-26 24C-36 4-40-20-28-38C-20-50-8-46-6-34C-4-54 14-58 18-40C24-54 40-46 38-28C37-8 32 10 26 24Q0 34-26 24Z';
export const looseBit = () => `${slit(38)}
  <path d="${FIN_TIP}" fill="${EDGE}"/><path d="M-26 22C-36 2-41-20-30-38C-22-49-10-45-9-32C-7-53 9-56 13-38C19-51 34-44 32-27C30-8 26 8 20 24Q-4 30-26 22Z" fill="${PLAIN}"/>
  <path d="M-14-22L-10 4M6-28L6 2M24-22L18 6" stroke="${CREASE}" stroke-width="5" stroke-linecap="round"/>`;
export const starArm = () => `${slit(34)}
  <path d="M-25 23L-11-38Q0-62 12-38L27 23Q0 34-25 23Z" fill="${EDGE}"/><path d="M-25 22L-13-39Q-3-59 7-39L18 25Q-6 31-25 22Z" fill="${PLAIN}"/>
  <circle cx="-3" cy="-30" r="5" fill="${CREASE}"/><circle cx="-6" cy="-8" r="5" fill="${CREASE}"/>`;
