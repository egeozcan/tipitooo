// Pim's padded coat: four jigsaw pieces whose outlines interlock exactly (a round knob, a square
// knob and a triangle tooth). Outlines are in Pim's own coordinates; `slot` is each piece's middle.

export const COAT = {
  sleeveL: { slot: [-157, 30], d: 'M-98-32H-203A55 55 0 0 0-258 23V37A55 55 0 0 0-203 92H-98V46A24 24 0 1 0-98 14Z', hides: ['.sp-armL', '.armL .hook'] },
  sleeveR: { slot: [160, 30], d: 'M98-32H203A55 55 0 0 1 258 23V37A55 55 0 0 1 203 92H98V50H62V10H98Z', hides: ['.sp-armR', '.armR .hook'] },
  frontL: { slot: [-32, 48], d: 'M-98-32H0V20L34 48L0 76V128H-70A28 28 0 0 1-98 100V46A24 24 0 1 0-98 14Z', hides: ['.sp-frontL'] },
  frontR: { slot: [49, 48], d: 'M0-32H98V10H62V50H98V100A28 28 0 0 1 70 128H0V76L34 48L0 20Z', hides: ['.sp-frontR'] },
};
// The outer edge of the finished coat, without the seams between the pieces.
const COAT_EDGE = 'M-203-32H203A55 55 0 0 1 258 23V37A55 55 0 0 1 203 92H98V100A28 28 0 0 1 70 128H-70A28 28 0 0 1-98 100V92H-203A55 55 0 0 1-258 37V23A55 55 0 0 1-203-32Z';

export const coatDefs = () => Object.entries(COAT).map(([name, piece]) =>
  `<clipPath id="prickly-hug-coat-${name}"><path d="${piece.d}"/></clipPath>`).join('');

// Stuffed rolls lying side by side; the clip cuts them to the piece.
const ROLLS = {
  sleeveL: [[-262, -44, 58, 148], [-206, -44, 56, 148], [-152, -44, 92, 148]],
  sleeveR: [[204, -44, 58, 148], [150, -44, 56, 148], [52, -44, 100, 148]],
  frontL: [[-126, -40, 180, 62], [-126, 20, 180, 58], [-126, 76, 180, 60]],
  frontR: [[-20, -40, 140, 62], [-20, 20, 140, 58], [-20, 76, 140, 60]],
};

export function coatPiece({ color, mix }, name) {
  const { d } = COAT[name];
  const { sun, tangerine } = color;
  const crease = mix(sun.shade, tangerine.shade, 0.35);
  const rolls = ROLLS[name].map(([x, y, w, h]) => `
    <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="22" fill="${sun.shade}"/>
    <rect x="${x + 2}" y="${y + 2}" width="${w - 11}" height="${h - 13}" rx="20" fill="${sun.base}"/>`).join('');
  const shine = name.startsWith('sleeve')
    ? ROLLS[name].map(([x, , w]) => `M${x + 16}-14Q${x + w / 2 - 2}-22 ${x + w - 18}-16`).join('')
    : ROLLS[name].map(([, y]) => (name === 'frontL' ? `M-80 ${y + 17}H-34` : `M22 ${y + 17}H48`)).join('');
  return `
    <path d="${d}" fill="${crease}" stroke="${crease}" stroke-width="3" transform="translate(2 4)"/>
    <g clip-path="url(#prickly-hug-coat-${name})">
      <path d="${d}" fill="${crease}"/>${rolls}
      <path d="${shine}" fill="none" stroke="${sun.light}" stroke-width="9" stroke-linecap="round"/>
      ${name === 'frontL' ? `<path d="M-98-32H0V-18Q-50-8-98-18Z" fill="${color.sand.light}"/>` : ''}
      ${name === 'frontR' ? `<path d="M0-32H98V-18Q50-8 0-18Z" fill="${color.sand.light}"/>` : ''}
      ${name === 'sleeveL' ? `<path d="M-206-40V100" stroke="${color.sand.light}" stroke-width="15"/>` : ''}
      ${name === 'sleeveR' ? `<path d="M206-40V100" stroke="${color.sand.light}" stroke-width="15"/>` : ''}
    </g>
    <path d="${d}" fill="none" stroke="${crease}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${color.snow.base}" stroke-width="3" stroke-dasharray="9 9" stroke-linecap="round" opacity=".85" transform="translate(-1 -1)"/>`;
}

export const coatOutline = ({ color }) => `
  <path d="${COAT_EDGE}" fill="${color.snow.base}" opacity=".16"/>
  <path class="dash" d="${COAT_EDGE}" fill="none" stroke="${color.snow.base}" stroke-width="8" stroke-dasharray="20 16" stroke-linecap="round"/>`;

export const coatSeams = ({ color }) => `<g fill="none" stroke="${color.snow.base}" stroke-width="6" stroke-dasharray="11 11" stroke-linecap="round" opacity=".9">
  ${Object.values(COAT).map(piece => `<path d="${piece.d}"/>`).join('')}</g>`;

export const pompomButton = ({ color, art }) => `
  <path d="${art.leafy(21, 9)}" fill="${color.berry.shade}"/><path d="${art.leafy(18, 9)}" fill="${color.berry.base}" transform="translate(-2 -2)"/>
  <path d="${art.leafy(7, 6)}" fill="${color.berry.light}" transform="translate(-7 -8)"/>`;
