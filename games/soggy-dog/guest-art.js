// The six guests, the bees and Wim. All stand on 0,0, big heads, one moving part each.
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mood = (cls, art, on) => `<g class="${cls}"${on ? '' : ' display="none"'}>${art}</g>`;

export const GUESTS = {
  // Red cheeks, sweat, a steaming shell, and a leaf to fan with.
  snail({ color, art, mix }) {
    const skin = mix(color.sand.base, color.tangerine.light, 0.35), dark = mix(color.sand.shade, color.tangerine.base, 0.3);
    return `<g class="steam" fill="#fff" opacity=".8"><circle cx="24" cy="-96" r="9"/><circle cx="38" cy="-110" r="12"/><circle cx="28" cy="-128" r="8"/></g>
      <path d="M-62-6C-60-24-44-28-30-24L62-10C72-6 70 4 60 4H-52C-60 4-64 0-62-6Z" fill="${dark}"/><path d="M-62-8C-60-24-44-28-30-24L62-12C60-6 50-4 40-4H-50C-58-4-62-4-62-8Z" fill="${skin}"/>
      <circle cx="26" cy="-46" r="43" fill="${color.ocean.shade}"/><circle cx="23" cy="-49" r="39" fill="${color.ocean.base}"/>
      ${line('M24-46C24-58 6-58 6-44C6-26 38-24 42-48C44-72 10-80-6-64', color.ocean.light, 9)}
      <g class="head"><path d="M-66-16C-74-60-70-92-42-94C-14-94-14-62-24-20Z" fill="${dark}"/><path d="M-66-16C-74-60-70-92-44-94C-26-92-22-66-34-18Z" fill="${skin}"/>
      ${line('M-58-88C-62-104-66-112-72-118M-32-90C-30-106-26-112-20-118', dark, 7)}<circle cx="-73" cy="-120" r="8" fill="${dark}"/><circle cx="-19" cy="-120" r="8" fill="${dark}"/>
      ${mood('hot', `${art.eyes(-46, -70, 28, 7, { lid: 0.35 })}<ellipse cx="-46" cy="-50" rx="8" ry="7" fill="${color.ink.shade}"/><path d="M-51-49C-52-38-50-34-45-34C-40-34-40-40-41-49Z" fill="${color.coral.base}"/>${art.cheeks(-46, -56, 44, 9, color.coral.shade)}<path class="sweat" d="M-20-84C-14-76-13-70-17-67C-22-66-25-72-20-84Z" fill="${color.lagoon.light}"/>`, true)}
      ${mood('glad', `<path d="M-72-76H-20C-20-60-28-56-36-58C-42-60-43-66-46-70C-49-66-50-60-56-58C-64-56-72-60-72-76Z" fill="${color.ink.base}"/><path d="M-66-72l8 0M-38-72l8 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${art.smile(-46, -50, 24)}`)}</g>
      <g class="fan" transform="translate(-88 -44)"><path d="M10 30C2 8-14-10-34-10C-40 16-20 32 4 34Z" fill="${color.leaf.base}"/><path d="M10 30C-4 20-18 6-34-10C-40 16-20 32 4 34Z" fill="${color.leaf.shade}"/>${line('M8 32L22 40', color.leaf.shade, 6)}</g>`;
  },
  piglet({ color, art, mix }) {
    const pink = color.berry.light, dark = mix(color.berry.light, color.berry.base, 0.4);
    return `${line('M44-34C58-40 60-24 50-26C44-28 52-42 62-38', dark, 6)}
      <path d="M-30-8V4M-10-6V6M14-6V6M32-8V4" stroke="${dark}" stroke-width="17" stroke-linecap="round"/>
      <path d="M-46-34C-50-62-26-72 2-72C32-72 50-58 48-32C46-8 28 0 0 0C-28 0-44-10-46-34Z" fill="${pink}"/><path d="M48-32C46-8 28 0 0 0C-14 0-26-2-34-8C0-6 30-22 30-66C42-60 49-48 48-32Z" fill="${dark}" opacity=".7"/>
      <g class="head"><g class="ears"><path d="M-40-104C-54-124-48-138-40-140C-24-136-14-120-14-108Z" fill="${dark}"/><path d="M40-104C54-124 48-138 40-140C24-136 14-120 14-108Z" fill="${dark}"/><path d="M-34-108C-42-122-40-130-37-131C-28-128-22-118-22-110ZM34-108C42-122 40-130 37-131C28-128 22-118 22-110Z" fill="${mix(pink, '#ffffff', 0.4)}"/></g>
      <path d="M-46-78C-46-106-24-118 0-118C24-118 46-106 46-78C46-50 26-38 0-38C-26-38-46-50-46-78Z" fill="${pink}"/><path d="M46-78C46-50 26-38 0-38C-8-38-16-39-22-42C10-44 32-62 28-108C40-102 46-92 46-78Z" fill="${dark}" opacity=".55"/>
      ${mood('eyes', art.eyes(0, -86, 44, 8), true)}${mood('happy', art.eyes(0, -86, 44, 8, { happy: true }))}
      <ellipse cx="0" cy="-66" rx="20" ry="14" fill="${dark}"/><ellipse cx="-1" cy="-68" rx="18" ry="12" fill="${mix(pink, '#ffffff', 0.3)}"/><ellipse cx="-7" cy="-67" rx="3.6" ry="5" fill="${color.berry.shade}"/><ellipse cx="7" cy="-67" rx="3.6" ry="5" fill="${color.berry.shade}"/>
      ${line('M-8-48Q0-43 8-48', color.ink.base, 4)}${art.cheeks(0, -62, 66, 8)}</g>`;
  },
  // Three of them, and a red door without a house.
  ducklings(kit) {
    const { color, art } = kit;
    const duck = (x, s, i) => `<g class="duck" data-i="${i}" transform="translate(${x} 0)"><g class="hopper"><g transform="scale(${s})"><path d="M-12 0h10M6 0h10" stroke="${color.tangerine.base}" stroke-width="7" stroke-linecap="round"/>
      <path d="M-30-20C-34-34-22-40-10-38C4-36 24-38 32-46C36-22 24-4 2-4C-16-4-28-8-30-20Z" fill="${color.sun.base}"/><path d="M32-46C36-22 24-4 2-4C-8-4-16-6-22-9C4-10 20-22 22-41C26-42 30-44 32-46Z" fill="${color.sun.shade}"/>
      <circle cx="-10" cy="-54" r="25" fill="${color.sun.base}"/><path d="M-10-79C-6-88 2-90 6-86M-12-79C-14-88-8-92-4-94" fill="none" stroke="${color.sun.shade}" stroke-width="5" stroke-linecap="round"/><path d="M-30-66C-24-76-14-76-8-75" fill="none" stroke="${color.sun.light}" stroke-width="6" stroke-linecap="round"/>
      ${art.eyes(-14, -58, 22, 5.6)}<path d="M-26-48C-20-54-8-54-4-48C-10-40-20-40-26-48Z" fill="${color.tangerine.base}"/><path d="M-24-47Q-15-44-6-47" fill="none" stroke="${color.tangerine.shade}" stroke-width="3" stroke-linecap="round"/></g></g></g>`;
    return `${duck(-44, 0.8, 0)}<g class="redDoor" transform="translate(6 0) scale(1.3)">${doorArt(kit)}</g>${duck(58, 0.92, 1)}${duck(12, 0.66, 2)}`;
  },
  // Woolly head, thin bare body, knocking knees.
  sheep({ color, art, mix }) {
    const skin = mix(color.berry.light, color.sand.light, 0.62), shade = mix(color.berry.light, color.sand.shade, 0.45);
    return `<g class="legs">${[-26, -10, 14, 30].map((x, i) => `<path class="leg" data-i="${i}" d="M${x}-26V2" stroke="${i % 2 ? shade : skin}" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>
      <path d="M-36-34C-40-56-20-62 4-60C28-60 44-52 42-34C40-18 24-16 2-16C-18-16-34-18-36-34Z" fill="${skin}"/><path d="M42-34C40-18 24-16 2-16C-6-16-14-16-20-18C6-18 24-30 26-57C36-54 43-46 42-34Z" fill="${shade}"/>${line('M-10-42l7 5M2-46l7 5M14-40l6 5', shade, 4)}
      <g class="wool" display="none"><path d="${art.leafy(64, 11)}" transform="translate(2 -46) scale(1.08 .86)" fill="${color.snow.shade}"/><path d="${art.leafy(59, 11)}" transform="translate(-2 -50) scale(1.06 .84)" fill="#fff"/>${line('M-26-44q8-10 16 0M8-62q8-10 16 0M14-32q8-10 16 0', color.snow.shade, 6)}</g>
      <g class="head" transform="translate(-34 -78)"><path d="M-24-18C-24-34 24-34 24-18C26 14 16 34 0 34C-16 34-26 14-24-18Z" fill="${mix(color.ink.light, color.stone.shade, 0.35)}"/><path d="M24-18C26 14 16 34 0 34C-4 34-8 33-11 31C8 28 14 4 12-27C20-26 24-22 24-18Z" fill="${mix(color.ink.light, color.ink.base, 0.3)}"/>
      <path d="M-24-10C-40-16-50-8-50 2C-42 8-30 6-24 0ZM24-10C40-16 50-8 50 2C42 8 30 6 24 0Z" fill="${mix(color.ink.light, color.stone.shade, 0.35)}"/>
      ${mood('eyes', art.eyes(0, -2, 26, 9, { white: true }), true)}${mood('happy', art.eyes(0, -2, 26, 8, { happy: true, tint: '#ffffff' }))}
      <g class="teeth">${line('M-9 20l4-4 5 4 5-4 4 4', '#fff', 4)}</g>
      <path d="${art.leafy(30, 9)}" transform="translate(0 -30) scale(1.1 .8)" fill="${color.snow.shade}"/><path d="${art.leafy(27, 9)}" transform="translate(-1 -33) scale(1.1 .78)" fill="#fff"/></g>`;
  },
  frog({ color, art }) {
    return `<path d="M-46 2C-62-2-58-30-38-32C-24-30-22-6-26 2ZM46 2C62-2 58-30 38-32C24-30 22-6 26 2Z" fill="${color.leaf.shade}"/>
      <path d="M-34-20C-34-50-20-60 0-60C20-60 34-50 34-20C34-4 20 2 0 2C-20 2-34-4-34-20Z" fill="${color.leaf.base}"/><path d="M-20-18C-20-38 20-38 20-18C20-2-20-2-20-18Z" fill="${color.lime.light}"/>
      <g class="head"><path d="M-54-74C-54-92-44-96-40-104C-34-120-12-118-10-102H10C12-118 34-120 40-104C44-96 54-92 54-74C54-50 30-42 0-42C-30-42-54-50-54-74Z" fill="${color.leaf.base}"/><path d="M40-104C44-96 54-92 54-74C54-50 30-42 0-42C-10-42-20-43-28-45C10-48 36-64 34-112C37-110 39-107 40-104Z" fill="${color.leaf.shade}"/>
      <g class="cheeksL"><circle cx="-34" cy="-66" r="14" fill="${color.leaf.light}"/></g><g class="cheeksR"><circle cx="34" cy="-66" r="14" fill="${color.leaf.light}"/></g>
      <circle cx="-25" cy="-100" r="15" fill="#fff"/><circle cx="25" cy="-100" r="15" fill="#fff"/>${mood('eyes', art.eyes(0, -99, 50, 8.5), true)}${mood('happy', art.eyes(0, -98, 50, 9, { happy: true }))}
      <g class="wide">${line('M-24-66Q0-52 24-66', color.ink.base, 5)}</g><g class="blow" display="none"><circle cx="0" cy="-62" r="7" fill="${color.ink.shade}"/></g></g>
      <g class="hands"><path d="M-36-34C-30-26-18-26-8-32M36-34C30-26 18-26 8-32" fill="none" stroke="${color.leaf.shade}" stroke-width="12" stroke-linecap="round"/><circle cx="-8" cy="-34" r="8" fill="${color.leaf.light}"/><circle cx="8" cy="-34" r="8" fill="${color.leaf.light}"/></g>
      <path d="M-7-120L7-120L5-134H-5Z" fill="${color.coral.base}"/><ellipse cx="0" cy="-119" rx="16" ry="4.5" fill="${color.coral.shade}"/>`;
  },
  mouse(kit) {
    const { color } = kit;
    return `<g class="tail">${line('M30-10C56-6 66-24 56-38', color.berry.light, 6)}</g>
      <path d="M-30-24C-30-48-16-58 2-58C22-58 34-44 34-22C34-4 20 2 2 2C-18 2-30-6-30-24Z" fill="${color.stone.base}"/><path d="M34-22C34-4 20 2 2 2C-6 2-14 0-20-3C8-4 22-24 16-55C28-49 34-38 34-22Z" fill="${color.stone.shade}"/>
      <path d="M-16 2h12M8 2h12" stroke="${color.berry.light}" stroke-width="9" stroke-linecap="round"/>
      <g class="pillow" transform="translate(-34 -26)">${pillowArt(kit)}</g><g class="head">${mouseHead(kit)}</g>`;
  },
};

export const doorArt = ({ color }) => `<g class="leafDoor"><path d="M-23 0V-66C-23-90 23-90 23-66V0Z" fill="${color.coral.shade}"/><path d="M-23 0V-66C-23-90 17-90 17-66V0Z" fill="${color.coral.base}"/><path d="M-14-10V-34H9V-10ZM-14-44V-62C-12-74 7-74 9-62V-44Z" fill="${color.coral.light}" opacity=".7"/><circle cx="12" cy="-38" r="4.5" fill="${color.sun.base}"/></g>`;
const pillowArt = ({ color }) => `<path d="M-24-14Q-10-22 0-18Q12-22 24-14Q28 0 24 14Q10 20 0 17Q-12 20-24 14Q-28 0-24-14Z" fill="${color.snow.shade}"/><path d="M-24-14Q-10-22 0-18Q12-22 22-14Q25 0 20 11Q8 15-2 13Q-12 16-22 11Q-26 0-24-14Z" fill="#fff"/><path d="M-15-8V8M-4-9V8M8-9V7" stroke="${color.lagoon.light}" stroke-width="5" stroke-linecap="round"/>`;

export function mouseHead(kit) {
  const { color, art } = kit;
  return `<circle cx="-34" cy="-104" r="22" fill="${color.stone.shade}"/><circle cx="-34" cy="-104" r="13" fill="${color.berry.light}"/><circle cx="36" cy="-104" r="22" fill="${color.stone.shade}"/><circle cx="36" cy="-104" r="13" fill="${color.berry.light}"/>
    <path d="M-42-78C-44-104-22-114 0-114C24-114 44-104 42-78C40-54 18-44 0-42C-18-44-40-54-42-78Z" fill="${color.stone.light}"/><path d="M42-78C40-54 18-44 0-42C-6-43-14-46-20-50C10-52 28-72 24-108C36-102 43-92 42-78Z" fill="${color.stone.base}" opacity=".8"/>
    ${mood('eyes', art.eyes(0, -80, 38, 8, { lid: 0.45 }), true)}${mood('sleeping', art.eyes(0, -80, 38, 8, { asleep: true }))}${mood('awake', art.eyes(0, -80, 38, 9))}
    <ellipse cx="0" cy="-66" rx="6.5" ry="5" fill="${color.berry.base}"/>${line('M-7-57Q0-53 7-57', color.ink.base, 3.8)}<g class="yawn" display="none"><ellipse cx="0" cy="-54" rx="9" ry="10" fill="${color.ink.shade}"/><ellipse cx="0" cy="-49" rx="5" ry="4" fill="${color.coral.base}"/></g>${art.cheeks(0, -66, 56, 7)}
    <path d="M-34-100C-20-134 26-150 58-118C70-106 72-92 66-84C52-104 44-104 34-100C14-114-14-114-34-100Z" fill="${color.grape.base}"/><path d="M58-118C70-106 72-92 66-84C52-104 44-104 34-100C28-104 22-107 14-109C30-122 46-122 58-118Z" fill="${color.grape.shade}"/><path d="M-36-98C-14-112 14-112 36-98" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><circle cx="66" cy="-82" r="10" fill="#fff"/><circle cx="4" cy="-122" r="4" fill="${color.sun.base}"/><circle cx="26" cy="-118" r="4" fill="${color.sun.base}"/>`;
}

export const beeArt = ({ color, art }) => `<g class="wings"><ellipse class="wing" cx="-4" cy="-30" rx="13" ry="22" transform="rotate(-24 -4 -30)" fill="#fff" opacity=".85"/><ellipse class="wing" cx="16" cy="-28" rx="11" ry="19" transform="rotate(26 16 -28)" fill="${color.ocean.light}" opacity=".6"/></g>
  <path d="M-36 0C-36-22-14-26 4-26C24-26 38-14 38 0C38 16 24 26 4 26C-14 26-36 22-36 0Z" fill="${color.sun.base}"/><path d="M38 0C38 16 24 26 4 26C-6 26-16 25-24 21C10 20 24 0 20-23C32-19 38-10 38 0Z" fill="${color.sun.shade}"/>
  <path d="M2-26C9-10 9 10 2 26H14C20 10 20-10 14-25ZM24-20C30-8 30 8 24 20C32 16 36 8 38 0C37-8 32-16 24-20Z" fill="${color.ink.base}"/><path d="M36-2L48 0L36 4Z" fill="${color.ink.base}"/>
  ${art.eyes(-18, -4, 20, 5.6)}<path d="M-24 7Q-18 12-12 7" fill="none" stroke="${color.ink.base}" stroke-width="3.4" stroke-linecap="round"/>${art.cheeks(-18, 6, 34, 5)}<path d="M-26-22C-32-34-38-34-40-32M-16-24C-18-36-12-40-8-38" fill="none" stroke="${color.ink.base}" stroke-width="3.6" stroke-linecap="round"/>
  <g class="pail" transform="translate(-2 24)"><path d="M-14 4C-12-10 12-10 14 4" fill="none" stroke="${color.stone.shade}" stroke-width="3.5"/><path d="M-15 4H15L11 28H-11Z" fill="${color.stone.base}"/><path d="M5 4H15L11 28H3Z" fill="${color.stone.shade}"/><ellipse cx="0" cy="4" rx="15" ry="4.5" fill="${color.stone.light}"/><ellipse class="honey" cx="0" cy="4" rx="12" ry="3.4" fill="${color.sun.base}" opacity="0"/></g>`;

// --- Wim the worm: a head out of one hole, a tail out of another ---
export const wormHead = ({ color, art, mix }) => {
  const dark = mix(color.berry.light, color.berry.base, 0.5);
  return `<path d="M-19 14C-24-30-24-74 2-76C28-76 26-34 21 14Z" fill="${color.berry.light}"/><path d="M12-74C28-64 26-34 21 14H4C10-20 16-50 12-74Z" fill="${dark}"/>
    <path d="M-20-12Q0-4 22-12M-20 4Q0 12 21 4M-21-28Q0-20 23-28" fill="none" stroke="${dark}" stroke-width="5"/>
    <g class="w-face"><g class="w-open">${art.eyes(0, -54, 24, 6.4)}</g><g class="w-shut" display="none">${art.eyes(0, -54, 24, 6.4, { happy: true })}</g><g class="w-smile">${art.smile(0, -42, 15)}</g><g class="w-oh" display="none"><ellipse cx="0" cy="-38" rx="6" ry="7" fill="${color.ink.shade}"/></g><g class="w-tongue" display="none"><path d="M-7-42H7C8-24 6-18 0-18C-6-18-8-24-7-42Z" fill="${color.coral.base}"/></g>${art.cheeks(0, -44, 34, 5)}</g>
    <path d="M-16-72C-10-86 14-88 19-72C8-78-6-78-16-72Z" fill="${color.sun.base}"/><circle cx="2" cy="-86" r="5" fill="${color.sun.shade}"/>
    <g class="w-extra"></g>`;
};
export const wormTail = ({ color, mix }) => {
  const dark = mix(color.berry.light, color.berry.base, 0.5);
  return `<g class="w-stick"><path d="M-13 14C-14-20-14-46 0-66C14-46 14-20 13 14Z" fill="${color.berry.light}"/><path d="M0-66C14-46 14-20 13 14H3C7-20 6-46 0-66Z" fill="${dark}"/><path d="M-13-6Q0 0 13-6M-12-24Q0-18 12-24" fill="none" stroke="${dark}" stroke-width="4.5"/></g>`;
};
// The tail as a finger: .w-mid and .w-tip are bent from code.
export const wormFinger = ({ color, mix }) => {
  const dark = mix(color.berry.light, color.berry.base, 0.5);
  return `<path class="w-under" fill="none" stroke="${dark}" stroke-width="27" stroke-linecap="round"/><path class="w-over" fill="none" stroke="${color.berry.light}" stroke-width="17" stroke-linecap="round"/>`;
};
export const signArt = ({ color, mix }, picture) => `<path d="M0 44V64" stroke="${color.cocoa.base}" stroke-width="10" stroke-linecap="round"/><circle r="49" fill="${color.cocoa.base}"/><circle cx="-1.5" cy="-2" r="46" fill="${mix('#ffffff', color.sand.light, 0.4)}"/>
  <g transform="scale(1.18)">${picture}</g>`;
export const EXTRAS = {
  umbrella: ({ color }) => `<g transform="translate(4 -84)"><path d="M0 0V34" stroke="${color.cocoa.base}" stroke-width="5"/><path d="M-44 2C-40-40 40-40 44 2Q33-8 22 2Q11-8 0 2Q-11-8-22 2Q-33-8-44 2Z" fill="${color.ocean.base}"/><path d="M8-31C28-28 42-18 44 2Q33-8 22 2C22-12 16-24 8-31Z" fill="${color.ocean.shade}"/></g>`,
  shades: ({ color }) => `<path d="M-23-62H23C23-48 14-46 8-48C3-50 2-54 0-57C-2-54-3-50-8-48C-14-46-23-48-23-62Z" fill="${color.ink.base}"/><path d="M-17-58h6M5-58h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  fluff: ({ color, art }) => `<path d="${art.leafy(46, 13)}" transform="translate(0 -46)" fill="${color.berry.base}"/><path d="${art.leafy(42, 13)}" transform="translate(-1 -48)" fill="${color.berry.light}"/><circle cx="-12" cy="-52" r="10" fill="#fff"/><circle cx="12" cy="-52" r="10" fill="#fff"/><circle cx="-12" cy="-52" r="6" fill="${color.ink.base}"/><circle cx="12" cy="-52" r="6" fill="${color.ink.base}"/><circle cx="0" cy="-36" r="5" fill="${color.ink.shade}"/>`,
};
