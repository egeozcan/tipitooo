// Where everything stands, and the one camera that every position goes through.
// House units: the ground is y 0, the middle of the door x 0. Stage units come out of P().
import { FACE_TOP, FLOOR, atticMid } from './art-house.js';

const LAND = {
  house: { x: 650, y: 715 }, S: [1.1, 1.05, 0.98, 0.85, 0.75],
  door: { x: 650, y: 715, S: 1.9 }, coda: { x: 600, y: 1205, S: 1.3 },
  cart: { x: 215, y: 675 }, bench: { x: 1040, y: 720 }, lodger: { x: 1040, y: 610 }, corner: { x: 890, y: 680 },
  postman: { x: 924, y: 654, creepsTo: 874 }, // in the corner, once there is light
  things: {
    1: { scale: 1.6, at: [[215, 545]] },
    2: { scale: 1.2, at: [[125, 560], [305, 560]] },
    3: { scale: 1, at: [[85, 570], [215, 570], [345, 570]] },
  },
  grannies: [{ x: -500, lean: 0 }, { x: 430, lean: 0 }],
  sun: { x: 345, y: 118 },
};
const PORT = {
  house: { x: 400, y: 850 }, S: [1.35, 1.25, 1.1, 0.98, 0.88],
  door: { x: 400, y: 850, S: 1.8 }, coda: { x: 400, y: 1165, S: 1.2 },
  cart: { x: 235, y: 1120 }, bench: { x: 650, y: 1120 }, lodger: { x: 650, y: 1010 }, corner: { x: 712, y: 790 },
  postman: { x: 698, y: 764, creepsTo: 670 },
  things: {
    1: { scale: 1.6, at: [[235, 985]] },
    2: { scale: 1.2, at: [[135, 1005], [335, 1005]] },
    3: { scale: 1, at: [[95, 1015], [235, 1015], [375, 1015]] },
  },
  grannies: [{ x: -375, lean: 8 }, { x: 375, lean: -8 }],
  sun: { x: 200, y: 120 },
};
const HAT_TOP = 258; // how far a hat on the chimney reaches above the eaves
const lerp = (a, b, k) => a + (b - a) * k;
const blend = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), S: lerp(a.S, b.S, k) });

export function createView(kit) {
  const layout = () => kit.pos(LAND, PORT);
  // The size of the house in the rounds. With a hat on its chimney it needs more room above.
  const roundS = n => {
    const { house, S } = layout();
    const fits = Math.min(S[n], house.y / (HAT_TOP - FACE_TOP + FLOOR * n));
    return lerp(S[n], fits, view.hatOn);
  };
  // Each shot is a function, so a turn of the screen simply shows the same shot in the other layout.
  const shots = {
    round: n => () => ({ ...layout().house, S: roundS(n) }),
    door: () => layout().door,
    coda: () => layout().coda,
  };
  let from = shots.round(0);
  let to = from;
  let k = 1;
  let turn = 0;

  const view = {
    shots,
    layout,
    // While it is close up, the cart, the bench and the things on them leave the frame with the street.
    closeUp: false,
    hatOn: 0, // 0 … 1: how far the camera has stepped back for the hat
    get now() {
      return k === 1 ? to() : blend(from(), to(), k);
    },
    get moving() { return k !== 1; },
    move(shot, ms = 600, easing = 'inOut') {
      const mine = ++turn;
      const [a, b, done] = [from, to, k];
      from = done === 1 ? b : () => blend(a(), b(), done);
      to = shot;
      k = 0;
      return kit.tween(ms, v => { if (mine === turn) k = v; }, easing);
    },
    P(lx, ly) {
      const { x, y, S } = view.now;
      return { x: x + lx * S, y: y + ly * S };
    },
    local(pt) {
      const { x, y, S } = view.now;
      return { x: (pt.x - x) / S, y: (pt.y - y) / S };
    },
    // A point on the street in front of the house, as the camera sees it.
    ride(q) {
      if (!view.closeUp) return { x: q.x, y: q.y, zoom: 1 };
      const { house } = layout();
      const v = view.now;
      const zoom = v.S / roundS(4);
      return { x: v.x + (q.x - house.x) * zoom, y: v.y + (q.y - house.y) * zoom, zoom };
    },
    spot: name => view.ride(layout()[name]),
    place(slot, count) {
      const { scale, at } = layout().things[count];
      const [x, y] = at[Math.min(slot, at.length - 1)];
      const p = view.ride({ x, y });
      return { x: p.x, y: p.y, scale: scale * p.zoom };
    },
    // The whole house and a hand's width around it.
    dropZone(n, { reached = false } = {}) {
      const R = view.reach;
      return [
        { ...view.P(0, -165), r: R + (reached ? 60 : 0) },
        { ...view.P(0, (atticMid(n) - 165) / 2), r: R },
        { ...view.P(0, atticMid(n)), r: R },
      ];
    },
    get reach() { return Math.max(230 * view.now.S, 200); },
  };
  return view;
}
