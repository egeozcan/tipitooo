// Everything that flaps and therefore signs up as a goose. About 140 units across, faces in the middle.
// Parts with a class are moved by recruits.js.
import { group, paper, snowOf, stroke } from './art-base.js';

const fixed = n => n.toFixed(1);

export const bow = ({ color }, size = 1) => `<g transform="scale(${size})">
  <path d="M-3 0C-14 -16 -28 -14 -29 -7C-30 0 -30 8 -26 11C-20 15 -10 10 -3 2Z" fill="${color.coral.base}"/>
  <path d="M3 0C14 -16 28 -14 29 -7C30 0 30 8 26 11C20 15 10 10 3 2Z" fill="${color.coral.shade}"/>
  <path d="M-7 -4C-14 -10 -21 -11 -24 -7C-18 -7 -12 -4 -7 -1Z" fill="${color.coral.light}"/>
  <path d="M-7 -7C-2 -10 4 -9 7 -6C9 -1 8 5 5 7C1 9 -5 8 -7 5C-9 1 -9 -4 -7 -7Z" fill="${color.coral.base}"/><path d="M-5 -5C-2 -7 1 -7 3 -5C0 -4 -3 -3 -5 0Z" fill="${color.coral.light}"/></g>`;

// Folded from orange paper and held on by elastic.
export const paperBeak = ({ color }) => `
  ${stroke('M-10 2C-22 0 -32 -2 -42 -9', color.sun.light, 3.4)}
  <path d="M-12 4C2 8 22 10 34 7C35 17 18 23 2 20C-8 18 -13 12 -12 4Z" fill="${color.tangerine.shade}"/>
  <path d="M-15 -4C-16 -15 -2 -17 12 -13C24 -9 36 -3 42 1C48 6 45 13 36 12C20 13 2 12 -9 9C-14 7 -15 2 -15 -4Z" fill="${color.tangerine.base}"/>
  <path d="M-11 -5C-10 -12 0 -12 10 -9C20 -6 28 -2 34 2C20 0 4 -1 -11 1Z" fill="${color.tangerine.light}"/>
  ${stroke('M12 -4l5 2', color.tangerine.shade, 3.4)}`;

// What a member wears: its bow, and the paper beak that hides until it snaps on.
const wears = (kit, { beak, neck }) =>
  `<g transform="translate(${neck})">${group('bow', bow(kit, 0.85), 'display="none"')}</g>
   <g transform="translate(${beak}) scale(.92)">${group('beak', paperBeak(kit), 'display="none"')}</g>`;

const recruit = (kit, markup, places) => `<g class="flip"><g class="body">${markup}</g>${wears(kit, places)}</g>`;

function umbrella(kit) {
  const { color, art } = kit;
  const dome = 'M-74 10C-76 -44 -38 -72 0 -72C38 -72 76 -44 74 10Q66 -4 56 9Q44 -8 30 8Q0 -14 -30 8Q-44 -8 -56 9Q-66 -4 -74 10Z';
  return recruit(kit, `
    ${stroke('M0 -4L0 58C0 74 24 74 24 58', color.cocoa.shade, 10)}${stroke('M-1 -4L-1 58C0 71 21 71 23 58', color.cocoa.base, 6)}
    ${group('canopy', `
      <path d="M-4 -84h8l3 16h-14Z" fill="${color.cocoa.base}"/>
      <path d="M-70 8C-40 -14 40 -14 70 8C40 -2 -40 -2 -70 8Z" fill="${color.grape.shade}"/>
      ${paper(dome, { base: color.sun.base, shade: color.sun.shade }, { by: [-4, -7], inside: `
        <path d="M0 -76C-20 -56 -32 -24 -30 12L-56 12C-56 -24 -38 -58 0 -76Z" fill="${color.grape.base}"/>
        <path d="M0 -76C20 -56 32 -24 30 12L56 12C56 -24 38 -58 0 -76Z" fill="${color.grape.base}"/>
        <path d="M22 -62C44 -46 54 -20 54 14L42 14C44 -18 38 -44 22 -62Z" fill="${color.grape.shade}"/>
        <path d="M-60 -18C-54 -40 -38 -56 -18 -64C-32 -50 -42 -36 -46 -16Z" fill="#fff" opacity=".28"/>` })}
      ${art.eyes(0, -28, 34, 9.5)}${art.cheeks(0, -13, 50, 6)}`)}`,
  { beak: '4 -8', neck: '0 16' });
}

const TOWEL_EDGES = [-74, -58, -48, -34, 34, 48, 58, 74];
// The towel is redrawn every frame: a flag of stripes with a wave running through it.
export function towelWave(phase, height) {
  const lift = x => Math.sin(x / 26 + phase) * height * (0.55 + Math.abs(x) / 150);
  const edge = (from, to, y) => [0.25, 0.5, 0.75, 1].map(k => { const x = from + (to - from) * k; return `L${fixed(x)} ${fixed(y + lift(x))}`; }).join('');
  const strip = (a, b, y0, y1) => `M${fixed(a)} ${fixed(y0 + lift(a))}${edge(a, b, y0)}L${fixed(b)} ${fixed(y1 + lift(b))}${edge(b, a, y1)}Z`;
  const fringe = x => [-32, -20, -8, 4, 16, 28].map(y => `M${x} ${fixed(y + 2 + lift(x))}l${x < 0 ? -12 : 12} ${fixed(3 + Math.sin(phase + y) * 3)}`).join('');
  return {
    stripes: TOWEL_EDGES.slice(1).map((b, i) => strip(TOWEL_EDGES[i], b, -42, 36)),
    hem: strip(-74, 74, 30, 42),
    fringe: fringe(-74) + fringe(74),
    face: lift(0),
  };
}

function towel(kit) {
  const { color, art, mix } = kit;
  const wave = towelWave(0, 8);
  const lagoon = i => i % 2 === 0;
  return recruit(kit, `
    <path class="fringe" d="${wave.fringe}" fill="none" stroke="${snowOf(kit).shade}" stroke-width="6" stroke-linecap="round"/>
    <path class="hem" d="${wave.hem}" fill="${color.lagoon.shade}" stroke="${color.lagoon.shade}" stroke-width="6" stroke-linejoin="round"/>
    ${wave.stripes.map((d, i) => `<path class="stripe" d="${d}" fill="${lagoon(i) ? color.lagoon.base : '#fff'}" stroke="${lagoon(i) ? color.lagoon.base : '#fff'}" stroke-width="2" stroke-linejoin="round"/>`).join('')}
    ${group('face', `${art.eyes(0, -10, 36, 10)}${art.cheeks(0, 8, 54, 6.5)}<path d="M-26 -34C-12 -38 10 -38 24 -34" stroke="${mix(color.lagoon.light, '#ffffff', 0.5)}" stroke-width="5" stroke-linecap="round" fill="none"/>`)}`,
  { beak: '6 10', neck: '-4 40' });
}

function book(kit) {
  const { color, art, mix } = kit;
  const leafOf = side => `
    <path d="M0 -44L${side * 70} -44C${side * 78} -44 ${side * 78} 46 ${side * 70} 46L0 46Z" fill="${side < 0 ? color.coral.base : color.coral.shade}"/>
    <path d="M0 -38L${side * 62} -36C${side * 67} -36 ${side * 67} 36 ${side * 62} 36L0 38Z" fill="${color.sand.shade}"/>
    <path d="M0 -40L${side * 60} -39C${side * 64} -39 ${side * 64} 31 ${side * 60} 31L0 33Z" fill="${side < 0 ? color.sand.light : mix(color.sand.light, color.sand.base, 0.45)}"/>`;
  const picture = `<g transform="translate(47 14) scale(.34)">${art.star(34)}</g>`;
  return recruit(kit, `
    ${group('page-left', `${leafOf(-1)}${stroke('M-54 8L-38 9M-54 18L-34 19', color.sand.shade, 4)}${art.eyes(-19, -8, 0, 10)}${art.cheeks(-30, 8, 0, 6)}`)}
    ${group('page-right', `${leafOf(1)}${picture}${art.eyes(19, -8, 0, 10)}${art.cheeks(30, 8, 0, 6)}`)}
    <path d="M-4 -46C-2 -40 2 -40 4 -46L4 48L-4 48Z" fill="${color.coral.shade}"/><path d="M-1.5 -40L1.5 -40L1.5 34L-1.5 34Z" fill="${color.sand.shade}"/>`,
  { beak: '2 14', neck: '0 52' });
}

function sock(kit) {
  const { color, art } = kit;
  const berry = { base: color.berry.base, shade: color.berry.shade };
  const LEG = 'M-36 -62C-14 -68 14 -68 34 -62C36 -38 36 -4 40 20C30 48 -22 54 -40 34C-46 24 -40 -30 -36 -62Z';
  const FOOT = 'M-40 10C-34 -2 20 -6 34 2C48 6 74 6 82 20C90 38 78 56 56 58C28 62 -16 64 -36 52C-48 44 -48 22 -40 10Z';
  return recruit(kit, `<g transform="translate(-8 4)">
    ${group('foot', paper(FOOT, berry, { by: [-4, -7], inside: `
      <path d="M-52 24C-30 14 -14 32 -20 66L-52 66Z" fill="${color.grape.base}"/>
      <path d="M62 -2C48 14 48 40 60 66L98 66L98 -2Z" fill="${color.grape.base}"/><path d="M70 60C82 52 88 36 82 18L98 10V66Z" fill="${color.grape.shade}"/>
      ${stroke('M10 -8C2 16 4 40 12 66M34 -4C26 16 28 40 36 64', color.sun.base, 11)}
      <path d="M-34 20C-30 12 -20 10 -14 12" stroke="${color.grape.light}" stroke-width="5" fill="none" stroke-linecap="round"/>` }))}
    ${paper(LEG, berry, { by: [-4, -6], inside: `
      ${stroke('M-46 -26C-18 -18 14 -18 46 -26M-48 22C-20 32 16 32 46 20', color.sun.base, 13)}
      <path d="M-44 -72L44 -72L42 -46C14 -40 -14 -40 -42 -46Z" fill="${color.grape.base}"/>
      ${stroke('M-26 -62L-27 -50M-13 -63L-13 -48M0 -64L0 -47M13 -63L13 -48M26 -62L27 -50', color.grape.shade, 4)}
      <path d="M-32 -38C-34 -20 -36 0 -37 18" stroke="${color.berry.light}" stroke-width="6" fill="none" stroke-linecap="round"/>` })}
    ${art.eyes(0, -7, 36, 10)}${art.cheeks(0, 9, 52, 6.5)}</g>`,
  { beak: '-6 17', neck: '-8 -36' });
}

function pants(kit) {
  const { color, art } = kit;
  const cloth = snowOf(kit);
  const LEG_L = 'M-54 -40C-30 -44 -8 -44 8 -40C8 -10 4 26 -2 52C-24 62 -56 60 -76 50C-74 20 -66 -12 -54 -40Z';
  const LEG_R = 'M54 -40C30 -44 8 -44 -8 -40C-8 -10 -4 26 2 52C24 62 56 60 76 50C74 20 66 -12 54 -40Z';
  const spots = list => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color.tangerine.base}"/>`).join('');
  return recruit(kit, `
    ${group('leg-right', paper(LEG_R, cloth, { by: [-5, -7], inside: spots([[50, -8, 9], [28, 24, 8], [58, 32, 10], [14, 48, 7], [38, 54, 7]]) }))}
    ${group('leg-left', paper(LEG_L, cloth, { by: [-4, -7], inside: spots([[-48, -8, 9], [-30, 24, 8], [-60, 26, 10], [-14, 46, 8], [-42, 52, 7]]) }))}
    ${paper('M-56 -58C-30 -64 30 -64 56 -58C60 -52 60 -40 57 -35C30 -30 -30 -30 -57 -35C-60 -40 -60 -52 -56 -58Z', color.coral, { by: [-3, -6], inside: stroke('M-46 -53C-26 -57 -4 -58 14 -57', color.coral.light, 5) })}
    ${art.eyes(0, -8, 38, 10)}${art.cheeks(0, 8, 56, 6.5)}`,
  { beak: '2 14', neck: '0 -40' });
}

// Redrawn every frame; x runs from the tip of the diamond backwards.
export function kiteTail(phase, spread) {
  const p = i => ({ x: Math.sin(phase - i * 0.9) * (4 + i * spread), y: 74 + i * 15 });
  const pts = Array.from({ length: 6 }, (_, i) => p(i));
  return { d: `M0 66${pts.map(q => `L${fixed(q.x)} ${fixed(q.y)}`).join('')}`, bows: [pts[1], pts[3], pts[5]] };
}

function kite(kit) {
  const { color, art } = kit;
  const tail = kiteTail(0, 2.4);
  const knots = [color.lagoon.base, color.sun.base, color.grape.base];
  return recruit(kit, `<g transform="translate(0 -16)">
    <path class="kite-string" d="${tail.d}" fill="none" stroke="${color.ink.light}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    ${tail.bows.map((b, i) => `<g class="kite-bow" transform="translate(${fixed(b.x)} ${fixed(b.y)})"><path d="M0 0L-15 -9C-18 -4 -18 4 -15 9ZM0 0L15 -9C18 -4 18 4 15 9Z" fill="${knots[i]}" stroke="${knots[i]}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}
    ${paper('M-5 -78C-2 -82 2 -82 5 -78L62 -8C65 -4 65 0 62 4L5 68C2 72 -2 72 -5 68L-62 4C-65 0 -65 -4 -62 -8Z', color.coral, { by: [0, 0], inside: `
      <path d="M0 -90L80 -2L0 -2Z" fill="${color.sun.base}"/><path d="M0 80L-80 -2L0 -2Z" fill="${color.sun.shade}"/><path d="M0 80L80 -2L0 -2Z" fill="${color.coral.shade}"/>
      <path d="M-8 -66C-24 -46 -38 -28 -50 -12L-38 -12C-26 -28 -16 -44 -6 -58Z" fill="${color.coral.light}"/>` })}
    ${stroke('M0 -76L0 66M-60 -2L60 -2', color.cocoa.shade, 3.5, 'opacity=".55"')}
    ${art.eyes(0, -14, 38, 10.5)}${art.cheeks(0, 3, 56, 6.5)}</g>`,
  { beak: '4 -2', neck: '0 58' });
}

export function streamers(phase, spread) {
  return [-19, -6, 7, 19].map((y, i) => {
    const wave = k => Math.sin(phase - k * 1.7 + i * 0.5) * (3 + k * spread);
    return `M-58 ${y}C-70 ${fixed(y + wave(1))} -82 ${fixed(y * 1.2 + wave(2))} -98 ${fixed(y * 1.4 + wave(3))}`;
  });
}

function fish(kit) {
  const { color, art } = kit;
  const ribbons = [color.lagoon.base, color.sun.base, color.coral.base, color.lagoon.shade];
  const TUBE = 'M54 -42C26 -48 -14 -38 -38 -13C-46 -18 -56 -28 -66 -30C-70 -14 -66 14 -66 30C-56 28 -46 18 -38 13C-14 38 26 48 54 42Z';
  const scales = [[-22, -7], [-22, 11], [-8, -20], [-8, 1], [-8, 21], [6, 12], [6, 33]]
    .map(([x, y]) => `<path d="M${x + 9} ${y - 10}C${x - 5} ${y - 10} ${x - 5} ${y + 10} ${x + 9} ${y + 10}" fill="none" stroke="${color.lagoon.base}" stroke-width="5" stroke-linecap="round"/>`).join('');
  return recruit(kit, `
    ${streamers(0, 2.5).map((d, i) => `<path class="streamer" d="${d}" fill="none" stroke="${ribbons[i]}" stroke-width="9" stroke-linecap="round"/>`).join('')}
    ${group('tube', `
      <path d="M-14 -30C-18 -54 0 -66 18 -58C12 -52 16 -46 24 -40Z" fill="${color.lagoon.base}"/><path d="M4 -42C4 -52 8 -58 18 -58C12 -52 16 -46 24 -40Z" fill="${color.lagoon.shade}"/>
      ${paper(TUBE, color.tangerine, { by: [-2, -10], inside: `${scales}<path d="M-20 -28C0 -38 18 -40 38 -38" stroke="${color.tangerine.light}" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${stroke('M-62 -18L-50 -8M-62 0L-50 0M-62 18L-50 8', color.tangerine.shade, 4)}` })}
      ${group('mouth', `<ellipse rx="15" ry="44" fill="${color.lagoon.shade}"/><ellipse cx="-1" cy="-1" rx="13" ry="42" fill="${color.lagoon.light}"/><ellipse cx="1" rx="8.5" ry="35" fill="${color.ink.base}"/><path d="M-6 6C-4 24 0 32 3 34C7 30 9 18 9.5 6C6 14 -2 14 -6 6Z" fill="${color.coral.shade}"/>`, 'transform="translate(56 0)"')}
      ${art.eyes(18, -13, 27, 9.5)}${art.cheeks(16, 5, 0, 7)}`)}`,
  { beak: '38 12', neck: '-38 4' });
}

export const RECRUITS = { umbrella, towel, book, sock, pants, kite, fish };
