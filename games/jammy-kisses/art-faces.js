// The sleepers: one face template, thirteen recipes. All in units of the head, its middle at 0,0, 200 wide and 190 tall.
// They have no pink cheeks: on this farm a coloured cheek is a kissed cheek.
import { relief } from './shapes.js';

export const HEAD = 'M0-94C44-94 70-68 80-30C86-6 101 10 101 42C101 80 62 97 0 97C-62 97-101 80-101 42C-101 10-86-6-80-30C-70-68-44-94 0-94Z';
const HEART = 'M0-62C22-88 74-72 84-26C102 8 98 90 0 92C-98 90-102 8-84-26C-74-72-22-88 0-62Z';

export const faceDefs = () => `<clipPath id="jammy-kisses-head"><path d="${HEAD}"/></clipPath>`;

// Where the prints go: two cheeks, then (only the rooster) the forehead and the chest.
export const SLOTS = [
  { x: -62, y: 36, rot: -14, s: 1 }, { x: 62, y: 36, rot: 14, s: 1 }, { x: 0, y: -58, rot: 4, s: 0.9 },
  { x: -62, y: 124, rot: -10, s: 0.82 }, { x: 62, y: 124, rot: 9, s: 0.82 }, { x: 0, y: 130, rot: 3, s: 0.82 },
  { x: -36, y: 176, rot: 7, s: 0.82 }, { x: 36, y: 180, rot: -8, s: 0.82 },
];

export function recipes({ color, mix }) {
  const { snow, sand, cocoa, stone, sun, tangerine, coral, ink, lagoon, grape } = color;
  const cream = mix(sand.light, snow.base, 0.55);
  const inner = mix(coral.light, sand.light, 0.45);
  const ear = (x, y, rot, d, fill, extra = '', move = 1) => ({ x, y, rot, move, svg: `<path d="${d}" fill="${fill}"/>${extra}` });
  const both = e => [{ ...e, side: -1 }, { ...e, side: 1 }];
  const flop = 'M-6-14C24-26 62-22 76-2C80 11 62 21 42 19C24 20 6 18-4 12Z';
  const beak = (w, h, fill, dark) => ({
    shut: `<path d="M${-w} 28Q0 ${28 - h * 1.5} ${w} 28Q${w * 0.6} ${30 + h * 0.4} 0 ${30 + h * 0.9}Q${-w * 0.6} ${30 + h * 0.4} ${-w} 28Z" fill="${fill}"/><path d="M${-w} 28Q0 38 ${w} 28Q${w * 0.6} ${30 + h * 0.4} 0 ${30 + h * 0.9}Q${-w * 0.6} ${30 + h * 0.4} ${-w} 28Z" fill="${dark}"/><circle cx="-6" cy="14" r="2.6" fill="${dark}"/><circle cx="6" cy="14" r="2.6" fill="${dark}"/>`,
    open: `<path d="M${-w * 0.8} 30Q0 ${46 + h} ${w * 0.8} 30Q0 ${50 + h * 1.5} ${-w * 0.8} 30Z" fill="${dark}"/><path d="M${-w * 0.7} 28Q0 ${54 + h} ${w * 0.7} 28Z" fill="${ink.shade}"/><ellipse cx="0" cy="${34 + h * 0.5}" rx="${w * 0.36}" ry="5" fill="${coral.base}"/>` +
      `<path d="M${-w} 26Q0 ${20 - h * 1.7} ${w} 26Q0 36 ${-w} 26Z" fill="${fill}"/><circle cx="-6" cy="10" r="2.6" fill="${dark}"/><circle cx="6" cy="10" r="2.6" fill="${dark}"/>`,
  });
  const nose = (fill, w = 17, y = 18) => `<path d="M${-w} ${y - 4}Q${-w} ${y - 11} 0 ${y - 11}Q${w} ${y - 11} ${w} ${y - 4}Q${w * 0.6} ${y + 8} 0 ${y + 10}Q${-w * 0.6} ${y + 8} ${-w} ${y - 4}Z" fill="${fill}"/><ellipse cx="${-w * 0.35}" cy="${y - 6}" rx="${w * 0.3}" ry="2.6" fill="#fff" opacity=".6"/>`;
  const pad = (fill, w = 24) => `<ellipse cx="0" cy="33" rx="${w}" ry="21" fill="${fill}"/>`;
  const dark = mix(cocoa.shade, ink.base, 0.45);

  const wool = 'M-70-52C-88-60-84-86-62-86C-60-108-32-112-22-100C-10-116 14-116 24-100C36-112 60-106 62-86C84-86 88-60 70-52C64-40 48-40 42-48C32-36 12-36 4-48C-6-36-28-36-36-48C-44-40-62-40-70-52Z';
  const fleece = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.78 + (i / 10) * 1.44); return `<circle cx="${(Math.cos(a) * 92).toFixed(0)}" cy="${(Math.sin(a) * 84 + 2).toFixed(0)}" r="27"/>`; }).join('');

  return {
    lamb: {
      fur: sand.light, body: cream, voice: 'lamb',
      back: `<g class="puffy"><g fill="${mix(cream, stone.light, 0.4)}" transform="translate(3 6)">${fleece}</g><g fill="${cream}">${fleece}</g></g>`,
      ears: both(ear(82, -30, 16, flop, mix(sand.light, sand.base, 0.5), `<path d="M36-23C56-22 70-14 76-2C80 11 62 21 42 19C34 6 32-10 36-23Z" fill="${cocoa.shade}"/>`)),
      muzzle: nose(dark, 13, 20), front: `<g class="tuft"><path d="${wool}" fill="${mix(cream, stone.light, 0.35)}" transform="translate(2 5)"/><path d="${wool}" fill="${cream}"/><path d="M-40-84Q-28-94-18-82M12-84Q24-94 36-82" stroke="${mix(cream, stone.light, 0.6)}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`,
    },
    kitten: {
      fur: tangerine.light, voice: 'kitten', sleepy: true,
      ears: both(ear(56, -62, 16, 'M-36 16C-38-20-24-56-10-68C-4-73 4-70 10-60C24-40 36-14 36 16Z', tangerine.light, `<path d="M-20 10C-22-14-14-36-6-46C8-30 20-10 20 10Z" fill="${mix(tangerine.shade, cocoa.base, 0.3)}"/>`)),
      patch: `<g stroke="${tangerine.shade}" stroke-width="10" stroke-linecap="round"><path d="M0-86V-62M-24-80L-18-60M24-80L18-60"/></g>`,
      muzzle: pad(cream, 23) + nose(cocoa.shade, 11, 20),
      behind: `<g stroke="${cream}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M92 34L136 24M92 50L138 54M-92 34L-136 24M-92 50L-138 54"/></g>`,
    },
    bunny: {
      fur: sand.base, voice: 'bunny',
      ears: [
        { ...ear(40, -74, 10, 'M-22 14C-36-40-30-100 0-112C30-100 36-40 22 14Z', sand.base, `<path d="M-11 6C-18-34-16-80 0-92C16-80 18-34 11 6Z" fill="${inner}"/>`), side: -1 },
        { ...ear(40, -74, 8, '', sand.base, `<g class="bent"><path d="M-22 14C-32-22-28-56-10-66C8-76 52-68 76-34C82-22 70-14 58-20C44-30 32-34 22-30C18-18 20 0 22 14Z" fill="${sand.base}"/><path d="M-22 14C-32-22-28-56-10-66C-4-68 2-70 10-69C22-58 24-44 22-30C18-18 20 0 22 14Z" fill="${inner}" opacity=".9" transform="translate(-1 6) scale(.62 .84)"/><path d="M-6-67C14-74 54-64 76-34C82-22 70-14 58-20C40-34 20-34 4-36Z" fill="${sand.shade}"/></g><g class="straight" display="none"><path d="M-22 14C-36-40-30-100 0-112C30-100 36-40 22 14Z" fill="${sand.base}"/><path d="M-11 6C-18-34-16-80 0-92C16-80 18-34 11 6Z" fill="${inner}"/></g>`), side: 1 },
      ],
      muzzle: pad(cream, 24) + nose(mix(cocoa.base, coral.base, 0.25), 11, 20), teeth: 2,
    },
    calf: {
      fur: cream, voice: 'calf',
      ears: both(ear(82, -44, 4, flop, cocoa.base, `<path d="M8-6C26-14 50-12 60 0C46 10 24 10 8 6Z" fill="${inner}"/>`)),
      patch: `<path d="M8-110C40-100 88-90 92-44C80 2 44 16 24 2C6-12 2-40 4-60Z" fill="${mix(cocoa.light, cocoa.base, 0.3)}"/>`,
      behind: mirror2(`<path d="M30-78C24-104 32-124 44-126C56-122 60-100 58-72Z" fill="${sand.shade}"/><path d="M44-126C56-122 60-100 58-72L48-74C52-96 50-116 44-126Z" fill="${mix(sand.shade, cocoa.base, 0.4)}"/>`),
      muzzle: `<ellipse cx="0" cy="32" rx="27" ry="21" fill="${mix(sand.base, tangerine.light, 0.35)}"/><ellipse cx="-11" cy="25" rx="5" ry="6" fill="${cocoa.shade}"/><ellipse cx="11" cy="25" rx="5" ry="6" fill="${cocoa.shade}"/>`,
    },
    foal: {
      fur: mix(stone.light, snow.base, 0.35), voice: 'foal',
      ears: both(ear(50, -76, 14, 'M-20 14C-34-30-22-88-2-112C26-88 32-30 20 14Z', mix(stone.light, stone.base, 0.45), `<path d="M-9 6C-16-26-10-68-1-84C14-66 18-28 10 6Z" fill="${mix(inner, stone.light, 0.35)}"/>`)),
      patch: `<path d="M0-94C-14-60-12-20-22 20L22 20C12-20 14-60 0-94Z" fill="${snow.base}"/>`,
      front: `<path d="M-22-92C-40-116 0-128 14-112C40-118 48-86 26-76C30-56 8-44-4-54C2-62 0-68-6-70C-18-66-30-76-22-92Z" fill="${mix(stone.shade, ink.light, 0.45)}"/><path d="M-6-104C6-108 18-100 16-88" stroke="${stone.base}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
      muzzle: `<ellipse cx="0" cy="33" rx="25" ry="21" fill="${stone.base}"/><ellipse cx="-10" cy="28" rx="4.5" ry="6" fill="${ink.light}"/><ellipse cx="10" cy="28" rx="4.5" ry="6" fill="${ink.light}"/>`,
    },
    puppy: {
      fur: sand.light, voice: 'puppy',
      ears: both({ ...ear(62, -66, -8, 'M-20-8C10-34 58-24 72 16C80 48 80 86 58 90C38 90 34 62 22 38C10 24-12 14-20-8Z', cocoa.light, `<path d="M50-8C66 8 82 86 58 90C48 90 42 82 38 72C58 66 62 30 50-8Z" fill="${cocoa.base}" opacity=".55"/>`), front: true }),
      patch: `<path d="M-92-40C-70-96-22-96-14-60C-10-20-36 6-62 0C-84-6-96-20-92-40Z" fill="${cocoa.light}" opacity=".8"/>`,
      muzzle: pad(snow.base, 25) + nose(dark, 17, 18),
    },
    goose: {
      fur: snow.base, voice: 'goose', reach: 160,
      front: `<g class="cap"><path d="M-74-56C-66-108-20-134 28-122C66-114 98-92 118-56C112-46 100-46 92-54C86-60 80-64 74-62Z" fill="${lagoon.base}"/><path d="M-2-124C52-126 98-92 118-56C112-46 100-46 92-54C70-76 30-100-2-124Z" fill="${lagoon.shade}"/>` +
        `<g fill="${sand.light}"><circle cx="-24" cy="-94" r="8"/><circle cx="18" cy="-100" r="8"/><circle cx="50" cy="-82" r="7"/></g>` +
        `<circle cx="112" cy="-44" r="18" fill="${sun.shade}"/><circle cx="108" cy="-48" r="15" fill="${sun.base}"/>` +
        `<g fill="${sand.shade}">${frill(8)}</g><g fill="${sand.light}">${frill(3)}</g></g>`,
      ears: [], ...bill(beak(26, 17, tangerine.base, tangerine.shade)),
    },
    goat: {
      fur: mix(snow.base, sand.light, 0.35), voice: 'goat', hook: 250,
      ears: both(ear(82, -34, 22, flop, mix(snow.shade, stone.light, 0.5), `<path d="M8-6C26-14 50-12 60 0C46 10 24 10 8 6Z" fill="${inner}"/>`)),
      behind: `<path d="M-22 84C-30 116-14 142 4 152C2 138 8 130 14 122C22 134 32 140 40 140C30 124 32 104 24 84Z" fill="${mix(snow.shade, stone.light, 0.5)}"/><path d="M-22 84C-28 110-18 130-4 138C-6 124 2 116 6 106C14 116 22 122 28 122C20 108 22 96 16 84Z" fill="${snow.base}"/>` +
        mirror2(`<path d="M18-76C12-112 28-138 58-142C68-142 68-132 60-128C48-120 46-104 50-74Z" fill="${sand.shade}"/><path d="M34-75C32-104 40-126 62-141C68-140 68-132 60-128C48-120 46-104 50-74Z" fill="${mix(sand.shade, cocoa.base, 0.4)}"/>`),
      patch: `<path d="M-18-94C-10-70-20-64-8-52C-2-60 6-60 8-50C18-62 12-72 20-94Z" fill="${mix(sand.base, cocoa.light, 0.35)}"/>`,
      muzzle: pad(mix(sand.base, snow.base, 0.4), 26) + `<path d="M-14 20Q-10 26-5 24M14 20Q10 26 5 24" stroke="${cocoa.shade}" stroke-width="5" stroke-linecap="round" fill="none"/>`, tooth: true,
    },
    piglet: {
      fur: mix(snow.base, coral.light, 0.15), voice: 'piglet', slip: 450,
      ears: both({ ...ear(56, -66, 22, 'M-34 12C-40-26-20-62 2-66C30-56 44-16 34 6C26 24-22 28-34 12Z', mix(snow.base, coral.light, 0.3), `<path d="M-20 4C-24-20-10-44 4-48C22-38 30-12 22 2C14 12-12 14-20 4Z" fill="${mix(coral.light, snow.base, 0.15)}"/>`), front: true }),
      muzzle: `<ellipse cx="0" cy="30" rx="27" ry="20" fill="${mix(sand.shade, coral.light, 0.35)}"/><ellipse cx="-2" cy="27" rx="25" ry="17" fill="${mix(sand.base, coral.light, 0.3)}"/><ellipse cx="-9" cy="28" rx="4.5" ry="7" fill="${cocoa.base}"/><ellipse cx="9" cy="28" rx="4.5" ry="7" fill="${cocoa.base}"/>`,
    },
    duckling: {
      fur: sun.light, voice: 'duckling', ears: [],
      front: `<g class="feather"><path d="M-6-84C-34-112-14-138 14-132C2-124 4-114 12-106C22-116 34-112 36-102C24-104 14-94 10-84Z" fill="${sun.shade}"/><path d="M-4-84C-24-108-12-128 6-128C-4-118 0-106 6-98C6-94 6-88 6-84Z" fill="${sun.base}"/></g>`,
      behind: mirror2(`<path d="M84-6C104-20 116-6 110 6C124 6 124 24 110 26C118 36 108 48 94 42Z" fill="${sun.base}"/>`),
      ...bill(beak(28, 13, tangerine.base, tangerine.shade)),
    },
    mouse: {
      fur: mix(stone.light, snow.base, 0.2), voice: 'mouse',
      ears: both(ear(74, -58, 34, 'M-22 10C-58-10-62-72-16-90C30-104 62-66 50-26C42 2 10 26-22 10Z', mix(stone.light, stone.base, 0.3), `<path d="M-14-4C-38-20-38-62-8-72C24-80 42-54 34-26C28-6 6 8-14-4Z" fill="${mix(inner, coral.light, 0.35)}"/>`)),
      muzzle: pad(snow.base, 19) + `<circle cx="0" cy="16" r="10" fill="${mix(cocoa.base, coral.base, 0.35)}"/><circle cx="-3" cy="13" r="3" fill="#fff" opacity=".7"/>`, teeth: 2,
    },
    owl: {
      fur: cream, coat: cocoa.light, voice: 'owl', ears: both({ ...ear(60, -70, 26, 'M-26 18C-24-14-6-40 14-52C24-28 26-2 22 22Z', cocoa.light, `<path d="M4-40C10-46 14-50 14-52C24-28 26-2 22 22L8 20C14-2 12-24 4-40Z" fill="${cocoa.base}"/>`), side: 1 }),
      patch: `<path d="${HEART}" fill="${cream}"/>`,
      front: `<g fill="${cocoa.base}" opacity=".6"><ellipse cx="0" cy="-82" rx="5" ry="8"/><ellipse cx="-22" cy="-84" rx="5" ry="7"/><ellipse cx="22" cy="-84" rx="5" ry="7"/></g>`,
      ...bill(beak(15, 20, sun.base, sun.shade)),
    },
    rooster: {
      fur: snow.base, body: snow.base, voice: 'rooster', ears: [], big: true,
      behind: `<g class="comb"><path d="M-46-70C-66-104-44-128-24-110C-22-142 20-146 20-112C40-130 68-104 44-68Z" fill="${coral.shade}"/><path d="M-46-70C-62-100-44-120-26-104C-22-134 10-138 12-108C24-116 40-108 36-92C10-90-20-84-46-70Z" fill="${coral.base}"/></g>`,
      muzzle: '', wattle: `<g class="wattle"><path d="M-15 44C-26 62-18 82-8 80C0 78 2 60 0 46ZM15 44C26 62 18 82 8 80C0 78-2 60 0 46Z" fill="${coral.shade}"/><path d="M-14 46C-22 60-18 74-11 73C-5 72-3 60-4 48Z" fill="${coral.base}"/></g>`,
      ...bill(beak(24, 18, sun.base, sun.shade)),
    },
  };

  function mirror2(m) { return `${m}<g transform="scale(-1 1)">${m}</g>`; }
  function bill(b) { return { beak: b }; }
  function frill(dy) {
    return Array.from({ length: 9 }, (_, i) => { const k = i / 8 - 0.5; return `<circle cx="${(k * 164).toFixed(0)}" cy="${(-64 + dy + k * k * 60).toFixed(0)}" r="14"/>`; }).join('');
  }
}

// --- moods ---
// eyes and mouth per mood; the rig swaps the markup when the mood changes.
export function eyesSvg({ art, color, mix }, r, mood, look = [0, 0]) {
  const ink = color.ink.base;
  const y = -12, g = 74;
  const crease = (x, d) => `<path d="M${x - 15 * d} ${y - 10}L${x + 13 * d} ${y}L${x - 15 * d} ${y + 10}" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = x => `<path d="M${x - 16} ${y}Q${x} ${y + 5} ${x + 16} ${y}M${x - 13} ${y + 9}L${x - 17} ${y + 14}M${x + 13} ${y + 9}L${x + 17} ${y + 14}M${x} ${y + 9}V${y + 16}" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`;
  const lid = k => `<path d="M-54 ${y - 2}Q-37 ${y - 18}-20 ${y - 2}M20 ${y - 2}Q37 ${y - 18} 54 ${y - 2}" transform="translate(0 ${k})" fill="none" stroke="${mix(r.coat || r.fur, color.cocoa.shade, 0.5)}" stroke-width="5" stroke-linecap="round"/>`;
  const big = (R, l = look) => art.eyes(0, y, g, R, { look: l });
  const half = r.sleepy ? `<path d="M22 ${y - 5}Q37 ${y - 22} 53 ${y - 5}Z" fill="${mix(r.fur, color.cocoa.base, 0.35)}"/>` : '';
  switch (mood) {
    case 'eager': return big(16);
    case 'stare': return `<g fill="#fff"><circle cx="-37" cy="${y}" r="24"/><circle cx="37" cy="${y}" r="24"/></g>` + art.eyes(0, y, g, 13, {}).replace('class="tp-eyes"', '');
    case 'bliss': return art.eyes(0, y, g, 14, { look, lid: 0.5 }) + lid(0);
    case 'scrunch': return crease(-37, 1) + crease(37, -1);
    case 'delighted': return art.eyes(0, y, g, 16, { happy: true });
    case 'crossed': return `<g fill="#fff"><circle cx="-37" cy="${y}" r="21"/><circle cx="37" cy="${y}" r="21"/></g><g fill="${ink}"><circle cx="-26" cy="${y + 2}" r="10"/><circle cx="26" cy="${y + 2}" r="10"/></g>`;
    case 'pretend': return line(-37) + line(37);
    case 'peep': return line(-37) + `<g><circle cx="37" cy="${y}" r="17" fill="#fff"/><circle cx="37" cy="${y + 2}" r="11" fill="${ink}"/><circle cx="33" cy="${y - 2}" r="4" fill="#fff"/></g>`;
    case 'oneeye': return `<path d="M-51 ${y}Q-37 ${y + 14}-23 ${y}" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>` + `<g><circle cx="37" cy="${y}" r="12" fill="${ink}"/><circle cx="33" cy="${y - 4}" r="4" fill="#fff"/></g>` + `<path d="M20 ${y - 3}Q37 ${y - 18} 54 ${y - 3}" fill="none" stroke="${mix(r.coat || r.fur, color.cocoa.shade, 0.5)}" stroke-width="5" stroke-linecap="round"/>`;
    case 'asleep': case 'yawn': return art.eyes(0, y + 2, g, 17, { asleep: true });
    case 'glum': return art.eyes(0, y, g, 13, { look, lid: 0.3 }) + `<path d="M-54 ${y - 18}L-24 ${y - 28}M54 ${y - 18}L24 ${y - 28}" stroke="${mix(r.fur, color.cocoa.shade, 0.6)}" stroke-width="7" stroke-linecap="round"/>`;
    default: return big(13) + half;
  }
}

const SMILES = { awake: 'smile', eager: 'open', bliss: 'smile', delighted: 'laugh', crossed: 'laugh', stare: 'dot', yawn: 'yawn', asleep: 'sigh', scrunch: 'smile', pretend: 'tight', peep: 'tight', glum: 'sad', oneeye: 'sigh' };

export function mouthSvg({ color, mix }, r, mood) {
  const { ink, coral, snow } = color;
  const m = SMILES[mood] || 'smile';
  if (r.beak) return (r.wattle || '') + (['open', 'laugh', 'yawn', 'dot'].includes(m) ? r.beak.open : r.beak.shut);
  const teeth = r.teeth ? `<path d="M-8 52V64Q-8 67-4 67H-1V52ZM8 52V64Q8 67 4 67H1V52Z" fill="${snow.base}"/>` : '';
  const tooth = r.tooth ? `<g class="tooth"><path d="M5 60L8 40Q15 34 21 42L20 60Q13 65 5 60Z" fill="${snow.base}"/><path d="M15 38Q20 38 21 42L20 60L14 62Z" fill="${snow.shade}"/></g>` : '';
  const line = (d, w = 5) => `<path d="${d}" fill="none" stroke="${ink.base}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hole = (w, h) => `<path d="M${-w} 50Q0 55 ${w} 50Q${w} ${50 + h} 0 ${50 + h}Q${-w} ${50 + h} ${-w} 50Z" fill="${ink.shade}"/><ellipse cx="0" cy="${46 + h}" rx="${w * 0.55}" ry="${h * 0.2}" fill="${coral.base}"/>`;
  if (m === 'open') return hole(15, 20) + teeth + tooth;
  if (m === 'laugh') return hole(20, 28) + teeth + tooth;
  if (m === 'yawn') return `<ellipse cx="0" cy="60" rx="17" ry="21" fill="${ink.shade}"/><ellipse cx="0" cy="72" rx="10" ry="6" fill="${coral.base}"/>` + tooth;
  if (m === 'dot') return `<ellipse cx="0" cy="58" rx="6" ry="7" fill="${ink.shade}"/>` + tooth;
  if (m === 'sigh') return `<ellipse cx="2" cy="56" rx="9" ry="5" fill="${ink.shade}"/>` + tooth;
  if (m === 'tight') return line('M-14 55Q-9 50-5 55T5 55T14 54') + tooth;
  if (m === 'sad') return line('M-14 60Q0 48 14 60');
  return teeth + line('M-17 50Q-9 59 0 51Q9 59 17 50') + tooth;
}

// The whole head, bottom to top. .ears .eyes .mouth .slot and the recipe's own parts are moved by sleeper.js.
export function headSvg(kit, r) {
  const { color, mix } = kit;
  const ears = side => r.ears.filter(e => !!e.front === side).map(e =>
    `<g transform="scale(${e.side} 1)"><g class="ear" data-x="${e.x}" data-y="${e.y}" data-rot="${e.rot}" data-side="${e.side}" transform="translate(${e.x} ${e.y}) rotate(${e.rot})">${e.svg}</g></g>`).join('');
  const coat = r.coat || r.fur;
  return `${r.back || ''}${r.behind || ''}${ears(false)}<path d="${HEAD}" fill="${coat}"/>` +
    `<g clip-path="url(#jammy-kisses-head)">${r.patch || ''}</g>` +
    relief(HEAD, 'jammy-kisses-head', { dx: 9, dy: 9, shade: 0.13, light: 0.3, tint: mix(color.cocoa.shade, color.ink.base, 0.5) }) +
    `<g class="slots"></g>${ears(true)}${r.front || ''}${r.muzzle || ''}<g class="mouth"></g><g class="eyes"></g><g class="paw" opacity="0"></g>`;
}

export const pawSvg = ({ color, mix }, r) => {
  const f = r.coat || r.fur;
  return `<path d="M-24 30C-30 0-20-26 2-26C24-26 32 0 26 32C22 52-20 52-24 30Z" fill="${mix(f, color.cocoa.shade, 0.32)}"/><path d="M-22 28C-28 0-18-23 1-23C19-23 24-4 20 24C14 42-18 44-22 28Z" fill="${f}"/>` +
    `<path d="M-8-20V-8M8-20V-8" stroke="${mix(f, color.cocoa.shade, 0.45)}" stroke-width="4" stroke-linecap="round"/>`;
};
