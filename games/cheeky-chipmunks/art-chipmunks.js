// Three siblings and little Nub, drawn in parts so the rigs can move them.
// Origin of every chipmunk is the centre of the face; each part has its own origin, listed in FAMILY and NUB.

export const FAMILY = {
  twig: { w: 72, h: 98, cheekX: 74, pitch: 1, name: 'twig' },
  biscuit: { w: 95, h: 84, cheekX: 90, pitch: 0.75, name: 'biscuit' },
  zig: { w: 82, h: 84, cheekX: 82, pitch: 1.35, name: 'zig' },
};
export const CHEEK_R = 66;
export const CHEEK_Y = 22;
export const EYES_Y = -36;
export const MUZZLE_Y = 14;

export function fur({ color: c, mix }, who) {
  const base = {
    twig: c.cocoa.light,
    biscuit: mix(c.cocoa.light, c.tangerine.light, 0.55),
    zig: mix(mix(c.cocoa.base, c.stone.base, 0.3), c.coral.shade, 0.12),
    nub: c.cocoa.base,
  }[who];
  return {
    base,
    shade: mix(base, c.cocoa.shade, 0.38),
    light: mix(base, c.sand.light, 0.36),
    skin: mix(base, c.sand.base, 0.34), // a stretched cheek is paler
    skinShade: mix(base, c.cocoa.base, 0.12),
    stripe: c.cocoa.shade,
    cream: c.sand.light,
    creamShade: mix(c.sand.light, c.sand.shade, 0.45),
  };
}

const headPath = (w, h) => `M0 ${-h}C${w * 0.62} ${-h} ${w * 0.9} ${-h * 0.62} ${w * 0.96} ${-h * 0.08}C${w * 1.05} ${h * 0.52} ${w * 0.68} ${h} 0 ${h}C${-w * 0.68} ${h} ${-w * 1.05} ${h * 0.52} ${-w * 0.96} ${-h * 0.08}C${-w * 0.9} ${-h * 0.62} ${-w * 0.62} ${-h} 0 ${-h}Z`;
const headShade = (w, h) => `M0 ${-h}C${w * 0.62} ${-h} ${w * 0.9} ${-h * 0.62} ${w * 0.96} ${-h * 0.08}C${w * 1.05} ${h * 0.52} ${w * 0.68} ${h} 0 ${h}Q${-w * 0.2} ${h} ${-w * 0.36} ${h * 0.95}C${w * 0.5} ${h * 0.86} ${w * 0.86} ${h * 0.3} ${w * 0.7} ${-h * 0.32}C${w * 0.6} ${-h * 0.72} ${w * 0.3} ${-h * 0.96} 0 ${-h}Z`;

const ear = (f, x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">
  <path d="M${-r} ${r * 0.8}C${-r * 1.3} ${-r * 0.9} ${-r * 0.4} ${-r * 1.3} 0 ${-r * 1.3}S${r * 1.3} ${-r * 0.9} ${r} ${r * 0.8}Z" fill="${x > 0 ? f.shade : f.base}"/>
  <path d="M${-r * 0.55} ${r * 0.8}C${-r * 0.75} ${-r * 0.4} ${-r * 0.3} ${-r * 0.8} 0 ${-r * 0.8}S${r * 0.75} ${-r * 0.4} ${r * 0.55} ${r * 0.8}Z" fill="#E79A8E"/></g>`;

const foldedEar = (f, x, y) => `<g transform="translate(${x} ${y}) rotate(-14)">
  <path d="M-25 24C-31-6-20-23 0-24C20-23 30-6 25 24Z" fill="${f.base}"/>
  <path d="M-26-2C-24-24 2-34 20-20C30-12 28 2 22 8C14 16-2 24-14 28C-22 20-27 10-26-2Z" fill="${f.shade}"/>
  <path d="M-26-5C-22-26 4-34 20-20C28-12 26-2 20 3C10 10-4 18-15 22C-22 14-27 6-26-5Z" fill="${f.light}"/></g>`;

// The chipmunk stripes: one dark line up the middle, a cream mask round each eye, a dark streak behind it.
function mask(f, w, h, { eyeX, eyeY }) {
  const half = side => `<g transform="scale(${side} 1)">
    <path d="M9 ${-h * 0.97}Q19 ${-h} 27 ${-h * 0.9}C38 ${-h * 0.66} ${eyeX + 27} ${eyeY - 20} ${eyeX + 25} ${eyeY + 2}C${eyeX + 23} ${eyeY + 21} ${eyeX + 6} ${eyeY + 24} ${eyeX - 7} ${eyeY + 20}C7 ${eyeY + 14} 6 ${eyeY - 14} 8 ${eyeY - 26}Z" fill="${side > 0 ? f.creamShade : f.cream}"/>
    <path d="M${eyeX + 14} ${eyeY - 4}C${eyeX + 26} ${eyeY - 6} ${w * 0.78} ${eyeY + 2} ${w * 0.97} ${eyeY + h * 0.26}C${w * 0.76} ${eyeY + 16} ${eyeX + 24} ${eyeY + 12} ${eyeX + 13} ${eyeY + 6}Q${eyeX + 10} ${eyeY} ${eyeX + 14} ${eyeY - 4}Z" fill="${f.stripe}"/></g>`;
  return `${half(-1)}${half(1)}<path d="M-7 ${-h * 0.985}Q0 ${-h - 1} 7 ${-h * 0.985}C5 ${-h * 0.75} 4 ${eyeY - 20} 0 ${eyeY - 8}C-4 ${eyeY - 20}-5 ${-h * 0.75}-7 ${-h * 0.985}Z" fill="${f.stripe}"/>`;
}

function head(f, who, w, h, eyes) {
  const ears = {
    twig: ear(f, -w * 0.72, -h * 0.66, 20, -24) + ear(f, w * 0.72, -h * 0.66, 20, 24),
    biscuit: ear(f, -w * 0.62, -h * 0.84, 24, -20) + ear(f, w * 0.62, -h * 0.84, 24, 20),
    zig: foldedEar(f, -w * 0.58, -h * 0.84) + ear(f, w * 0.6, -h * 0.86, 25, 18),
    nub: ear(f, -w * 0.66, -h * 0.72, 16, -26) + ear(f, w * 0.62, -h * 0.76, 16, 22),
  }[who];
  return `${ears}
    <path d="${headPath(w, h)}" fill="${f.base}"/><path d="${headShade(w, h)}" fill="${f.shade}"/>
    ${mask(f, w, h, eyes)}
    <path d="M${-w * 0.84} ${-h * 0.02}Q${-w * 0.86} ${h * 0.34} ${-w * 0.66} ${h * 0.6}" fill="none" stroke="${f.light}" stroke-width="8" stroke-linecap="round"/>`;
}

const EXTRAS = {
  // An oak leaf worn like a beret.
  twig: ({ color: c }) => `<g transform="translate(-2 -92) rotate(-7)">
    <path d="M-4-26Q-8-46 8-54" fill="none" stroke="${c.lime.shade}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-72 14C-78 0-62-10-54-6C-56-24-36-32-26-22C-18-38 18-38 26-22C36-32 56-24 54-6C62-10 78 0 72 14C62 26 46 18 40 12C32 24 14 22 8 14C2 24-14 24-20 14C-30 24-44 20-46 12C-54 22-66 24-72 14Z" fill="${c.lime.base}"/>
    <path d="M26-22C36-32 56-24 54-6C62-10 78 0 72 14C62 26 46 18 40 12C32 24 14 22 8 14C30 8 34-6 26-22Z" fill="${c.lime.shade}"/>
    <path d="M-52 6Q0-14 52 6M-24-4L-32-16M20-5L28-14" fill="none" stroke="${c.lime.light}" stroke-width="5" stroke-linecap="round"/></g>`,
  biscuit: () => '',
  zig: () => '',
};

const NECK = {
  twig: () => '',
  zig: () => '',
  biscuit: ({ color: c }) => `<path d="M20 90Q44 96 40 144Q28 152 14 144Q20 120 8 100Z" fill="${c.coral.shade}"/>
    <path d="M17 126Q28 132 41 126L40 136Q28 142 16 136Z" fill="${c.snow.shade}"/>
     <path d="M-58 66Q0 108 58 66Q74 82 62 98Q0 130-62 98Q-74 82-58 66Z" fill="${c.coral.base}"/>
    <path d="M58 66Q74 82 62 98Q34 112 0 114Q34 102 44 75Z" fill="${c.coral.shade}"/>
    <path d="M-48 83L-54 97M-24 92L-28 107M2 96V111M27 92L32 106M49 82L56 96" stroke="${c.coral.light}" stroke-width="6" stroke-linecap="round"/>`,
};

export function body(kit, who) {
  const f = fur(kit, who);
  const { w, h } = FAMILY[who];
  const wide = who === 'biscuit' ? 1.16 : who === 'twig' ? 0.92 : 1;
  return `<g class="${who}">
    <ellipse cx="2" cy="136" rx="${72 * wide}" ry="11" fill="${kit.color.ink.base}" opacity=".18"/>
    <g transform="scale(${wide} 1)">
      <path d="M-36 48C-64 78-70 116-48 130Q0 142 48 130C70 116 64 78 36 48Z" fill="${f.base}"/>
      <path d="M36 48C64 78 70 116 48 130Q24 138-6 137C38 122 44 88 18 48Z" fill="${f.shade}"/>
      <path d="M-26 70C-42 92-40 122-24 130Q0 136 24 130C40 122 42 92 26 70Z" fill="${f.cream}"/>
    </g>
    ${[-1, 1].map(s => `<g transform="translate(${s * 34 * wide} 132)"><ellipse rx="25" ry="12" fill="${s < 0 ? f.base : f.shade}"/><path d="M-7-7V-1M7-7V-1" stroke="${f.stripe}" stroke-width="3.5" stroke-linecap="round"/></g>`).join('')}
    ${NECK[who](kit)}
    ${head(f, who, w, h, { eyeX: 26, eyeY: EYES_Y })}
    ${EXTRAS[who](kit)}</g>`;
}

export function tail(kit, who) {
  const f = fur(kit, who);
  if (who === 'twig') {
    const reed = 'M34 2C4-34-4-90 0-150S10-220 0-248';
    return `<g fill="none" stroke-linecap="round"><path d="${reed}" stroke="${f.shade}" stroke-width="32"/>
      <path d="${reed}" stroke="${f.base}" stroke-width="24" transform="translate(-3 -1)"/><path d="${reed}" stroke="${f.stripe}" stroke-width="8" transform="translate(-2 0)"/>
      <path d="M1-254L3-240" stroke="${f.cream}" stroke-width="22" transform="translate(-2 0)"/></g>`;
  }
  if (who === 'biscuit') {
    return `<circle cx="0" cy="-22" r="42" fill="${f.shade}"/><circle cx="-3" cy="-25" r="37" fill="${f.base}"/>
      <path d="M-32-40Q-12-54 8-48M-36-20Q-14-34 4-30" fill="none" stroke="${f.stripe}" stroke-width="7" stroke-linecap="round"/>
      <path d="M-28-2Q-14-14 0-12" fill="none" stroke="${f.cream}" stroke-width="7" stroke-linecap="round"/>`;
  }
  const bolt = 'M46 0L-2-66L22-146L-8-200L24-240L6-272';
  return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${bolt}" stroke="${f.shade}" stroke-width="36"/>
    <path d="${bolt}" stroke="${f.base}" stroke-width="26" transform="translate(-3 -2)"/><path d="${bolt}" stroke="${f.stripe}" stroke-width="8" transform="translate(-2 0)"/>
    <path d="M6-274L8-262" stroke="${f.cream}" stroke-width="22" transform="translate(-2 -4)"/></g>`;
}
export const TAIL_AT = { twig: { x: -84, y: 112 }, biscuit: { x: -72, y: 124 }, zig: { x: -76, y: 118 } };

// A stubby arm hanging down from its shoulder at 0,0.
export function arm(kit, who, side) {
  const f = fur(kit, who);
  const tone = side < 0 ? f.base : f.shade;
  return `<g class="arm"><path d="M0 0V34" stroke="${tone}" stroke-width="24" stroke-linecap="round"/>
    <circle cx="0" cy="40" r="15" fill="${side < 0 ? f.light : f.base}"/>
    <path d="M-5 46V53M5 46V53" stroke="${f.shade}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}

// The pouch, a rubber balloon. `.pic` is what shows when the skin is thin, `.lump` when it is tight.
export function cheek(kit, who) {
  const f = fur(kit, who);
  const shine = kit.mix(f.skin, '#ffffff', 0.62);
  return `<g class="skin"><circle r="${CHEEK_R}" fill="${f.skinShade}"/>
      <path d="M-61-13A62 62 0 0 1 49-38C56 4 30 44-27 56A62 62 0 0 1-61-13Z" fill="${f.skin}"/>
      <ellipse cx="22" cy="34" rx="22" ry="14" fill="${kit.color.coral.base}" opacity=".3"/>
      <path d="M-46-18Q-40-42-16-48" fill="none" stroke="${shine}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="-2" cy="-50" r="4.5" fill="${shine}"/></g>
    <g class="pic" opacity="0"><circle r="55" fill="${shine}"/><g class="inside" transform="translate(-1 0) scale(.62)"></g></g>
    <g class="lump" opacity="0"></g>`;
}

// --- faces ---
const teeth = (f, c, gap) => gap
  ? `<path d="M-12 0H-2V13Q-7 17-12 13Z" fill="${c.snow.base}"/><path d="M6 0H13V9Q10 12 6 9Z" fill="${c.snow.base}"/>`
  : `<path d="M-11 0H11V12Q9 17 1 15H-1Q-9 17-11 12Z" fill="${c.snow.base}"/><path d="M0 1V14" stroke="${c.snow.shade}" stroke-width="3"/>`;

// Mouth poses, drawn with the nose at 0,-14 and the lips around 0,6. `.jaw` is what stretches.
export function muzzle(kit, who, pose = 'grin') {
  const { color: c } = kit;
  const f = fur(kit, who);
  const s = who === 'nub' ? 0.8 : 1;
  const grin = teeth(f, c, who === 'zig');
  const lip = d => `<path d="${d}" fill="none" stroke="${f.stripe}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pads = `<path d="M0-16C20-22 34-10 34 4C34 20 18 26 0 22C-18 26-34 20-34 4C-34-10-20-22 0-16Z" fill="${f.cream}"/>`;
  const hole = d => `<path d="${d}" fill="${c.ink.shade}"/>`;
  const jaw = {
    grin: `${pads}<g transform="translate(0 8)">${grin}</g>${lip('M-18 3Q-9 12 0 6Q9 12 18 3')}`,
    open: `<path d="M-30 0C-34 44-18 56 0 56S34 44 30 0Z" fill="${f.cream}"/>${pads}${hole('M-21 4Q0-4 21 4C25 34 14 46 0 46S-25 34-21 4Z')}
      <path d="M-13 30Q0 18 13 30Q15 60 0 62Q-15 60-13 30Z" fill="${c.coral.base}"/><path d="M0 32V50" stroke="${c.coral.shade}" stroke-width="4" stroke-linecap="round"/><g transform="translate(0 1) scale(.9 .8)">${grin}</g>`,
    gape: `<path d="M-32-2C-40 50-20 62 0 62S40 50 32-2Z" fill="${f.cream}"/>${pads}${hole('M-24 4Q0-6 24 4C31 38 16 54 0 54S-31 38-24 4Z')}
      <path d="M-15 40Q0 28 15 40Q10 53 0 53Q-10 53-15 40Z" fill="${c.coral.base}"/><g transform="translate(0 1) scale(.9 .7)">${grin}</g>`,
    pursed: `${pads}<path d="M-9 3Q0-4 9 3Q16 9 9 16Q0 23-9 16Q-16 9-9 3Z" fill="${c.coral.light}"/>${hole('M-4 6Q0 3 4 6Q7 10 4 13Q0 16-4 13Q-7 10-4 6Z')}
      ${lip('M-16 2L-20-2M-17 14L-22 17M16 2L20-2M17 14L22 17')}`,
    raspberry: `${pads}<g class="tongue"><path d="M-12 8Q0 2 12 8Q18 34 12 42Q0 50-12 42Q-18 34-12 8Z" fill="${c.coral.base}"/><path d="M0 14V34" stroke="${c.coral.shade}" stroke-width="4" stroke-linecap="round"/></g>${lip('M-20 4Q0 14 20 4')}`,
    mmf: `${pads}${lip('M-17 8Q-11 2-6 8T6 8T17 8')}<path d="M-26-2Q-30 6-25 13M26-2Q30 6 25 13" fill="none" stroke="${f.creamShade}" stroke-width="5" stroke-linecap="round"/>`,
    oh: `${pads}${hole('M-9 4Q0-3 9 4Q13 14 8 20Q0 26-8 20Q-13 14-9 4Z')}`,
    laugh: `${pads}${hole('M-22 2Q0 10 22 2Q22 32 0 33Q-22 32-22 2Z')}<path d="M-12 25Q0 16 12 25Q8 32 0 32Q-8 32-12 25Z" fill="${c.coral.base}"/><g transform="translate(0 6) scale(.9 .7)">${grin}</g>`,
  }[pose];
  return `<g transform="scale(${s})"><g class="jaw">${jaw}</g>
    <path d="M-12-20Q0-27 12-20Q13-10 0-5Q-13-10-12-20Z" fill="${c.cocoa.shade}"/><path d="M-6-19Q-2-22 2-21" fill="none" stroke="${c.cocoa.light}" stroke-width="4" stroke-linecap="round"/></g>`;
}

// gap: distance between the eyes. Moods are named after the feeling.
export function eyes({ art, color: c }, gap, r, mood = 'open') {
  const each = (dx, look, size = r) => art.eyes(-gap / 2 + dx, 0, 0, size, { look: [look, 0.5] }) + art.eyes(gap / 2 - dx, 0, 0, size, { look: [-look, 0.5] });
  switch (mood) {
    case 'happy': return art.eyes(0, 0, gap, r, { happy: true });
    case 'asleep': return art.eyes(0, 0, gap, r, { asleep: true });
    case 'wide': return art.eyes(0, -2, gap, r * 1.36);
    case 'half': return art.eyes(0, 0, gap, r, { lid: 0.45 });
    case 'crossed': return each(r * 0.7, 1, r * 1.1);
    case 'shut': return [-1, 1].map(s => `<path transform="translate(${(s * gap) / 2} 0) scale(${s} 1)" d="M${r} ${-r * 0.8}L${-r * 0.8} 0L${r} ${r * 0.8}" fill="none" stroke="${c.ink.base}" stroke-width="${r * 0.5}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    default: return art.eyes(0, 0, gap, r);
  }
}

// --- Nub ---
export const NUB = {
  w: 62, h: 62, r0: 85, rMax: 150,
  eyes: { x: 0, y: -14, gap: 44, r: 10 },
  mouth: { x: -4, y: 22 },
  // The cheek grows sideways first, then back over the face, so it never leaves the screen.
  cheekAt: r => ({ x: Math.min(55 + 0.65 * r, 265 - r), y: -0.25 * r }),
  slide: r => Math.max(0, Math.min(26, (r - 85) * 0.45)),
  lean: r => 6 + (r - 85) * 0.2,
};

const TUFT = 'M-15-54C-26-70-24-84-16-92C-14-82-10-78-5-76C-6-90 0-100 9-104C8-94 11-86 14-80C18-86 24-88 29-87C24-78 22-66 15-54Z';

export function nubBody(kit) {
  const f = fur(kit, 'nub');
  const { w, h } = NUB;
  return `<g class="nub"><ellipse cx="4" cy="104" rx="52" ry="9" fill="${kit.color.ink.base}" opacity=".18"/>
    <path d="M-26 40C-42 62-42 88-30 98Q0 106 30 98C42 88 42 62 26 40Z" fill="${f.base}"/>
    <path d="M26 40C42 62 42 88 30 98Q14 103-4 102C22 90 28 66 10 40Z" fill="${f.shade}"/>
    <path d="M-17 58C-26 74-24 90-14 98Q0 101 14 98C24 90 26 74 17 58Z" fill="${f.cream}"/>
    <ellipse cx="-22" cy="100" rx="19" ry="9.5" fill="${f.base}"/><ellipse cx="22" cy="100" rx="19" ry="9.5" fill="${f.shade}"/>
    <path d="M-28 95V99M-17 95V99M17 95V99M28 95V99" stroke="${f.stripe}" stroke-width="3" stroke-linecap="round"/>
    <path d="${TUFT}" fill="${f.stripe}"/><path d="M-15-54C-26-70-24-84-16-92C-14-82-10-78-5-76Q-8-64-4-54Z" fill="${f.base}"/>
    ${head(f, 'nub', w, h, { eyeX: 22, eyeY: NUB.eyes.y })}
    <circle cx="-40" cy="16" r="4.5" fill="${f.stripe}"/></g>`;
}

export const nubTail = kit => {
  const f = fur(kit, 'nub');
  return `<path d="M20 8C-14 8-34-14-28-38C-24-54-8-58 0-48C2-26 14-10 34-6Z" fill="${f.shade}"/><path d="M12 4C-14 0-28-16-24-36C-20-48-10-50-4-44C-2-24 8-10 24-6Z" fill="${f.base}"/><path d="M8-2C-8-12-14-24-14-38" fill="none" stroke="${f.stripe}" stroke-width="6" stroke-linecap="round"/>`;
};

// Drawn at radius 100 and scaled. The light inside is a separate layer whose opacity is the glow.
export function nubCheek(kit) {
  const f = fur(kit, 'nub');
  const { color: c, mix } = kit;
  const shine = mix(c.sand.light, '#ffffff', 0.4);
  return `<g class="rays" opacity="0" pointer-events="none">${[-16, 24, 64, 104, 144, 184].map(a => `<path transform="rotate(${a})" d="M-12-94L-22-170Q0-186 22-170L12-94Z" fill="${c.sun.light}"/>`).join('')}</g>
    <circle r="100" fill="${f.skinShade}"/>
    <path d="M-92-20A94 94 0 0 1 74-58C84 6 46 66-40 85A94 94 0 0 1-92-20Z" fill="${f.skin}"/>
    <g class="glow" opacity=".3"><circle r="99" fill="url(#cheeky-chipmunks-core)"/></g>
    <ellipse cx="34" cy="52" rx="30" ry="19" fill="${c.coral.base}" opacity=".32"/>
    <path d="M-70-28Q-60-64-24-73" fill="none" stroke="${shine}" stroke-width="13" stroke-linecap="round" opacity=".85"/><circle cx="-2" cy="-77" r="6.5" fill="${shine}" opacity=".85"/>`;
}
export const nubDefs = ({ color: c }) => `
  <radialGradient id="cheeky-chipmunks-core"><stop stop-color="#FFF6D2"/><stop offset=".3" stop-color="${c.sun.light}"/><stop offset=".62" stop-color="${c.sun.base}"/><stop offset="1" stop-color="${c.sun.base}" stop-opacity="0"/></radialGradient>
  <radialGradient id="cheeky-chipmunks-halo"><stop stop-color="${c.sun.light}" stop-opacity=".95"/><stop offset=".45" stop-color="${c.sun.base}" stop-opacity=".42"/><stop offset="1" stop-color="${c.sun.base}" stop-opacity="0"/></radialGradient>`;

// A mitten that is far too big for its owner. Its palm is at 0,0 and the thumb points inwards.
export function mitten(kit, side) {
  const { color: c, mix } = kit;
  const back = mix(c.cocoa.shade, c.cocoa.base, 0.35);
  return `<g transform="scale(${side} 1)"><path d="M-33-6C-35-28-16-37 2-36C18-35 26-26 29-15C40-20 48-6 41 6C38 13 32 16 27 17C20 31 8 36-4 35C-24 34-32 16-33-6Z" fill="${c.cocoa.shade}"/>
    <path d="M-31-6C-33-26-16-35 0-34C12-33 20-28 24-20C10-20-2-12-6 2C-10 16-18 22-26 14Q-30 6-31-6Z" fill="${back}"/>
    <path d="M-12-30Q-14-20-12-14M4-31Q3-22 6-16" fill="none" stroke="${c.cocoa.shade}" stroke-width="4" stroke-linecap="round"/></g>`;
}

// After the sun has left: a loose, empty flap of skin.
export const saggyCheek = kit => {
  const f = fur(kit, 'nub');
  return `<path d="M-14-24C14-30 34-10 36 18C38 48 22 66 8 58C-6 52-2 34-10 22Q-24-4-14-24Z" fill="${f.skinShade}"/>
    <path d="M-12-20C10-24 26-8 27 14C28 38 18 50 8 48C0 44 2 30-6 18Q-18-4-12-20Z" fill="${f.skin}"/>
    <path d="M10-8Q18 10 15 30" fill="none" stroke="${f.skinShade}" stroke-width="5" stroke-linecap="round"/>`;
};
