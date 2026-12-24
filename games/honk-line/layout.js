// Where everything stands, for both ways of holding the screen.
import { clamp } from './rig.js';

const LANDSCAPE = {
  w: 1200, h: 800, ground: 730,
  middle: { x: 680, y: 400 }, wind: { a: 400, b: 267 },
  start: { x: 640, y: 330 },
  farCloud: [{ x: 190, y: 130 }, { x: 180, y: 500 }],
  cow: { x: 290, y: 660 }, mill: { x: 1050, y: 650 }, sun: { x: 1085, y: 105 },
  drift: { left: 450, right: 1050, top: 130, bottom: 520 },
  perches: [[960, 210], [900, 440], [610, 150], [620, 540], [380, 330]],
  puffs: { outer: [190, 125], inner: [85, 52] },
  reach: { a: 260, b: 185 }, lap: { a: 330, b: 250 },
  vee: { left: 600, right: 1050, top: 370, bottom: 430, arms: [[-130, 140], [-240, 185], [-350, 230], [-460, 275]] },
};
const PORTRAIT = {
  w: 800, h: 1200, ground: 1130,
  middle: { x: 400, y: 600 }, wind: { a: 267, b: 400 },
  start: { x: 470, y: 470 },
  farCloud: [{ x: 170, y: 150 }, { x: 480, y: 125 }], // left of the sun, and clear of everything a round asks for
  cow: { x: 190, y: 1060 }, mill: { x: 650, y: 1040 }, sun: { x: 690, y: 95 },
  drift: { left: 150, right: 650, top: 440, bottom: 880 },
  perches: [[640, 450], [620, 680], [190, 430], [220, 830], [420, 570]],
  puffs: { outer: [125, 190], inner: [52, 85] },
  reach: { a: 185, b: 250 }, lap: { a: 250, b: 320 },
  vee: { left: 480, right: 680, top: 420, bottom: 770, arms: [[-100, 150], [-185, 215], [-270, 280], [-355, 345]] },
};

export function createPlaces(kit) {
  const movers = new Set();
  const places = {
    at: null,
    // How far above the fingertip Gerda flies: about a thumb's width on any screen.
    lift: 62,
    // fn(map) runs when the screen has been turned; map moves a point to the same share of the new picture.
    onTurn: fn => {
      movers.add(fn);
      return () => movers.delete(fn);
    },
    flyable: p => ({
      x: clamp(p.x, 110, places.at.w - 110),
      y: clamp(p.y, 90, Math.min(places.at.h - 20 - places.lift, places.at.h - 100)),
    }),
    // The finger position that brings Gerda to p.
    fingerFor: p => {
      const q = places.flyable(p);
      return { x: q.x, y: q.y + places.lift };
    },
    ring: ({ a, b }, degrees, centre = places.at.middle) => ({
      x: centre.x + a * Math.cos((degrees * Math.PI) / 180),
      y: centre.y + b * Math.sin((degrees * Math.PI) / 180),
    }),
  };
  kit.onLayout(() => {
    const before = places.at;
    places.at = kit.pos(LANDSCAPE, PORTRAIT);
    const pixelsPerUnit = (kit.stage.toClient(100, 0).x - kit.stage.toClient(0, 0).x) / 100;
    places.lift = clamp(52 / pixelsPerUnit, 55, 110);
    if (!before || before === places.at) return;
    const map = p => ({ x: (p.x / before.w) * places.at.w, y: (p.y / before.h) * places.at.h });
    [...movers].forEach(fn => fn(map));
  });
  return places;
}
