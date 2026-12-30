// The guests, drawn round the middle of the body. Faces come in several moods; guest.js shows one at a time.
import { art, color as C } from './house.js';
import { INK, at, boot } from './shapes.js';

export const MOODS = ['happy', 'bliss', 'look', 'strain', 'puff'];
const moods = draw => MOODS.map(m => `<g class="mood ${m}">${draw(m)}</g>`).join('');

const laugh = (x, y, w, teeth = '') => `<path d="M${x - w} ${y}Q${x} ${y + w * 0.3} ${x + w} ${y}Q${x + w * 0.92} ${y + w * 1.32} ${x} ${y + w * 1.32}T${x - w} ${y}Z" fill="${C.ink.shade}"/>` +
  `<path d="M${x - w * 0.55} ${y + w}Q${x} ${y + w * 0.6} ${x + w * 0.55} ${y + w}Q${x} ${y + w * 1.4} ${x - w * 0.55} ${y + w}Z" fill="${C.coral.light}"/>${teeth}`;
const puffedMouth = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${INK}"/>`;
const LOOK = { look: { look: [0, 1] }, bliss: { happy: true } };

// ---- stork: a white bird with dark wing tips and a beak that is too long for her ----
export const STORK = {
  leg: { base: C => C.coral.base, shade: C => C.coral.shade, w: 18 },
  sock: 'lagoon', hips: [[-6, 50], [30, 58]], ride: 1, head: [-10, -222],
};
const storkWing = () => `<path d="M0 0C56-40 88-80 136-84C146-66 132-50 120-42C138-40 144-24 126-14C136-6 126 12 108 12C80 46 30 60 0 46Z" fill="${C.ink.light}"/><path d="M0 0C50-32 78-58 106-64C94-34 56 10 0 36Z" fill="#fff"/><path d="M0 36C30 24 58 2 78-24C66 14 34 40 0 46Z" fill="${C.snow.shade}"/>`;
export const storkArt = () => `<g transform="translate(40 -20)"><g class="wingR">${storkWing()}</g></g><g transform="translate(-40 -20) scale(-1 1)"><g class="wingL">${storkWing()}</g></g>` +
  `<path d="M-84-8C-84-60-40-78 6-74C62-70 92-40 90 6C88 52 44 70-2 70C-52 70-84 40-84-8Z" fill="${C.snow.shade}"/><path d="M-84-12C-84-62-40-78 4-74C54-70 76-44 72-4C68 40 30 56-10 56C-54 54-84 32-84-12Z" fill="#fff"/>` +
  `<path d="M-20-40C-34-90-26-110-10-140" stroke="${C.snow.shade}" stroke-width="50" fill="none" stroke-linecap="round"/><path d="M-24-40C-38-90-30-110-14-140" stroke="#fff" stroke-width="42" fill="none" stroke-linecap="round"/>` +
  `<g class="head"><g transform="translate(-10 -198)"><g class="ears"><path d="M-22 8C-40-18-26-32-14-18C-10-40 8-38 6-20C20-30 30-14 16 8Z" fill="${C.ink.light}"/></g></g>` +
  `<circle cx="-8" cy="-150" r="56" fill="${C.snow.shade}"/><circle cx="-11" cy="-153" r="52" fill="#fff"/>${moods(storkFace)}</g>`;
function storkFace(m) {
  const open = m === 'strain' || m === 'happy';
  const beak = open
    ? `<path d="M20-126C62-122 104-108 134-84C100-84 52-92 22-108Z" fill="${C.tangerine.shade}"/><path d="M30-122C62-118 92-110 112-98C84-100 54-106 30-112Z" fill="${C.coral.base}"/><path d="M18-150C70-154 128-142 152-126C118-116 62-112 18-120Z" fill="${C.tangerine.base}"/>`
    : `<path d="M20-150C70-150 128-134 150-116C116-108 60-106 20-120Z" fill="${C.tangerine.base}"/><path d="M20-132C70-128 120-122 150-116C116-108 60-106 20-120Z" fill="${C.tangerine.shade}"/>`;
  const puffed = m === 'puff';
  const cheeksOf = art.cheeks(-2, puffed ? -130 : -138, puffed ? 66 : 76, puffed ? 22 : 12);
  return cheeksOf + beak + art.eyes(0, -164, 44, m === 'strain' ? 13 : 11, LOOK[m] || {});
}

// ---- hare: sand coloured, two big teeth ----
const FUR = { b: '#E9B77C', s: '#CB9155', l: '#FBE3BF' };
export const HARE = {
  leg: { base: () => FUR.b, shade: () => FUR.s, w: 30 },
  sock: 'coral', hips: [[-30, 56], [30, 56]], ride: 1, head: [0, -176],
};
const hareEar = () => `<path d="M-22 0C-34-70-24-150 0-160C24-150 34-70 22 0Z" fill="${FUR.s}"/><path d="M-22 0C-34-70-24-150-2-160C16-148 24-70 14 0Z" fill="${FUR.b}"/><path d="M-9-10C-15-60-10-112-1-122C8-112 12-60 6-10Z" fill="#F7B5A8"/>`;
export const hareArt = () => `<g transform="translate(-36 -132)"><g class="earL">${hareEar()}</g></g><g transform="translate(36 -132)"><g class="earR">${hareEar()}</g></g>` +
  `<path d="M-72 0C-72-52-40-70 0-70C40-70 72-52 72 0C72 52 44 74 0 74C-44 74-72 52-72 0Z" fill="${FUR.s}"/><path d="M-72 0C-72-52-40-70-2-70C36-70 60-50 58-4C56 40 30 62-8 62C-48 62-72 44-72 0Z" fill="${FUR.b}"/><ellipse cx="-4" cy="14" rx="38" ry="42" fill="${FUR.l}"/>` +
  `<g transform="translate(-58 -22)"><path class="wingL" d="M0 0C-42-8-54-42-46-70" stroke="${FUR.b}" stroke-width="27" fill="none" stroke-linecap="round"/></g><g transform="translate(58 -22)"><path class="wingR" d="M0 0C42-8 54-42 46-70" stroke="${FUR.s}" stroke-width="27" fill="none" stroke-linecap="round"/></g>` +
  `<g class="head"><ellipse cy="-96" rx="76" ry="66" fill="${FUR.s}"/><ellipse cx="-4" cy="-100" rx="71" ry="61" fill="${FUR.b}"/><ellipse cx="-2" cy="-72" rx="38" ry="28" fill="${FUR.l}"/>${moods(hareFace)}<path d="M-11-88H9L-1-77Z" fill="${C.coral.base}"/></g>`;
function hareFace(m) {
  const teeth = '<path d="M-11-68h9v12q-5 3-9 0ZM0-68h9v12q-4 3-9 0Z" fill="#fff"/>';
  const mouth = m === 'puff' ? puffedMouth(-1, -62, 6) : m === 'bliss' ? art.smile(-1, -70, 30) : laugh(-1, -70, m === 'strain' ? 28 : 23, teeth);
  return art.eyes(-2, -108, 70, m === 'strain' ? 14 : 12, LOOK[m] || {}) + (m === 'puff' ? art.cheeks(-2, -72, 88, 26) : art.cheeks(-2, -84, 104, 14)) + mouth;
}

// ---- bear: big, blue, careful ----
const BLUE = { b: '#7E8FC4', s: '#5C6CA3', l: '#B9C4E6' };
export const BEAR = {
  leg: { base: () => BLUE.b, shade: () => BLUE.s, w: 62 },
  sock: 'sun', hips: [[-62, 138], [62, 138]], ride: 1, head: [0, -244],
};
export const bearArt = () => `<g transform="translate(-104 -10)"><path class="wingL" d="M0 0C-56-14-80-60-72-102" stroke="${BLUE.b}" stroke-width="58" fill="none" stroke-linecap="round"/></g><g transform="translate(104 -10)"><path class="wingR" d="M0 0C56-14 80-60 72-102" stroke="${BLUE.s}" stroke-width="58" fill="none" stroke-linecap="round"/></g>` +
  `<path d="M-128 60C-138-30-90-80 0-80C90-80 138-30 128 60C124 140 70 168 0 168C-70 168-124 140-128 60Z" fill="${BLUE.s}"/><path d="M-128 60C-138-30-90-80-4-80C76-80 112-36 106 50C100 126 54 152-10 152C-76 152-124 130-128 60Z" fill="${BLUE.b}"/><ellipse cx="-8" cy="56" rx="70" ry="80" fill="${BLUE.l}"/>` +
  `<g class="head"><circle cx="-84" cy="-214" r="36" fill="${BLUE.b}"/><circle cx="84" cy="-214" r="36" fill="${BLUE.s}"/><circle cx="-84" cy="-212" r="18" fill="${BLUE.l}"/><circle cx="84" cy="-212" r="18" fill="${BLUE.l}"/>` +
  `<ellipse cy="-150" rx="122" ry="98" fill="${BLUE.s}"/><ellipse cx="-6" cy="-155" rx="114" ry="91" fill="${BLUE.b}"/><ellipse cx="-4" cy="-122" rx="56" ry="40" fill="${BLUE.l}"/><ellipse cx="-4" cy="-144" rx="20" ry="13" fill="${INK}"/>${moods(bearFace)}</g>`;
function bearFace(m) {
  const mouth = m === 'puff' ? puffedMouth(-4, -112, 7) : m === 'bliss' ? art.smile(-4, -122, 36) : laugh(-4, -124, m === 'strain' ? 30 : 22);
  return art.eyes(-4, -172, 104, m === 'strain' ? 15 : 13, LOOK[m] || {}) + (m === 'puff' ? art.cheeks(-4, -118, 134, 40) : art.cheeks(-4, -134, 162, 18)) + mouth;
}

export const GUESTS = { stork: { ...STORK, art: storkArt }, hare: { ...HARE, art: hareArt }, bear: { ...BEAR, art: bearArt } };

// Bare soles, for whoever has lost his boots. The leg comes from above.
export function bareFoot(who) {
  if (who === 'stork') {
    return `${[-48, 0, 48].map(a => `<g transform="rotate(${a})"><path d="M4 5V50" stroke="${C.coral.shade}" stroke-width="28" stroke-linecap="round"/><path d="M0 0V46" stroke="${C.coral.base}" stroke-width="26" stroke-linecap="round"/><circle cy="54" r="17" fill="${C.coral.base}"/><circle cy="56" r="9" fill="${C.coral.light}"/></g>`).join('')}<circle r="22" fill="${C.coral.base}"/><circle cy="4" r="11" fill="${C.coral.light}"/>`;
  }
  const c = who === 'bear' ? BLUE : FUR, s = who === 'bear' ? 1.15 : 0.95;
  return `<g transform="scale(${s})"><path d="M-30-6C-36 34-34 56-20 62C0 72 28 68 36 52C44 34 34-4 28-14C14-30-20-28-30-6Z" fill="${c.s}"/><path d="M-30-6C-36 34-34 54-20 60C-2 66 22 62 28 48C34 32 26-2 20-14C6-28-20-26-30-6Z" fill="${c.b}"/>` +
    `${[[-27, 70, 14], [-6, 78, 12], [13, 77, 11], [29, 70, 10], [41, 58, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.b}"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="${C.coral.light}"/>`).join('')}<ellipse cx="0" cy="42" rx="20" ry="13" fill="${C.coral.light}"/><ellipse cx="-2" cy="-2" rx="15" ry="13" fill="${C.coral.light}"/></g>`;
}

// ---- centipede: a hat, a face, and beads with a pair of boots each ----
const TINY = ['tangerine', 'lagoon', 'berry'];
export const hat = () => `<ellipse rx="66" ry="15" fill="${C.grape.shade}"/><path d="M-40 0V-62Q0-76 40-62V0Q0 14-40 0Z" fill="${C.grape.base}"/><path d="M14 9V-68Q30-66 40-62V0Q28 6 14 9Z" fill="${C.grape.shade}" opacity=".6"/><path d="M-40-18Q0-4 40-18V-2Q0 14-40-2Z" fill="${C.sun.base}"/>`;
export const pedHead = () => `<path d="M-26-50C-40-90-70-96-78-84" stroke="${C.lime.shade}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M26-50C40-90 70-96 78-84" stroke="${C.lime.shade}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="-78" cy="-84" r="14" fill="${C.coral.base}"/><circle cx="78" cy="-84" r="14" fill="${C.coral.base}"/>` +
  `<circle r="66" fill="${C.lime.shade}"/><circle cx="-4" cy="-5" r="61" fill="${C.lime.base}"/>${moods(pedFace)}<g transform="translate(0 -54)"><g class="hat">${hat()}</g></g>`;
function pedFace(m) {
  const mouth = m === 'puff' ? puffedMouth(-3, 26, 6) : m === 'bliss' ? art.smile(-3, 14, 32) : laugh(-3, 12, m === 'strain' ? 25 : 19);
  return art.eyes(-3, -8, 58, m === 'strain' ? 15 : 13, LOOK[m] || {}) + (m === 'puff' ? art.cheeks(-3, 18, 74, 22) : art.cheeks(-3, 14, 92, 12)) + mouth;
}
export function bead(i) {
  const c = i % 2 ? C.leaf : C.lime;
  return `<ellipse rx="54" ry="50" fill="${c.shade}"/><ellipse cx="-3" cy="-5" rx="49" ry="43" fill="${c.base}"/><path d="M-28-20Q-14-36 6-34" stroke="${c.light}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}
// A bead with its own pair of little boots, sticking out left and right.
export const bootedBead = i => [-1, 1].map(s => at(s * 34, 12, `<path d="M0 0L${s * 18} 14" stroke="${C.leaf.shade}" stroke-width="16" stroke-linecap="round"/>` +
  `<g class="kick">${at(s * 22, 44, boot(58, C[TINY[i]], { w: 34, muddy: 0.2, flip: s }), 1, -s * 10)}</g>`)).join('') + bead(i);

// ---- the frog, one drawing everywhere ----
export const frog = () => `<path d="M-42 26C-66 26-58-2-38 2M42 26C66 26 58-2 38 2" fill="${C.leaf.shade}" stroke="${C.leaf.shade}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><ellipse cy="4" rx="46" ry="32" fill="${C.leaf.shade}"/><ellipse cx="-3" cy="1" rx="42" ry="28" fill="${C.lime.shade}"/>` +
  [-22, 22].map(x => `<circle cx="${x}" cy="-26" r="19" fill="${C.lime.shade}"/><circle cx="${x}" cy="-27" r="13" fill="#fff"/><circle cx="${x + 1}" cy="-28" r="8" fill="${INK}"/><circle cx="${x - 2}" cy="-31" r="3" fill="#fff"/>`).join('') +
  `<g class="croak"><path d="M-22 4Q0 22 22 4" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/></g>${art.cheeks(0, 4, 62, 7)}`;
