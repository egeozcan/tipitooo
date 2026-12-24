// The passengers. All face the viewer, stand with their feet at y = 50, and share the same moving
// parts, so one set of movements fits everybody: .arm-l .arm-r .leg-l .leg-r (each turns around its
// own shoulder or hip), .ears (or feelers), .tail, .face-calm / .face-glee / .face-shy, .flower, .swim
import { box, hull, line, mirrored, oval, paper, part, spot, uid } from './paint.js';

const faces = (kit, { y, gap, r, mouth, white = false, cheek }) => {
  const { art, color } = kit;
  const at = (w, dy) => line(`M${-w} ${mouth + dy}Q0 ${mouth + dy + w * 0.95} ${w} ${mouth + dy}`, white ? '#fff' : color.ink.base, 3.6);
  return part('face-calm', art.eyes(0, y, gap, r, { white }) + at(6.5, 0)) +
    part('face-glee', art.eyes(0, y, gap, r, { white, happy: true }).replaceAll(color.ink.base, white ? '#ffffff' : color.ink.base) +
      `<path d="M-10 ${mouth - 2}Q0 ${mouth + 2} 10 ${mouth - 2}Q9 ${mouth + 14} 0 ${mouth + 14}Q-9 ${mouth + 14}-10 ${mouth - 2}Z" fill="${color.ink.shade}"/><ellipse cx="0" cy="${mouth + 10}" rx="5" ry="3" fill="${color.coral.base}"/>`, { hidden: true }) +
    part('face-shy', art.eyes(0, y, gap, r, { white, asleep: true }).replaceAll(color.ink.base, white ? '#ffffff' : color.ink.base) + line(`M-7 ${mouth + 3}Q-3 ${mouth - 2} 0 ${mouth + 2}Q3 ${mouth + 6} 7 ${mouth + 1}`, white ? '#fff' : color.ink.base, 3.6), { hidden: true }) +
    art.cheeks(0, y + r * 1.9, gap + cheek, r * 1.15);
};

const swimRing = part('swim',
  line('M-50 24Q0 40 50 24', '#fff', 6, 'opacity=".95"') + line('M-64 31Q-58 39-46 43M64 31Q58 39 46 43', '#fff', 5, 'opacity=".7"'), { hidden: true });

const flower = (kit, y) => part('flower', Array.from({ length: 5 }, (_, i) =>
  `<ellipse cx="0" cy="-9" rx="6.5" ry="9" fill="${i % 2 ? kit.color.berry.light : kit.mix(kit.color.berry.light, '#ffffff', 0.35)}" transform="rotate(${i * 72})"/>`).join('') + spot(0, 0, 5.5, 5.5, kit.color.sun.base), { at: [15, y], hidden: true });

const scarf = (kit, y, w, tone) => paper(`M${-w} ${y - 6}Q0 ${y + 6} ${w} ${y - 6}V${y + 5}Q0 ${y + 17} ${-w} ${y + 5}Z`, tone, { dx: -2, dy: -4 }) +
  paper(`M${w * 0.3} ${y + 4}L${w * 0.95} ${y + 3}L${w * 1.1} ${y + 31}L${w * 0.45} ${y + 32}Z`, tone, { dx: -3, dy: -2 }) +
  line(`M${w * 0.52} ${y + 24}L${w * 1.04} ${y + 23}`, '#fff', 3.5, 'opacity=".8"');

const shadow = '<ellipse class="ground" cx="0" cy="52" rx="38" ry="8" fill="#2B2350" opacity=".14"/>';

function mouse(kit, scarfed) {
  const { color, mix } = kit;
  const fur = { base: color.stone.light, shade: mix(color.stone.light, color.stone.base, 0.75), light: '#eef1f8' };
  const pink = mix(color.coral.light, '#ffffff', 0.35);
  const limb = d => line(d, fur.shade, 10);
  const ear = side => paper(oval(33 * side, -35, 26, 27), fur, { dx: -4, dy: -5 }) + spot(33 * side - 1, -33, 16, 17, pink);
  return part('tail', line('M8 34C40 50 58 34 50 10', fur.shade, 7) + line('M51 13C50 2 48 -6 42 -13', '#fff', 10) + line('M51.5 9L51 6M49-1L48-4', color.coral.base, 10), { at: [0, 0] }) +
    part('leg-l', limb('M0 0V9') + paper(oval(-2, 13, 12, 7), { base: pink, shade: color.coral.light }, { dx: -2, dy: -3 }), { at: [-13, 37] }) +
    part('leg-r', limb('M0 0V9') + paper(oval(2, 13, 12, 7), { base: pink, shade: color.coral.light }, { dx: -2, dy: -3 }), { at: [13, 37] }) +
    paper(hull(mirrored([[0, 2], [20, 8], [28, 26], [18, 43], [0, 46]])), fur, { dx: -4, dy: -5 }) + spot(-1, 29, 14, 13, '#fff', 'opacity=".75"') +
    part('arm-l', limb('M0 0V15') + spot(0, 17, 6.5, 6.5, pink), { at: [-21, 15] }) + part('arm-r', limb('M0 0V15') + spot(0, 17, 6.5, 6.5, pink), { at: [21, 15] }) +
    part('ears', ear(-1) + ear(1), { at: [0, 0] }) +
    paper(hull(mirrored([[0, -42], [24, -36], [35, -14], [25, 6], [0, 13]])), fur, { dx: -4, dy: -6, light: 'M-26-14C-24-28-12-36-2-37C-12-30-18-22-19-10Z' }) +
    faces(kit, { y: -14, gap: 32, r: 6, mouth: 3, cheek: 14 }) + spot(0, -5, 6.5, 5, color.berry.base) + spot(-2, -6.5, 2, 1.4, '#fff') +
    line('M-25-3L-40-6M-25 2L-39 4M25-3L40-6M25 2L39 4', fur.shade, 2.2) +
    (scarfed ? scarf(kit, 13, 25, color.leaf) : '') + flower(kit, -44);
}

function beetle(kit, scarfed) {
  const { color, mix } = kit;
  const shell = color.grape, skin = { base: mix(color.ink.light, color.grape.shade, 0.35), shade: color.ink.base, light: color.ink.light };
  const boot = side => `<g transform="scale(${side} 1)">${line('M0-8V6', skin.shade, 7) + paper('M-7 0H7V9C15 9 18 14 17 20H-9C-10 12-8 8-7 0Z', color.coral, { dx: -2, dy: -3 }) + line('M-8 20H16', color.cocoa.shade, 4) + line('M-5 3H5', '#fff', 4)}</g>`;
  const boots = xs => xs.map(x => `<g transform="translate(${x} 0)">${boot(x < 0 ? -1 : 1)}</g>`).join('');
  const feeler = side => line(`M${8 * side}-30C${12 * side}-50 ${24 * side}-58 ${34 * side}-54`, skin.shade, 5) + spot(35 * side, -54, 7, 7, color.sun.base);
  return part('ears', feeler(-1) + feeler(1)) +
    part('leg-l', boots([-31, 13]), { at: [0, 31] }) + part('leg-r', boots([-9, 35]), { at: [0, 31] }) +
    part('arm-l', line('M0 0V16', skin.shade, 8) + spot(0, 18, 6.5, 6.5, '#fff'), { at: [-36, 2] }) + part('arm-r', line('M0 0V16', skin.shade, 8) + spot(0, 18, 6.5, 6.5, '#fff'), { at: [36, 2] }) +
    paper(hull(mirrored([[0, -47], [28, -39], [43, -12], [39, 14], [18, 27], [0, 28]])), shell, {
      dx: -6, dy: -7, light: 'M-37-4C-34-26-18-38-4-39C-18-30-27-18-28 0Z',
      inside: line('M0-46V-20', shell.shade, 4) + [[-25, -20, 8], [24, -21, 8], [-36, 6, 6], [36, 6, 6], [13, -36, 5], [-12, -37, 5]].map(([x, y, r]) => spot(x, y, r, r, color.sun.base)).join(''),
    }) +
    paper(hull(mirrored([[0, -27], [22, -22], [30, -2], [20, 19], [0, 25]])), skin, { dx: -4, dy: -5 }) +
    faces(kit, { y: -7, gap: 28, r: 8.5, mouth: 8, white: true, cheek: 12 }) +
    (scarfed ? scarf(kit, 20, 27, color.sun) : '') + flower(kit, -42);
}

function rabbit(kit, scarfed) {
  const { color, mix } = kit;
  const fur = { base: mix(color.sand.light, color.sand.base, 0.3), shade: color.sand.shade, light: '#fff' };
  const limb = d => line(d, fur.shade, 11);
  const earShape = paper(hull([[-9, 4], [-13, -26], [-8, -50], [2, -57], [11, -48], [13, -24], [9, 4]]), fur, { dx: -3 , dy: -3 }) + paper(hull([[-4, -2], [-7, -25], [-3, -42], [2, -46], [7, -40], [7, -22], [4, -2]]), { base: color.coral.light, shade: color.coral.light });
  const umbrella = part('umbrella', line('M0 0V-108C0-112 0-112 0-112', color.cocoa.base, 5) + line('M0 2C0 12 11 12 11 4', color.cocoa.base, 5) +
    paper('M-36-98C-32-126-12-134 0-134C12-134 32-126 36-98C30-105 20-105 12-98C7-104-7-104-12-98C-20-105-30-105-36-98Z', color.sun, { dx: -4, dy: -4, inside: line('M-12-98C-12-116-6-128 0-134M12-98C12-116 6-128 0-134', color.sun.shade, 3) }) + spot(0, -136, 4, 4, color.cocoa.base), { at: [0, 19] });
  return part('leg-l', paper(oval(-4, 7, 17, 9), fur, { dx: -3, dy: -4 }), { at: [-13, 39] }) + part('leg-r', paper(oval(4, 7, 17, 9), fur, { dx: -3, dy: -4 }), { at: [13, 39] }) +
    spot(26, 30, 11, 11, '#fff') +
    paper(hull(mirrored([[0, 4], [21, 10], [29, 28], [19, 44], [0, 47]])), fur, { dx: -4, dy: -5 }) + spot(-1, 31, 15, 13, '#fff', 'opacity=".8"') +
    part('ears', part('ear-l', earShape, { at: [-13, -26], turn: -9 }) + part('ear-r', earShape, { at: [13, -26], turn: 10 })) +
    paper(hull(mirrored([[0, -36], [22, -31], [34, -11], [26, 8], [0, 15]])), fur, { dx: -4, dy: -6 }) +
    faces(kit, { y: -11, gap: 34, r: 6.5, mouth: 4, cheek: 14 }) + `<path d="M-6-4Q0-7 6-4Q4 3 0 3Q-4 3-6-4Z" fill="${color.coral.base}"/>` +
    `<rect x="-5" y="7.5" width="10" height="7" rx="2" fill="#fff"/><path d="M0 8V14" stroke="${fur.shade}" stroke-width="1.6"/>` +
    (scarfed ? scarf(kit, 15, 25, color.lagoon) : '') +
    part('arm-l', limb('M0 0V15') + spot(0, 17, 7, 7, fur.base), { at: [-22, 17] }) +
    part('umbrella-side', umbrella, { at: [31, 6] }) +
    part('arm-r', limb('M0 0V15') + spot(0, 17, 7, 7, fur.base), { at: [22, 17] }) + flower(kit, -34);
}

const DRAW = { mouse, beetle, rabbit };
export const KINDS = Object.keys(DRAW);
// While swimming, everything below the waterline is cut away by the clip named in data-water.
export const animal = (kit, kind, { scarfed = false } = {}) => {
  const water = uid();
  return `<clipPath id="${water}"><path d="M-150-250H150V25Q0 42-150 25Z"/></clipPath>` + part('ground-shadow', shadow) +
    `<g class="whole" data-water="${water}">${DRAW[kind](kit, scarfed)}</g>${swimRing}`;
};

// --- the toad: always sleepy, always looking for somewhere soft ---

const TOAD = mirrored([[0, -44], [14, -44], [22, -48], [36, -46], [43, -28], [54, -2], [58, 26], [40, 40], [0, 42]]);

export const toad = kit => {
  const { color, art, mix } = kit;
  const skin = { base: color.lime.shade, shade: mix(color.lime.shade, color.leaf.shade, 0.65), light: color.lime.base };
  const belly = color.lime.light;
  const lid = (side, open) => spot(27 * side, -33, 13, 13, open ? '#fff' : skin.light) +
    (open ? spot(27 * side, -29, 7, 7, color.ink.base) + `<path d="M${27 * side - 14}-32A14 14 0 0 1 ${27 * side + 14}-32Z" fill="${skin.light}"/>` : line(`M${27 * side - 11}-32Q${27 * side}-24 ${27 * side + 11}-32`, color.ink.base, 4));
  return part('ground-shadow', '<ellipse cx="0" cy="42" rx="62" ry="10" fill="#2B2350" opacity=".14"/>') +
    paper(oval(-44, 36, 22, 10), skin, { dx: -3, dy: -4 }) + paper(oval(44, 36, 22, 10), skin, { dx: -3, dy: -4 }) +
    paper(hull(TOAD, 0.9), skin, { dx: -6, dy: -8, light: 'M-50 2C-48-14-42-22-34-24C-40-12-42-2-42 12Z' }) +
    `<path d="M-34 14Q0 4 34 14Q36 38 0 39Q-36 38-34 14Z" fill="${belly}" opacity=".85"/>` +
    [[-40, 8, 4], [-34, 20, 3], [41, 4, 4], [36, 17, 3], [44, 16, 2.5]].map(([x, y, r]) => spot(x, y, r, r, skin.shade)).join('') +
    part('asleep', lid(-1, false) + lid(1, false) + line('M-24-4Q0 8 24-4', color.ink.base, 4.5)) +
    part('sit', lid(-1, true) + lid(1, true) + line('M-28-6Q0 6 28-6', color.ink.base, 4.5), { hidden: true }) +
    part('yawn', lid(-1, false) + lid(1, false) + `<path d="M-30-12Q0-20 30-12Q34 32 0 33Q-34 32-30-12Z" fill="${color.ink.shade}"/><path d="M-20 24Q0 6 20 24Q10 32 0 32Q-10 32-20 24Z" fill="${color.coral.base}"/>`, { hidden: true }) +
    part('peek', lid(-1, false) + lid(1, true) + line('M-24-4Q0 8 24-4', color.ink.base, 4.5), { hidden: true }) +
    art.cheeks(0, -9, 84, 9) +
    part('nightcap', paper('M-32-38C-26-66 6-74 24-60C40-66 58-54 62-38C52-46 44-46 36-38C20-34-12-34-32-38Z', color.grape, { dx: -4, dy: -5, inside: [[-10, -54], [12, -60], [36, -54]].map(([x, y]) => `<path d="${art.starPath(5)}" transform="translate(${x} ${y})" fill="${color.sun.light}"/>`).join('') }) +
      paper(box(-35, -47, 72, 12, 6), { base: '#fff', shade: color.snow.shade }, { dx: 0, dy: -4 }) + paper(oval(63, -34, 9, 9), { base: '#fff', shade: color.snow.shade }, { dx: -2, dy: -3 })) +
    part('arm', line('M0 0H34', skin.shade, 20) + line('M0-2H32', skin.light, 15) +
      paper('M28-15C40-22 56-18 58-9L84-10C97-10 97 8 84 8L60 9C58 20 40 22 28 14C22 6 22-6 28-15Z', { base: skin.light, shade: skin.shade }, { dx: -2, dy: -4 }) + line('M36 3H50M37 10H48', skin.shade, 3.5), { at: [46, 6], hidden: true });
};
