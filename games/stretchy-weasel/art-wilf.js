// Wilf the weasel: an eager head, a hat that never sits straight, and a bottom with a mind of its own.
import { box, hull, line, mirrored, oval, paper, part, spot } from './paint.js';

const furTone = ({ color, mix }) => ({
  base: mix(color.cocoa.base, color.tangerine.base, 0.45),
  shade: mix(color.cocoa.shade, color.tangerine.shade, 0.35),
  light: mix(color.cocoa.light, color.tangerine.light, 0.5),
});
const creamTone = ({ color, mix }) => ({ base: color.sand.light, shade: mix(color.sand.light, color.sand.shade, 0.55), light: '#ffffff' });

// --- the head. The origin is the tip of his nose: that is the handle. ---

const HEAD = mirrored([[0, -106], [46, -102], [78, -80], [88, -46], [94, -22], [108, -10], [89, -5], [98, 13], [72, 22], [42, 42], [0, 50]]);
// The pale lower half is what makes him a weasel and not a bear.
const PALE = mirrored([[0, -40], [22, -30], [44, -16], [70, -20], [96, -22], [130, 0], [110, 40], [60, 80], [0, 90]]);
const MUZZLE = mirrored([[0, -30], [28, -26], [50, -8], [54, 18], [38, 46], [0, 58]]);

const ear = (kit, side) => {
  const fur = furTone(kit);
  return paper(oval(68 * side, -86, 23, 22), fur, { dx: -4, dy: -5 }) + spot(68 * side + (side < 0 ? 2 : -2), -83, 12, 12, kit.mix(kit.color.coral.light, fur.base, 0.35));
};

const paw = (kit, side) => {
  const fur = furTone(kit);
  return paper(oval(0, 0, 21, 16), fur, { dx: -3, dy: -4 }) +
    line(`M${-7 * side} 6V12M${3 * side} 7V13`, fur.shade, 4);
};

// Dot eyes can't squint at a nose, so for a boop he gets round white ones.
const crossedEyes = kit => [-1, 1].map(side =>
  `${spot(side * 34, -52, 21, 22, '#fff')}${spot(side * 34 - side * 9, -45, 10, 11, kit.color.ink.base)}${spot(side * 34 - side * 9 - 3, -49, 3.4, 3.4, '#fff')}`).join('');

const starryEyes = kit => kit.art.eyes(0, -52, 80, 18) + [-1, 1].map(side => line(`M${side * 28} -84Q${side * 42} -92 ${side * 54} -82`, furTone(kit).shade, 6)).join('');

const mouths = kit => {
  const { color } = kit;
  const dark = color.ink.base;
  return part('m-smile', line('M-20 37Q-10 48 0 39Q10 48 20 37', dark, 5.5)) +
    part('m-o', spot(0, 45, 9, 10, color.ink.shade) + spot(0, 49, 5, 4, color.coral.base), { hidden: true }) +
    part('m-open', `<path d="M-27 35Q0 43 27 35Q27 66 0 67Q-27 66-27 35Z" fill="${color.ink.shade}"/><path d="M-15 59Q0 46 15 59Q8 67 0 67Q-8 67-15 59Z" fill="${color.coral.base}"/>`, { hidden: true }) +
    part('m-tongue', line('M-20 37Q-10 48 0 39Q10 48 20 37', dark, 5.5) + `<path d="M-1 42Q-3 64 8 65Q19 64 17 42Q8 46-1 42Z" fill="${color.coral.base}"/><path d="M8 47V56" stroke="${color.coral.shade}" stroke-width="3" stroke-linecap="round"/>`, { hidden: true }) +
    part('m-yawn', `<path d="M-24 36Q0 28 24 36Q32 74 0 78Q-32 74-24 36Z" fill="${color.ink.shade}"/><path d="M-16 68Q0 50 16 68Q8 77 0 77Q-8 77-16 68Z" fill="${color.coral.base}"/>`, { hidden: true });
};

const nose = ({ color }) => {
  const d = hull(mirrored([[0, -26], [22, -26], [37, -10], [28, 12], [10, 27], [0, 29]]));
  return paper(d, color.berry, { dx: -4, dy: -6 }) + `<ellipse cx="-13" cy="-12" rx="11" ry="6.5" fill="#fff" opacity=".85" transform="rotate(-24 -13 -12)"/><circle cx="4" cy="-17" r="3" fill="#fff" opacity=".7"/>`;
};

export const wilfHead = kit => {
  const { art, color } = kit;
  const fur = furTone(kit), cream = creamTone(kit);
  return part('head', [
    part('paw-l', paw(kit, -1), { at: [-80, 38] }), part('paw-r', paw(kit, 1), { at: [80, 38] }),
    ear(kit, -1), ear(kit, 1),
    paper(hull(HEAD), fur, {
      dx: -7, dy: -9, light: 'M-72-60C-62-86-36-98-10-98C-32-90-52-76-62-52Z',
      inside: `<path d="${hull(PALE)}" fill="${cream.shade}"/><path d="${hull(PALE)}" fill="${cream.base}" transform="translate(-9 -7)"/>`,
    }),
    paper(hull(MUZZLE), { ...cream, base: '#fffaf0' }, { dx: -4, dy: -6 }),
    part('brows', spot(-38, -80, 13, 7, cream.base, 'transform="rotate(-14 -38 -80)" opacity=".85"') + spot(38, -80, 13, 7, cream.base, 'transform="rotate(14 38 -80)" opacity=".85"')),
    art.cheeks(0, -2, 146, 16),
    part('eyes', [
      part('e-dot', art.eyes(0, -52, 78, 14)),
      part('e-wide', starryEyes(kit), { hidden: true }),
      part('e-cross', crossedEyes(kit), { hidden: true }),
      part('e-happy', art.eyes(0, -50, 78, 15, { happy: true }), { hidden: true }),
      part('e-shut', art.eyes(0, -52, 78, 15, { asleep: true }), { hidden: true }),
    ].join('')),
    mouths(kit),
    part('nose', nose(kit)),
    part('slap', part('', paw(kit, 1), { at: [30, -72], scale: 1.5 }), { hidden: true }),
    line('M-30 14H-32M-34 24H-36M30 14H32M34 24H36', color.sand.shade, 4),
  ].join(''));
};

// --- the hat ---

export const wilfHat = (kit, jumper) => {
  const dome = 'M-70 30C-76-34-42-60 0-60C42-60 76-34 70 30Z';
  const tone = { base: jumper.main, shade: jumper.mainShade, light: jumper.mainLight };
  const band = `<path d="M-90-4Q0-34 90-4V18Q0-12-90 18Z" fill="${jumper.stripe}"/><path d="M-60-44Q0-66 60-44V-30Q0-50-60-30Z" fill="${jumper.stripe}"/>`;
  const ribs = Array.from({ length: 8 }, (_, i) => `M${-63 + i * 18} 26V52`).join('');
  return part('bobble', paper(kit.art.leafy(30, 9), { base: jumper.stripe, shade: jumper.stripeShade, light: '#fff' }, { dx: -4, dy: -5 }), { at: [0, -72] }) +
    paper(dome, tone, { dx: -8, dy: -6, inside: band, light: 'M-56 6C-54-26-38-44-18-50C-34-36-42-16-42 8Z', lightness: 0.5 }) +
    `<path d="M22-58C54-50 74-26 70 30H48C54-8 46-40 22-58Z" fill="${jumper.mainShade}" opacity=".2"/>` +
    paper(box(-82, 18, 164, 40, 18), tone, { dx: -3, dy: -6 }) + line(ribs, jumper.mainShade, 5, 'opacity=".6"');
};

// --- the bottom. The origin is the start of his body. ---

const RUMP = [[0, -62], [34, -60], [62, -38], [76, -6], [92, 10], [72, 18], [82, 36], [58, 42], [30, 58], [0, 60], [-30, 58], [-58, 44], [-84, 40], [-70, 20], [-90, 8], [-76, -10], [-60, -40], [-32, -60]];

const foot = kit => {
  const fur = furTone(kit);
  const { color } = kit;
  return paper(oval(0, 0, 26, 24), fur, { dx: -4, dy: -5 }) + spot(0, 5, 14, 11, color.coral.light) +
    [-14, -5, 5, 14].map((x, i) => spot(x, i % 3 ? -13 : -8, 4.2, 4.6, color.coral.light)).join('');
};

const tailUp = kit => {
  const fur = furTone(kit), dark = kit.color.ink;
  const d = 'M-15 6C-26-40-24-80-8-116C-2-130 12-128 16-114C30-78 26-36 16 6Z';
  return paper(d, fur, { dx: -5, dy: 0, inside: `<path d="M-40-84L-20-74L-10-86L2-74L14-86L26-74L50-84V-150H-40Z" fill="${dark.light}"/><path d="M8-140C26-110 24-90 20-70L50-70V-150Z" fill="${dark.base}" opacity=".5"/>` });
};

const quiltTone = ({ color }) => color.lagoon;
const patches = ({ color }, cells) => cells.map(([x, y, w, h], i) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${[color.sun.base, color.sun.light, color.lagoon.light][i % 3]}"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity=".7"/>`).join('');

const cape = kit => paper('M-40-58C-72-34-104 24-118 76C-100 88-84 74-70 84C-52 96-40 80-22 90C-8 96 8 96 22 90C40 80 52 96 70 84C84 74 100 88 118 76C104 24 72-34 40-58C16-70-16-70-40-58Z',
  quiltTone(kit), { dx: -7, dy: -6, inside: patches(kit, [[-104, 26, 36, 36], [66, 26, 36, 36], [-66, -26, 34, 34], [32, -26, 34, 34], [-18, 52, 36, 36]]) });

const pillow = (kit, w = 150) => {
  const { color } = kit;
  const tone = { base: '#fff', shade: color.snow.shade, light: '#fff' };
  const h = w * 0.36, x = w / 2;
  return paper(`M${-x} ${-h / 2}Q${-x + 14} ${-h * 0.32} ${-x + 26} ${-h * 0.5}Q0 ${-h * 0.72} ${x - 26} ${-h * 0.5}Q${x - 14} ${-h * 0.32} ${x} ${-h / 2}Q${x - 10} 0 ${x} ${h / 2}Q${x - 14} ${h * 0.34} ${x - 26} ${h * 0.5}Q0 ${h * 0.72} ${-x + 26} ${h * 0.5}Q${-x + 14} ${h * 0.34} ${-x} ${h / 2}Q${-x + 10} 0 ${-x} ${-h / 2}Z`, tone, { dx: -3, dy: -7 }) +
    line(`M${-x + 24} ${h * 0.18}Q${-x + 40} 0 ${-x + 34} ${-h * 0.2}M${x - 24} ${h * 0.12}Q${x - 38} 0 ${x - 32} ${-h * 0.16}`, color.stone.light, 4);
};

// --- the bed, seen from the side: headboard with a carved tail, mattress, footboard ---

export const bedFrame = (kit, { squeaky = false } = {}) => {
  const { color } = kit;
  const wood = color.cocoa;
  const legs = [[-100, 0], [92, 0]].map(([x]) => part('leg', paper(box(-9, -4, 18, squeaky ? 40 : 34, 7), wood, { dx: -4, dy: -2 }) + spot(0, squeaky ? 36 : 30, 12, 7, wood.shade), { at: [x, 58] })).join('');
  return legs +
    paper('M-116 66V-40C-116-78-104-92-92-92C-80-92-70-78-70-40V66Z', wood, { dx: -5, dy: -5, light: 'M-110-36C-109-64-102-82-93-84C-100-70-102-52-102-30Z' }) +
    line('M-92 20C-104-6-98-34-90-52C-84-66-76-58-82-46', wood.shade, 9) + line('M-94 17C-105-8-100-36-92-54', wood.light, 3) +
    paper(box(-84, 12, 182, 52, 12), { base: '#fff', shade: color.snow.shade, light: '#fff' }, { dx: 0, dy: -8 }) +
    paper(box(-90, 44, 192, 26, 9), wood, { dx: -3, dy: -7 });
};
export const bedFoot = kit => paper('M88 72V8C88-14 96-22 104-22C112-22 120-14 120 8V72Z', kit.color.cocoa, { dx: -4, dy: -5, light: 'M92 10C92-6 98-14 103-15C99-6 99 4 99 14Z' });

const QUILT_SHUT = 'M-46 8C-48-30-26-66 24-70C76-74 104-44 104-8C106 14 108 30 106 52C92 62 78 50 62 58C44 66 30 54 14 60C-4 66-18 54-34 58C-44 46-46 26-46 8Z';
const sleepingUnderQuilt = kit => {
  const fur = furTone(kit), { color } = kit;
  const dark = color.ink;
  return part('pillowed', pillow(kit, 92), { at: [-52, 2], turn: -8 }) +
    part('limp-tail', paper('M-28 14C-56 18-84 10-88-12C-90-32-66-38-56-24C-50-14-62-8-68-14C-66 0-48-2-28-10Z', fur, { dx: -3, dy: -5, inside: `<path d="M-100-50H-50L-58-20L-66-26L-72-14L-82-20L-100-14Z" fill="${dark.light}"/>` })) +
    part('twitch', part('', foot(kit), { scale: 0.86 }), { at: [84, 56], turn: 24 }) +
    part('quilt', paper(QUILT_SHUT, quiltTone(kit), {
      dx: -7, dy: -9, light: 'M-34-8C-32-38-8-58 22-61C2-48-14-30-18-2Z', lightness: 0.6,
      inside: patches(kit, [[-30, -34, 36, 36], [14, -50, 36, 36], [58, -34, 36, 36], [-8, 8, 36, 36], [40, 6, 36, 36]]),
    }) + line('M-40-4C-46 14-45 34-37 50', color.snow.shade, 17) + line('M-42-6C-48 12-47 32-39 48', '#fff', 14));
};

// --- things that come along from the bedroom ---

const lamp = ({ color }) =>
  `<circle class="glow" cx="0" cy="-32" r="62" fill="${color.sun.light}" opacity=".45"/>` + line('M0 8V-20', color.cocoa.base, 7) + paper(box(-18, 4, 36, 12, 6), color.cocoa, { dx: -2, dy: -4 }) +
  paper('M-17-52H17L32-16H-32Z', color.sun, { dx: -5, dy: -3 });
const alarmClock = ({ color }) =>
  spot(-18, -42, 14, 11, color.coral.shade, 'transform="rotate(-30 -18 -42)"') + spot(18, -42, 14, 11, color.coral.shade, 'transform="rotate(30 18 -42)"') + line('M-16 10L-22 18M16 10L22 18', color.ink.light, 7) +
  paper(oval(0, -12, 31, 31), color.coral, { dx: -4, dy: -5 }) + spot(0, -12, 22, 22, '#fff') + line('M0-12V-26M0-12L9-6', color.ink.base, 5);
const fishBowl = ({ color, art }) =>
  `<circle cx="0" cy="-14" r="38" fill="${color.lagoon.light}" opacity=".75"/><path d="M-37-20Q0-10 37-20A38 38 0 0 1-37-20Z" fill="${color.ocean.light}" opacity=".9"/>` +
  part('fish', paper(oval(0, 0, 16, 12), color.tangerine, { dx: -3, dy: -3 }) + `<path d="M13 0L27-10V10Z" fill="${color.tangerine.shade}"/>` + spot(-6, -3, 7, 7, '#fff') + spot(-7, -3, 3.4, 3.4, color.ink.base) + line('M-13-3H2', color.ink.base, 2.5), { at: [0, -6] }) +
  line('M-24-32Q-14-44-2-44', '#fff', 5, 'opacity=".8"') + spot(0, -50, 24, 5, '#fff', 'opacity=".7"');

export const BEDSIDE = ['lamp', 'clock', 'bowl'];
const bedside = kit => part('lamp', lamp(kit), { hidden: true }) + part('clock', alarmClock(kit), { hidden: true }) + part('bowl', fishBowl(kit), { hidden: true });

const guest = kit => { // the toad, asleep on the pillow
  const { color, art } = kit;
  return paper('M-34 14C-38-14-20-30 0-30C20-30 38-14 34 14Z', { base: color.lime.base, shade: color.lime.shade, light: color.lime.light }, { dx: -4, dy: -5 }) +
    art.eyes(0, -16, 32, 8, { asleep: true }) + line('M-12 0Q0 7 12 0', color.ink.base, 4) +
    paper('M-24-26C-14-56 18-60 36-38C40-30 46-24 52-26C44-14 32-18 28-24C14-32-8-32-24-26Z', color.grape, { dx: -3, dy: -4 }) + spot(53, -24, 8, 8, '#fff');
};

export const wilfBottom = kit => {
  const fur = furTone(kit);
  const awake = [
    part('cape', cape(kit), { hidden: true }),
    part('bed', bedFrame(kit, { squeaky: true }) + part('', pillow(kit, 84), { at: [-58, 4], turn: -6 }) + part('toad', guest(kit), { at: [-68, -14], hidden: true }) + part('thing', bedside(kit), { at: [100, -34] }), { at: [0, 26], scale: 1.12, hidden: true }),
    part('pillow', pillow(kit, 170), { at: [0, 62], hidden: true }),
    part('body', [
      part('tail', tailUp(kit), { at: [0, -44] }),
      paper(hull(RUMP, 0.9), fur, { dx: -8, dy: -10, light: 'M-58-14C-54-38-34-52-12-54C-28-42-40-26-42-6Z', lightness: 0.65 }),
      line('M0-18C5-6 5 8 0 22', fur.shade, 6), line('M-14-40L-6-50M14-40L6-50', fur.shade, 5, 'opacity=".5"'),
      part('foot-l', foot(kit), { at: [-44, 60] }), part('foot-r', foot(kit), { at: [44, 60] }),
    ].join('')),
    part('coverlet', paper('M-96 30C-60 12 60 12 100 30C112 50 108 74 100 92C80 100 64 88 44 96C24 102 8 90-12 96C-36 102-50 88-72 94C-88 94-98 74-96 30Z', quiltTone(kit), { dx: -6, dy: -8, inside: patches(kit, [[-84, 36, 36, 36], [-34, 34, 36, 36], [16, 34, 36, 36], [64, 38, 32, 34]]) }), { hidden: true }),
  ].join('');
  return part('asleep', sleepingUnderQuilt(kit)) + part('awake', part('spin', awake), { hidden: true });
};
