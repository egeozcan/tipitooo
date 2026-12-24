// Knows the shortest way to one goal from everywhere in the puddle. The hint hand, Wilf's paw,
// the toad's thumb and the ripples all ask here, so they always agree.
import { clamp, dist, nearestOn } from './geometry.js';

const CELL = 30, LEFT = 70, TOP = 75, COLUMNS = 36, ROWS = 22;
const CLEARANCE = 50;
const STEPS = [-1, 0, 1].flatMap(dx => [-1, 0, 1].map(dy => ({ dx, dy }))).filter(s => s.dx || s.dy);

const cellAt = p => clamp(Math.round((p.x - LEFT) / CELL), 0, COLUMNS - 1) + COLUMNS * clamp(Math.round((p.y - TOP) / CELL), 0, ROWS - 1);
const centre = i => ({ x: LEFT + (i % COLUMNS) * CELL, y: TOP + Math.floor(i / COLUMNS) * CELL });

export function createField(goal, obstacles) {
  const clear = p => obstacles.every(o => dist(p, nearestOn(p, o.a, o.b)) >= o.r + CLEARANCE);
  const free = Array.from({ length: COLUMNS * ROWS }, (_, i) => clear(centre(i)));
  const reachable = clear(goal);       // an island isn't: the way ends beside it
  const cost = searchFrom(nearestFree(goal), free);

  function nearestFree(p, known = null) {
    const usable = i => free[i] && (!known || known[i] < Infinity);
    const here = cellAt(p);
    if (usable(here)) return here;
    let best = -1, bestD = Infinity;
    for (let i = 0; i < free.length; i++) {
      if (!usable(i)) continue;
      const d = dist(p, centre(i));
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  return {
    goal,
    // How far it still is, going round everything.
    left(p) {
      const i = nearestFree(p, cost);
      return cost[i] + dist(p, centre(i));
    },
    // The way there as a list of points, starting exactly at p.
    route(p) {
      const cells = [];
      for (let i = nearestFree(p, cost); cost[i] > 0 && cells.length < 400;) {
        cells.push(centre(i));
        i = neighbours(i).reduce((a, b) => (cost[b.i] + b.d < cost[a.i] + a.d ? b : a)).i;
      }
      return rounded(reachable ? [p, ...cells, goal] : [p, ...cells]);
    },
  };
}

function neighbours(i) {
  const c = i % COLUMNS, r = Math.floor(i / COLUMNS);
  return STEPS
    .filter(({ dx, dy }) => c + dx >= 0 && c + dx < COLUMNS && r + dy >= 0 && r + dy < ROWS)
    .map(({ dx, dy }) => ({ i: i + dx + dy * COLUMNS, d: CELL * Math.hypot(dx, dy) }));
}

function searchFrom(start, free) {
  const cost = new Array(free.length).fill(Infinity);
  const open = new Set([start]);
  cost[start] = 0;
  while (open.size) {
    let at = -1;
    for (const i of open) if (at < 0 || cost[i] < cost[at]) at = i;
    open.delete(at);
    for (const { i, d } of neighbours(at)) {
      if (!free[i] || cost[at] + d >= cost[i]) continue;
      cost[i] = cost[at] + d;
      open.add(i);
    }
  }
  return cost;
}

// Takes the staircase out of a path along grid cells.
function rounded(points) {
  let out = points;
  for (let pass = 0; pass < 3; pass++) {
    out = out.map((p, i) => (i === 0 || i === out.length - 1 ? p
      : { x: (out[i - 1].x + 2 * p.x + out[i + 1].x) / 4, y: (out[i - 1].y + 2 * p.y + out[i + 1].y) / 4 }));
  }
  return out;
}
