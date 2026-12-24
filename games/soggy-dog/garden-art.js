// What grows: soil, seeds with beaks, sprout and bud, and the six big plants.
// Every plant stands on 0,0 and grows upwards; .bloom is the part that opens last.
import { FLOWERS, leafPair } from './bits-art.js';

const stroke = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const soil = ({ color, mix }) => ({
  dry: mix(color.cocoa.light, color.sand.base, 0.18), dryDark: mix(color.cocoa.light, color.cocoa.base, 0.35),
  wet: color.cocoa.shade, wetDark: mix(color.cocoa.shade, color.ink.base, 0.35),
});

const patchEdge = (w, h, d) => `M${30 + d} ${14 + d}C${w * 0.12} ${-6 + d} ${w * 0.22} ${10 + d} ${w * 0.34} ${2 + d}S${w * 0.55} ${10 + d} ${w * 0.68} ${1 + d}S${w * 0.9} ${-4 + d} ${w - 26 - d} ${16 + d}C${w + 8 - d} ${h * 0.24} ${w - 6 - d} ${h * 0.5} ${w + 2 - d} ${h * 0.72}C${w + 2 - d} ${h + 2 - d} ${w * 0.86} ${h - 6 - d} ${w * 0.74} ${h + 3 - d}S${w * 0.5} ${h - 7 - d} ${w * 0.36} ${h + 4 - d}S${w * 0.1} ${h + 4 - d} ${24 + d} ${h - 14 - d}C${-8 + d} ${h * 0.74} ${10 + d} ${h * 0.5} ${-2 + d} ${h * 0.3}C${-2 + d} ${h * 0.14} ${14 + d} ${18 + d} ${30 + d} ${14 + d}Z`;
// Grass over the old patch: the same green as the ground, so no edge shows.
export function turfArt({ color, mix }, { w, h }) {
  const blades = Array.from({ length: Math.round(w / 60) }, (_, i) => [40 + ((i * 137) % (w - 80)), 40 + ((i * 71) % (h - 60))]);
  return `<path d="${patchEdge(w, h, -9)}" fill="${color.lime.light}"/>
    <g fill="none" stroke="${mix(color.lime.base, color.leaf.light, 0.5)}" stroke-width="6" stroke-linecap="round">${blades.map(([x, y]) => `<path d="M${x} ${y}l-7-15M${x + 9} ${y}l2-20M${x + 18} ${y}l10-14"/>`).join('')}</g>`;
}
export function patchArt(kit, { w, h }) {
  const s = soil(kit);
  const edge = d => patchEdge(w, h, d);
  const clods = Array.from({ length: Math.round(w / 34) }, (_, i) => [22 + ((i * 97) % (w - 44)), 24 + ((i * 53) % (h - 44)), 7 + ((i * 5) % 8)]);
  return `<path d="${edge(0)}" fill="${kit.mix(s.dry, s.dryDark, 0.55)}"/><path d="${edge(7)}" transform="translate(-2 -3)" fill="${kit.mix(s.dry, s.dryDark, 0.2)}"/>
    <g fill="${kit.mix(s.dry, s.dryDark, 0.5)}">${clods.map(([x, y, r]) => `<path d="M${x - r} ${y}q${r * 0.6} ${-r * 1.1} ${r * 1.2} ${-r * 0.4}q${r * 0.9} 0 ${r * 0.8} ${r * 0.7}q${-r} ${r * 0.5} ${-r * 2} ${-r * 0.3}Z"/>`).join('')}</g>`;
}

export function moundArt(kit, wet, w = 78) {
  const s = soil(kit);
  const [a, b] = wet ? [s.wet, s.wetDark] : [s.dry, s.dryDark];
  return `<path d="M${-w} 10C${-w * 0.8}-14 ${-w * 0.4}-26 0-26C${w * 0.4}-26 ${w * 0.8}-14 ${w} 10C${w * 0.6} 24 ${-w * 0.6} 24 ${-w} 10Z" fill="${b}"/>
    <path d="M${-w * 0.94} 7C${-w * 0.76}-14 ${-w * 0.4}-26 0-26C${w * 0.36}-26 ${w * 0.62}-16 ${w * 0.74} 2C${w * 0.4} 16 ${-w * 0.6} 18 ${-w * 0.94} 7Z" fill="${a}"/>
    ${wet ? `<ellipse cx="${-w * 0.36}" cy="-10" rx="${w * 0.2}" ry="5" fill="${kit.color.cocoa.light}" opacity=".6"/>` : stroke(`M${-w * 0.5}-6l12 5 8-5 10 7M${w * 0.18}-2l10-7 9 4 11-6`, b, 4)}
    <ellipse cx="0" cy="-22" rx="20" ry="7" fill="${s.wetDark}"/>`;
}

// A fat seed, half in the soil, beak wide open like a baby bird. .gape opens and shuts.
export const beakArt = ({ color }) => `<path d="M0-72C22-56 34-28 30 4H-30C-34-28-22-56 0-72Z" fill="${color.cocoa.base}"/><path d="M0-72C22-56 34-28 30 4H8C24-24 20-54 0-72Z" fill="${color.cocoa.shade}"/>
  <path d="M-7-58C-17-46-22-32-22-18M8-56C15-48 19-40 21-30" fill="none" stroke="${color.sand.light}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="-11" cy="-42" r="6" fill="${color.ink.base}"/><circle cx="11" cy="-42" r="6" fill="${color.ink.base}"/><circle cx="-13" cy="-44" r="2.2" fill="#fff"/><circle cx="9" cy="-44" r="2.2" fill="#fff"/>
  <g transform="translate(0 -18)"><g class="gape"><path d="M-22 0L0-17L22 0L0 17Z" fill="${color.tangerine.base}" stroke="${color.tangerine.base}" stroke-width="7" stroke-linejoin="round"/><path d="M-22 0H22L0 17Z" fill="${color.tangerine.shade}" stroke="${color.tangerine.shade}" stroke-width="7" stroke-linejoin="round"/><path d="M-15 0L0-11L15 0L0 11Z" fill="${color.coral.shade}" stroke="${color.coral.shade}" stroke-width="4" stroke-linejoin="round"/><path d="M-7 4Q0-3 7 4Q0 10-7 4Z" fill="${color.coral.light}"/></g></g>`;

// Bent double, tongue out.
export const sproutDroopy = ({ color, art }) => `<g class="droop">${stroke('M0 0C-4-44-2-86-22-104C-40-118-62-104-66-82', color.lime.shade, 15)}${stroke('M-3 0C-7-44-5-84-24-100C-40-112-58-102-63-84', color.lime.base, 9)}
  <path d="M-4-44C10-62 34-58 40-36C34-34 14-30-4-44Z" fill="${color.lime.shade}"/><path d="M-6-40C-26-48-42-34-40-16C-26-14-10-22-6-40Z" fill="${color.lime.base}"/>
  <g transform="translate(-66 -62)"><path d="M-26-16C-24-34 22-34 26-14C30 12 14 28-2 28C-18 28-30 8-26-16Z" fill="${color.lime.base}"/><path d="M26-14C30 12 14 28-2 28C-6 28-10 27-13 24C8 22 16 2 12-26C20-24 25-20 26-14Z" fill="${color.lime.shade}"/>
  <path d="M-20-24C-32-34-40-32-46-24C-38-16-28-16-20-24Z" fill="${color.lime.shade}"/><path d="M16-26C22-40 34-42 42-36C38-24 28-20 16-26Z" fill="${color.lime.shade}"/>
  ${art.eyes(-1, -8, 24, 5.6, { lid: 0.4 })}<ellipse cx="0" cy="8" rx="9" ry="7" fill="${color.ink.shade}"/><g class="pant"><path d="M-5 9C-6 24-5 32 1 32C8 32 8 22 7 9Z" fill="${color.coral.base}"/></g></g></g>`;

// Shut tight, blue-nosed and shivering. .leaner points at the sunny spot.
export const budArt = (kit, tint) => {
  const { color, art, mix } = kit;
  return `<g class="leaner">${stroke('M0 0C2-24-2-44 0-62', color.leaf.shade, 13)}${stroke('M-2 0C0-24-4-44-2-62', color.leaf.base, 7)}
    <g transform="translate(0 -22)">${leafPair(kit, 0.72)}</g>
    <path d="M0-138C10-128 14-116 12-106H-12C-14-116-10-128 0-138Z" fill="${tint === '#FFFFFF' ? color.snow.shade : tint}"/>
    <path d="M0-126C26-114 36-90 30-70C24-52-24-52-30-70C-36-90-26-114 0-126Z" fill="${color.leaf.base}"/><path d="M0-126C26-114 36-90 30-70C27-61 14-57 0-57C18-72 20-104 0-126Z" fill="${color.leaf.shade}"/>
    <path d="M-20-94C-18-104-12-112-6-116" fill="none" stroke="${color.leaf.light}" stroke-width="6" stroke-linecap="round"/>
    ${art.eyes(0, -86, 30, 6)}<ellipse cx="0" cy="-76" rx="7" ry="5.5" fill="${color.ocean.light}"/><path d="M-10-65l5 3 5-4 5 4 5-3" fill="none" stroke="${color.ink.base}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>${art.cheeks(0, -72, 46, 6, mix(color.ocean.light, color.berry.light, 0.3))}</g>`;
};

const stem = ({ color }, d, w = 17) => stroke(d, color.leaf.shade, w) + stroke(d, color.leaf.base, w * 0.55);
const leaf = ({ color }, x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C14-34 52-44 80-26C70 4 30 18 0 0Z" fill="${color.leaf.base}"/><path d="M0 0C26 0 56-8 80-26C70 4 30 18 0 0Z" fill="${color.leaf.shade}"/></g>`;

export const PLANTS = {
  // A parasol of petals, opening above the snail.
  daisy(kit) {
    const { color, mix } = kit;
    const petal = (i, n) => { const a = (i / n) * Math.PI * 2; return { a, x: Math.cos(a), y: Math.sin(a) }; };
    const ring = Array.from({ length: 13 }, (_, i) => petal(i, 13)).sort((p, q) => p.y - q.y);
    const one = (p, fill, k) => `<ellipse cx="${(p.x * 56).toFixed(1)}" cy="${(p.y * 21 + (p.y > 0 ? 6 : 0)).toFixed(1)}" rx="${(27 * k).toFixed(1)}" ry="${(13 * k).toFixed(1)}" transform="rotate(${((Math.atan2(p.y * 0.42, p.x) * 180) / Math.PI).toFixed(0)} ${(p.x * 56).toFixed(1)} ${(p.y * 21 + (p.y > 0 ? 6 : 0)).toFixed(1)})" fill="${fill}"/>`;
    return `${stem(kit, 'M0 0C-10-60 6-140 28-228')}${leaf(kit, -4, -58, 0.7, -10)}${leaf(kit, -2, -96, -0.62, 24)}
      <g class="bloom" data-at="30 -232"><g transform="translate(30 -238)"><path d="M-52 12Q0 40 52 12L0-4Z" fill="${color.leaf.shade}"/>
      <g class="twirl">${ring.map(p => one(p, mix(color.snow.shade, color.stone.light, 0.25), 1.06)).join('')}${ring.map(p => one({ ...p, y: p.y - 0.14 }, '#ffffff', 0.94)).join('')}</g>
      <path d="M-30-4C-28-30 28-30 30-4C20 8-20 8-30-4Z" fill="${color.sun.shade}"/><path d="M-28-7C-24-30 20-30 26-9C14 1-16 2-28-7Z" fill="${color.sun.base}"/><ellipse cx="-9" cy="-17" rx="8" ry="4.5" fill="${color.sun.light}"/></g></g>`;
  },
  // Two stalks wound round each other, a leaf like a plate on top.
  blossom(kit) {
    const { color } = kit;
    return `${stem(kit, 'M10 0C46-40-34-80 4-124S-20-196 34-244', 18)}${stem(kit, 'M-12 0C-44-44 40-78 6-124S52-196 34-244', 15)}
      ${stroke('M-18-66C-46-70-56-96-38-104C-26-108-22-92-34-90', color.leaf.base, 6)}${stroke('M26-168C52-168 64-190 50-200C40-206 34-194 44-190', color.leaf.base, 6)}
      ${leaf(kit, 10, -60, 0.72, 8)}${leaf(kit, -4, -146, -0.7, 14)}
      <g class="bloom" data-at="34 -244"><g transform="translate(-30 -178) scale(.62)">${FLOWERS.blossom(kit)}</g><g transform="translate(48 -112) scale(.62)">${FLOWERS.blossom(kit)}</g>
      <path d="M-22-250C10-266 96-268 122-250C100-226 10-224-22-250Z" fill="${color.leaf.shade}"/><path d="M-22-252C10-266 96-268 120-252C92-238 12-236-22-252Z" fill="${color.leaf.base}"/><path d="M0-252Q50-260 98-253" fill="none" stroke="${color.leaf.light}" stroke-width="5" stroke-linecap="round"/></g>`;
  },
  // Fat enough to live in. Door and windows come later.
  pumpkin(kit) {
    const { color, mix } = kit;
    const rib = (x, rx, fill) => `<ellipse cx="${x}" cy="-82" rx="${rx}" ry="82" fill="${fill}"/>`;
    return `<g transform="translate(16 6)">${stroke('M0-150C-2-176 4-196 22-206C40-214 52-200 42-188', color.leaf.shade, 9)}${leaf(kit, 6, -160, 0.72, -14)}
      <g class="bloom" data-at="16 0">${rib(-52, 46, color.tangerine.shade)}${rib(56, 44, mix(color.tangerine.shade, color.coral.shade, 0.25))}${rib(-34, 46, color.tangerine.base)}${rib(38, 44, color.tangerine.shade)}${rib(0, 48, color.tangerine.base)}
      <path d="M-22-146C-40-120-42-60-26-24" fill="none" stroke="${color.tangerine.light}" stroke-width="9" stroke-linecap="round" opacity=".8"/><path d="M-72-122C-82-100-82-74-76-56" fill="none" stroke="${color.tangerine.light}" stroke-width="8" stroke-linecap="round" opacity=".7"/>
      <path d="M-14-158C-10-178-2-186 14-188L20-172C12-170 12-164 14-156Z" fill="${color.leaf.shade}"/>
      <g class="windows">${[[-50, -104], [48, -104]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="19" fill="${color.cocoa.shade}"/><circle class="glass" r="14" fill="${mix(color.cocoa.shade, color.ink.base, 0.4)}"/><path d="M-14 0H14M0-14V14" stroke="${color.cocoa.shade}" stroke-width="4"/></g>`).join('')}</g></g></g>`;
  },
  cotton(kit) {
    const { color, art } = kit;
    const puffs = [[-54, -138, 1], [-8, -176, 1.1], [46, -150, 1], [-34, -84, 0.9], [22, -104, 1], [66, -92, 0.85], [6, -222, 0.95]];
    return `${stem(kit, 'M0 0C-2-50 0-120 4-200', 18)}${stem(kit, 'M0-50C-22-74-44-92-54-122', 11)}${stem(kit, 'M0-56C26-74 44-96 48-132', 11)}
      <path d="${art.leafy(70, 9)}" transform="translate(4 -110) scale(1 1.16)" fill="${color.leaf.shade}"/><path d="${art.leafy(63, 9)}" transform="translate(-2 -117) scale(1 1.14)" fill="${color.leaf.base}"/>
      <g class="bloom" data-at="4 -120">${puffs.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="puff">${FLOWERS.cotton(kit)}</g></g>`).join('')}</g>`;
  },
  // Bends down to whoever wants to blow it.
  trumpet(kit) {
    const { color } = kit;
    return `${stem(kit, 'M0 0C-30-70-40-170 0-222C24-250 62-242 72-206', 17)}${leaf(kit, -16, -56, 0.72, -8)}${leaf(kit, -24, -112, -0.6, 26)}
      <g class="bloom" data-at="70 -212"><g class="bell" transform="translate(72 -206) rotate(-14)"><path d="M-9-8C-14 26-26 50-48 66C-38 92 38 92 48 66C26 50 14 26 9-8Z" fill="${color.grape.base}"/><path d="M3-8H9C14 26 26 50 48 66C42 82 16 87-4 85C22 66 14 20 3-8Z" fill="${color.grape.shade}"/>
      <path d="M-4 6C-8 30-16 44-26 54" fill="none" stroke="${color.grape.light}" stroke-width="6" stroke-linecap="round"/><ellipse cx="0" cy="68" rx="46" ry="15" fill="${color.grape.light}"/><ellipse cx="0" cy="69" rx="32" ry="9" fill="${color.grape.shade}"/><circle cx="0" cy="74" r="7" fill="${color.sun.base}"/>
      <path d="M-13-8C-10-18 10-18 13-8L7 2H-7Z" fill="${color.leaf.shade}"/></g></g>`;
  },
  tulip(kit) {
    const { color } = kit;
    return `${stem(kit, 'M6 0C-6-50 2-110 10-160', 18)}<path d="M0 0C-34-28-60-90-46-146C-20-116 0-60 0 0Z" fill="${color.leaf.shade}"/><path d="M4 0C40-24 72-70 64-116C34-96 8-54 4 0Z" fill="${color.leaf.base}"/>
      <g class="bloom" data-at="10 -160"><g class="cup" transform="translate(10 -158)"><path d="M-52-62C-60 0-34 22 0 22C34 22 60 0 52-62Z" fill="${color.coral.shade}"/><g class="sleeper"></g>
      <path class="petal-left" d="M-62-84C-80-20-46 24 0 24C4 0-20-60-62-84Z" fill="${color.coral.base}"/><path class="petal-right" d="M62-84C80-20 46 24 0 24C-4 0 20-60 62-84Z" fill="${color.coral.shade}"/>
      <path class="petal-front" d="M0-66C-38-40-44 6 0 24C44 6 38-40 0-66Z" fill="${color.coral.base}"/><path d="M-12-26C-20-10-18 2-10 10" fill="none" stroke="${color.coral.light}" stroke-width="7" stroke-linecap="round"/></g></g>`;
  },
};

// The small flowers of round 4, and of open ground: one of the child's own kinds on a stalk.
export const smallFlower = (kit, kind, tall = 74) => `${stem(kit, `M0 0C4 ${-tall * 0.4}-4 ${-tall * 0.7} 0 ${-tall}`, 11)}<g transform="translate(0 ${-tall * 0.35})">${leafPair(kit, 0.55)}</g>
  <g class="head" transform="translate(0 ${-tall})">${FLOWERS[kind](kit)}</g>`;
