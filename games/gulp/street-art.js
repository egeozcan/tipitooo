// The four doorsteps of the street. Each is one tile, 260 wide, with 0,0 on the pavement.
// Walls stay pale so that whoever lives there stands out.
import { cut, line, blot } from './shapes.js';
import { pantsArt } from './souvenir-art.js';

const figure = (kind, x, y, cls = 'n-figure') => `<g class="${cls}" data-kind="${kind}" transform="translate(${x} ${y})"></g>`;
const pale = ({ color, mix }, tone, k = 0.5) => mix(tone, mix(color.lagoon.light, color.snow.base, 0.62), k);

const bricks = (spots, fill) => spots.map(([x, y]) => `<rect x="${x}" y="${y}" width="34" height="15" rx="5" fill="${fill}"/>`).join('');

// Somebody else is always at home: the flap opens on two eyes.
export const flap = ({ color, art }, x, y) => `<g class="n-flap" transform="translate(${x} ${y})">
  <rect x="-23" y="-13" width="46" height="26" rx="8" fill="${color.ink.base}"/>
  <g class="n-flap-eyes" display="none">${art.eyes(0, 0, 20, 6.5, { white: true })}</g>
  <g class="n-flap-lid"><rect x="-23" y="-13" width="46" height="26" rx="8" fill="${color.sun.base}"/><path d="M23-6V5Q23 13 15 13H-16Q8 8 14-13Z" fill="${color.sun.shade}"/><rect x="-13" y="-3" width="26" height="6" rx="3" fill="${color.cocoa.base}"/></g></g>`;

const flowerpot = ({ color }) => `<g class="n-pot" transform="translate(112 -314)">
  <path d="M0-20C-2-34 2-42 0-52M-6-20C-18-28-20-38-18-42M6-20C16-28 18-34 18-38" stroke="${color.leaf.shade}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g class="n-daisy" transform="translate(0 -56)"><g fill="#fff">${[0, 45, 90, 135].map(a => `<rect x="-5" y="-16" width="10" height="32" rx="5" transform="rotate(${a})"/>`).join('')}</g><circle r="7" fill="${color.sun.base}"/></g>
  <path d="M-20-22H20L14 6Q0 10-14 6Z" fill="${color.coral.base}"/><path d="M20-22L14 6Q6 9-2 9Q8-4 8-22Z" fill="${color.coral.shade}"/><rect x="-23" y="-26" width="46" height="10" rx="5" fill="${color.coral.light}"/></g>`;

const cat = kit => {
  const { color, mix } = kit;
  const wall = pale(kit, color.coral.light), dim = mix(wall, color.berry.light, 0.35), trim = mix(wall, '#ffffff', 0.6);
  return `${cut('cat-house', 'M-124 0V-560L0-640L124-560V0Z', wall, `
      <path d="M78-700H140V10H78Z" fill="${dim}" opacity=".6"/>
      ${bricks([[-108, -90], [-66, -70], [-100, -250], [56, -190], [84, -168], [-92, -520], [-60, -500], [70, -540]], dim)}
      <rect x="-130" y="-26" width="260" height="30" fill="${mix(dim, color.stone.base, 0.35)}"/>`)}
    <path d="M-140-556L0-650L140-556" stroke="${mix(color.coral.shade, wall, 0.45)}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${line('M-112-540V-8', mix(dim, color.stone.base, 0.5), 12)}
    <path d="M-112-20C-112-6-104-4-96-4" stroke="${mix(dim, color.stone.base, 0.5)}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g transform="translate(40 -125)"><rect x="-52" y="-54" width="104" height="104" rx="14" fill="${trim}"/><rect x="-40" y="-42" width="80" height="80" rx="8" fill="${mix(color.lagoon.light, color.snow.base, 0.3)}"/>
      <path d="M-40-42H-4C-8-10-20 8-40 14ZM40-42H4C8-10 20 8 40 14Z" fill="${trim}"/><rect x="-60" y="46" width="120" height="14" rx="7" fill="${dim}"/></g>
    <path d="M-60-306V-412C-60-470-14-498 40-498C94-498 140-470 140-412V-306Z" fill="${trim}"/>
    ${cut('cat-window', 'M-44-306V-412C-44-458-4-482 40-482C84-482 124-458 124-412V-306Z', mix(color.ink.base, color.grape.shade, 0.35), `
      <circle cx="40" cy="-400" r="104" fill="${mix(color.grape.shade, color.berry.base, 0.3)}" opacity=".55"/>
      ${figure('cat', 48, -385)}
      <path d="M-60-500H30C10-460-20-430-34-300H-60ZM140-500H50C80-460 106-430 114-300H140Z" fill="${color.sun.light}"/>
      <path d="M-60-500H-10C-24-440-44-400-44-300H-60ZM140-500H94C114-450 124-400 124-300H140Z" fill="${mix(color.sun.light, color.sun.shade, 0.35)}"/>`)}
    <rect x="-66" y="-310" width="212" height="22" rx="11" fill="#fff"/><path d="M-60-292H140Q134-284 124-284H-46Q-56-284-60-292Z" fill="${dim}"/>
    ${figure('cat', 48, -385, 'n-figure-front')}
    <g class="n-gift" transform="translate(-14 -340)"></g>${flowerpot(kit)}`;
};

const door = kit => {
  const { color, mix } = kit;
  const frame = 'M18 0V-62C18-92 38-108 60-108C82-108 102-92 102-62V0Z';
  return `<g class="n-door"><path d="M8 2V-64C8-98 32-118 60-118C88-118 112-98 112-64V2Z" fill="#fff"/>
    ${cut('mouse-door', frame, color.berry.base, `
      <path d="M84-120H120V10H40C76-8 88-50 84-120Z" fill="${color.berry.shade}"/>
      <path d="M30-10V-62C30-80 42-94 54-97" stroke="${color.berry.light}" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${line('M60-108V0', color.berry.shade, 4, 'opacity=".5"')}`)}
    <circle cx="90" cy="-42" r="6.5" fill="${color.sun.base}"/>
    <g class="n-wreath" transform="translate(60 -76)">${Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return blot((Math.cos(a) * 15).toFixed(1), (Math.sin(a) * 15).toFixed(1), 9, 6, i % 2 ? color.leaf.base : color.leaf.shade, `transform="rotate(${(a * 57 + 90).toFixed(0)} ${(Math.cos(a) * 15).toFixed(1)} ${(Math.sin(a) * 15).toFixed(1)})"`);
    }).join('')}<circle cy="15" r="5.5" fill="${mix(color.coral.base, color.berry.base, 0.2)}"/></g>
    <rect x="0" y="-5" width="120" height="13" rx="6.5" fill="${mix(color.sand.shade, color.cocoa.light, 0.4)}"/></g>`;
};

const tub = ({ color }) => `
  ${cut('tub', 'M-104-338C-60-330 60-330 104-338V-296H-104Z', '#fff', `<path d="M110-340V-290H20C60-300 84-316 84-340Z" fill="${color.snow.shade}"/>`)}
  ${[[-88, 14], [-62, 18], [-34, 14], [-8, 17], [82, 17], [100, 13]].map(([x, r]) => blot(x, -340, r, r * 0.9, x > 60 ? color.snow.shade : '#fff')).join('')}
  ${blot(-62, -346, 5, 5, color.lagoon.light)}${blot(-14, -346, 4, 4, color.berry.light)}${blot(84, -344, 5, 5, color.lagoon.light)}`;

const mouse = kit => {
  const { color, mix } = kit;
  const wall = pale(kit, color.grape.light), dim = mix(wall, color.grape.light, 0.35), trim = mix(wall, '#ffffff', 0.65);
  const tiles = mix(color.lagoon.base, color.snow.base, 0.45);
  return `${cut('mouse-house', 'M-126 0V-560C-126-600-90-612-60-612H60C90-612 126-600 126-560V0Z', wall, `
      <path d="M86-640H140V10H86Z" fill="${dim}" opacity=".6"/>
      ${bricks([[-112, -60], [-72, -78], [-104, -212], [-16, -196], [70, -226], [40, -244], [-60, -254], [-20, -540], [20, -524]], dim)}`)}
    <path d="M-138-584C-90-624 90-624 138-584" stroke="${mix(color.grape.base, wall, 0.45)}" stroke-width="28" fill="none" stroke-linecap="round"/>
    <rect x="-124" y="-480" width="248" height="186" rx="26" fill="${trim}"/>
    ${cut('bath-window', 'M-110-448Q-110-466-92-466H92Q110-466 110-448V-306H-110Z', tiles, `
      <path d="M-120-426H120M-120-388H120M-120-350H120M-88-470V-300M-48-470V-300M-8-470V-300M32-470V-300M72-470V-300" stroke="${mix(tiles, '#ffffff', 0.35)}" stroke-width="4"/>
      <path d="M-70-300V-446Q-70-456-60-456H-40Q-28-456-28-444" stroke="${color.stone.light}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-44-446H-12L-18-432H-38Z" fill="${color.stone.base}"/>
      ${figure('hippo', 45, -385)}${tub(kit)}`)}
    <rect x="-130" y="-308" width="260" height="20" rx="10" fill="#fff"/><path d="M-124-292H124Q118-284 108-284H-108Q-118-284-124-292Z" fill="${dim}"/>
    <g class="n-steam" fill="#fff" opacity=".7">${blot(-86, -478, 15, 11, '#fff')}${blot(-66, -494, 11, 9, '#fff')}</g>
    ${door(kit)}${flap(kit, 60, -146)}
    ${figure('mouse', 60, -39)}<g class="n-gift" transform="translate(60 -40)"></g>`;
};

const frog = kit => {
  const { color, mix } = kit;
  const green = pale(kit, color.leaf.light, 0.4), dim = mix(green, color.leaf.base, 0.3), wood = pale(kit, color.cocoa.light, 0.45);
  const post = x => `<rect x="${x - 17}" y="-128" width="34" height="130" rx="9" fill="${wood}"/><path d="M${x + 6}-128Q${x + 17}-126 ${x + 17}-116V2H${x + 2}Z" fill="${mix(wood, color.cocoa.light, 0.35)}"/>`;
  return `<path d="M-128-110C-134-160-96-184-70-164C-58-206 0-210 14-172C40-200 92-190 94-156C126-160 134-130 128-104V0H-128Z" fill="${dim}"/>
    <path d="M-128-100C-128-146-96-168-72-148C-58-188-4-192 10-156C36-180 84-172 88-138C116-144 122-120 116-96V0H-128Z" fill="${green}"/>
    <rect x="-128" y="-92" width="256" height="16" rx="8" fill="${mix(wood, color.cocoa.light, 0.25)}"/><rect x="-128" y="-40" width="256" height="16" rx="8" fill="${mix(wood, color.cocoa.light, 0.25)}"/>
    ${[-108, -65, -22, 22, 65, 108].map(post).join('')}
    ${[-120, 120].map(x => `${line(`M${x} 0V-440`, mix(wood, color.cocoa.base, 0.4), 13)}<circle cx="${x}" cy="-444" r="13" fill="${color.sun.base}"/>`).join('')}
    <g class="n-washing">${line('M-120-432Q-44-408 0-412Q60-412 120-432', color.snow.base, 5)}
      <g class="n-pants" transform="translate(-50 -384) scale(.86)">${pantsArt(kit)}</g>
      <g class="n-cloth" transform="translate(40 -414)"><path d="M-12 0H14V40C14 52 40 50 38 62C34 74-12 74-12 52Z" fill="${color.lagoon.base}"/><path d="M-12 8H14V18H-12ZM-12 28H14V38H-12Z" fill="${color.snow.base}"/></g>
      ${[-88, -14, 30, 52].map(x => `<rect x="${x - 3}" y="-424" width="7" height="18" rx="3" fill="${color.tangerine.base}"/>`).join('')}</g>
    ${trampoline(kit)}
    ${figure('frog', 50, -90)}<g class="n-gift" transform="translate(50 -150)"></g>`;
};

const trampoline = ({ color }) => `
  ${line('M-92-30L-104 6M92-30L104 6M-40-20L-44 12M40-20L44 12', color.stone.shade, 11)}
  ${blot(0, -28, 116, 24, color.ocean.shade)}${blot(-2, -33, 114, 22, color.ocean.base)}
  <path class="n-mat" d="" fill="${color.ink.light}"/>
  <path d="M-108-40C-90-52-40-55 0-55" stroke="${color.ocean.light}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

const jamJar = ({ color }, x, y, s, tone) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20-40H20Q26-36 26-28V-6Q26 0 18 0H-18Q-26 0-26-6V-28Q-26-36-20-40Z" fill="${tone.base}"/><path d="M26-28V-6Q26 0 18 0H-4Q12-12 12-40H20Q26-36 26-28Z" fill="${tone.shade}"/><rect x="-22" y="-52" width="44" height="14" rx="6" fill="${color.snow.base}"/><rect x="-14" y="-28" width="28" height="17" rx="4" fill="${color.sand.light}"/></g>`;

const PUDDLE = 'M-128 8C-134-8-96-16-70-13C-40-22 20-20 44-15C80-21 136-12 140 6C146 24 116 27 96 28C74 42 28 42 6 35C-24 44-70 40-86 30C-112 30-126 20-128 8Z';
const badger = kit => {
  const { color, mix } = kit;
  const wall = pale(kit, color.sand.base, 0.45), dim = mix(wall, color.sand.shade, 0.4), trim = mix(wall, '#ffffff', 0.65);
  const jam = mix(color.coral.shade, color.berry.shade, 0.55), gloss = mix(color.coral.light, color.berry.light, 0.4), deep = mix(jam, color.ink.base, 0.3);
  const scallops = [-104, -52, 0, 52, 104];
  return `${cut('jam-shop', 'M-126 0V-430C-126-448-118-456-104-456H104C118-456 126-448 126-430V0Z', wall, `
      <path d="M88-460H140V10H88Z" fill="${dim}" opacity=".6"/>${bricks([[-108, -372], [-70, -352], [60, -388], [-10, -40]], dim)}`)}
    <rect x="-138" y="-470" width="276" height="26" rx="13" fill="${mix(color.coral.shade, wall, 0.5)}"/>
    <g transform="translate(0 -338)"><rect x="-82" y="-38" width="164" height="60" rx="18" fill="${trim}"/>${jamJar(kit, -36, 14, 0.8, color.coral)}${jamJar(kit, 0, 14, 0.8, color.tangerine)}${jamJar(kit, 36, 14, 0.8, color.berry)}</g>
    <rect x="-106" y="-232" width="212" height="112" rx="10" fill="${trim}"/><rect x="-94" y="-220" width="188" height="92" rx="6" fill="${mix(color.lagoon.light, '#ffffff', 0.35)}"/>
    ${jamJar(kit, 62, -128, 1, color.berry)}${jamJar(kit, 12, -128, 1.1, color.sun)}
    <path d="M-124-286H124L132-228H-132Z" fill="${trim}"/>
    ${scallops.map((x, i) => `<path d="M${x - 26} -${i === 0 ? 286 : 286}H${x + 26}L${x + 28}-226A27 24 0 0 1 ${x - 28}-226Z" fill="${i % 2 ? '#ffffff' : color.coral.light}"/>`).join('')}
    <path d="M-124-286H124V-274H-125Z" fill="${color.coral.base}" opacity=".35"/>
    <rect x="-118" y="-124" width="236" height="17" rx="8.5" fill="#fff"/>
    <path d="M-52-120C-54-94-62-70-56-40C-54-24-60-6-66 6H-14C-22-10-28-20-26-44C-24-62-32-76-28-120Z" fill="${jam}"/><path d="M-46-112C-48-86-54-64-49-36" stroke="${gloss}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g transform="translate(-62 -152) rotate(-82) scale(1.02)"><path d="M-30-60H30Q40-52 40-40V14Q40 24 30 24H-30Q-40 24-40 14V-40Q-40-52-30-60Z" fill="${mix(color.lagoon.light, '#ffffff', 0.4)}"/><path d="M-26-6C-10-14 16 0 40-8V14Q40 24 30 24H-30Q-40 24-40 14V-2Z" fill="${jam}"/><rect x="-22" y="-26" width="44" height="30" rx="6" fill="${color.sand.light}"/><path d="M0-22C8-24 10-12 0-4C-10-12-8-24 0-22Z" fill="${color.coral.base}"/></g>
    <g class="n-jam">${cut('puddle', PUDDLE, jam, `<path d="M150 0C140 50-60 60-120 22C-40 34 100 30 112-10Z" fill="${deep}" opacity=".55"/>`)}
      <path d="M-104 0C-86-8-60-9-40-9" stroke="${gloss}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-22-10H-14" stroke="${gloss}" stroke-width="7" stroke-linecap="round"/>
      ${[[-88, 14, -20], [-34, 22, 14], [118, 8, 30]].map(([x, y, r], i) => `<g class="n-berry${i}" transform="translate(${x} ${y}) rotate(${r})"><path d="M0 11C-11 4-14-7-8-11C-4-14-2-11 0-11C2-11 4-14 8-11C14-7 11 4 0 11Z" fill="${color.coral.base}"/><path d="M-8-11L0-17L8-11L0-7Z" fill="${color.leaf.base}"/></g>`).join('')}</g>
    <g><path d="M20 0L28 30H92L100 0Z" fill="${color.tangerine.shade}"/><path d="M100 0L92 30H64Q80 20 82 0Z" fill="${color.cocoa.light}" opacity=".6"/><rect x="24" y="24" width="72" height="12" rx="6" fill="${color.tangerine.base}"/><path d="M26 34C20 24 10 26 4 34C30 42 80 42 104 34C98 24 88 28 84 33Z" fill="${jam}"/></g>
    ${figure('badger', 60, -92)}<path class="n-string" d="" fill="none" stroke="${jam}" stroke-width="8" stroke-linecap="round"/><g class="n-gift" transform="translate(60 -30)"></g>`;
};

const TILES = { cat, mouse, frog, badger };
export const tileArt = (kit, kind) => TILES[kind](kit);
