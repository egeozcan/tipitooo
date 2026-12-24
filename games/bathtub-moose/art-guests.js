// The six passengers. Feet at 0,0, about 100 wide and 105 high; nothing reaches higher than 130
// or further than 70 sideways. Arms are drawn hanging from their pivot and turned by the rig.
import { art, color as c, cut, fill, group, line, lit, mix, oval } from './paper.js';

const faces = (x, y, gap, r, { white = false, smile = 20, mouthY = 14, mouthX = x } = {}) =>
  group('eyes open', art.eyes(x, y, gap, r, { white })) +
  group('eyes happy', art.eyes(x, y, gap, r * 1.05, { happy: true, ...(white && { tint: '#fff' }) })) +
  group('eyes asleep', art.eyes(x, y, gap, r * 1.05, { asleep: true, ...(white && { tint: '#fff' }) })) +
  group('mouth smile', art.smile(mouthX, y + mouthY, smile)) +
  group('mouth laugh', art.smile(mouthX, y + mouthY - 3, smile * 1.35, { open: true })) +
  group('mouth oh', oval(mouthX, y + mouthY + 5, smile * 0.26, c.ink.shade, smile * 0.32));

const arm = (side, [x, y], markup) => group(`arm-${side}`, `<g transform="translate(${x} ${y})">${markup}</g>`);
const mirror = markup => `<g transform="scale(-1 1)">${markup}</g>`;

// --- seal ---
const SEAL = 'M0-106C28-106 42-88 44-66C46-46 54-30 54-14C54 0 32 3 0 3C-32 3-54 0-54-14C-54-30-46-46-44-66C-42-88-28-106 0-106Z';
const flipper = (f, g) => fill('M-9-6C2-12 14-4 20 12C27 30 24 46 12 46C0 46-13 14-9-6Z', f) + fill('M-7-4C2-9 10-2 14 10C18 22 16 34 9 36C0 30-9 10-7-4Z', g);
const sealTail = m => `<g transform="scale(${m} 1)">${fill('M8-10C24-14 44-10 62-2C68 2 62 8 54 7C40 10 20 8 8 4Z', c.stone.shade)}</g>`;
export const towelRoll = () => cut('towel', 'M-30-11H26V13H-30Z', '#fff', fill('M-24-12h9v26h-9ZM-6-12h9v26h-9ZM12-12h9v26h-9Z', c.coral.base) + fill('M-30 5H30V14H-30Z', c.ink.base, 'opacity=".12"')) +
  oval(-30, 1, 8, '#fff', 12) + line('M-30-6a5 7 0 1 0 4 7a3 4 0 1 0-4 3', c.coral.base, 3) + oval(26, 1, 6, c.coral.shade, 12);
const seal = () => sealTail(1) + sealTail(-1) +
  arm('left', [-42, -56], mirror(flipper(c.stone.shade, c.stone.base))) +
  cut('seal', SEAL, c.stone.shade, lit(SEAL, c.stone.base, -8, -5) + fill('M-36-70C-34-92-18-100-4-101C-18-92-26-82-28-62Z', c.stone.light) + oval(-3, -20, 31, c.stone.light, 27) +
    [[24, -90], [32, -80], [18, -82]].map(([x, y]) => oval(x, y, 3.2, c.stone.shade)).join('')) +
  `<g transform="translate(-1 0)">${line('M-24-60L-52-66M-24-55L-54-54M-23-50L-50-43M22-60L50-66M22-55L52-54M21-50L48-43', mix(c.stone.shade, c.ink.base, 0.35), 2.6)}</g>` +
  group('face', oval(-12, -56, 15, c.stone.light, 12) + oval(10, -56, 15, c.stone.light, 12) + faces(-1, -76, 42, 8.5, { smile: 17, mouthY: 24 }) +
    fill('M-11-67Q-1-73 9-67Q8-57-1-55Q-10-57-11-67Z', c.ink.base) + oval(-4, -66, 3, '#fff', 1.8) + art.cheeks(-1, -58, 66, 7)) +
  group('towel', towelRoll(), 'translate(30 -26) rotate(-16)') +
  arm('right', [42, -56], flipper(c.stone.shade, c.stone.base));

// --- turtle ---
const SHELL = 'M-52-18C-54-54-28-72-2-72C26-72 48-52 48-18Z';
export const cake = () => oval(0, 0, 36, c.snow.shade, 7) + oval(-2, -2, 34, '#fff', 6) +
  cut('cake', 'M-25-4V-30Q0-37 25-30V-4Q0 3-25-4Z', c.berry.light, fill('M8-36H30V4H8Z', c.berry.base, 'opacity=".45"') + fill('M-28-16Q0-8 28-16V-11Q0-3-28-11Z', c.sand.light)) +
  fill('M-28-30C-28-42 28-42 28-30C28-20 20-18 18-25C15-14 6-14 4-22C0-12-9-12-11-22C-14-16-28-16-28-30Z', '#fff') + fill('M10-38C24-37 29-33 28-28C27-20 20-18 18-25C16-20 13-17 10-17Z', c.snow.shade) +
  line('M2-48Q4-58 13-60', c.leaf.shade, 3) + oval(0, -45, 8.5, c.coral.shade) + oval(-1, -46.5, 7, c.coral.base) + oval(-3.5, -49, 2, '#fff');
const stub = (x, f) => fill(`M${x - 13}-20H${x + 13}L${x + 14}-4Q${x + 14} 3 ${x + 4} 3H${x - 6}Q${x - 14} 3 ${x - 14}-4Z`, f) + oval(x + 6, -2, 2.5, c.lime.light) + oval(x - 2, -1, 2.5, c.lime.light);
const turtle = () => fill('M-46-14Q-64-10-66-2Q-54-2-42-6Z', c.lime.shade) + stub(-30, c.lime.shade) + stub(20, c.lime.shade) +
  group('cake', cake(), 'translate(-6 -68)') +
  fill('M30-34C38-52 40-60 44-64L64-44C60-28 50-18 38-12Z', c.lime.shade) +
  cut('shell', SHELL, c.leaf.shade, lit(SHELL, c.leaf.base, -8, -5) +
    [[-26, -42, 13, 11], [2, -52, 14, 12], [26, -38, 10, 11], [-8, -28, 10, 7], [-40, -24, 7, 7]].map(([x, y, a, b]) => oval(x, y, a, c.leaf.light, b)).join('') +
    fill('M-44-40C-38-58-22-68-6-69C-22-60-32-52-36-36Z', '#fff', 'opacity=".28"')) +
  line('M-52-17H48', c.lime.base, 11) + line('M-50-19H30', c.lime.light, 4) +
  group('face', oval(50, -58, 21, c.lime.shade, 20) + oval(48.5, -59.5, 19, c.lime.base, 18) + fill('M34-66Q38-77 50-77Q42-72 39-62Z', c.lime.light) + faces(52, -63, 17, 6.5, { smile: 14, mouthY: 12, mouthX: 53 }) + oval(41, -53, 5, c.coral.base, 3.6).replace('/>', ' opacity=".4"/>')) +
  arm('right', [32, -20], fill('M-10-6Q2-12 11-4Q22 6 21 16Q17 24 7 20Q-9 10-10-6Z', c.lime.shade) + fill('M-8-5Q1-9 8-3Q15 6 14 14Q5 14-3 6Z', c.lime.base)) + arm('left', [-30, -14], '');

// --- lobster ---
const LOBSTER = 'M0-96C24-96 34-80 33-60C32-44 27-32 25-20C23-6 14-2 0-2C-14-2-23-6-25-20C-27-32-32-44-33-60C-34-80-24-96 0-96Z';
const claw = () => line('M0 0C10-2 18-6 20-18', c.coral.shade, 10) + `<g transform="translate(21 -22)">` +
  fill('M0 6C-18 4-24-14-18-30C-14-44-4-46 2-34C6-42 18-42 20-26C22-10 14 6 0 6Z', c.coral.shade) + fill('M-2 3C-16 1-21-14-16-28C-12-39-5-39-1-29C1-26 4-24 5-20C8-10 6 1-2 3Z', c.coral.base) + fill('M-13-12Q-15-24-9-32Q-6-22-8-10Z', c.coral.light) + '</g>';
const lobster = () => [1, -1].map(m => `<g transform="scale(${m} 1)">${line('M20-26L36-20L40-8M20-18L32-10L34 0', c.coral.shade, 6)}</g>`).join('') +
  fill('M-28 3Q-34-12-18-14L0-8L18-14Q34-12 28 3Q14 6 9-1Q0 8-9-1Q-14 6-28 3Z', c.coral.shade) + fill('M-26 1Q-30-10-17-12L-3-7L-9-2Q-15 3-26 1Z', c.coral.base) +
  group('feelers', [1, -1].map(m => `<g transform="scale(${m} 1)">${line('M12-90C16-116 34-128 48-118C54-112 48-106 42-110', c.coral.shade, 5)}</g>`).join('')) +
  arm('left', [-28, -54], mirror(claw())) + arm('right', [28, -54], claw()) +
  cut('lobster', LOBSTER, c.coral.shade, lit(LOBSTER, c.coral.base, -7, -4) + fill('M-26-66C-26-84-14-91-4-91C-14-84-19-76-20-60Z', c.coral.light) + line('M-34-34Q0-22 34-34M-30-20Q0-8 30-20', c.coral.shade, 5) + line('M-24-42Q-4-36 6-37', c.coral.light, 4)) +
  group('face', faces(0, -70, 34, 8.5, { smile: 18, mouthY: 14 }) + art.cheeks(0, -58, 48, 6, c.berry.base)) +
  group('hat', group('', bucket(), 'translate(0 -80) scale(.6)'));

// The beach bucket, upside down, standing on 0,0.
export function bucket() {
  const d = 'M-34-84H34L46-6H-46Z';
  return line('M-40-20C-74-34-70-70-34-66', c.stone.light, 7) + cut('bucket', d, c.sun.shade, fill('M-34-86H14L22 0H-50Z', c.sun.base) + fill('M-30-84H-16L-26-8H-42Z', c.sun.light) +
    art.star(13, c.coral.base, c.coral.shade).replace(/<path/g, '<path transform="translate(-2 -42)"').replace(/transform="translate\(-2 -42\)"([^>]*?) transform="[^"]*"/, 'transform="translate(-2.6 -43)"$1')) +
    line('M-34-84H34', c.sun.shade, 8) + line('M-46-5H46', c.sun.shade, 12) + line('M-47-7H36', c.sun.base, 7);
}

// --- octopus ---
const HEAD = 'M0-112C32-112 48-90 46-66C44-46 32-36 28-26H-28C-32-36-44-46-46-66C-48-90-32-112 0-112Z';
const tentacle = (d, f) => line(d, f, 17);
const octoArm = up => tentacle('M0 0C8 10 22 10 30 24C36 36 26 46 16 40', up) + [[17, 14], [27, 24], [27, 36]].map(([x, y]) => oval(x - 2, y + 2, 2.6, c.berry.light)).join('');
const octopus = () =>
  tentacle('M-14-26C-20-6-40-10-50-2', c.berry.shade) + tentacle('M14-26C20-6 40-10 50-2', c.berry.shade) +
  arm('left', [-26, -34], mirror(octoArm(c.berry.shade))) +
  cut('octopus', HEAD, c.berry.shade, lit(HEAD, c.berry.base, -8, -4) + fill('M-37-72C-36-94-20-104-6-106C-20-96-28-86-29-66Z', c.berry.light) + oval(18, -100, 6, c.berry.light, 5) + oval(30, -88, 4, c.berry.light)) +
  tentacle('M18-28C18-10 26-6 34-3', c.berry.shade) + tentacle('M-16-30C-16-10-24-5-32-3', c.berry.base) + tentacle('M8-30C8-12 6-6 8-3', c.berry.base) + tentacle('M-4-32H8', c.berry.base) + tentacle('M-4-30C-4-12-8-6-10-3', c.berry.base) + tentacle('M16-32V-28', c.berry.base) +
  group('face', faces(0, -66, 40, 10, { smile: 20, mouthY: 18 }) + art.cheeks(0, -52, 62, 8, c.coral.light)) +
  arm('right', [26, -34], octoArm(c.berry.base) + group('hat', group('', teapot(), 'translate(20 42) scale(.42)')));

// The teapot, standing on 0,0. Its lid is a part of its own.
export function teapot() {
  const d = 'M-44-40C-44-66-24-74 0-74C24-74 44-66 44-40C44-14 28-4 0-4C-28-4-44-14-44-40Z';
  return line('M42-56C76-62 74-18 38-24', c.sun.shade, 10) + fill('M-34-24C-56-26-56-48-72-60L-60-68C-46-58-40-52-34-50Z', c.sun.shade) + fill('M-34-30C-52-34-52-50-68-60L-62-65C-48-56-42-50-34-48Z', c.sun.base) +
    line('M-26-3H26', c.sun.shade, 9) +
    cut('teapot', d, c.sun.shade, lit(d, c.sun.base, -8, -5) + fill('M-36-44C-34-60-22-66-10-67C-22-60-28-52-28-38Z', c.sun.light) + art.heart(13, c.coral.base).replace('scale(', 'translate(0 -36) scale(')) +
    group('lid', fill('M-26-70C-24-84 24-84 26-70Z', c.sun.shade) + fill('M-26-71C-22-82 8-83 14-72Z', c.sun.base) + oval(0, -86, 7, c.coral.base));
}

// --- puffin ---
const PUFFIN = 'M0-106C30-106 44-84 46-54C48-22 36 0 0 0C-36 0-48-22-46-54C-44-84-30-106 0-106Z';
const INKY = '#3E3470';
const wing = m => `<g transform="scale(${m} 1)">${fill('M-8-6C8-12 20 6 22 26C22 40 12 46 4 38C-6 26-12 8-8-6Z', c.ink.shade)}${fill('M-6-4C6-8 13 6 14 20C8 26-8 14-6-4Z', INKY)}</g>`;
export const umbrellaShut = () => line('M0-58V36q0 10 9 9t8-10', c.cocoa.base, 6) + fill('M0-62L15 6Q8 13 0 6Q-8 13-15 6Z', c.berry.shade) + fill('M0-62L4 6Q-8 12-15 6Z', c.berry.base) + line('M-11-8H10', c.berry.light, 5);
export const umbrellaOpen = () => line('M0-20V74q0 12 11 11t9-12', c.cocoa.base, 7) +
  cut('umbrella', 'M-96 0C-92-56-50-84 0-84C50-84 92-56 96 0Q80-14 64 0Q48-14 32 0Q16-14 0 0Q-16-14-32 0Q-48-14-64 0Q-80-14-96 0Z', c.berry.base,
    fill('M32 0C34-40 24-70 0-84C50-84 92-56 96 0Q80-14 64 0Q48-14 32 0Z', c.berry.shade) + fill('M-32 0C-34-40-24-70 0-84C24-70 34-40 32 0Q16-14 0 0Q-16-14-32 0Z', c.berry.light)) + oval(0, -86, 6, c.sun.base);
// Seen from the side, deep and striped: the beak is what makes her a puffin.
const beak = () => group('beak-low', fill('M22-66C34-62 48-56 56-50C42-42 28-44 20-52Z', c.coral.shade)) +
  cut('beak', 'M20-90C42-94 64-78 66-52C52-58 36-58 20-54Q14-72 20-90Z', c.tangerine.base, fill('M66-52C64-78 42-94 20-90L50-60Z', c.tangerine.base) + fill('M20-54C36-60 52-60 66-52V-40H14Z', c.tangerine.shade) + fill('M10-96H27Q35-74 29-50H10Z', c.stone.shade) + fill('M27-96H36Q43-74 38-50H29Q35-74 27-96Z', c.sun.base) + line('M50-84Q57-70 54-54', c.coral.base, 5));
const puffin = () =>
  [-15, 15].map(x => fill(`M${x - 13} 4Q${x}-10 ${x + 13} 4Q${x + 6} 7 ${x} 3Q${x - 6} 7 ${x - 13} 4Z`, c.tangerine.shade)).join('') +
  cut('puffin', PUFFIN, c.ink.base, fill('M-46-54C-44-84-30-106 0-106C-22-96-34-80-36-50C-38-30-32-12-22-4C-40-12-48-30-46-54Z', INKY) + oval(-1, -20, 31, c.snow.shade, 30) + oval(-4, -23, 28, '#fff', 28)) +
  group('face', fill('M4-98C28-100 42-84 40-66C38-50 20-44 4-46C-12-46-24-56-24-70C-24-86-14-96 4-98Z', c.snow.shade) + fill('M2-97C24-99 36-84 34-67C32-52 18-47 3-48C-12-48-22-57-22-70C-22-85-14-95 2-97Z', '#fff') +
    fill('M-2-94L5-84H-9ZM-2-62L4-56H-8Z', c.stone.base) + oval(-10, -58, 7, c.coral.base, 5).replace('/>', ' opacity=".4"/>') + art.eyes(-2, -76, 0, 8).replace('<g', '<g class="eyes open"') + art.eyes(-2, -75, 0, 8, { happy: true }).replace('<g', '<g class="eyes happy"') + art.eyes(-2, -77, 0, 8, { asleep: true }).replace('<g', '<g class="eyes asleep"') + beak()) +
  arm('left', [-40, -54], group('umbrella', umbrellaShut(), 'translate(-15 24) rotate(-14)') + wing(-1)) + arm('right', [40, -44], wing(1));

// --- cat ---
const CAT = 'M0-70C20-70 28-52 34-34C40-16 38 0 0 0C-38 0-40-16-34-34C-28-52-20-70 0-70Z';
const CATHEAD = 'M-34-74C-36-94-22-104 0-104C22-104 36-94 34-74C33-56 18-48 0-48C-18-48-33-56-34-74Z';
export const lantern = () => line('M0-6V6', c.stone.shade, 4) + `<circle class="glow" cy="22" r="34" fill="${c.sun.light}" opacity=".25"/>` + fill('M-12 8H12L15 14H-15Z', c.ocean.shade) + `<rect x="-11" y="13" width="22" height="22" rx="5" fill="${c.sun.light}"/>` + fill('M0 16Q9 26 0 32Q-9 26 0 16Z', c.tangerine.base) + line('M-11 14V34M11 14V34', c.ocean.base, 4) + `<rect x="-15" y="33" width="30" height="7" rx="3" fill="${c.ocean.shade}"/>`;
const rainHat = () => fill('M-50-84C-40-94-34-94-30-96C-28-117-14-124 0-124C16-124 28-115 30-96C36-94 42-92 50-80C36-74-34-76-50-84Z', c.sun.shade) + fill('M-50-85C-40-94-33-94-30-97C-28-117-14-124-2-124C10-122 16-111 16-94C2-84-30-80-50-85Z', c.sun.base) + fill('M-22-100C-20-111-12-116-4-117C-10-111-13-105-13-98Z', c.sun.light) + line('M-28-94Q0-84 30-93', c.sun.shade, 5);
const catArm = () => fill('M-9-4C2-10 10 0 12 14C14 30 12 38 2 38C-8 38-11 14-9-4Z', c.tangerine.shade) + fill('M-7-2C1-7 6 2 7 14C8 24 4 28-1 28C-7 24-9 8-7-2Z', c.tangerine.base) + oval(3, 33, 7, '#fff', 6);
const cat = () => group('tail', line('M26-8C60-6 58-34 50-46C44-56 54-66 60-58', c.tangerine.shade, 13) + line('M53-62Q58-63 60-58', '#fff', 13)) +
  arm('left', [-24, -48], mirror(catArm())) +
  cut('cat', CAT, c.tangerine.shade, lit(CAT, c.tangerine.base, -7, -3) + oval(-2, -18, 17, '#fff', 24) + line('M-40-34L-24-30M-40-22L-26-18M40-34L26-30M40-22L28-18', c.tangerine.shade, 6)) +
  oval(-16, -1, 12, '#fff', 6) + oval(14, -1, 12, c.snow.shade, 6) +
  cut('cat-head', CATHEAD, c.tangerine.shade, lit(CATHEAD, c.tangerine.base, -6, -3) + oval(0, -58, 18, '#fff', 12) + line('M-38-70L-25-68M-37-61L-25-60M38-70L26-68M37-61L26-60', c.tangerine.shade, 5)) +
  group('face', faces(0, -70, 34, 7.5, { smile: 13, mouthY: 15 }) + fill('M-6-63H6L0-57Z', c.coral.shade) + line('M-20-60L-44-62M-20-56L-42-52M20-60L44-62M20-56L42-52', '#fff', 2.4)) +
  group('hat', rainHat(), 'translate(0 -4)') +
  arm('right', [24, -48], catArm() + group('lantern', lantern(), 'translate(4 40)'));

export const DRAW = { seal, turtle, lobster, octopus, puffin, cat };
export const PIVOTS = {
  seal: { left: [-42, -56], right: [42, -56] }, turtle: { left: [-30, -14], right: [30, -18] },
  lobster: { left: [-28, -54], right: [28, -54] }, octopus: { left: [-26, -34], right: [26, -34] },
  puffin: { left: [-40, -54], right: [40, -44] }, cat: { left: [-24, -48], right: [24, -48] },
};
