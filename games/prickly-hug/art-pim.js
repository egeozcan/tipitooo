// Pim the potted cactus, drawn around 0,0: body from y -205 to 130, pot down to 220, arms out to x 250.
// The arms are drawn once, for his right hand (our left), and mirrored.

// Where the middle of a skewered piece hangs, and the note its hook sings: two on the left arm, two on the right.
export const HOOKS = [
  { x: -178, y: -112, note: 'C4' },
  { x: -178, y: 135, note: 'E4' },
  { x: 178, y: -112, note: 'G4' },
  { x: 178, y: 135, note: 'A4' },
];
export const POT_BASE = 220;

const spike = (x, y, angle, len = 30, w = 13) =>
  `<path class="spike" transform="translate(${x} ${y}) rotate(${angle})" d="M${-w / 2} 4C${-w / 3}-${len * 0.4} -2-${len * 0.8} 0-${len}C2-${len * 0.8} ${w / 3}-${len * 0.4} ${w / 2} 4Z"/>`;

const SPIKES = {
  armL: [[-108, -2, 4, 36], [-216, -8, -20, 44], [-240, 6, -52, 44], [-248, 34, -92, 42], [-236, 60, -130, 44], [-206, 73, -166, 42], [-112, 62, 176, 36]],
  headL: [[-98, -136, -72], [-101, -104, -84], [-101, -72, -92], [-100, -42, -100]],
  headR: [[98, -136, 72], [101, -104, 84], [101, -72, 92], [100, -42, 100]],
  frontL: [[-60, 14, -30], [-28, 44, 8], [-66, 78, -22], [-24, 104, 10]],
  frontR: [[52, 6, 24], [22, 34, -10], [64, 66, 26], [28, 92, -6]],
};
const spikes = ({ color }, name, group = name) =>
  `<g class="spikes sp-${group}" fill="${color.sand.light}" stroke="${color.sand.shade}" stroke-width="2.5" stroke-linejoin="round">${SPIKES[name].map(s => spike(...s)).join('')}</g>`;

function hook({ color }, d, glint, name) {
  return `<g class="hook ${name}"><path d="${d}" fill="${color.sand.base}" stroke="${color.cocoa.light}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${glint}" fill="none" stroke="${color.sand.light}" stroke-width="7" stroke-linecap="round"/></g>`;
}

const ARM = 'M-60-6H-128C-146-6-156-12-162-22C-169-35-191-33-194-17C-195-10-198-14-206-13C-236-10-252 8-252 31C-252 59-232 78-202 78C-176 78-160 66-132 66H-60Z';

function arm(kit, side) {
  const { leaf } = kit.color;
  return `
  <g class="arm arm${side}">
    <g ${side === 'R' ? 'transform="scale(-1 1)"' : ''}>
      ${hook(kit, 'M-150-4C-150-60-196-70-184-154C-168-96-128-70-126-4Z', 'M-143-16C-146-58-180-76-181-118', 'hook-up')}
      ${hook(kit, 'M-126 62C-126 130-150 176-176 176C-204 176-196 130-184 93C-186 140-178 156-172 154C-156 150-150 110-150 62Z', 'M-140 80C-144 128-158 164-176 165C-188 164-190 146-188 128', 'hook-down')}
      ${spikes(kit, 'armL', `arm${side}`)}
      <path d="${ARM}" fill="${leaf.shade}"/>
      <path d="M-60-6H-128C-146-6-156-12-162-22C-169-35-191-33-194-17C-195-10-198-14-206-13C-236-10-252 8-252 31C-252 46-242 58-228 60C-196 64-176 48-150 47C-120 46-90 50-60 52Z" fill="${leaf.base}"/>
      <path d="M-70 8H-126C-150 8-160 0-172-4C-202-10-234 4-237 24C-220 10-196 14-178 19C-146 26-104 22-70 22Z" fill="${leaf.light}" opacity=".6"/>
      <path d="M-188 40Q-176 34-166 22" fill="none" stroke="${leaf.shade}" stroke-width="6" stroke-linecap="round"/>
    </g>
    ${HOOKS.filter(h => (h.x < 0) === (side === 'L')).map(h => `<g class="anchor" transform="translate(${h.x} ${h.y})"></g>`).join('')}
  </g>`;
}

const pot = ({ color }) => {
  const { tangerine, sun, cocoa } = color;
  return `
    <ellipse cx="0" cy="124" rx="98" ry="14" fill="${cocoa.shade}"/>
    <path d="M-97 140H97L78 208C75 217 68 222 58 222H-58C-68 222-75 217-78 208Z" fill="${tangerine.base}"/>
    <path d="M36 140H97L78 208C75 217 68 222 58 222H12C32 204 40 170 36 140Z" fill="${tangerine.shade}"/>
    <path d="M-84 172L-66 188L-48 172L-30 188L-12 172L6 188L24 172L42 188L60 172L84 190" fill="none" stroke="${sun.light}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="-112" y="118" width="224" height="36" rx="16" fill="${tangerine.shade}"/>
    <path d="M-96 118H96C107 118 112 126 110 133C108 143 100 146 92 146H-96C-106 146-112 141-112 134C-112 125-105 118-96 118Z" fill="${tangerine.base}"/>
    <path d="M-94 124H20" stroke="${tangerine.light}" stroke-width="8" stroke-linecap="round"/>`;
};

const body = ({ color }) => {
  const { leaf } = color;
  return `
    <path d="M-92 128C-97 80-99 20-99-50V-100C-99-168-58-206 0-206C58-206 99-168 99-100V-50C99 20 97 80 92 128Z" fill="${leaf.shade}"/>
    <path d="M-92 128C-97 80-99 20-99-50V-100C-99-168-58-206 0-206C46-206 76-174 76-108V-40C76 26 72 84 62 128Z" fill="${leaf.base}"/>
    <g fill="${leaf.light}" opacity=".32">
      <path d="M-66 128C-72 60-74-20-70-110C-68-146-58-170-44-184C-50-120-52 20-46 128Z"/>
      <path d="M-12 128C-16 40-16-90-10-200H12C16-90 16 40 12 128Z"/>
      <path d="M44 128C50 20 50-110 42-178C56-160 64-140 66-108C70-20 68 60 62 128Z"/>
    </g>
    <path d="M-86-52C-90-110-84-150-62-176C-54-180-50-172-56-162C-70-136-72-100-70-52C-72-40-84-40-86-52Z" fill="${leaf.light}" opacity=".75"/>`;
};

// A pilot's cap with fleece trim and goggles pushed up, worn crooked.
const cap = kit => {
  const { cocoa, sand, lagoon, stone } = kit.color;
  const lens = x => `<g transform="translate(${x} -212)"><circle r="25" fill="${stone.base}"/><circle r="19" fill="${lagoon.light}"/><path d="M-13 6A15 15 0 0 1 6-13L10-9A19 19 0 0 0-9 11Z" fill="#fff" opacity=".85"/></g>`;
  return `
  <g class="cap" transform="rotate(-9 0 -180)">
    <path d="M-103-158C-108-232-62-272 0-272C62-272 108-232 103-158C60-174-60-174-103-158Z" fill="${cocoa.shade}"/>
    <path d="M-103-158C-108-232-62-272 0-272C48-272 82-240 78-168C30-174-60-172-103-158Z" fill="${cocoa.base}"/>
    <path d="M-86-182C-88-226-60-254-24-260C-14-262-14-250-24-247C-54-238-70-218-70-186C-72-174-84-172-86-182Z" fill="${cocoa.light}" opacity=".7"/>
    <path d="M-102-204C-40-222 40-222 94-207L95-192C40-206-40-206-104-190Z" fill="${cocoa.shade}"/>
    ${lens(-29)}${lens(29)}<path d="M-8-212Q0-220 8-212" stroke="${stone.base}" stroke-width="9" fill="none"/>
    <path d="M-110-164C-112-178-98-186-88-180C-80-190-64-190-58-182C-48-192-32-190-28-182C-18-192-2-192 4-183C14-192 30-190 34-182C44-191 60-188 64-180C74-188 88-184 90-178C102-184 114-174 110-162C112-150 98-142 88-150C78-142 66-144 60-152C50-144 36-146 30-154C20-146 4-146 0-154C-10-146-26-146-30-154C-40-145-54-146-60-152C-68-143-80-143-88-150C-98-142-112-150-110-164Z" fill="${sand.light}"/>
    <path d="M110-162C112-150 98-142 88-150C78-142 66-144 60-152C50-144 36-146 30-154C20-146 4-146 0-154C-10-146-26-146-30-154C-40-145-54-146-60-152C-68-143-80-143-88-150C-98-142-112-150-110-164C-86-154-62-158-46-163C10-168 74-166 110-162Z" fill="${sand.base}"/>
  </g>`;
};

// Fleece ear flaps: rolled up small under the cap until the coat is finished, then they unroll
// (roll 0 to 1) into fat woolly sausages over the last prickles.
export const flap = ({ color }, side, roll) => {
  const { sand } = color;
  const x = (side === 'R' ? 1 : -1) * (96 + 12 * roll);
  const tufts = [0, 1, 2, 3].map(i => ({ y: -150 + i * 33 * roll, r: 24 + 9 * roll - (i === 3 ? 2 : 0) }));
  const wool = (fill, dx, dy, k) => tufts.map(t => `<ellipse cx="${x + dx}" cy="${t.y + dy}" rx="${t.r * k}" ry="${t.r * 0.8 * k}" fill="${fill}"/>`).join('');
  const twirls = tufts.slice(1).map((t, i) => `M${x - 14 + (i % 2) * 12} ${t.y - 6}q8 10 17 1`).join('');
  return `${wool(sand.shade, 2, 5, 1)}${wool(sand.light, -2, -2, 0.95)}
    <path d="${twirls}" fill="none" stroke="${sand.base}" stroke-width="5" stroke-linecap="round" opacity="${roll}"/>`;
};

const bud = ({ color }) => `
  <g class="bud" transform="translate(62 -232)"><g class="bud-turn" transform="rotate(35) scale(1.25)">
    <path d="M-5 6C-6-10-5-18 0-28C5-18 7-10 6 6Z" fill="${color.leaf.shade}"/>
    <path d="M0-66C10-60 12-50 10-42C4-34-4-34-10-42C-12-50-9-60 0-66Z" fill="${color.berry.base}"/>
    <path d="M-17-34C-20-48-10-58-4-62C0-50 0-40 0-20C-10-18-16-24-17-34Z" fill="${color.leaf.base}"/>
    <path d="M17-34C20-48 10-58 4-62C-1-50-2-38 0-20C10-18 16-24 17-34Z" fill="${color.leaf.shade}"/>
    <path d="M-12-36C-13-44-9-50-6-53" fill="none" stroke="${color.leaf.light}" stroke-width="5" stroke-linecap="round"/>
  </g></g>`;

export const pimSvg = kit => `
  <g class="lean">
    <g class="figure">
      ${bud(kit)}
      ${arm(kit, 'L')}${arm(kit, 'R')}
      <g>${spikes(kit, 'headL')}${spikes(kit, 'headR')}</g>
      ${body(kit)}
      ${spikes(kit, 'frontL')}${spikes(kit, 'frontR')}
      ${pot(kit)}
      <g class="coat"></g>
      <g class="face"></g>
      <g class="flapL">${flap(kit, 'L', 0)}</g><g class="flapR">${flap(kit, 'R', 0)}</g>
      ${cap(kit)}
      <g class="stuck"></g><g class="stuck-armL"></g><g class="stuck-armR"></g>
    </g>
  </g>`;

// ---- faces ----

const EYES = [0, -118, 88];
const line = ({ color }, d, w = 9) => `<path d="${d}" fill="none" stroke="${color.ink.base}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const brows = (kit, lift, tilt = 0) => `<path d="M-58 ${-146 - lift + tilt}Q-46 ${-154 - lift} -32 ${-150 - lift - tilt}M58 ${-146 - lift + tilt}Q46 ${-154 - lift} 32 ${-150 - lift - tilt}" fill="none" stroke="${kit.color.leaf.shade}" stroke-width="8" stroke-linecap="round"/>`;
const mouths = {
  beam: ({ color }) => `<path d="M-38-92Q0-80 38-92Q38-46 0-46Q-38-46-38-92Z" fill="${color.ink.shade}"/><path d="M-24-57Q0-78 24-57Q13-46 0-46Q-13-46-24-57Z" fill="${color.coral.base}"/>`,
  grin: kit => line(kit, 'M-30-88Q0-56 30-88'),
  smile: kit => line(kit, 'M-20-84Q0-66 20-84'),
  gasp: ({ color }) => `<ellipse cx="0" cy="-72" rx="19" ry="23" fill="${color.ink.shade}"/><ellipse cx="0" cy="-58" rx="11" ry="7" fill="${color.coral.base}"/>`,
  oh: ({ color }) => `<ellipse cx="0" cy="-74" rx="13" ry="15" fill="${color.ink.shade}"/>`,
  whistle: ({ color }) => `<ellipse cx="14" cy="-78" rx="9" ry="10" fill="${color.ink.shade}"/><path d="M-6-78Q0-74 4-78" stroke="${color.leaf.shade}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  serious: kit => line(kit, 'M-20-74H20'),
  tight: kit => line(kit, 'M-24-78L-14-83L-5-76L5-83L14-76L24-82', 8),
};
const cheeks = ({ color, mix }, r = 18) => [-1, 1].map(s => `<ellipse cx="${s * 60}" cy="-86" rx="${r}" ry="${r * 0.7}" fill="${mix(color.coral.light, color.coral.base, 0.15)}" opacity=".8"/>`).join('');
const look = (kit, opts, r = 18) => kit.art.eyes(...EYES, r, opts);

const FACES = {
  beaming: kit => cheeks(kit) + look(kit, {}) + mouths.beam(kit),
  joy: kit => cheeks(kit, 22) + look(kit, { happy: true }, 19) + mouths.beam(kit),
  glad: kit => cheeks(kit) + look(kit, {}) + mouths.grin(kit),
  gasp: kit => cheeks(kit, 22) + brows(kit, 6) + look(kit, {}, 25) + mouths.gasp(kit),
  bliss: kit => cheeks(kit, 23) + look(kit, { asleep: true }) + mouths.grin(kit),
  serious: kit => cheeks(kit, 16) + brows(kit, -4, -5) + look(kit, { look: [0, 0.6] }, 17) + mouths.serious(kit),
  sheepish: kit => cheeks(kit, 22) + brows(kit, 2, 4) + look(kit, { look: [0, 0.9] }, 16) + mouths.tight(kit),
  oh: kit => cheeks(kit, 17) + brows(kit, 4) + look(kit, {}, 21) + mouths.oh(kit),
  innocent: kit => cheeks(kit) + brows(kit, 4) + look(kit, { look: [0.7, -0.9] }) + mouths.whistle(kit),
  hopeful: kit => cheeks(kit, 21) + brows(kit, 5, 4) + look(kit, {}, 21) + mouths.smile(kit),
  squeezed: kit => cheeks(kit, 21) + line(kit, 'M-62-130L-34-118L-62-106M62-130L34-118L62-106', 9) + mouths.tight(kit),
};
export const pimFace = (kit, name) => FACES[name](kit);
