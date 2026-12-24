// The farm: a quiet backdrop, a barn and an apple tree that hold the line, and the hens' house for the finale.

const ID = 'laundry-goats';

export const sceneryDefs = ({ color, mix }) => {
  const { lagoon, ocean, sun, snow } = color;
  return `<linearGradient id="${ID}-sky" x2="0" y2="1"><stop offset=".36" stop-color="${mix(lagoon.light, ocean.light, 0.4)}"/><stop offset=".6" stop-color="${mix(sun.light, snow.base, 0.5)}"/></linearGradient>`;
};

export function backdrop(kit) {
  const { color, mix, art } = kit;
  const { lime, leaf, snow, sun } = color;
  const h = kit.pos(470, 700);
  const cloud = (x, y, w) => `<g transform="translate(${x} ${y})" opacity=".75">${art.cloud(w)}</g>`;
  const grass = mix(leaf.light, lime.light, 0.5);
  const farHill = mix(lime.light, snow.base, 0.55);
  const nearHill = mix(mix(leaf.light, lime.light, 0.35), snow.base, 0.3);
  const tuft = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-22 0Q-20-14-28-22Q-14-20-10-6Q-8-24 0-32Q6-22 8-6Q14-18 26-20Q18-10 20 0Z"/>`;
  const petal = mix(snow.base, grass, 0.25);
  const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-26M0-8Q12-16 16-8" stroke="${mix(grass, leaf.base, 0.55)}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="translate(0 -32)" fill="${petal}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-10" rx="7" ry="9" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="${mix(sun.base, grass, 0.2)}"/></g></g>`;
  // On a tall phone there is a lot of meadow below the goats.
  const meadow = [[70, 1268, 1.3], [128, 1300, 1], [690, 1262, 1.1], [745, 1306, 1.4], [330, 1330, 1.1], [410, 1372, 1.5], [560, 1380, 1], [200, 1392, 1.2], [-70, 1100, 1.3], [872, 1150, 1.2]];
  const verge = [[-190, 742, 1.3], [-120, 790, 1], [1330, 740, 1.2], [1410, 700, 1], [-240, 620, 0.9]];
  return `
    <rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#${ID}-sky)"/>
    ${kit.pos(cloud(330, 60, 250) + cloud(820, 90, 200) + cloud(-190, 210, 260) + cloud(1400, 300, 230), cloud(230, 40, 240) + cloud(560, 330, 210) + cloud(270, -180, 260) + cloud(660, -110, 180))}
    <path d="M-1500 ${h - 20}Q-900 ${h - 190}-420 ${h - 70}T260 ${h - 90}Q520 ${h - 170} 800 ${h - 70}T1420 ${h - 110}T2700 ${h - 30}V2700H-1500Z" fill="${farHill}"/>
    <path d="M-1500 ${h - 10}Q-700 ${h - 90}-140 ${h - 30}Q160 ${h - 86} 470 ${h - 20}Q820 ${h - 80} 1100 ${h - 24}T1900 ${h - 40}T2700 ${h}V2700H-1500Z" fill="${nearHill}"/>
    <path d="M-1500 ${h + 14}Q-400 ${h - 22} 400 ${h + 8}T2700 ${h}V2700H-1500Z" fill="${grass}"/>
    <path d="M-1500 ${h + 14}Q-400 ${h - 22} 400 ${h + 8}T2700 ${h}V${h + 26}Q1500 ${h + 34} 400 ${h + 34}T-1500 ${h + 40}Z" fill="${mix(grass, sun.light, 0.35)}"/>
    <path d="M-1500 ${h + 316}Q-300 ${h + 276} 400 ${h + 306}T2700 ${h + 290}V2700H-1500Z" fill="${mix(grass, leaf.base, 0.28)}"/>
    <g fill="${mix(grass, leaf.base, 0.3)}">${kit.pos(
      tuft(420, 560, 1) + tuft(790, 600, 0.9) + tuft(1300, 640, 1.2) + tuft(-140, 660, 1.2) + tuft(640, 540, 0.7),
      tuft(330, 790, 1) + tuft(620, 760, 0.8) + tuft(110, 870, 0.9) + tuft(720, 1050, 1.1) + tuft(60, 1130, 1.1) + tuft(270, 1290, 1.4) + tuft(610, 1330, 1.3))}</g>
    ${kit.pos(verge, meadow).map(f => flower(...f)).join('')}`;
}

const BARN = { wall: 520 };

// Origin: the foot of the barn's right-hand corner. h: height of the wall. doorAt: middle of the half-door.
export function barnSvg({ color, mix }, { h, doorAt, hooks }) {
  const { coral, sand, snow, cocoa, stone, sun, ink } = color;
  const faded = c => mix(c, sand.base, 0.55);
  const wall = faded(coral.base);
  const dark = mix(wall, coral.shade, 0.3);
  const trim = mix(snow.base, sand.light, 0.5);
  const door = 88;
  const boards = Array.from({ length: 8 }, (_, i) => `M${-50 - i * 60} 0V${-h}`).join('');
  return `<ellipse cx="-200" cy="2" rx="270" ry="20" fill="${ink.base}" opacity=".12"/>
    <path d="M${-BARN.wall} 6V${-h}H0V6Z" fill="${wall}"/><path d="${boards}" stroke="${dark}" stroke-width="4" opacity=".5"/>
    <path d="M-16 6V${-h}H0V6Z" fill="${trim}"/><path d="M-5 6V${-h}H0V6Z" fill="${ink.base}" opacity=".12"/>
    <path d="M-${BARN.wall} ${-h + 34}H0V${-h}H-${BARN.wall}Z" fill="${ink.base}" opacity=".12"/>
    <path d="M${-BARN.wall / 2} ${-h - 300}L-130 ${-h - 170}L30 ${-h + 10}Q36 ${-h + 24} 20 ${-h + 24}H${-BARN.wall - 40}V${-h - 170}Z" fill="${mix(cocoa.light, sand.base, 0.35)}"/>
    <path d="M${-BARN.wall / 2} ${-h - 300}L-130 ${-h - 170}L30 ${-h + 10}Q36 ${-h + 24} 20 ${-h + 24}L4 ${-h + 10}L-144 ${-h - 152}L${-BARN.wall / 2} ${-h - 268}Z" fill="${trim}"/>
    <g transform="translate(${doorAt} 0)">
      <rect x="${-door / 2 - 9}" y="-232" width="${door + 18}" height="238" rx="8" fill="${trim}"/>
      <rect x="${-door / 2}" y="-222" width="${door}" height="222" fill="${mix(cocoa.shade, ink.base, 0.3)}"/>
      <g class="hay" fill="${sun.base}"><path d="M${-door / 2}-104Q-30-150-10-128Q4-160 20-126Q36-140 ${door / 2}-104Z"/></g>
      <g transform="translate(${-door / 2} 0)"><g class="top-door"><rect y="-222" width="${door}" height="112" fill="${dark}"/><path d="M8-214H${door - 8}V-118H8ZM8-214L${door - 8}-118" fill="none" stroke="${trim}" stroke-width="9" stroke-linejoin="round"/></g></g>
      <rect x="${-door / 2}" y="-106" width="${door}" height="108" fill="${dark}"/><path d="M${-door / 2 + 8}-98H${door / 2 - 8}V-6H${-door / 2 + 8}ZM${-door / 2 + 8}-6L${door / 2 - 8}-98" fill="none" stroke="${trim}" stroke-width="9" stroke-linejoin="round"/>
    </g>
    ${hooks.map(([x, y]) => `<path d="M-2 ${y - 16}H${x - 4}Q${x + 10} ${y - 14} ${x + 8} ${y}Q${x + 4} ${y + 10} ${x - 6} ${y + 4}" fill="none" stroke="${stone.shade}" stroke-width="8" stroke-linecap="round"/>`).join('')}`;
}

// Origin: the foot of the trunk. grips: heights where the rope holds on; with two, the rope runs over two wheels.
export function treeSvg({ color, mix, art }, { h, grips, crown }) {
  const { cocoa, sand, leaf, lime, coral } = color;
  const bark = mix(cocoa.light, sand.base, 0.3);
  const barkDark = mix(bark, cocoa.base, 0.4);
  const green = mix(leaf.light, lime.light, 0.25);
  const greenDark = mix(green, leaf.base, 0.4);
  const apple = ([x, y], i) => `<g class="apple" data-i="${i}" transform="translate(${x} ${y})">${appleSvg({ color, mix })}</g>`;
  const wheel = y => `<g transform="translate(2 ${y})"><circle r="25" fill="${cocoa.base}"/><circle r="21" cx="-2" cy="-2" fill="${cocoa.light}"/><path d="M-16-2H12M-2-16V12" stroke="${cocoa.base}" stroke-width="5"/><circle cx="-2" cy="-2" r="6" fill="${sand.shade}"/></g>`;
  const r = 190;
  return `<ellipse cx="50" cy="4" rx="130" ry="20" fill="${color.ink.base}" opacity=".12"/>
    <path d="M-18 6Q-2-20 0-80L-6 ${-h}H96L88-80Q92-24 116 6Q50 18-18 6Z" fill="${bark}"/>
    <path d="M52 8L60-80L54 ${-h}H96L88-80Q92-24 116 6Q86 12 52 8Z" fill="${barkDark}" opacity=".65"/>
    <path d="M18-120Q26-150 18-190M34-60Q40-90 34-110" stroke="${barkDark}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g transform="translate(${crown[0]} ${crown[1]})"><g class="crown"><path d="${art.leafy(r, 9)}" fill="${greenDark}"/><path d="${art.leafy(r * 0.9, 9)}" fill="${green}" transform="translate(-12 -14)"/>
      <path d="${art.leafy(56, 6)}" fill="${mix(green, '#ffffff', 0.35)}" opacity=".7" transform="translate(-74 -76)"/>
      ${[[-120, 60], [-58, 104], [30, 62], [-30, -20], [92, 100], [70, -60]].map(apple).join('')}</g></g>
    ${grips.length > 1 ? `<path d="M24 ${grips[0]}V${grips[1]}" stroke="${mix(color.sand.shade, color.cocoa.light, 0.4)}" stroke-width="8"/>${grips.map(wheel).join('')}`
      : `<path d="M-4 ${grips[0] - 8}Q44 ${grips[0] + 8} 94 ${grips[0] - 8}M-4 ${grips[0] + 6}Q44 ${grips[0] + 22} 92 ${grips[0] + 6}" stroke="${mix(color.sand.shade, color.cocoa.light, 0.4)}" stroke-width="9" fill="none" stroke-linecap="round"/>`}`;
}

export const appleSvg = ({ color, mix }) => `<path d="M0-17C-10-26-26-18-25 0C-24 16-10 26 0 21C10 26 24 16 25 0C26-18 10-26 0-17Z" fill="${mix(color.coral.base, color.sand.base, 0.12)}"/>
  <path d="M10-21C24-20 26-6 25 0C24 16 10 26 0 21C16 14 20-6 10-21Z" fill="${color.coral.shade}" opacity=".5"/><ellipse cx="-11" cy="-7" rx="5" ry="8" fill="#fff" opacity=".5"/>
  <path d="M0-16Q0-26 6-32" stroke="${color.cocoa.base}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M5-27Q16-36 24-27Q14-20 5-27Z" fill="${color.leaf.base}"/>`;

// Origin: middle of the floor. w, h: the wall; the roof sits on top.
export function houseSvg({ color, mix }, { w, h }) {
  const { cocoa, sand, sun, ink, stone } = color;
  const wood = mix(cocoa.light, sand.base, 0.5);
  const woodDark = mix(wood, cocoa.base, 0.3);
  const boards = Array.from({ length: Math.floor(h / 46) }, (_, i) => `M${-w / 2} ${-h + 46 + i * 46}H${w / 2}`).join('');
  const wheel = x => `<g transform="translate(${x} 10)"><g class="wheel"><circle r="46" fill="${cocoa.base}"/><circle r="35" fill="${mix(cocoa.light, sand.base, 0.25)}"/><path d="M-35 0H35M0-35V35M-25-25L25 25M-25 25L25-25" stroke="${cocoa.base}" stroke-width="8"/><circle r="11" fill="${stone.shade}"/></g></g>`;
  return `<ellipse cy="52" rx="${w * 0.54}" ry="20" fill="${ink.base}" opacity=".14"/>
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h + 14}" rx="10" fill="${wood}"/><path d="${boards}" stroke="${woodDark}" stroke-width="5" opacity=".7"/>
    <path d="M${w / 2 - 44} ${-h}H${w / 2}V14H${w / 2 - 60}Z" fill="${woodDark}" opacity=".5"/>
    <path d="M${-w / 2} ${-h}H${w / 2}V${-h + 34}H${-w / 2}Z" fill="${ink.base}" opacity=".14"/>
    ${wheel(-w * 0.4)}${wheel(w * 0.4)}
    <g class="roof"><g transform="translate(0 ${-h - 6}) scale(1 -1)">${strawTuft(w - 10, -14, [sun.shade, sun.base])}</g>
      <path d="M${-w / 2 - 40} ${-h + 10}Q${-w / 2 - 20} ${-h - 80} ${-w / 2 + 40} ${-h - 90}H${w / 2 - 40}Q${w / 2 + 20} ${-h - 80} ${w / 2 + 40} ${-h + 10}Q0 ${-h - 4} ${-w / 2 - 40} ${-h + 10}Z" fill="${mix(color.coral.base, sand.base, 0.45)}"/>
      <path d="M${w / 2 - 140} ${-h - 90}H${w / 2 - 40}Q${w / 2 + 20} ${-h - 80} ${w / 2 + 40} ${-h + 10}Q${w / 2 - 40} ${-h + 3} ${w / 2 - 110} ${-h + 2}Z" fill="${color.coral.shade}" opacity=".35"/>
      <path d="M${-w / 2 + 40} ${-h - 90}H${w / 2 - 60}" stroke="${mix(color.coral.light, '#ffffff', 0.35)}" stroke-width="12" stroke-linecap="round"/>
      <g transform="translate(0 ${-h - 44})"><path d="M0-34C20-34 32-2 28 14C24 30-24 30-28 14C-32-2-20-34 0-34Z" fill="${sand.light}"/><path d="M10-32C24-26 32 0 28 14C25 28-8 30-20 24C16 22 22-6 10-32Z" fill="${sand.shade}" opacity=".6"/></g></g>`;
}

const strawTuft = (w, y, colors) => {
  const n = Math.round(w / 13);
  const blade = (i, k) => {
    const x = -w / 2 + 10 + ((w - 20) * i) / (n - 1);
    return `M${x.toFixed(0)} ${y + 12}Q${(x + 5 * Math.sin(i * 2.1 + k)).toFixed(0)} ${y - 8} ${(x + 15 * Math.sin(i * 1.7 + k * 3)).toFixed(0)} ${(y - 22 - 9 * Math.sin(i * 2.9 + k)).toFixed(0)}`;
  };
  return colors.map((c, k) => `<path d="${Array.from({ length: n }, (_, i) => blade(i, k)).join('')}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`).join('');
};

// A straw nest box in two halves, so that a goat can sit between them. Origin: middle of its floor.
export function nestBack({ color, mix }, { w, h }) {
  const { cocoa, ink, sun } = color;
  return `<g class="nest"><path d="M${-w / 2} 0L${-w / 2 - 8} ${-h}Q0 ${-h - 16} ${w / 2 + 8} ${-h}L${w / 2} 0Z" fill="${cocoa.base}"/>
    <path d="M${-w / 2 + 16} 0L${-w / 2 + 10} ${-h + 16}Q0 ${-h + 2} ${w / 2 - 10} ${-h + 16}L${w / 2 - 16} 0Z" fill="${mix(cocoa.shade, ink.base, 0.3)}"/>
    ${strawTuft(w - 24, -h * 0.36, [sun.shade, sun.base])}</g>`;
}
export function nestFront({ color, mix }, { w, h }) {
  const { cocoa, sand, sun, ink } = color;
  const wood = mix(cocoa.light, sand.base, 0.15);
  const lip = h * 0.36;
  return `<g class="nest"><ellipse cy="4" rx="${w * 0.56}" ry="14" fill="${ink.base}" opacity=".15"/>
    ${strawTuft(w - 6, -lip + 2, [sun.shade, sun.base, sun.light])}
    <path d="M${-w / 2 - 8} ${-lip + 4}Q0 ${-lip - 6} ${w / 2 + 8} ${-lip + 4}L${w / 2} 4Q0 12 ${-w / 2} 4Z" fill="${wood}"/>
    <path d="M${w / 2 - 40} ${-lip}L${w / 2 + 8} ${-lip + 4}L${w / 2} 4Q${w / 2 - 30} 8 ${w / 2 - 70} 8Z" fill="${cocoa.base}" opacity=".35"/>
    <path d="M${-w / 2 - 3} ${-lip / 2 + 4}Q0 ${-lip / 2 - 2} ${w / 2 + 3} ${-lip / 2 + 4}" stroke="${mix(wood, cocoa.base, 0.4)}" stroke-width="5" fill="none"/>
    <path d="M${-w / 2 - 8} ${-lip + 5}Q0 ${-lip - 5} ${w / 2 - 40} ${-lip}" stroke="${mix(wood, '#ffffff', 0.4)}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
