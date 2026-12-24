// The choir: five cloud llamas, drawn in parts that llama-face.js and llama.js move.
// Heads are drawn round 0,0 (the forehead is at y -48, where the Egg puts its boots).

export const SINGERS = {
  basil: { coat: 'tangerine', head: 1, ear: 0.92, lid: 0.1 },
  fizz: { coat: 'lagoon', head: 0.9, ear: 1.55, lid: 0 },
  otis: { coat: 'grape', head: 1, ear: 1, lid: 0.5 },
  olive: { coat: 'lime', head: 1, ear: 1, lid: 0.06 },
  mabel: { coat: 'berry', head: 1.12, ear: 0.95, lid: 0.3 },
};

export function coatOf({ color, mix }, name) {
  const c = color[SINGERS[name].coat];
  return {
    fur: mix(c.light, c.base, 0.22),
    shade: mix(c.light, c.shade, 0.55),
    light: mix(c.light, '#ffffff', 0.45),
    muzzle: mix(c.light, '#ffffff', 0.72),
    muzzleShade: mix(c.light, '#ffffff', 0.35),
    deep: c.shade,
    cloud: mix(c.light, '#ffffff', 0.42),
    cloudShade: mix(c.base, '#ffffff', 0.38),
    cloudLight: mix(c.light, '#ffffff', 0.72),
  };
}

const EYE = { gap: 50, r: 14.5, y: -9 };
export const eyeSize = EYE;

const ear = (cls, side, c, size) => `<g class="${cls}"><g transform="scale(${side * size} ${size})">
  <path d="M-12 8C-24-10-26-44 0-58C8-62 14-56 11-49C9-38 20-14 13 8Z" fill="${c.shade}"/>
  <path d="M-12 8C-24-10-26-44 0-58C5-60 9-58 7-52C1-42 10-14 6 8Z" fill="${c.fur}"/>
  <path d="M-5 4C-14-10-15-32 0-46C-4-32 6-14 5 4Z" fill="${c.muzzle}"/></g></g>`;

const EXTRAS = {
  basil: (c, kit) => {
    const side = s => `<g class="tache-${s < 0 ? 'l' : 'r'}"><g transform="scale(${s} 1)">
      <path d="M-3-6C10-14 24-12 30-1C40-1 47 8 44 18C41 29 28 30 23 22C10 24-2 15-3-6Z" fill="${kit.color.snow.shade}"/>
      <path d="M-3-7C10-15 23-13 28-3C37-3 43 5 40 13C37 22 27 23 22 16C10 18-2 11-3-7Z" fill="#fff"/></g></g>`;
    return side(-1) + side(1);
  },
  mabel: (c, kit) => {
    const cream = kit.mix(kit.color.berry.light, '#ffffff', 0.72), dip = kit.mix(kit.color.berry.light, '#ffffff', 0.3);
    return `<g class="knot">
      <path d="M-34 8C-46-6-34-20-22-20C-30-34-16-44-8-44C-14-58 0-70 14-68C8-62 8-56 14-50C24-48 26-36 20-28C34-28 44-8 32 8C18 18-20 18-34 8Z" fill="${dip}"/>
      <path d="M-34 6C-44-6-34-19-22-20C-30-33-16-43-8-44C-14-57 0-69 14-68C4-62 2-54 8-48C16-44 16-36 8-30C22-28 28-10 18 4C4 14-22 14-34 6Z" fill="${cream}"/>
      <path d="M-24-17C-10-10 8-13 19-25M-10-42C-2-36 8-39 14-46" stroke="${dip}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
  },
};

// Everything that hangs behind the head but moves with it: ears and Mabel's ruff.
const ruff = (c, kit) => {
  const cream = kit.mix(kit.color.berry.light, '#ffffff', 0.7), dip = kit.mix(kit.color.berry.light, '#ffffff', 0.25);
  const d = 'M-52 40C-76 38-78 64-58 68C-56 86-32 88-24 78C-14 92 14 92 24 78C32 88 56 86 58 68C78 64 76 38 52 40C30 30-30 30-52 40Z';
  return `<g class="ruff"><path d="${d}" fill="${dip}"/><path d="${d}" fill="${cream}" transform="translate(-3 -5) scale(.97 .92)"/>
    <path d="M-36 64C-32 58-24 58-20 64M-6 72C-2 66 6 66 10 72M26 64C30 58 38 58 42 64" stroke="${dip}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
};

export function headSvg(kit, name) {
  const { color, art } = kit;
  const who = SINGERS[name];
  const c = coatOf(kit, name);
  const skull = 'M0-50C29-50 45-34 47-8C48 12 42 26 33 37C22 51-22 51-33 37C-42 26-48 12-47-8C-45-34-29-50 0-50Z';
  const wool = 'M-36-34C-46-46-32-60-20-54C-14-66 10-66 16-55C30-62 46-48 36-34C26-24 14-28 8-25C-2-20-10-24-14-27C-24-22-32-26-36-34Z';
  return `<g transform="scale(${who.head})">
    ${name === 'mabel' ? ruff(c, kit) : ''}
    <g transform="translate(-31 -33)">${ear('ear-l', 1, c, who.ear)}</g>
    <g transform="translate(31 -33)">${ear('ear-r', -1, c, who.ear)}</g>
    <path d="${skull}" fill="${c.shade}"/>
    <path d="${skull}" fill="${c.fur}" transform="translate(-3 -2) scale(.95 .96)"/>
    <path d="M-43-6C-42-28-28-44-8-46C-22-36-32-22-34 0C-35 10-42 8-43-6Z" fill="${c.light}" opacity=".75"/>
    <path class="jaw" d="" fill="${c.muzzleShade}"/>
    <path d="M0-1C23-1 38 9 38 24C38 38 22 44 0 44C-22 44-38 38-38 24C-38 9-23-1 0-1Z" fill="${c.muzzleShade}"/>
    <path d="M-2-1C20-1 34 8 34 21C34 34 18 40-2 40C-24 40-38 35-38 22C-38 9-23-1-2-1Z" fill="${c.muzzle}"/>
    <path class="mouth" d="" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="lick" d="" fill="${color.coral.base}"/>
    ${name === 'mabel' ? `<g class="tooth"><path d="M-1 1V-11Q-1-15 3-15H12Q16-15 16-11V1Z" fill="${c.shade}"/><path d="M1 1V-10Q1-13 4-13H11Q14-13 14-10V1Z" fill="#fff"/></g>` : ''}
    <g class="cheeks">${art.cheeks(0, 15, 68, 10)}</g>
    <path d="M-10 6C-6 3 6 3 10 6C10 12 4 15 0 15C-4 15-10 12-10 6Z" fill="${c.deep}"/>
    <path d="M0 14V21" stroke="${c.deep}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M-7 6C-4 4.500 0 4.500 2 6" stroke="#fff" stroke-width="2.200" stroke-linecap="round" fill="none" opacity=".6"/>
    <g class="open">${art.eyes(0, EYE.y, EYE.gap, EYE.r, { white: true })}
      <path class="lid-l" fill="${c.fur}" stroke="${c.deep}" stroke-width="3.200" stroke-linejoin="round"/>
      <path class="lid-r" fill="${c.fur}" stroke="${c.deep}" stroke-width="3.200" stroke-linejoin="round"/></g>
    <g class="shut">${art.eyes(0, EYE.y + 2, EYE.gap, EYE.r * 0.86, { asleep: true, tint: c.deep })}</g>
    <g class="snore"><circle cx="13" cy="11" r="17" fill="${color.lagoon.light}" opacity=".6"/><circle cx="13" cy="11" r="17" fill="none" stroke="#fff" stroke-width="3"/><path d="M3 7Q5 0 12-1" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>
    <g class="film" display="none"><ellipse cy="14" rx="26" ry="15" fill="${color.lagoon.light}" opacity=".55"/><path d="M-16 8Q-10 3-3 4" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>
    <path d="${wool}" fill="${c.shade}"/>
    <path d="${wool}" fill="${c.light}" transform="translate(-2 -3) scale(.96 .92)"/>
    ${name === 'basil' ? `<g transform="translate(0 18)">${EXTRAS.basil(c, kit)}</g>` : ''}
    ${name === 'mabel' ? `<g transform="translate(0 -50)">${EXTRAS.mabel(c, kit)}</g>` : ''}
  </g>`;
}

const CLOUD = 'M-66 56C-104 60-116 12-84 2C-98-38-54-62-28-46C-10-76 44-74 52-40C88-52 112-14 90 8C116 30 98 62 64 56C44 74 16 74 2 62C-14 76-48 74-66 56Z';

// The body: a cloud with feet, centred on 0,0. The feet reach down when it stands on tiptoe.
export function bodySvg(kit, name) {
  const c = coatOf(kit, name);
  const foot = (cls, x) => `<g class="${cls}" transform="translate(${x} 60)"><path d="M-15-10H15V22C15 28 11 30 6 30H-10C-15 30-17 26-16 22Z" fill="${c.cloudShade}"/>
    <path d="M-16 18H15V24C15 30 12 32 6 32H-10C-16 32-18 28-16 18Z" fill="${c.deep}"/></g>`;
  return `${foot('foot-l', -34)}${foot('foot-r', 36)}
    <path d="${CLOUD}" fill="${c.cloudShade}" transform="translate(4 5)"/>
    <path d="${CLOUD}" fill="${c.cloud}" transform="translate(-2 -2) scale(.985 .97)"/>
    <path d="M-86 0C-96-34-56-56-30-42C-22-54-8-60 6-60C-14-50-22-40-24-30C-44-38-66-26-62-4C-72-8-80-6-86 0Z" fill="${c.cloudLight}"/>
    <path d="M-50 26C-40 40-20 36-20 22M18 34C30 46 50 40 48 24M44-14C54-6 68-12 66-24" fill="none" stroke="${c.cloudShade}" stroke-width="6" stroke-linecap="round"/>`;
}

export const bellSvg = ({ color }) => `<g class="bell"><path d="M-4-20H4V-10H-4Z" fill="${color.sun.shade}"/>
  <path d="M-17 12C-15-2-14-14 0-14C14-14 15-2 17 12Q0 20-17 12Z" fill="${color.sun.shade}"/>
  <path d="M-17 11C-15-2-13-13-1-14C8-12 7 2 8 14Q-6 17-17 11Z" fill="${color.sun.base}"/>
  <path d="M-10 4C-9-3-7-7-3-9" stroke="${color.sun.light}" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle class="clapper" cy="18" r="6" fill="${color.ink.light}"/></g>`;
