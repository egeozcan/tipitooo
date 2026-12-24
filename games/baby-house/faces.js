// Every face is a row of numbers, so any face can melt into any other.
//   lidL, lidR  0 open … 1 shut          brow   degrees, + worried, - straining
//   lift        shutter boxes raised     cheek  0 … 1 flower boxes pushed up into the eyes
//   bloom       0 hanging … 1.1 beaming  pupil  size of the pupils
//   w t b sq    the mouth: half width, height above and below its line, squareness of the bottom
//   leaf        0 door shut … 1 slid away
//   teeth       0 none … 1 showing       tongue 0 … 1 inside the mouth
//   tears       0 … 1                    curl   the smoke: 1 a curl, 0 bolt upright
//   tall, wide  body scale               lean   degrees

const REST = {
  lidL: 0.1, lidR: 0.1, brow: 0, lift: 0, cheek: 0.2, bloom: 0.8, pupil: 1,
  w: 40, t: 56, b: 78, sq: 1, leaf: 1, teeth: 0, tongue: 0, tears: 0, curl: 1, tall: 1, wide: 1, lean: 0,
};
const face = ({ lid, ...rest }) => ({ ...REST, ...(lid === undefined ? {} : { lidL: lid, lidR: lid }), ...rest });

export const FACES = {
  calm: face({ leaf: 0 }),
  hungry: face({ lid: 0.2, brow: 22, cheek: 0, bloom: 0.4, w: 62, t: 58, b: 14, tears: 0.6, tongue: 1 }),
  panting: face({ lid: 0, brow: 14, lift: 8, cheek: 0.1, bloom: 0.6, pupil: 1.15, w: 58, t: 42, b: 48, sq: 0, tongue: 1 }),
  cold: face({ lid: 0.35, brow: 10, cheek: 0.7, bloom: 0.1, w: 70, t: 14, b: 16, sq: 0.6, teeth: 1 }),
  sore: face({ lid: 0.15, brow: 28, cheek: 0, bloom: 0.5, w: 54, t: 46, b: 8, tears: 1, tongue: 0.6 }),
  sleepy: face({ lid: 0.55, brow: 8, cheek: 0.3, bloom: 0.5, w: 36, t: 10, b: 8, sq: 0 }),
  yawn: face({ lid: 0.95, brow: 14, lift: 8, cheek: 0.2, bloom: 0.5, w: 44, t: 64, b: 70, sq: 0, tongue: 1, tall: 1.03 }),
  scared: face({ lidL: 0.95, lidR: 0.5, brow: 20, cheek: 0.6, bloom: 0.1, w: 20, t: 22, b: 24, sq: 0, tall: 0.88, wide: 1.03, curl: 0 }),
  lonely: face({ lid: 0.35, brow: 20, cheek: 0, bloom: 0.2, w: 34, t: 26, b: 4, tall: 0.95 }),
  happy: face({ lid: 0, brow: 6, lift: 8, cheek: 0.85, bloom: 1.1, w: 74, t: 8, b: 66, sq: 0, tongue: 1 }),
  smile: face({ lid: 0.1, brow: 12, cheek: 0.55, bloom: 0.9, w: 50, t: 5, b: 26, sq: 0, tongue: 0.5 }),
  bliss: face({ lid: 1, brow: 6, cheek: 0.9, bloom: 1, w: 58, t: 4, b: 24, sq: 0 }),
  astonished: face({ lid: 0, lift: 14, cheek: 0, bloom: 0.8, pupil: 1.2, w: 28, t: 38, b: 42, sq: 0 }),
  strain: face({ lid: 1, brow: -16, cheek: 1, bloom: 0.8, w: 46, t: 6, b: 8, sq: 0, tall: 0.78, wide: 1.1 }),
  curious: face({ lid: 0, brow: 8, lift: 6, cheek: 0.15, bloom: 0.7, pupil: 1.1, w: 30, t: 16, b: 20, sq: 0 }),
  naughty: face({ lid: 0.3, brow: -4, lift: 4, cheek: 0.6, bloom: 1, w: 48, t: 4, b: 18, sq: 0 }),
  // An arched doorway with its door shut, for the visitor at the end.
  door: face({ lid: 0, lift: 8, cheek: 0.1, bloom: 0.9, leaf: 0 }),
};
export const UH_OH = { w: 26, t: 26, b: 30, sq: 0, teeth: 0, leaf: 1, tongue: 0 };
