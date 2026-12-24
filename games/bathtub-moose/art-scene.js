// Dusk over the bay: the sky behind everything, and the solid parts of the cove.
import { art, color as c, cut, fill, group, line, oval } from './paper.js';

export const WALL = '#C9A77C';
const ROCK = { base: '#6E6AA8', shade: '#565293', light: '#8C89C4' };
const POST = { base: '#5B3F63', shade: '#49314F', light: '#71537A' };

export const defs = () => {
  const ramp = (id, ...stops) => `<linearGradient id="bathtub-moose-${id}" x2="0" y2="1">${stops.map(([o, f]) => `<stop offset="${o}" style="stop-color:${f}"/>`).join('')}</linearGradient>`;
  const deep = (id, y0, y1, ...stops) => ramp(id, ...stops).replace('x2="0" y2="1"', `gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}"`);
  return ramp('dusk', [0, '#2A2A6B'], [0.55, '#5A4FA6'], [0.8, '#8F7FD0'], [1, '#C79BD0']) + deep('sea', -20, 520, [0, '#2BB3C4'], [1, c.ocean.shade]) + '<radialGradient id="bathtub-moose-glow"><stop offset=".5" stop-color="#FFE08A" stop-opacity=".42"/><stop offset=".72" stop-color="#FFE08A" stop-opacity=".16"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>' + ramp('farsea', [0, '#7C86CF'], [1, '#6274C4']) +
    ramp('pit', [0, '#2A5BB0;stop-opacity:.6'], [0.3, '#1B3F8F;stop-opacity:.93'], [1, '#16306F']) + ramp('column', [0, c.lagoon.light], [1, c.lagoon.base]) + `<clipPath id="bathtub-moose-rim"><path d="M-900-900H900V-10H-900Z"/></clipPath>`;
};

export const twinkle = (r = 9) => fill(`M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z`, '#FFF1C4');

// Sky, stars and two headlands. `horizon` is where the far sea begins.
export const sky = (stars, horizon) => `<rect x="-1500" y="-1500" width="4200" height="${horizon + 1700}" fill="url(#bathtub-moose-dusk)"/>` +
  group('stars', stars.map(([x, y, r]) => `<g transform="translate(${x} ${y})" opacity="${(0.45 + r / 40).toFixed(2)}">${twinkle(r)}</g>`).join('')) +
  group('land', `<g transform="translate(0 ${horizon})">` +
    fill('M-1500 40V-120C-1200-190-900-150-640-96C-400-46-240-90-60-104C120-118 240-60 420-40C520-28 560-6 600 40Z', '#7A70BE') +
    fill('M620 40C700-30 860-60 1000-84C1160-112 1300-170 1500-160C1900-150 2300-190 2700-140V40Z', '#8479C6') +
    fill('M-1500 60V-40C-1100-90-860-60-620-30C-420-6-240 0-120 60Z', '#6961B0') + '</g>');

export const nightSky = stars => `<rect x="-1500" y="-1500" width="4200" height="4200" fill="#34348A"/>` +
  stars.map(([x, y, r]) => `<g transform="translate(${x} ${y})" opacity="${(0.5 + r / 40).toFixed(2)}">${twinkle(r)}</g>`).join('');

export const farBoat = () => group('hull', line('M4-46V-4', c.cocoa.shade, 4) + fill('M0-46C-22-34-28-20-28-10H0Z', '#EDE6F7') + fill('M8-42C22-30 24-18 24-10H8Z', '#D5C9EC') + fill('M-36-6H38C34 10 24 14 14 14H-16C-26 14-34 6-36-6Z', '#B4577F') + fill('M-36-6H38L36 0H-34Z', '#D0709A') + group('lamp', oval(4, -52, 14, c.sun.light, 14).replace('/>', ' opacity=".35"/>') + oval(4, -52, 5, c.sun.base)));
export const sandbank = () => fill('M-150 20C-110-6-60-14 0-12C70-10 120 0 160 20Z', '#B99A8E') + fill('M-130 12C-90-6-50-12-8-11C40-10 70-6 90 2C30-2-60-2-130 12Z', '#CDB1A0');

// The sand with its bathtub-shaped pit. L: the current layout.
export const pitPath = ({ floor, deep, pit: [a, b] }) =>
  `${a} ${floor}C${a + 6} ${deep - 10} ${a + 16} ${deep + 4} ${a + 44} ${deep + 4}H${b - 44}C${b - 16} ${deep + 4} ${b - 6} ${deep - 10} ${b} ${floor}`;
export const covePath = L => `M-1500-1500H2700V${L.floor}H${L.pit[1]}C${L.pit[1] - 6} ${L.deep - 10} ${L.pit[1] - 16} ${L.deep + 4} ${L.pit[1] - 44} ${L.deep + 4}H${L.pit[0] + 44}C${L.pit[0] + 16} ${L.deep + 4} ${L.pit[0] + 6} ${L.deep - 10} ${L.pit[0]} ${L.floor}H-1500Z`;

// The inside of the pit, seen when the water is gone: dark wet sand, and the drain at the bottom.
export const pitWall = L => {
  const [a, b] = L.pit, mid = (a + b) / 2, d = `M${pitPath(L)}Z`;
  return fill(d, '#7C5D55') + fill(`M${a} ${L.floor}C${a + 6} ${L.deep - 10} ${a + 16} ${L.deep + 4} ${a + 44} ${L.deep + 4}H${a + 70}C${a + 40} ${L.deep - 10} ${a + 30} ${L.floor + 40} ${a + 26} ${L.floor}Z`, '#8E6C60') +
    line(`M${a + 40} ${L.floor + 34}q30-8 60 0M${mid + 10} ${L.floor + 58}q24-7 48 0`, '#6B4F4A', 5) + oval(mid, L.deep - 4, 62 * L.s, '#3A2B3F', 9) + oval(mid, L.deep - 2, 48 * L.s, '#1F1730', 6);
};

const shell = (x, y, s, f, g) => `<g transform="translate(${x} ${y}) scale(${s})">${fill('M0 12C-22 10-24-12 0-14C24-12 22 10 0 12Z', f)}${line('M0 10V-10M-5 9L-12-6M5 9L12-6', g, 2.6)}</g>`;
const starfish = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${art.star(20, '#E79A7B', '#D27E62')}${oval(-1, -1, 2.5, '#F6C3AC')}${oval(-1, -11, 2, '#F6C3AC')}${oval(8, 6, 2, '#F6C3AC')}</g>`;

export const sand = L => {
  const { floor, pit: [a, b], s } = L;
  const top = `M-1500 ${floor}L${pitPath(L)}H2700`;
  const wave = (x, y, w) => line(`M${x} ${y}q${w / 4}-9 ${w / 2} 0t${w / 2} 0`, '#B8946A', 5);
  const mid = (a + b) / 2;
  return `<g class="sand">${fill(`${top}V2700H-1500Z`, WALL)}` +
    fill(`M-1500 ${floor + 150}C-600 ${floor + 90} -100 ${floor + 190} ${a - 160} ${floor + 170}S${b + 120} ${floor + 260} 2700 ${floor + 150}V2700H-1500Z`, '#BB976B') +
    line(top, c.sand.base, 14) + line(`M${a - 16} ${floor + 3}Q${a - 4} ${floor + 2} ${a + 1} ${floor + 20}M${b + 16} ${floor + 3}Q${b + 4} ${floor + 2} ${b - 1} ${floor + 20}`, c.sand.shade, 9) +
    wave(-260, floor + 52, 90) + wave(a - 560 * s, floor + 60, 80) + wave(a - 250 * s, floor + 84, 96) + wave(b + 90, floor + 70, 90) + wave(-90, floor + 110, 70) + wave(mid - 80, L.deep + 90, 120) +
    shell(a - 400 * s, floor + 62, 1, '#EBC7C2', '#CE9C9A') + shell(b + 210, floor + 44, 1.1, '#EBC7C2', '#CE9C9A') + shell(-170, floor + 76, 1.1, '#D8CBEA', '#B0A0CE') + starfish(a - 120 * s, floor + 52, 1, 14) + starfish(-330, floor + 70, 1.2, -10) + '</g>';
};

// The left cliff. The ledge overhangs, so the bucket stands free underneath it.
export const cliff = L => {
  const { top, right } = L.ledge, foot = right * 0.25, w = -1500, F = L.floor;
  const weed = (x, y, h, f) => line(`M${x} ${y}q-9 ${h * 0.3} 0 ${h * 0.5}t-2 ${h * 0.5}`, f, 9);
  const lip = `M${w} ${top}H${right - 14}Q${right} ${top} ${right} ${top + 16}C${right} ${top + 44} ${right * 0.6} ${top + 60} ${foot + 24} ${top + 66}C${foot + 4} ${top + 72} ${foot} ${top + 110} ${foot - 4} ${top + 150}V${F + 8}H${w}Z`;
  return fill(lip, ROCK.shade) +
    fill(`M${w} ${top}H${right - 14}Q${right} ${top} ${right - 4} ${top + 18}C${right * 0.7} ${top + 36} ${right * 0.4} ${top + 44} ${foot - 10} ${top + 50}C${foot - 30} ${top + 60} ${foot - 34} ${top + 110} ${foot - 36} ${top + 150}V${F + 8}H${w}Z`, ROCK.base) +
    fill(`M-190 ${top + 90}Q-120 ${top + 74}-60 ${top + 96}Q-110 ${top + 120}-190 ${top + 90}ZM-330 ${top + 190}Q-220 ${top + 170}-150 ${top + 200}Q-230 ${top + 224}-330 ${top + 190}Z`, ROCK.shade, 'opacity=".7"') +
    line(`M${w} ${top + 5}H${right - 12}`, ROCK.light, 14) +
    weed(right * 0.62, top + 48, 46, '#4F8A8E') + weed(right * 0.62 + 15, top + 42, 30, '#3E7480') + weed(right - 14, top + 26, 26, '#4F8A8E');
};
// Far behind the ledge the rock goes on up, so the screen's edge never shows bare sky beside it.
export const cliffWall = L => fill(`M-1500-1500H${L.ledge.right - 420}C${L.ledge.right - 380}-900 ${L.ledge.right - 460}-300 ${L.ledge.right - 380} ${L.ledge.top - 200}C${L.ledge.right - 340} ${L.ledge.top - 100} ${L.ledge.right - 330} ${L.ledge.top - 40} ${L.ledge.right - 300} ${L.ledge.top + 10}V${L.floor}H-1500Z`, '#605B9C') +
  fill(`M-1500-1500H${L.ledge.right - 470}C${L.ledge.right - 430}-900 ${L.ledge.right - 520}-300 ${L.ledge.right - 440} ${L.ledge.top - 200}C${L.ledge.right - 400} ${L.ledge.top - 100} ${L.ledge.right - 390} ${L.ledge.top - 40} ${L.ledge.right - 370} ${L.ledge.top + 10}V${L.floor}H-1500Z`, ROCK.base);

// A round sign with a bathtub on it: this is the bus stop.
export const busStop = () => line('M0 0V-104', POST.shade, 10) + line('M-2 0V-104', POST.light, 4) + oval(0, -128, 33, c.ocean.shade) + oval(-2, -130, 30, '#fff') + oval(-2, -130, 25, c.ocean.base) +
  `<g transform="translate(-2 -128) scale(.15)">${fill('M-120-46H120C116 18 88 52 58 52H-58C-88 52-116 18-120-46Z', '#fff')}${line('M-124-54H116M-70 60V74M70 60V74', '#fff', 22)}${line('M-60-86Q-40-110-60-134M0-86Q20-110 0-134M60-86Q80-110 60-134', '#fff', 14)}</g>`;

export const pierBack = L => {
  const [a, b, top] = [L.pier.left, L.pier.right, L.pier.top], F = L.floor;
  const post = x => `<rect x="${x}" y="${top + 10}" width="17" height="${F - top + 4}" fill="${POST.shade}"/><rect x="${x}" y="${top + 10}" width="10" height="${F - top + 4}" fill="${POST.base}"/><rect x="${x}" y="${top + 10}" width="4" height="${F - top + 4}" fill="${POST.light}"/>`;
  const barnacles = x => [[-3, 40], [13, 58], [2, 76], [15, 96], [0, 110]].map(([dx, dy]) => oval(x + dx, F - dy, 5, '#A79BC0', 4)).join('');
  return line(`M${a + 20} ${F - 30}L${b - 20} ${L.pier.under + 40}`, POST.shade, 11) + line(`M${a + 18} ${F - 32}L${b - 22} ${L.pier.under + 38}`, POST.base, 5) + post(a + 6) + post(b - 23) + barnacles(a + 6) + barnacles(b - 23) +
    fill(`M${a - 16} ${F + 5}Q${a + 14} ${F - 20} ${a + 46} ${F + 5}ZM${b - 46} ${F + 5}Q${b - 14} ${F - 20} ${b + 16} ${F + 5}Z`, '#8E87AC');
};

export const pierDeck = L => {
  const { left, right, top, under } = L.pier, n = L.portrait ? 2 : 3, r = (under - top - 34) / 2, w = right - left;
  const log = x => oval(x, under - r, r, c.cocoa.shade) + oval(x - 1.5, under - r - 1.5, r * 0.84, c.cocoa.light) + oval(x - 1, under - r - 1, r * 0.56, c.cocoa.base) + oval(x - 1, under - r - 1, r * 0.34, c.cocoa.light) + oval(x - 1, under - r - 1, r * 0.13, c.cocoa.shade);
  const boards = Array.from({ length: 4 }, (_, i) => line(`M${left - 8 + ((w + 16) * (i + 0.7)) / 4.4} ${top + 5}v24`, c.cocoa.shade, 4)).join('');
  return Array.from({ length: n }, (_, i) => log(left + (w * (i + 0.5)) / n)).join('') +
    cut(`deck-${L.portrait ? 'tall' : 'wide'}`, `M${left - 2} ${top}H${right + 2}Q${right + 8} ${top} ${right + 8} ${top + 7}V${top + 27}Q${right + 8} ${top + 34} ${right + 2} ${top + 34}H${left - 2}Q${left - 8} ${top + 34} ${left - 8} ${top + 27}V${top + 7}Q${left - 8} ${top} ${left - 2} ${top}Z`, c.cocoa.base,
      `<rect x="${left - 10}" y="${top}" width="${w + 20}" height="9" fill="${c.cocoa.light}"/><rect x="${left - 10}" y="${top + 24}" width="${w + 20}" height="12" fill="${c.cocoa.shade}"/>` + boards);
};
