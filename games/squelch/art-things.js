// Things that have been lying in the mud. Each is about 90 units across; the moving part is called "trick".
import { color as C } from './house.js';

export const THINGS = {
  cup: () => `<g class="trick"><path d="M34-22C66-28 66 20 32 14" stroke="${C.coral.shade}" stroke-width="12" fill="none"/><path d="M-42-34H42C42 16 26 34 0 34S-42 16-42-34Z" fill="${C.snow.shade}"/><path d="M-42-34H30C30 10 14 28-6 32C-30 28-42 10-42-34Z" fill="#fff"/><ellipse cy="-34" rx="42" ry="10" fill="${C.coral.light}"/><path d="M0 18C-26 0-16-16 0-6C16-16 26 0 0 18Z" fill="${C.coral.base}"/></g>`,
  bucket: () => `<g class="trick"><path d="M-52 36C-52 92 52 92 52 36" stroke="${C.stone.base}" stroke-width="9" fill="none"/><path d="M-40-44Q0-56 40-44L56 38H-56Z" fill="${C.sun.shade}"/><path d="M-40-44Q-20-50 14-49L24 38H-56Z" fill="${C.sun.base}"/><ellipse cy="38" rx="56" ry="13" fill="${C.sun.light}"/><circle cx="-8" cy="-8" r="14" fill="${C.coral.base}"/></g>`,
  umbrella: () => `<path d="M0 60V-60" stroke="${C.cocoa.base}" stroke-width="9"/><path d="M0 60q0 18 18 16" stroke="${C.cocoa.base}" stroke-width="9" fill="none" stroke-linecap="round"/><g class="trick"><path d="M-84-34C-78-104 78-104 84-34Q63-52 42-34Q21-52 0-34Q-21-52-42-34Q-63-52-84-34Z" fill="${C.coral.base}"/><path d="M-42-34Q-36-84 0-88Q36-84 42-34Q21-52 0-34Q-21-52-42-34Z" fill="#fff"/><path d="M42-34Q40-70 0-88Q76-90 84-34Q63-52 42-34Z" fill="${C.coral.shade}" opacity=".5"/></g><circle cy="-92" r="7" fill="${C.cocoa.base}"/>`,
  bell: () => `<g class="trick"><path d="M-14-52A14 14 0 0 1 14-52" stroke="${C.sun.shade}" stroke-width="10" fill="none"/><circle cx="0" cy="40" r="15" fill="${C.tangerine.shade}"/><path d="M0-50C34-50 36-16 40 10Q44 26 56 34H-56Q-44 26-40 10C-36-16-34-50 0-50Z" fill="${C.sun.shade}"/><path d="M0-50C20-50 16-14 18 10Q20 28 26 34H-56Q-44 26-40 10C-36-16-34-50 0-50Z" fill="${C.sun.base}"/><path d="M-24 8C-24-12-20-28-8-34" stroke="${C.sun.light}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M-50 26H50" stroke="${C.tangerine.base}" stroke-width="8" stroke-linecap="round"/></g>`,
};
// Where each sits: on the Mud's foot (seen from the ankle) and on somebody's head (up from the top of it).
export const ON_FOOT = {
  cup: { x: -46, y: -208, rot: -12 },
  bucket: { x: 6, y: -186, rot: -5, k: 1.25 },
  umbrella: { x: 4, y: -214, rot: 9, k: 0.95 },
  bell: { x: 26, y: -126, rot: 0, k: 0.8 },
};
export const ON_HEAD = { cup: -26, bucket: -36, umbrella: -66, bell: -26 };
// How far each reaches up from there.
export const TOP = { cup: 44, bucket: 52, umbrella: 100, bell: 66 };
