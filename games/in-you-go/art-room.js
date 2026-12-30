// The room where giant Pip stands, the small street in his tummy, and what comes through the ceiling at the very end.
import { flake, line } from './art-parts.js';
import { at, house, skyTop, woodRim } from './art-street.js';

const ROOM = {
  noon: { wall: '#FFE7B0', pane: '#A9D3F3', floor: '#E0B56E' },
  evening: { wall: '#FFD9C2', pane: '#F9A9B8', floor: '#DDA283' },
  stars: { wall: '#C9C2EC', pane: '#4B4A8F', floor: '#A197D3' },
};
export const windowAt = portrait => (portrait ? { x: 690, y: 330 } : { x: 1080, y: 200 });

export function room({ art, color: C, mix }, portrait, day) {
  const c = ROOM[day], w = windowAt(portrait), floor = portrait ? 1070 : 700;
  const star = r => `<path d="${art.starPath(r)}" fill="${C.sun.light}"/>`;
  let stripes = '';
  for (let x = -1480; x < 2700; x += 160) stripes += `<rect x="${x}" y="-1500" width="70" height="${1500 + floor}"/>`;
  return `<rect x="-1500" y="-1500" width="4200" height="4200" fill="${c.wall}"/><g fill="#fff" opacity=".13">${stripes}</g>
    <g class="window" opacity=".8" transform="translate(${w.x} ${w.y})"><g class="pane"><rect x="-120" y="-160" width="240" height="320" rx="26" fill="#fff"/><rect x="-100" y="-140" width="200" height="280" rx="14" fill="${c.pane}"/>
      ${day === 'stars' ? at(-48, -76, star(20)) + at(50, 60, star(16)) : flake(22, 6, 'transform="translate(-48 -76)"') + flake(22, 6, 'transform="translate(50 60)"')}
      <path d="M0-140V140M-100 0H100" stroke="#fff" stroke-width="14"/></g></g>
    <rect x="-1500" y="${floor}" width="4200" height="1700" fill="${c.floor}"/><rect x="-1500" y="${floor - 22}" width="4200" height="22" fill="${mix(c.wall, '#ffffff', 0.55)}"/>`;
}

const flower = (C, x, y, c, s = 1.5) => at(x, y, `<path d="M0 0V-20" stroke="${C.leaf.shade}" stroke-width="5"/>${[0, 72, 144, 216, 288].map(a => `<circle r="6" transform="translate(0 -24) rotate(${a}) translate(0 -7)" fill="${c}"/>`).join('')}<circle cy="-24" r="5" fill="${C.sun.base}"/>`, s);

// The middle of the ground is at 0,0. The snow is a layer of its own, because one day somebody sneezes it away.
export function smallStreet(kit) {
  const { color: C } = kit;
  const row = (snow, left, right) => at(-215, -20, house(kit, 96, 170, '#C3D0EC', { win: [[0, 0.7]], snow, roof: left })) + at(214, -20, house(kit, 100, 180, '#D5D3EE', { win: [[0, 0.72]], snow, roof: right }));
  return `<ellipse cy="-40" rx="290" ry="190" fill="${C.sun.light}" opacity=".6"/>
    <g>${row(false, C.coral.light, C.tangerine.light)}<ellipse cy="-16" rx="262" ry="58" fill="${C.leaf.light}"/>
      ${flower(C, -235, 12, C.berry.light)}${flower(C, 200, 14, '#ffffff')}${flower(C, 60, 20, C.berry.light)}${flower(C, 230, 0, C.sun.light)}</g>
    <g class="white">${row(true, '#9C8FC9', '#9C8FC9')}<ellipse rx="262" ry="44" fill="#F4F8FE"/></g>
    <g class="folk"></g>`;
}

// The ceiling is a top as well. It opens a crack, and through it comes an enormous version of today's big guest's things.
export function ceiling(kit, rim, sky, portrait) {
  return `<g class="up">${skyTop(kit, rim, sky, portrait, 'ceiling')}${woodRim(kit, rim)}</g>`;
}
export function enormous({ color: C, mix, art }, kind) {
  const star = r => art.starPath(r);
  if (kind === 'teapot') return `<path d="M-250-900V-420C-240-250-60-290-62-30L74-10C80-190 170-220 180-420V-900Z" fill="${C.lagoon.shade}"/><path d="M-250-900V-430C-236-262-52-300-48-34L34-22C36-210 116-250 112-430V-900Z" fill="${C.lagoon.base}"/>
    <path d="M-196-470C-180-340-70-310-34-190" fill="none" stroke="${C.lagoon.light}" stroke-width="20" stroke-linecap="round" opacity=".8"/>
    <g transform="translate(8 -16) rotate(8)"><ellipse rx="88" ry="32" fill="${C.lagoon.light}"/><ellipse cy="5" rx="60" ry="18" fill="${mix(C.lagoon.shade, C.ink.base, 0.45)}"/></g>`;
  if (kind === 'cactus') return `${line('M-60-900V-120Q-60-60 0-60H60Q116-60 116-120V-140', C.lime.shade, 128)}${line('M-68-900V-126Q-68-68-4-68H56Q108-68 108-124V-144', C.lime.base, 94)}${line('M-92-900V-150M-40-900V-150', C.lime.shade, 9)}
    ${line('M-80-230l12-20l12 20M-10-46l12-20l12 20M60-52l12-20l12 20', C.lime.light, 9)}<path transform="translate(110 -192)" d="${star(64)}" fill="${C.berry.base}"/><circle cx="110" cy="-192" r="22" fill="${C.sun.base}"/>`;
  // A trunk, and next to it an ear that fans.
  return `<g class="ear"><path d="M-330-900V-420C-390-250-370-50-226-20C-70 4 4-130-12-420V-900Z" fill="${C.stone.shade}"/><path d="M-340-900V-420C-386-250-360-70-232-38C-100-20-26-140-44-420V-900Z" fill="${C.stone.base}"/><path d="M-290-900V-420C-326-262-306-118-222-92C-130-74-84-190-94-420V-900Z" fill="${C.coral.light}"/></g>
    ${line('M96-900V-190Q96-60 188-66Q238-72 240-132', C.stone.shade, 104)}${line('M88-900V-194Q88-72 184-76Q226-80 228-134', C.stone.light, 74)}${line('M60-330h52M60-270h54M64-212h56', C.stone.base, 9)}<ellipse cx="230" cy="-150" rx="40" ry="22" fill="${C.coral.light}"/>`;
}
