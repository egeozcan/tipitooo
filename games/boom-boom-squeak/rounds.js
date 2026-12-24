// The four rounds: which patterns, which holes, and what the child can do about them.
import { KINDS } from './shapes.js';
import { cap, LINES, WORD } from './lines.js';

const TOTAL = 5;

// All five things are met before round 4. The very first visit is always the same: a PARP within
// a second, then the title of the game.
export function dealThings(kit, visits) {
  if (!visits) return { one: ['cushion', 'mattress'], two: ['drum', 'duck'], three: kit.shuffle(['washtub', 'mattress', 'drum']), order: kit.shuffle(KINDS) };
  const [a, b, c, d, e] = kit.shuffle(KINDS);
  return { one: [a, b], two: [c, d], three: kit.shuffle([e, kit.pick([a, b]), kit.pick([c, d])]), order: kit.shuffle(KINDS) };
}

// What a child should do about the first empty puddle, or null while something else is going on.
export function layMove(g) {
  const { path, kerb, help, world } = g;
  const gap = path.gap();
  if (!gap || help.quiet || g.busy || !world.settledOn(world.view().f)) return null;
  const helped = gap.ghost || gap.misses > 1;
  const picked = !helped && (kerb.held || g.now < kerb.pickedUntil) && kerb.pile(kerb.picked);
  const pile = picked || kerb.pile(gap.free ? g.deal.order[[0, 2, 3, 4][g.freeLaid % 4]] : gap.want);
  return pile && !pile.front.removed ? { drag: [pile.front, kerb.gapPoint()] } : null;
}

export async function roundOne(g) {
  const { kit, path, kerb, walk } = g;
  kit.progress(0, TOTAL);
  g.move = () => layMove(g);
  // Only the thing that fits lies on the kerb; the other one pops up once it is laid.
  const offer = () => {
    const gap = path.gap();
    if (gap && !kerb.pile(gap.want)) kerb.show([gap.want]);
    if (!gap) kerb.hide();
  };
  kerb.onLay = () => kit.after(120, offer);
  offer();
  await walk.to(7);
  kerb.onLay = null;
}

export async function roundTwo(g) {
  const { kit, deal, visits } = g;
  const [a, b] = deal.two;
  const abb = visits > 0 && kit.chance(0.5);
  await choosing(g, { start: 8, pattern: (abb ? 'abb' : 'aab').repeat(3), names: { a, b }, holes: [5, 6, 7, 8], line: LINES.choose, mat: 17 });
}

export async function roundThree(g) {
  const { kit, deal, visits } = g;
  const [a, b, c] = deal.three;
  const late = visits > 1 && kit.chance(0.5);
  await choosing(g, { start: 18, pattern: 'abcabcabc', names: { a, b, c }, holes: late ? [5, 7, 8] : [4, 6, 8], line: LINES.holes, mat: 27 });
}

async function choosing(g, { start, pattern, names, holes, line, mat }) {
  const { kit, path, kerb, walk, help } = g;
  path.open(start, [...pattern].map(l => names[l]), holes, 3);
  path.mat(mat, 700);
  kerb.show(kit.shuffle(Object.values(names)));
  walk.shaker = true;
  help.ladder = true;
  help.explain(line);
  g.move = () => layMove(g);
  await walk.to(mat);
  kerb.hide();
  help.ladder = false;
}

// Round 4: three puddles that take anything, then the same three again.
export async function inventing(g) {
  const { path, kerb, walk, help, talk, deal } = g;
  path.round = { start: 28, period: 3 };
  for (const [k, i] of [28, 29, 30].entries()) path.add(i, { free: true, delay: k * 90 });
  kerb.show(deal.order);
  g.freeLaid = 0;
  g.laidOne = s => {
    g.freeLaid++;
    talk.hush();
    talk.small(`${cap(WORD[s.kind])}!`);
  };
  help.explain(LINES.invent);
  help.patient = help.teasing = true;
  g.move = () => layMove(g);
  await walk.to(30);
  help.teasing = false;
  g.laidOne = null;

  const mine = [28, 29, 30].map(i => path.get(i).kind);
  await showItAgain(g, mine);
  help.ladder = true;
  await walk.to(33);
  help.ladder = false;
  kerb.hide();
  return mine;
}

// The camera slides along until all six places are in the picture; the three steps play once and
// throw a see-through copy of themselves three places on.
async function showItAgain(g, mine) {
  const { kit, path, world, talk } = g;
  const at = g.clock();
  g.busy = true;
  await at(260);
  world.framing = () => ({ f: 31, ax: kit.pos(800, 465) });
  mine.forEach((want, k) => path.add(31 + k, { want, delay: k * 90 }));
  // Laid ahead or not, nothing may be dropped here before the ghosts have shown what is meant.
  await at(800);
  const words = mine.map((k, i) => (i ? WORD[k] : cap(WORD[k])));
  for (const [k, kind] of mine.entries()) {
    g.help.light(28 + k);
    path.throwGhost(path.get(31 + k), { lasting: false, kind, from: 28 + k });
    await at(1100 + k * 300);
  }
  talk.instruct(LINES.again(words));
  await at(2550);
  world.framing = null;
  g.busy = false;
}
