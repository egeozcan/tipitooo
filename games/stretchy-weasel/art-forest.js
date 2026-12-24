// The puddle, its banks and everything that stands in or beside it. Backgrounds are pale and quiet;
// things a child can touch are stronger. Art is centred on 0,0 unless it says otherwise.
import { box, hull, line, oval, paper, part, spot, uid } from './paint.js';

const wood = ({ color }) => color.cocoa;
const r1 = v => Number(v.toFixed(1));

// --- paint shared by the whole scene ---

export const waters = ({ color, mix }) => ({ gold: mix(color.sun.light, '#ffffff', 0.3), lagoon: mix(color.lagoon.light, '#ffffff', 0.2) });

export const gradients = kit => {
  const { color, mix } = kit;
  const { gold, lagoon } = waters(kit);
  return `<linearGradient id="stretchy-weasel-water" gradientUnits="userSpaceOnUse" x1="250" y1="40" x2="480" y2="860"><stop stop-color="${gold}"/><stop offset=".5" stop-color="${mix(gold, lagoon, 0.7)}"/><stop offset="1" stop-color="${lagoon}"/></linearGradient>
    <linearGradient id="stretchy-weasel-dusk" x2="0" y2="1"><stop stop-color="${mix(color.sun.light, '#ffffff', 0.62)}"/><stop offset="1" stop-color="${mix(color.sun.light, '#ffffff', 0.35)}"/></linearGradient>
    <radialGradient id="stretchy-weasel-room"><stop stop-color="${color.sun.light}"/><stop offset="1" stop-color="${mix(color.tangerine.light, color.cocoa.light, 0.45)}"/></radialGradient>
    <radialGradient id="stretchy-weasel-glow"><stop offset=".35" stop-color="${color.sun.base}" stop-opacity=".95"/><stop offset="1" stop-color="${color.sun.light}" stop-opacity="0"/></radialGradient>
    <linearGradient id="stretchy-weasel-sheen" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
};

const floorTone = ({ color, mix }) => ({ base: mix(color.leaf.light, color.sand.light, 0.4), shade: mix(color.leaf.light, color.sand.base, 0.25), dark: mix(color.leaf.base, color.cocoa.light, 0.42) });

// --- the far forest: pale trunks and crowns in warm air ---

const SHORE = 40; // the far shore runs along the top of the picture, whichever way the screen is turned

export function farForest(kit) {
  const shoreY = SHORE;
  const { art, color, mix } = kit;
  const air = mix(color.sun.light, '#ffffff', 0.5);
  const pale = k => mix(mix(color.cocoa.light, color.leaf.light, 0.35), air, k);
  const trunks = [-760, -520, -300, -90, 130, 330, 560, 760, 1000, 1240, 1480, 1720, 1960].map((x, i) => {
    const w = 46 + (i * 37) % 44;
    return `<path d="M${x - w * 0.6} ${shoreY + 20}Q${x - w * 0.42} ${shoreY - 90} ${x - w * 0.4} -1500H${x + w * 0.4}Q${x + w * 0.42} ${shoreY - 90} ${x + w * 0.7} ${shoreY + 20}Z" fill="${pale(i % 2 ? 0.52 : 0.68)}"/>`;
  }).join('');
  const bush = (x, r, k) => `<path d="${art.leafy(r, 9)}" transform="translate(${x} ${r1(shoreY - r * 0.6)})" fill="${mix(color.leaf.light, air, k)}"/>`;
  const row = (step, r, k, shift) => Array.from({ length: Math.ceil(2700 / step) }, (_, i) => bush(-800 + shift + i * step, r * (0.8 + ((i * 53) % 40) / 90), k)).join('');
  const crowns = [-620, -180, 240, 660, 1120, 1600].map((x, i) => `<path d="${art.leafy(150 + (i * 41) % 60, 10)}" transform="translate(${x} ${shoreY - 330 - (i * 67) % 90})" fill="${mix(color.leaf.light, air, 0.62)}"/>`).join('');
  return `<rect x="-1500" y="-1500" width="4200" height="${1500 + shoreY + 10}" fill="url(#stretchy-weasel-dusk)"/>${trunks}${crowns}${row(170, 96, 0.5, 0)}${row(130, 58, 0.2, 60)}`;
}

// --- the banks and the water between them, in puddle space ---

const NEAR = [[300, -1500], [292, -900], [312, -420], [286, -60], [306, 90], [288, 210], [310, 330], [318, 440], [294, 560], [282, 690], [308, 800], [290, 1000], [306, 1500], [300, 2700]];
const FAR = [[920, -1500], [934, -800], [908, -300], [930, -40], [912, 110], [934, 230], [918, 330], [906, 420], [922, 520], [940, 640], [914, 760], [928, 940], [910, 1500], [920, 2700]];
const shore = (points, edge) => {
  let d = `M${edge}-1500L${points[0].join(' ')}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    d += `Q${a[0] + (i % 2 ? 12 : -12)} ${a[1]} ${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
  }
  return `${d}L${points[points.length - 1].join(' ')}L${edge} 2700Z`;
};

const pebble = (x, y, r, tone) => spot(x + 2, y + 3, r, r * 0.72, tone.shade) + spot(x, y, r, r * 0.72, tone.base);
const mossDots = [[60, 90, 60], [230, 60, 36], [40, 720, 70], [270, 760, 30], [-120, 300, 90], [-160, 640, 80], [1010, 90, 46], [1160, 690, 80], [980, 640, 38], [1300, 420, 110], [1040, 760, 50], [-60, 1000, 100], [220, 980, 60], [990, -160, 70], [1240, -80, 90], [180, -140, 80]];

export function puddle(kit, space) {
  const { color, mix, art } = kit;
  const floor = floorTone(kit);
  const near = shore(NEAR, -1500), far = shore(FAR, 2700);
  const banks = tone => `<path d="${near}" fill="${tone}"/><path d="${far}" fill="${tone}"/>`;
  const at = (x, y) => space.toStage({ x, y });
  const shine = [[430, 130, 120], [660, 250, 90], [840, 96, 80], [390, 560, 86], [600, 690, 150], [820, 590, 100], [560, 420, 60]]
    .map(([x, y, w]) => { const p = at(x, y); return `M${r1(p.x - w / 2)} ${r1(p.y)}q${w / 4}-6 ${w / 2} 0t${w / 2} 0`; }).join('');
  const mirrorTrunks = [420, 560, 700, 830].map((v, i) => {
    const x = space.portrait ? 110 + i * 190 : v, top = space.portrait ? 280 : 40;
    return `<path d="M${x} ${top}q8 160-4 330l${40 + i * 7} 0q-10-170 4-330Z" fill="url(#stretchy-weasel-sheen)"/>`;
  }).join('');
  const leaves = [[110, 210, 20], [210, 740, -50], [20, 560, 80], [1130, 610, 30], [1000, 700, 130], [1180, 120, -20]].map(([x, y, turn], i) =>
    `<g transform="translate(${x} ${y}) rotate(${turn})">${leaf(kit, i)}</g>`).join('');
  const clip = uid();
  return `<clipPath id="${clip}"><rect x="-1500" y="${SHORE}" width="4200" height="4200"/></clipPath><g clip-path="url(#${clip})">
    <rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#stretchy-weasel-water)"/>${mirrorTrunks}
    ${line(shine, '#fff', 9, 'opacity=".5"')}
    <g transform="${space.matrix}" fill="none" stroke="${mix(color.lagoon.base, color.sand.shade, 0.5)}" stroke-width="30" opacity=".28"><path d="${near}"/><path d="${far}"/></g>
    <g transform="translate(5 9)"><g transform="${space.matrix}">${banks(floor.dark)}</g></g>
    <g transform="${space.matrix}">${banks(floor.shade)}</g>
    <g transform="translate(-5 -7)"><g transform="${space.matrix}">${banks(floor.base)}${mossDots.map(([x, y, r], i) => `<path d="${art.blob(r, 8, i + 2)}" transform="translate(${x} ${y})" fill="${floor.shade}" opacity=".55"/>`).join('')}${leaves}
      ${[[262, 150, 11], [246, 172, 7], [962, 560, 12], [984, 580, 8], [268, 610, 9]].map(([x, y, r]) => pebble(x, y, r, color.stone)).join('')}</g></g></g>
    <path d="M-1500 ${SHORE - 8}H2700V${SHORE + 3}Q2600 ${SHORE + 13} 2500 ${SHORE + 3}${'t-200 0'.repeat(20)}Z" fill="${mix(color.leaf.light, color.leaf.base, 0.28)}"/>`;
}

export const leaf = ({ color }, i = 0) => {
  const tone = [color.tangerine, color.sun, color.lime][i % 3];
  return `<path d="M-15 0Q0-13 17 0Q0 13-15 0Z" fill="${tone.base}"/><path d="M-15 0Q0 13 17 0Z" fill="${tone.shade}"/><path d="M-20 1L12 0" stroke="${tone.shade}" stroke-width="2.4" stroke-linecap="round"/>`;
};

// Big ferns in the corners of whatever the screen shows, to look past.
export function nearFerns(kit, view) {
  const { color, mix } = kit;
  const tone = mix(color.leaf.shade, color.lagoon.shade, 0.35);
  const frond = (turn, len, k) => `<g transform="rotate(${turn})">${line(`M0 0Q${len * 0.5} -24 ${len} 0`, mix(tone, color.leaf.base, k), 7)}${Array.from({ length: 7 }, (_, i) => {
    const x = len * (0.16 + i * 0.12), s = 40 * (1 - i * 0.1);
    return `<path d="M${r1(x)}-14q${s * 0.6} ${-s * 0.9} ${s} ${-s * 0.9}q${-s * 0.2} ${s * 0.8} ${-s} ${s * 0.9}ZM${r1(x)}-12q${s * 0.7} ${s * 0.6} ${s} ${s * 0.9}q${-s * 0.7} 0 ${-s} ${-s * 0.9}Z" fill="${mix(tone, color.leaf.base, k)}"/>`;
  }).join('')}</g>`;
  const clump = turns => turns.map((t, i) => frond(t, 190 + i * 14, i * 0.2)).join('');
  const { x, y, w, h } = view;
  return `<g transform="translate(${r1(x - 30)} ${r1(y + h + 34)})">${clump([-84, -52, -22])}</g><g transform="translate(${r1(x + w + 30)} ${r1(y + h + 34)}) scale(-1 1)">${clump([-80, -46, -18])}</g>`;
}

// --- Wilf's burrow: a mossy mound, cut open so you can see him sleep. Centre = the bed. ---

export function mound(kit) {
  const { color, mix, art } = kit;
  const moss = { base: mix(color.leaf.base, color.lime.base, 0.32), shade: mix(color.leaf.shade, color.lime.shade, 0.25), light: color.lime.light };
  const soil = { base: color.cocoa.light, shade: color.cocoa.base, light: color.sand.base };
  const room = hull([[-122, 74], [-126, -20], [-104, -84], [-50, -118], [10, -124], [70, -112], [112, -74], [126, -10], [122, 74], [60, 92], [-60, 92]]);
  const id = uid();
  return `<ellipse cx="6" cy="112" rx="186" ry="26" fill="${color.ink.base}" opacity=".13"/>` +
    paper('M-172 112C-190 40-172-60-126-116C-92-156-40-172 6-170C70-170 122-140 148-92C176-40 184 50 170 112C120 128-120 128-172 112Z', moss, { dx: -10, dy: -12, light: 'M-154 10C-150-60-112-124-52-146C-88-112-122-60-128 20Z', lightness: 0.55 }) +
    [[-150, 96, 34], [-104, 112, 26], [152, 98, 30], [104, 114, 26]].map(([x, y, r]) => `<path d="${art.leafy(r, 7)}" transform="translate(${x} ${y})" fill="${moss.shade}"/><path d="${art.leafy(r * 0.82, 7)}" transform="translate(${x - 4} ${y - 5})" fill="${moss.base}"/>`).join('') +
    `<path d="${room}" fill="${soil.shade}" stroke="${soil.shade}" stroke-width="26" stroke-linejoin="round"/><path d="${room}" fill="${soil.base}" stroke="${soil.base}" stroke-width="18" stroke-linejoin="round" transform="translate(-2 -3)"/>` +
    `<clipPath id="${id}"><path d="${room}"/></clipPath><g clip-path="url(#${id})"><rect x="-140" y="-140" width="280" height="250" fill="url(#stretchy-weasel-room)"/>
      ${[-100, -60, -20, 20, 60, 100].map((x, i) => [-100, -62, -24].map((y, j) => spot(x + (j % 2) * 20, y + (i % 2) * 6, 4, 4, '#fff', 'opacity=".35"')).join('')).join('')}
      <rect x="-140" y="60" width="280" height="60" fill="${color.cocoa.light}"/><path d="M-140 60H140" stroke="${color.cocoa.base}" stroke-width="5"/>
      <rect x="-94" y="70" width="200" height="16" rx="8" fill="${color.sand.light}" opacity=".7"/>
      ${line('M-34-140V-106', color.cocoa.base, 5)}<circle cx="-34" cy="-82" r="52" fill="${color.sun.light}" opacity=".6"/>${paper('M-50-108H-18L-8-86H-60Z', color.coral, { dx: -3, dy: -3 })}<circle cx="-34" cy="-82" r="8" fill="#fff"/>
      <g transform="translate(64 -90) rotate(5)"><rect x="-22" y="-20" width="44" height="38" rx="5" fill="${color.cocoa.base}"/><rect x="-16" y="-14" width="32" height="26" rx="2" fill="${color.lagoon.light}"/>${line('M-6 10C-12-6 8-6 4-12', color.cocoa.light, 6)}</g>
    </g>` +
    [[-60, -160], [66, -152], [128, -96]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${line('M-10 10Q-12-4-18-10M0 10V-14M10 10Q12-4 18-10', moss.base, 6)}${i === 1 ? tinyMushroom(kit) : ''}</g>`).join('');
}

const tinyMushroom = ({ color }) => `<g transform="translate(-30 8)">${paper(box(-6, -8, 12, 20, 5), { base: color.sand.light, shade: color.sand.base }, { dx: -2, dy: 0 })}${paper('M-18-6C-18-22-8-28 0-28C8-28 18-22 18-6Z', color.coral, { dx: -3, dy: -3 })}${spot(-7, -15, 3.5, 3.5, '#fff')}${spot(5, -19, 3, 3, '#fff')}</g>`;

// --- the giant trunk the animals live in. Origin = the middle of the door. ---

export function trunk(kit, left, right) {
  const { color, mix } = kit;
  const bark = { base: mix(color.cocoa.light, color.sand.shade, 0.3), shade: mix(color.cocoa.base, color.cocoa.light, 0.35), light: mix(color.cocoa.light, color.sand.light, 0.55) };
  const moss = mix(color.leaf.base, color.lime.base, 0.32);
  const d = `M${left}-1500V20C${left - 4} 66 ${left - 22} 96 ${left - 62} 112C${left - 30} 124 ${left + 10} 116 ${left + 40} 108C${left + 70} 130 ${left + 110} 128 ${left + 130} 110C${left + 170} 130 ${right - 100} 134 ${right - 70} 108C${right - 40} 128 ${right + 40} 130 ${right + 70} 112C${right + 24} 96 ${right + 6} 60 ${right} 10V-1500Z`;
  const grooves = Array.from({ length: Math.floor((right - left) / 46) }, (_, i) => {
    const x = left + 30 + i * 46;
    const y = -160 - (i * 97) % 130;
    return `M${x}-1500Q${x + 10} ${y - 260} ${x - 4} ${y}M${x + 14} ${y + 60}Q${x + 20} ${y + 90} ${x + 12} ${y + 124}`;
  }).join('');
  const porthole = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${paper(oval(0, 0, 40, 44), color.cocoa, { dx: -3, dy: -4 })}<ellipse cy="0" rx="30" ry="34" fill="${color.sun.light}"/><path d="M0-34V34M-30 0H30" stroke="${color.cocoa.base}" stroke-width="6"/>${paper(box(-44, 38, 88, 14, 7), color.cocoa, { dx: -2, dy: -4 })}</g>`;
  return `<ellipse cx="${(left + right) / 2}" cy="118" rx="${(right - left) / 2 + 76}" ry="22" fill="${color.ink.base}" opacity=".13"/>` +
    paper(d, bark, { dx: -16, dy: -6, light: `M${left + 8}-1500H${left + 34}V-60C${left + 30} 20 ${left + 16} 60 ${left - 4} 84C${left + 6} 40 ${left + 8} 0 ${left + 8}-60Z`, lightness: 0.7 }) +
    line(grooves, bark.shade, 7, 'opacity=".55"') +
    `<path d="M${left - 62} 112C${left - 22} 96 ${left - 4} 66 ${left} 30C${left + 16} 54 ${left + 20} 84 ${left + 44} 106C${left + 10} 118 ${left - 30} 124 ${left - 62} 112Z" fill="${moss}" opacity=".85"/>` +
    (right > 200 ? porthole(right - 96, -196, 0.9) + porthole(left + 96, -330, 0.72) : porthole(114, -112, 0.62));
}

// The crooked chimney pipe, where a hat may land. Origin = the opening.
export const chimney = kit => {
  const { color } = kit;
  return line('M30 66C-8 66 0 40 0 14', color.stone.shade, 32) + line('M28 63C-9 63-2 38-2 14', color.stone.base, 24) + line('M-8 44Q-10 30-9 18', color.stone.light, 6) +
    paper(box(-23, -4, 46, 22, 9), color.stone, { dx: -3, dy: -4 }) + spot(0, -1, 15, 5, color.ink.light);
};

// --- the door ---

const DOOR = 'M-66 82V-16C-66-62-36-92 0-92C36-92 66-62 66-16V82Z';
export const HINGE = 62;
export const door = kit => {
  const { color, mix } = kit;
  const leafTone = color.lagoon;
  return `<circle class="glow" r="150" fill="url(#stretchy-weasel-glow)" opacity="0"/>` +
    paper('M-84 90V-16C-84-74-46-110 0-110C46-110 84-74 84-16V90Z', color.cocoa, { dx: -5, dy: -6, light: 'M-76 40V-16C-76-64-46-98-12-102C-46-88-62-58-62-16V40Z' }) +
    `<path d="${DOOR}" fill="${mix(color.tangerine.shade, color.cocoa.base, 0.4)}"/><path d="${DOOR}" fill="${color.sun.light}" transform="translate(0 6) scale(.86 .94)"/>` +
    spot(0, 70, 48, 10, color.tangerine.light) + part('faces', '') +
    part('leaf', paper(`M-128 82V-16C-128-62-98-92-62-92C-26-92 4-62 4-16V82Z`, leafTone, {
      dx: -5, dy: -6, light: 'M-120 30V-16C-120-56-94-84-70-85C-96-72-106-46-106-16V30Z',
      inside: line('M-84-96V90M-40-96V90', leafTone.shade, 4) + line('M-118 48H-6M-116-34H-8', color.sun.shade, 9),
    }) + spot(-62, -36, 22, 24, color.cocoa.base) + spot(-62, -36, 16, 18, color.sun.light) + line('M-62-53V-19M-77-36H-47', color.cocoa.base, 4) +
      part('knob', paper(oval(0, 0, 13, 10), color.berry, { dx: -2, dy: -3 }) + spot(-4, -4, 4, 2.4, '#fff', 'opacity=".9"'), { at: [-108, 14] }), { at: [HINGE, 0] });
};

export const doormat = ({ color }) =>
  line('M-58 0h-12M-54-13h-12M-54 13h-12M58 0h12M54-13h12M54 13h12', color.coral.shade, 5) + paper(oval(0, 0, 60, 27), color.coral, { dx: -3, dy: -5 }) + `<ellipse rx="46" ry="18" cy="-2" fill="none" stroke="${color.sand.light}" stroke-width="5" stroke-dasharray="9 8"/>`;

// --- what stands in the water ---

const wetRing = (rx, ry, y) => `<ellipse cy="${y}" rx="${rx + 12}" ry="${ry + 9}" fill="none" stroke="#fff" stroke-width="6" opacity=".55"/><ellipse cy="${y + 6}" rx="${rx + 6}" ry="${ry + 5}" fill="#2B2350" opacity=".12"/>`;

const snail = ({ color, art }) =>
  line('M10-22L14-40M22-20L30-37', color.sand.shade, 5) + spot(14, -41, 5.5, 5.5, color.ink.base) + spot(31, -38, 5.5, 5.5, color.ink.base) + spot(12.5, -43, 1.8, 1.8, '#fff') + spot(29.5, -40, 1.8, 1.8, '#fff') +
  paper('M-26 20V0C-14-6-2-10 4-18C12-30 32-26 32-10C32 0 28 8 28 20Z', { base: color.sand.base, shade: color.sand.shade }, { dx: -2, dy: -3 }) + line('M14-8Q19-4 25-8', color.ink.base, 3) +
  paper(oval(-12, -8, 21, 20), color.tangerine, { dx: -3, dy: -4 }) + line('M-12-8C-12-14-4-14-4-7C-4 2-20 3-21-8C-21-18-10-23-2-19', color.tangerine.shade, 4.5) + art.cheeks(19, -4, 22, 4);

// r is the radius of the ground it covers.
export function stump(kit, r) {
  const { color, mix, art } = kit;
  const bark = color.cocoa, top = { base: color.sand.base, shade: color.sand.shade };
  const k = r / 90;
  const hole = uid();
  return wetRing(r * 0.98, r * 0.62, r * 0.34) + `<g transform="scale(${r1(k * 100) / 100})">` +
    paper('M-78-34C-78 4-80 28-98 46C-84 64-62 58-54 62C-40 80-14 74-4 72C14 84 36 78 48 64C64 70 88 62 98 48C82 30 78 6 78-34Z', bark, { dx: -9, dy: -3, light: 'M-72-20C-70 10-72 28-86 44C-76 48-66 46-58 44C-60 20-60 0-60-16Z', lightness: 0.6 }) +
    line('M-34 2Q-36 26-42 46M-6 8Q-8 34-6 54M26 4Q28 28 36 46M56-8Q58 12 66 30', bark.shade, 6) +
    paper(oval(0, -36, 79, 43), top, { dx: -2, dy: -5 }) + `<g fill="none" stroke="${top.shade}" stroke-width="5"><ellipse cx="-2" cy="-39" rx="62" ry="32"/><ellipse cx="-2" cy="-39" rx="45" ry="22"/></g>` +
    spot(0, -36, 28, 13, color.cocoa.shade) + spot(0, -33, 25, 10, color.ink.base) +
    `<clipPath id="${hole}"><path d="M-60-200H60V-34H28A28 13 0 0 1-28-34H-60Z"/></clipPath><g clip-path="url(#${hole})">${part('snail', snail(kit), { at: [0, 26] })}</g>` +
    `<path d="${art.blob(26, 7, 3)}" transform="translate(-70 -18) scale(1 .8)" fill="${mix(color.leaf.base, color.lime.base, 0.4)}"/><path d="${art.blob(16, 7, 5)}" transform="translate(-74 -26) scale(1 .8)" fill="${color.lime.base}"/><path d="${art.blob(15, 7, 6)}" transform="translate(66 38)" fill="${mix(color.leaf.base, color.lime.base, 0.4)}"/></g>`;
}

const mushroom = kit => {
  const { color, art } = kit;
  return paper(box(-11, -14, 22, 34, 9), { base: color.sand.light, shade: color.sand.base }, { dx: -3, dy: 0 }) + art.eyes(0, 0, 11, 2.8) +
    paper('M-36-10C-36-40-16-54 0-54C16-54 36-40 36-10C24-4-24-4-36-10Z', color.coral, { dx: -4, dy: -5 }) + spot(-15, -26, 7, 6, '#fff') + spot(8, -38, 6, 5, '#fff') + spot(20, -20, 5.5, 4.5, '#fff');
};

// a and b are where it lies on the stage; its sawn end is at b.
export function log(kit, a, b, r, mushroomBack = 210) {
  const bark = kit.color.cocoa, inside = kit.color.sand;
  const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const stroke = (color, width, dx, dy, more = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" transform="translate(${dx} ${dy})" ${more}/>`;
  const along = len - mushroomBack;
  const m = { x: a.x + ((b.x - a.x) * along) / len, y: a.y + ((b.y - a.y) * along) / len };
  const vertical = Math.abs(b.y - a.y) > Math.abs(b.x - a.x);
  return stroke('#fff', r * 2 + 24, 0, 4, 'opacity=".45" stroke-linecap="round"') + stroke('#2B2350', r * 2 + 10, 5, 9, 'opacity=".12" stroke-linecap="round"') +
    stroke(bark.shade, r * 2, 0, 0) + stroke(bark.base, r * 2 - 14, vertical ? -7 : 0, vertical ? 0 : -7) +
    stroke(bark.light, 9, vertical ? -r * 0.62 : 0, vertical ? 0 : -r * 0.62, 'opacity=".65" stroke-linecap="round" stroke-dasharray="70 26 120 34"') +
    stroke(bark.shade, 6, vertical ? -r * 0.12 : 0, vertical ? 0 : -r * 0.12, 'opacity=".7" stroke-linecap="round" stroke-dasharray="46 30 90 44"') +
    stroke(bark.shade, 6, vertical ? r * 0.36 : 0, vertical ? 0 : r * 0.36, 'opacity=".7" stroke-linecap="round" stroke-dasharray="80 40 34 28"') +
    `<g transform="translate(${b.x} ${b.y}) rotate(${turn})">${paper(oval(0, 0, r * 0.62, r + 3), bark, { dx: 0, dy: 0 })}${spot(2, 0, r * 0.5, r - 7, inside.base)}<g fill="none" stroke="${inside.shade}" stroke-width="4.5"><ellipse cx="2" rx="${r * 0.33}" ry="${r * 0.55}"/><ellipse cx="2" rx="${r * 0.14}" ry="${r * 0.24}"/></g></g>` +
    `<g transform="translate(${r1(m.x)} ${r1(m.y - (vertical ? 4 : r * 0.7))})">${part('mushroom', mushroom(kit))}</g>`;
}

export function island(kit) {
  const { color, mix } = kit;
  const moss = { base: mix(color.leaf.base, color.lime.base, 0.45), shade: color.leaf.shade, light: color.lime.light };
  return wetRing(74, 34, 14) + paper('M-78 16C-78-2-60-12 0-12C60-12 78-2 78 16C78 36 44 46 0 46C-44 46-78 36-78 16Z', { base: color.cocoa.light, shade: color.cocoa.base }, { dx: -4, dy: -5 }) +
    part('dome', paper('M-72 10C-74-20-40-44 0-44C40-44 74-20 72 10C70 24 40 30 0 30C-40 30-70 24-72 10Z', moss, { dx: -7, dy: -8, light: 'M-58-2C-50-24-24-36 2-37C-22-26-38-14-42 4Z' }) +
      spot(34, -8, 8, 6, moss.shade, 'opacity=".5"') + spot(12, 14, 10, 6, moss.shade, 'opacity=".5"') + spot(-30, 14, 7, 5, moss.shade, 'opacity=".5"') +
      part('tuft', line('M0 0Q-4-18-14-28M2 0Q3-20 2-36M4 0Q10-16 20-24', color.leaf.shade, 6) + spot(2, -38, 6, 6, color.sun.base), { at: [50, 2] }));
}

// Pieces of a reed wall: mud below everything, and tufts in front of Wilf.
export const mudBank = (kit, a, b, r) => {
  const { color, mix } = kit;
  const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const mud = mix(color.cocoa.light, color.sand.shade, 0.35);
  return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#fff" stroke-width="${r * 2 + 20}" opacity=".45" transform="translate(0 4)"/><path d="${d}" stroke="${mix(color.cocoa.base, color.cocoa.light, 0.4)}" stroke-width="${r * 2}" transform="translate(3 6)"/><path d="${d}" stroke="${mud}" stroke-width="${r * 2}"/><path d="${d}" stroke="${mix(color.leaf.base, color.lime.base, 0.4)}" stroke-width="${r * 1.5}" transform="translate(-1 -4)"/></g>`;
};

// One clump of reeds: a fan of blades with round feet, dark behind and light in front, and in every
// third one a cattail.
export function tuft(kit, i) {
  const { color, mix } = kit;
  const h = 60 + (i * 29) % 26, lean = ((i * 17) % 13) - 6;
  const fresh = mix(color.leaf.base, color.lime.base, 0.45);
  const blade = (x, height, bend, tone, w = 8) =>
    `<path d="M${x - w} 2Q${x - w + bend * 0.25} ${-height * 0.55} ${x + bend} ${-height}Q${x + w + bend * 0.45} ${-height * 0.45} ${x + w} 2Q${x} 14 ${x - w} 2Z" fill="${tone}"/>`;
  const cattail = `${line(`M3 0Q4-40 ${8 + lean} ${-h - 10}`, color.leaf.shade, 4)}<g transform="translate(${8 + lean} ${-h - 24}) rotate(${lean})">${paper(box(-8.5, -21, 17, 42, 8.5), color.cocoa, { dx: -3, dy: -2 })}${line('M0-21V-31', color.cocoa.base, 3)}</g>`;
  return blade(-17, h * 0.74, -20 + lean, color.leaf.shade) + blade(17, h * 0.8, 21 + lean, color.leaf.shade) +
    (i % 3 === 1 ? cattail : '') +
    blade(-8, h * 0.98, -7 + lean, color.leaf.base, 9) + blade(9, h * 0.86, 9 + lean, color.leaf.base, 9) +
    blade(i % 2 ? -2 : 3, h * 0.6, lean * 0.7, fresh, 7);
}

export const lily = kit => {
  const { color } = kit;
  const petal = (turn, tone, len = 40) => `<path d="M-13 0C-17-20-8 ${-len} 0 ${-len - 6}C8 ${-len} 17-20 13 0Z" fill="${tone}" transform="rotate(${turn})"/>`;
  const pink = color.berry.light, deep = color.berry.base, pale = kit.mix(pink, '#ffffff', 0.5);
  return `<ellipse cy="6" rx="66" ry="36" fill="#2B2350" opacity=".1"/>` + paper('M10-2L58-20C70 6 40 36-4 35C-44 34-66 14-60-8C-54-28-26-36 6-34C26-33 42-28 50-24Z', { base: kit.mix(color.leaf.base, color.leaf.light, 0.35), shade: color.leaf.shade, light: color.leaf.light }, { dx: -4, dy: -5 }) +
    line('M4-2L-42-14M2 0L-34 20M6 2L8 28', color.leaf.shade, 3, 'opacity=".5"') +
    part('bud', `<g transform="translate(0 0)">${petal(-20, deep, 34)}${petal(20, deep, 34)}${petal(0, pink, 40)}</g>`) +
    part('bloom', [-78, 78, -52, 52].map(t => petal(t, deep, 36)).join('') + [-26, 26].map(t => petal(t, pink, 40)).join('') + petal(0, pale, 42) + [-50, 50].map(t => petal(t, pale, 22)).join('') + spot(0, -4, 12, 9, color.sun.base) + spot(-3, -7, 5, 3, color.sun.light), { hidden: true });
};

// Bushes on the far shore, where a log or a reed wall comes out of the forest.
export const shoreBush = kit => {
  const { art, color, mix } = kit;
  const tone = { base: mix(color.leaf.light, color.leaf.base, 0.12), shade: mix(color.leaf.light, color.leaf.base, 0.42), light: color.leaf.light };
  const clump = (x, y, r) => `<g transform="translate(${x} ${y})">${paper(art.leafy(r, 8), tone, { dx: -6, dy: -7 })}</g>`;
  return clump(-104, -8, 34) + clump(100, -6, 36) + clump(-56, -14, 44) + clump(48, -16, 46) + clump(-4, -10, 40);
};
