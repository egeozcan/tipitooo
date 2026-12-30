// The laws of the game, without a picture: who sits in whom, and what a drop does.
// P = Pip, S = small guest, B = Bo, T = big guest, G = Auntie Pom (who is never carried).
export const RANK = { P: 1, S: 1, B: 2, T: 3, G: 4 };

// `a` is let go on `b`. Smaller goes in, as deep as he fits; null means he is not smaller and lands on top.
// path: everybody who opens, from the outside in. seat: who takes him. out: who sat there and flies.
export function drop(inside, a, b) {
  if (RANK[b] <= RANK[a]) return null;
  const path = [b];
  while (inside[path.at(-1)] && RANK[inside[path.at(-1)]] > RANK[a]) path.push(inside[path.at(-1)]);
  const seat = path.at(-1);
  return { inside: { ...inside, [seat]: a }, path, seat, out: inside[seat] || null };
}

export const roots = (cast, inside) => cast.filter(k => !Object.values(inside).includes(k));
export const outside = (cast, inside) => roots(cast, inside).filter(k => k !== 'G');
export const biggest = who => [...who].sort((a, b) => RANK[b] - RANK[a])[0] || null;

// The way of the hint hand: always the biggest one outside, into Auntie Pom.
export function bestDrop(cast, inside) {
  const who = biggest(outside(cast, inside));
  return who ? [who, 'G'] : null;
}

// Everybody inside `d`, from the outside in.
export function chain(inside, d) {
  const out = [];
  for (let k = inside[d]; k; k = inside[k]) out.push(k);
  return out;
}
