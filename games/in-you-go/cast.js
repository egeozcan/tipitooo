// Who comes today, and what a doll measures in stage units.
import { bo, pip, pom } from './art-dolls.js';
import { GUESTS } from './art-guests.js';

const DRAW = { pom, bo, pip, ...GUESTS };
export const drawingOf = (kit, kind, id) => DRAW[kind](kit, id);

// half: half the body box. eyes: height of the eyes. stand: how deep somebody stands in the seat he looks out of.
// hat: where somebody's top lands on his head. sway: how much of him shows above the join when a doll in him opens.
export const SIZE = {
  G: { half: [159, 223], stand: 0 },
  T: { half: [125, 122], eyes: 146, stand: 104, hat: 250 },
  B: { half: [92, 104], eyes: 142, stand: 84, hat: 226 },
  P: { half: [66, 84], eyes: 102, stand: 36, hat: 160 },
  S: { half: [66, 84], eyes: 150, stand: 36, hat: 160 },
};

const DAYS = [
  { sky: 'noon', big: 'teapot', trick: 'sneeze' },
  { sky: 'evening', big: 'cactus', trick: 'laugh' },
  { sky: 'stars', big: 'elephant', trick: 'yawn' },
];

// Whoever lives in the house with today's big guest, and comes out when he goes home.
export const housemate = kind => DAYS[(DAYS.findIndex(d => d.big === kind) + 1) % DAYS.length].big;

// Three days times two small guests, so six plays differ before one comes back.
export function castFor(plays) {
  const odd = plays % 2 === 1;
  return { ...DAYS[plays % 3], small: odd ? 'mouse' : 'snail', boStays: odd };
}
