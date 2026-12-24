// The seesaw: a driftwood log on a round rock, held by a starfish, with a shell dish for the pearl.
import { dot, line, lit, oval, path } from './paint.js';

const scallop = (w, h, c) => {
  const x = w / 2;
  const d = `M${-x} ${-h * 0.35}Q${-x} ${-h * 0.95} ${-x * 0.72} ${-h * 0.8}Q${-x * 0.5} ${-h * 1.1} ${-x * 0.26} ${-h * 0.86}Q0 ${-h * 1.15} ${x * 0.26} ${-h * 0.86}Q${x * 0.5} ${-h * 1.1} ${x * 0.72} ${-h * 0.8}Q${x} ${-h * 0.95} ${x} ${-h * 0.35}Q${x * 0.6} ${h * 0.3} 0 ${h * 0.3}T${-x} ${-h * 0.35}Z`;
  const ribs = [-0.62, -0.3, 0, 0.3, 0.62].map(k => line(`M${k * x * 0.4} ${h * 0.2}L${k * x} ${-h * 0.72}`, c.coral.base, 3, 'opacity=".55"')).join('');
  return lit(d, { base: c.coral.light, shade: c.coral.base, light: c.coral.light }, { shade: `M${x * 0.5} ${-h * 1.1}Q${x * 0.4} ${h * 0.1} ${-x * 0.5} ${h * 0.3}H${x}V${-h}Z` }, ribs);
};

export function logArt(c, { half, thick, arm }) {
  const h = thick / 2;
  const d = `M${-half + 16} ${-h}C${-half * 0.5} ${-h - 3} ${half * 0.4} ${-h + 2} ${half - 16} ${-h}Q${half} ${-h} ${half} 0T${half - 16} ${h}C${half * 0.5} ${h + 3} ${-half * 0.5} ${h - 2} ${-half + 16} ${h}Q${-half} ${h} ${-half} 0T${-half + 16} ${-h}Z`;
  const grain = [[-0.86, -0.2, 0.24], [-0.5, 0.35, 0.3], [-0.16, -0.3, 0.12], [0.2, 0.3, 0.24], [0.5, -0.25, 0.3]]
    .map(([x, y, w]) => line(`M${x * half} ${y * h}Q${(x + w / 2) * half} ${y * h + 5} ${(x + w) * half} ${y * h - 1}`, c.cocoa.shade, 3.5, 'opacity=".6"')).join('');
  const knot = `${oval(half * 0.42, 1, 11, 8, c.cocoa.shade)}${oval(half * 0.42 - 1, 0, 6, 4, c.cocoa.base)}`;
  return `
    <g transform="translate(${half * 0.36} ${h - 4})">${line('M0 0Q2 12 12 20', c.cocoa.shade, 8)}${path('M10 18C20 10 40 18 44 40C28 48 8 40 10 18Z', c.leaf.base)}${path('M10 18C8 40 28 48 44 40Q24 36 10 18Z', c.leaf.shade)}</g>
    ${lit(d, c.cocoa, {
      shade: `M${-half} ${h * 0.35}Q0 ${h * 0.55} ${half} ${h * 0.2}V${h + 6}H${-half}Z`,
      light: `M${-half + 6} ${-h * 0.25}Q0 ${-h * 0.75} ${half * 0.7} ${-h * 0.5}Q${half * 0.9} ${-h * 0.5} ${half * 0.92} ${-h * 0.75}V${-h - 6}H${-half}Z`,
    }, grain + knot)}
    ${oval(-half + 12, 0, 13, h * 0.94, c.cocoa.light)}${oval(-half + 12, 0, 8, h * 0.58, c.cocoa.base)}${oval(-half + 12, 0, 3.5, h * 0.24, c.cocoa.light)}
    <g transform="translate(${-arm} ${-h + 5})">${scallop(118, 24, c)}</g>
    <g transform="translate(${arm} ${-h + 5})">${scallop(118, 24, c)}</g>
    <g class="dish" transform="translate(0 ${-h + 3})">${path('M-33-13Q-30 9 0 10T33-13Q0-4-33-13Z', c.berry.light)}${path('M33-13Q30 9 0 10Q18 2 20-9Z', c.berry.base)}${line('M-16-7L-11 4M0-6V6M16-7L11 4', c.berry.base, 3, 'opacity=".6"')}</g>`;
}

export const rockArt = (c, height) => {
  const top = -height;
  return `${oval(0, 4, 128, 16, c.ink.base, 'opacity=".14"')}${lit(`M-94 8C-104-30-88-70-58 ${top + 14}Q-36 ${top - 6} 0 ${top - 4}T58 ${top + 14}C88-70 104-30 94 8Z`, c.stone, {
    shade: `M24 ${top - 10}C62-60 44-14-94 4V20H120V${top - 10}Z`,
    light: `M-84-14C-88-46-72-74-46 ${top + 18}Q-34 ${top + 10}-22 ${top + 8}C-46-70-58-46-64-14C-66-2-82-2-84-14Z`,
  }, dot(-30, -26, 7, c.stone.shade, 'opacity=".45"') + dot(-10, -14, 4.5, c.stone.shade, 'opacity=".45"') + dot(38, -50, 6, c.stone.light, 'opacity=".4"'))}`;
};

export const starfishArt = c => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const r = i % 2 ? 13 : 34;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  });
  const d = `M${points.join('L')}Z`;
  return `${path(d, c.tangerine.shade, `stroke="${c.tangerine.shade}" stroke-width="17" stroke-linejoin="round" transform="translate(2 3)"`)}${path(d, c.tangerine.base, `stroke="${c.tangerine.base}" stroke-width="14" stroke-linejoin="round"`)}
    ${line('M0-28V-14M-26-9L-13-5M26-9L13-5M-16 22L-8 12M16 22L8 12', c.tangerine.light, 5)}
    ${dot(-6, -1, 3, c.ink.base)}${dot(6, -1, 3, c.ink.base)}${line('M-4 6Q0 10 4 6', c.ink.base, 2.6)}`;
};

export const pearlArt = c => `${dot(0, 0, 20, c.berry.light)}${dot(-1.5, -1.5, 18.5, '#FFEFF6')}${path('M14-13A19 19 0 0 1-13 14A21 21 0 0 0 14-13Z', c.berry.light)}${oval(-7, -8, 5.5, 4, '#fff')}${dot(-1, -13, 1.8, '#fff')}`;
