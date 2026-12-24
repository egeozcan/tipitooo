// The three papers and how they are drawn. Every paint is a base colour `a` and a mark colour `b`;
// the pattern carries the meaning, never the colour.

const KINDS = ['stripes', 'spots', 'stars'];

export function paperSet(kit, n) {
  const c = kit.color, snow = '#FFFFFF';
  const sets = [
    [[c.coral.base, c.sun.light], [c.lagoon.base, snow], [c.grape.base, c.sun.base]],
    [[c.berry.base, snow], [c.sun.base, c.tangerine.shade], [c.ocean.base, c.lagoon.light]],
    [[c.leaf.base, c.lime.light], [c.tangerine.base, c.sun.light], [c.berry.base, snow]],
    [[c.ocean.shade, c.lagoon.light], [c.berry.light, c.grape.shade], [c.leaf.shade, c.lime.base]],
  ];
  // When the paper turns over, white becomes the base: a little tint keeps it apart from a plain guest.
  return sets[n % sets.length].map(([a, b], i) => ({ kind: KINDS[i], a, b, turned: b === snow ? kit.mix(snow, a, 0.24) : b }));
}

// How the marks sit on a ribbon: every `gap` units, `side` units off the middle in turn.
export const SPACING = {
  stripes: { gap: 46, side: 0 },
  spots: { gap: 50, side: 30 },
  stars: { gap: 64, side: 26 },
};

function starPoints(ctx, r, inner = 0.55) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * inner : r;
    ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  ctx.closePath();
}

// One mark round 0,0; x runs along the stroke and y across it.
export function drawMark(ctx, kind, color, { size = 1, half = 62 } = {}) {
  ctx.fillStyle = ctx.strokeStyle = color;
  if (kind === 'stripes') {
    const w = 12, h = half - 1;
    ctx.beginPath();
    ctx.moveTo(-w, -h);
    ctx.quadraticCurveTo(0, -h - 3, w, -h);
    ctx.quadraticCurveTo(w + 5, 0, w, h);
    ctx.quadraticCurveTo(0, h + 3, -w, h);
    ctx.quadraticCurveTo(-w + 5, 0, -w, -h);
    ctx.fill();
  } else if (kind === 'spots') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 23 * size, 21.5 * size, 0, 0, 7);
    ctx.fill();
  } else {
    starPoints(ctx, 25 * size);
    ctx.lineWidth = 9 * size;
    ctx.fill();
    ctx.stroke();
  }
}

// The outline of a splat: fat round lobes, some of them long drips when it is a big one.
export function splatPath(ctx, r, { lobes = 7, drips = false, seed = 0 } = {}) {
  const points = [];
  for (let i = 0; i < lobes; i++) {
    const wobble = Math.sin(seed * 9 + i * 2.4) * 0.5 + 0.5;
    const tip = r * (1.04 + wobble * (drips ? 0.5 : 0.14)), neck = r * (drips ? 0.84 : 0.88);
    const a = seed + ((i + wobble * 0.3) / lobes) * Math.PI * 2, half = Math.PI / lobes;
    const fat = drips ? 0.42 : 0.5;
    points.push([a - half * fat, (tip + neck) / 2], [a - half * fat * 0.8, tip], [a + half * fat * 0.8, tip], [a + half * fat, (tip + neck) / 2], [a + half, neck * 0.94]);
  }
  const at = i => { const [a, q] = points[i % points.length]; return [Math.cos(a) * q, Math.sin(a) * q]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  ctx.beginPath();
  ctx.moveTo(...mid(at(points.length - 1), at(0)));
  for (let i = 0; i < points.length; i++) ctx.quadraticCurveTo(...at(i), ...mid(at(i), at(i + 1)));
  ctx.closePath();
}

// The pattern inside a splat of radius r, round 0,0.
export function splatMarks(ctx, kind, color, r, seed = 0) {
  if (kind === 'stripes') {
    ctx.save();
    ctx.clip();
    ctx.rotate(seed);
    for (let x = -Math.ceil(r / 46) * 46; x < r * 1.4; x += 46) {
      ctx.save();
      ctx.translate(x, 0);
      drawMark(ctx, kind, color, { half: r * 1.4 });
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  const ring = r < 60 ? 3 : r < 90 ? 5 : 8;
  const spots = r < 38 ? [[0, 0]] : [[0, 0], ...Array.from({ length: ring }, (_, i) => {
    const a = seed + (i / ring) * Math.PI * 2;
    return [Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64];
  })];
  const big = kind === 'stars' ? r / 82 : r / 78;
  spots.forEach(([x, y], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(seed + i);
    drawMark(ctx, kind, color, { size: Math.min(1.5, big) * (i ? 0.62 : 0.95) });
    ctx.restore();
  });
}
