// Test of state.js: runs through every reachable state. node games/in-you-go/laws.mjs
import { bestDrop, drop, goal, outside, roots } from './state.js';

const key = inside => JSON.stringify(Object.entries(inside).sort());
const options = (cast, inside) => outside(cast, inside).flatMap(a => roots(cast, inside).filter(b => b !== a && drop(inside, a, b)).map(b => [a, b]));
function reachable(cast, start) {
  const seen = new Map([[key(start), start]]);
  for (const state of seen.values()) for (const o of options(cast, state)) {
    const next = drop(state, ...o).inside;
    if (!seen.has(key(next))) seen.set(key(next), next);
  }
  return [...seen.values()];
}
const assert = (ok, what) => { if (!ok) { console.error(`FAIL ${what}`); process.exitCode = 1; } };

const ROUNDS = [
  ['round 1', ['G', 'P'], {}, 1, 1],
  ['round 2', ['G', 'P', 'B'], { G: 'P' }, 2, 2],
  ['round 3, all out', ['G', 'P', 'B', 'T'], {}, 3, 6],
  ['round 3, Bo stayed in', ['G', 'P', 'B', 'T'], { G: 'B' }, 3, 4],
  ['round 4, all out', ['G', 'P', 'B', 'T'], {}, 4, 4, true],
  ['round 4, Pip in Bo', ['G', 'P', 'B', 'T'], { B: 'P' }, 2, 2, true],
];
for (const [name, cast, start, byHand, byTaps, tower] of ROUNDS) {
  const states = reachable(cast, start);
  const ends = new Set();
  let most = 0;
  for (let state of states) {
    if (!outside(cast, state).length) ends.add(key(state));
    let n = 0;
    while (outside(cast, state).length && n < 20) { state = drop(state, ...bestDrop(cast, state, tower)).inside; n++; }
    most = Math.max(most, n);
  }
  // Only taps: anybody outside, in any order, goes where he wants to go.
  let taps = 0;
  const tap = (state, n) => {
    if (n > 12) return assert(false, `${name}: tapping never ends`);
    taps = Math.max(taps, n);
    for (const a of outside(cast, state)) tap(drop(state, a, goal(cast, state, a, tower)).inside, n + 1);
  };
  tap(start, 0);
  assert(most <= byHand, `${name}: the hand needs ${most} drops`);
  assert(taps <= byTaps, `${name}: tapping needs ${taps}`);
  assert(ends.size === 1, `${name}: ${ends.size} different endings`);
  console.log(`${name}: ${states.length} states, the hand needs at most ${most}, tapping at most ${taps}, ${ends.size} ending`);
}
const cast = ['G', 'T', 'B', 'P', 'S'];
const flight = drop({ G: 'T', T: 'B', B: 'P' }, 'S', 'G');
assert(flight.out === 'P' && flight.path.length === 3, 'the small guest throws Pip out');
const push = drop(flight.inside, 'P', 'G');
assert(push.out === 'S' && push.seat === 'B' && outside(cast, push.inside).join() === 'S', 'Pip gives the push');
