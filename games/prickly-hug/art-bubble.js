// Bubble the hot-air balloon, drawn around 0,0: envelope 600 wide from y -300 to 312, basket below.

// How far a point of the cloth hangs when only a share `f` of the air is left:
// the head sinks like a pudding and tips over a little, the belly gets wider.
export function sag(x, y, f) {
  const slack = 1 - f;
  const up = Math.max(0, -y / 300);
  return [
    x * (1 + 0.04 * slack) + 46 * slack * up * up,
    y < 0 ? y * (1 - 0.4 * slack) : y,
  ];
}

const OUTLINE = {
  // The full outline in the shade colour, then the lit cloth leaves a crescent of it at the lower right.
  shell: 'M0-300C165-300 300-170 300 0C300 78 274 142 224 195C180 242 112 262 64 312H-64C-112 262-180 242-224 195C-274 142-300 78-300 0C-300-170-165-300 0-300Z',
  front: 'M0-300C152-300 268-172 268-6C268 70 244 132 198 184C158 230 92 256 46 312H-64C-112 262-180 242-224 195C-274 142-300 78-300 0C-300-170-165-300 0-300Z',
  goreL: 'M-14-299C-128-276-196-150-196 0C-196 112-126 226-40 312H-10C-58 222-92 116-92 0C-92-148-62-262-14-299Z',
  goreR: 'M22-299C70-262 98-148 98 0C98 116 62 222 14 312H34C116 230 190 116 190 0C190-150 128-276 22-299Z',
  crown: 'M-70-287C-44-312 44-312 72-286C66-264 44-262 36-274C28-254 8-252 2-268C-6-252-28-254-34-273C-44-260-64-266-70-287Z',
  light: 'M-270-46C-262-150-196-232-112-262C-96-262-92-248-104-240C-172-204-220-136-236-40C-242-18-268-20-270-46Z',
  spot: 'M-276 14C-274-2-248-2-244 14C-240 40-230 66-220 86C-218 104-240 104-250 90C-266 66-274 40-276 14Z',
  wrinkle1: 'M-44-250C-30-226 4-222 28-240',
  wrinkle2: 'M150-214C160-176 200-158 236-168M-196-150C-206-122-228-108-252-112',
  wrinkle3: 'M-262 74C-240 100-222 96-208 80M266 66C246 96 226 94 212 76',
};
const PARTS = Object.keys(OUTLINE);

const sagged = (d, f) => d.replace(/([MCL])([^A-Z]+)/g, (_, op, nums) => {
  const n = nums.match(/-?\d+(\.\d+)?/g).map(Number);
  const out = [];
  for (let i = 0; i < n.length; i += 2) out.push(sag(n[i], n[i + 1], f).map(v => v.toFixed(1)).join(' '));
  return op + out.join(' ');
}).replace(/H(-?\d+)/g, (_, x) => `L${sag(Number(x), 312, f).map(v => v.toFixed(1)).join(' ')}`);

// Redraws the cloth for a given fullness; cheap enough for every frame.
export function inflate(body, f) {
  for (const part of PARTS) body.querySelector(`.${part}`).setAttribute('d', sagged(OUTLINE[part], f));
  body.querySelector('.wrinkles').setAttribute('opacity', Math.max(0, 1 - f * 1.15).toFixed(2));
  body.querySelector('.gloss').setAttribute('opacity', (0.35 + 0.55 * Math.max(0, f)).toFixed(2));
  const [dx, dy] = sag(0, -145, f);
  body.querySelector('.face').setAttribute('transform', `translate(${dx.toFixed(1)} ${(dy + 145).toFixed(1)}) scale(1 ${(0.93 + 0.07 * f).toFixed(3)})`);
}

export const bubbleSvg = kit => {
  const { color, mix } = kit;
  const { lagoon, tangerine, sand } = color;
  return `
  <g class="body">
    ${basket(kit)}
    <path class="shell" fill="${lagoon.shade}"/>
    <path class="front" fill="${lagoon.base}"/>
    <path class="goreL" fill="${lagoon.light}" opacity=".2"/>
    <path class="goreR" fill="${lagoon.shade}" opacity=".22"/>
    <path class="crown" fill="${tangerine.base}"/>
    <g class="gloss" fill="${mix(lagoon.light, '#ffffff', 0.35)}"><path class="light"/><path class="spot"/></g>
    <g class="wrinkles" fill="none" stroke="${mix(lagoon.shade, color.ink.base, 0.18)}" stroke-width="9" stroke-linecap="round">
      <path class="wrinkle1"/><path class="wrinkle2"/><path class="wrinkle3"/>
    </g>
    <path d="M-68 304H68L78 326C72 340 58 340 52 328C46 342 32 342 26 328C20 342 6 342 0 328C-6 342-20 342-26 328C-32 342-46 342-52 328C-58 340-72 340-78 326Z" fill="${tangerine.base}"/>
    <path d="M30 304H68L78 326C72 340 58 340 52 328C46 342 32 342 26 328Z" fill="${tangerine.shade}" opacity=".7"/>
    <path d="M-70 303H70" stroke="${sand.light}" stroke-width="8" stroke-linecap="round"/>
    <g class="dents"></g>
    <g class="face"></g>
    <g class="holes"></g>
  </g>`;
};

function basket({ color }) {
  const { cocoa, sand } = color;
  const weave = [0, 1].map(row => [-2, -1, 0, 1, 2].map(i =>
    `<rect x="${i * 24 - 11 + (row % 2) * 6}" y="${356 + row * 14}" width="16" height="8" rx="4" fill="${row % 2 ? cocoa.light : sand.shade}" opacity=".8"/>`).join('')).join('');
  return `
    <path d="M-60 344H60L55 376C53 386 47 390 38 390H-38C-47 390-53 386-55 376Z" fill="${cocoa.base}"/>
    ${weave}
    <path d="M24 344H60L55 376C53 386 47 390 38 390H12C26 380 28 362 24 344Z" fill="${cocoa.shade}" opacity=".5"/>
    <g class="lid"><rect x="-67" y="334" width="134" height="20" rx="10" fill="${sand.shade}"/><rect x="-67" y="332" width="126" height="13" rx="6.5" fill="${sand.base}"/></g>`;
}

// ---- faces ----

const EYE_Y = -170;
const EYE_X = 72;

// White eyeballs, because half of Bubble's jokes are told by where he looks.
const eyeball = ({ color }, x, r, pupil) => `
  <g transform="translate(${x} 0)">
    <circle r="${r + 1}" cx="2" cy="3" fill="${color.lagoon.shade}"/>
    <circle r="${r}" fill="#fff"/>
    <g class="pupil"><circle r="${pupil}" fill="${color.ink.base}"/><circle cx="${-pupil * 0.32}" cy="${-pupil * 0.36}" r="${pupil * 0.34}" fill="#fff"/></g>
  </g>`;

// The upper part of an eye, cut off along a line that hangs lower on the outside: sleepy, never cross.
function eyelid({ color }, side, r, lid) {
  const at = drop => {
    const y = -r + 2 * r * drop;
    return [Math.sqrt(Math.max(0, r * r - y * y)), y];
  };
  const [ox, oy] = at(lid + 0.1);
  const [ix, iy] = at(lid - 0.1);
  const from = `${side * -ix} ${iy}`;
  const to = `${side * ox} ${oy}`;
  return `<g transform="translate(${side * EYE_X} 0)">
    <path d="M${from}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${to}Q0 ${(iy + oy) / 2 + 9} ${from}Z" fill="${color.lagoon.base}" stroke="${color.lagoon.base}" stroke-width="4"/>
    <path d="M${from}Q0 ${(iy + oy) / 2 + 9} ${to}" fill="none" stroke="${color.lagoon.shade}" stroke-width="7" stroke-linecap="round"/></g>`;
}

function openEyes(kit, { r = 33, pupil = 20, lid = 0, brow } = {}) {
  const lids = lid ? eyelid(kit, -1, r + 1, lid) + eyelid(kit, 1, r + 1, lid) : '';
  const brows = brow ? `<path d="M${-EYE_X - 26} ${-r - 10}Q${-EYE_X} ${-r - 30} ${-EYE_X + 22} ${-r - 26}M${EYE_X + 26} ${-r - 10}Q${EYE_X} ${-r - 30} ${EYE_X - 22} ${-r - 26}" fill="none" stroke="${kit.color.lagoon.shade}" stroke-width="10" stroke-linecap="round"/>` : '';
  return `<g transform="translate(0 ${EYE_Y})">${brows}<g class="tp-eyes">${eyeball(kit, -EYE_X, r, pupil)}${eyeball(kit, EYE_X, r, pupil)}${lids}</g></g>`;
}
const happyEyes = ({ art }) => art.eyes(0, EYE_Y, EYE_X * 2, 30, { happy: true });
const shutEyes = ({ art }) => art.eyes(0, EYE_Y, EYE_X * 2, 28, { asleep: true });
const squeezed = side => `M${side * (EYE_X + 24)} -20L${side * (EYE_X - 18)} 0L${side * (EYE_X + 24)} 20`;
const tight = ({ color }, sides) => `<path transform="translate(0 ${EYE_Y})" d="${sides.map(squeezed).join('')}" fill="none" stroke="${color.ink.base}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
const oneOpen = (kit, side) => `<g transform="translate(0 ${EYE_Y})">${eyeball(kit, side * EYE_X, 36, 19)}</g>${tight(kit, [-side])}`;

const line = ({ color }, d, w = 11) => `<path d="${d}" fill="none" stroke="${color.ink.base}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mouths = {
  woozy: kit => line(kit, 'M-40-114Q-28-94-14-104T12-104T40-116'),
  hope: kit => line(kit, 'M-26-112Q0-98 26-112'),
  smile: kit => line(kit, 'M-38-120Q0-82 38-120'),
  wavy: kit => line(kit, 'M-42-108Q-32-122-21-108T0-108T21-108T42-108'),
  small: ({ color }) => `<ellipse cx="0" cy="-104" rx="15" ry="18" fill="${color.ink.shade}"/><ellipse cx="0" cy="-94" rx="8" ry="5" fill="${color.coral.base}"/>`,
  tight: kit => line(kit, 'M-30-106L-18-112L-6-104L6-112L18-104L30-110', 9),
  open: ({ color }) => `
    <path d="M-46-126Q0-112 46-126Q44-66 0-66Q-44-66-46-126Z" fill="${color.ink.shade}"/>
    <path d="M-29-78Q0-104 29-78Q16-66 0-66Q-16-66-29-78Z" fill="${color.coral.base}"/>
    <path d="M4-119Q18-119 32-123Q32-106 18-105Q6-105 4-119Z" fill="#fff"/>`,
  laugh: ({ color }) => `
    <path d="M-56-132Q0-118 56-132Q56-54 0-54Q-56-54-56-132Z" fill="${color.ink.shade}"/>
    <path d="M-36-70Q0-104 36-70Q20-54 0-54Q-20-54-36-70Z" fill="${color.coral.base}"/>
    <path d="M4-124Q20-124 38-129Q38-108 21-107Q6-107 4-124Z" fill="#fff"/>`,
};

// Up beside the crown, where no patch is ever parked on top of it.
const sweat = ({ color }) => `
  <g transform="translate(122 -262) rotate(26)"><path d="M0-40C13-19 25-6 25 11C25 27 14 36 0 36C-14 36-25 27-25 11C-25-6-13-19 0-40Z" fill="${color.snow.base}"/>
  <path d="M1-18C10-4 15 3 15 12C15 22 9 27 1 27Z" fill="${color.ocean.light}"/></g>`;

const cheeks = ({ color, mix }, r = 26) => [-1, 1].map(s =>
  `<ellipse cx="${s * 132}" cy="-112" rx="${r}" ry="${r * 0.7}" fill="${mix(color.coral.light, color.berry.light, 0.3)}" opacity=".92"/>`).join('');

const FACES = {
  flat: kit => cheeks(kit, 22) + openEyes(kit, { lid: 0.4 }) + mouths.woozy(kit),
  hopeful: kit => cheeks(kit, 23) + openEyes(kit, { lid: 0.24 }) + mouths.hope(kit),
  glad: kit => cheeks(kit) + openEyes(kit) + mouths.smile(kit),
  full: kit => cheeks(kit, 30) + openEyes(kit) + mouths.open(kit),
  worried: kit => cheeks(kit) + openEyes(kit, { r: 36, pupil: 17, brow: true }) + mouths.wavy(kit) + sweat(kit),
  startled: kit => cheeks(kit) + openEyes(kit, { r: 42, pupil: 14 }) + mouths.small(kit),
  laughing: kit => cheeks(kit, 32) + happyEyes(kit) + mouths.laugh(kit),
  unsure: kit => cheeks(kit) + openEyes(kit, { r: 34, pupil: 18 }) + mouths.wavy(kit),
  ticklish: kit => cheeks(kit, 28) + tight(kit, [-1, 1]) + mouths.wavy(kit),
  bliss: kit => cheeks(kit, 32) + shutEyes(kit) + mouths.smile(kit),
  relieved: kit => cheeks(kit, 28) + shutEyes(kit) + mouths.small(kit),
  squeezed: kit => cheeks(kit, 30) + tight(kit, [-1, 1]) + mouths.tight(kit),
  peeking: kit => cheeks(kit, 30) + oneOpen(kit, 1) + mouths.tight(kit),
  wink: kit => cheeks(kit, 30) + `<g transform="translate(0 ${EYE_Y})">${eyeball(kit, -EYE_X, 33, 20)}</g>` +
    `<path transform="translate(${EYE_X} ${EYE_Y})" d="M-28 8Q0-30 28 8" fill="none" stroke="${kit.color.ink.base}" stroke-width="13" stroke-linecap="round"/>` + mouths.smile(kit),
};
export const bubbleFace = (kit, name) => FACES[name](kit);
