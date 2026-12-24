// The farmyard: sky, hills, barn, hay stack and weathervane.
import { ink, lerp } from './art-base.js';
import { creamOf, lobedEdge } from './art-corn.js';

const ID = 'popcorn-pony';
const FAR = 1500; // scenery bleeds this far beyond the safe box

// Three late afternoons: [top, middle, horizon].
export const skies = ({ color, mix }) => [
  [mix(color.grape.light, color.snow.base, 0.55), mix(color.tangerine.light, color.snow.base, 0.62), mix(color.tangerine.light, color.snow.base, 0.4)],
  [mix(color.ocean.light, color.snow.base, 0.55), mix(color.berry.light, color.snow.base, 0.65), mix(color.coral.light, color.snow.base, 0.5)],
  [mix(color.grape.light, color.snow.base, 0.4), mix(color.grape.light, color.snow.base, 0.7), mix(color.sun.light, color.snow.base, 0.45)],
];

export const farmDefs = ([top, middle, low]) =>
  `<linearGradient id="${ID}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="520"><stop stop-color="${top}"/><stop offset=".55" stop-color="${middle}"/><stop offset="1" stop-color="${low}"/></linearGradient>`;

const hillTones = ({ color, mix }) => {
  const pale = mix(color.leaf.light, color.sand.light, 0.55);
  return { far: mix(pale, color.snow.base, 0.3), near: pale, shade: mix(pale, color.leaf.base, 0.22), bush: mix(pale, color.leaf.base, 0.34) };
};
export const barnTones = ({ color, mix }) => {
  const wall = mix(color.coral.shade, color.sand.base, 0.5);
  return { wall, shade: mix(wall, color.cocoa.base, 0.28), plank: mix(wall, color.cocoa.base, 0.16), trim: color.sand.light, roof: mix(color.cocoa.base, color.sand.base, 0.3), roofShade: mix(color.cocoa.base, color.sand.base, 0.12), dark: mix(color.cocoa.shade, ink, 0.35) };
};
export const yardTones = ({ color, mix }) => {
  const floor = mix(color.sand.shade, color.cocoa.light, 0.35);
  return { floor, shade: mix(floor, color.cocoa.base, 0.16), light: mix(floor, color.sand.light, 0.35) };
};

function hills(kit, { far, near }) {
  const tone = hillTones(kit);
  return `<path d="M${-FAR} ${far + 60}C-900 ${far - 60}-500 ${far + 30}-120 ${far + 10}S420 ${far - 34} 760 ${far + 8}S1300 ${far - 40} 1700 ${far + 20}S2400 ${far - 20} 2700 ${far + 40}V2700H${-FAR}Z" fill="${tone.far}"/>
    <path d="M${-FAR} ${near + 20}C-800 ${near - 70}-300 ${near - 50} 60 ${near}S700 ${near + 60} 1100 ${near + 10}S2000 ${near - 60} 2700 ${near + 20}V2700H${-FAR}Z" fill="${tone.near}"/>
    <path d="M-700 ${near + 62}C-300 ${near - 4} 40 ${near + 30} 420 ${near + 90}C200 ${near + 60}-300 ${near + 50}-700 ${near + 62}Z" fill="${tone.shade}" opacity=".5"/>`;
}

const bush = ({ art }, x, y, r, tone) =>
  `<path transform="translate(${x} ${y})" d="${art.leafy(r, 9)}" fill="${tone.bush}"/><path transform="translate(${x - r * 0.08} ${y - r * 0.1})" d="${art.leafy(r * 0.86, 9)}" fill="${tone.shade}"/>`;

const fencePosts = ({ from, to }) => Array.from({ length: Math.floor((to - from) / 82) + 1 }, (_, i) => from + i * 82);

export const fenceSvg = (kit, fence) => {
  const { from, to, y } = fence;
  const { color, mix } = kit;
  const wood = mix(color.sand.light, color.stone.light, 0.35), shade = mix(wood, color.cocoa.base, 0.28);
  const rail = dy => `<path d="M${from - 20} ${y + dy}H${to + 20}" stroke="${shade}" stroke-width="13" stroke-linecap="round"/><path d="M${from - 20} ${y + dy - 2}H${to + 20}" stroke="${wood}" stroke-width="9" stroke-linecap="round"/>`;
  return `<g pointer-events="none">${rail(-44)}${rail(-16)}${fencePosts(fence).map(x =>
    `<path d="M${x - 9} ${y + 8}V${y - 62}L${x} ${y - 73}L${x + 9} ${y - 62}V${y + 8}Z" fill="${wood}"/><path d="M${x + 3} ${y + 8}V${y - 69}L${x + 9} ${y - 62}V${y + 8}Z" fill="${shade}"/>`).join('')}</g>`;
};

export function barnSvg(kit, { x, ridge, knee, eave, wall, door, base, hatch }) {
  const t = barnTones(kit);
  const [kx, ky] = knee, [ex, ey] = eave;
  const gable = `M${x} ${ridge + 14}L${x + kx} ${ky + 12}L${x + wall} ${ey - 6}V${base}H${x - wall}V${ey - 6}L${x - kx} ${ky + 12}Z`;
  const roof = `M${x - ex} ${ey}L${x - kx} ${ky}L${x} ${ridge}L${x + kx} ${ky}L${x + ex} ${ey}`;
  const planks = [];
  for (let px = x - wall + 34; px < x + wall; px += 34) planks.push(`M${px} ${ey}V${base}`);
  const top = base - 158;
  const pane = wx => `<circle cx="${wx}" cy="${hatch.y}" r="43" fill="${t.trim}"/><circle cx="${wx}" cy="${hatch.y}" r="34" fill="${t.dark}"/><path d="M${wx - 34} ${hatch.y}a34 34 0 0 1 68 0c-10-18-58-18-68 0Z" fill="${ink}" opacity=".25"/>`;
  return `<path d="${gable}" fill="${t.wall}"/>
    <path d="M${x + wall * 0.55} ${ky}L${x + kx} ${ky + 12}L${x + wall} ${ey - 6}V${base}H${x + wall * 0.55}Z" fill="${t.shade}" opacity=".45"/>
    <path d="${planks.join('')}" stroke="${t.plank}" stroke-width="4"/>
    <path d="${roof}" fill="none" stroke="${t.roofShade}" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" transform="translate(3 6)"/>
    <path d="${roof}" fill="none" stroke="${t.roof}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${roof}" fill="none" stroke="${t.trim}" stroke-width="7" stroke-linejoin="round" transform="translate(0 21)" opacity=".9"/>
    ${pane(hatch.x)}${pane(2 * x - hatch.x)}
    <path d="M${x - door} ${base}V${top}H${x + door}V${base}Z" fill="${t.shade}"/>
    <path d="M${x - door} ${base}V${top}H${x + door}V${base}M${x} ${top}V${base}M${x + 4} ${top + 4}L${x + door} ${base}M${x + door} ${top + 4}L${x + 4} ${base}M${x - 4} ${top + 4}L${x - door} ${base}M${x - door} ${top + 4}L${x - 4} ${base}" stroke="${t.trim}" stroke-width="9" fill="none" stroke-linejoin="round"/>`;
}

// Everything that never moves.
export function sceneSvg(kit, place) {
  const { color, mix, stage } = kit;
  const tone = hillTones(kit);
  const { sun, ground, barn } = place;
  const pale = mix(color.sun.light, color.snow.base, 0.5);
  return `<rect x="${-FAR}" y="${-FAR}" width="4200" height="4200" fill="url(#${ID}-sky)"/>
    <circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 1.7}" fill="${pale}" opacity=".35"/><circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="${pale}"/>
    ${hills(kit, place.hills)}
    ${bush(kit, barn.x + barn.wall + 60, barn.base - 40, 86, tone)}${bush(kit, barn.x - barn.wall - 30, barn.base - 26, 70, tone)}${bush(kit, barn.x + barn.wall + 190, barn.base - 20, 74, tone)}
    ${stage.portrait ? '' : bush(kit, -160, place.hills.near + 40, 70, tone) + bush(kit, -260, place.hills.near + 70, 92, tone)}
    ${barnSvg(kit, barn)}
    <rect x="${-FAR}" y="${ground}" width="4200" height="2700" fill="${yardTones(kit).floor}"/>`;
}

// The near edge of the yard. It hides the feet of the hay columns, so bales can sink a little when landed on.
export function yardSvg(kit, { ground: g }) {
  const { color, mix } = kit;
  const t = yardTones(kit);
  const tufts = [-320, -60, 28, 214, 1010, 1180, 1330].map((x, i) => `<path transform="translate(${x} ${g + 6})" d="M-20 4C-18-8-24-16-28-22C-16-18-12-12-8-4C-8-18-4-26 2-34C6-22 6-14 6-4C12-14 18-18 26-20C20-12 20-4 22 4Z" fill="${mix(color.leaf.light, color.leaf.base, i % 2 ? 0.25 : 0.45)}"/>`).join('');
  const straw = Array.from({ length: 26 }, (_, i) => {
    const x = ((i * 397) % 1900) - 350, y = g + 60 + ((i * 131) % 330), a = (i * 53) % 180;
    return `<path transform="translate(${x} ${y}) rotate(${a})" d="M-15 0Q0-5 15 0" stroke="${i % 3 ? t.light : t.shade}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  }).join('');
  return `<g pointer-events="none">
    <path d="M${-FAR} ${g - 5}C-900 ${g - 12}-400 ${g + 2} 0 ${g - 5}S700 ${g - 10} 1200 ${g - 4}S2200 ${g - 12} 2700 ${g - 4}V2700H${-FAR}Z" fill="${t.floor}"/>
    <path d="M${-FAR} ${g - 5}C-900 ${g - 12}-400 ${g + 2} 0 ${g - 5}S700 ${g - 10} 1200 ${g - 4}S2200 ${g - 12} 2700 ${g - 4}V${g + 12}C2200 ${g + 2} 1700 ${g + 14} 1200 ${g + 9}S400 ${g + 4} 0 ${g + 10}S-900 ${g + 2}${-FAR} ${g + 10}Z" fill="${t.light}" opacity=".7"/>
    <path d="M-600 ${g + 230}C-200 ${g + 170} 300 ${g + 250} 760 ${g + 210}S1500 ${g + 190} 2000 ${g + 240}V2700H-600Z" fill="${t.shade}" opacity=".35"/>
    ${straw}${tufts}</g>`;
}

const strawTuft = (x, y, turn, tone) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M-3 2L-13-13L-2-6L0-20L5-6L14-15L6 2Z" fill="${tone}"/>`;

function bale(w, h, tone, i, { color, mix }) {
  const r = 13, l = -w / 2 + 2, rgt = w / 2 - 2;
  const box = `M${l + r} 0H${rgt - r}C${rgt} 0 ${rgt} 2 ${rgt} ${r}V${h - r}C${rgt} ${h - 2} ${rgt} ${h - 1} ${rgt - r} ${h - 1}H${l + r}C${l} ${h - 1} ${l} ${h - 2} ${l} ${h - r}V${r}C${l} 2 ${l} 0 ${l + r} 0Z`;
  const side = `M${rgt - 20} 1C${rgt - 26} ${h * 0.4} ${rgt - 14} ${h * 0.7} ${rgt - 22} ${h - 1}H${rgt - r}C${rgt} ${h - 1} ${rgt} ${h - 2} ${rgt} ${h - r}V${r}C${rgt} 2 ${rgt} 0 ${rgt - r} 0Z`;
  const twine = [-0.24, 0.2].map(k => `<path d="M${w * k} 0C${w * k - 6} ${h * 0.35} ${w * k + 5} ${h * 0.65} ${w * k - 1} ${h - 1}" stroke="${tone.twine}" stroke-width="8" fill="none"/>`).join('');
  const lines = [[-0.4, 0.3, 26], [-0.1, 0.56, 34], [-0.38, 0.74, 20], [0.02, 0.28, 24], [0.27, 0.48, 18], [0.04, 0.82, 26]]
    .map(([x, y, len], k) => `M${w * x + ((i * 17 + k * 7) % 9)} ${h * y}l${len} ${(k % 2 ? -3 : 3)}`).join('');
  return `<path d="${box}" fill="${tone.base}"/><path d="${side}" fill="${tone.shade}"/>
    <path d="M${l + 5} 9C${l + 8} 3 ${l + 14} 2 ${l + 22} 2H${rgt - 26}C${rgt - 40} 14 ${l + 40} 8 ${l + 5} 14Z" fill="${tone.light}"/>
    <path d="${lines}" stroke="${tone.line}" stroke-width="4" stroke-linecap="round"/>${twine}`;
}

const hayTones = ({ color, mix }) => {
  const bright = mix(color.sand.base, color.sun.base, 0.38);
  const quiet = mix(color.sand.shade, color.sand.base, 0.35);
  return {
    top: { base: bright, shade: mix(bright, color.sun.shade, 0.5), light: color.sun.light, line: mix(bright, color.sun.shade, 0.42), twine: color.coral.base },
    low: { base: quiet, shade: mix(quiet, color.cocoa.light, 0.4), light: mix(quiet, color.sand.light, 0.4), line: mix(quiet, color.cocoa.light, 0.3), twine: mix(color.coral.base, quiet, 0.45) },
  };
};

// A pile of n bales. The origin is the middle of the tread, where he lands.
export function hayColumnSvg(kit, n, { w, h }) {
  const { color } = kit;
  const tone = hayTones(kit);
  const lower = Array.from({ length: n - 1 }, (_, i) => `<g transform="translate(0 ${h * (n - 1 - i)})">${bale(w, h, tone.low, i + n, kit)}</g>`).join('');
  return `<g pointer-events="none">${lower}
    <g class="top">
      ${strawTuft(-w * 0.4, 6, -24, tone.top.shade)}${strawTuft(w * 0.42, 6, 26, tone.top.shade)}
      ${bale(w, h, tone.top, n, kit)}
      <path class="flash" d="M${-w / 2 + 14} 2H${w / 2 - 14}Q${w / 2 - 3} 2 ${w / 2 - 3} 14V${h - 14}Q${w / 2 - 3} ${h - 3} ${w / 2 - 14} ${h - 3}H${-w / 2 + 14}Q${-w / 2 + 3} ${h - 3} ${-w / 2 + 3} ${h - 14}V14Q${-w / 2 + 3} 2 ${-w / 2 + 14} 2Z" fill="${color.sun.light}" opacity="0"/>
      ${strawTuft(-w * 0.33, 4, 8, tone.top.base)}${strawTuft(w * 0.36, 4, -10, tone.top.light)}
      <path d="M${-w * 0.45} 12l-9 11M${w * 0.44} ${h * 0.55}l11 7M${-w * 0.45} ${h * 0.7}l-10-4" stroke="${tone.top.shade}" stroke-width="5" stroke-linecap="round"/>
    </g></g>`;
}

export const tagSvg = ({ color }, n) => `<g pointer-events="none">
  <circle cx="2" cy="4" r="30" fill="${color.ink.base}" opacity=".18"/><circle r="30" fill="#fff"/><circle r="24.5" fill="none" stroke="${color.sun.base}" stroke-width="4"/>
  <text y="15.5" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="${n > 9 ? 36 : 44}" fill="${color.cocoa.shade}">${n}</text></g>`;

// A running pig on a pole. The origin is where he lands: on the pig's back.
export const vaneSvg = ({ color, mix }) => {
  const iron = mix(color.ink.light, color.cocoa.base, 0.35), light = mix(iron, color.stone.light, 0.35);
  return `<path d="M-4 34H4V62H-4Z" fill="${iron}"/><circle cy="60" r="8" fill="${iron}"/>
    <g class="pig"><path d="M-52 34H46" stroke="${iron}" stroke-width="5" stroke-linecap="round"/><path d="M46 26L62 34L46 42Z" fill="${iron}"/><path d="M-62 26L-50 34L-62 42H-50L-42 34L-50 26Z" fill="${iron}"/>
      <path d="M-28 18L-40 29M-20 20L-14 31M12 20L6 31M20 18L32 28" stroke="${iron}" stroke-width="8" stroke-linecap="round"/>
      <path d="M-33 9C-33-1-17-4-1-4C9-4 15-3 21-1L29-8L31 1C36 3 38 6 39 9L46 9V18L39 19C35 25 25 26 13 26H-17C-29 26-33 19-33 9Z" fill="${iron}"/>
      <path d="M-29 8C-28 1-14-2 0-2C8-2 14-1 19 1C6 1-18 3-29 8Z" fill="${light}"/>
      <path d="M-33 7C-41 9-44 3-39 1C-35 0-35 6-40 5" stroke="${iron}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="31" cy="8" r="2.6" fill="${light}"/></g>`;
};

// --- snow that has settled ---

const snowTone = kit => kit.mix(creamOf(kit), kit.color.grape.light, 0.42);

const layer = (points, bottom, r, fill, shade) => {
  const last = points[points.length - 1];
  const d = `${lobedEdge(points, { r })}L${last[0]} ${bottom}H${points[0][0]}Z`;
  return `<path d="${d}" fill="${shade}"/><path d="${d}" fill="${fill}" transform="translate(-3 9)"/>`;
};

export function yardSnowSvg(kit, { ground: g }) {
  const fill = snowTone(kit), light = kit.mix(fill, '#ffffff', 0.35);
  return `<g pointer-events="none">${layer([[-700, g + 4], [-300, g - 4], [260, g + 2], [900, g - 4], [2000, g + 4]], 2700, 44, fill, light)}
    ${layer([[-700, g + 150], [100, g + 130], [700, g + 150], [2000, g + 130]], 2700, 60, kit.mix(fill, '#ffffff', 0.12), light)}</g>`;
}

export function roofSnowSvg(kit, { snowOnRoof: line }) {
  const fill = snowTone(kit), light = kit.mix(fill, '#ffffff', 0.35);
  const under = [...line].reverse().map(([x, y]) => `L${x} ${y + 22}`).join('');
  const d = `${lobedEdge(line, { r: 24 })}${under}Z`;
  return `<g pointer-events="none"><path d="${d}" fill="${light}"/><path d="${d}" fill="${fill}" transform="translate(0 7)"/></g>`;
}

export function fenceSnowSvg(kit, { fence, ground, stack }) {
  const fill = snowTone(kit), { y } = fence;
  // The snow is drawn in front of the farm, so posts that the five piles of hay hide get none.
  const hay = x => (x < stack.x ? ground : ground - (stack.h / 5) * Math.ceil((x - stack.x) / (stack.w / 5)));
  const posts = fencePosts(fence).filter(x => hay(x) > y - 60);
  return `<g pointer-events="none" fill="${kit.mix(fill, '#ffffff', 0.2)}">${posts.map(x => `<path d="M${x - 15} ${y - 60}A15 15 0 0 1 ${x - 4} ${y - 78}A13 13 0 0 1 ${x + 13} ${y - 70}A10 10 0 0 1 ${x + 13} ${y - 58}Z"/>`).join('')}</g>`;
}

// One smooth slope from the top bale down to the yard: the sledge run.
export function slopeSvg(kit, layout) {
  const fill = snowTone(kit), light = kit.mix(fill, '#ffffff', 0.4);
  const { ground: g, stack } = layout.place();
  const n = layout.bales, w = stack.w / n, h = stack.h / n;
  const right = stack.x + stack.w;
  const line = [[stack.x - 90, g + 8]];
  for (let i = 1; i <= n; i++) line.push([stack.x + w * (i - 0.45), g - h * i - 6]);
  line.push([right - 14, g - stack.h - 12], [right + 12, g - stack.h + 26]);
  const d = `${lobedEdge(line, { r: 32 })}C${right + 6} ${g - stack.h * 0.6} ${right - 16} ${g - stack.h * 0.3} ${right + 24} ${g + 12}Z`;
  return `<g pointer-events="none"><path d="${d}" fill="${light}"/><path d="${d}" fill="${fill}" transform="translate(5 12)"/></g>`;
}

export function driftSvg(kit) {
  const cream = creamOf(kit), shade = kit.mix(cream, kit.color.grape.light, 0.45);
  const d = `${lobedEdge([[-150, 40], [-86, -18], [0, -52], [86, -18], [150, 40]], { r: 34 })}C120 62-120 62-150 40Z`;
  return `<ellipse cy="48" rx="160" ry="18" fill="${ink}" opacity=".18"/><path d="${d}" fill="${shade}"/><path d="${d}" fill="${cream}" transform="translate(-4 -6) scale(.95)"/>
    <path d="M-92 14C-84 0-66 0-58 12M-14-16C-4-28 16-26 22-14M54 16C62 4 80 4 88 18" stroke="${shade}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
}

export const cloudWidth = s => lerp(150, 250, s);
