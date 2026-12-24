// What a child should do next, as points in sheet units: the hint hand and the test robot follow these.
import { Cells } from './cells.js';
import { EEL, eelV } from './outlines.js';
import { dist } from './geometry.js';

const LIMIT = 385;
const inSheet = p => ({ x: Math.max(-LIMIT, Math.min(LIMIT, p.x)), y: Math.max(-LIMIT, Math.min(LIMIT, p.y)) });
const path = points => ({ path: points.map(inSheet) });

// There and back over a rectangle, in rows along its longer side.
function zigzag({ x0, y0, x1, y1 }) {
  const wide = x1 - x0 >= y1 - y0;
  const [from, to, low, high] = wide ? [x0, x1, y0, y1] : [y0, y1, x0, x1];
  const rows = Math.max(1, Math.min(3, Math.round((high - low) / 105)));
  const points = [];
  for (let i = 0; i < rows; i++) {
    const across = low + ((i + 0.5) / rows) * (high - low);
    const ends = i % 2 ? [to, from] : [from, to];
    for (const along of ends) points.push(wide ? { x: along, y: across } : { x: across, y: along });
  }
  if (dist(points[0], points[1]) < 60) return rub(points[0]);
  return path(points);
}

export const rub = ({ x, y }) => path([{ x: x - 60, y }, { x: x + 60, y }, { x: x - 60, y: y + 20 }, { x: x + 60, y: y + 20 }]);

export function overBare(guest) {
  const group = guest.game.cells.largestBare(guest.inside).map(Cells.centre);
  if (!group.length) return overMiddle(guest);
  const xs = group.map(c => c.x), ys = group.map(c => c.y);
  return zigzag({ x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
}

export function overMiddle({ at, box }) {
  const w = box.w * 0.3, h = box.h * 0.2;
  return zigzag({ x0: at.x - w, y0: at.y - h * 1.3, x1: at.x + w, y1: at.y + h * 1.3 });
}

export function alongEdge(guest) {
  const run = guest.edge.longestRun().map(s => s.mid);
  if (run.length < 2) return rub(run[0] || guest.at);
  const step = Math.max(1, (run.length - 1) / 7);
  return path(Array.from({ length: Math.min(8, run.length) }, (_, i) => run[Math.round(i * step)]));
}

export const alongEel = back => {
  const points = Array.from({ length: 8 }, (_, i) => { const u = EEL.from + 15 + (i / 7) * (EEL.to - EEL.from); return { x: u, y: eelV(u) }; });
  return path(back ? points.reverse() : points);
};

export const through = points => (points.length > 1 ? path(points) : rub(points[0]));

export function circle(r = 220) {
  return path(Array.from({ length: 8 }, (_, i) => ({ x: Math.cos((i / 7) * 6.1) * r, y: Math.sin((i / 7) * 6.1) * r })));
}
