// The farm: sky, hills, ground, and the things that stand about.
const wide = 'x="-1500" width="4200"';

export const EARTH = ({ color, mix }) => mix(color.cocoa.light, color.sand.base, 0.5);

export function farmDefs({ color, mix }) {
  return `<linearGradient id="soggy-dog-sky" x2="0" y2="1"><stop class="sky-top" stop-color="${mix('#9AD4F2', color.sand.base, 0.55)}"/><stop class="sky-low" offset="1" stop-color="${color.sand.light}"/></linearGradient>
    <linearGradient id="soggy-dog-beam" x2="0" y2="1"><stop stop-color="${color.sun.light}" stop-opacity="0"/><stop offset="1" stop-color="${color.sun.light}" stop-opacity=".85"/></linearGradient>
    <radialGradient id="soggy-dog-pool"><stop stop-color="#FFF3C4"/><stop offset=".6" stop-color="${color.sun.light}"/><stop offset="1" stop-color="${color.sun.base}"/></radialGradient>
    <linearGradient id="soggy-dog-water" x2="0" y2="1"><stop stop-color="${color.lagoon.light}"/><stop offset="1" stop-color="${color.lagoon.base}"/></linearGradient>
    <clipPath id="soggy-dog-green">${[0, 1, 2, 3].map(i => `<ellipse class="green${i}" rx="0" ry="0"/>`).join('')}</clipPath>`;
}

// Sky, two rows of hills, bare ground; the same ground in green shows through growing holes.
export function backdrop(kit, horizon) {
  const { color, mix } = kit;
  const h = horizon;
  const earth = EARTH(kit);
  const dry = mix(color.sand.base, '#A9C98A', 0.42);
  const spots = [[90, 640, 60], [520, 760, 80], [300, 470, 50], [760, 380, 55], [1120, 720, 70], [40, 980, 80], [560, 1010, 70], [250, 1150, 90], [1010, 380, 40], [-200, 500, 90], [1400, 560, 100]];
  const tufts = [[70, 470], [260, 610], [560, 660], [480, 330], [1150, 400], [80, 780], [620, 790], [330, 1010], [560, 930], [740, 1010], [-90, 700], [1290, 700]];
  return `<rect y="-1500" height="${1500 + h + 20}" ${wide} fill="url(#soggy-dog-sky)"/>
    <path d="M-1500 ${h - 90}Q-900 ${h - 190}-300 ${h - 90}T500 ${h - 120}T1300 ${h - 100}T2700 ${h - 110}V${h + 60}H-1500Z" fill="${mix(dry, color.sand.light, 0.55)}"/>
    <path d="M-1500 ${h - 30}Q-700 ${h - 130} 60 ${h - 50}Q420 ${h - 100} 820 ${h - 40}T2700 ${h - 40}V${h + 60}H-1500Z" fill="${mix(dry, color.sand.light, 0.2)}"/>
    <g opacity=".5" fill="${mix(dry, color.leaf.base, 0.25)}"><path transform="translate(330 ${h - 74})" d="${kit.art.leafy(26, 7)}"/><path transform="translate(372 ${h - 66})" d="${kit.art.leafy(18, 7)}"/><path transform="translate(120 ${h - 62})" d="${kit.art.leafy(20, 7)}"/></g>
    <path d="M-1500 ${h}Q-400 ${h - 16} 600 ${h}T2700 ${h}V2700H-1500Z" fill="${earth}"/>
    <path d="M-1500 ${h}Q-400 ${h - 16} 600 ${h}T2700 ${h}V${h + 26}Q1500 ${h + 6} 600 ${h + 22}T-1500 ${h + 24}Z" fill="${mix(earth, color.cocoa.light, 0.4)}"/>
    <g fill="${mix(earth, color.sand.base, 0.3)}">${spots.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.32}"/>`).join('')}</g>
    <g fill="none" stroke="${mix(earth, color.cocoa.light, 0.65)}" stroke-width="5" stroke-linecap="round">${tufts.map(([x, y]) => `<path d="M${x} ${y}q14 7 26-1q10 8 24 2"/>`).join('')}</g>
    <g clip-path="url(#soggy-dog-green)"><path d="M-1500 ${h}Q-400 ${h - 16} 600 ${h}T2700 ${h}V2700H-1500Z" fill="${color.lime.light}"/>
      <path d="M-1500 ${h}Q-400 ${h - 16} 600 ${h}T2700 ${h}V${h + 26}Q1500 ${h + 6} 600 ${h + 22}T-1500 ${h + 24}Z" fill="${mix(color.lime.light, color.leaf.light, 0.8)}"/>
      <g fill="${mix(color.lime.light, color.leaf.light, 0.55)}">${spots.map(([x, y, r]) => `<ellipse cx="${x + 30}" cy="${y - 12}" rx="${r * 1.3}" ry="${r * 0.42}"/>`).join('')}</g>
      <g fill="none" stroke="${mix(color.lime.base, color.leaf.light, 0.5)}" stroke-width="6" stroke-linecap="round">${tufts.map(([x, y]) => `<path d="M${x} ${y}l-8-18M${x + 10} ${y}l2-24M${x + 20} ${y}l12-17"/>`).join('')}</g></g>`;
}

export const barnArt = ({ color, mix }) => {
  const red = mix(color.coral.base, color.sand.base, 0.22), dark = mix(color.coral.shade, color.sand.base, 0.2), trim = color.sand.light;
  return `<ellipse cx="6" cy="2" rx="172" ry="16" fill="${color.ink.base}" opacity=".13"/>
    <path d="M-140 0V-116L-96-196L0-232L96-196L140-116V0Z" fill="${red}"/><path d="M60 0V-210L96-196L140-116V0Z" fill="${dark}"/>
    <path d="M-158-108L-106-204L0-244L106-204L158-108" fill="none" stroke="${mix(color.cocoa.base, color.sand.base, 0.25)}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-158-112L-106-208L0-248" fill="none" stroke="${mix(color.cocoa.light, color.sand.base, 0.3)}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="-168" r="27" fill="${trim}"/><circle cx="0" cy="-168" r="19" fill="${mix(color.cocoa.shade, color.ink.base, 0.3)}"/><path d="M0-187V-149M-19-168H19" stroke="${trim}" stroke-width="6"/>
    <rect x="-66" y="-112" width="132" height="112" rx="5" fill="${mix(color.cocoa.shade, color.ink.base, 0.35)}"/>
    <g class="cow" display="none"><path d="M-30 0C-34-44-20-62 0-62C20-62 34-44 30 0Z" fill="#fff"/><path d="M-30-6C-34-40-22-60-4-62C-6-40-14-20-30-6Z" fill="${color.cocoa.shade}"/><ellipse cx="0" cy="-20" rx="24" ry="16" fill="${color.berry.light}"/><circle cx="-8" cy="-20" r="3.5" fill="${color.berry.shade}"/><circle cx="8" cy="-20" r="3.5" fill="${color.berry.shade}"/><circle cx="-11" cy="-44" r="5" fill="${color.ink.base}"/><circle cx="11" cy="-44" r="5" fill="${color.ink.base}"/></g>
    ${[-1, 1].map(s => `<g class="door" data-side="${s}"><rect x="${s < 0 ? -68 : 2}" y="-114" width="66" height="114" rx="4" fill="${s < 0 ? red : dark}" stroke="${trim}" stroke-width="7"/><path d="M${s * 9}-107L${s * 61}-7M${s * 61}-107L${s * 9}-7" stroke="${trim}" stroke-width="7" stroke-linecap="round"/></g>`).join('')}`;
};

// One fence post with its two boards reaching to the next one.
export const postArt = ({ color, mix }, gap) => `<path d="M0-60H${gap}M0-28H${gap}" stroke="${mix(color.snow.shade, color.sand.base, 0.35)}" stroke-width="13"/><path d="M0-63H${gap}M0-31H${gap}" stroke="${mix('#ffffff', color.sand.light, 0.4)}" stroke-width="7"/>
  <path d="M-14 0V-80L0-95L14-80V0Z" fill="${mix(color.snow.shade, color.sand.base, 0.3)}"/><path d="M-14 0V-80L0-95L5-90V0Z" fill="${mix('#ffffff', color.sand.light, 0.3)}"/>`;

export const scarecrowArt = kit => {
  const { color, art, mix } = kit;
  return `<ellipse cx="4" cy="0" rx="46" ry="10" fill="${color.ink.base}" opacity=".14"/>
    <path d="M-7 0V-150H7V0Z" fill="${color.cocoa.base}"/><path d="M1 0V-150H7V0Z" fill="${color.cocoa.shade}"/>
    <g class="top"><path d="M-84-128Q0-142 84-128" stroke="${color.cocoa.base}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M-94-122l-14 12M-92-130l-18 2M-88-138l-12-10M94-122l14 12M92-130l18 2M88-138l12-10" stroke="${color.sand.shade}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-80-146C-50-156-34-158-26-158H26C34-158 50-156 80-146L84-114C62-116 48-116 38-116L42-56C16-48-16-48-42-56L-38-116C-48-116-62-116-84-114Z" fill="${color.ocean.light}"/>
    <path d="M10-158H26C34-158 50-156 80-146L84-114C62-116 48-116 38-116L42-56C32-53 22-51 12-51C20-86 20-126 10-158Z" fill="${mix(color.ocean.light, color.ocean.base, 0.45)}"/>
    <path d="M-28-82h22v22h-22z" fill="${color.sun.base}" transform="rotate(-6 -17 -70)"/><path d="M-26-84l-4 6M-14-86v6M-6-82l5 4M-27-62l-5-3M-8-62l6 2" stroke="${color.ink.light}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-30-54l-6 14M-14-50l-2 14M4-50l2 15M22-52l6 13M36-56l10 11" stroke="${color.sand.shade}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-34-192C-36-214-20-226 0-226C20-226 36-214 34-192C36-168 20-154 0-154C-20-154-36-168-34-192Z" fill="${color.sand.base}"/><path d="M20-222C30-216 35-206 34-192C36-168 20-154 0-154C-6-154-12-155-16-158C10-160 26-184 20-222Z" fill="${color.sand.shade}" opacity=".7"/>
    <path d="M-20-156Q0-146 20-156L26-144Q0-134-26-144Z" fill="${color.coral.base}"/>
    <g class="sc-face"><circle cx="-12" cy="-194" r="6" fill="${color.ink.base}"/><circle cx="13" cy="-194" r="6" fill="${color.ink.base}"/><path d="M-14-174Q0-164 14-174M-10-177v7M0-174v8M10-177v7" fill="none" stroke="${color.ink.base}" stroke-width="3.5" stroke-linecap="round"/></g>
    <path d="M-7-186L9-186L2-170Z" fill="${color.tangerine.base}" stroke="${color.tangerine.base}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-60-214Q0-196 60-214Q56-226 34-226L26-252Q0-262-26-252L-34-226Q-56-226-60-214Z" fill="${color.sun.shade}"/><path d="M-60-216Q0-202 48-215Q30-224 20-226L14-254Q-10-260-26-252L-34-226Q-56-226-60-216Z" fill="${color.sun.base}"/><path d="M-33-228Q0-218 33-228L31-237Q0-228-31-237Z" fill="${color.coral.base}"/></g>
    <g class="leaves"></g>`;
};

export const henArt = kit => {
  const { color, art } = kit;
  return `<g class="hen-body"><path d="M34-18C52-22 66-40 60-58C48-54 42-60 38-50C34-40 26-34 20-32Z" fill="${color.tangerine.shade}"/>
    <path d="M-46-34C-52-6-28 8 2 8C32 8 48-10 42-34C34-46 10-40-4-48C-20-66-44-60-46-34Z" fill="${color.tangerine.base}"/>
    <path d="M42-34C48-10 32 8 2 8C-8 8-18 6-26 2C10 2 26-14 24-40C32-40 39-38 42-34Z" fill="${color.tangerine.shade}"/>
    <path d="M-8-20C2-28 22-26 28-14C20-2-2-2-8-20Z" fill="${color.tangerine.light}"/>
    <path d="M-40-60C-46-72-36-76-32-68C-32-80-20-80-21-68C-14-76-6-68-14-58Z" fill="${color.coral.base}"/>
    <path d="M-46-38L-62-32L-46-27Z" fill="${color.sun.base}" stroke="${color.sun.base}" stroke-width="4" stroke-linejoin="round"/><path d="M-46-26C-48-14-38-14-39-26Z" fill="${color.coral.base}"/>
    <g class="hen-shut"><path d="M-37-40Q-30-33-23-40" fill="none" stroke="${color.ink.base}" stroke-width="4" stroke-linecap="round"/></g><g class="hen-open" display="none"><circle cx="-30" cy="-41" r="7.5" fill="${color.ink.base}"/><circle cx="-32" cy="-44" r="2.6" fill="#fff"/></g></g>
    <g class="hen-fluff" display="none"><path d="${art.leafy(56, 13)}" transform="translate(0 -26)" fill="${color.tangerine.shade}"/><path d="${art.leafy(52, 13)}" transform="translate(-2 -29)" fill="${color.tangerine.base}"/><path d="M-32-34L-50-28L-32-22Z" fill="${color.sun.base}"/><circle cx="-20" cy="-40" r="10" fill="#fff"/><circle cx="-21" cy="-40" r="6" fill="${color.ink.base}"/><path d="M-4-42Q4-36 12-42" fill="none" stroke="${color.ink.base}" stroke-width="4" stroke-linecap="round"/></g>`;
};

export const bucketArt = ({ color, mix }) => `<ellipse cx="6" cy="0" rx="52" ry="11" fill="${color.ink.base}" opacity=".14"/>
  <g class="tip"><path d="M-44-84C-44-128 44-128 44-84" fill="none" stroke="${color.stone.shade}" stroke-width="6"/>
  <path d="M-46-82H46L35 0H-35Z" fill="${color.stone.base}"/><path d="M16-82H46L35 0H10Z" fill="${color.stone.shade}"/><path d="M-38-74L-30-8" stroke="${color.stone.light}" stroke-width="9" stroke-linecap="round"/>
  <path d="M-42-52Q0-42 42-52M-37-20Q0-11 37-20" fill="none" stroke="${mix(color.stone.shade, color.ink.base, 0.15)}" stroke-width="5"/>
  <ellipse cx="0" cy="-82" rx="46" ry="12" fill="${color.stone.light}"/><ellipse cx="0" cy="-81" rx="38" ry="8" fill="${mix(color.stone.shade, color.ink.base, 0.3)}"/><ellipse class="fill" cx="0" cy="-80" rx="37" ry="7" fill="${color.lagoon.light}" opacity="0"/></g>`;

// --- the three places to dip a dog ---
// The basin and the lip are stretched from code: with a soaked dog in it the pond swells over its brim.
export const pondArt = ({ color, mix }) => `<g class="basin"><path d="M-142 6C-146-44-80-80 4-80C90-80 146-42 142 8C138 58 70 82-8 80C-84 78-138 52-142 6Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.35)}"/>
  <path d="M-128 6C-132-36-74-68 4-68C82-68 132-34 128 8C124 48 62 70-8 68C-78 66-124 44-128 6Z" fill="url(#soggy-dog-water)"/>
  <path d="M-128 6C-130-20-106-42-72-54C-100-32-108-14-104 6C-98 40-40 62 34 64C20 68 6 69-8 68C-78 66-124 44-128 6Z" fill="${color.lagoon.shade}" opacity=".5"/></g>
  <g class="ripples" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M-60-34Q-30-44 4-40"/><path d="M-14 34Q26 42 60 30"/><path d="M-84 8Q-66 2-46 6"/></g>
  <g transform="translate(74 -26)"><path d="M0 0L-30 8C-34-10-14-20 6-18C28-16 36-4 30 6C22 18-6 20-20 14Z" fill="${color.leaf.shade}"/><path d="M0-2L-30 5C-34-12-14-22 6-20C28-18 36-6 30 3C22 14-6 16-20 10Z" fill="${color.leaf.base}"/><g transform="translate(12 -12) scale(.42)"><circle r="14" fill="${color.sun.base}"/>${Array.from({ length: 7 }, (_, i) => `<path transform="rotate(${i * 51})" d="M-8-8C-14-34 14-34 8-8Z" fill="${color.berry.light}"/>`).join('')}<circle r="8" fill="${color.sun.base}"/></g></g>
  <g fill="${color.leaf.shade}"><path d="M-126-20C-134-60-128-90-122-104C-118-84-116-50-116-24Z"/><path d="M-112-28C-112-60-104-84-96-94C-96-74-100-50-104-30Z"/></g><path d="M-127-98C-130-116-114-116-117-98L-119-78H-125Z" fill="${color.cocoa.base}"/>`;
// The water that laps in front of a bathing dog.
export const lipArt = ({ color }) => `<g class="basin"><path d="M-116 6Q-60 40 0 40Q60 40 116 6Q104 52 0 58Q-104 52-116 6Z" fill="${color.lagoon.base}" opacity=".55"/><path d="M-120 2Q-60 38 0 38Q60 38 120 2" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M-80 42Q0 66 80 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>`;

const heapSeeds = [[-70, 8, 70], [-40, 16, 100], [-8, 20, 80], [26, 18, 95], [60, 10, 110], [84, 18, 70], [-94, 22, 95], [-54, -8, 40], [-24, -4, 120], [8, -2, 60], [40, -8, 130], [-38, -26, 80], [-6, -26, 20], [24, -28, 100], [-14, -46, 70], [10, -48, 130], [70, -12, 60], [-78, -8, 120]];
export const seedHeap = ({ color, mix }, seed) => `<path d="M-112 26C-100-4-66-22-46-42C-24-66 20-66 44-42C64-20 98-4 112 26C80 48-80 48-112 26Z" fill="${mix(color.cocoa.base, color.cocoa.shade, 0.5)}"/>${heapSeeds.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.95)">${seed}</g>`).join('')}`;
export const sackArt = ({ color, mix }, open) => `<path d="M-46 22C-62-18-50-60-24-74H22C48-60 62-18 46 22C24 34-24 34-46 22Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.2)}"/>
  <path d="M46 22C62-18 48-60 22-74H8C28-40 26 0 0 29C18 30 36 27 46 22Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.6)}"/>
  <path d="M-34 8C-42-18-36-42-24-54" fill="none" stroke="${color.sand.base}" stroke-width="8" stroke-linecap="round"/>
  <path d="M-10-14L16-18L20 8L-6 12Z" fill="${color.coral.light}"/><path d="M-12-6l-7 1M-10 6l-6 3M18-12l7-2M20 2l7-1M2-18l-1-7M8 12l2 6" stroke="${color.cocoa.base}" stroke-width="3.5" stroke-linecap="round"/>
  ${open ? `<path d="M-30-76C-16-90 16-90 30-76C18-62-18-62-30-76Z" fill="${color.cocoa.shade}"/>` : `<path d="M-22-76C-40-104-22-108-10-100C-4-112 8-112 12-100C26-108 40-100 22-76Z" fill="${mix(color.sand.shade, color.cocoa.light, 0.3)}"/><path d="M-25-76Q0-66 25-76" fill="none" stroke="${color.coral.base}" stroke-width="10" stroke-linecap="round"/><path d="M20-76C40-84 44-66 30-62M20-76C34-60 26-48 18-52" fill="none" stroke="${color.coral.base}" stroke-width="6" stroke-linecap="round"/>`}`;

export const poolArt = ({ color, art }) => `<g class="glare"><path d="${art.starPath(118, 0.86, 16)}" transform="scale(1 .5)" fill="${color.sun.light}" opacity=".8"/><ellipse rx="98" ry="48" fill="url(#soggy-dog-pool)"/><ellipse cx="-10" cy="-6" rx="58" ry="25" fill="#fff" opacity=".55"/></g>`;
export const beamArt = (_, tall) => `<path d="M-96 0L${-60 - tall * 0.12} ${-tall}H${60 - tall * 0.12}L96 0Q0 30-96 0Z" fill="url(#soggy-dog-beam)"/>`;

// The cloud: a fat cushion with a face.
const CLOUD = 'M-92 26C-122 24-122-14-92-18C-90-48-52-58-34-40C-18-66 30-66 42-38C66-50 94-34 92-12C122-8 118 26 92 26Z';
export const cloudArt = kit => {
  const { color, art, mix } = kit;
  return `<path d="${CLOUD}" fill="${mix(color.snow.shade, color.ocean.light, 0.12)}"/><path d="${CLOUD}" transform="translate(-4 -6) scale(.955 .9)" fill="#fff"/>
    <g class="asleep">${art.eyes(-4, -8, 56, 9, { asleep: true })}<path d="M-9 6Q-4 10 1 6" fill="none" stroke="${color.ink.base}" stroke-width="4" stroke-linecap="round"/></g>
    <g class="awake" display="none">${art.eyes(-4, -10, 56, 10, { look: [0, 0.8] })}<ellipse cx="-4" cy="10" rx="7" ry="8" fill="${color.ink.base}"/></g>
    <g class="content" display="none">${art.eyes(-4, -10, 56, 9)}${art.smile(-4, 4, 22)}</g>${art.cheeks(-4, 6, 96, 11)}`;
};
