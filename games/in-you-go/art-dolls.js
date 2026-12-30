// The three of the house: Auntie Pom, Bo and Pip, each a silhouette, a pattern and a face.
// Every doll is drawn in its own units with the middle of its base at 0,0; j is the height of the join, jw half its width.
import { faceOf, zigzag } from './art-parts.js';

const POM = 'M-120 0C-178-6-186-90-183-160C-180-222-150-250-108-272C-134-300-142-340-140-384C-138-462-78-512 0-512C78-512 138-462 140-384C142-340 134-300 108-272C150-250 180-222 183-160C186-90 178-6 120 0Z';
const BO = 'M-62 0Q-92 0-92-34V-138C-92-198-60-208 0-208C60-208 92-198 92-138V-34Q92 0 62 0Z';
const PIP = 'M-40 0C-64-4-68-50-62-92C-54-142-32-168 0-168C32-168 54-142 62-92C68-50 64-4 40 0Z';

const hair = C => `<path d="M-108-268C-136-300-142-340-140-384C-138-462-78-512 0-512C78-512 138-462 140-384C142-340 134-300 108-268Z" fill="${C.sand.shade}"/>
    <path d="M-108-262C-138-300-146-346-140-390C-132-462-78-506-4-506C66-506 118-462 124-392C128-340 118-296 92-262Z" fill="${C.sand.light}"/>
    <path d="M146-356C158-300 134-292 118-306C100-330 112-360 96-404C40-396-24-420-62-452C-76-410-92-392-108-374C-112-346-104-318-122-304C-146-292-160-318-146-372C-150-460-82-518 0-518C84-518 150-458 146-356Z" fill="${C.cocoa.shade}"/>
    <path d="M96-404C40-396-24-420-62-452C-76-410-92-392-108-374C-112-346-106-322-124-310C-146-300-156-322-143-372C-147-460-82-516-6-516C72-516 128-466 130-392C124-398 112-402 96-404Z" fill="${C.cocoa.base}"/>
    <path d="M-112-424C-100-466-64-490-24-494" fill="none" stroke="${C.cocoa.light}" stroke-width="13" stroke-linecap="round" opacity=".8"/>`;

const COLLAR = [[-116, -262, 32], [-74, -246, 34], [-26, -238, 33], [26, -238, 33], [74, -246, 34], [116, -262, 30]];
const collar = C => `<g fill="${C.snow.shade}">${COLLAR.map(([x, y, r]) => `<circle cx="${x + 4}" cy="${y + 7}" r="${r + 2}"/>`).join('')}</g>
    <g fill="#fff">${COLLAR.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

const bun = C => `<g transform="translate(34 -528) rotate(14)">
    <path d="M-84 34L82-40" stroke="${C.sun.base}" stroke-width="13" stroke-linecap="round"/>
    <circle cx="86" cy="-42" r="16" fill="${C.sun.base}"/>
    <circle r="54" fill="${C.cocoa.shade}"/>
    <circle cx="-6" cy="-6" r="46" fill="${C.cocoa.base}"/>
    <path d="M-26-4C-20-28 14-28 16-6C16 10-8 12-8-4" fill="none" stroke="${C.cocoa.light}" stroke-width="8" stroke-linecap="round"/>
    </g>`;

const nightcap = C => `<path d="M-68-186C-70-240-20-258 24-250C84-240 112-200 104-150L82-146C82-176 72-186 62-188C30-204-40-204-68-186Z" fill="${C.tangerine.base}"/>
    <path d="M24-250C84-240 112-200 104-150L82-146C82-196 66-226 24-250Z" fill="${C.tangerine.shade}"/>
    <path d="M-68-186C-40-206 34-206 64-186" fill="none" stroke="${C.sun.light}" stroke-width="16" stroke-linecap="round"/>
    <circle cx="94" cy="-136" r="22" fill="${C.sun.shade}"/>
    <circle cx="91" cy="-139" r="18" fill="${C.sun.base}"/>`;

const sprout = C => `<path d="M-3-162C-8-190-30-196-36-190C-30-180-16-176-3-160ZM1-162C2-194 26-208 38-200C32-184 16-180 5-160Z" fill="${C.berry.shade}"/>`;

// Clipped by the doll itself to its outline: shade colour, the same outline moved up and left in the base colour, the pattern, one light patch.
function skin(id, d, c, w, h, fx, pattern) {
  return `<g clip-path="url(#in-you-go-${id})">
    <rect x="${-w}" y="${-h * 1.2}" width="${w * 2}" height="${h * 1.3}" fill="${c.shade}"/>
    <path transform="translate(${-w * 0.05} ${-h * 0.02})" d="${d}" fill="${c.base}"/>
    ${pattern}
    <ellipse cx="${-w * 0.3 + fx * 0.3}" cy="${-h * 0.2}" rx="${w * 0.06}" ry="${h * 0.13}" fill="${c.light}" opacity=".7"/></g>`;
}

// No dot is cut by the edge of the coat: white bites would spoil her outline on the snow.
function dots(C) {
  const rows = [[31, [-123, -41, 41, 123]], [93, [-156, -82, 0, 82, 156]], [155, [-123, -41, 41, 123]], [213, [-82, 0, 82]]];
  return `<g fill="${C.snow.base}">${rows.map(([y, xs]) => xs.map(x => `<circle cx="${x}" cy="${-y}" r="17"/>`).join('')).join('')}</g>`;
}

export const pom = (kit, id) => {
  const C = kit.color;
  return {
    c: C.coral, size: 0.87, w: 366, h: 512, j: -222, jw: 170,
    outline: POM, skin: skin(id, POM, C.coral, 366, 512, -2, dots(C)), under: bun(C), over: hair(C), scarf: collar(C),
    face: o => faceOf(kit, -2, -366, 86, { plate: '', brow: true, ...o }),
  };
};
export const bo = (kit, id) => {
  const C = kit.color;
  return {
    c: C.leaf, size: 1, w: 184, h: 250, j: -76, jw: 92,
    outline: BO, skin: skin(id, BO, C.leaf, 184, 250, -4, zigzag(C.lime.light, 23, 226, 11)), under: nightcap(C),
    face: o => faceOf(kit, -4, -142, 54, o),
  };
};
export const pip = (kit, id) => {
  const C = kit.color;
  return {
    c: C.berry, size: 1, w: 130, h: 176, j: -52, jw: 63,
    outline: PIP, skin: skin(id, PIP, C.berry, 130, 176, 0, `<path transform="translate(0 -24)" d="${kit.art.starPath(18)}" fill="${C.sun.base}"/>`), under: sprout(C),
    face: o => faceOf(kit, 0, -102, 48, { eye: 0.16, ...o }),
  };
};
