// The small stuff: what hangs on the string, what the wind is made of, and how a call looks.
import { paper, snowOf, stroke } from './art-base.js';

const fixed = n => n.toFixed(1);

export const bell = ({ color }) => `<g class="ringer">
  <path d="M-7 -20C-7 -29 7 -29 7 -20" fill="none" stroke="${color.sun.shade}" stroke-width="5"/>
  <circle cy="14" r="8" fill="${color.cocoa.base}"/><circle cx="-2" cy="12" r="4.5" fill="${color.cocoa.light}"/>
  ${paper('M-24 10C-18 2 -20 -20 0 -21C20 -20 18 2 24 10C26 15 22 17 16 17L-16 17C-22 17 -26 15 -24 10Z', color.sun, { by: [-4, -5], inside: stroke('M-10 -11C-13 -6 -13 -1 -14 3', '#fff', 5, 'opacity=".75"') })}</g>`;

// A call you can see. No spikes: a droopy round moo. Twelve: a honk that bursts out. In between: Maureen, practising.
export function callPath(width, spikes) {
  const r = width / 2 / 1.12;
  const round = a => {
    const sag = Math.max(0, Math.sin(a)) ** 3 * 0.2 * (1 - spikes / 12);
    return r * (0.86 + sag);
  };
  const at = (a, q) => `${fixed(Math.cos(a) * q)} ${fixed(Math.sin(a) * q)}`;
  const points = [];
  const steps = 48;
  const half = spikes > 9 ? Math.PI / spikes : Math.PI / 14;
  const tips = Array.from({ length: spikes }, (_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / spikes);
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * 2 * Math.PI;
    if (!tips.some(t => Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < half * 0.98)) points.push([a, round(a)]);
  }
  tips.forEach((t, i) => points.push([t - half, round(t - half) * (spikes > 9 ? 0.86 : 1)], [t, r * (i % 2 ? 1.22 : 1.34)], [t + half, round(t + half) * (spikes > 9 ? 0.86 : 1)]));
  points.sort((p, q) => p[0] - q[0]);
  return `M${points.map(([a, q]) => at(a, q)).join('L')}Z`;
}

export function call({ color, mix }, width, spikes, inside = '') {
  const k = spikes / 12;
  // By way of lime: straight from lagoon to sun would be mud.
  const tint = name => (k < 0.5 ? mix(color.lagoon[name], color.lime[name], k * 2) : mix(color.lime[name], color.sun[name], Math.min(1, k * 2.2 - 1.1)));
  const d = callPath(width, spikes);
  const inner = callPath(width * 0.66, spikes);
  const w = fixed(width * 0.05);
  return `<path d="${d}" fill="${tint('shade')}" stroke="${tint('shade')}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${fixed(width * 0.02)} ${fixed(width * 0.03)})"/>
    <path d="${d}" fill="${tint('base')}" stroke="${tint('base')}" stroke-width="${w}" stroke-linejoin="round"/>
    <path d="${inner}" fill="${tint('light')}" stroke="${tint('light')}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${fixed(width * -0.02)} ${fixed(width * -0.03)})"/>
    ${spikes ? '' : `<ellipse cx="${fixed(width * -0.2)}" cy="${fixed(width * -0.2)}" rx="${fixed(width * 0.1)}" ry="${fixed(width * 0.055)}" fill="#fff" opacity=".8" transform="rotate(-38 ${fixed(width * -0.2)} ${fixed(width * -0.2)})"/>`}
    ${inside}`;
}

const CLOUDLET = 'M-46 26C-62 26 -64 2 -46 -2C-46 -22 -22 -30 -12 -18C-4 -36 28 -32 30 -10C50 -14 58 24 40 26Z';

const curl = (color, width) => stroke('M-26 10C-8 18 14 14 16 0C17 -11 2 -14 0 -4C-1 2 5 5 9 2', color, width);

export const windlet = ({ color, mix }) => paper(CLOUDLET, { base: '#fff', shade: mix(color.ocean.light, '#ffffff', 0.45) }, { by: [-3, -7], inside: curl(mix(color.ocean.light, color.stone.light, 0.4), 6) });

// Awake: a spinning double curl of wind.
export const windcurl = ({ color, mix }) => `
  <circle r="47" fill="#fff" opacity=".5"/>
  ${stroke('M-36 4C-34 -30 14 -40 20 -10C22 6 0 12 -4 0M36 -4C34 30 -14 40 -20 10C-22 -6 0 -12 4 0', mix(color.ocean.light, '#ffffff', 0.15), 15)}
  ${stroke('M-36 4C-34 -30 14 -40 20 -10C22 6 0 12 -4 0M36 -4C34 30 -14 40 -20 10C-22 -6 0 -12 4 0', '#ffffff', 9)}`;

// A plump ball of cloud. The creases keep it readable when a whole pile overlaps.
export const puff = (kit, r) => {
  const { color, mix } = kit;
  const edge = mix(color.ocean.light, '#ffffff', 0.28);
  const crease = mix(color.ocean.light, '#ffffff', 0.55);
  const n = v => (v * r).toFixed(1);
  const lobes = `M${n(-0.62)} ${n(0.72)}C${n(-1.02)} ${n(0.72)} ${n(-1.16)} ${n(0.24)} ${n(-0.86)} ${n(0.06)}C${n(-1.16)} ${n(-0.3)} ${n(-0.84)} ${n(-0.76)} ${n(-0.46)} ${n(-0.62)}`
    + `C${n(-0.34)} ${n(-1.08)} ${n(0.36)} ${n(-1.12)} ${n(0.46)} ${n(-0.64)}C${n(0.9)} ${n(-0.76)} ${n(1.18)} ${n(-0.26)} ${n(0.88)} ${n(0.04)}`
    + `C${n(1.14)} ${n(0.3)} ${n(0.98)} ${n(0.76)} ${n(0.56)} ${n(0.7)}C${n(0.4)} ${n(1.02)} ${n(-0.42)} ${n(1.04)} ${n(-0.62)} ${n(0.72)}Z`;
  // Creases where the lobes meet, all to one side: three neat curls would look like a sad face.
  const creases = `M${n(0.46)} ${n(-0.64)}C${n(0.24)} ${n(-0.6)} ${n(0.1)} ${n(-0.44)} ${n(0.1)} ${n(-0.24)}`
    + `M${n(0.88)} ${n(0.04)}C${n(0.62)} ${n(-0.1)} ${n(0.34)} ${n(0.04)} ${n(0.3)} ${n(0.28)}`
    + `M${n(-0.62)} ${n(0.68)}C${n(-0.66)} ${n(0.44)} ${n(-0.5)} ${n(0.26)} ${n(-0.28)} ${n(0.26)}`;
  return paper(lobes, { base: '#ffffff', shade: edge }, { by: [-r * 0.05, -r * 0.13], inside: stroke(creases, crease, r * 0.08) });
};

// A soft pillow of a cloud, 200 wide, for things and animals in play.
export const pillow = ({ color, mix }, shade = mix(color.ocean.light, '#ffffff', 0.38)) =>
  paper('M-76 40C-108 42 -112 2 -80 -4C-84 -34 -48 -48 -28 -30C-10 -58 36 -52 42 -24C62 -36 92 -20 86 4C110 10 106 42 76 40C40 46 -40 46 -76 40Z', { base: '#fff', shade }, { by: [-4, -13] });

// The fluff in front of whoever sits on a pillow.
export const pillowFront = ({ color, mix }) => paper('M-98 24C-90 6 -64 4 -52 16C-40 0 -10 0 2 13C16 -2 46 0 56 13C72 2 94 8 98 24C104 40 90 43 76 41C40 47 -40 47 -76 41C-92 43 -106 38 -98 24Z', { base: '#fff', shade: mix(color.ocean.light, '#ffffff', 0.38) }, { by: [-2, -10] });

export const nightBird = kit => {
  const { color, art } = kit;
  return `${paper('M-26 4C-28 -18 -12 -28 4 -28C24 -28 32 -12 30 6C28 24 14 30 0 30C-16 30 -26 22 -26 4Z', color.sun, { by: [-4, -6] })}
    <path d="M-22 6C-38 0 -46 8 -44 14C-36 20 -26 18 -18 14Z" fill="${color.sun.shade}"/>
    <path d="M28 -2L46 4L29 11Z" fill="${color.tangerine.base}"/>
    <g class="eyes-open"><circle cx="4" cy="-3" r="6" fill="#fff"/><circle cx="20" cy="-3" r="6" fill="#fff"/><circle cx="5" cy="-2" r="3" fill="${color.ink.base}"/><circle cx="20" cy="-2" r="3" fill="${color.ink.base}"/>
    ${stroke('M-3 -10L10 -6M14 -6L27 -10', color.ink.base, 4)}</g>
    ${art.cheeks(-4, 9, 0, 6)}
    <path d="M-20 -14C-18 -36 -2 -48 -40 -52C-14 -66 22 -46 24 -16C10 -24 -8 -24 -20 -14Z" fill="${color.grape.base}"/><path d="M4 -38C14 -32 22 -24 24 -16C18 -20 12 -21 6 -22Z" fill="${color.grape.shade}"/>
    <path d="M-22 -12C-8 -24 12 -24 26 -14" stroke="${color.grape.light}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="-42" cy="-51" r="7.5" fill="#fff"/>`;
};

export const feather = (kit, fill = '#fff') => `<path d="M-20 4C-14 -10 8 -14 22 -6C14 8 -6 12 -20 4Z" fill="${fill}"/>${stroke('M-24 6C-8 0 4 -3 16 -5', snowOf(kit).shade, 3)}`;

// One gust: three streaks with bits of leaf in them, pointing right, 100 long. Drawn on with a dash offset.
export const gust = ({ color }) => `
  ${stroke('M-50 0C-20 -14 12 10 34 -4C44 -12 36 -24 26 -17', '#fff', 9, 'class="streak" pathLength="1" stroke-dasharray=".55 1"')}
  <g class="bits"><path d="M-8 -9C-2 -18 8 -18 12 -12C6 -5 -2 -4 -8 -9Z" fill="${color.lime.shade}"/><path d="M-34 10C-28 2 -20 2 -16 8C-22 14 -30 14 -34 10Z" fill="${color.lime.base}"/></g>`;

export const wisp = () => stroke('M-60 4C-34 -10 -8 12 20 2C42 -6 38 -24 26 -20', '#fff', 7, 'opacity=".55"');

