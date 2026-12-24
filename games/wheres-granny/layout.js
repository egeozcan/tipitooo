// Where everything stands: [landscape 1200 x 800, portrait 800 x 1200]. x, y is the point where a thing touches the ground.
const p = (x, y, scale = 1) => ({ x, y, scale });

export const PLACES = {
  edge: [p(0, 540), p(0, 620)], // the meadow's upper edge, before and after Granny sits up
  edgeUp: [p(0, 610), p(0, 750)],
  front: [p(600, 540), p(400, 620, 0.95)],
  frontUp: [p(600, 640, 1.25), p(400, 640)],
  behind: [p(985, 540, 0.6), p(650, 500, 0.72)],
  behindUp: [p(1062, 285, 0.6), p(690, 345, 0.62)],
  log: [p(100, 545), p(110, 665)],
  logUp: [p(100, 625), p(200, 1190)],
  behindLog: [p(104, 537), p(114, 657)],
  besideLog: [p(255, 575), p(265, 695)],
  flowers: [p(600, 775), p(400, 960)],
  inFlowers: [p(604, 768), p(404, 953)],
  sun: [p(1085, 110), p(690, 110)],
  cloud0: [p(260, 90), p(240, 90)],
  cloud1: [p(850, 80), p(520, 60, 0.8)],
  bigPicture: [p(125, 215, 1.9), p(96, 124, 1.75)],
  pawL: [p(330, 625), p(120, 770)],
  pawR: [p(870, 625), p(680, 770)],
  chinPawL: [p(370, 622), p(265, 765)], // between the friends below
  chinPawR: [p(830, 622), p(535, 765)],
  hugPawL: [p(330, 700), p(120, 900)],
  hugPawR: [p(870, 700), p(680, 900)],
};

export const SPOTS = [ // the four places in the meadow where things can stand in rounds 1 to 3
  [p(130, 700), p(180, 830)], [p(400, 740), p(600, 850)], [p(800, 740), p(200, 1080)], [p(1070, 700), p(610, 1100)],
];
export const HEAP = [ // the great hug: four below, two on top
  [p(420, 740), p(220, 960)], [p(540, 740), p(340, 960)], [p(660, 740), p(460, 960)], [p(780, 740), p(580, 960)],
  [p(540, 645), p(340, 865)], [p(660, 645), p(460, 865)],
];
export const ENDS = [ // where they hide when Granny counts
  [p(105, 770, 0.8), p(130, 920, 0.8)], [p(246, 745, 0.8), p(400, 858, 0.8)], [p(494, 782, 0.8), p(670, 920, 0.8)],
  [p(706, 782, 0.8), p(265, 1055, 0.8)], [p(954, 745, 0.8), p(535, 1055, 0.8)], [p(1095, 770, 0.8), p(600, 1190, 0.8)],
];

// On the hill, in the hill's own units. The runaway of round 3 always gets the last seat.
export const CREST = { x: 0, y: -398 };
export const SEATS = [[-225, -285], [225, -285], [-270, -161], [270, -161], [-139, -367], [139, -367]].map(([x, y]) => ({ x, y }));
export const THIN_SEAT = { x: 160, y: -358, scale: 0.72 }; // instead of the last one: clear of Bramble's nose, and a size up
export const EAR_SEATS = [{ x: -245, y: -362 }, { x: 245, y: -362 }];
export const SEAT_SCALE = 0.62;
