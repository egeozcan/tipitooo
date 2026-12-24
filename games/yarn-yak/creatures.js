// The knitted creatures as pictures. Coordinates are those of SHAPES: the middle of the frame is 0,0.
import { SHAPES, outline, blobs, ellipse } from './shapes.js';

const CREAM = '#FFF4DE';
const NAVY = '#2B2350';

const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, stroke, width, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const mirror = svg => `<g transform="scale(-1 1)">${svg}</g>`;
const both = svg => svg + mirror(svg);
// A shape cut from two sheets of paper: the lower one peeps out at the lower right.
const cut = (d, base, shade, dx = 5, dy = 6) => path(d, shade) + path(d, base, `transform="translate(${-dx} ${-dy})"`);
const puffy = (x, y, rx, ry, base, shade) => oval(x, y, rx, ry, shade) + oval(x - rx * 0.05, y - ry * 0.07, rx * 0.93, ry * 0.9, base);
const nose = (x, y, rx, ry, fill = NAVY) => oval(x, y, rx, ry, fill) + oval(x - rx * 0.3, y - ry * 0.35, rx * 0.34, ry * 0.26, '#fff', 'opacity=".75"');
const cheek = (x, y, c, r = 28) => oval(x, y, r, r * 0.68, c.light, 'opacity=".7"');
const rope = (d, wide, c) => line(d, c.shade, wide) + line(d, c.base, wide * 0.66, `transform="translate(${-wide * 0.07} ${-wide * 0.09})"`);

// Each part pops out round its own anchor `at`. The first one is the clue that shows beside the eyes in
// the dark: `clue` = where it hangs below them, and its size there.
const PARTS = {
  duck: ({ c, sun, tangerine }) => [
    { at: [-212, -146], clue: [150, 208, 0.9], svg:
      path('M-214-150C-262-148-290-138-316-132C-318-112-276-96-206-108Z', sun.shade) +
      path('M-212-172C-262-176-286-154-326-150C-346-146-342-126-322-126C-276-126-240-124-206-122Z', sun.base) +
      path('M-214-168C-256-170-282-150-318-146C-280-150-246-152-212-150Z', sun.light) + oval(-262, -152, 6, 4, sun.shade) },
    { at: [-90, -112], svg: cheek(-84, -108, c) },
    { at: [20, 30], svg:
      cut('M0 6C44-54 178-50 236 26C226 40 212 44 204 42C208 66 192 82 172 78C172 100 152 114 130 106C64 120 6 80 0 6Z', c.light, c.shade, 6, 8) +
      line('M60 34C96 62 140 60 176 36M56 62C78 82 106 86 132 78', c.shade, 9, 'opacity=".55"') },
    { at: [286, -76], back: true, svg: rope('M268-66C330-86 372-140 346-184C326-212 288-196 296-168', 36, c) },
    { at: [0, 232], back: true, svg: [-60, 84].map(x =>
      `<g transform="translate(${x} 0)">${path('M-10 214L-52 268Q-34 284-14 272Q2 288 20 272Q40 280 46 262L16 214Z', tangerine.shade)}${path('M-10 214L-52 262Q-34 276-14 264Q2 280 20 264Q38 272 42 256L12 214Z', tangerine.base)}</g>`).join('') },
  ],

  owl: ({ c, sun, tangerine }) => [
    { at: [0, -36], clue: [0, 74, 1.1], svg: path('M-30-52Q0-72 30-52Q24-10 0 12Q-24-10-30-52Z', sun.base) + path('M4-64Q20-62 30-52Q24-10 0 12Q10-24 4-64Z', sun.shade) },
    { at: [0, -70], first: true, svg: both(oval(78, -66, 100, 100, c.shade) + oval(78, -70, 90, 90, CREAM) +
      line('M22-128C40-146 116-148 134-128', c.light, 10, 'opacity=".9"')) },
    { at: [0, 130], first: true, svg: oval(0, 134, 120, 96, c.light) +
      [[-52, 98], [0, 98], [52, 98], [-26, 134], [26, 134], [0, 170], [-52, 170], [52, 170]].map(([x, y]) => line(`M${x - 15} ${y - 6}Q${x} ${y + 14} ${x + 15} ${y - 6}`, c.shade, 8, 'opacity=".7"')).join('') },
    { at: [0, 0], svg: both(path('M-214-44C-296 30-290 146-214 208C-170 150-166 34-214-44Z', c.shade) + path('M-218-30C-284 40-282 132-222 186C-190 132-188 40-218-30Z', c.base) +
      line('M-246 74C-232 86-222 86-208 76M-244 116C-232 126-222 126-210 118', c.shade, 8)) },
    { at: [0, 240], svg: both([-22, 0, 22].map(d => oval(66 + d, 246, 14, 22, tangerine.shade) + oval(64 + d, 243, 11, 17, tangerine.base)).join('')) },
  ],

  frog: ({ c }) => [
    { at: [0, 10], clue: [0, 42, 0.42], svg: line('M-150-20Q0 80 150-20', NAVY, 15) + line('M-168-28Q-156-10-140-14M168-28Q156-10 140-14', NAVY, 11) },
    { at: [0, 130], first: true, svg: path('M-168 206C-176 104-84 70 0 70C84 70 176 104 168 206C96 226-96 226-168 206Z', c.light) },
    { at: [0, -10], svg: both(cheek(206, 18, c, 34) + oval(20, -62, 7, 5, NAVY, 'opacity=".7"')) },
    { at: [0, 200], svg: both(
      path('M-256 176C-300 168-316 214-284 216C-300 236-262 250-248 234C-236 254-200 246-206 226C-170 222-176 176-214 176Z', c.shade) +
      path('M-256 172C-296 164-310 206-280 208C-292 226-260 240-248 224C-236 242-206 234-212 216C-180 212-184 172-214 172Z', c.base) +
      path('M-90 214C-124 206-136 242-108 244C-116 262-84 270-74 256C-62 270-34 260-42 242C-14 238-24 204-52 214Z', c.shade) +
      path('M-90 210C-120 202-130 234-104 236C-110 252-82 260-74 246C-62 260-40 250-48 234C-22 230-30 202-52 210Z', c.base)) },
  ],

  fox: ({ c, mix }) => [
    { at: [0, 130], clue: [0, -70, 1], svg: nose(0, 128, 38, 28) + line('M0 154V172M-40 178Q-18 202 0 174Q18 202 40 178', NAVY, 9) },
    { at: [0, 130], first: true, svg:
      path('M-235 30Q-90 20 0 130Q90 20 235 30Q180 190 0 255Q-180 190-235 30Z', '#fff') +
      path('M235 30Q180 190 0 255Q-36 246-72 228Q108 186 198 33Q214 30 235 30Z', '#DDE6F5') },
    { at: [0, -190], svg: both(path('M-186-222C-194-176-190-138-176-104C-150-136-122-152-96-162C-120-186-150-208-186-222Z', c.shade, `stroke="${c.shade}" stroke-width="14" stroke-linejoin="round"`) +
      path('M-180-206C-184-170-182-146-174-124C-152-146-132-156-112-164C-130-180-152-196-180-206Z', mix(c.light, '#fff', 0.35))) },
  ],

  mouse: ({ c, berry, mix }) => [
    { at: [0, 60], clue: [0, 6, 0.72], svg:
      both(line('M-66 58L-204 30M-68 74L-214 80M-64 90L-196 128', NAVY, 7, 'opacity=".55"')) + nose(0, 60, 32, 24, berry.base) },
    { at: [0, 100], svg: path('M-15 104H15V130Q15 142 0 142Q-15 142-15 130Z', '#DDE6F5') + path('M-15 104H9V128Q9 138-3 138Q-15 138-15 128Z', '#fff') + line('M-52 90Q-26 112 0 90Q26 112 52 90', NAVY, 9) },
    { at: [0, -190], svg: both(oval(-219, -199, 80, 80, c.shade, 'opacity=".55"') + oval(-223, -195, 74, 74, mix(berry.light, '#fff', 0.25))) },
    { at: [0, 200], first: true, svg: oval(0, 208, 116, 54, c.light) },
    { at: [0, 196], svg: both(puffy(-150, 200, 30, 24, c.light, c.shade)) },
  ],

  monkey: ({ c, sand, coral }) => [
    { at: [0, 66], clue: [0, -14, 0.9], svg: line('M-72 50Q0 124 72 50', NAVY, 13) + line('M-84 48Q-76 40-68 46M84 48Q76 40 68 46', NAVY, 9) },
    { at: [0, 0], first: true, svg:
      path('M0-120C60-190 190-170 180-60C190 40 150 130 0 130C-150 130-190 40-180-60C-190-170-60-190 0-120Z', sand.shade) +
      path('M0-112C56-176 176-160 168-62C178 30 140 116-4 118C-142 118-180 32-172-62C-180-160-56-176 0-112Z', sand.base) },
    { at: [0, -60], svg: both(oval(-268, -58, 50, 52, sand.shade) + oval(-271, -61, 44, 46, sand.base)) },
    { at: [0, 0], svg: both(oval(14, 8, 7, 9, sand.shade) + oval(116, 8, 30, 20, coral.base, 'opacity=".4"')) },
    { at: [0, -280], svg: rope('M-10-276C-24-330 34-352 44-318C48-300 26-294 22-308', 24, c) },
  ],

  cat: ({ c, berry, mix }) => [
    { at: [-155, 14], clue: [155, 34, 1], svg:
      line('M-100 6L10-10M-100 20L16 26M-210 6L-318-10M-210 20L-322 26', NAVY, 7, 'opacity=".5"') +
      path('M-178 0Q-155-12-132 0Q-138 20-155 24Q-172 20-178 0Z', berry.base) + line('M-155 24V36M-200 34Q-178 64-155 36Q-132 64-110 34', NAVY, 9) },
    { at: [-155, 24], first: true, svg: oval(-155, 34, 92, 58, mix(c.light, '#fff', 0.35)) },
    { at: [-155, -190], svg: path('M-276-196Q-282-152-262-122Q-232-144-206-150Q-232-180-276-196Z', mix(berry.light, '#fff', 0.2)) + path('M-42-196Q-36-152-56-122Q-84-144-110-150Q-84-180-42-196Z', mix(berry.light, '#fff', 0.2)) },
    { at: [200, -40], svg: line('M96-66Q112-22 98 24M178-86Q200-34 184 20M262-52Q282-8 268 40', c.shade, 26) },
    { at: [-120, 262], svg: [-206, -76].map(x => puffy(x, 264, 58, 36, c.light, c.shade) + line(`M${x - 16} 262V280M${x + 14} 262V280`, c.shade, 7)).join('') },
    { at: [292, 120], back: true, name: 'tail', svg: rope('M290 130C430 80 410-140 316-170', 66, c) + line('M362-136C348-152 334-162 316-170', c.light, 42, 'transform="translate(-5 -6)"') },
  ],

  bear: ({ c, sand, mix }) => [
    { at: [0, -90], clue: [0, 158, 0.85], svg: nose(0, -98, 38, 27) + line('M0-72V-56M-40-54Q-20-30 0-54Q20-30 40-54', NAVY, 9) },
    { at: [0, -70], first: true, svg: puffy(0, -66, 86, 62, CREAM, sand.shade) },
    { at: [0, -230], svg: both(oval(-190, -238, 42, 42, c.shade, 'opacity=".6"') + oval(-193, -235, 37, 37, mix(c.light, '#fff', 0.3))) },
    { at: [0, 130], first: true, svg: oval(0, 122, 156, 124, c.light) },
    { at: [0, 270], svg: both(oval(-178, 262, 62, 44, mix(c.light, '#fff', 0.3)) + [[-214, 222], [-178, 210], [-142, 222]].map(([x, y]) => oval(x, y, 15, 14, mix(c.light, '#fff', 0.3))).join('')) },
    { at: [-262, 20], name: 'arm-l', svg: rope('M-268 26C-262 92-216 126-160 122', 74, c) },
    { at: [262, 20], name: 'arm-r', svg: rope('M268 26C262 92 216 126 160 122', 74, c) },
  ],

  dino: ({ c, sun }) => [
    { at: [-262, -160], head: true, clue: [262, 227, 0.75], svg: line('M-332-172Q-268-122-200-164', NAVY, 12) + oval(-318, -206, 6, 5, NAVY, 'opacity=".6"') },
    { at: [-196, -168], head: true, svg: cheek(-184, -174, c, 24) },
    { at: [40, -120], back: true, svg: [[-98, -222], [-34, -152], [42, -140], [128, -164], [210, -150]].map(([x, y]) =>
      oval(x, y, 36, 36, sun.shade) + oval(x - 3, y - 4, 31, 31, sun.base) + oval(x - 10, y - 14, 9, 7, sun.light)).join('') },
    { at: [40, 140], first: true, svg: path('M-108 168C-104 84 120 60 198 150C184 186 132 200 104 216H-70C-94 206-106 192-108 168Z', c.light) },
    { at: [0, 270], svg: [-110, 110].map(x => [-34, 0, 34].map(d => oval(x + d - 4, 284, 13, 12, c.light)).join('')).join('') },
  ],
};

// Twins are two balls of the same wool, each round its own middle.
const TWIN_PARTS = {
  bunnies: ({ c, berry, mix }) => [
    { at: [0, 26], clue: [0, 40, 0.9], svg: path('M-14 48H14V70Q14 82 0 82Q-14 82-14 70Z', '#fff') + line('M-34 40Q-17 56 0 40Q17 56 34 40', NAVY, 8) + path('M-18 16Q0 8 18 16Q14 34 0 36Q-14 34-18 16Z', berry.base) },
    { at: [0, -120], back: true, svg: both(`<g transform="translate(48 -196) rotate(9)">${oval(0, 0, 42, 108, c.shade)}${oval(-4, -6, 36, 98, c.base)}${oval(-3, 6, 18, 70, mix(berry.light, '#fff', 0.2))}</g>`) },
    { at: [0, 90], first: true, svg: oval(-4, 116, 76, 34, c.light) },
    { at: [0, 150], svg: both(puffy(-62, 148, 44, 28, c.light, c.shade)) },
  ],
  piglets: ({ c, mix }) => [
    { at: [0, 30], clue: [0, 46, 0.85], svg: puffy(0, 30, 54, 38, mix(c.light, '#fff', 0.2), c.shade) + both(oval(17, 28, 7, 11, c.shade)) },
    { at: [0, 78], svg: line('M-26 86Q0 106 26 86', NAVY, 8) + both(cheek(92, 40, c, 22)) },
    { at: [0, -120], svg: both(`<g transform="translate(-92 -126)">${path('M-52-46C-20-62 40-40 48 4C24 26-6 40-30 50C-52 22-62-14-52-46Z', c.shade)}${path('M-50-44C-20-58 34-38 42 2C6-4-18 14-30 44C-50 18-58-14-50-44Z', c.light)}</g>`) },
    { at: [0, 150], svg: both(path('M-88 134H-36V160Q-36 170-46 170H-78Q-88 170-88 160Z', c.shade) + path('M-84 134H-44V156Q-44 163-52 163H-76Q-84 163-84 156Z', c.light)) },
  ],
  elephants: ({ c, mix }) => [
    { at: [0, 20], clue: [0, 64, 0.62], svg: rope('M0 12C2 62-6 98 22 112C44 120 58 104 54 88', 52, c) + line('M-16 48Q0 56 16 48M-16 76Q0 84 14 76', c.shade, 7) },
    { at: [0, 40], svg: both(cheek(84, 32, c, 22)) },
    { at: [0, -30], back: true, svg: both(oval(-150, -34, 84, 98, c.shade) + oval(-155, -40, 76, 88, c.base) + oval(-158, -34, 50, 62, mix(c.light, '#fff', 0.15))) },
    { at: [0, 150], svg: both(puffy(-64, 144, 42, 30, c.light, c.shade)) },
  ],
};
const TWIN_FACE = [0, -20, 90, 20];
const TWIN_BALL = { p: [], b: [], bl: [[0, 0, 132, 132]] };

// Where the light from the top left catches the wool.
const SHINE = {
  duck: 'M-224-184C-214-228-182-254-146-258', owl: 'M-214-150C-218-110-222-80-222-50', frog: 'M-188-186C-186-216-166-238-138-244',
  fox: 'M-196-196C-206-150-214-90-222-30', mouse: 'M-330-222C-326-268-292-304-246-312', monkey: 'M-206-170C-160-226-100-256-40-266',
  cat: 'M-300-150C-308-100-314-40-312 10', bear: 'M-112-268C-70-281-26-287 16-287', dino: 'M-320-216C-314-248-284-268-250-270', twin: 'M-126-50C-108-96-70-122-30-128',
};

const TWINS = ['bunnies', 'piglets', 'elephants'];
export const isTwins = kind => TWINS.includes(kind);
export const shapeOf = kind => SHAPES[isTwins(kind) ? 'twins' : kind];

const tints = (kit, colour) => ({ ...kit.color, c: kit.color[colour], mix: kit.mix });

// The knitted body at any moment of the puff: k swells it, `yarn` is how thick its rim has grown.
export function wool(kit, colour, shape, { k = 1, yarn = 56, fill = 1, shine = '' } = {}) {
  const c = kit.color[colour];
  const d = (shape.p.length ? outline(shape, k) : '');
  const thin = yarn * 0.64;
  const layer = (paint, width, size, more = '') =>
    `<g fill="${paint}" stroke="${paint}" stroke-width="${width}" stroke-linejoin="round" ${more}>${d ? `<path d="${d}" fill-opacity="${fill}"/>` : ''}${k > 0.05 ? `<path d="${blobs(shape, k, size)}"/>` : ''}</g>`;
  const shift = `transform="translate(${(-9 * yarn / 56).toFixed(1)} ${(-11 * yarn / 56).toFixed(1)})"`;
  return layer(c.shade, yarn, 1) + layer(c.base, thin, 0.93, shift) +
    (fill > 0.5 ? layer(`url(#yarn-yak-knit-${colour})`, thin, 0.93, shift) : '') +
    (shine ? line(shine, c.light, 22, 'opacity=".75"') : '');
}

export const knitDefs = kit => ['tangerine', 'lagoon', 'berry', 'lime'].map(name => {
  const c = kit.color[name];
  const v = (paint, dx, dy) => `<path d="M${2 + dx} ${3 + dy}Q${10 + dx} ${8 + dy} ${15 + dx} ${20 + dy}M${28 + dx} ${3 + dy}Q${20 + dx} ${8 + dy} ${15 + dx} ${20 + dy}" fill="none" stroke="${paint}" stroke-width="6" stroke-linecap="round"/>`;
  return `<pattern id="yarn-yak-knit-${name}" width="30" height="24" patternUnits="userSpaceOnUse"><g opacity=".2">${v(c.shade, 0, 0)}${v(c.shade, 0, 24)}${v(c.shade, 0, -24)}</g></pattern>`;
}).join('');

const partSvg = p => `<g class="part" data-x="${p.at[0]}" data-y="${p.at[1]}" ${p.name ? `data-name="${p.name}"` : ''} ${p.head ? 'data-head=""' : ''}>${p.svg}</g>`;
const partsSvg = list => [...list.filter(p => p.first), ...list.filter(p => !p.first)].map(partSvg).join('');

// Markup for one body with everything on it. `eyes` is an empty group the living creature fills.
function figure(kit, colour, shape, parts, face, shine) {
  const [x, y] = face;
  return `<g class="behind">${partsSvg(parts.filter(p => p.back))}</g><g class="wool">${wool(kit, colour, shape, { shine })}</g>` +
    `<g class="parts">${partsSvg(parts.filter(p => !p.back))}</g><g class="eyes" transform="translate(${x} ${y})"></g>`;
}

export function creatureSvg(kit, kind, colour) {
  const t = tints(kit, colour);
  if (!isTwins(kind)) return `<g class="who">${figure(kit, colour, SHAPES[kind], PARTS[kind](t), SHAPES[kind].face, SHINE[kind])}</g>`;
  return [-1, 1].map(side => `<g class="who" transform="translate(${side * 160} 0)">${twinSvg(kit, kind, colour)}</g>`).join('');
}
const twinSvg = (kit, kind, colour) => figure(kit, colour, TWIN_BALL, TWIN_PARTS[kind](tints(kit, colour)), TWIN_FACE, SHINE.twin);

// The famous long tails: how wide, and what they look like once they are wound up behind their owner.
export const TAILS = { fox: { width: 56, rings: true }, mouse: { width: 26 }, monkey: { width: 40 } };

export function coilSvg(kit, kind, colour) {
  const c = kit.color[colour];
  const { width, rings } = TAILS[kind];
  const w = width * 1.5;
  const d = 'M150 150C250 236 372 190 356 76C344-8 236 0 246 74C250 104 284 104 290 82';
  return rope(d, w, c) + (rings ? line(d, c.light, w * 0.6, `stroke-dasharray="30 74" transform="translate(-4 -5)" style="stroke-linecap:butt"`) + line('M262 96C276 104 288 98 290 82', '#fff', w * 0.62) : '');
}

export const faceOf = kind => (isTwins(kind) ? TWIN_FACE : SHAPES[kind].face);
export const shineOf = kind => SHINE[isTwins(kind) ? 'twin' : kind];

// The one piece of the face that shows up early, placed to hang below eyes at 0,0.
export function clueSvg(kit, kind, colour) {
  const list = (TWIN_PARTS[kind] || PARTS[kind])(tints(kit, colour));
  const [dx, dy, size] = list[0].clue;
  // Dark lines would drown in the night, so there it shines like a grin without a cat.
  const pale = list[0].svg.replaceAll(NAVY, '#E9E3FF');
  return `<g transform="scale(${size}) translate(${dx} ${dy})">${pale}</g>`;
}

export { CREAM, NAVY, path, line, oval, mirror, both, cut, puffy, rope, ellipse };
