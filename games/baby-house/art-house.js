// The baby house. Local units: the ground is y 0 and x 0 is the middle of the door.
// Every part that moves carries a class; rig.js and floors.js do the moving.
import { at, box, clipped, cut, dots, each, fill, line } from './shapes.js';

export const FLOOR = 110;
export const FACE_TOP = -330;
export const roofY = n => FACE_TOP - FLOOR * n;
export const floorMid = i => FACE_TOP - FLOOR * (i - 0.5);
export const atticMid = n => roofY(n) - 52;
export const EYE_X = 104;

export function colourSets({ sun, coral, lagoon, berry, grape, lime, tangerine, sand, ocean, leaf }) {
  return [
    { wall: sun, roof: coral, shutter: lagoon, frame: berry, door: ocean, arms: lagoon },
    { wall: lagoon, roof: grape, shutter: sun, frame: coral, door: coral, arms: berry },
    { wall: lime, roof: tangerine, shutter: grape, frame: berry, door: coral, arms: grape },
    { wall: sand, roof: ocean, shutter: leaf, frame: coral, door: grape, arms: leaf },
  ];
}

export function houseArt(kit, set) {
  const { color, mix } = kit;
  const { sun, coral, berry, cocoa, sand, stone, snow, ink, lagoon, leaf } = color;
  const wall = { base: set.wall.light, shade: mix(set.wall.light, set.wall.shade, 0.42), light: mix(set.wall.light, '#ffffff', 0.45) };
  const brick = (x, y, w = 34) => fill(box(x, y, w, 15, 6), wall.shade, 'opacity=".55"');

  // Blue with cold: see house.chill()
  const chill = d => fill(d, color.ocean.light, 'class="chill" opacity="0"');

  // --- walls ---
  const BASE = 'M-204 0C-213 -100 -213 -230 -207 -332H207C213 -230 213 -100 204 0Z';
  const base = () => cut(BASE, wall, { dx: 34, dy: -6, inner:
      fill('M-196 -314C-150 -322 -60 -322 -20 -316C-90 -300 -170 -290 -186 -210C-200 -240 -202 -290 -196 -314Z', wall.light, 'opacity=".75"') +
      brick(-196, -92) + brick(-178, -72, 26) + brick(150, -112, 30) + brick(166, -92, 32) + brick(-14, -262, 28) + brick(-2, -242, 26) +
      fill('M-230 -26C-120 -34 120 -34 230 -26V10H-230Z', mix(stone.base, set.wall.light, 0.3)) +
      fill(each(9, i => box(-212 + i * 48, -20 + (i % 2) * 3, 40, 16, 7)), mix(stone.light, set.wall.light, 0.35)) + chill('M-230 -340H230V10H-230Z') }) +
    fill(box(-218, -340, 436, 18, 8), mix(set.wall.shade, '#ffffff', 0.12)) + fill(box(-218, -340, 420, 10, 5), wall.light) +
    line('M-160 -104V-112Q-160 -118 -150 -118H-146', ink.light, 7);

  // One grown floor: y 0 is its bottom edge, it is 110 high. Rooms are put into .room for the finale.
  const WINDOW = box(-145, -92, 290, 74, 14);
  function floor(i) {
    const tone = i % 2 ? { base: mix(wall.base, '#ffffff', 0.28), shade: mix(wall.shade, '#ffffff', 0.18) } : wall;
    return cut('M-199 2C-203 -30 -203 -80 -199 -112H199C203 -80 203 -30 199 2Z', tone, { dx: 30, dy: 0, inner:
        fill(box(-190, -100, 30, 12, 5), wall.shade, 'opacity=".5"') + fill(box(158, -30, 28, 12, 5), wall.shade, 'opacity=".6"') + chill('M-210 -120H210V10H-210Z') }) +
      fill(box(-205, -7, 410, 13, 6), mix(set.wall.shade, '#ffffff', 0.12)) + fill(box(-205, -7, 396, 7, 3.5), wall.light) +
      fill(box(-156, -103, 312, 96, 20), set.frame.shade) + fill(box(-156, -103, 306, 90, 19), set.frame.base) +
      clipped(WINDOW, `<g class="room"></g><rect class="dark" x="-150" y="-96" width="300" height="82" fill="${ink.base}" opacity="0"/>` +
        `<g class="glass">${fill('M-150 -96H150V-10H-150Z', mix(color.ocean.light, '#ffffff', 0.35))}` +
        fill('M-150 -96H150V-60C60 -40 -40 -40 -150 -20Z', mix(color.lagoon.light, '#ffffff', 0.55)) +
        fill('M-96 -100H-56L-116 -6H-156ZM-40 -100H-26L-86 -6H-100Z', '#ffffff', 'opacity=".7"') + '</g>') +
      `<g class="bars">${line('M-50 -92V-18M50 -92V-18', set.frame.base, 7, 'stroke-linecap="butt"')}</g>` +
      fill(box(-166, -20, 332, 14, 7), set.frame.shade) + fill(box(-166, -20, 324, 8, 4), set.frame.light);
  }

  // --- the hat of a roof: y 0 is the line where it sits on the walls ---
  const ROOF = 'M-226 14C-244 8 -240 -14 -218 -26C-158 -60 -104 -102 -48 -126Q0 -144 48 -126C104 -102 158 -60 218 -26C240 -14 244 8 226 14C120 2 -120 2 -226 14Z';
  const tile = i => {
    const row = Math.floor(i / 12);
    const [x, y] = [-246 + (i % 12) * 42 + (row % 2) * 21, -106 + row * 32];
    return `M${x - 21} ${y + 6}Q${x - 19} ${y + 24} ${x} ${y + 24}T${x + 21} ${y + 6}`;
  };
  // One tile is missing, or rather mended with wood.
  const tiles = line(each(48, tile), set.roof.shade, 5, 'opacity=".5"') + fill('M-182 -48H-142V-32Q-142 -18 -162 -18T-182 -32Z', cocoa.shade) + line('M-176 -40H-148', cocoa.base, 4);
  const CHIMNEY = 'M110 -76L118 -150H162L172 -40Z';
  const DORMER = 'M-55 -12V-52C-55 -80 -30 -92 0 -92C30 -92 55 -80 55 -52V-12Z';
  function roof() {
    return `<g class="chimney">${cut(CHIMNEY, { base: mix(set.roof.shade, cocoa.base, 0.35), shade: mix(set.roof.shade, cocoa.shade, 0.6) }, { dx: 12, dy: 0 })}` +
        cut(box(108, -166, 64, 22, 8), { base: sand.base, shade: sand.shade }, { dx: 6, dy: 6 }) + '</g>' +
      cut(ROOF, set.roof, { dx: 10, dy: 12, inner: tiles +
        fill('M-196 -36C-150 -62 -106 -96 -56 -118C-20 -132 0 -132 10 -130C-60 -112 -110 -70 -158 -40C-176 -30 -196 -26 -196 -36Z', set.roof.light, 'opacity=".75"') }) +
      fill('M-66 -4V-52C-66 -88 -34 -103 0 -103C34 -103 66 -88 66 -52V-4Z', set.frame.shade) + fill('M-66 -6V-52C-66 -88 -34 -103 0 -103C32 -103 60 -90 62 -54V-6Z', set.frame.base) +
      clipped(DORMER, fill('M-60 -100H60V0H-60Z', mix(ink.base, set.frame.shade, 0.15)) + '<g class="room attic"></g>' + `<rect class="dark" x="-60" y="-100" width="120" height="100" fill="${ink.base}" opacity="0"/>`) +
      line('M-50 -84C-30 -94 30 -94 50 -84', sun.shade, 6) +
      '<g class="sill"></g>' + fill(box(-74, -16, 148, 18, 8), set.frame.shade) + fill(box(-74, -16, 140, 10, 5), set.frame.light) +
      '<g class="roofWorn"></g>';
  }

  // --- the face ---
  const pupil = `<circle r="27" fill="${ink.base}"/><circle cx="-9" cy="-10" r="9.5" fill="#fff"/><circle cx="10" cy="10" r="4" fill="#fff" opacity=".8"/>`;
  const slats = fill('M-95 -168H95V0H-95Z', set.shutter.base) + line(each(12, i => `M-95 ${-14 * i - 1.5}H95`), set.shutter.shade, 3.5) + fill('M-95 -6H95V3H-95Z', set.shutter.light);
  function eye(side) {
    const x = side * EYE_X;
    const id = `baby-house-glass-${side < 0 ? 'l' : 'r'}`;
    return `<g class="eye ${side < 0 ? 'eyeL' : 'eyeR'}">` +
      `<circle cx="${x + 3}" cy="-214" r="69" fill="${set.frame.shade}"/><circle cx="${x}" cy="-218" r="68" fill="${set.frame.base}"/>` +
      line(`M${x - 58} -240A62 62 0 0 1 ${x - 24} -275`, set.frame.light, 6) +
      `<clipPath id="${id}"><circle cx="${x}" cy="-218" r="57"/></clipPath><circle cx="${x}" cy="-218" r="57" fill="#ffffff"/>` +
      `<g clip-path="url(#${id})">${fill(`M${x - 60} -280H${x + 60}V-236C${x + 20} -224 ${x - 20} -224 ${x - 60} -236Z`, snow.shade)}` +
      line(`M${x} -280V-156M${x - 60} -218H${x + 60}`, mix(snow.shade, color.ocean.light, 0.25), 5) +
      `<g class="pupil">${pupil}</g><g class="slats">${slats}</g></g>` +
      `<g class="brow">${cut(box(-74, -15, 148, 30, 13), { base: set.shutter.base, shade: set.shutter.shade }, { dx: 4, dy: 9, inner: fill(box(-64, -12, 96, 7, 3.5), set.shutter.light) })}` +
      `<circle cx="-62" cy="0" r="5" fill="${set.shutter.shade}"/><circle cx="62" cy="0" r="5" fill="${set.shutter.shade}"/></g></g>`;
  }
  const petalAt = i => [12.5 * Math.sin(i * Math.PI * 0.4), -12.5 * Math.cos(i * Math.PI * 0.4)].map(v => v.toFixed(1));
  const blossom = tone => dots(5, petalAt, tone, 21) + `<circle r="7.5" fill="${sun.base}"/><circle cx="-2" cy="-2" r="3" fill="${sun.light}"/>`;
  const petal = set.wall === coral ? coral.light : berry.light;
  const cheek = side => `<g class="cheek ${side < 0 ? 'cheekL' : 'cheekR'}">` +
    each(4, i => at(side * EYE_X - 42 + i * 28, -152, fill('M0 6C-14 -2 -12 -16 0 -22C12 -16 14 -2 0 6Z', i % 2 ? leaf.base : leaf.shade), { rot: -30 + i * 20 })) +
    cut(box(side * EYE_X - 58, -158, 116, 35, 11), { base: cocoa.light, shade: cocoa.base }, { dx: 5, dy: 9, inner: line(`M${side * EYE_X - 44} -140H${side * EYE_X + 40}`, cocoa.base, 4, 'opacity=".5"') }) +
    each(3, i => `<g class="stem">${line('M0 0V-1', leaf.shade, 5)}<g class="blossom">${blossom(i === 1 ? mix(petal, '#ffffff', 0.25) : petal)}</g></g>`) + '</g>';

  const tooth = (x, y, h) => fill(box(x, y, 25, h, 5), '#ffffff') + fill(box(x + 17, y, 8, h, 4), snow.shade);
  const leafArt = fill('M-44 4V-140H44V4Z', set.door.base) + fill('M18 4V-140H44V4Z', set.door.shade) +
    line('M-14 -140V4M14 -140V4', set.door.shade, 3) + `<circle cx="0" cy="-96" r="17" fill="${sun.shade}"/><circle cx="0" cy="-97" r="13" fill="${mix(lagoon.light, '#ffffff', 0.4)}"/>` +
    fill('M-9 -100C-7 -106 -2 -107 2 -107L-8 -94Z', '#ffffff') + `<circle class="knob" cx="25" cy="-54" r="6.5" fill="${sun.base}"/><circle cx="23" cy="-56" r="2.2" fill="${sun.light}"/>`;
  const mouth = () => `<clipPath id="baby-house-mouth"><path class="mouthShape"/></clipPath><path class="mouthShape" fill="${ink.base}"/>` +
    `<g clip-path="url(#baby-house-mouth)"><g class="throat"><ellipse cx="0" cy="-30" rx="70" ry="60" fill="${mix(ink.base, berry.shade, 0.35)}"/></g>` +
    `<g class="hall" display="none"></g><g class="tongueIn"><ellipse rx="46" ry="26" fill="${coral.base}"/><ellipse cx="-6" cy="-7" rx="32" ry="13" fill="${coral.light}"/></g>` +
    `<g class="teethTop">${each(6, i => tooth(-78 + i * 26, -30, 30))}</g><g class="teethLow">${each(6, i => tooth(-78 + i * 26, 0, 30))}</g>` +
    `<g class="leaf">${leafArt}</g></g>` +
    `<path class="mouthShape" fill="none" stroke="${set.frame.shade}" stroke-width="20" stroke-linejoin="round" transform="translate(2 2)"/><path class="mouthShape" fill="none" stroke="${set.frame.base}" stroke-width="17" stroke-linejoin="round"/>` +
    `<path class="lipLight" fill="none" stroke="${set.frame.light}" stroke-width="5" stroke-linecap="round"/>`;

  // The doormat. Flat on the pavement it is a mat; the same cloth curls up when it licks.
  const mat = () => `<g class="mat">${each(8, i => line(`M${-57 + i * 16.4} 36V47`, i % 2 ? coral.base : coral.light, 7))}` +
    cut('M-56 -6H56L66 32Q67 40 58 40H-58Q-67 40 -66 32Z', { base: coral.light, shade: coral.base }, { dx: 5, dy: 6, inner:
      line('M-58 8H58M-62 19H62M-66 30H66', '#ffffff', 5, 'opacity=".75" stroke-linecap="butt"') }) + '</g>' +
    `<g class="lick" display="none"><path class="lickPath" fill="none" stroke="${coral.base}" stroke-width="74" stroke-linecap="round"/><path class="lickPath" fill="none" stroke="${coral.light}" stroke-width="58" stroke-linecap="round" transform="translate(-4 -5)"/><path class="lickPath" fill="none" stroke="${coral.base}" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>`;

  // --- things that appear on the face ---
  const tear = 'M0 -16C5 -7 9 -2 9 4A9 9 0 0 1 -9 4C-9 -2 -5 -7 0 -16Z';
  const ice = { base: mix(color.ocean.light, '#ffffff', 0.6), shade: color.ocean.light };
  const icicle = (x, h, w = 11) => `<g class="icicle" data-x="${x}">${at(x, 0, cut(`M${-w} -4H${w}C${w * 0.8} ${h * 0.4} 3 ${h * 0.8} 0 ${h}C-3 ${h * 0.8} ${-w * 0.8} ${h * 0.4} ${-w} -4Z`, ice, { dx: 4, dy: 0 }))}</g>`;
  const marks = {
    tears: () => [-1, 1].map(s => [0, 1].map(i => `<g class="tear" data-side="${s}" data-lag="${i * 0.5}">${fill(tear, color.ocean.light)}${fill('M-4 0A5 5 0 0 0 -1 8C-5 8 -7 4 -4 0Z', '#ffffff')}</g>`).join('')).join(''),
    moustache: () => `<g class="icicles" transform="translate(0 -121)">${icicle(-34, 26)}${icicle(0, 34, 12)}${icicle(34, 24)}` +
      cut('M-62 2C-66 -10 -46 -16 -34 -10C-22 -18 -8 -14 0 -9C10 -15 24 -18 34 -10C46 -16 66 -10 62 2C52 8 40 2 32 4C22 8 8 2 0 4C-10 8 -22 2 -32 4C-42 2 -52 8 -62 2Z', { base: '#ffffff', shade: snow.shade }, { dx: 2, dy: 4 }) + '</g>',
    // Its curl of smoke, frozen in the cold. The top of the chimney is at 0,0.
    iceBlock: () => `<g opacity=".8">${cut(box(-36, -76, 66, 78, 13), ice, { dx: 7, dy: 6 })}</g>` + line('M-24 -58V-30M-14 -64V-52', '#ffffff', 6),
    icicleOnly: () => icicle(0, 30, 10),
    snowBlob: () => cut('M-50 14C-66 4 -52 -18 -34 -14C-24 -36 20 -38 32 -16C52 -20 66 4 50 14C36 24 -36 24 -50 14Z', { base: '#ffffff', shade: snow.shade }, { dx: 3, dy: 6 }),
    bump: () => cut('M-34 12C-38 -18 -18 -34 0 -34C18 -34 38 -18 34 12C20 18 -20 18 -34 12Z', { base: coral.light, shade: coral.base }, { dx: 4, dy: 8, inner: fill('M-20 -10C-18 -22 -8 -27 0 -27C-6 -20 -10 -14 -11 -4C-17 -2 -20 -4 -20 -10Z', '#ffffff', 'opacity=".7"') }),
    milk: () => cut('M-58 0C-60 -14 -40 -20 -28 -13C-18 -20 -6 -17 0 -11C8 -18 20 -20 28 -13C42 -20 60 -13 58 1C50 11 38 6 30 8C20 13 8 7 0 9C-9 13 -20 7 -30 8C-40 6 -50 11 -58 0Z', { base: '#ffffff', shade: snow.shade }, { dx: 2, dy: 4 }),
    snowCap: () => `<g class="snowCap">${cut('M-232 -6C-240 -26 -214 -32 -196 -46C-150 -74 -104 -112 -52 -136Q0 -156 52 -136C104 -112 150 -74 196 -46C214 -32 240 -26 232 -6C220 6 206 -10 192 -12C176 -14 172 2 156 -6C142 -14 140 -42 122 -46C106 -50 104 -30 90 -40C78 -50 80 -92 60 -108C30 -126 -30 -126 -60 -108C-80 -94 -76 -56 -92 -52C-106 -48 -112 -62 -126 -52C-140 -42 -138 -18 -154 -14C-170 -10 -178 -26 -192 -18C-206 -12 -220 6 -232 -6Z', { base: '#ffffff', shade: snow.shade }, { dx: 4, dy: 9 })}` +
      `${[-176, -120, 116, 180].map((x, i) => at(x, 6, icicle(0, 26 + (i % 2) * 14, 9))).join('')}</g>`,
  };
  return { base, floor, roof, eye, cheek, mouth, mat, marks };
}
