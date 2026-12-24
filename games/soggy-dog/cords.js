// One row of Waffle's fur: thick cords, each a damped spring hanging from its root.
// They lag behind him, whip past him when he stops, and follow the wobble of a shake.
const RAD = Math.PI / 180;
const f = v => v.toFixed(1);

export function createCords(host, specs, { width = 26, stiff = 90, wind = 4.5 } = {}) {
  host.innerHTML = specs.map((_, i) =>
    `<path style="stroke:var(--fur-edge)" stroke-width="${width + 7}"/><path style="stroke:var(--fur-${i % 2 ? 'b' : 'a'})" stroke-width="${width - 2}"/>`).join('') +
    `<path class="c-shine" style="stroke:var(--fur-shine)" stroke-width="4.5" opacity=".75"/>`;
  host.setAttribute('fill', 'none');
  host.setAttribute('stroke-linecap', 'round');
  const paths = [...host.children];
  const shine = paths.pop();
  const cords = specs.map((s, i) => ({ ...s, a: s.lean, v: 0, side: Math.sign(s.x) || 1, edge: paths[i * 2], fill: paths[i * 2 + 1], jitter: 0.86 + ((i * 7) % 5) * 0.07 }));

  // turn: how far the dog hangs over (degrees). motion: his speed in his own frame (units/s).
  // wobble(lag): the shake, in degrees. flare 0..1 throws the cords outwards. len, heavy: soggy cords.
  function update(dt, { turn = 0, motion, wobble, flare = 0, len = 1, heavy = 0 }) {
    let gloss = '';
    const cosTurn = Math.cos(turn * RAD);
    for (const c of cords) {
      const rest = hang(c, turn, cosTurn) * (1 - flare) + (c.side * 84 + c.lean * 0.2) * flare;
      const k = stiff * c.jitter * (1 - heavy * 0.5);
      const push = -(motion.x * Math.cos(c.a * RAD) - motion.y * Math.sin(c.a * RAD)) * wind * c.jitter;
      c.v += (-k * (c.a - rest) - (4.6 - heavy) * c.v + push) * dt;
      c.a = Math.max(rest - 105, Math.min(rest + 105, c.a + c.v * dt));
      const near = wobble ? wobble(0.1) : 0;
      const far = wobble ? wobble(0.75) : 0;
      place(c, c.a + c.bow * cosTurn * (1 - flare) + near * 0.7, c.a + far * 1.7, c.len * len);
      const d = `M${f(c.x)} ${f(c.y)}Q${f(c.cx)} ${f(c.cy)} ${f(c.tx)} ${f(c.ty)}`;
      c.edge.setAttribute('d', d);
      c.fill.setAttribute('d', d);
      // The light comes from the top left, so each cord shines a little to the left of its middle.
      const mx = (c.x + 2 * c.cx + c.tx) / 4 - 4.5, my = (c.y + 2 * c.cy + c.ty) / 4 - 2;
      gloss += `M${f(mx + (c.x - c.tx) * 0.16)} ${f(my + (c.y - c.ty) * 0.16)}L${f(mx + (c.tx - c.x) * 0.1)} ${f(my + (c.ty - c.y) * 0.1)}`;
    }
    shine.setAttribute('d', gloss);
  }

  return {
    cords, update,
    // Throws the row up and out, so that gravity can drop it back.
    toss(degrees, speed = 0) {
      for (const c of cords) { c.a = c.lean + c.side * degrees; c.v = -c.side * speed; }
    },
    kick(speed) { for (const c of cords) c.v += c.side * speed * c.jitter; },
    show(on) { host.setAttribute('display', on ? 'inline' : 'none'); },
  };
}

// Between "stands out stiffly" and "hangs straight down in the world", whichever way up he is.
function hang(c, turn, cosTurn) {
  if (!turn) return c.lean;
  const a = c.lean * RAD, b = (turn + c.lean * cosTurn) * RAD;
  const x = Math.sin(a) * 0.35 + Math.sin(b) * 0.65;
  const y = Math.cos(a) * 0.35 + Math.cos(b) * 0.65;
  let deg = Math.atan2(x, y) / RAD;
  while (deg - c.a > 180) deg -= 360;
  while (deg - c.a < -180) deg += 360;
  return deg;
}

function place(c, rootAngle, tipAngle, len) {
  c.cx = c.x + Math.sin(rootAngle * RAD) * len * 0.52;
  c.cy = c.y + Math.cos(rootAngle * RAD) * len * 0.52;
  c.tx = c.cx + Math.sin(tipAngle * RAD) * len * 0.52;
  c.ty = c.cy + Math.cos(tipAngle * RAD) * len * 0.52;
}

// A point along a cord, for the seeds and flowers stuck in it.
export function along(c, t) {
  const u = 1 - t;
  return { x: u * u * c.x + 2 * u * t * c.cx + t * t * c.tx, y: u * u * c.y + 2 * u * t * c.cy + t * t * c.ty };
}
