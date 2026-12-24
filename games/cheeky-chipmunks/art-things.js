// The eight party things. Each fills a 130 x 130 box and stands on y 62.
// Told apart by outline alone: with `flat` every shape takes one colour, which is
// the lump a thing makes under a chipmunk's skin.

const UMBRELLA_SCALLOPS = [-64, -39, -13, 13, 39, 64];

const DRAW = {
  cup: ({ c, p, mix }) => `
    <path d="M-62 49Q-62 44-2 44T58 49Q50 62 26 62H-30Q-54 62-62 49Z" fill="${p(c.berry.light)}"/>
    <path d="M-2 44Q58 44 58 49Q50 62 26 62H4Q34 58 40 46Q22 44-2 44Z" fill="${p(c.berry.base)}"/>
    <path d="M36-24C74-36 76 24 28 24" fill="none" stroke="${p(c.berry.shade)}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-50-38C-52 16-36 50-8 50H4C32 50 46 16 44-38Z" fill="${p(c.berry.base)}"/>
    <path d="M44-38C46 16 32 50 4 50H-6C18 42 28 6 28-38Z" fill="${p(c.berry.shade)}"/>
    <g fill="${p(c.snow.base)}"><circle cx="-30" cy="-8" r="7.5"/><circle cx="-5" cy="8" r="8.5"/><circle cx="-24" cy="24" r="6"/><circle cx="17" cy="-11" r="7"/><circle cx="16" cy="27" r="5.5"/></g>
    <ellipse cx="-3" cy="-38" rx="47" ry="12" fill="${p(c.berry.light)}"/>
    <ellipse cx="-3" cy="-37" rx="39" ry="8" fill="${p(mix(c.tangerine.shade, c.cocoa.base, 0.35))}"/>
    <path d="M-33-38Q-20-43-4-42" fill="none" stroke="${p(c.tangerine.light)}" stroke-width="4" stroke-linecap="round"/>`,

  trumpet: ({ c, p }) => `<g transform="translate(0 14)">
    <path d="M-52-2H22" fill="none" stroke="${p(c.sun.shade)}" stroke-width="12"/>
    <rect x="-36" y="-2" width="66" height="42" rx="20" fill="none" stroke="${p(c.sun.shade)}" stroke-width="12"/>
    <path d="M-52-4H20M-16 38H10" fill="none" stroke="${p(c.sun.base)}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-66-13Q-54-11-52-2Q-54 7-66 9Z" fill="${p(c.sun.shade)}"/>
    <path d="M14-11C34-12 46-24 54-50C66-54 66 50 54 46C46 20 34 8 14 7Z" fill="${p(c.sun.base)}"/>
    <path d="M14 7C34 8 46 20 54 46C62 48 64 20 63-2H14Z" fill="${p(c.sun.shade)}"/>
    <ellipse cx="56" cy="-2" rx="9" ry="48" fill="${p(c.sun.light)}"/>
    <ellipse cx="58" cy="-2" rx="5" ry="39" fill="${p(c.tangerine.shade)}"/>
    ${[-24, -4, 16].map(x => `<rect x="${x - 8}" y="-20" width="16" height="50" rx="6" fill="${p(c.sun.light)}"/>
      <path d="M${x + 1}-20H${x + 2}Q${x + 8}-20 ${x + 8}-14V24Q${x + 8} 30 ${x + 2} 30H${x + 1}Z" fill="${p(c.sun.shade)}"/>
      <rect x="${x - 3}" y="-32" width="6" height="14" fill="${p(c.sun.shade)}"/>
      <rect x="${x - 10}" y="-44" width="20" height="15" rx="7" fill="${p(c.coral.base)}"/>`).join('')}</g>`,

  cake: ({ c, p }) => `
    <path d="M-64 53Q0 47 64 53Q58 63 40 63H-40Q-58 63-64 53Z" fill="${p(c.lagoon.light)}"/>
    <path d="M6 50Q64 51 64 53Q58 63 40 63H10Z" fill="${p(c.lagoon.base)}"/>
    <g class="cake">
      <path d="M-54 10H54V46Q54 55 44 55H-44Q-54 55-54 46Z" fill="${p(c.sand.base)}"/>
      <path d="M26 10H54V46Q54 55 44 55H20Q28 34 26 10Z" fill="${p(c.sand.shade)}"/>
      <path d="M-54 33H54V41H-54Z" fill="${p(c.coral.base)}"/>
      <path d="M-56 6Q-56-3-46-3H46Q56-3 56 6V18Q50 28 43 19Q37 11 30 20Q21 34 13 20Q6 11-2 19Q-12 28-20 19Q-28 12-35 21Q-46 32-56 18Z" fill="${p(c.berry.light)}"/>
      <path d="M-34-32H34V2H-34Z" fill="${p(c.sand.base)}"/><path d="M14-32H34V2H10Q18-14 14-32Z" fill="${p(c.sand.shade)}"/>
      <path d="M-37-34Q-36-43-27-43H27Q36-43 37-34V-23Q31-14 24-22Q17-29 10-20Q2-10-6-20Q-13-28-20-20Q-30-12-37-23Z" fill="${p(c.berry.light)}"/>
      <path d="M-30-37Q-20-40-8-39M-48 2Q-44 1-40 1" fill="none" stroke="${p(c.snow.base)}" stroke-width="5" stroke-linecap="round"/>
      <path d="M1-52Q2-64 12-66" fill="none" stroke="${p(c.leaf.shade)}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="0" cy="-49" r="13" fill="${p(c.coral.shade)}"/><circle cx="-2" cy="-51" r="10.5" fill="${p(c.coral.base)}"/>
      <circle cx="-6" cy="-55" r="3.5" fill="${p(c.snow.base)}"/>
    </g>`,

  hat: ({ c, p }) => `
    <ellipse cx="0" cy="47" rx="65" ry="15" fill="${p(c.grape.shade)}"/>
    <ellipse cx="-2" cy="43" rx="62" ry="13" fill="${p(c.grape.base)}"/>
    <path d="M-34 44C-32 14-36-22-45-50H45C36-22 32 14 34 44Q0 56-34 44Z" fill="${p(c.grape.base)}"/>
    <path d="M45-50C36-22 32 14 34 44Q22 49 8 50C20 20 20-18 18-50Z" fill="${p(c.grape.shade)}"/>
    <path d="M-35 20Q0 32 35 20L34 44Q0 56-34 44Z" fill="${p(c.sun.base)}"/>
    <path d="M35 20L34 44Q22 49 8 50Q14 40 15 27Q26 25 35 20Z" fill="${p(c.sun.shade)}"/>
    <ellipse cx="0" cy="-50" rx="45" ry="12" fill="${p(c.grape.light)}"/>
    <path d="M-30-30Q-26-10-25 8" fill="none" stroke="${p(c.grape.light)}" stroke-width="7" stroke-linecap="round"/>`,

  umbrella: ({ c, p }) => `
    <path d="M0-10V44C0 66-26 66-26 46" fill="none" stroke="${p(c.cocoa.base)}" stroke-width="9" stroke-linecap="round"/>
    <path d="M0-66V-50" stroke="${p(c.cocoa.base)}" stroke-width="8" stroke-linecap="round"/>
    ${UMBRELLA_SCALLOPS.slice(1).map((x, i) => {
    const left = UMBRELLA_SCALLOPS[i];
    return `<path d="M0-59Q${left * 1.06}-48 ${left} 6Q${(left + x) / 2}-9 ${x} 6Q${x * 1.06}-48 0-59Z" fill="${p([c.ocean.light, c.snow.base, c.ocean.base, c.snow.shade, c.ocean.shade][i])}"/>`;
  }).join('')}
    <path d="M-44-22Q-36-42-18-50" fill="none" stroke="${p(c.snow.base)}" stroke-width="6" stroke-linecap="round"/>`,

  pillow: ({ c, p }) => `
    ${[[-59, -17, 225], [59, -17, 315], [61, 51, 45], [-61, 51, 135]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-6-4L10-9Q14 0 10 9L-6 4Z" fill="${p(c.sun.base)}"/><circle r="6" fill="${p(c.sun.shade)}"/></g>`).join('')}
    <path d="M-61-20C-42-12-32-30 0-30S42-12 61-20C50 2 54 34 63 55C42 47 30 62 0 62S-42 47-63 55C-54 34-50 2-61-20Z" fill="${p(c.lagoon.light)}"/>
    <path d="M61-20C50 2 54 34 63 55C42 47 30 62 0 62S-42 47-63 55Q-60 48-58 40C-20 54 34 44 40-17Q52-16 61-20Z" fill="${p(c.lagoon.base)}"/>
    <g fill="none" stroke-linecap="round"><path d="M-44-1Q-22-14 4-14" stroke="${p(c.snow.base)}" stroke-width="7"/>
    <path d="M-6 17Q-20 12-28 4M4 20Q18 18 28 8M-3 24Q-10 36-20 42M5 25Q14 34 24 38" stroke="${p(c.lagoon.shade)}" stroke-width="4"/></g>
    <circle cx="0" cy="20" r="7" fill="${p(c.sun.base)}"/>`,

  phone: ({ c, p }) => `
    <path d="M-32-14H32C42-14 46 2 54 40Q58 62 42 62H-42Q-58 62-54 40C-46 2-42-14-32-14Z" fill="${p(c.coral.base)}"/>
    <path d="M32-14C42-14 46 2 54 40Q58 62 42 62H4C36 50 40 12 26-14Z" fill="${p(c.coral.shade)}"/>
    <path d="M-20-32H-8V-12H-20ZM8-32H20V-12H8Z" fill="${p(c.coral.shade)}"/>
    <circle cx="0" cy="27" r="26" fill="${p(c.snow.base)}"/>
    <g fill="${p(c.ink.base)}">${Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 - 1.2;
    return `<circle cx="${(Math.cos(a) * 18).toFixed(1)}" cy="${(27 + Math.sin(a) * 18).toFixed(1)}" r="3.8"/>`;
  }).join('')}</g><circle cx="0" cy="27" r="9.5" fill="${p(c.sun.base)}"/>
    <path d="M-64-28C-66-56-42-62 0-62S66-56 64-28C64-14 56-9 44-9C31-9 29-20 28-35C10-39-10-39-28-35C-29-20-31-9-44-9C-56-9-64-14-64-28Z" fill="${p(c.coral.base)}"/>
    <path d="M44-9C31-9 29-20 28-35L40-34Q42-22 60-18Q55-9 44-9ZM-44-9C-31-9-29-20-28-35L-34-34Q-40-20-60-18Q-55-9-44-9Z" fill="${p(c.coral.shade)}"/>
    <path d="M-50-42Q-36-52-4-53" fill="none" stroke="${p(c.coral.light)}" stroke-width="7" stroke-linecap="round"/>`,

  boot: ({ c, p, mix }) => `
    <path d="M-40 40H60Q66 62 54 62H10L6 56H-4L-8 62H-34Q-44 62-40 40Z" fill="${p(c.leaf.shade)}"/>
    <path d="M-38-52H16C18-26 14-6 26 4C50 8 62 24 61 46H-38C-44 14-32-12-38-52Z" fill="${p(c.leaf.base)}"/>
    <path d="M16-52C18-26 14-6 26 4C50 8 62 24 61 46H8C16 20-4-10-2-52Z" fill="${p(mix(c.leaf.base, c.leaf.shade, 0.65))}"/>
    <path d="M-43-62H20Q25-62 25-56V-42Q25-36 20-36H-43Q-48-36-48-42V-56Q-48-62-43-62Z" fill="${p(c.lime.base)}"/>
    <path d="M4-62H20Q25-62 25-56V-42Q25-36 20-36H0Q6-50 4-62Z" fill="${p(c.lime.shade)}"/>
    <path d="M-27-24Q-24 0-27 22M26 18Q42 20 48 32" fill="none" stroke="${p(c.leaf.light)}" stroke-width="7" stroke-linecap="round"/>`,
};

export const thingArt = ({ color: c, mix }, id, flat) => DRAW[id]({ c, mix, p: hex => flat || hex });

// The same outline twice: a soft lump with its own shade side.
export const thingLump = (kit, id, base, shade) =>
  `<g transform="translate(4 5)">${thingArt(kit, id, shade)}</g>${thingArt(kit, id, base)}`;

// --- small things that come out when a thing misbehaves ---
export const teaDrop = ({ color: c }) => `<path d="M0-13C6-3 9 2 9 7A9 9 0 0 1-9 7C-9 2-6-3 0-13Z" fill="${c.tangerine.shade}"/><circle cx="-3" cy="5" r="2.6" fill="${c.tangerine.light}"/>`;

export const cream = ({ color: c }) => `
  <path d="M-34 6C-46-10-24-26-12-18C-6-34 18-30 18-16C36-20 46 2 30 10C34 26 10 28 4 18C-6 30-34 26-34 6Z" fill="${c.berry.light}"/>
  <path d="M-22 0C-26-10-14-16-6-10C0-20 12-16 12-8" fill="none" stroke="${c.snow.base}" stroke-width="6" stroke-linecap="round"/>`;

export const feather = ({ color: c }) => `
  <path d="M-4 20C-18 2-10-20 6-26C14-10 10 8-4 20Z" fill="${c.snow.base}"/><path d="M-6 26Q-2 0 5-20" fill="none" stroke="${c.lagoon.base}" stroke-width="3" stroke-linecap="round"/>`;

export const steam = ({ color: c }) => `
  <path d="M0 24C-14 10 14 2 0-10C-8-18 2-26 8-28" fill="none" stroke="${c.snow.base}" stroke-width="9" stroke-linecap="round" opacity=".85"/>`;

export const stream = ({ color: c }) => `
  <path d="M-12-6C2-10 14 2 14 24V96Q14 104 4 104Q-6 104-6 96V26Q-6 14-14 12Z" fill="${c.ocean.light}"/>
  <path d="M-2 6Q6 14 5 30V84" fill="none" stroke="${c.snow.base}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;

export const snail = ({ color: c, art }) => `
  <path d="M-30 18C-32 8-20 8-10 10H18C22 0 20-14 28-16C40-16 40 6 34 14Q32 20 24 20H-24Q-30 20-30 18Z" fill="${c.sand.base}"/>
  <path d="M24-12L20-28M32-12L36-28" stroke="${c.sand.shade}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="-6" cy="-4" r="20" fill="${c.tangerine.shade}"/><circle cx="-8" cy="-6" r="16.5" fill="${c.tangerine.base}"/>
  <path d="M-8-6C-4-10 2-4-4 2C-14 8-22-4-14-14" fill="none" stroke="${c.tangerine.light}" stroke-width="5" stroke-linecap="round"/>
  ${art.eyes(28, -28, 17, 5.5)}<path d="M28-4Q32 0 36-4" fill="none" stroke="${c.ink.base}" stroke-width="3" stroke-linecap="round"/>`;
