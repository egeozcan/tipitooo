// The scenery: everything that is not in play, kept paler than what is.
import { group, stroke } from './art-base.js';

const CLOUDS = [
  'M-120 40C-160 40 -160 -8 -118 -10C-116 -52 -64 -66 -40 -38C-20 -76 46 -72 58 -26C86 -44 122 -20 116 6C142 10 140 40 112 40Z',
  'M-90 34C-126 34 -124 -6 -88 -8C-80 -44 -30 -50 -12 -24C14 -46 58 -34 60 -6C92 -14 108 34 72 34Z',
  'M-140 30C-170 28 -164 -6 -130 -4C-122 -34 -84 -36 -70 -16C-46 -56 14 -56 34 -18C60 -34 92 -22 92 0C130 -8 142 30 108 30Z',
];

export const skyCloud = ({ color, mix }, kind, near) => {
  const d = CLOUDS[kind % CLOUDS.length];
  const base = mix(color.ocean.light, '#ffffff', near ? 0.8 : 0.52);
  const shade = mix(color.ocean.light, '#ffffff', near ? 0.6 : 0.42);
  return `<path d="${d}" fill="${shade}" transform="translate(4 8)"/><path d="${d}" fill="${base}"/>`;
};

// `behind` is the colour of the hill it grows on: the further away, the paler the bush.
const bush = ({ art, color, mix }, x, y, r, behind) => `<g transform="translate(${x} ${y})"><path d="${art.leafy(r, 7)}" fill="${mix(behind, color.leaf.base, 0.55)}"/>
  <path d="${art.leafy(r * 0.86, 7)}" fill="${mix(behind, color.leaf.base, 0.35)}" transform="translate(${-r * 0.08} ${-r * 0.1})"/></g>`;

const tuft = ({ color }, x, y) => stroke(`M${x} ${y}l-5 -13m5 13l1 -16m-1 16l8 -12`, color.leaf.base, 4);

const flower = ({ color }, x, y, petals) => `<g transform="translate(${x} ${y})">${stroke('M0 0C2 8 1 14 0 20', color.leaf.shade, 3)}
  <g fill="${petals}"><circle cx="-5" cy="-1" r="4.5"/><circle cx="5" cy="-1" r="4.5"/><circle cy="-6" r="4.5"/><circle cy="4" r="4.5"/></g><circle r="3.4" fill="${color.sun.base}"/></g>`;

const fence = ({ color, mix }, x, y) => {
  const wood = mix(color.sand.base, color.leaf.light, 0.25);
  const dark = mix(color.sand.shade, color.leaf.base, 0.3);
  return `<g transform="translate(${x} ${y})">${stroke('M-70 4L70 -4M-70 18L70 10', dark, 6)}${[-60, -20, 20, 60].map(px => `<path d="M${px - 5} ${-12 - px * 0.06}l5 -6l5 6v40h-10Z" fill="${wood}"/>`).join('')}</g>`;
};

// Rolling hills: level at every given point, smooth in between.
const ridge = points => points.slice(1).reduce((d, [x, y], i) => {
  const [px, py] = points[i];
  const half = (x - px) * 0.45;
  return `${d}C${px + half} ${py} ${x - half} ${y} ${x} ${y}`;
}, `M${points[0].join(' ')}`) + 'V2700H-1500Z';

// `ground` is the height of the hilltops; the two orientations only differ in where things stand.
export function landscape(kit, { ground, cow, mill }) {
  const { color, mix } = kit;
  const far = mix(mix(color.leaf.light, color.ocean.light, 0.62), '#ffffff', 0.28);
  const middle = mix(mix(color.leaf.light, color.ocean.light, 0.38), '#ffffff', 0.16);
  const near = mix(color.leaf.light, color.lime.light, 0.35);
  const nearShade = mix(near, color.leaf.base, 0.45);
  const front = mix(mix(color.leaf.base, color.lime.base, 0.45), color.leaf.light, 0.35);
  return `
    <rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#honk-line-sky)"/>
    <path d="${ridge([[-1500, ground - 30], [-700, ground - 120], [-160, ground - 66], [220, ground - 128], [520, ground - 74], [860, ground - 140], [1240, ground - 70], [1900, ground - 150], [2700, ground - 40]])}" fill="${far}"/>
    <path d="${ridge([[-1500, ground + 20], [-600, ground - 50], [0, ground - 14], [250, ground - 48], [620, ground - 4], [960, ground - 50], [1700, ground - 30], [2700, ground]])}" fill="${middle}"/>
    ${bush(kit, cow + 270, ground - 6, 26, middle)}${bush(kit, cow + 312, ground + 2, 18, middle)}${bush(kit, mill - 190, ground - 14, 20, middle)}
    <path d="M${mill - 1200} 2700V${ground + 80}C${mill - 500} ${ground + 70} ${mill - 260} ${ground + 30} ${mill - 120} ${ground + 10}C${mill - 40} ${ground - 4} ${mill + 60} ${ground - 2} ${mill + 140} ${ground + 14}C${mill + 500} ${ground + 70} 2300 ${ground + 40} 2700 ${ground + 60}V2700Z" fill="${nearShade}"/>
    <path d="M${mill - 1200} 2700V${ground + 90}C${mill - 520} ${ground + 82} ${mill - 270} ${ground + 40} ${mill - 124} ${ground + 18}C${mill - 40} ${ground + 4} ${mill + 50} ${ground + 6} ${mill + 120} ${ground + 20}C${mill + 480} ${ground + 86} 2300 ${ground + 60} 2700 ${ground + 80}V2700Z" fill="${near}"/>
    <path d="M-1500 ${ground + 70}C-800 ${ground + 30} ${cow - 420} ${ground + 70} ${cow - 260} ${ground + 40}C${cow - 170} ${ground + 14} ${cow - 100} ${ground} ${cow} ${ground}C${cow + 110} ${ground} ${cow + 190} ${ground + 22} ${cow + 290} ${ground + 56}C${cow + 460} ${ground + 106} 1500 ${ground + 104} 2700 ${ground + 120}V2700H-1500Z" fill="${mix(color.leaf.base, color.leaf.light, 0.3)}"/>
    <path d="M-1500 ${ground + 80}C-800 ${ground + 44} ${cow - 430} ${ground + 86} ${cow - 266} ${ground + 50}C${cow - 176} ${ground + 22} ${cow - 110} ${ground + 8} ${cow - 6} ${ground + 8}C${cow + 90} ${ground + 8} ${cow + 170} ${ground + 32} ${cow + 262} ${ground + 66}C${cow + 440} ${ground + 124} 1500 ${ground + 126} 2700 ${ground + 140}V2700H-1500Z" fill="${front}"/>
    ${fence(kit, cow - 210, ground + 40)}
    ${flower(kit, cow + 150, ground + 34, '#fff')}${flower(kit, cow + 182, ground + 52, color.coral.light)}${flower(kit, cow - 116, ground + 30, color.berry.light)}
    ${tuft(kit, cow + 216, ground + 62)}${tuft(kit, cow - 80, ground + 40)}
    ${meadow(kit, { ground, front })}`;
}

// Below the hills: only tall screens ever show it.
function meadow(kit, { ground, front }) {
  const { color, mix } = kit;
  const y = ground + 190;
  const edge = [[-1500, y + 20], [-700, y - 30], [-60, y + 26], [330, y - 26], [820, y + 22], [1500, y - 20], [2700, y + 20]];
  const base = mix(front, color.leaf.base, 0.4);
  return `<path d="${ridge(edge)}" fill="${mix(front, color.leaf.base, 0.75)}"/><path d="${ridge(edge.map(([ex, ey]) => [ex, ey + 10]))}" fill="${base}"/>
    ${bush(kit, 40, y + 4, 44, base)}${bush(kit, 104, y + 22, 28, base)}${bush(kit, 736, y - 2, 36, base)}
    ${flower(kit, 250, y + 34, color.berry.light)}${flower(kit, 296, y + 62, '#fff')}${flower(kit, 560, y + 40, color.coral.light)}${flower(kit, 610, y + 84, '#fff')}
    ${tuft(kit, 210, y + 74)}${tuft(kit, 430, y + 36)}${tuft(kit, 510, y + 88)}${tuft(kit, 668, y + 54)}`;
}

export const skyDefs = ({ color, mix }) =>
  `<linearGradient id="honk-line-sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="900"><stop stop-color="${mix(color.ocean.light, color.ocean.base, 0.12)}"/><stop offset="1" stop-color="${mix(color.ocean.light, '#ffffff', 0.64)}"/></linearGradient>`;

// Its hub is at 0,-40 and it stands on y = 95.
export function windmill(kit) {
  const { color, mix } = kit;
  const pale = c => mix(c, mix(color.ocean.light, '#ffffff', 0.5), 0.22);
  const sail = a => `<g transform="rotate(${a})">${stroke('M0 0L0 -88', pale(color.cocoa.base), 6)}<path d="M4 -84L26 -80L22 -22L4 -20Z" fill="#fff"/>${stroke('M4 -66L25 -63M4 -44L23 -42M14 -82L13 -22', pale(color.coral.light), 3)}</g>`;
  return `<path d="M-34 96L-22 -40L22 -40L34 96Z" fill="${pale(color.sand.base)}"/><path d="M8 -40L22 -40L34 96L12 96Z" fill="${pale(color.sand.shade)}"/>
    <path d="M-28 -36C-26 -66 26 -66 28 -36C10 -30 -10 -30 -28 -36Z" fill="${pale(color.coral.base)}"/><path d="M6 -58C20 -56 27 -48 28 -36C20 -33 12 -32 6 -32Z" fill="${pale(color.coral.shade)}"/>
    <path d="M-11 96V70C-11 56 11 56 11 70V96Z" fill="${pale(color.cocoa.base)}"/><circle cy="14" r="8" fill="${pale(color.ocean.base)}"/>
    <g transform="translate(0 -40)">${group('sails', [0, 90, 180, 270].map(sail).join(''))}<circle r="8" fill="${pale(color.cocoa.shade)}"/><circle cx="-1.5" cy="-2" r="5" fill="${pale(color.cocoa.light)}"/></g>`;
}

export function sun(kit) {
  const { color, art, mix } = kit;
  const ray = a => `<path transform="rotate(${a})" d="M-10 -64C-8 -76 -4 -84 0 -88C4 -84 8 -76 10 -64Z" fill="${mix(color.sun.light, '#ffffff', 0.2)}"/>`;
  return `${group('rays', Array.from({ length: 10 }, (_, i) => ray(i * 36)).join(''))}
    <circle r="58" fill="${color.sun.shade}" opacity=".7"/><circle r="56" cx="-2" cy="-3" fill="${mix(color.sun.base, '#ffffff', 0.12)}"/>
    <path d="M-44 -18A48 48 0 0 1 -8 -48A60 60 0 0 0 -34 -10Z" fill="#fff" opacity=".55"/>
    ${group('eyes-open', art.eyes(0, -6, 40, 7))}${group('eyes-happy', art.eyes(0, -4, 40, 9, { happy: true }), 'display="none"')}
    ${art.cheeks(0, 12, 72, 8)}${art.smile(0, 12, 26)}`;
}
