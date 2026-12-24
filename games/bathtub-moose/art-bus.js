// Captain Moose and his bathtub. Origin: the middle of the waterline, up is negative.
import { art, color as c, cut, fill, group, line, mix, oval } from './paper.js';

const ANTLER = 'M34-168C60-172 74-176 84-186C66-196 62-222 74-226C86-230 92-208 102-200C98-222 102-240 114-240C127-240 126-216 128-202C136-218 146-226 155-219C164-211 154-192 144-180C152-182 160-176 157-167C150-150 110-140 78-146C60-148 44-148 32-146Z';
const TUB = 'M-120-46H120C116 18 88 52 58 52H-58C-88 52-116 18-120-46Z';
const CAP = 'M62-150C40-196 66-252 112-250C158-252 180-200 160-156C130-140 92-138 62-150Z';

export const HEAD_PIVOT = [0, -96];
export const ANTLERS = { left: [-34, -157], right: [34, -157] };
export const EARS = { left: [-44, -146], right: [44, -146] };
export const BELL_PIVOT = [158, -84];
export const SHOULDERS = { left: [-92, -66], right: [92, -66] };

const CAP_PATTERN = {
  dots: () => [[84, -206], [118, -228], [140, -190], [106, -184], [78, -172], [150, -164], [120, -156]].map(([x, y]) => oval(x, y, 10, '#fff')).join(''),
  stripes: () => [-240, -212, -184, -156].map(y => line(`M40 ${y}Q110 ${y + 16} 176 ${y - 6}`, '#fff', 11)).join(''),
  fish: () => [[86, -210, -14], [128, -218, 12], [106, -176, 6], [146, -178, -20]].map(([x, y, r]) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">${fill('M-14 0Q0-13 13 0Q0 13-14 0ZM-9 0L-22-9V9Z', '#fff')}${oval(5, -2, 2.4, c.lagoon.shade)}</g>`).join(''),
};
export const CAPS = Object.keys(CAP_PATTERN);

const cap = pattern => cut('cap', CAP, c.lagoon.shade,
  fill('M62-153C44-196 66-250 108-250C150-252 170-200 152-160C124-146 92-142 62-153Z', c.lagoon.base) +
  fill('M58-170C50-206 70-240 100-244C84-230 72-204 74-168Z', c.lagoon.light, 'opacity=".55"') + CAP_PATTERN[pattern]()) +
  line('M56-150q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0q10 12 28-2', c.lagoon.light, 10);

const antler = (side, m) => group(`antler-${side}`, [[0, 0, c.sand.shade], [-3, -5, c.sand.base]].map(([x, y, f]) =>
  `<g transform="translate(${x} ${y}) scale(${m} 1)">${fill(ANTLER, f)}</g>`).join(''));

const ear = (side, m) => group(`ear-${side}`,
  oval(62 * m, -142, 27, c.cocoa.shade, 14, -18 * m) + oval(60 * m, -144, 17, c.cocoa.light, 7, -18 * m));

const mouths = () =>
  group('mouth smile', art.smile(-2, -78, 42)) +
  group('mouth oh', oval(-2, -68, 11, c.ink.shade, 13) + oval(-2, -62, 6, c.coral.base, 5)) +
  group('mouth laugh', art.smile(-2, -82, 58, { open: true })) +
  group('mouth grit', `<rect x="-26" y="-80" width="48" height="19" rx="9" fill="${c.ink.shade}"/><path d="M-21-71H17" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M-12-79V-62M-2-79V-62M8-79V-62" stroke="${c.ink.shade}" stroke-width="2.5"/>`);

const eyes = () =>
  group('eyes open', art.eyes(-2, -142, 52, 12)) +
  group('eyes happy', art.eyes(-2, -140, 54, 13, { happy: true })) +
  group('eyes wide', art.eyes(-2, -142, 54, 17, { white: true })) +
  group('eyes dizzy', [-28, 24].map(x => line(`M${x} -142q6-6 7 2q-2 10-11 7q-9-6-3-17q11-10 20 2q5 14-6 23`, c.ink.base, 4)).join(''));

const face = () =>
  fill('M-48-150C-48-192 48-192 48-150C52-120 66-104 66-78C66-44 36-30 0-30C-36-30-66-44-66-78C-66-104-52-120-48-150Z', c.cocoa.shade) +
  fill('M-48-152C-48-190 40-192 42-152C44-122 56-106 56-82C56-50 30-40-4-40C-38-40-66-50-66-80C-66-104-52-120-48-152Z', c.cocoa.base) +
  fill('M-42-158C-40-180-14-186 4-184C-14-176-28-168-32-150Z', c.cocoa.light, 'opacity=".5"') +
  fill('M-62-86C-62-122 58-122 58-86C60-50 34-40-2-40C-38-40-64-50-62-86Z', mix(c.cocoa.light, c.cocoa.base, 0.35)) +
  fill('M-62-88C-62-122 50-122 50-90C50-58 28-48-6-48C-40-48-62-58-62-88Z', c.cocoa.light) +
  oval(-24, -99, 9, c.cocoa.shade, 11) + oval(20, -99, 9, c.cocoa.shade, 11);

const brows = () => group('brow-left', line('M-40-163q16-11 28-4', c.cocoa.shade, 7)) + group('brow-right', line('M36-163q-14-11-28-4', c.cocoa.shade, 7));
const tuft = () => fill('M-14-176C-34-206-6-216 0-196C6-222 34-208 16-176Z', c.cocoa.shade) + fill('M-10-180C-24-202-8-208-1-190Z', c.cocoa.base);

const shoulders = () =>
  oval(0, -66, 104, c.cocoa.shade, 58) + oval(-6, -70, 98, c.cocoa.base, 52) +
  oval(-92, -72, 30, c.cocoa.base) + oval(92, -72, 30, c.cocoa.shade) + oval(-98, -82, 15, c.cocoa.light, 11);

export const moose = pattern => shoulders() + group('head',
  antler('left', -1) + antler('right', 1) + ear('left', -1) + ear('right', 1) + face() + mouths() + eyes() + brows() + tuft() + group('cap', cap(pattern)));

export const capAlone = pattern => cap(pattern);

const feet = () => [1, -1].map(m => `<g transform="scale(${m} 1)">` +
  fill('M-84 40q-26 10-20 30q22 8 34-8l4-20Z', c.sun.shade) + fill('M-86 42q-18 9-14 22q14 2 22-8Z', c.sun.base) + '</g>').join('');

export const tub = dot => feet() + cut('tub', TUB, c.snow.shade,
  fill('M-120-46H96C92 8 60 36 30 38H-62C-90 30-116 10-120-46Z', '#fff') +
  [[-78, -10], [-40, 6], [0, 11], [40, 6], [78, -10]].map(([x, y], i) => oval(x, y, i % 2 ? 15 : 11, dot)).join('') +
  fill('M92-46H122V60H20C70 50 90 10 92-46Z', '#8FA6CC', 'opacity=".22"')) +
  line('M-122-51H122', c.snow.shade, 22) + line('M-124-54H116', '#fff', 16) +
  line('M118-56C118-104 150-112 158-84', c.sun.shade, 14) + line('M116-58C116-102 146-110 155-90', c.sun.base, 6);

export const bell = () => oval(158, -40, 8, c.sun.shade) +
  fill('M136-50q4-36 22-36t22 36q4 8-22 8t-22-8Z', c.sun.shade) + fill('M137-51q4-34 20-34q9 2 12 34q-20 6-32 0Z', c.sun.base) +
  fill('M144-56q2-18 11-22q-3 10-3 22Z', c.sun.light);

// The long bath brush: his paddle, and his pointer. It hangs down from its grip at 0,0.
export const brush = () => line('M0-34V112', c.tangerine.shade, 15) + line('M-2-34V110', c.tangerine.base, 9) + oval(0, -36, 10, c.tangerine.shade) + oval(0, -36, 4, c.ink.light) +
  fill('M-20 104H20Q30 104 29 118L26 146Q24 156 0 156Q-24 156-26 146L-29 118Q-30 104-20 104Z', c.tangerine.shade) +
  fill('M-20 104H12Q18 126 12 152Q-22 154-26 146L-29 118Q-30 104-20 104Z', c.tangerine.base) +
  line('M-23 158V172M-11 160V176M0 160V177M11 160V176M23 158V172', '#fff', 9);

// A cloven hoof with a cuff of fur; it points up, away from its arm.
export const hoof = () => fill('M-17 10C-22-8-18-24-9-25C-4-25-1-20 0-14C1-20 4-25 9-25C18-24 22-8 17 10Z', mix(c.cocoa.shade, c.ink.base, 0.45)) +
  fill('M-16 6C-19-8-16-20-10-22C-6-20-5-6-6 6Z', c.cocoa.shade) + oval(0, 11, 20, c.cocoa.base, 10) + oval(-5, 8, 11, c.cocoa.light, 4);

// The two fish that fled into the tub: only their eyes look over the rim.
export const stowaways = () => [[-46, 0], [40, 1]].map(([x, i]) =>
  `<g transform="translate(${x} -60)">${fill('M-30 14C-30-26 30-26 30 14Z', c.tangerine.shade)}${fill('M-30 14C-30-24 22-26 24 14Z', c.tangerine.base)}${fill('M-6-14Q0-34 14-26Q8-20 10-14Z', c.tangerine.shade)}${art.eyes(0, -2, 26, 8, { white: true, look: [i ? 0.6 : -0.4, -0.6] })}</g>`).join('');
