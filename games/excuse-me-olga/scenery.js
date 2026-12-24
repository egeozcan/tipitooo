// The farm around Olga. Far things are pale and quiet; what a child can use is strong and dark.
import { art, color, cut, line, mix } from './paper.js';
import { SPOTS } from './layout.js';

const skyBlue = () => mix(color.ocean.light, '#FFFFFF', 0.45);
export const pale = (c, k = 0.4) => mix(c, skyBlue(), k);

export const sceneryDefs = () => `
  <linearGradient id="excuse-me-olga-sky" x2="0" y2="1"><stop stop-color="${mix(color.ocean.light, color.lagoon.light, 0.4)}"/><stop offset="1" stop-color="#E9F8FF"/></linearGradient>
  <radialGradient id="excuse-me-olga-warmth"><stop stop-color="${mix(color.sun.light, '#FFFFFF', 0.4)}"/><stop offset=".3" stop-color="${color.sun.base}" stop-opacity=".85"/><stop offset="1" stop-color="${color.sun.base}" stop-opacity="0"/></radialGradient>
  <linearGradient id="excuse-me-olga-gold" x2="0" y2="1"><stop stop-color="${mix(color.sun.light, '#FFFFFF', 0.35)}"/><stop offset="1" stop-color="#FFF8E0"/></linearGradient>
  <linearGradient id="excuse-me-olga-dusk" x2="0" y1=".3" y2=".6"><stop stop-color="${mix(color.tangerine.light, color.berry.light, 0.4)}"/><stop offset="1" stop-color="${mix(color.sun.light, color.tangerine.light, 0.15)}"/></linearGradient>`;

export const tuft = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-22 0C-20-14-26-22-30-28C-16-26-10-16-8-6C-8-22-4-34 2-42C8-30 8-18 6-6C10-18 18-26 30-28C24-20 20-12 20 0Z" fill="${fill}"/>`;
export const daisy = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fff">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-9" rx="5.5" ry="9" transform="rotate(${a})"/>`).join('')}</g><circle r="6" fill="${color.sun.base}"/></g>`;
const bush = (x, y, w, fill) => `<path transform="translate(${x} ${y}) scale(${w / 100})" d="M-52 0C-62-30-34-46-24-38C-20-62 18-66 24-42C44-50 62-28 52 0Z" fill="${fill}"/>`;

const fence = (from, to, y, fill, shade) => {
  let out = `<path d="M${from} ${y - 40}H${to}V${y - 30}H${from}ZM${from} ${y - 20}H${to}V${y - 10}H${from}Z" fill="${shade}"/>`;
  for (let x = from; x < to; x += 74) out += `<path d="M${x} ${y}V${y - 46}Q${x + 7} ${y - 58} ${x + 14} ${y - 46}V${y}Z" fill="${fill}"/>`;
  return out;
};

// Two rows of tread marks along a curve, small at the field's end and big at Olga's feet.
function treads([a, b, c], fill) {
  let out = '';
  const n = 17;
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    const x = s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], y = s * s * a[1] + 2 * s * t * b[1] + t * t * c[1];
    const dx = 2 * s * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), dy = 2 * s * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
    const size = 0.6 + 0.6 * t, turn = (Math.atan2(dy, dx) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      out += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${turn.toFixed(0)}) translate(0 ${(side * 23 * size).toFixed(1)}) scale(${size.toFixed(2)})" d="M-7-10H1L7 10H-1Z" fill="${fill}"/>`;
    }
  }
  return out;
}

export const fenceStrip = (from, to, y) => fence(from, to, y, '#FFFFFF', color.snow.shade);

export function yard(portrait) {
  const s = SPOTS[portrait ? 'tall' : 'wide'];
  const { horizon: h, edge: e } = s;
  const grass = mix(color.lime.light, color.leaf.light, 0.35), field = mix(color.lime.light, '#F4F7D0', 0.4);
  const far = pale(color.leaf.light, 0.62), near = pale(color.leaf.light, 0.42);
  return `
  <rect x="-1500" y="-1500" width="4200" height="${h + 1520}" fill="url(#excuse-me-olga-sky)"/>
  <path d="M-1500 ${h - 40}C-1100 ${h - 160}-700 ${h - 150}-420 ${h - 40}S180 ${h - 170} 460 ${h - 60}S1000 ${h - 190} 1300 ${h - 60}S2200 ${h - 180} 2700 ${h - 40}V${h + 90}H-1500Z" fill="${far}"/>
  ${bush(560, h - 36, 90, pale(color.leaf.light, 0.3))}${bush(620, h - 30, 60, pale(color.leaf.light, 0.38))}${bush(-330, h - 30, 120, pale(color.leaf.light, 0.3))}${bush(1390, h - 20, 130, pale(color.leaf.light, 0.3))}
  <path d="M-1500 ${h + 6}C-900 ${h - 70}-500 ${h + 30} 60 ${h - 10}S900 ${h - 50} 1250 ${h}S2100 ${h - 40} 2700 ${h + 10}V${e + 60}H-1500Z" fill="${near}"/>
  <path d="M-1500 ${h + 60}C-700 ${h - 10} 100 ${h + 50} 640 ${h + 26}S1900 ${h - 6} 2700 ${h + 40}V${e + 90}H-1500Z" fill="${field}"/>
  ${[0, 1, 2, 3].map(i => line(`M-1500 ${h + 90 + i * 42}C-700 ${h + 20 + i * 44} 100 ${h + 84 + i * 40} 640 ${h + 60 + i * 40}S1900 ${h + 26 + i * 42} 2700 ${h + 72 + i * 42}`, mix(field, color.lime.base, 0.22), 7)).join('')}
  ${fenceStrip(-1500, s.fenceTo, e + 8)}
  <path d="M-1500 ${e + 12}C-800 ${e - 26}-200 ${e + 22} 300 ${e + 2}S1300 ${e - 14} 2700 ${e + 8}V2700H-1500Z" fill="${grass}"/>
  <path d="M-1500 ${e + 160}C-900 ${e + 60}-300 ${e + 150} 200 ${e + 110}S1200 ${e + 60} 2700 ${e + 130}V2700H-1500Z" fill="${mix(grass, color.lime.base, 0.22)}"/>
  ${treads(s.tracks, mix(color.cocoa.light, grass, 0.45))}
  ${s.tufts.map(([x, y, k]) => tuft(x, y, k, mix(grass, color.leaf.base, 0.45))).join('')}
  ${s.daisies.map(([x, y, k]) => daisy(x, y, k)).join('')}`;
}

// --- the tractor, and the bare shape it left behind ---
function treadWheel(x, y, r, paint, cls) {
  const n = Math.round(r / 4.2);
  const blocks = Array.from({ length: n }, (_, i) => `<rect x="${-r * 0.13}" y="${-r}" width="${r * 0.26}" height="${r * 0.3}" rx="3" transform="rotate(${(i * 360) / n})"/>`).join('');
  return `<g class="${cls}" transform="translate(${x} ${y})"><g class="spin"><g fill="${paint(color.ink.shade)}">${blocks}</g><circle r="${r * 0.88}" fill="${paint(color.ink.base)}"/>
    <circle r="${r * 0.52}" fill="${paint(color.sun.base)}"/><path d="M${r * 0.52} 0A${r * 0.52} ${r * 0.52} 0 0 1 ${-r * 0.3} ${r * 0.42}A${r * 0.6} ${r * 0.6} 0 0 0 ${r * 0.42}${-r * 0.3}Z" fill="${paint(color.sun.shade)}"/>
    ${[0, 72, 144, 216, 288].map(a => `<circle cy="${-r * 0.32}" r="${r * 0.08}" transform="rotate(${a})" fill="${paint(color.sun.shade)}"/>`).join('')}<circle r="${r * 0.14}" fill="${paint(color.coral.base)}"/></g></g>`;
}

// 210 x 140 around 0,0, driving to the right.
function tractorShape(paint, driver = '') {
  return `
  <path d="M30-22H42V-66Q42-72 36-72Q30-72 30-66Z" fill="${paint(color.stone.shade)}"/><path d="M26-72H46L43-62H29Z" fill="${paint(color.ink.light)}"/>
  <path d="M-72-54H-62V2H-72ZM-8-54H2V2H-8Z" fill="${paint(color.coral.shade)}"/>
  ${driver}
  <path d="M-88-70H10Q18-70 18-62V-56H-94V-64Q-94-70-88-70Z" fill="${paint(color.coral.base)}"/><path d="M-88-70H-30L-60-62H-94Q-94-70-88-70Z" fill="${paint(color.coral.light)}"/>
  <path d="M-98 36V6Q-96-10-80-10H-50Q-40-10-40 2H4V-20Q4-26 12-26H78Q92-26 94-12L97 26Q97 36 88 36Z" fill="${paint(color.coral.base)}"/>
  <path d="M4-20Q4-26 12-26H78Q88-26 92-18L4-12Z" fill="${paint(color.coral.light)}"/>
  <path d="M-98 36V18H97V26Q97 36 88 36Z" fill="${paint(color.coral.shade)}"/>
  <g fill="${paint(color.coral.shade)}"><rect x="22" y="-8" width="30" height="5" rx="2.5"/><rect x="22" y="1" width="30" height="5" rx="2.5"/><rect x="22" y="10" width="30" height="5" rx="2.5"/></g>
  <circle class="lamp" cx="91" cy="-4" r="12" fill="${paint(color.sun.light)}"/><circle cx="88" cy="-7" r="5" fill="${paint('#FFFFFF')}"/>
  ${treadWheel(-54, 22, 48, paint, 'wheel-big')}${treadWheel(68, 40, 30, paint, 'wheel-small')}`;
}
export const tractor = () => tractorShape(c => c, '<g class="driver"></g>');

export const patch = () => {
  const earth = mix(color.cocoa.light, color.sand.base, 0.5);
  const flat = tractorShape(() => earth).replace(/<g fill="[^"]*"><rect x="22".*?<\/g>/s, '');
  const hole = mix(earth, color.cocoa.base, 0.22);
  const blades = [[-104, 30], [-96, -36], [-40, -76], [22, -78], [60, -34], [104, 0], [108, 60], [30, 72], [-14, 70], [-100, 72]];
  return `<g transform="scale(1.04)" fill="none">${flat}</g>
    <circle cx="-54" cy="22" r="22" fill="${hole}"/><circle cx="68" cy="40" r="13" fill="${hole}"/><path d="M-60-54H-10V-4H-40Q-44-12-60-12Z" fill="${mix(color.lime.light, '#F4F7D0', 0.4)}"/>
    ${blades.map(([x, y]) => tuft(x, y + 8, 0.42, mix(color.lime.base, color.leaf.light, 0.4))).join('')}`;
};

// A stack of hay for the friends in the back row to stand on. x is its middle, h how high it is.
function haystack({ x, w, h }) {
  const step = (w - 40) / 4, d = `M${x - w / 2} 0Q${x - w / 2 - 10} ${-h * 0.7} ${x - w / 2 + 20} ${-h}${`q${step / 2}-26 ${step} 0`.repeat(4)}Q${x + w / 2 + 10} ${-h * 0.7} ${x + w / 2} 0Z`;
  const straws = [[-0.36, 0.62, 1], [-0.12, 0.8, -1], [0.1, 0.6, 1], [0.34, 0.78, -1], [0.22, 0.36, 1], [-0.24, 0.4, -1]].map(([dx, dy, lean]) => `M${x + dx * w} ${-h * dy}l${16 * lean}-13`).join('');
  return `<path d="${d}" fill="${color.sun.shade}"/><path d="${d}" fill="${mix(color.sun.shade, color.sun.base, 0.55)}" transform="translate(${x * 0.04 - 5} 0) scale(.96 1)"/>${line(straws, color.sun.light, 6)}`;
}

// --- hay cart. 0,0 is the middle of its planks, w its width ---
export function cart(w, stack = null) {
  const { base, shade, light } = color.cocoa;
  const half = w / 2, wood = light, dark = mix(light, base, 0.5);
  const wheels = w > 500 ? [-half + 110, half - 110] : [-half + 74, half - 74];
  let hay = `M${-half + 8}-30`;
  const n = Math.round(w / 58);
  for (let i = 0; i < n; i++) hay += `q${(w - 16) / n / 2}-46 ${(w - 16) / n} 0`;
  const straws = Array.from({ length: Math.round(w / 34) }, (_, i) => `M${-half + 24 + i * 34} ${-50 - (i % 3) * 9}l${i % 2 ? 9 : -9}-15`).join('');
  const rim = (x, r) => `<g class="cart-wheel" transform="translate(${x} 46)"><circle r="${r}" fill="${base}"/><circle r="${r - 11}" fill="${mix(light, color.sand.base, 0.45)}"/>${line(`M0${-r + 8}V${r - 8}M${-r + 8} 0H${r - 8}M${-r * 0.55}${-r * 0.55}L${r * 0.55} ${r * 0.55}M${r * 0.55}${-r * 0.55}L${-r * 0.55} ${r * 0.55}`, base, 7)}<circle r="10" fill="${shade}"/></g>`;
  return {
    back: `<g transform="translate(0 92)">${art.shadow(half * 1.02, 18)}</g>
      <path d="M${-half + 4}-110H${-half + 20}V20H${-half + 4}ZM${half - 20}-110H${half - 4}V20H${half - 20}Z" fill="${dark}"/>${stack ? haystack(stack) : ''}<path d="M${-half}-92H${half}V-78H${-half}Z" fill="${dark}"/>
      <path d="${hay}V20H${-half + 8}Z" fill="${color.sun.shade}" transform="translate(6 -16)"/><path d="${hay}V20H${-half + 8}Z" fill="${color.sun.base}"/>${line(straws, color.sun.light, 6)}`,
    front: `<path d="${hay}V0H${-half + 8}Z" fill="${mix(color.sun.base, color.sun.light, 0.35)}" transform="translate(0 6)"/>
      <path d="M${-half}-24H${half}V32H${-half}Z" fill="${wood}"/><path d="M${-half} 4H${half}V32H${-half}Z" fill="${dark}"/><path d="M${-half}-24H${half}V-16H${-half}Z" fill="${mix(light, '#FFFFFF', 0.3)}"/>
      ${line(`M${-half + 40}-24V32M0-24V32M${half - 40}-24V32`, base, 5)}
      <path d="M${half + 34} 12H${half - 6}V26H${half + 34}Q${half + 46} 19 ${half + 34} 12Z" fill="${base}"/>
      ${wheels.map(x => rim(x, w > 500 ? 40 : 44)).join('')}
`,
  };
}

// --- things in the distance that answer a touch ---
export const barn = () => {
  const wall = pale(color.coral.base, 0.42), dark = pale(color.coral.shade, 0.42), white = '#FFFFFF';
  return `
  <path d="M-98-12L-60-78L0-104L60-78L98-12V104H-98Z" fill="${wall}"/><path d="M30-91L60-78L98-12V104H46Z" fill="${dark}"/>
  <path d="M-112-4L-68-84L0-114L68-84L112-4L96 4L58-70L0-96L-58-70L-96 4Z" fill="${pale(color.ink.light, 0.45)}"/>
  <path d="M-20-58H20V-26H-20Z" fill="${white}"/><path d="M-14-52H14V-32H-14Z" fill="${pale(color.ink.light, 0.3)}"/>
  <path d="M-46 8H46V104H-46Z" fill="${pale(color.ink.base, 0.35)}"/>
  <g class="door"><path d="M-46 8H46V104H-46Z" fill="${dark}"/><path d="M-46 8H46V104H-46ZM-36 18V94H36V18Z" fill="${white}" fill-rule="evenodd"/>${line('M-38 20L38 92M38 20L-38 92', white, 9)}</g>
  <g class="vane" transform="translate(0 -112)">${line('M0 0V-34M-18-22H18', pale(color.ink.light, 0.3), 5)}<path d="M-20-36C-10-34-4-46 8-44C14-52 22-46 18-40L24-36L16-32C10-24-10-24-20-36Z" fill="${pale(color.sun.shade, 0.25)}"/></g>`;
};
export const barnPatch = () => {
  const earth = mix(color.cocoa.light, color.sand.base, 0.6);
  return `<path d="M-98-12L-60-78L0-104L60-78L98-12V104H-98Z" fill="${earth}"/><path d="M-46 8H46V104H-46Z" fill="${mix(earth, color.cocoa.base, 0.2)}"/><path d="M-20-58H20V-26H-20Z" fill="${mix(earth, color.cocoa.base, 0.2)}"/>
    ${[[-100, 104], [-60, 108], [70, 106], [100, 100], [-104, 10], [104, 0], [0, -100]].map(([x, y]) => tuft(x, y, 0.5, mix(color.lime.base, color.leaf.light, 0.4))).join('')}`;
};
export const sun = () => `<g class="rays" fill="${color.sun.light}">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-13-88Q0-120 13-88Z"/>`).join('')}</g>
  <circle r="80" fill="${color.sun.base}"/><path d="M-70-10A70 70 0 0 1 0-72A84 84 0 0 0-56 12Z" fill="${color.sun.light}"/>`;
export const bucket = () => `${line('M-24-20Q0-60 24-20', color.stone.shade, 6)}${cut('bucket', 'M-28-22H28L20 26Q0 32-20 26Z', color.lagoon.base, `<path d="M6-24H30V32H0Z" fill="${color.lagoon.shade}"/>`)}<ellipse cy="-22" rx="28" ry="7" fill="${color.lagoon.light}"/>`;
export const flowerpot = () => `${line('M0-14V-34', color.leaf.shade, 5)}<g transform="translate(0 -40)">${daisy(0, 0, 0.9)}</g><path d="M-18-14H18L13 20H-13Z" fill="${color.tangerine.shade}"/><path d="M-22-18H22V-8H-22Z" fill="${color.tangerine.base}"/>`;
export const oneDaisy = () => `${line('M0 20V-14', color.leaf.shade, 5)}<path d="M0 12Q14 8 16-2Q2-2 0 12Z" fill="${color.leaf.base}"/>${daisy(0, -20, 1.2)}`;

// --- small stuff that flies ---
export const bubble = () => `<g class="tail"></g><circle r="94" fill="${color.snow.shade}"/><circle cx="-2" cy="-3" r="90" fill="#fff"/><g class="pic"></g>`;
export const plumeFeather = fill => `<path d="M-30 4C-20-16 14-18 32-4C16 14-12 16-30 4Z" fill="${fill}"/>${line('M-38 8L22-3', mix(fill, '#FFFFFF', 0.35), 3)}`;
export const smokeRing = () => `<path fill-rule="evenodd" fill="${color.stone.light}" d="M-30 0a30 22 0 1 0 60 0a30 22 0 1 0-60 0ZM-13 0a13 8 0 1 1 26 0a13 8 0 1 1-26 0Z"/>`;
export const cloudPuff = w => art.cloud(w, '#FFFFFF', '#E3F1FB');
