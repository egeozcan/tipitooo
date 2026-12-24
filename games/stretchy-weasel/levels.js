// Where everything is, in puddle space: 1200 wide from the burrow to the door, 800 deep,
// the same whichever way the screen is turned (see space.js).

export const PLACES = {
  bed: { x: 150, y: 400 },
  start: { x: 175, y: 400 },
  mouth: { x: 345, y: 400 },
  mat: { x: 965, y: 400 },
  door: { x: 1085, y: 395 },
  bank: [{ x: 120, y: 640 }, { x: 225, y: 665 }],
};
export const REACHED = 140;    // how close to the mat the nose has to come

export const FINALE = {
  bed: { x: 989, y: 226 },
  start: { x: 1010, y: 226 },
  mouth: { x: 870, y: 270 },
  target: { x: 270, y: 570, r: 190 },
  rest: { x: 250, y: 560 },
};

const circle = (kind, x, y, r) => ({ kind, a: { x, y }, b: { x, y }, r });
const wall = (kind, [ax, ay], [bx, by], r) => ({ kind, a: { x: ax, y: ay }, b: { x: bx, y: by }, r });
const stump = (x, y, r) => circle('stump', x, y, r);
const island = (x, y) => circle('island', x, y, 65);
const log = (a, b) => wall('log', a, b, 40);
const reeds = (a, b) => wall('reeds', a, b, 26);

export const LAYOUTS = {
  open: [
    { obstacles: [], lilies: [[520, 170], [640, 640], [800, 250]] },
  ],
  around: [
    { obstacles: [stump(520, 400, 90), log([800, -40], [800, 480])], lilies: [[470, 160], [650, 640]] },
    { obstacles: [stump(500, 250, 85), stump(540, 590, 85), log([790, 840], [790, 310])], lilies: [[660, 420], [640, 150]] },
  ],
  islands: [
    { obstacles: [island(530, 200), island(700, 620)], lilies: [] },
    { obstacles: [island(600, 170), island(600, 630)], lilies: [] },
  ],
  maze: [
    { obstacles: [reeds([480, 400], [860, 400]), reeds([860, -40], [860, 400]), reeds([580, 840], [580, 640]), reeds([760, 400], [760, 520])], lilies: [], toad: [760, 210] },
    { obstacles: [reeds([510, -40], [510, 500]), reeds([720, 840], [720, 300])], lilies: [], toad: [415, 150] },
  ],
};

// Picks one version of a layout and perhaps turns it upside down, so four puddles come out of two.
export function dealLayout(kit, name) {
  const layout = kit.pick(LAYOUTS[name]);
  const flip = kit.chance(0.5) ? y => 800 - y : y => y;
  const spot = ([x, y]) => ({ x, y: flip(y) });
  return {
    name,
    obstacles: layout.obstacles.map(o => ({ ...o, a: { x: o.a.x, y: flip(o.a.y) }, b: { x: o.b.x, y: flip(o.b.y) } })),
    lilies: layout.lilies.map(spot),
    toad: layout.toad ? spot(layout.toad) : null,
  };
}

// Each jumper: main colour, stripe colour, and how the stripes alternate (dashes and gaps add up to 52,
// and end with a gap so that neighbouring pieces of the body meet in the main colour).
export const jumpers = ({ color, mix }) => {
  const jumper = (tone, stripe, stripeShade, rhythm) => ({ main: tone.base, mainShade: tone.shade, mainLight: tone.light, stripe, stripeShade, rhythm });
  const cream = '#fff6e6';
  return [
    jumper(color.coral, cream, mix(cream, color.sand.shade, 0.55), [26, 26]),
    jumper(color.grape, color.sun.light, color.sun.shade, [36, 16]),
    jumper(color.ocean, '#ffffff', mix('#ffffff', color.ocean.light, 0.6), [13, 13, 13, 13]),
    jumper(color.berry, mix(color.lagoon.light, '#ffffff', 0.45), color.lagoon.base, [18, 34]),
  ];
};
