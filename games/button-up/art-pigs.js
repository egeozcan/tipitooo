// The three guinea pigs, their paws, and what pokes out of the coat.
import { art, color, paper, at, mirror, line, oval } from './art-base.js';

export const PIGS = {
  nutmeg: { w: 114, h: 84, y: -370, squeak: 1.4 },
  pickle: { w: 124, h: 84, y: -232, squeak: 1 },
  crumb: { w: 140, h: 92, y: -88, squeak: 0.7 },
};

export const fur = who => ({
  nutmeg: { base: '#EE9A50', shade: '#D1742F', light: '#FFC187', hair: '#B4571F', hairLight: '#DC7F3A' },
  pickle: { base: '#FBE7C2', shade: '#E8C68C', light: '#FFF6E2', hair: '#E3BC7D', hairLight: '#FFF1D2' },
  crumb: { base: '#8F5C3C', shade: '#6E422A', light: '#B98560', hair: '#5B3521', hairLight: '#7E4F33' },
}[who]);

const CREAM = '#FFF1DC';
const PINK = '#F58C8E';
const PINK_SHADE = '#DE6C74';

const potato = (w, h) =>
  `M${-w * 0.98} ${h * 0.24}C${-w * 1.05} ${-h * 0.5} ${-w * 0.68} ${-h} ${-w * 0.02} ${-h}C${w * 0.66} ${-h} ${w * 1.04} ${-h * 0.52} ${w} ${h * 0.2}` +
  `C${w * 0.98} ${h * 0.8} ${w * 0.62} ${h} ${w * 0.02} ${h}C${-w * 0.6} ${h} ${-w * 0.94} ${h * 0.82} ${-w * 0.98} ${h * 0.24}Z`;

// Two soft tufts on each cheek, so the outline says "fur".
const fluff = (w, h, f) => {
  const side = (s, fill) => `<path d="M${s * w * 0.8} ${-h * 0.1}C${s * w * 1.02} ${h * 0.02} ${s * w * 1.08} ${h * 0.12} ${s * w * 1.13} ${h * 0.26}C${s * w * 1.08} ${h * 0.3} ${s * w * 1.02} ${h * 0.3} ${s * w} ${h * 0.32}` +
    `C${s * w * 1.05} ${h * 0.4} ${s * w * 1.07} ${h * 0.5} ${s * w * 1.09} ${h * 0.64}C${s * w} ${h * 0.68} ${s * w * 0.85} ${h * 0.66} ${s * w * 0.7} ${h * 0.6}Z" fill="${fill}"/>`;
  return side(-1, f.base) + side(1, f.shade);
};

const EAR = 'M12-2C-4-28-46-34-66-12C-84 10-74 42-50 44C-24 46 8 28 12-2Z';
const ear = f => paper(EAR, f, { depth: 7 }) + `<path d="M-4 2C-16-14-40-18-54-4C-65 9-60 29-46 31C-28 33-8 20-4 2Z" fill="${PINK}" opacity=".85"/>`;

const blade = (x, y, tipX, tipY, half, fill) =>
  line(`M${x - half} ${y}Q${x - half * 0.6 + (tipX - x) * 0.4} ${(y + tipY) / 2} ${tipX} ${tipY}Q${x + half * 0.9 + (tipX - x) * 0.6} ${(y + tipY) / 2} ${x + half} ${y}Z`, fill, 5, `style="fill:${fill}"`);

const HAIR = {
  // A stiff paintbrush, straight up.
  nutmeg: (h, f) => at(0, -h + 16, blade(-22, 0, -48, -40, 12, f.hair) + blade(22, 0, 46, -42, 12, f.hair) + blade(-10, 2, -22, -64, 14, f.hair) +
    blade(12, 2, 26, -62, 14, f.hair) + blade(0, 4, 2, -74, 15, f.hairLight) + `<path d="M-36 0C-24 12 24 12 36 0C28-10-28-10-36 0Z" fill="${f.hair}"/>`),
  // One big swirl, like the top of an ice cream, on the left side of his head.
  pickle: (h, f) => at(-58, -h + 26, `<path d="M-46 12C-60-22-34-50 4-50C36-50 50-24 36-6C26 8 2 4 4-10C5-19 17-20 19-13C24-26 6-34-6-26C-20-16-14 6 8 16C-4 28-38 28-46 12Z" fill="${f.hair}"/>
    <path d="M-40 8C-50-20-28-43 4-43C26-43 38-30 36-18C28-32 4-42-12-31C-28-20-24 4-8 16C-20 20-36 18-40 8Z" fill="${f.hairLight}"/>`),
  // Parted in the middle into two wings.
  crumb: (h, f) => at(0, -h + 20, mirror(`<path d="M3-10C-10-26-50-32-86-14C-108-3-134-2-152-18C-158 10-134 34-100 28C-62 20-30 18 3 4Z" fill="${f.hair}"/>
    <path d="M-8-8C-26-20-54-22-82-6C-66-10-38-8-8-1Z" fill="${f.hairLight}"/>`)),
};

const COAT_OF = {
  nutmeg: (w, h) => `<path d="M-15 ${-h - 4}C-22 ${-h * 0.5}-34 ${-h * 0.2}-46 ${h * 0.5}H46C34 ${-h * 0.2} 22 ${-h * 0.5} 15 ${-h - 4}Z" fill="${CREAM}"/>
    <ellipse cx="0" cy="${h}" rx="72" ry="42" fill="${CREAM}"/>`,
  pickle: (w, h) => `<path d="M14 ${-h - 6}C22 ${-h * 0.5} 26 ${h * 0.1} 74 ${h * 0.16}C110 ${h * 0.2} 134 ${-h * 0.1} 130 ${-h}Z" fill="${color.stone.base}"/>
    <path d="M${-w - 6} ${h * 0.34}C${-w * 0.66} ${h * 0.3} ${-w * 0.5} ${h * 0.7} ${-w * 0.56} ${h + 6}H${-w}Z" fill="${color.stone.base}"/>
    <ellipse cx="6" cy="${h + 6}" rx="62" ry="36" fill="#fff"/>`,
  crumb: (w, h) => `<path d="M-20 ${-h - 4}C-26 ${-h * 0.3}-44 0-56 ${h * 0.6}H56C44 0 26 ${-h * 0.3} 20 ${-h - 4}Z" fill="${color.sand.light}"/>
    <ellipse cx="0" cy="${h + 2}" rx="92" ry="46" fill="${color.sand.light}"/>`,
};

const NOSE = 'M-14-9C-9-17 9-17 14-9C15-1 6 6 0 8C-6 6-15-1-14-9Z';
const pigNose = `<path d="${NOSE}" fill="${PINK_SHADE}"/><path d="M-9-10C-5-14 5-14 8-10C6-8-4-8-9-10Z" fill="#FFC2BE"/>`;
const TEETH = `<path d="M-9 0H-1V13Q-1 16-4 16H-6Q-9 16-9 13ZM1 0H9V13Q9 16 6 16H4Q1 16 1 13Z" fill="#fff"/>`;
const MUZZLE = 'M0-20C-16-34-54-30-58-2C-61 26-26 36 0 24C26 36 61 26 58-2C54-30 16-34 0-20Z';

const mouth = {
  shut: () => at(0, 17, TEETH) + line('M0 6V13M-20 14C-14 21-4 20 0 13C4 20 14 21 20 14', color.ink.base, 5),
  open: () => `<path d="M-24 11C-12 16 12 16 24 11C26 34 14 46 0 46C-14 46-26 34-24 11Z" fill="${color.ink.shade}"/>
    <path d="M-15 38C-8 30 8 30 15 38C10 44 5 46 0 46C-5 46-10 44-15 38Z" fill="${PINK_SHADE}"/>${at(0, 14, TEETH)}`,
  tiny: () => line('M0 6V13M-9 18Q0 12 9 18', color.ink.base, 5),
  oh: () => `<path d="M0 6V12" stroke="${color.ink.base}" stroke-width="5"/>${oval(0, 24, 11, 13, color.ink.shade)}${at(0, 12, TEETH, 'scale(.8)')}`,
};

const squeezedEyes = (gap, r) => at(0, 0, line(`M${-gap / 2 - r} ${-r * 0.8}L${-gap / 2 + r * 0.9} 0L${-gap / 2 - r} ${r * 0.8}M${gap / 2 + r} ${-r * 0.8}L${gap / 2 - r * 0.9} 0L${gap / 2 + r} ${r * 0.8}`, color.ink.base, 6));

const EYES = {
  open: g => art.eyes(0, 0, g, 14.5),
  up: g => art.eyes(0, 0, g, 15, { look: [-0.9, -1] }),
  down: g => art.eyes(0, 0, g, 14.5, { look: [0.2, 1], lid: 0.3 }),
  mmf: g => squeezedEyes(g, 13),
  giggle: g => art.eyes(0, 0, g, 15, { happy: true }),
  startled: g => art.eyes(0, 0, g, 21, { white: true }),
  whisper: g => art.eyes(0, 0, g, 14.5, { look: [1, 0.6], lid: 0.38 }),
  proud: g => art.eyes(0, 0, g, 14.5, { lid: 0.42 }),
};
const MOUTH_OF = { open: 'shut', up: 'shut', down: 'tiny', mmf: 'tiny', giggle: 'open', startled: 'oh', whisper: 'tiny', proud: 'shut' };

const faceY = h => h * 0.3;

// The moving part of a face; the game swaps it inside `.face`.
export function pigFace(who, mood) {
  const { w, h } = PIGS[who];
  const gap = who === 'crumb' ? 122 : 112;
  return at(0, -h * 0.13, (EYES[mood] || EYES.open)(gap)) +
    art.cheeks(0, faceY(h) - 4, w * 1.42, mood === 'mmf' ? 21 : 16) +
    at(0, faceY(h), mouth[MOUTH_OF[mood] || 'shut'](), who === 'nutmeg' ? 'translate(0 -1)' : '');
}

const lettuce = () => at(26, 0, `<path d="M-6 6C6-10 20-4 26-14C38-16 38-2 50 0C56 12 44 16 44 26C32 34 26 24 14 26C4 24-6 18-6 6Z" fill="${color.leaf.base}"/>
  <path d="M0 6C10-4 22 0 28-8C36-8 36 2 44 4C40 10 30 8 22 12C14 14 6 14 0 6Z" fill="${color.lime.light}"/>`);

export function pig(who, mood = 'open') {
  const { w, h } = PIGS[who];
  const f = fur(who);
  const earAt = `translate(${-w * 0.7} ${-h * 0.52})`;
  return `<g transform="${earAt} rotate(-8)">${ear(f)}</g><g transform="scale(-1 1) ${earAt} rotate(-8)">${ear(f)}</g>
    ${fluff(w, h, f)}
    ${paper(potato(w, h), f, { depth: 17, inside: COAT_OF[who](w, h) })}
    ${HAIR[who](h, f)}
    ${at(0, faceY(h) - 1, `<path d="${MUZZLE}" fill="${CREAM}"/>`)}
    <g class="face">${pigFace(who, mood)}</g>
    ${at(0, faceY(h), `<g class="nose">${pigNose}</g>${who === 'crumb' ? `<g class="lettuce">${at(0, 14, lettuce())}</g>` : ''}`)}`;
}

// Hay stuck on with a lick. It sticks out past both cheeks.
export function moustache() {
  const straw = (d, c, w = 8) => line(d, c, w);
  const { sun, sand } = color;
  return mirror(straw('M-2 0C-40-14-76-10-112-26', sun.shade) + straw('M-2 4C-44 2-78 4-118 0', sun.base, 9) +
    straw('M-2 7C-38 14-70 14-104 26', sun.shade) + straw('M-4 3C-40-4-70-4-98-12', sand.light, 6) + straw('M-6 7C-36 9-58 12-86 14', sand.base, 6)) +
    `<path d="M-13-6C-6-11 6-11 13-6C15 4 13 10 9 13C4 10-4 10-9 13C-13 10-15 4-13-6Z" fill="${sun.shade}"/><path d="M-8-4C-3-7 4-7 7-4C6 0-6 0-8-4Z" fill="${sun.light}"/>`;
}

// A front paw, reaching away from 0,0 along the arm (downwards).
export function paw(who) {
  const f = fur(who);
  return `<path d="M-17-6C-19 10-16 24 0 25C16 24 19 10 17-6Z" fill="${f.base}"/><path d="M4-6C10 8 8 20 0 25C16 24 19 10 17-6Z" fill="${f.shade}"/>
    <path d="M-15 11C-19 24-10 31-6 23C-7 34 7 34 6 23C10 31 19 24 15 11C8 6-8 6-15 11Z" fill="${PINK}"/>`;
}

export const pigFeet = who => {
  const spread = PIGS[who].w * 0.42;
  const foot = `<path d="M-30 6C-34-12-12-20 6-16C24-14 32-4 28 6C22 12-24 12-30 6Z" fill="${PINK_SHADE}"/><path d="M-26 1C-27-11-8-15 6-12C18-10 24-4 22 2C10 6-18 6-26 1Z" fill="${PINK}"/>` +
    line('M-12 8V2M2 8V2', PINK_SHADE, 4);
  return at(-spread, 0, foot) + at(spread, 0, foot, 'scale(-1 1)');
};

const whiskers = () => mirror(line('M-26 4L-58-4M-26 11L-60 13M-24 18L-54 30', '#fff', 4, 'opacity=".9"'));

// What wriggles out between two buttons, centred on its hole.
export const PEEPERS = {
  nose: who => `${whiskers()}<g>${paper('M0-26C-20-38-44-26-44 0C-44 26-20 32 0 28C20 32 44 26 44 0C44-26 20-38 0-26Z', { base: CREAM, shade: fur(who).light, light: '#fff' }, { depth: 8 })}
    <g class="nose" transform="translate(0 -4) scale(1.35)">${pigNose}</g>${at(0, 12, TEETH)}${line('M0 6V11', color.ink.base, 4)}</g>`,
  face: who => `<g transform="scale(.56)">${pig(who, 'giggle')}</g>`,
  // The arm ends round, inside the hole.
  paw: who => oval(0, 30, 26, 12, fur(who).base) + at(0, 24, `<g transform="rotate(180) scale(1.5 1.9)">${paw(who)}</g>`),
  bottom: who => {
    const f = fur(who);
    return mirror(at(-24, 42, `<path d="M-22-4C-26 12-14 24 0 24C14 24 20 12 16-4Z" fill="${PINK_SHADE}"/><path d="M-18-2C-20 10-12 18-1 18C8 18 12 10 11-2Z" fill="${PINK}"/>${oval(-4, 7, 7, 5, PINK_SHADE)}`)) +
      paper('M0-46C-14-56-62-50-68-6C-72 36-34 50-3 40C34 50 72 36 68-6C62-50 14-56 0-46Z', f, { depth: 11 }) +
      line('M0 2C-3 14-3 24 0 33', f.shade, 7) +
      `<path d="M-15-54C-26-74 0-84 12-72C6-72 4-66 10-60C22-62 22-46 10-44C0-42-10-44-15-54Z" fill="${f.hair}"/>` +
      line('M-34-20C-40-10-41 2-38 12', f.light, 7);
  },
};
