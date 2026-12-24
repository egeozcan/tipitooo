// The seven animals. All face left, are centred on 0,0 and stand on y 78.
import { drawFlat, drawSolid, limb, shape, stroke } from './drawing.js';

export const FEET = 78;

const light = (d, fill, opacity = 0.75) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;

const DRAW = {
  heron({ color, art, mix }) {
    const body = { base: color.stone.light, shade: mix(color.stone.light, color.stone.base, 0.7) };
    const leg = color.tangerine;
    return [
      { name: 'legB', pivot: [32, 16], parts: [
        limb('M32 16L40 46L30 75', 9, leg),
        limb('M6 77L30 74L46 77', 7, leg),
      ] },
      { name: 'legA', pivot: [4, 18], parts: [
        limb('M4 18L12 46L0 75', 9, leg),
        limb('M-26 77L0 74L16 77', 7, leg),
        limb('M10 50L3 69', 16, color.berry),
      ], marks: stroke('M1 50L16 54M-2 60L13 65', 4, '#fff') },
      { name: 'body', parts: [
        shape('M-36-14C-42-44 2-62 42-42C74-26 94-2 122 22C98 26 82 34 52 32C14 34-30 24-36-14Z', body, {
          inlay: light('M-34-18C-32-40 2-56 34-42C6-46-16-34-22-12Z', '#fff', 0.7),
        }),
      ], marks: `<path d="M-8-24C14-42 52-30 78-2C88 8 102 18 116 22C98 23 88 29 72 23C62 30 48 28 40 20C24 24 6 16-2 4C-8-6-12-14-8-24Z" fill="${color.stone.base}"/>
        <path d="M-8-24C14-42 52-30 78-2C52-15 20-20 0-8C-6-12-10-18-8-24Z" fill="${mix(color.stone.base, color.stone.light, 0.5)}"/>
        ${stroke('M34 3C48 4 60 10 70 21M16 5C26 6 34 11 40 19', 4, color.stone.shade)}` },
      { name: 'head', pivot: [-14, -8], parts: [
        shape('M-52-114C-40-132-4-132 26-108C6-114-10-110-24-94Z', { base: color.ink.light, shade: color.ink.base }, { depth: 5 }),
        limb('M-12 0C-54-14 4-48-14-76C-20-88-30-94-36-98', 22, body),
        shape('M-54-118C-86-114-110-104-128-95C-108-92-84-88-54-86Z', leg, { depth: 7 }),
        shape('M-66-101C-66-118-54-126-38-126C-20-126-10-115-10-100C-10-85-22-76-38-76C-54-76-66-85-66-101Z', body, { depth: 6 }),
      ], marks: stroke('M-122-95C-100-98-84-99-68-99', 3, leg.shade) + art.cheeks(-37, -90, 38, 6) + art.eyes(-41, -104, 27, 7.5) },
    ];
  },

  duck({ color, art }) {
    const foot = color.tangerine;
    const web = x => shape(`M${x + 12} 62C${x + 14} 68 ${x + 20} 72 ${x + 20} 78H${x - 28}C${x - 24} 70 ${x - 8} 70 ${x} 62Z`, foot, { depth: 5 });
    return [
      { name: 'legB', pivot: [32, 56], parts: [web(26)] },
      { name: 'legA', pivot: [-12, 58], parts: [web(-20)] },
      { name: 'body', parts: [
        shape('M-68 22C-66-10-30-24 10-18C44-13 68-20 80-46C90-52 98-46 98-34C110-36 114-26 107-14C106 34 62 68 6 68C-40 68-70 54-68 22Z', color.lagoon, {
          inlay: `<path d="M-80 14C-46 22-26 44 10 78H-80Z" fill="#fff"/><path d="M-60 40C-40 52-20 60 10 78H-60Z" fill="${color.snow.shade}"/>`,
        }),
      ], marks: `<path d="M-14 4C10-12 46-4 78-14C82 20 62 46 28 48C4 48-20 26-14 4Z" fill="${color.lagoon.shade}"/>
        <path d="M-14 4C10-12 46-4 78-14C78 6 64 26 34 30C10 32-12 22-14 4Z" fill="${color.lagoon.light}" opacity=".75"/>` },
      { name: 'head', pivot: [-34, 0], parts: [
        limb('M-34-72C-36-84-44-90-52-90M-30-72C-28-86-32-94-38-98M-26-70C-20-82-20-88-22-92', 6, color.lagoon),
        shape('M-78-34C-78-60-58-76-36-76C-12-76 6-58 6-34C6-8-12 8-36 8C-60 8-78-10-78-34Z', color.lagoon, {
          inlay: light('M-74-40C-70-62-52-72-34-70C-52-64-62-50-64-34Z', color.lagoon.light),
        }),
        shape('M-64-34C-86-40-100-28-120-33C-136-33-138-4-122-1C-102 3-86-2-64-3C-50-6-50-29-64-34Z', color.sun, { depth: 7 }),
      ], marks: stroke('M-128-16C-108-13-86-20-62-16', 4, color.sun.shade) + art.eyes(-42, -48, 42, 8.5) + art.cheeks(-18, -26, 20, 8) },
    ];
  },

  squirrel({ color, art, mix }) {
    const fur = color.tangerine;
    const ear = x => shape(`M${x - 13}-54C${x - 14}-72 ${x - 12}-84 ${x - 8}-97C${x + 2}-88 ${x + 12}-74 ${x + 13}-54Z`, fur, { depth: 5 });
    return [
      { name: 'tail', pivot: [18, 62], parts: [
        shape('M4 72C40 88 88 74 92 28C94-2 74-14 78-32C80-44 92-46 102-38C112-66 90-92 58-90C20-88 6-54 16-22C24 4 26 34 4 48Z', { base: mix(fur.base, fur.shade, 0.5), shade: mix(fur.shade, color.cocoa.base, 0.3) }, {
          inlay: `<path d="M14 66C44 70 66 54 64 24C62-6 44-14 48-44C50-62 62-70 78-70C50-78 26-58 32-28C38 2 44 36 14 56Z" fill="${fur.light}" opacity=".8"/>`,
        }),
      ] },
      { name: 'legB', pivot: [2, 64], parts: [shape('M-14 78C-16 60 0 54 12 58C26 62 26 78 18 78Z', fur, { depth: 5 })] },
      { name: 'body', parts: [
        shape('M-22-16C6-16 28 12 28 42C28 66 8 78-20 78C-46 78-62 66-62 42C-62 14-48-16-22-16Z', fur, {
          inlay: `<path d="M-66 30C-44 8-16 20-16 48C-16 66-30 80-46 80H-66Z" fill="${color.sand.light}"/>`,
        }),
      ] },
      { name: 'legA', pivot: [-40, 66], parts: [shape('M-68 78C-72 64-58 58-46 60C-30 62-28 78-34 78Z', fur, { depth: 5 })] },
      { name: 'arms', pivot: [-20, 14], parts: [
        shape('M-86 26C-88 10-60 10-60 26C-60 42-70 50-73 54C-78 50-86 42-86 26Z', { base: color.sun.shade, shade: mix(color.sun.shade, color.cocoa.base, 0.4) }, { depth: 5 }),
        shape('M-92 24C-92 8-54 8-54 24C-60 28-86 28-92 24Z', color.cocoa, { depth: 4 }),
        limb('M-73 10V2', 6, color.cocoa),
        limb('M-14 18C-20 36-42 42-62 34', 17, fur),
      ] },
      { name: 'head', pivot: [-32, 0], parts: [
        ear(-54), ear(-14),
        shape('M-76-28C-76-52-56-66-34-66C-10-66 8-50 8-28C8-6-10 8-34 8C-60 8-76-6-76-28Z', fur, {
          inlay: light('M-72-34C-68-54-50-62-34-60C-50-54-58-42-60-28Z', fur.light) + `<ellipse cx="-50" cy="-8" rx="26" ry="18" fill="${color.sand.light}"/>`,
        }),
      ], marks: `<ellipse cx="-53" cy="-19" rx="8" ry="6" fill="${color.cocoa.shade}"/>` + stroke('M-62-6Q-53 2-44-6', 4, color.cocoa.shade) + art.eyes(-40, -34, 42, 8.5) + art.cheeks(-38, -14, 62, 8) },
    ];
  },

  boar({ color, art, mix }) {
    const fur = color.cocoa;
    const dark = { base: fur.shade, shade: mix(fur.shade, color.ink.base, 0.4) };
    const snout = { base: mix(fur.light, color.coral.light, 0.4), shade: mix(fur.light, color.coral.base, 0.3) };
    const leg = (x, tone) => shape(`M${x - 14} 40H${x + 14}L${x + 12} 78H${x - 13}Z`, tone, {
      depth: 6, inlay: `<rect x="${x - 20}" y="68" width="40" height="12" fill="${color.ink.base}" opacity=".45"/>`,
    });
    const petals = [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6" ry="8.5" fill="#fff" transform="rotate(${a})"/>`).join('');
    return [
      { name: 'legB', pivot: [30, 44], parts: [leg(-4, dark), leg(50, dark)] },
      { name: 'tail', pivot: [86, 6], parts: [
        limb('M84 4C100 2 108-8 102-18', 7, dark),
        shape('M94-14C92-28 100-36 112-38C114-28 114-16 106-10Z', dark, { depth: 4 }),
      ] },
      { name: 'feature', pivot: [24, 0], parts: [
        shape('M-14-16L-6-60Q-2-68 3-62L12-46L19-68Q22-73 27-67L37-44L48-62Q52-66 55-60L60-36L74-48Q79-51 80-45L80-24L92-28Q97-28 95-22L80 10Z', dark, { depth: 6 }),
      ] },
      { name: 'body', parts: [
        shape('M-62 10C-62-28-18-40 24-36C68-32 96-10 95 20C94 50 64 62 20 62C-22 64-62 48-62 10Z', fur, {
          inlay: light('M-10-26C10-34 34-32 56-22C34-24 14-20 0-10Z', fur.light, 0.7),
        }),
      ] },
      { name: 'legA', pivot: [30, 44], parts: [leg(-30, fur), leg(72, fur)] },
      { name: 'head', pivot: [-20, 6], parts: [
        shape('M-34-26C-38-48-26-66-6-68C0-48-4-28-14-14Z', fur, { depth: 5, inlay: light('M-26-28C-26-42-20-52-10-56C-8-44-10-32-16-24Z', color.coral.light, 0.6) }),
        shape('M-96 6C-96-26-74-46-46-46C-14-46 6-22 6 8C6 38-14 56-46 56C-76 56-96 38-96 6Z', fur, {
          inlay: light('M-88-6C-84-28-66-40-46-38C-62-32-74-18-76 0Z', fur.light, 0.7),
        }),
        shape('M-70 0C-86-4-104-5-115 0C-125 8-125 36-115 44C-104 49-84 47-66 42C-54 34-56 6-70 0Z', snout, { depth: 5 }),
        shape('M-72 48C-88 50-98 42-99 27C-88 31-74 34-66 41Z', color.sand, { depth: 4 }),
        shape('M-32 50C-20 48-10 38-11 21C-22 26-38 30-46 40C-46 46-40 51-32 50Z', color.sand, { depth: 4 }),
      ], marks: `<g fill="${fur.shade}"><ellipse cx="-114" cy="14" rx="4.5" ry="7"/><ellipse cx="-112" cy="31" rx="4.5" ry="6.5"/></g>` +
        stroke('M-68 47C-60 52-50 52-42 47', 4, fur.shade) +
        `<g transform="translate(-10 20)">${petals}<circle r="5.5" fill="${color.sun.base}"/></g>` + art.eyes(-54, -16, 48, 9) + art.cheeks(-28, 6, 0, 9) },
    ];
  },

  snail({ color, art, mix }) {
    const skin = { base: color.sand.base, shade: mix(color.sand.shade, color.tangerine.light, 0.3) };
    return [
      { name: 'body', parts: [
        shape('M104 78H-72C-94 78-98 58-94 36C-96 10-84-8-64-8C-42-8-32 10-36 30C-38 46-24 50-6 50C40 50 82 58 104 78Z', skin, {
          inlay: light('M-90 30C-90 10-78-4-64-4C-76 6-80 22-78 40Z', '#fff', 0.55),
        }),
      ] },
      { name: 'shell', pivot: [22, 50], parts: [
        shape('M-34 8C-34-28-8-54 24-54C58-54 82-28 82 6C82 40 58 60 22 60C-10 60-34 40-34 8Z', color.berry, {
          inlay: light('M-26 0C-22-30 4-48 28-46C6-36-8-20-10 6Z', color.berry.light, 0.8),
        }),
      ], marks: stroke('M58 34C76 6 56-30 24-30C-8-30-20 4-2 24C12 38 42 32 42 8C42-8 22-14 14-2C10 6 16 12 22 10', 8, color.berry.light) },
      { name: 'feature', pivot: [-66, 0], parts: [
        limb('M-76 0C-80-16-88-26-92-42', 11, skin),
        limb('M-56-2C-54-18-52-28-50-46', 11, skin),
        shape('M-110-52C-110-64-102-71-92-71C-82-71-75-63-75-53C-75-42-82-35-92-35C-102-35-110-42-110-52Z', skin, { depth: 4 }),
        shape('M-68-56C-68-68-60-75-50-75C-40-75-33-67-33-57C-33-46-40-39-50-39C-60-39-68-46-68-56Z', skin, { depth: 4 }),
      ], marks: [[-94, -51], [-52, -55]].map(([x, y]) => art.eyes(x, y, 0, 10, { lid: 0.42 }) + stroke(`M${x - 13} ${y - 1}Q${x} ${y - 5} ${x + 13} ${y - 1}`, 4, skin.shade)).join('') },
      { name: 'face', pivot: [-66, 20], parts: [], marks: art.smile(-72, 20, 24) + art.cheeks(-66, 14, 44, 8) },
    ];
  },

  beaver({ color, art, mix }) {
    const base = mix(color.sand.shade, color.cocoa.light, 0.5);
    const fur = { base, shade: mix(base, color.cocoa.base, 0.5) };
    const pale = mix(base, color.sand.light, 0.6);
    const ear = (x, y) => shape(`M${x - 13} ${y}C${x - 13} ${y - 17} ${x + 13} ${y - 17} ${x + 13} ${y}C${x + 13} ${y + 13} ${x - 13} ${y + 13} ${x - 13} ${y}Z`, fur, { depth: 4, inlay: `<circle cx="${x}" cy="${y}" r="6" fill="${color.coral.light}"/>` });
    return [
      { name: 'tail', pivot: [40, 62], parts: [
        shape('M28 46C48 28 84 18 108 30C126 40 122 66 102 74C76 82 46 76 28 74Z', { base: color.cocoa.shade, shade: mix(color.cocoa.shade, color.ink.base, 0.45) }, {
          inlay: stroke('M50 20L92 90M72 12L114 80M30 40L68 90M116 16L70 90M94 12L46 90M72 10L24 84', 3.5, color.cocoa.base),
        }),
      ] },
      { name: 'legB', pivot: [16, 66], parts: [shape('M4 78C2 64 16 60 28 62C42 64 42 78 36 78Z', { base: color.cocoa.base, shade: color.cocoa.shade }, { depth: 4 })] },
      { name: 'body', parts: [
        shape('M-8-20C28-20 52 10 52 40C52 66 28 78-8 78C-42 78-62 66-62 40C-62 8-40-20-8-20Z', fur, {
          inlay: `<ellipse cx="-28" cy="46" rx="32" ry="34" fill="${pale}"/>`,
        }),
      ] },
      { name: 'legA', pivot: [-36, 68], parts: [shape('M-66 78C-68 64-54 60-42 62C-26 64-24 78-30 78Z', { base: color.cocoa.base, shade: color.cocoa.shade }, { depth: 4 })] },
      { name: 'arms', pivot: [0, 14], parts: [limb('M10 20C4 38-14 44-32 40', 18, fur)] },
      { name: 'head', pivot: [-20, 2], parts: [
        ear(-54, -68), ear(14, -68),
        limb('M2-72L42-52', 10, color.sun),
        shape('M-68-34C-68-62-46-78-20-78C8-78 28-60 28-34C28-8 8 8-20 8C-48 8-68-8-68-34Z', fur, {
          inlay: light('M-64-40C-60-62-40-74-20-72C-38-64-48-52-50-34Z', pale, 0.8),
        }),
        shape('M-46-4H-24V11Q-24 15-28 15H-42Q-46 15-46 11Z', color.snow, { depth: 3 }),
        shape('M-66-14C-66-28-52-30-36-30C-18-30-6-26-6-12C-6 0-22 2-36 2C-52 2-66-2-66-14Z', { base: pale, shade: base }, { depth: 4 }),
      ], marks: `<ellipse cx="-38" cy="-26" rx="12" ry="8" fill="${color.cocoa.shade}"/>` + stroke('M-35-17V-10M-35 2V12', 3, color.cocoa.base) +
        `<path d="M42-52L50-47L46-56Z" fill="${color.ink.base}"/>` + art.eyes(-28, -42, 46, 8.5) + art.cheeks(-22, -18, 74, 8) },
    ];
  },

  frog({ color, art }) {
    const foot = color.leaf;
    const toes = (x, dir) => limb(`M${x} 66L${x + 34 * dir} 76M${x} 66L${x + 22 * dir} 77M${x} 66L${x + 4 * dir} 77`, 9, foot);
    return [
      { name: 'legB', pivot: [50, 56], parts: [toes(62, 1), shape('M34 62C28 34 54 14 78 26C100 38 98 66 76 72C58 76 38 76 34 62Z', foot, { depth: 6 })] },
      { name: 'legA', pivot: [-50, 56], parts: [toes(-62, -1), shape('M-34 62C-28 34-54 14-78 26C-100 38-98 66-76 72C-58 76-38 76-34 62Z', foot, { depth: 6 })] },
      { name: 'feature', pivot: [0, 0], parts: [
        shape('M-64-26C-64-44-52-54-37-54C-22-54-10-44-10-26C-10-8-22 0-37 0C-52 0-64-8-64-26Z', color.lime, { depth: 5 }),
        shape('M10-26C10-44 22-54 37-54C52-54 64-44 64-26C64-8 52 0 37 0C22 0 10-8 10-26Z', color.lime, { depth: 5 }),
      ] },
      { name: 'body', parts: [
        shape('M-74 24C-76-8-42-22 0-22C42-22 76-8 74 24C76 58 46 76 0 76C-46 76-76 58-74 24Z', color.lime, {
          inlay: light('M-68 12C-62-10-34-18-6-17C-32-10-50 2-54 22Z', color.lime.light, 0.9) + `<ellipse cx="0" cy="72" rx="44" ry="26" fill="${color.lime.light}"/>`,
        }),
      ] },
      { name: 'face', pivot: [0, 20], parts: [], marks: `<path d="M-56 14C-34 40 34 40 56 14" fill="none" stroke="${color.leaf.shade}" stroke-width="6" stroke-linecap="round"/>` +
        art.eyes(-37, -27, 0, 13) + art.eyes(37, -27, 0, 13) + art.cheeks(0, 14, 116, 10) + `<g fill="${color.leaf.base}"><circle cx="-7" cy="2" r="2.5"/><circle cx="7" cy="2" r="2.5"/></g>` },
      { name: 'arms', pivot: [0, 50], parts: [limb('M-22 54L-28 74M-28 74L-38 77M-28 74L-18 77', 9, foot), limb('M22 54L28 74M28 74L38 77M28 74L18 77', 9, foot)] },
    ];
  },
};

// Curled up against the cold they are all the same ball, except for one feature.
const BALL = 'M-64 14C-64-22-36-50 0-50C36-50 64-22 64 14C64 50 36 78 0 78C-36 78-64 50-64 14Z';

const ROLLED = {
  snail: ({ color, art }) => ({ tone: color.berry, behind: true, face: stroke('M36 48C58 16 40-22 2-24C-34-24-46 16-24 38C-6 54 24 42 22 16C20 0 0-4-8 8C-12 16-6 24 0 22', 9, color.berry.light),
    parts: [
      limb('M-14-30C-20-60-28-72-36-92', 13, color.sand), limb('M14-30C18-60 22-76 26-100', 13, color.sand),
      shape('M-58-100C-58-114-48-122-37-122C-25-122-16-113-16-100C-16-87-25-79-37-79C-49-79-58-88-58-100Z', color.sand, { depth: 5 }),
      shape('M6-108C6-121 16-130 27-130C39-130 48-120 48-108C48-95 39-87 27-87C15-87 6-96 6-108Z', color.sand, { depth: 5 }),
    ],
    marks: art.eyes(-38, -101, 0, 10, { asleep: true }) + art.eyes(26, -109, 0, 10, { asleep: true }) }),
  frog: ({ color, art }) => ({ tone: color.lime, behind: true, face: art.smile(0, 18, 52, { stroke: color.leaf.shade }),
    parts: [
      shape('M-68-46C-68-64-56-76-38-76C-20-76-10-62-10-46C-10-28-22-18-38-18C-54-18-68-30-68-46Z', color.lime, { depth: 5 }),
      shape('M10-46C10-64 22-76 38-76C56-76 68-62 68-46C68-28 56-18 38-18C22-18 10-30 10-46Z', color.lime, { depth: 5 }),
    ],
    marks: art.eyes(0, -46, 78, 13, { asleep: true }) }),
  beaver: ({ color, art, mix }) => {
    const base = mix(color.sand.shade, color.cocoa.light, 0.5);
    return { tone: { base, shade: mix(base, color.cocoa.base, 0.5) }, behind: true,
      face: art.eyes(-14, -2, 50, 10, { asleep: true }) + `<ellipse cx="-14" cy="14" rx="11" ry="8" fill="${color.cocoa.shade}"/><path d="M-25 26H-3V38Q-3 43-8 43H-20Q-25 43-25 38Z" fill="#fff"/>` + stroke('M-14 28V40', 3, color.cocoa.light),
      parts: [
        shape('M34 44C50 14 86-4 112 6C134 16 134 46 112 58C88 70 56 74 38 72Z', { base: color.cocoa.shade, shade: mix(color.cocoa.shade, color.ink.base, 0.45) }, {
          inlay: stroke('M50 0L112 70M74-8L136 60M30 20L88 80M126-6L66 72M100-10L40 72M140 14L86 82', 4, color.cocoa.base),
        }),
      ] };
  },
  duck: ({ color, art }) => ({ tone: color.lagoon, face: art.eyes(2, -8, 54, 10, { asleep: true }) + art.cheeks(34, 14, 0, 9),
    parts: [shape('M-36 4C-64-6-84 6-106 0C-126-2-130 32-112 38C-88 44-64 34-36 40C-22 34-22 10-36 4Z', color.sun, { depth: 7 })],
    marks: stroke('M-114 20C-92 24-70 14-44 20', 4, color.sun.shade) }),
  squirrel: ({ color, art, mix }) => ({ tone: color.tangerine, behind: true,
    face: art.eyes(-14, 0, 50, 10, { asleep: true }) + `<ellipse cx="-14" cy="16" rx="8" ry="6" fill="${color.cocoa.shade}"/>` + art.smile(-14, 26, 20),
    parts: [
      shape('M10 66C60 86 104 62 104 14C104-8 88-20 92-36C95-46 106-48 114-42C122-68 102-92 72-88C38-82 26-52 40-24C50 0 40 30 14 40Z', { base: mix(color.tangerine.base, color.tangerine.shade, 0.5), shade: mix(color.tangerine.shade, color.cocoa.base, 0.3) }, {
        inlay: `<path d="M20 62C62 66 80 44 76 14C73-10 58-22 62-46C65-60 76-70 92-70C64-78 42-56 48-28C54-4 58 30 22 50Z" fill="${color.tangerine.light}" opacity=".8"/>`,
      }),
    ] }),
  boar: ({ color, art, mix }) => ({ tone: color.cocoa, behind: true,
    face: art.eyes(0, -4, 54, 10, { asleep: true }) + `<ellipse cx="0" cy="22" rx="19" ry="14" fill="${mix(color.cocoa.light, color.coral.light, 0.4)}"/><g fill="${color.cocoa.shade}"><ellipse cx="-7" cy="22" rx="3.5" ry="5"/><ellipse cx="7" cy="22" rx="3.5" ry="5"/></g>`,
    parts: [shape('M-62 4L-86-30Q-88-38-80-37L-54-30L-58-66Q-56-74-49-69L-26-48L-6-86Q0-93 6-86L26-48L49-69Q56-74 58-66L54-30L80-37Q88-38 86-30L62 4Z', { base: color.cocoa.shade, shade: mix(color.cocoa.shade, color.ink.base, 0.4) }, { depth: 6 })] }),
};

function rolledGroups(kit, kind) {
  const { tone, behind, face, parts, marks = '', inlay = '' } = ROLLED[kind](kit);
  const ball = { name: 'body', parts: [shape(BALL, tone, { depth: 12, inlay: inlay + light('M-56 0C-50-30-24-44 2-42C-20-34-38-18-40 8Z', '#fff', 0.35) })], marks: face };
  const feature = { name: 'feature', pivot: [0, 14], parts, marks };
  return behind ? [feature, ball] : [ball, feature];
}

// The top of each head: a good place for a hat.
export const HEAD_TOP = {
  heron: { x: -36, y: -122 }, duck: { x: -36, y: -72 }, squirrel: { x: -34, y: -62 }, boar: { x: -44, y: -42 },
  snail: { x: 24, y: -50 }, beaver: { x: -20, y: -74 }, frog: { x: 0, y: -20 },
};

// Where the goo eyes sit on each silhouette, and a glossy streak on its back.
const GOO = {
  heron: { eyes: [-37, -102], gap: 27, r: 11, gloss: 'M-22-18C-14-34 6-42 26-36' },
  duck: { eyes: [-40, -46], gloss: 'M-46 18C-34 2-8-4 16-4' },
  squirrel: { eyes: [-36, -34], gloss: 'M38-64C30-52 30-36 36-20' },
  boar: { eyes: [-52, -10], gloss: 'M20-22C36-22 52-16 64-8' },
  snail: { eyes: [-65, 16], gap: 30, r: 11, gloss: 'M-14-6C-8-24 6-34 24-36' },
  beaver: { eyes: [-24, -38], gloss: 'M-46 44C-46 26-38 12-26 4' },
  frog: { eyes: [0, 12], gloss: 'M-52-34C-48-42-40-44-32-44' },
};
const ROLLED_GOO = { eyes: [0, 10], gloss: 'M-46-2C-42-20-28-32-10-36' };

const groupsOf = (kit, kind, rolled) => (rolled ? rolledGroups(kit, kind) : DRAW[kind](kit));
const nameOf = (kind, rolled) => (rolled ? `${kind}-ball` : kind);

export const gooFace = (kind, rolled) => (rolled ? ROLLED_GOO : GOO[kind]);
export const drawCritter = (kit, kind, rolled) => drawSolid(groupsOf(kit, kind, rolled), nameOf(kind, rolled));
export const drawSilhouette = (kit, kind, fill, rolled) => drawFlat(groupsOf(kit, kind, rolled), fill);
