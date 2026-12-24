// Hugo's own bedroom, cut open like a doll's house. Origin: the floor under the middle of the bed.
import { ID } from './art-parts.js';

const ROOM = { left: -510, right: 390, height: 470 };

export function room(kit) {
  const { color, mix, art } = kit;
  const wall = mix(color.tangerine.light, color.sand.light, 0.35), dado = mix(color.tangerine.base, color.tangerine.light, 0.4);
  const { left, right, height } = ROOM;
  const paper = [];
  for (let x = left + 50, i = 0; x < right - 20; x += 72, i++) for (let y = -height + 70 + (i % 2) * 36; y < -170; y += 72) paper.push(`<path d="${art.starPath(9, 0.5, 4)}" transform="translate(${x} ${y})"/>`);
  const brick = mix(color.berry.shade, color.ink.light, 0.55);
  return `
    <path d="M${left - 40} ${-height - 10}L${left + 90} ${-height - 128}H${right - 40}L${right + 74} ${-height - 10}Z" fill="${mix(color.grape.base, color.ink.light, 0.4)}"/>
    <path d="M${right - 130} ${-height - 128}H${right - 40}L${right + 74} ${-height - 10}H${right - 60}Z" fill="${mix(color.grape.shade, color.ink.base, 0.4)}" opacity=".7"/>
    <path d="M${left - 44} ${-height - 22}H${right + 78}V${-height + 4}H${left - 44}Z" fill="${mix(brick, '#ffffff', 0.35)}"/>
    <rect x="${left}" y="${-height}" width="${right - left}" height="${height + 2}" fill="${wall}"/>
    <g fill="${color.tangerine.base}" opacity=".28">${paper.join('')}</g>
    <path d="M${left} -150H${right}V2H${left}Z" fill="${dado}"/><path d="M${left} -158H${right}V-144H${left}Z" fill="${color.sand.light}"/>
    <path d="M${Array.from({ length: 12 }, (_, i) => `${left + 40 + i * 76} -140V0`).join('M')}" stroke="${color.tangerine.shade}" stroke-width="4" opacity=".25"/>
    <path d="M${left} -470H${left + 60}C${left + 30}-300 ${left + 26}-120 ${left + 34} 0H${left}Z" fill="#fff" opacity=".16"/>
    <g transform="translate(-40 -385)"><circle r="74" fill="${color.cocoa.shade}"/><circle cx="-2" cy="-2" r="70" fill="${color.cocoa.light}"/><circle r="60" fill="${mix(color.ink.light, color.grape.base, 0.5)}"/>
      <circle cx="16" cy="-10" r="30" fill="${color.sun.light}" opacity=".25"/><circle cx="16" cy="-10" r="24" fill="${color.sun.light}"/><path d="${art.starPath(7, 0.42, 4)}" transform="translate(-30 22)" fill="${color.sun.light}"/><path d="${art.starPath(5, 0.42, 4)}" transform="translate(-24 -30)" fill="${color.sun.light}"/>
      <path d="M0-60V60M-60 0H60" stroke="${color.cocoa.light}" stroke-width="7"/></g>
    <g transform="translate(168 -372) rotate(3)"><rect x="-46" y="-38" width="92" height="76" rx="8" fill="${color.cocoa.base}"/><rect x="-38" y="-30" width="76" height="60" rx="4" fill="${color.lagoon.light}"/>
      <path d="M-26 26C-26 2-12-8 6-6C22-4 28 8 26 26Z" fill="${mix(color.stone.base, color.grape.light, 0.35)}"/><path d="M10-4C12-18 18-22 24-24C26-14 24-4 20 2Z" fill="${color.sand.light}"/><path d="M-12 8q4 4 8 0M4 8q4 4 8 0" stroke="${color.ink.base}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(330 -30)"><path d="M-34-92H34V-78H28V0H16V-46H-16V0H-28V-78H-34Z" fill="${color.cocoa.base}"/><path d="M-38-96H38V-84H-38Z" fill="${color.cocoa.light}"/><circle cy="-116" r="21" fill="${color.berry.base}"/><circle cy="-116" r="15" fill="#fff"/><path d="M0-125V-116L6-112" stroke="${color.ink.base}" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="-13" cy="-137" r="7" fill="${color.berry.shade}"/><circle cx="13" cy="-137" r="7" fill="${color.berry.shade}"/></g>
    <path d="M${right} ${-height}H${right + 30}V34H${right}Z" fill="${brick}"/>`;
}

// Floorboards laid over the pavement.
export const roomFloor = ({ color, mix }) => {
  const { left, right } = ROOM;
  const c = mix(color.cocoa.light, color.tangerine.light, 0.35);
  return `<path d="M${left}-33H${right + 30}V74H${left}Z" fill="${c}"/><path d="M${left}-33H${right + 30}V-22H${left}Z" fill="${color.cocoa.base}" opacity=".4"/>
    <path d="M${left}-2H${right + 30}M${left} 24H${right + 30}M${left} 48H${right + 30}M-470-22V-2M-110-22V-2M160-22V-2M-420 0V24M-180 24V48M-300 48V74M60 0V24M200 24V48M20 48V74M330 0V24" stroke="${color.cocoa.base}" stroke-width="4" opacity=".4"/>
    <ellipse cx="-10" cy="34" rx="250" ry="24" fill="${color.berry.base}" opacity=".85"/><ellipse cx="-10" cy="33" rx="212" ry="16" fill="${color.berry.light}"/><path d="M${left} 62H${right + 30}V74H${left}Z" fill="${color.cocoa.shade}"/>`;
};

export const bedBack = ({ color, mix }) => {
  const c = color.cocoa;
  return `<ellipse cx="0" cy="6" rx="262" ry="13" fill="${color.ink.base}" opacity=".2"/>
    <path d="M206 0V-190C200-262 226-300 262-304C258-272 268-250 268-220V0Z" fill="${c.shade}"/><path d="M206 0V-190C200-262 226-298 256-300C246-268 252-244 252-216V0Z" fill="${c.base}"/><path d="M216-60V-190C212-240 224-272 240-284C232-250 234-220 232-190V-60Z" fill="${c.light}" opacity=".7"/>
    <path d="M-224-96C-224-108-214-112-204-112H196C206-112 212-106 212-96V-44H-224Z" fill="#fff"/><path d="M-224-70H212V-44H-224Z" fill="${color.snow.shade}"/>
    <path d="M78-128C82-152 120-150 150-156C184-160 214-150 214-126C214-104 190-100 150-100C108-100 74-100 78-128Z" fill="${color.snow.shade}"/><path d="M80-130C84-150 120-150 150-156C180-158 204-150 204-132C204-112 180-112 146-111C108-110 76-108 80-130Z" fill="${mix(color.lagoon.light, '#ffffff', 0.6)}"/>
    <path d="M-226-58H214V-28H-226Z" fill="${c.base}"/><path d="M-226-38H214V-28H-226Z" fill="${c.shade}"/>`;
};

export const footboard = ({ color }) => {
  const c = color.cocoa;
  return `<path d="M-262 0V-128C-262-156-216-156-216-128V0H-232V-26H-246V0Z" fill="${c.shade}"/><path d="M-262 0V-128C-262-152-226-152-226-128V-26H-246V0Z" fill="${c.base}"/><path d="M-255-40V-126C-255-140-242-142-240-128V-40Z" fill="${c.light}" opacity=".7"/>
    <circle cx="-239" cy="-154" r="15" fill="${c.shade}"/><circle cx="-241" cy="-156" r="12" fill="${c.light}"/>`;
};

// --- the quilt: sixteen patches hung between two curves, redrawn whenever they move ----------

const QUILT = { from: -232, to: 112, cols: 8, rows: 3 };

export const quilt = ({ color }) => {
  const cloth = [color.coral, color.sun, color.lagoon, color.lime, color.grape, color.tangerine, color.ocean, color.berry];
  const patches = [];
  for (let r = 0; r < QUILT.rows; r++) {
    for (let c = 0; c < QUILT.cols; c++) patches.push(`<path class="patch" fill="${(r + c) % 2 ? cloth[(c * 3 + r) % 8].light : cloth[(c * 5 + r * 3) % 8].base}"/>`);
  }
  return `<path class="under" fill="${color.ink.shade}" opacity=".18"/>${patches.join('')}<path class="seams" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="9 8" stroke-linecap="round" opacity=".75"/><path class="gloss" fill="#fff" opacity=".2"/><path class="hem" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
};

// top(x) and hem(x) give the two edges; returns path data for every part of the quilt.
export function quiltPaths(top, hem) {
  const { from, to, cols, rows } = QUILT;
  const sub = 4;
  const step = (to - from) / (cols * sub);
  const edges = Array.from({ length: cols * sub + 1 }, (_, i) => {
    const x = from + i * step;
    return { x, a: top(x), b: hem(x) };
  });
  const at = (i, r) => `${edges[i].x.toFixed(1)} ${(edges[i].a + (edges[i].b - edges[i].a) * (r / rows)).toFixed(1)}`;
  const run = (i0, i1, r) => Array.from({ length: Math.abs(i1 - i0) + 1 }, (_, k) => at(i0 + Math.sign(i1 - i0) * k, r)).join('L');
  const last = cols * sub;
  const patches = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) patches.push(`M${run(c * sub, (c + 1) * sub, r)}L${run((c + 1) * sub, c * sub, r + 1)}Z`);
  const across = Array.from({ length: rows - 1 }, (_, r) => `M${run(0, last, r + 1)}`).join('');
  const down = Array.from({ length: cols - 1 }, (_, c) => `M${at((c + 1) * sub, 0)}L${at((c + 1) * sub, rows)}`).join('');
  return {
    patches,
    seams: across + down,
    hem: `M${run(0, last, rows)}`,
    gloss: `M${run(0, last, 0)}L${run(last, 0, 0.55)}Z`,
    under: `M${run(0, last, rows)}L${at(last, rows).split(' ')[0]} ${(edges[last].b + 14).toFixed(1)}L${from} ${(edges[0].b + 14).toFixed(1)}Z`,
  };
}

// --- the lamp -------------------------------------------------------------------------------

export const lampDome = ({ color }) => `<path d="M0-52V-30" stroke="${color.ink.base}" stroke-width="7"/>
  <g class="swing"><path class="cone" d="M-66 26H66L140 400H-190Z" fill="url(#${ID}-beam)" opacity=".55"/><ellipse cy="26" rx="34" ry="17" fill="#fff"/>
  <path d="M-85 24C-85-18-46-36 0-36C46-36 85-18 85 24C50 36-50 36-85 24Z" fill="${color.sun.shade}"/><path d="M-85 24C-85-18-46-36 0-36C34-36 58-24 64 8C44 26-40 30-85 24Z" fill="${color.sun.base}"/><path d="M-66 6C-58-16-34-26-10-28C-26-18-40-6-46 12C-54 16-66 14-66 6Z" fill="${color.sun.light}"/></g>`;

export const lampBobble = ({ color }) => `<path d="M0-84V-18" stroke="${color.ink.light}" stroke-width="5"/><circle r="24" fill="${color.berry.shade}"/><circle cx="-2" cy="-2.5" r="21" fill="${color.berry.base}"/><ellipse cx="-8" cy="-10" rx="8" ry="6" fill="${color.berry.light}"/>`;

// Under the leak in Hugo's roof.
export const drop = ({ color }) => `<path d="M0-16C8-4 11 2 11 7A11 11 0 0 1-11 7C-11 2-8-4 0-16Z" fill="${color.ocean.light}"/><path d="M-5 5A6 6 0 0 0-1 12" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`;

// --- in the dark ----------------------------------------------------------------------------

export const night = ({ color, mix }) => `<rect x="-1500" y="-1500" width="4200" height="4200" fill="${mix(color.ink.base, color.ocean.shade, 0.18)}" opacity=".84"/>`;
export const moonbeam = ({ color }) => `<defs><linearGradient id="${ID}-moonbeam" x2="0" y2="1"><stop stop-color="${color.ocean.light}" stop-opacity=".34"/><stop offset="1" stop-color="${color.ocean.light}" stop-opacity="0"/></linearGradient></defs>
  <path d="M-84-350L6-360L150-20H-230Z" fill="url(#${ID}-moonbeam)"/>`;

// Wide open, staring, with pupils that can look about. Lids come down by squashing the group.
export const stare = (x, y, gap, r, { color }) => `<g transform="translate(${x} ${y})"><g class="lids">${[-gap / 2, gap / 2].map(dx => `<circle cx="${dx}" r="${r}" fill="#fff"/>`).join('')}
  <g class="pupils">${[-gap / 2, gap / 2].map(dx => `<circle cx="${dx}" r="${r * 0.56}" fill="${color.ink.base}"/><circle cx="${dx - r * 0.18}" cy="${-r * 0.22}" r="${r * 0.2}" fill="#fff"/>`).join('')}</g></g></g>`;

// The mitten that keeps hold of the catapult.
export const mitten = skin => `<path d="M-46-20C-20-34 22-34 38-14C50 2 38 22 16 20C-6 20-30 16-46 14Z" fill="${skin.shade}"/><path d="M-46-20C-20-34 18-34 32-16C40-2 30 12 12 12C-8 12-30 8-46 4Z" fill="${skin.base}"/>`;

// Two huge soles with the toes up, side by side.
export const hugoFeet = (skin, nail) => [[-24, 0, -14], [20, 4, 7]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">
  <path d="M-20 34C-30 14-32-4-28-24C-26-34 26-36 28-22C32-4 28 16 20 34Z" fill="${skin.shade}"/><path d="M-20 34C-30 14-32-4-28-24C-24-34 18-34 21-22C24-4 20 18 10 34Z" fill="${skin.base}"/>
  ${[[-19, -30, 11], [0, -36, 12.5], [19, -30, 11]].map(([tx, ty, tr]) => `<circle cx="${tx}" cy="${ty}" r="${tr}" fill="${tx > 0 ? skin.shade : skin.base}"/><path d="M${tx - tr * 0.62} ${ty - tr * 0.5}A${tr} ${tr} 0 0 1 ${tx + tr * 0.62} ${ty - tr * 0.5}Q${tx} ${ty - tr * 0.1} ${tx - tr * 0.62} ${ty - tr * 0.5}Z" fill="${nail}"/>`).join('')}
  <ellipse cx="-3" cy="-13" rx="17" ry="10" fill="${skin.light}" opacity=".75"/><ellipse cx="-4" cy="17" rx="12" ry="11" fill="${skin.light}" opacity=".75"/></g>`).join('');
