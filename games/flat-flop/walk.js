// Points along path data (absolute M L Q C A Z), `step` units apart, the last one at the very end. The browser
// can do that too, but for the guests' long outlines it takes so long that the game would open noticeably late.
const FINE = 16; // straight bits per curve
const TOOK = { M: 2, L: 2, Q: 4, C: 6, A: 7 };

export function pointsAlong(d, step = 10) {
  const line = polyline(d), total = line.at(-1).s;
  const n = Math.max(2, Math.ceil(total / step));
  let i = 1;
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (total * k) / n;
    while (i < line.length - 1 && line[i].s < s) i++;
    const a = line[i - 1], b = line[i], t = b.s > a.s ? Math.min(1, (s - a.s) / (b.s - a.s)) : 1;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
}

// Many short straight bits; s is how far along each point is.
function polyline(d) {
  const line = [];
  const to = (x, y) => {
    const last = line.at(-1);
    line.push({ x, y, s: last ? last.s + Math.sqrt((x - last.x) ** 2 + (y - last.y) ** 2) : 0 });
  };
  for (const [, command, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    if (command === 'Z') to(line[0].x, line[0].y);
    const numbers = (rest.match(/-?\d*\.?\d+/g) || []).map(Number), size = TOOK[command];
    for (let i = 0; i < numbers.length; i += size) {
      const v = numbers.slice(i, i + size), from = line.at(-1), [x, y] = v.slice(-2);
      if (size === 2) to(x, y);
      else for (let k = 1; k <= FINE; k++) to(...(command === 'A' ? onArc(from, v[0], x, y, k / FINE) : onCurve([from.x, from.y, ...v], k / FINE)));
    }
  }
  return line;
}

// [x0, y0, x1, y1, …]: the control points of a curve of any degree.
function onCurve(p, t) {
  while (p.length > 2) p = p.slice(2).map((v, i) => p[i] + (v - p[i]) * t);
  return p;
}

// The short way round a circle of radius r, clockwise on the screen: the only arcs there are here.
function onArc({ x: x0, y: y0 }, r, x, y, t) {
  const dx = (x0 - x) / 2, dy = (y0 - y) / 2, half = Math.hypot(dx, dy) || 1, high = Math.sqrt(Math.max(0, r * r - half * half)) / half;
  const cx = (x0 + x) / 2 + dy * high, cy = (y0 + y) / 2 - dx * high;
  const a = Math.atan2(y0 - cy, x0 - cx), turn = (Math.atan2(y - cy, x - cx) - a + Math.PI * 4) % (Math.PI * 2), radius = Math.max(r, half);
  return [cx + Math.cos(a + turn * t) * radius, cy + Math.sin(a + turn * t) * radius];
}
