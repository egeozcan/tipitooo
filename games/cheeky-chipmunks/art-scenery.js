// The clearing: everything the party happens in. Quieter than whoever lives there.

const span = { x: -1500, w: 4200 };

const tones = ({ color: c, mix }, sunny) => sunny
  ? { far: mix(c.leaf.light, c.ocean.light, 0.45), mid: mix(c.leaf.base, c.lime.base, 0.25), midShade: mix(c.leaf.base, c.leaf.shade, 0.45), midLight: mix(c.leaf.light, c.lime.light, 0.4), trunk: mix(c.cocoa.base, c.sand.shade, 0.25), grass: mix(c.leaf.light, c.lime.base, 0.35), grassLight: mix(c.lime.light, c.leaf.light, 0.35), grassShade: mix(c.leaf.base, c.lime.base, 0.35) }
  : { far: mix(mix(c.lagoon.light, c.stone.light, 0.65), c.stone.base, 0.2), mid: mix(c.leaf.base, c.stone.base, 0.58), midShade: mix(c.leaf.shade, c.stone.shade, 0.52), midLight: mix(c.leaf.light, c.stone.light, 0.5), trunk: mix(c.cocoa.base, c.stone.base, 0.5), grass: mix(c.leaf.base, c.stone.base, 0.36), grassLight: mix(c.leaf.light, c.stone.base, 0.4), grassShade: mix(c.leaf.shade, c.stone.shade, 0.3) };

// Slim enough that only the lowest branches of two neighbours touch; otherwise sky shows through in odd little holes.
const fir = (x, y, h) => [[0, 0.1, 0.4], [0.22, 0.145, 0.7], [0.46, 0.2, 1.04]].map(([top, half, foot]) => {
  const t = y - h * (1 - top), f = y - h * (1 - foot), w = h * half;
  return `M${x} ${t}C${x + w * 0.3} ${t + (f - t) * 0.45} ${x + w * 0.7} ${f - 10} ${x + w} ${f}H${x - w}C${x - w * 0.7} ${f - 10} ${x - w * 0.3} ${t + (f - t) * 0.45} ${x} ${t}Z`;
}).join('');

// Tall trees at the back, low bushes in front of them, always the same wood.
const FAR = Array.from({ length: 22 }, (_, i) => [-1000 + i * 150 + ((i * 53) % 28), 522, 300 + ((i * 97) % 5) * 34]);
const TREES = [[-560, 510, 190], [-250, 520, 230], [20, 505, 200], [1230, 512, 230], [1500, 520, 190], [1800, 510, 230]];
const BUSHES = [[-120, 514, 74], [185, 516, 62], [330, 520, 46], [640, 520, 44], [980, 518, 56], [1085, 516, 74], [1380, 518, 80], [-400, 518, 80]];

const crown = ({ art }, r, t) => `<path d="${art.leafy(r, 9)}" fill="${t.midShade}"/><path d="${art.leafy(r * 0.88, 9)}" fill="${t.mid}" transform="translate(${-r * 0.08} ${-r * 0.09})"/><path d="${art.leafy(r * 0.34, 6)}" fill="${t.midLight}" opacity=".6" transform="translate(${-r * 0.36} ${-r * 0.4})"/>`;

function woods(kit, t) {
  const tree = ([x, y, r]) => `<g transform="translate(${x} ${y})"><path d="M-26 6C-16-60-18-150-22-260H22C18-150 16-60 30 6Z" fill="${t.trunk}"/><g transform="translate(0 ${-r * 1.5})">${crown(kit, r, t)}</g></g>`;
  const bush = ([x, y, r]) => `<g transform="translate(${x} ${y - r * 0.35})">${crown(kit, r, t)}</g>`;
  return `<path d="${FAR.map(f => fir(...f)).join('')}" fill="${t.far}"/>${TREES.map(tree).join('')}${BUSHES.map(bush).join('')}`;
}

function meadow(t) {
  const tuft = (x, y) => `<path d="M${x - 16} ${y}Q${x - 14} ${y - 14} ${x - 20} ${y - 24}Q${x - 6} ${y - 14} ${x - 4} ${y - 4}Q${x - 2} ${y - 22} ${x + 3} ${y - 32}Q${x + 8} ${y - 16} ${x + 6} ${y - 4}Q${x + 12} ${y - 16} ${x + 22} ${y - 20}Q${x + 14} ${y - 10} ${x + 16} ${y}Z" fill="${t.grassShade}"/>`;
  return `<path d="M${span.x} 540Q-900 490-400 516T600 512T1600 518T2700 530V2700H${span.x}Z" fill="${t.grass}"/>
    <path d="M${span.x} 540Q-900 490-400 516T600 512T1600 518T2700 530V552Q1700 530 1100 536T-200 536T${span.x} 566Z" fill="${t.grassLight}"/>
    <path d="M${span.x} 700Q-700 640-100 690T900 676T1900 690T2700 680V2700H${span.x}Z" fill="${t.grassShade}" opacity=".35"/>
    ${[[60, 600], [-140, 640], [1110, 596], [1290, 640], [1185, 700], [-60, 740], [350, 600], [760, 610], [-330, 610], [1480, 610]].map(p => tuft(...p)).join('')}`;
}

export const sceneryDefs = ({ color: c, mix }) => `
  <linearGradient id="cheeky-chipmunks-grey" x2="0" y2="1"><stop stop-color="${mix(c.stone.light, c.stone.base, 0.45)}"/><stop offset="1" stop-color="${mix(c.lagoon.light, c.stone.light, 0.62)}"/></linearGradient>
  <linearGradient id="cheeky-chipmunks-blue" x2="0" y2="1"><stop stop-color="${c.ocean.light}"/><stop offset="1" stop-color="${mix(c.sand.light, c.lagoon.light, 0.35)}"/></linearGradient>`;

const sheet = (y, h, fill) => `<rect x="${span.x}" y="${y}" width="${span.w}" height="${h}" fill="${fill}"/>`;

// Two whole worlds on top of each other: `.sunny` fades in over the grey one.
export function clearing(kit) {
  const grey = tones(kit, false), sunny = tones(kit, true);
  const ink = kit.color.ink.base;
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="${grey.grass}"/>
    ${sheet(-1500, 2300, 'url(#cheeky-chipmunks-grey)')}<g class="sunny" opacity="0">${sheet(-1500, 2300, 'url(#cheeky-chipmunks-blue)')}</g>
    <g class="land">${woods(kit, grey)}${meadow(grey)}<g class="sunny" opacity="0">${woods(kit, sunny)}${meadow(sunny)}</g></g>
    <rect class="gloom" x="-1500" y="-1500" width="4200" height="4200" fill="${ink}" opacity=".22"/>`;
}

export function log(kit, w, h) {
  const { color: c, mix } = kit;
  const bark = mix(c.cocoa.base, c.stone.base, 0.26), shade = mix(c.cocoa.shade, c.stone.shade, 0.16), light = mix(c.cocoa.light, c.stone.base, 0.25);
  const moss = mix(c.leaf.base, c.lime.base, 0.4), mossShade = mix(c.leaf.shade, c.lime.shade, 0.3);
  const end = w - h * 0.24;
  const grooves = Array.from({ length: Math.floor((w - h) / 105) }, (_, i) => {
    const x = h * 0.5 + 24 + i * 105, y = h * (0.42 + ((i * 7) % 4) * 0.12);
    return `M${x} ${y}q26-7 ${44 + ((i * 5) % 3) * 12} 0`;
  }).join('');
  const mossy = (x, s) => `<g transform="translate(${x} 0) scale(${s})"><path d="M-70 2C-64-12-44-8-36-10C-24-20-4-12 4-12C20-20 36-10 42-10C58-12 70-4 72 4C66 14 58 10 52 18C44 30 34 26 28 14C18 10 12 24 2 24C-10 22-8 10-22 14C-34 26-46 22-50 12C-60 12-68 12-70 2Z" fill="${mossShade}"/><path d="M-66 0C-60-11-44-7-36-9C-24-18-4-11 4-11C20-18 36-9 42-9C54-10 62-6 66 0C52 6 44 8 38 12C28 4 16 8 4 14C-8 6-20 6-34 14C-46 8-56 8-66 0Z" fill="${moss}"/></g>`;
  return `<ellipse cx="${w / 2}" cy="${h}" rx="${w / 2}" ry="${h * 0.16}" fill="${c.ink.base}" opacity=".2"/>
    <path d="M${h * 0.24} 0H${end}Q${w + 6} ${h * 0.12} ${w} ${h * 0.55}Q${w - 4} ${h * 0.96} ${end} ${h}H${h * 0.24}Z" fill="${bark}"/>
    <path d="M${h * 0.24} ${h * 0.7}Q${w * 0.5} ${h * 0.82} ${w - 2} ${h * 0.62}Q${w - 8} ${h * 0.96} ${end} ${h}H${h * 0.24}Z" fill="${shade}"/>
    <path d="M${h * 0.4} ${h * 0.14}H${end - 30}" stroke="${light}" stroke-width="9" stroke-linecap="round"/>
    <path d="${grooves}" fill="none" stroke="${shade}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="${h * 0.27}" cy="${h * 0.5}" rx="${h * 0.27}" ry="${h * 0.5}" fill="${light}"/>
    <ellipse cx="${h * 0.26}" cy="${h * 0.5}" rx="${h * 0.21}" ry="${h * 0.4}" fill="${mix(c.sand.base, c.stone.base, 0.2)}"/>
    <path d="M${h * 0.26} ${h * 0.24}a${h * 0.13} ${h * 0.26} 0 1 0 .1 0M${h * 0.26} ${h * 0.4}a${h * 0.05} ${h * 0.1} 0 1 0 .1 0" fill="none" stroke="${light}" stroke-width="6"/>
    ${mossy(w * 0.262, 0.8)}${mossy(w * 0.49, 0.68)}${mossy(w * 0.955 - 10, 0.7)}`;
}

export const mushrooms = ({ color: c, mix }) => {
  const shroom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0C-6 14-8 24-10 32Q0 38 11 32C8 22 8 14 8 0Z" fill="${c.sand.light}"/><path d="M-30 4C-32-18-14-30 0-30S32-18 30 4Q0 14-30 4Z" fill="${mix(c.coral.base, c.stone.base, 0.2)}"/><path d="M0-30C16-30 32-18 30 4Q16 9 2 9C16 0 14-20 0-30Z" fill="${mix(c.coral.shade, c.stone.base, 0.2)}"/><circle cx="-13" cy="-8" r="4.5" fill="${c.snow.shade}"/><circle cx="3" cy="-18" r="4" fill="${c.snow.shade}"/><circle cx="13" cy="-3" r="4" fill="${c.snow.shade}"/></g>`;
  return shroom(-16, 0, 0.8) + shroom(16, 8, 0.6);
};

export function stump(kit) {
  const { color: c, mix } = kit;
  const bark = mix(c.cocoa.base, c.stone.base, 0.26), shade = mix(c.cocoa.shade, c.stone.shade, 0.16), light = mix(c.cocoa.light, c.stone.base, 0.25), wood = mix(c.sand.base, c.stone.base, 0.2);
  return `<ellipse cx="0" cy="150" rx="260" ry="26" fill="${c.ink.base}" opacity=".18"/>
    <path d="M-204 0C-196 60-214 108-262 146C-200 156-180 140-150 134C-110 170-60 150-30 146C30 172 90 160 140 134C180 142 220 156 262 146C214 108 196 60 204 0Z" fill="${bark}"/>
    <path d="M204 0C196 60 214 108 262 146C220 156 180 142 140 134C110 150 78 158 48 158C110 110 130 60 124 0Z" fill="${shade}"/>
    <path d="M-150 44V92M-84 52V120M-14 56V100M52 52V112M160 44V90" stroke="${shade}" stroke-width="7" stroke-linecap="round"/>
    <ellipse rx="210" ry="34" fill="${light}"/><ellipse cx="-3" cy="-3" rx="194" ry="28" fill="${wood}"/>
    <ellipse cx="-14" cy="-3" rx="136" ry="18" fill="none" stroke="${light}" stroke-width="5"/><ellipse cx="-24" cy="-3" rx="74" ry="9" fill="none" stroke="${light}" stroke-width="5"/>`;
}

// --- weather ---
const CLOUD = 'M-214 74C-276 72-288 4-226-10C-240-66-160-92-128-58C-108-118-6-128 22-74C52-112 138-100 142-42C196-58 238-16 218 20C266 32 254 78 206 74Z';
export function cloud({ color: c, mix, art }) {
  return `<g class="grey"><path d="${CLOUD}" fill="${mix(c.stone.shade, c.ink.light, 0.12)}"/>
      <path d="${CLOUD}" fill="${mix(c.stone.base, c.stone.light, 0.35)}" transform="translate(-8 -13) scale(.965 .9)"/>
      <path d="M-190-18C-198-50-150-70-122-40C-98-88-20-96 6-52" fill="none" stroke="${mix(c.stone.light, '#ffffff', 0.35)}" stroke-width="14" stroke-linecap="round"/></g>
    <g class="white" opacity="0"><path d="${CLOUD}" fill="${c.snow.shade}"/><path d="${CLOUD}" fill="${c.snow.base}" transform="translate(-8 -13) scale(.965 .9)"/></g>
    <g class="face"><g class="cross">${art.eyes(-6, 6, 96, 13, { lid: 0.42, look: [0, 0.8] })}<path d="M-26 42Q-6 28 14 42" fill="none" stroke="${c.ink.base}" stroke-width="7" stroke-linecap="round"/>
        <path d="M-72-18L-38-10M60-18L26-10" stroke="${c.ink.base}" stroke-width="7" stroke-linecap="round"/></g>
      <g class="oof" opacity="0">${art.eyes(-6, 4, 96, 17)}<ellipse cx="-6" cy="42" rx="13" ry="16" fill="${c.ink.base}"/></g>
      ${art.cheeks(-6, 30, 150, 17)}</g>`;
}

export const bunting = ({ color: c }, points) => {
  const flag = (p, i) => {
    const tone = [c.coral, c.lagoon, c.sun, c.berry][i % 4];
    const shape = i % 2 ? 'M-27 0H27C27 34 14 50 0 50S-27 34-27 0Z' : 'M-28 0H28L0 58Z';
    return `<g transform="translate(${p.x} ${p.y})"><g class="flag"><path d="${shape}" fill="${tone.base}" stroke="${tone.base}" stroke-width="6" stroke-linejoin="round"/><path d="M6 0H28${i % 2 ? 'C27 34 14 50 0 50C10 36 12 14 6 0' : 'L0 58Q12 24 6 0'}Z" fill="${tone.shade}" stroke="${tone.shade}" stroke-width="4" stroke-linejoin="round"/></g></g>`;
  };
  const line = `M${points[0].x} ${points[0].y}${points.slice(1).map(p => `L${p.x} ${p.y}`).join('')}`;
  return `<path d="${line}" fill="none" stroke="${c.sand.light}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>${points.slice(1, -1).map(flag).join('')}`;
};

export const puddle = ({ color: c, mix }) => `
  <ellipse cx="2" cy="4" rx="104" ry="19" fill="${mix(c.ocean.shade, c.stone.shade, 0.5)}"/><ellipse rx="100" ry="16" fill="${mix(c.ocean.light, c.stone.light, 0.35)}"/>
  <path d="M-66-3Q-40-11-8-10M10-10H18" fill="none" stroke="${c.snow.base}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;

const FLOWER_TONES = ['sun', 'coral', 'grape', 'snow'];
export function flower(kit, i) {
  const { color: c, mix } = kit;
  const tone = c[FLOWER_TONES[i % 4]];
  const petals = i % 2
    ? Array.from({ length: 5 }, (_, k) => `<path transform="rotate(${k * 72})" d="M0-4C-20-14-18-40 0-42C18-40 20-14 0-4Z" fill="${k === 1 || k === 2 ? tone.shade : tone.base}"/>`)
    : Array.from({ length: 7 }, (_, k) => `<ellipse transform="rotate(${k * 51.4})" cy="-26" rx="12" ry="19" fill="${k > 0 && k < 4 ? tone.shade : tone.base}"/>`);
  const heart = i % 4 === 0 ? c.tangerine : c.sun;
  return `<path d="M0 0Q6 40-2 74" fill="none" stroke="${c.leaf.shade}" stroke-width="9" stroke-linecap="round"/><path d="M1 52C18 28 36 32 42 36C36 54 18 60 1 52Z" fill="${mix(c.leaf.base, c.leaf.shade, 0.4)}"/>
    <g class="bud"><path d="M0-34C16-22 18-4 10 8H-10C-18-4-16-22 0-34Z" fill="${tone.shade}"/><path d="M-14 6C-20-6-12-16-6-20C-6-10 0-6 0-6S6-10 6-20C12-16 20-6 14 6Q0 16-14 6Z" fill="${c.leaf.base}"/></g>
    <g class="bloom" transform="scale(0)">${petals.join('')}<circle r="12.5" fill="${heart.shade}"/><circle cx="-1.5" cy="-2" r="10" fill="${heart.base}"/></g>`;
}

// --- the secret ---
export function sun(kit, mood = 'asleep') {
  const { color: c, art } = kit;
  const face = {
    asleep: art.eyes(0, -14, 92, 17, { asleep: true }) + `<path d="M-13 30Q0 40 13 30" fill="none" stroke="${c.ink.base}" stroke-width="7" stroke-linecap="round"/>`,
    yawn: art.eyes(0, -24, 92, 15, { asleep: true }) + `<ellipse cx="0" cy="36" rx="25" ry="32" fill="${c.ink.shade}"/><ellipse cx="0" cy="54" rx="15" ry="11" fill="${c.coral.base}"/>`,
    beam: art.eyes(0, -16, 92, 16) + art.smile(0, 16, 66, { open: true }),
    giggle: art.eyes(0, -14, 92, 17, { happy: true }) + art.smile(0, 14, 74, { open: true }),
  }[mood];
  return `<circle r="118" fill="${c.sun.shade}"/><path d="M-110-26A113 113 0 0 1 90-68C104 10 60 84-44 104A113 113 0 0 1-110-26Z" fill="${c.sun.base}"/>
    <path d="M-86-30Q-72-74-28-88" fill="none" stroke="${c.sun.light}" stroke-width="15" stroke-linecap="round"/>${art.cheeks(0, 18, 146, 21)}${face}`;
}
export const sunRays = ({ color: c }) => Array.from({ length: 12 }, (_, i) =>
  `<path transform="rotate(${i * 30})" d="M-19-126Q-9-${i % 2 ? 178 : 166} 0-${i % 2 ? 182 : 168}Q9-${i % 2 ? 178 : 166} 19-126Z" fill="${i % 2 ? c.sun.base : c.tangerine.light}" stroke="${i % 2 ? c.sun.base : c.tangerine.light}" stroke-width="10" stroke-linejoin="round"/>`).join('');

export const ENCORES = {
  moon: ({ color: c, art }) => `
    <path d="M20-50C-28-60-62-24-60 12C-58 46-22 66 14 58C40 52 54 36 58 18C36 32 14 24 8 2C3-18 8-38 20-50Z" fill="${c.sand.shade}"/>
    <path d="M12-51C-28-56-58-22-56 11C-54 40-26 58 4 55C28 52 40 42 48 32C24 38 4 24 0 2C-3-20 2-40 12-51Z" fill="${c.sand.light}"/>
    ${art.eyes(-26, -4, 32, 7.5)}${art.cheeks(-26, 13, 48, 8)}<path d="M-35 15Q-26 25-16 15" fill="none" stroke="${c.ink.base}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-58-16C-60-60-24-84 14-80C40-76 58-54 62-28C48-44 34-50 22-48C-6-54-34-44-46-14Z" fill="${c.grape.base}"/><path d="M14-80C40-76 58-54 62-28C48-44 34-50 22-48C28-60 24-72 14-80Z" fill="${c.grape.shade}"/>
    <path d="M-56-14C-44-44-12-56 22-50" fill="none" stroke="${c.grape.light}" stroke-width="14" stroke-linecap="round"/><circle cx="62" cy="-22" r="12" fill="${c.sun.base}"/>`,
  rainbow: ({ color: c, art }) => {
    const bands = ['coral', 'tangerine', 'sun', 'leaf', 'ocean'];
    return `<g class="scarf" fill="none" stroke-linecap="butt">${bands.map((b, i) => `<path d="M-${66 - i * 10} 46A${66 - i * 10} ${70 - i * 10} 0 0 1 ${66 - i * 10} 46" stroke="${c[b].base}" stroke-width="10.6"/>`).join('')}</g>
      ${[-1, 1].map(s => `<g transform="translate(${s * 46} 52)">${art.cloud(56)}</g>`).join('')}${art.eyes(0, 4, 34, 7)}${art.cheeks(0, 16, 50, 7)}<path d="M-9 14Q0 24 9 14" fill="none" stroke="${c.ink.base}" stroke-width="4.5" stroke-linecap="round"/>`;
  },
  snowman: ({ color: c, art }) => `
    <path class="wave" d="M34 6L62-22M54-14L68-14" stroke="${c.cocoa.base}" stroke-width="7" stroke-linecap="round"/><path d="M-34 8L-58 22" stroke="${c.cocoa.base}" stroke-width="7" stroke-linecap="round"/>
    <circle cy="28" r="36" fill="${c.snow.shade}"/><circle cx="-4" cy="25" r="31" fill="${c.snow.base}"/><circle cy="-24" r="28" fill="${c.snow.shade}"/><circle cx="-3" cy="-26" r="24.5" fill="${c.snow.base}"/>
    <path d="M-26-4Q0 10 26-4L24 8Q0 20-24 8Z" fill="${c.coral.base}"/><path d="M8 10L22 6L24 32L10 34Z" fill="${c.coral.shade}"/>
    ${art.eyes(0, -30, 24, 5.5)}<path d="M-2-24L24-16L-2-14Z" fill="${c.tangerine.base}"/><path d="M-10-10Q-4-4 4-6" fill="none" stroke="${c.ink.base}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="0" cy="28" r="4" fill="${c.ink.base}"/><circle cx="0" cy="44" r="4" fill="${c.ink.base}"/><path d="M-20-48H20M-13-50V-72H13V-50Z" fill="${c.ink.light}" stroke="${c.ink.light}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`,
  star: ({ color: c, art }) => `
    <path d="M10-34C40-70 74-78 92-74C74-62 62-50 56-34ZM30-8C64-30 90-32 104-26C84-18 72-8 62 6ZM22 14C44 6 66 10 76 18C58 18 46 24 36 34Z" fill="${c.sun.light}" opacity=".9"/>
    <g transform="translate(-8 6) rotate(-10)">${art.star(46)}${art.eyes(-2, -4, 26, 7)}${art.cheeks(-2, 10, 44, 7)}<path d="M-10 8Q-2 17 6 8" fill="none" stroke="${c.ink.base}" stroke-width="4.5" stroke-linecap="round"/></g>`,
};

// The first hint of the encore, painted on Nub's other cheek.
export const SHIMMER = {
  moon: ({ color: c }) => `<circle r="25" fill="${c.stone.light}" opacity=".9"/><path d="M4-18A19 19 0 1 0 17 8A16 16 0 0 1 4-18Z" fill="${c.snow.base}"/>`,
  rainbow: ({ color: c }) => ['coral', 'sun', 'leaf', 'ocean'].map((b, i) => `<path d="M${-24 + i * 4} 12A${24 - i * 4} ${26 - i * 4} 0 0 1 ${24 - i * 4} 12" fill="none" stroke="${c[b].base}" stroke-width="5"/>`).join(''),
  snowman: ({ color: c }) => `<circle r="25" fill="${c.ocean.light}" opacity=".7"/>${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0-17V17" stroke="${c.snow.base}" stroke-width="6" stroke-linecap="round"/>`).join('')}`,
  star: ({ color: c, art }) => `<circle r="25" fill="${c.sun.light}" opacity=".9"/><path d="${art.starPath(18)}" fill="${c.snow.base}"/>`,
};

// --- the wish bubble ---
const PUFF = 'M-62 84C-102 86-114 44-92 26C-120-4-96-52-60-48C-48-94 22-104 44-66C84-78 116-34 94 0C120 26 98 76 62 72C46 104-38 108-62 84Z';
export const bubble = ({ color: c }, wide) => `<g transform="scale(${wide ? '1.42 .98' : '1.02 1.02'})"><path d="${PUFF}" fill="${c.stone.light}" transform="translate(4 8)"/><path d="${PUFF}" fill="${c.snow.base}"/></g>`;
export const bubbleDot = ({ color: c }, r) => `<circle cx="2" cy="3" r="${r}" fill="${c.stone.light}"/><circle r="${r}" fill="${c.snow.base}"/>`;
