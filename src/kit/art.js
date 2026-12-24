// The palette and the shared pieces of the house style.

export const color = {
  sun: { base: '#FFC83D', shade: '#F0A41C', light: '#FFE08A' },
  tangerine: { base: '#FF8A3C', shade: '#E86A1E', light: '#FFB57D' },
  coral: { base: '#FF5F5D', shade: '#DE3F47', light: '#FF9A93' },
  berry: { base: '#E5478A', shade: '#BE2C6E', light: '#F68CB8' },
  grape: { base: '#8455DB', shade: '#6438B8', light: '#B596F0' },
  ocean: { base: '#2F7FE6', shade: '#1C5EBE', light: '#7FB4F7' },
  lagoon: { base: '#1FB9C4', shade: '#10929E', light: '#7FE0E4' },
  leaf: { base: '#3DB463', shade: '#258E49', light: '#86D99B' },
  lime: { base: '#A6D63C', shade: '#82B322', light: '#CFEC87' },
  cocoa: { base: '#8D5A3B', shade: '#6B4029', light: '#BC8A66' },
  sand: { base: '#F5D69E', shade: '#E0B56E', light: '#FCEBC9' },
  stone: { base: '#9AA3BD', shade: '#747E9C', light: '#C6CCDD' },
  snow: { base: '#FFFFFF', shade: '#DDE6F5', light: '#FFFFFF' },
  ink: { base: '#2B2350', shade: '#1B1538', light: '#5A5088' },
};

const rgb = hex => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map(c => c + c).join('') : h;
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
};
export function mix(a, b, k = 0.5) {
  const A = rgb(a), B = rgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}

const INK = color.ink.base;

function eye(cx, r, { look = [0, 0], happy, asleep, white, lid = 0, tint = INK }) {
  const w = r * 0.42;
  if (happy) return `<path d="M${cx - r} ${r * 0.35}Q${cx} ${-r * 1.15} ${cx + r} ${r * 0.35}" fill="none" stroke="${tint}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (asleep) return `<path d="M${cx - r} ${-r * 0.1}Q${cx} ${r * 0.95} ${cx + r} ${-r * 0.1}" fill="none" stroke="${tint}" stroke-width="${w}" stroke-linecap="round"/>`;
  const [lx, ly] = look;
  const pr = white ? r * 0.66 : r;
  const dx = cx + lx * r * (white ? 0.32 : 0.22);
  const dy = ly * r * (white ? 0.32 : 0.22);
  // The lid is the top of the eye cut away, so it works on any fur colour.
  const cut = lid > 0 ? ` clip-path="inset(${(lid * 100).toFixed(0)}% 0 0 0)"` : '';
  return `<g${cut}>${white ? `<circle cx="${cx}" cy="0" r="${r}" fill="#fff"/>` : ''}` +
    `<circle cx="${dx}" cy="${dy}" r="${pr}" fill="${INK}"/>` +
    `<circle cx="${dx - pr * 0.3}" cy="${dy - pr * 0.36}" r="${pr * 0.34}" fill="#fff"/>` +
    `<circle cx="${dx + pr * 0.34}" cy="${dy + pr * 0.34}" r="${pr * 0.15}" fill="#fff" opacity=".8"/></g>`;
}

// Eyes blink through CSS. white: true gives white eyeballs, for dark faces.
export function eyes(x, y, gap, r, opts = {}) {
  const still = opts.happy || opts.asleep ? '' : ' class="tp-eyes"';
  return `<g transform="translate(${x} ${y})"><g${still}>${eye(-gap / 2, r, opts)}${eye(gap / 2, r, opts)}</g></g>`;
}

export function cheeks(x, y, gap, r, fill = color.coral.base) {
  return `<g fill="${fill}" opacity=".38"><ellipse cx="${x - gap / 2}" cy="${y}" rx="${r}" ry="${r * 0.72}"/><ellipse cx="${x + gap / 2}" cy="${y}" rx="${r}" ry="${r * 0.72}"/></g>`;
}

export function smile(x, y, w, { open, sad, stroke = INK } = {}) {
  const h = w / 2;
  if (open) {
    return `<path d="M${x - h} ${y}Q${x} ${y + w * 0.16} ${x + h} ${y}Q${x + h * 0.9} ${y + w * 0.75} ${x} ${y + w * 0.75}Q${x - h * 0.9} ${y + w * 0.75} ${x - h} ${y}Z" fill="${color.ink.shade}"/>` +
      `<ellipse cx="${x}" cy="${y + w * 0.58}" rx="${w * 0.24}" ry="${w * 0.14}" fill="${color.coral.base}"/>`;
  }
  const dip = sad ? -w * 0.45 : w * 0.5;
  return `<path d="M${x - h} ${y}Q${x} ${y + dip} ${x + h} ${y}" fill="none" stroke="${stroke}" stroke-width="${Math.max(3, w * 0.14)}" stroke-linecap="round"/>`;
}

export const shadow = (rx, ry = rx * 0.22, y = 0) =>
  `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".15"/>`;

export function cloud(w = 200, fill = '#fff', shade = '#DDEBFA') {
  const s = w / 200;
  const d = 'M-78 34C-104 34-106-4-76-8C-74-40-34-52-14-32C4-58 52-50 56-16C92-22 104 34 72 34Z';
  return `<g transform="scale(${s})"><path d="${d}" fill="${shade}"/><path d="${d}" fill="${fill}" transform="translate(-3 -7) scale(.96 .92)"/></g>`;
}

export function starPath(r, inner = 0.52, n = 5) {
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const q = i % 2 ? r * inner : r;
    return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`;
  });
  return `M${pts.join('L')}Z`;
}
export const star = (r = 40, fill = color.sun.base, shade = color.sun.shade) =>
  `<path d="${starPath(r)}" fill="${shade}" stroke="${shade}" stroke-width="${r * 0.28}" stroke-linejoin="round"/>` +
  `<path d="${starPath(r * 0.92)}" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.24}" stroke-linejoin="round" transform="translate(${-r * 0.05} ${-r * 0.07})"/>`;

// A closed wobbly outline as path data.
export function blob(r = 100, bumps = 8, seed = 1) {
  const pts = Array.from({ length: bumps }, (_, i) => {
    const a = (i / bumps) * Math.PI * 2;
    const q = r * (1.02 + 0.07 * Math.sin(seed * 12.9898 + i * 78.233));
    return [Math.cos(a) * q, Math.sin(a) * q];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = p => p.map(v => v.toFixed(1)).join(' ');
  let d = `M${f(mid(pts[bumps - 1], pts[0]))}`;
  pts.forEach((p, i) => { d += `Q${f(p)} ${f(mid(p, pts[(i + 1) % bumps]))}`; });
  return `${d}Z`;
}

// A scalloped crown, like a cut-paper bush.
export function leafy(r = 100, lobes = 8) {
  const p = i => [Math.cos((i / lobes) * Math.PI * 2) * r * 0.86, Math.sin((i / lobes) * Math.PI * 2) * r * 0.86].map(v => v.toFixed(1)).join(' ');
  const a = (r * 0.86 * Math.sin(Math.PI / lobes) * 1.12).toFixed(1);
  return `M${p(0)}${Array.from({ length: lobes }, (_, i) => `A${a} ${a} 0 0 1 ${p(i + 1)}`).join('')}Z`;
}

export function tree({ w = 160, h = 240, color: c = color.leaf, trunk = color.cocoa } = {}) {
  const t = h * 0.42;
  return `<path d="M${-w * 0.09} ${h / 2}L${-w * 0.06} ${h / 2 - t}H${w * 0.06}L${w * 0.09} ${h / 2}Z" fill="${trunk.base}"/>` +
    `<path d="M0 ${h / 2}L0 ${h / 2 - t}H${w * 0.06}L${w * 0.09} ${h / 2}Z" fill="${trunk.shade}"/>` +
    `<g transform="translate(0 ${-h / 2 + w * 0.5})"><path d="${leafy(w * 0.5)}" fill="${c.shade}"/>` +
    `<path d="${leafy(w * 0.45)}" fill="${c.base}" transform="translate(${-w * 0.035} ${-w * 0.04})"/>` +
    `<path d="${leafy(w * 0.17, 5)}" fill="${c.light}" opacity=".7" transform="translate(${-w * 0.17} ${-w * 0.18})"/></g>`;
}

export const heart = (r = 40, fill = color.coral.base) =>
  `<path transform="scale(${r / 40})" d="M0 36C-52 4-44-36-20-36C-8-36 0-26 0-20C0-26 8-36 20-36C44-36 52 4 0 36Z" fill="${fill}"/>`;

// Tipi the toucan faces right. His beak doubles as his trumpet.
export function tipi({ pose = 'idle' } = {}) {
  const body = '#3B2F73', dark = '#2B2350', lite = '#55479A';
  const up = pose === 'toot';
  const fly = pose === 'fly';
  const point = pose === 'point';
  const beak = up
    ? `<g transform="rotate(-26 30 -50)"><path d="M24-78C62-112 128-104 146-62C150-50 138-48 130-54C104-68 66-66 28-46Z" fill="${color.tangerine.base}"/>
       <path d="M112-94C130-88 141-76 146-62C150-50 138-48 130-54C122-59 116-61 108-62Z" fill="${color.coral.base}"/>
       <path d="M34-82C62-102 100-102 120-90C96-94 62-90 32-68Z" fill="${color.sun.base}"/>
       <path d="M28-42C64-50 96-40 116-14C122-4 112 2 104-2C78-14 50-18 26-24Z" fill="${color.tangerine.shade}"/>
       <path d="M30-46C66-62 100-62 124-52C112-44 104-34 106-22C84-40 60-46 28-40Z" fill="${dark}"/></g>`
    : `<path d="M26-38C62-46 96-42 116-18C94-4 54-4 26-20Z" fill="${color.tangerine.shade}"/>
       <path d="M24-80C60-110 128-102 142-48C147-26 132-12 122-16C112-42 72-46 26-34Z" fill="${color.tangerine.base}"/>
       <path d="M116-89C131-80 139-64 142-48C147-26 132-12 122-16C119-26 114-32 104-36C112-52 118-70 116-89Z" fill="${color.coral.base}"/>
       <path d="M32-82C58-101 92-102 112-92C90-92 58-86 30-66Z" fill="${color.sun.base}"/>`;
  const wing = fly
    ? `<g class="tp-flap"><path d="M-34 6C-78-62-138-66-160-42C-140-40-142-28-150-18C-132-20-130-8-136 4C-112-4-84 26-40 48Z" fill="${dark}"/><path d="M-38 10C-72-40-118-52-142-44C-112-34-80-10-42 34Z" fill="${lite}"/></g>`
    : point
      ? `<path d="M-8 6C20-14 70-2 104-2C116-2 116 12 104 14C112 18 106 30 94 26C70 44 20 54-10 40Z" fill="${dark}"/>`
      : `<path d="M-40 0C-74 14-78 62-58 92C-46 78-30 62-26 36Z" fill="${dark}"/><path d="M-40 4C-62 18-68 48-60 72C-56 48-46 26-34 14Z" fill="${lite}"/>`;
  return `<g class="tipi">
    <path d="M-44 58C-70 74-92 92-96 112C-78 114-72 108-66 100C-64 110-56 112-48 106C-34 98-22 84-18 72Z" fill="${dark}"/>
    ${fly ? '' : `<g fill="${color.tangerine.shade}"><path d="M-22 88h12v14h14q6 0 6 6h-38q0-8 6-8z"/><path d="M16 88h12v14h14q6 0 6 6h-38q0-8 6-8z"/></g>`}
    <path d="M-62 26C-62-20-50-44-6-44C40-44 56-14 56 24C56 70 32 96-4 96C-40 96-62 70-62 26Z" fill="${body}"/>
    <path d="M56 24C56 70 32 96-4 96C-18 96-32 92-42 83C6 86 34 54 40-22C52-10 56 6 56 24Z" fill="${dark}"/>
    <path d="M-52-52C-52-88-26-108 2-108C34-108 54-86 54-54C54-22 34 0 2 0C-32 0-52-20-52-52Z" fill="${body}"/>
    <path d="M-40-70C-32-92-14-101 4-101C-12-94-26-84-32-66Z" fill="${lite}"/>
    <path d="M-6-104C-10-122-26-126-34-122C-28-118-24-112-20-104ZM2-106C6-124-4-136-12-136C-8-128-8-118-8-106Z" fill="${body}"/>
    <path d="M-22-20C-26 30-8 62 18 62C44 62 54 30 48-6C44-32 30-42 12-42C-8-42-20-36-22-20Z" fill="${color.sun.light}"/>
    <path d="M18 62C44 62 54 30 48-6C46-18 42-27 36-33C40 10 30 40 4 59C8 61 13 62 18 62Z" fill="${color.sun.base}" opacity=".55"/>
    ${beak}
    <circle cx="8" cy="-62" r="24" fill="${color.lagoon.light}"/>
    ${eyes(8, -62, 0, 15, { look: up ? [0.5, -0.8] : [0.5, 0], happy: up })}
    <ellipse cx="4" cy="-30" rx="11" ry="7" fill="${color.coral.base}" opacity=".5"/>
    ${wing}
  </g>`;
}

// The hint hand points up-left with its fingertip at 0,0.
export const hand = () =>
  `<g transform="rotate(-18)"><path d="M-15 4C-15-20 15-20 15 4L15 52C20 42 40 42 42 56C48 48 62 52 63 64C70 58 82 64 82 76L80 118C78 146 58 160 34 160C6 160-8 146-20 126L-48 82C-58 64-36 52-24 66L-15 78Z" fill="${INK}" opacity=".18" transform="translate(6 8)"/>
   <path d="M-15 4C-15-20 15-20 15 4L15 52C20 42 40 42 42 56C48 48 62 52 63 64C70 58 82 64 82 76L80 118C78 146 58 160 34 160C6 160-8 146-20 126L-48 82C-58 64-36 52-24 66L-15 78Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M15 52V84M42 58V86M63 66V88" stroke="${color.stone.light}" stroke-width="5" stroke-linecap="round"/></g>`;

export const art = { eyes, cheeks, smile, shadow, cloud, star, starPath, blob, leafy, tree, heart, tipi, hand };
