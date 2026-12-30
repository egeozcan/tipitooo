// Auntie Pom's street: a pale row of houses under a sky that is, if you look closely, the inside of a wooden top.
import { flakeD, line } from './art-parts.js';

const at = (x, y, m, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${m}</g>`;

export function rimPath(rim, dy = 0) {
  const pts = [];
  for (let x = rim.mid - 1500; x <= rim.mid + 1500; x += 60) pts.push(`${x} ${(rim.low - rim.bend * (x - rim.mid) ** 2 + dy).toFixed(1)}`);
  return `M${pts.join('L')}`;
}
export const woodRim = ({ color: C }, rim, dy = 0) => {
  const band = (d, c, w, more = '') => `<path d="${rimPath(rim, d)}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
  return band(dy + 4, C.sun.light, 62, 'opacity=".75"') + band(dy + 3, C.sand.shade, 40) + band(dy - 4, C.sand.base, 24)
    + band(dy - 6, C.sand.shade, 3, 'stroke-dasharray="90 34 40 60" opacity=".7"');
};

// No flake or star lies behind the progress dots, which reach down to `dots`: white on white could not be told apart.
export function skyTop({ art, color: C }, rim, sky, portrait, name = 'sky', dots = -Infinity, mark = null) {
  // And none round the print, not even before it is there.
  const clear = (x, y) => (y - 26 > dots || Math.abs(x - rim.mid) > 285) && !(mark && Math.hypot(x - mark.x, y - mark.y + 80) < 150 * mark.scale);
  let flakes = '';
  const big = flakeD(24);
  for (let y = portrait ? -385 : -140, k = 0; y < 180; y += 120, k++) for (let x = -600; x < 1800; x += 150) {
    const at = x + (k % 2 ? 75 : 0);
    if (clear(at, y)) flakes += `<path transform="translate(${at} ${y})" d="${big}"/>`;
  }
  let stars = '';
  if (sky.edge === '#383C82') for (let i = 0; i < 40; i++) {
    const x = -520 + i * 57, y = -330 + (i * 197) % 480;
    if (clear(x, y)) stars += `<path transform="translate(${x} ${y})" d="${art.starPath(9 + (i % 3) * 3)}"/>`;
  }
  return `<clipPath id="in-you-go-${name}"><path d="${rimPath(rim)}V-1500H${rim.mid - 1500}Z"/></clipPath><g clip-path="url(#in-you-go-${name})">
    <rect x="-1500" y="-1500" width="4200" height="2000" fill="${sky.base}"/><path d="${rimPath(rim, -26)}" fill="none" stroke="${sky.edge}" stroke-width="40" opacity=".45"/>
    <g fill="${C.sun.light}">${stars}</g><g opacity=".85" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">${flakes}</g></g>`;
}

export const WALLS = {
  noon: ['#DCD3EC', '#F6F0FA', '#E6EFFA', '#F4F8FE'],
  evening: ['#EBCFE2', '#FCEBEB', '#F3E6F3', '#FBF4FA'],
  stars: ['#B9B4DF', '#DAD5EF', '#D3DBF2', '#E6ECFA'],
};

// win: [across, up] as a part of the width and height. bare: without snow, for the end of the noon day.
export function house({ mix }, w, h, c, { win = [], door, roof = '#9C8FC9', snow = true } = {}) {
  return `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="10" fill="${c}"/><rect x="${w * 0.28}" y="${-h}" width="${w * 0.22}" height="${h}" rx="10" fill="${mix(c, '#6D7FB8', 0.25)}"/>
    <g class="roof"><path d="M${-w * 0.6} ${-h + 8}L0 ${-h - w * 0.46}L${w * 0.6} ${-h + 8}Z" fill="${roof}" stroke="${roof}" stroke-width="16" stroke-linejoin="round"/>
    ${snow ? snowCap(w, h) : ''}</g>
    ${win.map(([a, b]) => `<rect class="win" x="${a * w - 26}" y="${-b * h - 32}" width="52" height="60" rx="10" fill="#FCE3A6"/><path d="M${a * w} ${-b * h - 32}v60M${a * w - 26} ${-b * h - 2}h52" stroke="${mix(c, '#6D7FB8', 0.4)}" stroke-width="6"/>`).join('')}
    ${door ? `<path d="M${door * w - 52} 0V-130Q${door * w - 52}-182 ${door * w}-182Q${door * w + 52}-182 ${door * w + 52}-130V0Z" fill="#7C8FC4"/><circle cx="${door * w + 30}" cy="-86" r="8" fill="#FCE3A6"/>` : ''}`;
}
export const snowCap = (w, h) => `<path class="cap" d="M${-w * 0.62} ${-h + 2}L0 ${-h - w * 0.5}L${w * 0.62} ${-h + 2}Q${w * 0.4} ${-h - 24} ${w * 0.24} ${-h - 30}Q0 ${-h - 16} ${-w * 0.22} ${-h - 40}Q${-w * 0.42} ${-h - 22} ${-w * 0.62} ${-h + 2}Z" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>`;

// `id` stays the same when the screen turns; the order is the order of drawing.
export function housePlan(portrait) {
  const H = portrait ? 700 : 560, X = portrait ? [90, 360, 640, 900, -190] : [150, 470, 790, 1070, 1350];
  const plan = [
    { id: 1, x: X[1], y: H + 10, w: 210, h: portrait ? 230 : 200, c: '#C3D0EC', win: [[-0.18, 0.6], [0.2, 0.6]] },
    { id: 3, x: X[3], y: H + 10, w: 240, h: portrait ? 260 : 200, c: '#BFCBE9', win: [[-0.2, 0.65], [0.15, 0.65]] },
    { id: 2, x: X[2], y: H + 20, w: 230, h: portrait ? 290 : 230, c: '#D5D3EE', win: [[-0.2, 0.72], [0.18, 0.72], [-0.2, 0.36]] },
    { id: 4, x: X[4], y: H + 20, w: 250, h: 240, c: '#C3D0EC', win: [[0, 0.6]] },
    { id: 0, x: X[0], y: H + 36, w: portrait ? 270 : 260, h: portrait ? 310 : 240, c: '#E2C9DC', win: [[0.24, 0.62]], door: -0.16, roof: '#A98FC0' },
  ];
  if (!portrait) plan.unshift({ id: 5, x: -150, y: H + 14, w: 230, h: 210, c: '#CFCDEB', win: [[-0.15, 0.62], [0.2, 0.62]] });
  return plan;
}

// Quiet company in the snow in front, where a tall screen is empty once everybody is in. His head comes off like any top.
const snowman = () => `<ellipse cy="2" rx="74" ry="13" fill="#C3D0EA" opacity=".6"/><circle cy="-48" r="58" fill="#D6E1F3"/><circle cx="-5" cy="-52" r="51" fill="#fff"/>
  <circle cx="-4" cy="-44" r="5" fill="#8C97BC"/><circle cx="-4" cy="-22" r="5" fill="#8C97BC"/><g class="snowhead"><circle cy="-128" r="42" fill="#D6E1F3"/><circle cx="-4" cy="-131" r="37" fill="#fff"/>
  <circle cx="-18" cy="-136" r="5" fill="#707CA6"/><circle cx="12" cy="-136" r="5" fill="#707CA6"/><path d="M-6-128L26-120L-5-117Z" fill="#F3B48D"/><path d="M-14-108Q-3-101 8-107" fill="none" stroke="#707CA6" stroke-width="4" stroke-linecap="round"/>
  <path d="M-40-156Q0-178 40-156L30-186Q0-206-30-186Z" fill="#B7A3D3"/></g><path d="M-36-98Q0-82 36-98" fill="none" stroke="#B7A3D3" stroke-width="15" stroke-linecap="round"/>`;

export function streetBack(kit, layout, day) {
  const p = kit.stage.portrait, H = layout.horizon(), [wallTop, wallLow, far, near] = WALLS[day], lamp = layout.lamp();
  const steps = p ? [[330, 850], [385, 885], [430, 930], [490, 960], [540, 1005]] : [];
  const fenceY = p ? 1235 : 905, wood = '#D3DCF0';
  let fence = '';
  for (let x = -1480; x < 2700; x += 96) fence += `<rect x="${x}" y="${fenceY}" width="52" height="700" rx="22" fill="${wood}"/><path d="M${x - 5} ${fenceY + 22}Q${x + 26} ${fenceY - 30} ${x + 57} ${fenceY + 22}Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`;
  return `<linearGradient id="in-you-go-wall" x2="0" y2="1"><stop stop-color="${wallTop}"/><stop offset="1" stop-color="${wallLow}"/></linearGradient>
    <rect x="-1500" y="-1500" width="4200" height="1501" fill="${wallTop}"/><rect x="-1500" y="0" width="4200" height="900" fill="url(#in-you-go-wall)"/>
    ${housePlan(p).map(h => `<g class="house" data-id="${h.id}" transform="translate(${h.x} ${h.y})">${house(kit, h.w, h.h, h.c, h)}</g>`).join('')}
    ${at(lamp.x, lamp.y, `<rect x="-8" y="-330" width="16" height="330" rx="8" fill="#7F8DB9"/><circle class="glow" cy="-356" r="70" fill="#FCE9B6" opacity=".45"/><path class="lamp" d="M-28-330L-36-384H36L28-330Z" fill="#FCE3A6"/><path d="M-44-384Q0-430 44-384Z" fill="#fff"/>`)}
    <path d="M-1500 ${H}Q-300 ${H - 34} 300 ${H + 12}T1300 ${H}T2700 ${H}V2700H-1500Z" fill="${far}"/>
    <path d="M-1500 ${H + 150}Q0 ${H + 90} 700 ${H + 140}T2700 ${H + 110}V2700H-1500Z" fill="${near}"/>
    ${steps.map(([x, y], i) => at(x, y, `<ellipse rx="10" ry="6" fill="#D9E4F4"/>`, 1, i % 2 ? 30 : 10)).join('')}<g class="prints"></g>
    ${p ? at(layout.snowman().x, layout.snowman().y, snowman()) : ''}${fence}<rect x="-1500" y="${fenceY + 62}" width="4200" height="28" fill="${kit.mix(wood, '#8FA0C8', 0.22)}"/><path d="M-1500 ${fenceY + 104}Q-600 ${fenceY + 124} 100 ${fenceY + 100}T2700 ${fenceY + 110}V2700H-1500Z" fill="#fff"/>`;
}

// Where Pip bumped his head: the paint is off in his whole outline, bare wood with face and star as dents.
const EGG = 'M-40 0C-64-4-72-42-66-76C-58-118-34-141 0-141C34-141 58-118 66-76C72-42 64-4 40 0Z';
const CHIPS = '<path d="M50-104L76-92L74-66L58-60Z"/><path d="M60-44L80-30L62-12L48-14Z"/><path d="M-60-34L-76-22L-60-8L-48-14Z"/>';
const LEAVES = '<path d="M-3-134C-8-164-34-172-46-164C-36-150-20-146-3-132ZM1-134C2-168 32-182 50-172C40-154 18-148 5-132Z"/>';
let prints = 0;
export function pipPrint({ color: C, mix, art }, sky) {
  const id = `in-you-go-print${++prints}`, bare = `<path d="${EGG}"/>${CHIPS}${LEAVES}`, dent = mix(C.sand.shade, C.cocoa.base, 0.75), rough = mix(sky.base, '#ffffff', 0.62), wood = mix(C.sand.base, C.cocoa.light, 0.3);
  return `<clipPath id="${id}">${bare}</clipPath><g fill="${rough}" stroke="${rough}" stroke-width="7" stroke-linejoin="round">${bare}</g>
    <g clip-path="url(#${id})"><rect x="-120" y="-200" width="240" height="230" fill="${mix(C.sand.shade, C.cocoa.base, 0.25)}"/><g transform="translate(6 7)" fill="${wood}" stroke="${wood}" stroke-width="3">${bare}</g></g>
    <path d="M-56-26Q0 2 56-26" fill="none" stroke="${C.sand.shade}" stroke-width="4" stroke-linecap="round"/><ellipse cy="-86" rx="51" ry="39" fill="${C.sand.shade}"/><ellipse cx="2" cy="-83" rx="48" ry="35" fill="${C.sand.light}"/>
    <g fill="${dent}"><ellipse cx="-21" cy="-92" rx="8.5" ry="9.5"/><ellipse cx="21" cy="-92" rx="8.5" ry="9.5"/><path d="M-15-75H15Q15-54 0-54Q-15-54-15-75Z"/><path transform="translate(0 -23)" d="${art.starPath(18)}"/></g>`;
}
export const paintChip = sky => `<path d="M-11-5L3-11L12 2L-2 10Z" fill="${sky.base}" stroke="${sky.edge}" stroke-width="3" stroke-linejoin="round"/>`;

// The crack: a bright gap between two rims, and the light that falls out of it onto the whole street.
export const gapSvg = (kit, rim) => `<path d="${rimPath(rim, -10)}" fill="none" stroke="#FFF6C9" stroke-width="150"/><path d="${rimPath(rim, 95)}" fill="none" stroke="#FFF6C9" stroke-width="80" opacity=".4"/>${woodRim(kit, rim, 30)}`;
// A first line of light under the rim, long before anybody knows what it is.
export const sliverSvg = rim => `<path d="${rimPath(rim, 6)}" fill="none" stroke="#FFF1A6" stroke-width="44"/>`;
export const glowSvg = (rim, bottom) => `<linearGradient id="in-you-go-beam" x2="0" y2="1"><stop stop-color="#FFF1A6" stop-opacity=".85"/><stop offset="1" stop-color="#FFF1A6" stop-opacity="0"/></linearGradient><path d="${rimPath(rim, 50)}V${bottom}H${rim.mid - 1500}Z" fill="url(#in-you-go-beam)"/>`;
export const noteSvg = c => `<path d="M0 0V-52Q22-46 24-26" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><ellipse cx="-11" cy="2" rx="16" ry="12" fill="${c}"/>`;
export { at, line };
