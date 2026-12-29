// The warm dark barn, the hay wagon, cabbages, the quilt, toes and the lantern.
import { f1 } from './shapes.js';

export function barnColors({ color, mix }) {
  const wall = mix(color.cocoa.shade, color.ink.base, 0.55);
  return { wall, wallLight: mix(wall, color.cocoa.base, 0.22), beam: mix(wall, color.ink.shade, 0.45), board: mix(color.cocoa.shade, color.ink.base, 0.3) };
}

export const barnDefs = ({ color }) =>
  `<linearGradient id="jammy-kisses-night" x2="0" y2="1"><stop stop-color="${color.ocean.shade}"/><stop offset="1" stop-color="${color.grape.shade}"/></linearGradient>` +
  `<radialGradient id="jammy-kisses-glow"><stop stop-color="${color.sun.light}" stop-opacity=".5"/><stop offset=".55" stop-color="${color.sun.base}" stop-opacity=".2"/><stop offset="1" stop-color="${color.sun.base}" stop-opacity="0"/></radialGradient>`;

export function barnSvg(kit, L) {
  const { color, mix, art } = kit;
  const c = barnColors(kit);
  const planks = [];
  for (let x = -1500; x < 2700; x += 92) planks.push(`<rect x="${x}" y="-1500" width="5" height="4200" fill="${c.beam}" opacity=".45"/>`);
  for (let i = 0; i < 46; i++) planks.push(`<path d="M${-1460 + i * 92} ${(i * 173) % 620 - 60}q10 22 0 46" stroke="${c.beam}" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>`);
  const beamY = L.boardTop - 330;
  const h = L.hatch;
  const stars = [[-48, -34, 9], [30, -50, 7], [52, 6, 10], [-22, 22, 6], [10, -10, 5]];
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="${c.wall}"/>${planks.join('')}` +
    `<ellipse cx="${L.w * 0.42}" cy="${L.h * 0.52}" rx="${L.w * 0.85}" ry="${L.h * 0.62}" fill="url(#jammy-kisses-glow)"/>` +
    // the hatch with the night in it
    `<g transform="translate(${h.x} ${h.y})"><rect x="-104" y="-92" width="208" height="184" rx="20" fill="${c.beam}"/><rect x="-88" y="-76" width="176" height="152" rx="10" fill="url(#jammy-kisses-night)"/>` +
    `<path d="M46-44A26 26 0 1 0 66-6A21 21 0 1 1 46-44Z" transform="translate(-14 0)" fill="${color.sun.light}"/>` +
    stars.slice(0, 2).concat(stars.slice(3)).map(([x, y, r], i) => `<g class="star" data-i="${i}" transform="translate(${x - 26} ${y})">${art.star(r, color.sun.light, color.sun.light)}</g>`).join('') +
    `<path d="M-88 60Q-30 34 20 56T88 50V76H-88Z" fill="${mix(color.grape.shade, color.ink.base, 0.5)}"/><rect x="-116" y="76" width="232" height="22" rx="9" fill="${c.wallLight}"/></g>` +
    // roof beams
    `<rect x="-1500" y="${beamY - 30}" width="4200" height="34" fill="${c.beam}" opacity=".75"/><path d="M${-60} ${beamY}L${L.w * 0.18} -420M${L.w + 60} ${beamY}L${L.w * 0.82} -420" stroke="${c.beam}" stroke-width="34" opacity=".75"/>` +
    // floor
    `<rect x="-1500" y="${L.wagon.hubY - 60}" width="4200" height="2600" fill="${mix(color.sand.shade, color.ink.base, 0.52)}"/>` +
    Array.from({ length: 40 }, (_, i) => `<path d="M${-900 + i * 74} ${L.wagon.hubY - 40 + (i * 37) % 90}l${22 + (i % 3) * 8} ${i % 2 ? -10 : 8}" stroke="${mix(color.sand.base, color.ink.base, 0.35)}" stroke-width="7" stroke-linecap="round"/>`).join('');
}

// Hides Bruno from the chest down.
export function boardSvg(kit, L) {
  const c = barnColors(kit), { mix, color } = kit;
  const top = L.boardTop, face = mix(c.board, color.cocoa.base, 0.35);
  let s = `<rect x="-1500" y="${top}" width="4200" height="${L.wagon.hubY - top + 40}" fill="${c.board}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="-1500" y="${top + i * 92}" width="4200" height="80" fill="${mix(face, c.board, i * 0.25)}"/>`;
  s += `<rect x="-1500" y="${top}" width="4200" height="14" fill="${mix(color.cocoa.base, color.sand.shade, 0.25)}" opacity=".8"/>`;
  return s;
}

export function lanternSvg({ color, mix }) {
  const { ink, sun, stone } = color, metal = mix(stone.shade, ink.base, 0.45);
  return `<path d="M0-420V-66" stroke="${metal}" stroke-width="7"/><circle r="150" fill="url(#jammy-kisses-glow)"/>` +
    `<path d="M-20-66Q0-92 20-66" stroke="${metal}" stroke-width="8" fill="none"/><path d="M-34-44Q0-78 34-44L38-34H-38Z" fill="${metal}"/>` +
    `<path d="M-30-34H30C40-14 40 16 30 36H-30C-40 16-40-14-30-34Z" fill="${sun.light}"/><path class="flame" d="M0-22C16-4 18 6 14 16C10 28-10 28-14 16C-18 4-6-4 0-22Z" fill="${color.tangerine.base}"/><path d="M0-4C8 6 8 12 6 16C2 22-4 22-6 16C-8 10-4 4 0-4Z" fill="${sun.base}"/>` +
    `<path d="M-12-34V36M12-34V36" stroke="${metal}" stroke-width="4" opacity=".55"/><rect x="-40" y="34" width="80" height="18" rx="7" fill="${metal}"/>`;
}

// One fat cabbage, about 260 wide, its nest for the head at 0,0.
export function cabbageSvg({ color, mix }) {
  const { leaf, lime, ink } = color;
  const q = v => mix(v, ink.base, 0.24);
  const a = q(mix(leaf.base, lime.base, 0.25)), b = q(leaf.shade), pale = q(mix(lime.light, leaf.light, 0.4)), mid = q(mix(lime.shade, leaf.light, 0.35));
  return `<path d="M-128 26C-140-6-116-34-98-30C-96-58-60-66-40-50C-20-72 22-72 40-52C62-68 98-56 100-30C122-32 138-4 128 26C140 60 112 84 90 82C70 104 26 104 0 98C-26 104-70 104-90 82C-114 84-140 58-128 26Z" fill="${b}"/>` +
    `<path d="M-120 22C-128-8-104-26-88-20C-80-48-46-52-30-36C-18-52 8-54 20-44C2-10-10 40-6 92C-34 98-66 94-84 76C-106 78-128 54-120 22Z" fill="${a}"/>` +
    `<path d="M122 24C130-4 108-24 92-20C86-44 56-50 40-34C26-20 16 30 18 88C46 96 72 88 86 74C108 74 130 52 122 24Z" fill="${mid}"/>` +
    `<path d="M-22 84C-50 60-76 34-94 6M-44 62C-62 60-80 56-96 46M-58 46C-60 24-58 4-50-14M34 78C54 54 78 30 96 8M54 56C70 56 86 52 100 42M66 40C68 24 66 8 60-8" stroke="${pale}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>`;
}

export function wheelSvg({ color, mix }, r) {
  const { cocoa, sand, ink } = color, rim = mix(cocoa.shade, ink.base, 0.15), wood = mix(cocoa.light, cocoa.base, 0.4);
  return `<circle r="${r - 10}" fill="none" stroke="${rim}" stroke-width="22"/><circle r="${r - 14}" fill="none" stroke="${wood}" stroke-width="10"/>` +
    Array.from({ length: 8 }, (_, i) => `<rect x="-8" y="${-r + 18}" width="16" height="${r - 30}" rx="6" transform="rotate(${i * 45})" fill="${i % 2 ? wood : cocoa.base}"/>`).join('') +
    `<circle r="26" fill="${rim}"/><circle r="17" cx="-2" cy="-2" fill="${sand.shade}"/>`;
}

// Behind the sleepers: posts, side planks and the hay they lie on.
export function wagonBackSvg(kit, w, places) {
  const { color, mix } = kit;
  const { cocoa, sand, ink } = color;
  const side = mix(cocoa.base, ink.base, 0.22), hay = mix(sand.shade, ink.base, 0.1), hayLight = mix(sand.base, ink.base, 0.06);
  const top = i => places[i].y - 14;
  let line = `M${w.left} ${top(0) + 20}`;
  places.forEach((p, i) => { line += `Q${p.x - 130} ${top(i) - 26} ${p.x} ${top(i) - 10}T${Math.min(w.right, p.x + 120)} ${top(i) + 8}`; });
  line += `L${w.right} ${top(places.length - 1) + 14}V${w.plank + 10}H${w.left}Z`;
  const straws = [];
  for (let x = w.left + 20, i = 0; x < w.right - 10; x += 34, i++) {
    const p = places.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
    straws.push(`<path d="M${x} ${p.y - 6}l${(i % 3) * 9 - 9} ${-26 - (i * 7) % 18}" stroke="${i % 2 ? hayLight : hay}" stroke-width="7" stroke-linecap="round"/>`);
  }
  return `<rect x="${w.left}" y="${w.postTop + 70}" width="${w.right - w.left}" height="${w.plank - w.postTop - 60}" fill="${side}"/>` +
    `<path d="M${w.left} ${w.postTop + 128}H${w.right}" stroke="${mix(side, ink.base, 0.3)}" stroke-width="8"/>${straws.join('')}<path d="${line}" fill="${hay}"/>`;
}

export function postSvg({ color, mix }, x, w) {
  const { cocoa, ink, sand } = color;
  const h = w.plank - w.postTop + 34;
  return `<g transform="translate(${x} ${w.postTop})"><rect x="-26" y="0" width="52" height="${h}" rx="12" fill="${cocoa.base}"/><rect x="6" y="4" width="20" height="${h - 4}" rx="9" fill="${mix(cocoa.shade, ink.base, 0.1)}"/><rect x="-32" y="-14" width="64" height="26" rx="11" fill="${cocoa.light}"/><rect x="4" y="-14" width="28" height="26" rx="11" fill="${cocoa.base}"/><circle cx="-6" cy="${h - 60}" r="6" fill="${sand.shade}"/></g>`;
}

export function plankSvg({ color, mix }, w) {
  const { cocoa, ink } = color;
  return `<rect x="${w.left - 30}" y="${w.plank}" width="${w.right - w.left + 60}" height="${w.plankH}" rx="14" fill="${cocoa.shade}"/><rect x="${w.left - 30}" y="${w.plank}" width="${w.right - w.left + 60}" height="${w.plankH * 0.62}" rx="12" fill="${cocoa.base}"/>` +
    `<path d="M${w.left + 40} ${w.plank + 11}H${w.left + 330}M${w.right - 360} ${w.plank + 14}H${w.right - 90}" stroke="${mix(cocoa.base, ink.base, 0.18)}" stroke-width="5" stroke-linecap="round"/>`;
}

// Old feed sacks with big stitches. The moving hem cuts it out.
export function patchworkSvg({ color, mix }, w, top) {
  const q = v => mix(v, color.ink.base, 0.2);
  const cloth = [q(color.lagoon.base), q(color.sand.base), q(color.grape.light), q(mix(color.lagoon.light, color.sand.light, 0.35)), q(color.sand.shade)];
  const size = 118;
  let s = '', row = 0;
  for (let y = w.quiltBottom - size; y > top - size; y -= size, row++) {
    let col = 0;
    for (let x = w.quiltLeft - 40; x < w.quiltRight; x += size, col++) {
      const c = cloth[(col * 2 + row * 3) % 5];
      s += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${c}"/>`;
      if ((col + row) % 3 === 0) s += `<g fill="${mix(c, '#ffffff', 0.35)}"><circle cx="${x + 32}" cy="${y + 34}" r="8"/><circle cx="${x + 82}" cy="${y + 40}" r="8"/><circle cx="${x + 56}" cy="${y + 82}" r="8"/></g>`;
      else if ((col + row) % 3 === 1) s += `<path d="M${x + 22} ${y + 6}V${y + size - 6}M${x + 58} ${y + 6}V${y + size - 6}M${x + 94} ${y + 6}V${y + size - 6}" stroke="${mix(c, '#ffffff', 0.22)}" stroke-width="9"/>`;
      s += `<path d="M${x} ${y + 8}V${y + size - 8}M${x + 8} ${y}H${x + size - 8}" stroke="${mix(color.sand.light, color.ink.base, 0.12)}" stroke-width="4" stroke-dasharray="11 10" stroke-linecap="round"/>`;
    }
  }
  return s;
}

export function toesSvg({ color, mix }, r, kind) {
  const f = r.coat || r.fur, d = mix(f, color.cocoa.shade, 0.35);
  const foot = {
    paw: `<path d="M-30 34C-36 4-30-24-14-26C-10-34 2-34 5-27C14-34 24-28 24-18C36-12 34 16 28 34Z" fill="${d}"/><path d="M-28 34C-33 6-28-20-14-22C-10-30 0-30 3-22C12-28 20-22 20-14C28-8 26 14 22 34Z" fill="${f}"/><g fill="${mix(color.coral.light, f, 0.4)}"><ellipse cx="-4" cy="12" rx="11" ry="9"/></g>`,
    hoof: `<path d="M-26 36L-22 4H22L26 36Z" fill="${f}"/><path d="M-26 10C-28-18-16-28-3-27L-1-4L1-4L3-27C16-28 28-18 26 10Z" fill="${mix(color.cocoa.shade, color.ink.base, 0.25)}"/><path d="M-22 6C-22-12-14-20-7-20" stroke="${color.cocoa.light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    web: `<path d="M-6 38L-4 14C-26 12-34-4-32-20Q-22-10-16-22Q-6-30 0-24Q8-30 16-22Q22-10 32-20C34-4 26 12 4 14L6 38Z" fill="${color.tangerine.shade}"/><path d="M-4 10C-22 8-30-4-28-14Q-20-6-14-18Q-6-26 0-20Q6-26 12-18C10 0 4 8-4 10Z" fill="${color.tangerine.base}"/>`,
  }[kind];
  return `<g transform="translate(-34 0) rotate(-7)">${foot}</g><g transform="translate(34 0) rotate(7) scale(-1 1)">${foot}</g>`;
}
export const TOES = { goose: 'web', duckling: 'web', owl: 'web', rooster: 'web', lamb: 'hoof', calf: 'hoof', foal: 'hoof', goat: 'hoof', piglet: 'hoof' };

// The hem of the quilt as path data. points: [{x, y}] one per place, level around each of them.
export function hemLine(points, w, flat, wave, phase = 0) {
  const at = [];
  points.forEach((p, i) => {
    const l = i ? Math.max(p.x - flat, (points[i - 1].x + p.x) / 2 + 4) : w.quiltLeft;
    const r = i < points.length - 1 ? Math.min(p.x + flat, (points[i + 1].x + p.x) / 2 - 4) : w.quiltRight;
    at.push([l, p], [r, p]);
  });
  let d = `M${f1(at[0][0])} ${f1(at[0][1].y)}`;
  for (let i = 1; i < at.length; i++) {
    const [x0, a] = at[i - 1], [x1, b] = at[i];
    if (a === b) {
      const mid = (x0 + x1) / 2;
      d += `Q${f1((x0 + mid) / 2)} ${f1(a.y + wave * Math.sin(i * 2.1 + phase) * 1.6 + (a.sag || 0))} ${f1(mid)} ${f1(a.y + (a.sag || 0))}T${f1(x1)} ${f1(b.y)}`;
    } else d += `C${f1((x0 + x1) / 2)} ${f1(a.y)} ${f1((x0 + x1) / 2)} ${f1(b.y)} ${f1(x1)} ${f1(b.y)}`;
  }
  return d;
}

export const strawSvg = ({ color }) => `<path d="M-20 3Q0-5 20 1" stroke="${color.sun.shade}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-20 1Q0-7 18-1" stroke="${color.sun.light}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
