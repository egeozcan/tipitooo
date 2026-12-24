// Who lives in tonight's street. The first play teaches one thing at a time; later ones shuffle.
import { WORKS } from './recipe.js';
import { PARCELS } from './parcel-art.js';
import { SNACKS } from './snack-art.js';

const EVERYBODY = Object.keys(WORKS);
const PRANKS = ['mix', 'swap', 'plug'];

export function makePlan(kit) {
  const plays = kit.load('plays', 0);
  const first = plays === 0;
  const doors = first ? firstDoors(kit) : laterDoors(kit);
  kit.save('opening', doors[0][0]);
  // Mixes on the first play; afterwards swaps, plugs, mixes, and round again.
  const prank = first ? 'mix' : PRANKS[plays % PRANKS.length];
  return { first, doors, prank, parcels: kit.shuffle(PARCELS), shelf: openingShelf(kit, doors[0][0], first) };
}

const firstDoors = kit => [
  ['cat'],
  ['mouse', 'frog'],
  ['mouse', 'cat'],
  kit.pick([['frog', 'badger', kit.pick(['cat', 'mouse'])], [kit.pick(['cat', 'mouse']), 'frog', 'badger'], ['frog', kit.pick(['cat', 'mouse']), 'badger']]),
];

function laterDoors(kit) {
  const opening = kit.pick(EVERYBODY.filter(d => d !== kit.load('opening', 'cat')));
  const second = kit.shuffle(EVERYBODY.filter(d => d !== opening)).slice(0, 2);
  const fresh = EVERYBODY.find(d => d !== opening && !second.includes(d));
  const third = kit.shuffle([fresh, kit.pick(EVERYBODY.filter(d => d !== fresh))]);
  const visits = d => [opening, ...second, ...third].filter(v => v === d).length;
  const last = kit.shuffle(EVERYBODY).sort((a, b) => visits(a) - visits(b)).slice(0, 3);
  return [[opening], second, third, kit.shuffle(last)];
}

// Round 1 offers only what works, so it cannot go wrong.
const openingShelf = (kit, door, first) => kit.shuffle(first ? ['carrot', 'cream'] : kit.shuffle(WORKS[door]).slice(0, 2));

// A snack that does not work here, if possible one whose joke this child has not seen yet.
export function wrongSnack(kit, door) {
  const wrong = SNACKS.filter(s => !WORKS[door].includes(s));
  const seen = kit.load('seen', []);
  const fresh = wrong.filter(s => !seen.includes(`${door}+${s}`));
  return kit.pick(fresh.length ? fresh : wrong);
}

export function remember(kit, gag) {
  const seen = kit.load('seen', []);
  if (!seen.includes(gag)) kit.save('seen', [...seen, gag]);
}
