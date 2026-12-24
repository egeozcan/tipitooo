// Granny and Grandpa: two hills that are really two enormous hedgehogs.
// Own units; 0,0 is the middle of the ground line, everything below it hides behind the meadow.
import { dot, flowerHead, line, lit, newId, oval, path, planes, tuft } from './paint.js';

const DOME = 'M-380 40C-380-190-250-400 0-400S380-190 380 40V700H-380Z';
const FACE = 'M-210 860V-122C-212-206-150-246-86-228Q-34-212 0-262Q34-212 86-228C150-246 212-206 210-122V860Z';

export const EYES = { x: 95, y: -185 };
export const NOSE = { x: 0, y: -75 };
export const EARS = { x: 235, y: -320 };
export const SPECS = { hang: { x: 50, y: -320, rot: 70, scale: 0.45 }, worn: { x: 0, y: -275, rot: 0, scale: 1 } };
export const DAISY = { rest: { x: 150, y: -300 }, up: { x: 130, y: -340 } };

// Half of the dome as points, crest first.
const flank = Array.from({ length: 201 }, (_, i) => {
  const t = i / 200, u = 1 - t;
  return {
    x: 3 * u * u * t * 250 + 3 * u * t * t * 380 + t * t * t * 380,
    y: -(400 * u * u * u + 3 * u * u * t * 400 + 3 * u * t * t * 190 - t * t * t * 40),
  };
});
export const domeTop = x => (Math.abs(x) >= 380 ? 40 : flank.find(p => p.x >= Math.abs(x)).y);
function domeAt(angle) {
  const wanted = Math.abs(angle) * (Math.PI / 180);
  const p = flank.reduce((best, q) => {
    const off = Math.abs(Math.atan2(q.x, -q.y) - wanted);
    return off < best.off ? { off, ...q } : best;
  }, { off: 9 });
  return { x: Math.sign(angle) * p.x, y: p.y };
}

const CREST = [-75, -54, -32, -11, 11, 32, 54, 75];
const BROW = [-60, -30, 0, 30, 60];
export const SPIKES = [-85, -64, -48, -40, -26, -17, -5, 5, 17, 26, 40, 48, 64, 85].map(angle => ({ angle, ...domeAt(angle) }));
// skipSide: the pines on the right that would hang in front of the hill behind.
export const pinesOf = skipSide => [
  ...CREST.filter(a => !(skipSide && a > 50)).map(a => ({ angle: a, ...domeAt(a), crest: true })),
  ...BROW.map(a => ({ angle: a, x: domeAt(a).x * 0.74, y: domeAt(a).y * 0.74, crest: false })),
];

const PINE = 'M0-150C5-150 7-146 10-140Q18-118 34-101Q38-94 29-93L22-92Q30-74 48-60Q52-52 43-51L32-50Q42-30 58-17Q61-8 50-7Q0 6-50-7Q-61-8-58-17Q-42-30-32-50L-43-51Q-52-52-48-60Q-30-74-22-92L-29-93Q-38-94-34-101Q-18-118-10-140C-7-146-5-150 0-150Z';
const PINE_SHADE = 'M0-150C5-150 7-146 10-140Q18-118 34-101Q38-94 29-93Q8-84-12-90Q10-94 8-112ZM22-92Q30-74 48-60Q52-52 43-51Q12-40-20-48Q12-52 14-72Q14-86 6-89ZM32-50Q42-30 58-17Q61-8 50-7Q18 1-14 0Q16-8 18-28Q18-42 8-46Z';
const PINE_LIGHT = 'M-6-138Q-14-116-26-102Q-14-106-6-120ZM-24-88Q-32-72-42-60Q-26-66-18-82ZM-34-46Q-42-32-52-19Q-34-26-26-42Z';
const PINE_SNOW = 'M0-153C6-153 8-148 11-141Q14-130 22-118Q14-114 8-120Q2-112-5-118Q-14-108-24-114Q-15-128-10-141C-8-148-6-153 0-153ZM-28-96Q-18-88-10-92Q-14-74-26-72Q-38-62-46-60Q-34-76-28-96ZM-38-50Q-26-44-18-48Q-22-30-34-30Q-46-18-56-18Q-46-34-38-50Z';

const pine = ({ pine: tone, snow }) =>
  path('M-9-14H9L11 14H-11Z', '#6B4029') + path(PINE, tone.base) + path(PINE_SHADE, tone.shade) +
  (snow ? path(PINE_SNOW, '#fff') : path(PINE_LIGHT, tone.light, 'fill-opacity=".75"'));

const SPIKE = 'M-32 14Q-14-50-3-116Q0-124 3-116Q14-50 32 14Z';

function hillBody({ hill, snow }) {
  const shade = 'M65-395C272-362 380-169 380 40V700H250C330 420 330 60 270-120C224-254 160-350 65-395Z';
  const light = 'M-352-40C-350-190-240-352-70-384C-180-326-262-214-286-60C-300 20-346 20-352-40Z';
  const grass = [[-300, -40, 1.1], [-262, -108, 0.8], [292, -60, 1], [250, -214, 0.8], [-176, -330, 0.8], [330, 6, 0.9], [-338, 20, 0.9]]
    .map(([x, y, s]) => `<g transform="translate(${x} ${y})">${tuft(x > 0 ? hill.base : hill.light, s)}</g>`).join('');
  return planes(DOME, hill, { shade, light }) + (snow ? '' : grass);
}

const sandyFace = c => planes(FACE, c.sand, {
  shade: 'M124-232C172-228 212-189 210-122V860H70L90 700C170 420 176 60 160-110C154-170 142-212 124-232Z',
  light: 'M-196 10C-200-60-200-100-196-122C-190-184-150-222-96-216C-146-184-164-120-170-30C-172 24-194 34-196 10Z',
});
const mossyFace = ({ hill, snow }) => path(FACE, hill.base) + (snow ? '' : [[-160, -60, 1], [166, -40, 1], [-40, -206, 0.8], [120, -118, 0.7], [-128, -112, 0.7], [44, -150, 0.7]]
  .map(([x, y, s]) => `<g transform="translate(${x} ${y})">${tuft(hill.shade, s)}</g>`).join(''));

// A mossy hummock that is an eyelid. It slides up; the eye below it is cut off at its lower edge.
const LID = 'M-50 30C-56-8-34-38 0-38S56-8 50 30Q0 44-50 30Z';
function eye(side, who, { hill }) {
  const id = newId();
  const brow = who === 'grandpa'
    ? path('M-54 26C-68 22-66 2-52 0C-54-18-34-26-22-16C-14-32 12-32 18-16C32-26 52-18 52 0C66 4 66 24 54 26C38 38-38 38-54 26Z', '#fff') + path('M-54 26C-40 20-20 34 0 22C20 34 40 20 54 26C38 38-38 38-54 26Z', '#DDE6F5')
    : '';
  return `<g class="eye" data-side="${side}" transform="translate(${side * EYES.x} ${EYES.y})">
    <clipPath id="${id}"><rect class="slit" x="-60" y="40" width="120" height="0"/></clipPath>
    <g class="ball" clip-path="url(#${id})">${dot(0, 0, 37, '#DDE6F5')}${dot(-1, -2, 35.5, '#fff')}
      <g class="pupil">${dot(0, 0, 21, '#2B2350')}${dot(-7, -8, 7.5, '#fff')}${dot(8, 8, 3.4, '#fff', 'opacity=".8"')}</g></g>
    <g class="lid">${path(LID, hill.shade)}${path(LID, hill.light, 'transform="translate(-3 -4) scale(.94)"')}${tuft(hill.shade, 0.7)}${brow}</g>
    <g class="joy" display="none">${line('M-38 14Q0-40 38 14', '#2B2350', 13)}</g>
  </g>`;
}

const nose = ({ hill }) =>
  lit('M-76-28C-86-92-52-126 0-126S86-92 76-28Q0-16-76-28Z', { base: '#2B2350', shade: '#1B1538', light: '#5A5088' }, {
    shade: 'M20-128C70-124 96-86 84-20H-60C40-32 62-80 20-128Z',
    light: 'M-64-60C-66-96-44-114-12-117C-36-104-50-88-52-58C-54-46-63-46-64-60Z',
  }) + oval(-27, -96, 15, 9, '#fff', 'transform="rotate(-24 -27 -96)"') +
  `<g class="nose-grass"><g transform="translate(-66 -20)">${tuft(hill.shade, 1.1)}</g><g transform="translate(64 -20) scale(-1 1)">${tuft(hill.shade, 1)}</g></g>`;

// At rest these are two white bushes in blossom beside a boulder.
function moustache() {
  const half = 'M6-40C2-64 30-76 48-62C58-84 90-82 98-62C114-74 138-62 136-42C154-36 154-10 134-6C126 12 100 12 92-2C80 16 50 14 46-4C28 8 4-4 10-22C4-26 4-34 6-40Z';
  const fold = 'M136-42C154-36 154-10 134-6C126 12 100 12 92-2C80 16 50 14 46-4C28 8 4-4 10-22C22-12 40-14 50-26C62-8 88-10 98-26C112-16 130-22 136-42Z';
  return [-1, 1].map(k => `<g class="whiskers" transform="scale(${k} 1)">${path(half, '#fff')}${path(fold, '#DDE6F5')}</g>`).join('');
}

const glasses = rim => {
  const lens = x => dot(x, 0, 52, '#fff', 'opacity=".1"') + line(`M${x - 24}-30Q${x - 38}-16 ${x - 34} 4`, '#fff', 7, 'opacity=".8"') +
    dot(x, 0, 52, 'none', `stroke="${rim}" stroke-width="12"`);
  return lens(-95) + lens(95) + line('M-46-14Q0-36 46-14', rim, 12) + line('M147-12Q168-22 172-6', rim, 11) + line('M-147-12Q-168-22-172-6', rim, 11);
};

const ear = (side, c) => `<g class="ear" transform="translate(${side * EARS.x} ${EARS.y}) scale(0)">${dot(0, 0, 50, c.sand.shade)}${dot(-3, -3, 47, c.sand.base)}${dot(side * -2, 4, 27, c.coral.light)}</g>`;

// On tiptoe the whole of her shows, so her underside is round, with a darker belly behind the feet.
const UNDERSIDE = 'M-900-1200H900V-150H384C384-40 320 0 210 0H-210C-320 0-384-40-384-150H-900Z';
const BELLY = 'M-374-130C-374 20-300 38-190 38H190C300 38 374 20 374-130Z';

const toes = (k, c) => `<g class="foot" transform="translate(${k * 120} 0)">
  ${path('M-62 30C-64 4-30-8 0-8S64 4 62 30Q60 46 40 46H-40Q-60 46-62 30Z', c.sand.base)}
  ${[-46, -23, 0, 23, 46].map(x => dot(x, 34, 13, c.sand.shade) + dot(x - 1, 32, 11, c.sand.light)).join('')}</g>`;

export function giantArt(kit, who, look, skipSide) {
  const { color: c } = kit;
  const cut = newId();
  const pines = pinesOf(skipSide);
  const placed = (p, cls, art) => `<g class="${cls}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})">${art}</g>`;
  const rooted = p => placed(p.crest ? { x: p.x, y: p.y + 12 } : p, 'pine', pine(look));
  return `<clipPath id="${cut}"><path d="${UNDERSIDE}"/></clipPath>
    <g class="feet" display="none">${path(BELLY, kit.mix(look.hill.shade, c.ink.base, 0.13))}${toes(-1, c)}${toes(1, c)}</g>
    <g class="breath"><g class="whole" data-cut="url(#${cut})">
      ${SPIKES.map(p => placed(p, 'spike', path(SPIKE, look.pine.shade))).join('')}
      ${pines.filter(p => p.crest).map(rooted).join('')}
      ${ear(-1, c)}${ear(1, c)}
      ${hillBody(look)}
      ${pines.filter(p => !p.crest).map(rooted).join('')}
      <g class="face">
        <g class="skin">${sandyFace(c)}</g><g class="moss">${mossyFace(look)}</g>
        <g class="blush" opacity="0">${oval(-158, -112, 40, 28, c.berry.light)}${oval(158, -112, 40, 28, c.berry.light)}</g>
        ${eye(-1, who, look)}${eye(1, who, look)}
        <g class="smile">${path('', c.sand.shade, 'class="lips" stroke-width="9" stroke-linejoin="round"')}${path('', c.coral.base, 'class="tongue"')}</g>
        <g class="nose">${nose(look)}</g>
        ${who === 'grandpa' ? moustache() : ''}
      </g>
      ${who === 'granny' ? `<g class="specs">${glasses(look.glasses)}</g><g class="daisy">${flowerHead('#fff', c.sun.base, 36)}</g>` : ''}
    </g></g>`;
}

export function pawArt(kit) {
  const { color: c } = kit;
  const finger = i => `<g class="finger" transform="translate(${-45 + i * 30} 8)">${path('M-19-4V26Q-19 44 0 44T19 26V-4Z', c.sand.shade)}${path('M-16-6V22Q-16 38-1 38T13 22V-6Z', c.sand.base)}${path('M-8 24Q0 20 7 24V32Q0 40-8 32Z', c.sand.light)}</g>`;
  return `${[0, 1, 2, 3].map(finger).join('')}${path('M-64 12C-68-34-40-52 0-52S68-34 64 12Q30 26 0 22T-64 12Z', c.sand.shade)}${path('M-62 8C-66-34-40-50-3-50S58-34 55 6Q28 18-3 15T-62 8Z', c.sand.base)}${path('M-52-8C-50-32-32-42-8-42C-28-34-38-22-40-4Z', c.sand.light)}`;
}
