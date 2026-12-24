// Where everything stands, in stage units. A pony's or chick's x, y is the ground between its feet.
import { lerp } from './art-base.js';

const LANDSCAPE = {
  ground: 600,
  start: { x: 120 },
  size: { 5: 1, 6: 0.8, 7: 0.7 },
  stack: { x: 245, w: 750, h: 350 },
  above: [
    { x: 1090, y: 236, s: 0.8 }, // the barn roof
    { x: 1010, y: 150, s: 0.55 }, // the weathervane
    { x: 800, y: 140, s: 0.5 }, // cloud A
    { x: 610, y: 118, s: 0.42 }, // cloud B
  ],
  trays: {
    3: [[230, 730], [600, 730], [970, 730]],
    4: [[155, 730], [452, 730], [748, 730], [1045, 730]],
  },
  giant: { x: 690, y: 700, scale: 0.92 },
  audience: { cow: { x: 1105, y: 604, scale: 1, face: 1 }, ducks: [{ x: 1022, y: 630, scale: 1, face: 1 }, { x: 1156, y: 636, scale: 1, face: 1 }] },
  line: { x: 190, y: 686, step: 62 }, // below the paper tag on the first bale
  dream: { x: 400, y: 440 },
  drifts: [{ x: 330, y: 712 }, { x: 600, y: 724 }, { x: 880, y: 712 }],
  finish: { x: 600, y: 764 },
  barn: { x: 1010, ridge: 190, knee: [135, 270], eave: [205, 386], wall: 186, door: 92, base: 602, hatch: { x: 1090, y: 352 } },
  snowOnRoof: [[952, 218], [1010, 182], [1147, 262], [1224, 388]],
  hills: { far: 330, near: 470 },
  fence: { from: -420, to: 236, y: 560 },
  sun: { x: 150, y: 210, r: 74 },
};

const PORTRAIT = {
  ground: 880,
  start: { x: 90 },
  size: { 5: 0.85, 6: 0.8, 7: 0.7 },
  stack: { x: 140, w: 600, h: 500 }, // on the top bale his nose still ends before the edge of a phone, at x 800
  above: [
    { x: 684, y: 281, s: 0.8 },
    { x: 650, y: 218, s: 0.65 },
    { x: 430, y: 190, s: 0.55 },
    { x: 230, y: 150, s: 0.45 },
  ],
  trays: {
    3: [[200, 1010], [600, 1010], [400, 1140]],
    4: [[200, 1010], [600, 1010], [200, 1140], [600, 1140]],
  },
  giant: { x: 385, y: 1060, scale: 0.92 },
  audience: { cow: { x: 146, y: 650, scale: 0.8, face: -1 }, ducks: [{ x: 262, y: 664, scale: 0.8, face: -1 }, { x: 44, y: 664, scale: 0.8, face: -1 }] },
  line: { x: 210, y: 950, step: 62 },
  dream: { x: 352, y: 716 },
  drifts: [{ x: 210, y: 1050 }, { x: 400, y: 1090 }, { x: 600, y: 1050 }],
  finish: { x: 400, y: 1140 },
  barn: { x: 650, ridge: 260, knee: [112, 326], eave: [170, 424], wall: 154, door: 70, base: 760, hatch: { x: 584, y: 356 } },
  snowOnRoof: [[472, 428], [536, 322], [650, 254], [764, 322], [796, 372]],
  hills: { far: 480, near: 600 },
  fence: { from: -420, to: 425, y: 672 }, // its end is hidden by the hay
  sun: { x: 130, y: 400, r: 74 },
};

export const YARD_BAND = [12, 48]; // popcorn on the ground rests this far below the ground line
export const SPOTS_ABOVE = 4;

export function createLayout(kit) {
  let bales = 5;
  let shown = 5; // the same in the picture, where it follows smoothly: see resize()

  const place = () => kit.pos(LANDSCAPE, PORTRAIT);
  const size = () => {
    const { size } = place();
    const low = Math.floor(shown), high = Math.ceil(shown);
    return lerp(size[low], size[high], shown - low);
  };

  // Spot 0 is the yard, 1 to N the bales, then roof, weathervane and two clouds.
  function spot(i) {
    const p = place();
    const { x, w, h } = p.stack;
    if (i <= 0) return { x: p.start.x, y: p.ground, s: size() };
    if (i > bales) {
      const a = p.above[Math.min(i - bales, SPOTS_ABOVE) - 1];
      return { ...a, s: Math.min(a.s, size()) };
    }
    return { x: x + (w / shown) * (i - 0.5), y: p.ground - (h / shown) * i, s: size() };
  }

  return {
    place,
    spot,
    get bales() { return bales; },
    set bales(n) { bales = n; },
    get squeeze() { return 5 / shown; },
    // A bale as it is drawn; smaller ones are the same drawing, scaled by `squeeze`.
    get bale() { const { w, h } = place().stack; return { w: w / 5, h: h / 5 }; },
    kind: i => (i <= 0 ? 'yard' : i <= bales ? 'bale' : ['roof', 'vane', 'cloud', 'cloud'][Math.min(i - bales, SPOTS_ABOVE) - 1]),
    chickSpot(i) {
      const s = spot(i);
      return i > 0 && i <= bales ? { x: s.x + (place().stack.w / shown) * 0.25, y: s.y + 6 } : { x: s.x + 60, y: s.y + 20 };
    },
    // The sledge run once everything is white: k from 0 (top) over 0.8 (foot of the slope) to 1 (rolled out).
    slope(k) {
      const p = place(), top = spot(bales);
      const end = { x: Math.max(p.stack.x - 190, kit.stage.view.x + 90), y: p.ground + 22 }; // in the picture, even on a narrow phone
      const foot = { x: Math.max(p.stack.x - 40, end.x + 60), y: p.ground + 10 };
      if (k > 0.8) { const q = (k - 0.8) / 0.2; return { x: lerp(foot.x, end.x, q), y: lerp(foot.y, end.y, q), turn: 0 }; }
      const q = k / 0.8;
      return { x: lerp(top.x, foot.x, q), y: lerp(top.y - 8, foot.y, q) - 10 * Math.sin(q * Math.PI * 3), turn: (-Math.atan2(foot.y - top.y, top.x - foot.x) * 180) / Math.PI };
    },
    inLine(i) { const { x, y, step } = place().line; return { x: x + step * i, y }; },
    // A popcorn in the yard is remembered as two fractions, so it finds its place on any screen.
    yardSpot: ({ u, v }) => ({ x: 24 + u * (kit.stage.w - 48), y: place().ground + lerp(...YARD_BAND, v) }),
    // The pile that stands at x, or the one nearest to it.
    baleAt: x => {
      const { stack } = place();
      return Math.max(1, Math.min(bales, Math.ceil((x - stack.x) / (stack.w / shown))));
    },
    // Makes room for a new number of bales.
    async resize(ms) {
      const from = shown;
      await kit.tween(ms, k => { shown = lerp(from, bales, k); }, 'inOut');
      shown = bales;
    },
  };
}
