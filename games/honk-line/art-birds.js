// Gerda and the three geese. All face right, with the origin at the middle of the body.
import { group, paper, snowOf, stroke } from './art-base.js';

const BODY = 'M-98 -20C-86 -14 -70 -30 -30 -38C14 -46 54 -30 57 2C60 34 24 48 -14 44C-52 40 -78 12 -98 -20Z';
const WING = 'M30 0C36 -34 18 -84 -46 -108C-58 -112 -64 -103 -57 -95C-68 -95 -75 -84 -66 -75C-77 -72 -80 -60 -69 -54C-77 -47 -74 -35 -61 -34C-64 -24 -56 -15 -44 -18C-40 -4 -32 8 -18 12C2 17 24 14 30 0Z';
const WING_TIPS = 'M-46 -108C-58 -112 -64 -103 -57 -95C-68 -95 -75 -84 -66 -75C-77 -72 -80 -60 -69 -54C-77 -47 -74 -35 -61 -34C-64 -24 -56 -15 -44 -18C-38 -20 -38 -28 -44 -33C-38 -40 -38 -49 -46 -54C-36 -59 -34 -70 -42 -77C-32 -80 -26 -90 -28 -100Z';

export const SHOULDER = { x: -12, y: -14 };

const wingOf = ({ color, mix }, far) => {
  const grey = { base: mix(color.stone.light, '#ffffff', far ? 0.05 : 0.35), shade: mix(color.stone.light, color.stone.base, far ? 0.6 : 0.35) };
  const tips = far ? color.ink.light : mix(color.ink.light, color.stone.base, 0.12);
  return paper(WING, grey, {
    by: [-7, -5],
    inside: `<path d="${WING_TIPS}" fill="${tips}"/>
      ${far ? '' : stroke('M-14 -78C2 -60 12 -38 14 -14M-24 -56C-10 -42 -2 -26 -2 -8', grey.shade, 5)}`,
  });
};

const feet = ({ color }) => `<g fill="${color.tangerine.shade}">
  <path d="M-34 34C-48 40 -62 42 -72 38C-76 46 -72 52 -62 52C-66 58 -58 64 -50 60C-40 56 -28 48 -24 42Z"/>
  <path fill="${color.tangerine.base}" d="M-14 38C-28 46 -42 48 -52 44C-56 52 -52 58 -42 58C-46 64 -38 70 -30 66C-20 62 -8 54 -4 46Z"/></g>`;

const body = kit => paper(BODY, snowOf(kit), {
  by: [-5, -12],
  inside: stroke('M-92 -20C-80 -10 -66 -8 -50 -14M-84 -10C-72 0 -58 2 -44 -4', snowOf(kit).shade, 4),
});

// The neck bends to wherever the head is, so it can stretch without distorting anything.
export const neckPath = (x, y) => `M34 6C${62 + x * 0.05} ${0} ${x - 30} ${y + 52} ${x - 6} ${y + 8}`;
const neck = (kit, x, y, width) => `
  <path class="neck" d="${neckPath(x, y)}" fill="none" stroke="${snowOf(kit).shade}" stroke-width="${width}" stroke-linecap="round"/>
  <path class="neck" d="${neckPath(x, y)}" fill="none" stroke="#fff" stroke-width="${width - 9}" stroke-linecap="round" transform="translate(-4 -3)"/>`;

// Two mandibles that open around the corner of the mouth, at 0,0.
const bill = ({ color }, long = 1) => `<g transform="scale(${long} 1)">
  <path d="M-6 -8C10 -8 26 -2 34 4C26 12 8 14 -5 10Z" fill="${color.coral.shade}"/>
  ${group('beak-low', `<path d="M-6 0C10 6 28 8 42 5C44 14 26 21 10 18C0 16 -6 8 -6 0Z" fill="${color.tangerine.shade}"/>`)}
  ${group('beak-top', `<path d="M-10 -8C-10 -20 4 -22 16 -18C28 -14 38 -8 48 -4C55 0 53 9 44 9C28 10 10 9 -2 5C-8 3 -10 -2 -10 -8Z" fill="${color.tangerine.base}"/>
    <path d="M-6 -9C-5 -17 6 -17 14 -15C24 -12 32 -8 40 -4C24 -6 8 -10 -6 -9Z" fill="${color.tangerine.light}"/>
    <path d="M22 -4a3 2.4 0 1 0 6 2z" fill="${color.tangerine.shade}"/>`)}</g>`;

const lens = ({ color, mix }, x, y, r, cls) => `<g transform="translate(${x} ${y})">
  <circle r="${r}" fill="${color.sun.shade}"/><circle r="${r - 1}" cx="-1.5" cy="-2" fill="${color.sun.base}"/>
  <path d="M${-r + 4} -4A${r - 4} ${r - 4} 0 0 1 -2 ${-r + 3}" stroke="${color.sun.light}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <circle r="${r - 6}" fill="${mix(color.lagoon.light, '#ffffff', 0.35)}"/>
  <g class="tp-eyes"><circle r="${r - 8}" fill="#fff"/>
    <g class="pupil ${cls}"><circle r="${(r - 8) * 0.66}" fill="${color.ink.base}"/><circle cx="-3" cy="-4" r="${r * 0.15}" fill="#fff"/><circle cx="4" cy="4" r="${r * 0.07}" fill="#fff" opacity=".8"/></g></g>
  <path d="M${-r + 11} ${r * 0.12}A${r - 9} ${r - 9} 0 0 1 ${r * 0.05} ${-r + 9.5}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/></g>`;

const CAPS = ['coral', 'grape', 'leaf'];
export const capColors = CAPS.length;

const flap = (c, inner, cls) => `<g class="${cls}"><path d="M7 -5C1 -15 -20 -15 -42 -8C-54 -3 -53 12 -42 14C-26 17 -6 15 4 9C10 5 10 0 7 -5Z" fill="${c.shade}"/>
  <path d="M3 -5C-4 -12 -20 -11 -40 -5C-47 -1 -46 7 -39 8C-24 10 -8 9 1 4C6 1 6 -2 3 -5Z" fill="${inner}"/></g>`;

// The head is drawn around its own middle.
const gerdaHead = (kit, capIndex) => {
  const { color, art } = kit;
  const cap = color[CAPS[capIndex]];
  return `
    <g transform="translate(-14 12)">${flap(cap, cap.shade, 'flap-far')}</g>
    <circle r="35" fill="${snowOf(kit).shade}"/><circle r="33" cx="-2" cy="-3" fill="#fff"/>
    <g transform="translate(24 14)">${bill(kit)}</g>
    ${art.cheeks(2, 20, 0, 9)}
    ${paper('M-36 8C-44 -26 -18 -46 6 -42C26 -39 36 -24 35 -10C18 -18 -4 -14 -14 6C-18 14 -30 18 -36 8Z', cap, { by: [-4, -5], inside: `<path d="M-30 -8C-26 -26 -14 -34 0 -35C-12 -28 -20 -18 -22 -6Z" fill="${cap.light}" opacity=".85"/>` })}
    <circle cx="-4" cy="-42" r="8" fill="${cap.shade}"/><circle cx="-5.5" cy="-43.5" r="6.4" fill="${cap.light}"/>
    ${group('real-eyes', `<circle cx="6" cy="-4" r="4.2" fill="${color.ink.base}"/><circle cx="27" cy="-6" r="3.8" fill="${color.ink.base}"/>`)}
    ${group('goggles', `${stroke('M-34 -8C-20 -10 -8 -9 6 -8', color.cocoa.shade, 9)}
      ${lens(kit, 31, -11, 20, 'pupil-far')}${lens(kit, 5, -8, 25, 'pupil-near')}`)}
    <g transform="translate(-20 10)">${flap(cap, cap.base, 'flap-near')}</g>`;
};

export const GERDA_HEAD = { x: 92, y: -58 };

export const GERDA_SIZE = 0.84;

export const gerda = (kit, { cap = 0 } = {}) => `<g class="flip"><g transform="scale(${GERDA_SIZE}) translate(-22 6)">
  ${group('wing-far', wingOf(kit, true))}
  ${group('legs', feet(kit))}
  ${neck(kit, GERDA_HEAD.x, GERDA_HEAD.y, 33)}
  ${body(kit)}
  ${group('head', gerdaHead(kit, cap), `transform="translate(${GERDA_HEAD.x} ${GERDA_HEAD.y})"`)}
  ${group('wing-near', wingOf(kit, false))}</g></g>`;

const scarf = ({ color }, kind) => {
  const c = { tall: color.grape, round: color.leaf, tiny: color.sun }[kind];
  const pattern = {
    tall: stroke('M-14 -6L-18 14M2 -8L0 14M16 -6L18 12', color.grape.light, 6),
    round: [[-12, 0], [2, 5], [15, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${color.leaf.light}"/>`).join(''),
    tiny: '',
  }[kind];
  return `${group('scarf-tail', `<path d="M-4 -4C-22 -8 -38 2 -56 -4C-60 6 -56 16 -50 18C-34 22 -18 12 0 10Z" fill="${c.shade}"/>
      <path d="M-56 -4C-60 6 -56 16 -50 18L-44 17C-48 10 -49 4 -48 -3Z" fill="${c.light}"/>`, 'transform="translate(-10 4)"')}
    ${paper('M-22 -8C-8 -2 10 -2 23 -9C28 -2 27 8 22 13C8 19 -8 19 -21 14C-27 8 -27 -2 -22 -8Z', c, { by: [-3, -5], inside: pattern })}`;
};

export const GOOSE = {
  tall: { size: 1, head: { x: 74, y: -84 }, neck: 27, headSize: 0.92, body: 0.92 },
  round: { size: 1, head: { x: 72, y: -46 }, neck: 34, headSize: 1.02, body: 1.1 },
  tiny: { size: 0.72, head: { x: 66, y: -44 }, neck: 30, headSize: 1.25, body: 0.9 },
};

const tuft = kit => `<path d="M-6 -28C-14 -44 -26 -46 -30 -42C-22 -40 -18 -34 -16 -26ZM0 -30C-2 -48 -12 -56 -20 -54C-12 -48 -10 -38 -9 -28ZM6 -29C10 -44 4 -54 -4 -56C0 -48 -2 -38 -3 -29Z" fill="${snowOf(kit).shade}"/>`;

const gooseHead = (kit, kind) => `
  ${kind === 'tall' ? tuft(kit) : ''}
  <circle r="30" fill="${snowOf(kit).shade}"/><circle r="28" cx="-2" cy="-3" fill="#fff"/>
  <g transform="translate(23 10)">${bill(kit, kind === 'tiny' ? 0.72 : 0.92)}</g>
  ${kit.art.cheeks(-4, 10, 0, 8)}
  ${group('eyes-open', kit.art.eyes(4, -9, 25, kind === 'tiny' ? 7.5 : 6.8))}
  ${group('eyes-happy', kit.art.eyes(4, -7, 25, 7, { happy: true }), 'display="none"')}`;

const gooseParts = (kit, kind) => {
  const g = GOOSE[kind];
  return {
    neck: neck(kit, g.head.x, g.head.y, g.neck),
    body: `<g transform="scale(${g.body} ${kind === 'round' ? 1.22 : g.body})">${body(kit)}</g>`,
    head: `<g class="head" transform="translate(${g.head.x} ${g.head.y})"><g transform="scale(${g.headSize})">${gooseHead(kit, kind)}</g></g>`,
    scarf: `<g transform="translate(${g.head.x - 16} ${g.head.y + 34}) rotate(-14)">${scarf(kit, kind)}</g>`,
  };
};

// Flying, as on the line.
export const goose = (kit, kind) => {
  const p = gooseParts(kit, kind);
  return `<g class="flip"><g transform="scale(${GOOSE[kind].size})">
    ${group('wing-far', wingOf(kit, true))}${group('legs', feet(kit))}${p.neck}${p.body}${p.scarf}${p.head}
    ${group('wing-near', wingOf(kit, false))}</g></g>`;
};

const ARM = 'M-16 2C-12 -14 14 -22 46 -21C62 -23 82 -28 92 -20C97 -15 93 -8 86 -7C96 -6 100 4 92 9C96 16 88 25 78 21C76 29 64 30 58 24C34 26 -18 24 -16 2Z';
const ARM_TIPS = 'M92 -20C97 -15 93 -8 86 -7C96 -6 100 4 92 9C96 16 88 25 78 21C76 29 64 30 58 24C62 18 66 17 70 14C68 8 72 4 76 2C72 -4 72 -8 77 -11C72 -16 72 -20 74 -25Z';
export const ARM_LENGTH = 96;

// Sitting in the fluff of a cloud, with one wing that can wave and reach like an arm (`.arm`, pointing right at 0).
export const sittingGoose = (kit, kind) => {
  const p = gooseParts(kit, kind);
  const grey = { base: kit.mix(kit.color.stone.light, '#ffffff', 0.35), shade: kit.color.stone.light };
  return `<g class="flip"><g transform="scale(${GOOSE[kind].size})">
    <g transform="rotate(-30)">${p.neck}${p.body}</g>
    <g transform="rotate(-30)">${p.scarf}<g transform="translate(${GOOSE[kind].head.x} ${GOOSE[kind].head.y}) rotate(30) translate(${-GOOSE[kind].head.x} ${-GOOSE[kind].head.y})">${p.head}</g></g>
    <g transform="translate(0 -4)">${group('arm', paper(ARM, grey, { by: [-3, -7], inside: `<path d="${ARM_TIPS}" fill="${kit.color.ink.light}"/>` }))}</g></g></g>`;
};
