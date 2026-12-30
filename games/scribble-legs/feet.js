// The feet Oskar puts on, at 0,0 on the ground, pointing right.
import { r1 } from './geometry.js';
import { line } from './noodle.js';

export function footSvg({ color }, kind) {
  const o = color.tangerine;
  if (kind === 'flipper') {
    return `<path d="M-15-26C14-30 46-20 76 3Q30 9-17 4Z" fill="${color.lime.shade}"/><path d="M-13-26C14-30 42-20 67-3Q24 2-15-3Z" fill="${color.lime.base}"/>${line('M4-18L40-5M22-21L54-6', color.lime.light, 5)}`;
  }
  if (kind === 'sock') {
    return `<path d="M-13-52h26v30q20 2 20 24h-46z" fill="#fff"/><path d="M-13-44h26v9h-26zM-13-26h26l8 9h-34z" fill="${color.coral.base}"/>`;
  }
  if (kind === 'spring') return `<ellipse cx="3" cy="-3" rx="24" ry="9" fill="${o.shade}"/><ellipse cx="1" cy="-6" rx="20" ry="6" fill="${o.base}"/>`;
  return line('M0-8L26 0M0-8L2 6M0-8L-18 2', o.shade, 11);
}

export function shank(kind, x, y, fx, fy) {
  if (kind === 'spring') {
    let d = `M${r1(x)} ${r1(y)}`;
    for (let j = 0; j < 7; j++) d += `L${r1(x + ((fx - x) * (j + 0.5)) / 7 + (j % 2 ? 13 : -13))} ${r1(y + ((fy - 10 - y) * (j + 0.7)) / 7)}`;
    return `${d}L${r1(fx)} ${r1(fy - 8)}`;
  }
  return `M${r1(x)} ${r1(y)}Q${r1((x + fx) / 2 + 7)} ${r1((y + fy) / 2)} ${r1(fx)} ${r1(fy - 8)}`;
}
