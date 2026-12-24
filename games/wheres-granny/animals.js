// The eight friends who hide in the wood. Every one stands on 0,0 and faces the child.
// `cover` is the part of a disguise that falls away, `hat` the part that lands on its head,
// `behind` and `front` are what sticks out while it hides.
import { dot, group, line, lit, oval, path, put, toneOf } from './paint.js';
import { bush, ladybird, leaf, mushroomCap, mushroomStalk, rock, rockMoss, saplingLeaves } from './scenery.js';

const both = fn => fn(-1) + fn(1);
const mirror = (k, markup) => `<g transform="scale(${k} 1)">${markup}</g>`;

// Rows of round scales from the bottom up, so that every row covers the one below it.
function scales(left, right, top, bottom, r, [a, b], edge) {
  let out = '';
  for (let y = bottom, i = 0; y > top - r; y -= r * 0.95, i++) {
    const from = left - r + (i % 2) * r;
    const n = Math.ceil((right - from) / (2 * r)) + 1;
    out += path(`M${from} ${y}${`a${r} ${r} 0 0 0 ${2 * r} 0`.repeat(n)}v${-r * 1.4}H${from}Z`, i % 2 ? a : b, `stroke="${edge}" stroke-width="3"`);
  }
  return out;
}

function stag(kit, look) {
  const { color: c } = kit;
  const fur = toneOf(kit, c.cocoa.light, 0.22, 0.35);
  const antler = 'M15-146C18-164 38-166 44-190M27-165Q42-162 58-172M38-178Q28-186 26-200';
  return {
    skin: fur, eyes: { y: -118, gap: 48, r: 7.5 }, mouth: { y: -80, w: 20 }, cheeks: { y: -100, gap: 62, r: 9 },
    arm: { x: 32, y: -58, w: 15, r: 10, paw: c.cocoa.shade }, hatAt: { x: 0, y: -146, rot: -8, scale: 0.46 },
    crouch: 50, width: 78,
    body: both(k => path(`M${k * 10}-6h${k * 26}V2q0 6 ${k * -6} 6h${k * -20}Z`, c.cocoa.shade)) +
      lit('M-40-2C-54-42-38-80 0-80S54-42 40-2C28 4-28 4-40-2Z', fur, { shade: 'M16-84C34-50 34-20 10 6H60V-84Z', light: 'M-42-20C-46-46-34-66-20-70C-30-50-32-34-30-14Z' }) + oval(-2, -30, 20, 26, c.sand.light),
    head: both(k => mirror(k, path('M30-132C42-152 68-156 82-146C78-130 56-118 34-120Z', fur.shade) + path('M40-134C50-146 64-148 74-144C68-134 54-128 40-128Z', c.coral.light) + line(antler, c.cocoa.shade, 13) + line(antler, c.cocoa.base, 9))) +
      lit('M-39-136C-34-156 34-156 39-136C43-114 30-106 28-90C26-62-26-62-28-90C-30-106-43-114-39-136Z', fur, { shade: 'M18-160C36-120 20-96 14-58H60V-160Z', light: 'M-34-130C-32-146-14-150-4-149C-20-142-26-130-26-116C-30-118-34-124-34-130Z' }) +
      path('M-28-92C-28-60 28-60 28-92C16-84-16-84-28-92Z', '#fff') + path('M-15-100C-15-108 15-108 15-100C15-89 6-86 0-86S-15-89-15-100Z', c.ink.base) + oval(-5, -101, 4, 2.4, c.ink.light),
    hat: put(0, 0, bush(c, look, { berries: false }), { scale: 0.84 }),
    peek: { y: -48 },
  };
}

function rabbit(kit, look) {
  const { color: c } = kit;
  const pale = { base: c.stone.light, shade: c.stone.base, light: '#EEF1F8' };
  const blades = [[-58, -20, 0.95], [-36, -10, 1.25], [-12, -4, 1.5], [14, 6, 1.42], [38, 12, 1.2], [60, 22, 0.9], [-24, 8, 1.05], [28, -8, 1]];
  const grass = blades.map(([x, r, s], i) => put(x, 2, path('M-13 0C-18-30-10-58 4-74C16-52 18-24 13 0Z', i % 2 ? look.pine.base : look.pine.shade) + path('M-6-4C-10-28-4-46 3-60C4-40 2-20 2-4Z', look.pine.light), { rot: r, scale: s })).join('');
  return {
    skin: pale, eyes: { y: -102, gap: 50, r: 7.5 }, mouth: { y: -82, w: 18 }, cheeks: { y: -86, gap: 62, r: 10 },
    arm: { x: 30, y: -50, w: 15, r: 11, paw: '#EEF1F8' }, hatAt: { x: 0, y: -116, rot: -4, scale: 0.52 },
    crouch: 50, width: 72,
    body: both(k => path(`M${k * 4} 2C${k * 2}-14 ${k * 44}-16 ${k * 48} 2Q${k * 46} 8 ${k * 40} 8H${k * 10}Q${k * 4} 8 ${k * 4} 2Z`, '#EEF1F8')) +
      lit('M-38-2C-50-36-36-70 0-70S50-36 38-2C28 4-28 4-38-2Z', pale, { shade: 'M14-74C32-44 32-16 10 6H60V-74Z', light: 'M-40-18C-42-40-32-56-20-60C-28-44-30-30-28-12Z' }) + oval(-1, -26, 19, 23, '#fff'),
    head: path('M-32-108C-48-146-46-186-28-190C-10-186-6-146-10-112Z', pale.base) + path('M-26-114C-36-144-34-172-26-176C-16-170-14-142-16-116Z', c.coral.light) +
      path('M10-112C6-142 12-166 32-174C52-180 74-166 74-144C74-136 66-134 62-140C56-150 46-150 42-140C38-130 36-118 34-108Z', pale.shade) + path('M16-112C12-140 20-160 34-166C40-168 46-166 48-160C38-158 32-148 30-136C28-126 28-118 28-110Z', c.coral.light) +
      lit('M-46-94C-46-128 46-128 46-94C46-66 28-58 0-58S-46-66-46-94Z', pale, { shade: 'M22-124C40-96 30-68 0-54H60V-124Z', light: 'M-40-94C-40-112-22-118-8-119C-22-110-30-100-30-86C-34-84-40-88-40-94Z' }) +
      oval(-11, -80, 13, 10, '#fff') + oval(11, -80, 13, 10, '#fff') + path('M-7-92C-7-97 7-97 7-92C7-87 2-85 0-85S-7-87-7-92Z', c.berry.base) +
      group('teeth', path('M-9-74H9V-62Q9-58 5-58H-5Q-9-58-9-62Z', '#fff') + line('M0-73V-60', c.stone.light, 2.5)),
    hat: grass,
    peek: { y: -44 },
  };
}

function fox(kit, look) {
  const { color: c } = kit;
  const tail = 'M8-6C38-14 34-44 46-70C54-92 78-104 90-124C104-92 112-52 82-20C62 4 24 10 8-6Z';
  const tailArt = lit(tail, c.tangerine, { shade: 'M96-110C96-60 70-20 10-6V20H120V-110Z', light: 'M42-34C48-60 58-78 72-90C64-66 58-46 56-26Z', over: path('M40-88C56-76 66-92 76-80C84-72 98-84 116-78V-140H40Z', '#fff') });
  const heap = look.snow
    ? lit('M-86 2C-96-26-66-34-58-52C-48-76-20-84 4-80C32-84 50-62 58-44C80-36 98-20 86 2C40 10-40 10-86 2Z', { base: '#fff', shade: c.snow.shade, light: '#fff' }, { shade: 'M40-80C50-40 30-12-80-6V20H110V-80Z' })
    : leafHeap(c);
  return {
    skin: c.tangerine, eyes: { y: -112, gap: 48, r: 7.5 }, mouth: { y: -79, w: 18 }, cheeks: { y: -94, gap: 64, r: 9 },
    arm: { x: 32, y: -52, w: 15, r: 10, paw: c.cocoa.shade }, hatAt: { x: 0, y: -128, rot: 6, scale: 0.62 },
    crouch: 130, width: 76,
    behind: put(38, -2, tailArt),
    front: both(k => put(k * 20 - 18, 6, foxFoot(c))),
    back: put(14, -4, tailArt, { rot: 10 }),
    body: both(k => put(k * 22, 4, foxFoot(c))) +
      lit('M-38-2C-50-38-34-76 0-76S50-38 38-2C28 4-28 4-38-2Z', c.tangerine, { shade: 'M16-80C34-46 34-16 10 6H60V-80Z', light: 'M-40-18C-42-42-32-58-20-62C-28-46-30-30-28-12Z' }) + path('M-20-60C-26-30-14-8 0-8S26-30 20-60Q0-48-20-60Z', '#fff'),
    head: both(k => mirror(k, path('M18-132C24-152 38-166 50-170C58-152 58-132 52-114Z', c.tangerine.shade) + path('M30-136C34-148 42-156 47-158C50-146 50-134 47-124Z', c.ink.base))) +
      lit('M-52-116C-52-144 52-144 52-116C52-92 24-86 12-70C6-60-6-60-12-70C-24-86-52-92-52-116Z', c.tangerine, {
        shade: 'M20-146C44-116 30-90 0-56H70V-146Z', light: 'M-44-116C-42-132-22-136-8-137C-24-130-34-118-34-106C-40-106-44-110-44-116Z',
        over: path('M-56-108C-40-116-18-106 0-84C18-106 40-116 56-108C56-90 20-80 12-66C6-56-6-56-12-66C-20-80-56-90-56-108Z', '#fff'),
      }) + path('M-10-88C-10-95 10-95 10-88C10-81 4-78 0-78S-10-81-10-88Z', c.ink.base),
    hat: heap,
    peek: { y: -40 },
  };
}
const foxFoot = c => path('M-17 0C-18-16 18-16 17 0Q16 8 8 8H-8Q-16 8-17 0Z', c.cocoa.shade) + line('M-5 6V0M5 6V0', c.ink.light, 2.5);

function leafHeap(c) {
  const tones = [c.sun, c.tangerine, c.coral, { base: c.cocoa.light, shade: c.cocoa.base, light: c.sand.shade }];
  const spots = [[-66, 2, -70], [-44, 2, -36], [-20, 4, -20], [8, 4, 12], [34, 3, 30], [60, 2, 66], [-54, -22, -50], [-28, -28, -26], [2, -30, 4], [30, -26, 30], [54, -20, 52], [-14, -50, -30], [16, -50, 20], [0, -20, -60], [22, -6, 74], [-36, -8, 60]];
  return path('M-84 2C-88-26-50-68 0-70S88-26 84 2C40 10-40 10-84 2Z', c.sun.shade) + spots.map(([x, y, r], i) => put(x, y, leaf(tones[(i * 3) % 4]), { rot: r, scale: 0.78 })).join('');
}

function pangolin(kit, look) {
  const { color: c } = kit;
  const cone = [c.cocoa.base, c.cocoa.light];
  const back = 'M-62-6C-76-60-54-132 0-134S76-60 62-6C40 4-40 4-62-6Z';
  const curl = 'M0-8C30 4 62-2 66-26C68-46 46-54 38-40C34-30 46-24 50-32';
  const curlArt = line(curl, c.cocoa.shade, 21) + line(curl, c.cocoa.base, 16) + line(curl, c.cocoa.light, 5, 'stroke-dasharray="1 13"');
  const skin = c.sand;
  return {
    skin, eyes: { y: -116, gap: 42, r: 7 }, mouth: { y: -71, w: 13 }, cheeks: { y: -102, gap: 50, r: 8 },
    arm: { x: 30, y: -50, w: 14, r: 10, paw: c.sand.shade }, hatAt: { x: 0, y: -140, rot: -8, scale: 0.85 },
    crouch: 135, width: 78,
    behind: put(58, 0, curlArt),
    front: put(-74, -26, path('M20-20C0-22-26-14-34-2C-38 8-22 14-8 14C6 14 18 16 24 14Z', c.sand.base) + path('M-34 2C-34 12-20 14-8 14C6 14 18 16 24 14L24 6C4 8-16 10-34 2Z', c.sand.shade) + oval(-30, -2, 6, 5, c.ink.base)),
    cover: lit('M-80-46C-76-90-20-104 22-98C62-94 88-70 86-44C86-14 60 4 16 4C-30 6-82-6-80-46Z', { base: c.cocoa.base, shade: c.cocoa.shade, light: c.cocoa.light }, {
      over: `<g transform="translate(0 -46) rotate(90)">${scales(-62, 62, -92, 92, 17, cone, c.cocoa.shade)}</g>` + path('M-84-20C-20 0 50-10 90-60V20H-84Z', c.cocoa.shade, 'opacity=".45"'),
    }),
    back: put(36, 0, curlArt, { scale: 0.95 }) + lit(back, { base: c.cocoa.base, shade: c.cocoa.shade }, { over: scales(-70, 70, -134, 4, 17, cone, c.cocoa.shade) + path('M34-130C60-90 60-40 40 10H90V-130Z', c.cocoa.shade, 'opacity=".45"') }),
    body: both(k => path(`M${k * 6} 2C${k * 4}-14 ${k * 40}-14 ${k * 44} 2Q${k * 42} 8 ${k * 36} 8H${k * 12}Q${k * 6} 8 ${k * 6} 2Z`, c.sand.shade)) +
      lit('M-34-2C-44-36-32-72 0-72S44-36 34-2C24 4-24 4-34-2Z', c.sand, { shade: 'M14-76C30-44 30-16 8 6H60V-76Z', light: 'M-34-18C-36-40-28-54-18-58C-24-44-26-30-24-12Z' }) + line('M-20-44Q0-38 20-44M-22-28Q0-22 22-28M-18-13Q0-8 18-13', c.sand.shade, 3.5),
    head: both(k => oval(k * 40, -122, 10, 13, c.sand.shade)) +
      lit('M-39-126C-36-146 36-146 39-126C42-106 22-98 15-76C11-60-11-60-15-76C-22-98-42-106-39-126Z', c.sand, {
        shade: 'M20-150C38-116 14-96 10-56H50V-150Z',
        over: `<g transform="translate(0 -10)">${scales(-40, 40, -140, -124, 13, cone, c.cocoa.shade)}</g>`,
      }) + oval(0, -82, 9, 6.5, c.ink.base) + oval(-3, -84, 3, 1.8, c.ink.light),
    hat: line('M0 4Q3-6 0-14', c.cocoa.shade, 10) + [-46, 44, 0].map(r => put(0, 0, path('M-6 0Q-10-32 0-52Q10-32 6 0Z', look.pine.base) + path('M0 0V-52Q10-32 6 0Z', look.pine.shade), { rot: r })).join(''),
    hatHome: { x: -4, y: -96 },
    peek: { y: -50 },
  };
}

function tortoise(kit, look) {
  const { color: c } = kit;
  const skin = c.lime;
  const shell = 'M-82-8C-94-62-66-122 0-122S94-62 82-8C50 4-50 4-82-8Z';
  return {
    skin, eyes: { y: -134, gap: 40, r: 7.5 }, mouth: { y: -115, w: 20 }, cheeks: { y: -120, gap: 50, r: 8 },
    arm: { x: 42, y: -58, w: 18, r: 12, paw: c.lime.base }, hatAt: { x: 0, y: -152, rot: 5, scale: 0.62 },
    crouch: 170, width: 84, shy: true,
    behind: put(78, -4, path('M-10 2C-4-18 14-30 28-28C34-24 26-4 10 6Z', c.lime.base) + path('M28-28C34-24 26-4 10 6L0 4C16-4 24-14 28-28Z', c.lime.shade)),
    cover: rock(c),
    back: lit(shell, c.stone, { shade: 'M40-124C66-90 66-40 20-10C-10 4-50-2-90-8V20H110V-124Z', light: 'M-74-34C-80-72-58-100-30-110C-46-88-56-62-56-38C-58-26-72-22-74-34Z', over: line('M-60-96L-44-74L-60-44L-84-40M44-112L46-78L64-50L90-52M-44-74L-30-64M46-78L30-66', c.stone.shade, 4.5) }),
    body: both(k => path(`M${k * 12} 0C${k * 10}-20 ${k * 52}-24 ${k * 56} 0Q${k * 54} 8 ${k * 46} 8H${k * 20}Q${k * 12} 8 ${k * 12} 0Z`, c.lime.shade)) +
      lit('M-46-6C-54-44-42-88 0-90S54-44 46-6C30 2-30 2-46-6Z', { base: c.sand.light, shade: c.sand.base, light: '#fff' }, { shade: 'M16-92C36-56 36-20 12 6H60V-92Z', over: line('M-46-60Q0-50 46-60M-50-32Q0-22 50-32M0-90V0', c.sand.shade, 4) }),
    head: path('M-17-78C-15-100-15-108-17-116H17C15-108 15-100 17-78C10-72-10-72-17-78Z', c.lime.shade) +
      lit('M-38-134C-38-164 38-164 38-134C38-110 22-102 0-102S-38-110-38-134Z', skin, { shade: 'M18-162C36-136 24-110-4-98H50V-162Z', light: 'M-32-136C-32-150-16-156-6-156C-18-150-22-140-22-128C-26-126-32-130-32-136Z' }) + dot(-4, -121, 1.8, c.lime.shade) + dot(4, -121, 1.8, c.lime.shade),
    hat: put(0, 84, rockMoss(look) + put(4, -112, ladybird(c), { scale: 1.1 })),
    hatHome: { y: -84 },
    peek: { y: -50, one: true },
  };
}

function mole(kit) {
  const { color: c, mix } = kit;
  const fur = { base: c.ink.light, shade: mix(c.ink.light, c.ink.base, 0.5), light: mix(c.ink.light, '#ffffff', 0.25) };
  const paw = c.coral.light;
  return {
    skin: fur, eyes: { y: -98, gap: 46, r: 5.5, dozy: true }, mouth: { y: -66, w: 20 }, cheeks: { y: -80, gap: 66, r: 10 },
    arm: { x: 40, y: -48, w: 17, r: 19, paw, fingers: true }, hatAt: { x: 0, y: -112, rot: 5, scale: 0.7 },
    crouch: 128, width: 80, shy: true,
    front: both(k => put(k * 24, 6, moleFoot(c))),
    cover: mushroomStalk(c),
    body: both(k => put(k * 26, 5, moleFoot(c))) +
      lit('M-54-2C-66-60-50-126 0-128S66-60 54-2C36 4-36 4-54-2Z', fur, { shade: 'M20-130C44-80 44-30 14 8H80V-130Z', light: 'M-50-40C-52-80-38-108-16-116C-30-94-38-70-38-36Z' }),
    head: both(k => line(`M${k * 26}-78Q${k * 40}-82 ${k * 50}-80M${k * 26}-73Q${k * 40}-72 ${k * 48}-68`, fur.light, 2.5)) +
      path('M-24-74C-24-92 24-92 24-74C24-58-24-58-24-74Z', c.coral.light) + path('M-12-86C-12-96 12-96 12-86C12-76 6-72 0-72S-12-76-12-86Z', c.berry.base) + oval(-4, -88, 4, 2.5, '#fff'),
    hat: put(0, 62, mushroomCap(c)),
    hatHome: { y: -62 },
    peek: { y: -56 },
  };
}
const moleFoot = c => path('M-20 0C-22-14 22-14 20 0Z', c.coral.base) + [-15, -5, 5, 15].map(x => `<g class="toe" transform="translate(${x} 2)">${dot(0, 0, 6.5, c.coral.light)}</g>`).join('');

function bear(kit, look) {
  const { color: c } = kit;
  return {
    skin: c.cocoa, eyes: { y: -104, gap: 56, r: 8, lid: 0.3 }, mouth: { y: -72, w: 22 }, cheeks: { y: -86, gap: 82, r: 12 },
    arm: { x: 52, y: -54, w: 22, r: 14, paw: c.cocoa.shade }, hatAt: { x: 0, y: -126, rot: -7, scale: 0.6 },
    crouch: 135, width: 100, runs: true,
    leg: line('M0-64V-4', c.cocoa.shade, 25) + line('M-2-64V-6', c.cocoa.base, 19) + line('M-13-40l-9 5M12-34l9 5M-13-22l-9 4', c.cocoa.shade, 4),
    foot: hairyFoot(c),
    body: both(k => put(k * 36, 2, hairyFoot(c), { scale: 0.86 })) +
      lit('M-68-2C-82-46-60-88 0-88S82-46 68-2C46 6-46 6-68-2Z', c.cocoa, { shade: 'M26-92C52-54 50-18 16 8H90V-92Z', light: 'M-66-20C-70-46-52-68-34-74C-48-54-54-36-52-14Z' }) + oval(-2, -34, 34, 30, c.cocoa.light),
    head: both(k => dot(k * 46, -138, 19, c.cocoa.shade) + dot(k * 46 - 1, -138, 10, c.coral.light)) +
      lit('M-64-102C-66-150 66-150 64-102C64-66 38-56 0-56S-64-66-64-102Z', c.cocoa, { shade: 'M34-146C56-108 40-76 4-52H80V-146Z', light: 'M-56-104C-56-128-32-136-14-137C-34-128-42-114-42-96C-48-92-56-96-56-104Z' }) +
      oval(0, -80, 31, 21, c.sand.base) + path('M-13-92C-13-100 13-100 13-92C13-82 5-79 0-79S-13-82-13-92Z', c.ink.base) + oval(-4, -94, 4, 2.4, c.ink.light),
    hat: bush(c, look), posyAt: [8, -138],
    peek: { y: -56, gap: 50 },
  };
}
const hairyFoot = c => path('M-30-2C-32-22 32-22 30-2Z', c.cocoa.shade) + line('M-14-17l-3-8M0-19v-9M14-17l3-8', c.cocoa.shade, 4) +
  [-24, -12, 0, 12, 24].map((x, i) => `<g class="toe" transform="translate(${x} 1)">${dot(0, 0, 8, c.cocoa.base)}${oval(0, 3, 4.5, 3, i % 2 ? c.sand.shade : c.sand.base)}</g>`).join('');

function stick(kit, look) {
  const { color: c } = kit;
  const bark = c.cocoa;
  const limb = (d, w = 6) => line(d, c.cocoa.base, w);
  return {
    name: 'stick insect', skin: bark, eyes: { y: -128, gap: 38, r: 9, goggle: true }, mouth: { y: -106, w: 16 }, cheeks: { y: -112, gap: 34, r: 6 },
    arm: { x: 8, y: -72, w: 8, r: 7, paw: c.cocoa.shade }, hatAt: { x: 0, y: -146, rot: 0, scale: 0.95 },
    crouch: 0, width: 60, runs: true, thin: true,
    leg: [-15, 0, 15].map(x => line(`M${x * 0.2}-60Q${x * 1.2}-34 ${x} 0`, c.cocoa.base, 6)).join(''),
    foot: [-15, 0, 15].map(x => `<g class="toe" transform="translate(${x} -6)">${path('M-7 6C-8-6 8-6 9 6Z', c.cocoa.shade)}</g>`).join(''),
    body: limb('M-3-40Q-30-44-34-18Q-34-6-40 2M3-40Q30-44 34-18Q34-6 40 2M-3-22Q-16-22-18 4M3-22Q16-22 18 4') +
      lit('M-10-4C-14-40-10-80-9-112H9C10-80 14-40 10-4Q0 4-10-4Z', bark, { shade: 'M2-116C4-60 6-30 2 6H20V-116Z', light: 'M-8-100L-3-100C-4-60-4-30-5-8L-8-8Z', over: line('M-12-84Q0-78 12-84M-12-54Q0-48 12-54M-12-26Q0-20 12-26', c.cocoa.shade, 3.5) }),
    head: line('M-8-138Q-14-158-28-160M8-138Q14-158 28-160', c.cocoa.shade, 4) +
      lit('M-26-124C-26-148 26-148 26-124C26-104 14-98 0-98S-26-104-26-124Z', { base: c.cocoa.light, shade: c.cocoa.base, light: c.sand.shade }, { shade: 'M10-146C24-124 14-106-4-96H40V-146Z' }),
    cover: path('M-7 0C-9-40-3-80-7-122Q0-132 7-122C3-80 11-40 9 0Z', c.cocoa.base) + path('M1 0C1-40 5-80 2-128Q5-128 7-122C3-80 11-40 9 0Z', c.cocoa.shade) + line('M-3-66Q-22-76-32-92M3-84Q20-90 28-104', c.cocoa.base, 7),
    hat: line('M-28-6L0 6L26-18', c.cocoa.base, 6) + put(0, 86, saplingLeaves(look)), posyAt: [3, -112],
    hatHome: { y: -86 },
    peek: { y: -58, gap: 26, small: true },
  };
}

export const ANIMALS = { stag, rabbit, fox, pangolin, tortoise, mole, bear, stick };
