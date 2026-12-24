// The baby llama out of the Egg: three coats, and five things it brings home from round the world.

const coats = ({ color, mix }) => ({
  spotty: { fur: '#ffffff', shade: mix(color.ocean.light, '#ffffff', 0.42), mark: mix(color.tangerine.light, color.tangerine.base, 0.35), inner: mix(color.tangerine.light, '#ffffff', 0.3), nose: color.tangerine.shade },
  stripy: { fur: '#ffffff', shade: mix(color.grape.light, '#ffffff', 0.42), mark: mix(color.grape.light, color.grape.base, 0.3), inner: mix(color.grape.light, '#ffffff', 0.4), nose: color.grape.shade },
  tiny: { fur: mix(color.sand.light, color.sun.light, 0.35), shade: color.sand.shade, mark: mix(color.coral.light, color.coral.base, 0.45), inner: mix(color.coral.light, '#ffffff', 0.45), nose: color.cocoa.base },
});
export const babyCoat = (kit, name) => coats(kit)[name];

export const babyEar = c => `
  <path d="M-10 6C-20-10-20-36 0-48C7-51 12-46 9-40C8-31 16-12 10 6Z" fill="${c.shade}"/>
  <path d="M-10 6C-20-10-20-36 0-48C4-50 7-48 6-43C1-34 8-12 5 6Z" fill="${c.fur}"/>
  <path d="M-4 3C-11-9-12-26 0-37C-3-26 5-11 4 3Z" fill="${c.inner}"/>`;

export const pompom = c => `
  <path d="M-28 6C-38-8-26-26-12-24C-6-36 14-34 18-22C32-20 36-2 26 8C24 24 6 30-4 24C-18 28-30 18-28 6Z" fill="${c.shade}"/>
  <path d="M-28 5C-37-8-26-25-12-24C-6-34 11-33 15-21C26-19 29-3 20 5C17 18 4 23-5 18C-17 22-28 15-28 5Z" fill="${c.fur}"/>
  <path d="M-16-2C-14-10-6-10-3-4M2-14C6-18 12-15 12-9" fill="none" stroke="${c.shade}" stroke-width="4" stroke-linecap="round"/>`;

export const boot = ({ color }, x = 0, y = 0) => `<g transform="translate(${x} ${y})">
  <path d="M-15-2Q-15-6-11-6H11Q15-6 15-2V14C27 15 37 21 38 31C38 36 36 38 32 38H-11Q-16 38-16 33Z" fill="${color.sun.shade}"/>
  <path d="M-15-2Q-15-6-11-6H6C10 4 7 16 12 20C22 20 30 24 32 31H-16Z" fill="${color.sun.base}"/>
  <path d="M-17 31H38C39 37 37 40 32 40H-12Q-18 40-17 31Z" fill="${color.tangerine.base}"/>
  <path d="M-9 1V15" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>`;

const SPOTS = [[-36, -2, 12, 10], [30, 6, 14, 11], [-4, 20, 11, 8], [6, -24, 10, 8]];

// Its own small cloud, its body on it, and the yellow boots.
export function babyBodySvg(kit, name) {
  const c = babyCoat(kit, name);
  const { color } = kit;
  const wool = 'M-52 26C-74 24-74-6-54-10C-58-34-28-44-14-34C0-48 32-42 36-24C60-26 70 6 50 18C48 34 24 38 12 30C-4 40-40 40-52 26Z';
  const marks = {
    stripy: '<path d="M-44-20C-34-6-34 12-44 26M-12-34C-2-12-2 12-12 32M22-34C32-12 32 10 22 30" fill="none" stroke-width="9" stroke-linecap="round" stroke="currentColor"/>',
    spotty: SPOTS.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="currentColor"/>`).join(''),
    tiny: '<path d="M-54 14L-36-4L-18 14L0-4L18 14L36-4L50 8" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor"/>',
  }[name];
  return `${boot(kit, -34, 26)}${boot(kit, 20, 26)}
    <g class="tail" transform="translate(78 -10)">${pompom(c)}</g>
    <path d="${wool}" fill="${c.shade}" transform="translate(4 5)"/><path d="${wool}" fill="${c.fur}"/>
    <g style="color:${c.mark}">${marks}</g>
    <path d="M-48-2C-52-20-34-30-22-24C-32-20-40-12-48-2Z" fill="${kit.mix(c.fur, '#ffffff', 0.6)}"/>`;
}

export function babyHeadSvg(kit, name) {
  const c = babyCoat(kit, name);
  const { color, art } = kit;
  const skull = 'M0-48C30-48 47-30 48-4C49 26 32 44 0 44C-32 44-49 26-48-4C-47-30-30-48 0-48Z';
  const mark = name === 'spotty' ? `<path d="M10-42C30-44 46-26 45-6C40 6 20 6 14-8C10-20 4-34 10-42Z" fill="${c.mark}"/>`
    : name === 'stripy' ? `<path d="M-20-44C-14-36-14-30-18-24M0-47V-27M20-44C14-36 14-30 18-24" stroke="${c.mark}" stroke-width="8" stroke-linecap="round" fill="none"/>`
      : `<path d="M-13-45C-4-48 6-48 13-45C8-30 9-12 22 8H-24C-11-12-8-30-13-45Z" fill="#fff"/>`;
  const tuft = 'M-18-40C-30-46-24-62-14-58C-14-74 6-74 6-62C16-72 30-60 20-50C24-42 14-36 6-40C0-34-12-34-18-40Z';
  return `<g transform="translate(-32 -30)"><g class="ear-l">${babyEar(c)}</g></g>
    <g transform="translate(32 -30)"><g class="ear-r"><g transform="scale(-1 1)">${babyEar(c)}</g></g></g>
    <path d="${skull}" fill="${c.shade}"/><path d="${skull}" fill="${c.fur}" transform="translate(-3 -2) scale(.95 .96)"/>${mark}
    <path class="jaw" d="" fill="${c.shade}"/>
    <ellipse cx="-1" cy="22" rx="29" ry="18" fill="${kit.mix(c.inner, '#ffffff', 0.55)}"/>
    <path class="mouth" d="" stroke-linecap="round"/><path class="lick" d="" fill="${color.coral.base}"/>
    <g class="teeth" fill="#fff" stroke="${c.shade}" stroke-width="1.500"><rect x="-8" y="0" width="7.500" height="8" rx="2"/><rect x=".5" y="0" width="7.500" height="8" rx="2"/></g>
    ${art.cheeks(0, 14, 68, 10)}
    <path d="M-8 12C-4 9 4 9 8 12C8 17 3 19 0 19C-3 19-8 17-8 12Z" fill="${c.nose}"/>
    <g class="open">${art.eyes(0, -8, 48, 13)}</g>
    <g class="happy" display="none">${art.eyes(0, -8, 48, 13, { happy: true })}</g>
    <path d="${tuft}" fill="${c.shade}"/><path d="${tuft}" fill="${kit.mix(c.fur, '#ffffff', 0.4)}" transform="translate(-2 -3) scale(.94 .92)"/>
    <g class="hat"></g>`;
}

// --- what it wears when it comes back ---
export const SOUVENIRS = {
  fish: ({ color, art, mix }) => ({
    front: `<g transform="translate(0 -90)">
      <path d="M-30-42C-62-28-66 26-30 44H30C66 26 62-28 30-42Z" fill="${mix(color.ocean.light, '#ffffff', 0.62)}"/>
      <path d="M-51-12Q-34-20-17-12T17-12T51-12C58 12 50 34 30 44H-30C-50 34-58 12-51-12Z" fill="${color.ocean.light}"/>
      <path d="M22 44H30C50 34 58 12 51-12C46-14 42-15 38-15C44 8 40 30 22 44Z" fill="${mix(color.ocean.light, color.ocean.base, 0.45)}"/>
      <g class="swim"><path d="M16 8C32-8 42-6 40 8C42 22 32 24 16 12Z" fill="${color.tangerine.shade}"/>
        <path d="M-28 10C-22-12 12-14 22 10C12 32-22 30-28 10Z" fill="${color.tangerine.base}"/>
        <path d="M2-7C11-2 13 18 4 26C-3 18-4 2 2-7Z" fill="${color.sun.light}"/>
        ${art.eyes(-13, 6, 0, 6.5)}<path d="M-22 15Q-16 21-10 16" stroke="${color.ink.base}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <path d="M-42-6C-44 8-40 22-32 30" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>
      <path d="M-36-50H36Q42-50 42-44T36-38H-36Q-42-38-42-44T-36-50Z" fill="${mix(color.ocean.light, '#ffffff', 0.3)}"/><path d="M-32-46H6" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  }),
  // Upside down on its head: the ears stick out of the leg holes.
  pants: ({ color, mix }) => {
    const cloth = mix(color.lagoon.light, '#ffffff', 0.35);
    const cut = 'M-55-20L-51-40C-38-42-28-54-26-76H26C28-54 38-42 51-40L55-20Q0-4-55-20Z';
    return {
      front: `<g transform="translate(0 -14)"><path d="${cut}" fill="${color.lagoon.base}"/>
        <path d="M-55-20L-51-40C-38-42-28-54-26-76H12C14-54 20-36 34-15Q-8-6-55-20Z" fill="${cloth}"/>
        <path d="M-51-40C-38-42-28-54-26-76M51-40C38-42 28-54 26-76" fill="none" stroke="${color.coral.base}" stroke-width="7" stroke-linecap="round"/>
        <g fill="${color.coral.base}"><circle cx="-8" cy="-62" r="6.500"/><circle cx="10" cy="-52" r="6.500"/><circle cx="-14" cy="-44" r="6.500"/><circle cx="-36" cy="-30" r="6"/><circle cx="4" cy="-30" r="6"/><circle cx="32" cy="-34" r="6"/></g>
        <path d="M-57-24Q0-8 57-24L55-10Q0 6-55-10Z" fill="${color.coral.base}"/><path d="M-54-20Q-30-13-6-13" stroke="${color.coral.light}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`,
      earsOut: true,
    };
  },
  chick: ({ color, art }) => ({
    front: `<g transform="translate(0 -54)">
      <g class="chick"><path d="M-24 2C-28-34-12-48 2-48C18-48 30-32 26 2Z" fill="${color.sun.shade}"/><path d="M-24 2C-28-34-12-48 0-48C14-48 22-30 18 2Z" fill="${color.sun.base}"/>
        <path d="M-2-48C-6-58 2-62 4-56C8-62 14-56 8-48Z" fill="${color.sun.base}"/>
        <g class="chick-open" display="none">${art.eyes(0, -24, 20, 5.5)}</g><g class="chick-shut">${art.eyes(0, -23, 20, 5.5, { asleep: true })}</g>
        <path d="M-6-18H6L0-10Z" fill="${color.tangerine.base}"/></g>
      <path d="M-50-6C-30 6 30 6 50-6C52 16 34 28 0 28C-34 28-52 16-50-6Z" fill="${color.cocoa.base}"/>
      <path d="M-54-4C-30 8 30 8 54-6M-48 8C-20 20 20 18 46 6M-36 20C-10 26 20 26 34 18M-40-2L-16 22M-6 4L14 26M42-2L18 20" stroke="${color.cocoa.light}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`,
  }),
  penguin: ({ color, art }) => ({
    front: `<g transform="translate(0 -92)">
      <g class="wave"><path d="M26-6C44-16 56-32 52-42C42-40 26-26 20-14Z" fill="${color.ink.base}"/></g>
      <path d="M-28 6C-44 14-46 28-40 34C-32 30-26 22-24 14Z" fill="${color.ink.base}"/>
      <path d="M-30 44C-38 4-30-46 0-46C30-46 38 4 30 44Z" fill="${color.ink.shade}"/><path d="M-30 44C-38 4-30-46-2-46C20-46 26 4 20 44Z" fill="${color.ink.light}"/>
      <path d="M-20 44C-26 16-22-8-22-18C-22-30-4-30 0-20C4-30 22-30 22-18C22-8 26 16 20 44Z" fill="#fff"/>
      ${art.eyes(0, -16, 20, 5.5)}<path d="M-8-8H8L0 3Z" fill="${color.tangerine.base}"/>
      <path d="M-30 40Q-16 30-4 44H-30ZM30 40Q16 30 4 44H30Z" fill="${color.tangerine.base}"/></g>`,
  }),
  sock: ({ color, mix }) => ({
    front: '',
    // drawn on the ear itself, from its root upwards
    ear: `<path d="M-15 2C-22-18-20-44-14-60C-10-76 6-92 26-92C40-90 42-74 30-68C18-64 14-54 16-40C18-24 20-10 15 2Z" fill="${mix(color.coral.light, '#ffffff', 0.45)}"/>
      <path d="M-18-12L18-14L17-26L-20-26ZM-19-40L15-42L17-54L-16-54ZM-11-68L12-60C16-64 20-67 24-69L2-84C-4-80-8-74-11-68Z" fill="${color.coral.base}"/>
      <path d="M-17 4H17Q21 4 21-1T17-8H-17Q-21-8-21-2T-17 4Z" fill="${color.coral.shade}"/>`,
  }),
};
