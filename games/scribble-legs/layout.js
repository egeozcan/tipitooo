// Where everything is, in stage units, for a screen on its side and upright.
export const SIZE = 1.25; // small Oskar's usual scale

const LANDSCAPE = {
  horizon: 0, shore: 235, sand: 300, banks: [[452, 90], [676, 120]], island: [250, 34, 1], sail: [710, 30, 0.8], cloud: [890, -34, 0.45], cape: [1062, 4, 0.72], sun: [420, -6, 34], tuft: 0.8,
  oskar: { x: 600, y: 600 },
  squiggle: { x0: 560, x1: 750, y: 674 },
  field: [60, 1140, 330, 770],
  sausage: { len: 492, x: 500, wide: 0, y: 560, leg: { x: 400, y0: 594, y1: 735 }, show: { x: 990, y: 739, flip: -1 }, first: { x: 190, y: 745 }, second: { x: 1000, y: 739 } },
  baldy: { x: 700, crown: 405, y: 745, plant: { x: 504, y: 508 }, first: { x: 350, y: 715 }, second: { x: 1010, y: 715 }, hairs: [[872, 747, 74], [1000, 749, 94], [1100, 740, 70]] },
  big: { scale: 1.5, x: 630, y: 590 },
  seat: { up: 105, back: 146 }, // small Oskar's seat: above the underside, and towards the tail
  parade: { x: 600, y: 400, leg: 100, scale: 1.25, rider: 0.9, feet: 490, gap: 270, size: 192, free: 530, up: 420 },
  sea: Array.from({ length: 6 }, (_, i) => ({ x: [115, 309, 503, 697, 891, 1085][i], y: 194, size: 158 })),
  aside: Array.from({ length: 6 }, (_, i) => ({ x: [75, 245, 160, 955, 1125, 1040][i], y: [196, 196, 92][i % 3], size: [112, 112, 84][i % 3] })),
  paths: { free: [600, 630], sausage: [560, 556], baldy: [700, 350], march: [560, 642] },
};
const PORTRAIT = {
  horizon: 0, shore: 350, sand: 420, banks: [[640, 130], [860, 150], [1064, 160]], island: [190, 26, 1.1], sail: [500, 34, 0.9], cloud: [520, -120, 0.7], cape: [690, 6, 0.85], sun: [150, -50, 46], tuft: 1.3,
  oskar: { x: 400, y: 800 },
  squiggle: { x0: 360, x1: 550, y: 874 },
  field: [40, 760, 760, 1165],
  sausage: { len: 382, x: 470, wide: 20, y: 930, leg: { x: 380, y0: 964, y1: 1095 }, show: { x: 160, y: 1150, flip: 1 }, first: { x: 180, y: 1120 }, second: { x: 640, y: 800 } },
  baldy: { x: 500, crown: 735, y: 1080, plant: { x: 304, y: 838 }, first: { x: 184, y: 1050 }, second: { x: 170, y: 470 }, hairs: [[672, 1082, 74], [672, 1130, 94], [560, 1140, 70]] },
  big: { scale: 1.7, x: 440, y: 960 },
  seat: { up: 126, back: 158 },
  parade: { x: 400, y: 480, leg: 130, scale: 1.5, rider: 1, feet: 600, gap: 262, size: 206, free: 640, up: 650 },
  sea: Array.from({ length: 6 }, (_, i) => ({ x: [138, 400, 662, 268, 532, 80][i], y: i < 3 ? 318 : 138, size: i < 3 ? 182 : 132 })),
  aside: null,
  paths: { free: [400, 960], sausage: [500, 935], baldy: [500, 680], march: [400, 950] },
};
PORTRAIT.aside = PORTRAIT.sea;

export const layout = kit => kit.pos(LANDSCAPE, PORTRAIT);
