// Where everything stands. Heads are stored as a note (0 = low … 4 = high) and a seat in the row;
// only this file turns those into stage units, so turning the screen loses nothing.
import { clamp } from './shapes.js';

const STAFF = {
  land: { low: 590, step: 85, body: 692, root: 652, ground: 640 },
  port: { low: 850, step: 115, body: 965, root: 922, ground: 900 },
};
const ROWS = {
  3: { land: [[400, 680, 960], 1], port: [[150, 400, 650], 1] },
  4: { land: [[345, 585, 825, 1065], 1], port: [[110, 303, 497, 690], 0.9] },
  5: { land: [[295, 497, 699, 901, 1103], 1], port: [[92, 246, 400, 554, 708], 0.8] },
};
const HANDLE = { 1: 88, 0.9: 82, 0.8: 72 };
const LAND_LIFT = 60; // how far the choir makes room for the baby

export function makeLayout(kit) {
  const staff = () => kit.pos(STAFF.land, STAFF.port);
  const row = n => kit.pos(ROWS[n].land, ROWS[n].port);
  const layout = {
    lift: 0, // 0…1, the choir steps back for the finale
    get up() { return kit.pos(LAND_LIFT, 0) * layout.lift; },
    get step() { return staff().step; },
    get bodyY() { return staff().body - layout.up; },
    get rootY() { return staff().root - layout.up; },
    get groundY() { return staff().ground; },
    get top() { return kit.stage.view.y; }, // the upper edge of the screen: on an upright phone there is a lot of sky above the safe box
    get longest() { return staff().root - (staff().low - staff().step * 4); },
    headY: note => staff().low - staff().step * note - layout.up,
    noteAt: y => (staff().low - layout.up - y) / staff().step,
    hillY: note => staff().ground - 24 - (staff().step * note + 60) * 0.45,
    seatX: ({ n, i }) => row(n)[0][i],
    seatScale: ({ n }) => row(n)[1],
    grip: ({ n }) => HANDLE[row(n)[1]],

    eggHome: () => kit.pos({ x: 105, y: 632, scale: 1 }, { x: 120, y: 1082, scale: 0.9 }),
    eggWalk: () => kit.pos({ scale: 0.72, above: 118 }, { scale: 0.8, above: 124 }),
    sun: height => kit.pos({ x: 150, y: 430 - 280 * height }, { x: 650, y: 420 - 250 * height }),
    baby: () => kit.pos({ x: 598, y: 700 }, { x: 323, y: 1085 }),
    babyStops: () => kit.pos({ x: 880, y: 690 }, { x: 610, y: 1075 }),
    inside: p => ({ x: clamp(p.x, 60, kit.stage.w - 60), y: clamp(p.y, 60, kit.stage.h - 60) }),
  };
  return layout;
}
