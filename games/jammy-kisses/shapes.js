// Small geometry helpers shared by the drawings and the moving parts.
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerpPoint = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const f1 = v => v.toFixed(1);
export const outCubic = k => 1 - (1 - k) ** 3;
export const inOut = k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

export function turn(p, deg, s = 1) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a);
  return { x: (p.x * c - p.y * n) * s, y: (p.x * n + p.y * c) * s };
}

// How far to move this frame so that the way is as good as done after `ms`, at any frame rate.
export const ease = (dt, ms) => 1 - Math.exp((-3 * dt) / ms);

// Dough: a band along a curve from a to b that is `width(t)` wide, with round ends.
export function dough(a, c1, c2, b, width, n = 14) {
  const left = [], right = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u ** 3 * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * b.x;
    const y = u ** 3 * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * b.y;
    let dx = u * u * (c1.x - a.x) + 2 * u * t * (c2.x - c1.x) + t * t * (b.x - c2.x);
    let dy = u * u * (c1.y - a.y) + 2 * u * t * (c2.y - c1.y) + t * t * (b.y - c2.y);
    const len = Math.hypot(dx, dy);
    if (len < 0.01) { dx = b.x - a.x; dy = b.y - a.y || 1; }
    const l = Math.hypot(dx, dy) || 1, w = width(t) / 2;
    left.push(`${f1(x - (dy / l) * w)} ${f1(y + (dx / l) * w)}`);
    right.push(`${f1(x + (dy / l) * w)} ${f1(y - (dx / l) * w)}`);
  }
  const r0 = f1(width(0) / 2), r1 = f1(width(1) / 2);
  return `M${left.join('L')}A${r1} ${r1} 0 0 0 ${right.at(-1)}L${right.reverse().join('L')}A${r0} ${r0} 0 0 0 ${left[0]}Z`;
}

// A shade plane on the lower right and a light plane on the upper left, both cut from the outline itself.
export function relief(d, clip, { dx = 12, dy = 10, shade = 0.16, light = 0.45, tint = '#2B2350' } = {}) {
  const inverse = `M-900-900H900V900H-900Z${d}`;
  return `<g clip-path="url(#${clip})" pointer-events="none">` +
    (shade ? `<path transform="translate(${-dx} ${-dy})" fill-rule="evenodd" d="${inverse}" fill="${tint}" opacity="${shade}"/>` : '') +
    (light ? `<path transform="translate(${dx * 0.6} ${dy * 0.6})" fill-rule="evenodd" d="${inverse}" fill="#fff" opacity="${light}"/>` : '') + '</g>';
}

export const mirror = (markup, x = 0) => `${markup}<g transform="translate(${x} 0) scale(-1 1)">${markup}</g>`;
