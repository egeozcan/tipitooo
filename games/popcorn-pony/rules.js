// Which numbers lie on the tray. Pure functions: `gaps` are the distances to the chicks above him, nearest first.

const ALL = [1, 2, 3, 4, 5];

export const ROUND2_TRAYS = { 3: [2, 3, 5], 4: [2, 4, 5] };
export const PAIRS = [[2, 5], [1, 4], [3, 5], [1, 5]];
export const TALL_TRAYS = { 5: [4, 1, 3, 2], 6: [5, 1, 4, 2], 7: [5, 2, 4, 3] };

// The number for an eaten cob's empty place, or null to leave it empty.
// One cob on the tray always reaches a chick exactly.
export function refill({ gaps, others, wentTooFar, keepEmpty, pick }) {
  const fit = Math.min(gaps[0], 5);
  if (!others.some(n => gaps.includes(n))) return fit;
  if (keepEmpty) return null;
  const free = ALL.filter(n => !others.includes(n));
  if (!wentTooFar) return pick(free);
  const smaller = free.filter(n => n < fit);
  return smaller.length ? pick(smaller) : fit;
}

// The index of the cob a child should really feed next.
export function bestCob({ gaps, numbers }) {
  const index = n => numbers.indexOf(n);
  const exact = gaps.map(index).find(i => i >= 0);
  if (exact !== undefined) return exact;
  // No single cob is enough: the largest one whose partner is on the tray.
  const [gap] = gaps;
  const pairs = numbers.map((n, i) => ({ n, i })).filter(({ n, i }) => n < gap && numbers.some((m, j) => j !== i && m === gap - n));
  const smaller = numbers.map((n, i) => ({ n, i })).filter(({ n }) => n < gap);
  const list = (pairs.length ? pairs : smaller).sort((a, b) => b.n - a.n);
  return list.length ? list[0].i : numbers.length ? 0 : -1;
}
