// The four rounds: chicks to fetch, cobs to choose, and what happens when a try falls short or flies past.
import { LINES, pops } from './lines.js';
import { PAIRS, ROUND2_TRAYS, TALL_TRAYS, bestCob, refill } from './rules.js';
import { createTray } from './tray.js';

const NUDGE_MS = 3000; // a cob hops this often while he waits
const GAP_LADDER_AFTER = 700;
const RECAP = 1300; // all the bales of round 4 light up once more, while Tipi says the sum

export function createRounds(kit, farm, plays) {
  const { layout, stack, pony, chicks, manners, rides, talk, audience } = farm;
  let round = null; // see begin()
  let ready = false;
  let recap = null; // runs while Tipi praises round 4
  let sleepyFrom = plays === 0 ? 2 : kit.int(2, 3); // the ear nods off once per game

  const tray = createTray(kit, {
    ...farm,
    mode: () => (round.help > 0 ? 'match' : round.number === 1 ? 'light' : 'tune'),
  });
  farm.tray = tray;

  const gaps = () => chicks.above(pony.k).map(c => c.bale - pony.k);
  const best = () => {
    const cobs = tray.present();
    return cobs[bestCob({ gaps: gaps(), numbers: cobs.map(c => c.n) })];
  };

  kit.every(NUDGE_MS, () => {
    if (!ready || tray.held) return;
    const right = round.help > 0 && best();
    if (right) right.hop();
    else tray.hopOne();
  });

  // --- one round ---

  function begin(number, line, { wait = 1500 } = {}) {
    round = { number, help: 0, tries: 0, fed: [] }; // fed: the cobs that brought him to where he stands
    talk.task(line, { wait, ready: () => ready });
  }

  async function solve() {
    while (chicks.dreamers().length) {
      farm.riding = false;
      manners.calm(true);
      kit.thaw(); // the hint hand starts counting afresh
      ready = true;
      const cob = await tray.feed();
      ready = false;
      farm.riding = true;
      talk.dropTask();
      const before = gaps();
      round.fed.push(cob.n);
      const sleepy = nodsOff(cob.n, before);
      const trip = await rides.ride(cob, { counted: round.number !== 3 || round.help > 0, sleepy });
      if (round.number === 3 && !round.help) talk.now(pops(trip.n));
      await settle(trip, cob);
    }
  }

  function nodsOff(n, before) {
    if (round.number < sleepyFrom || n < 2 || round.help || !before.includes(n)) return false;
    sleepyFrom = Infinity;
    return true;
  }

  // He has stopped for good. Is there a chick? One above? Or did he fly past?
  async function settle(trip, cob) {
    const here = chicks.at(pony.k);
    if (here) {
      await chicks.rescue(here);
      round.tries = 0;
      await kit.wait(120);
    }
    const missing = gaps();
    if (missing.length) {
      if (here) talk.after(LINES.oneMore);
      else fellShort(missing[0]);
      restock(cob, false);
      kit.after(here ? 300 : GAP_LADDER_AFTER, showGap);
      await kit.wait(here ? 200 : 420);
      return;
    }
    if (!chicks.dreamers().length) return;
    if (!here) wentTooFar(trip.to);
    await lookBack();
    const back = chicks.above(trip.from).length ? trip.from : 0;
    await rides.slideTo(back);
    round.fed = back ? round.fed.slice(0, -1) : [];
    if (!here) {
      countTry();
      kit.miss(chicks.above(pony.k)[0].sprite);
    }
    restock(cob, !here);
  }

  function fellShort(gap) {
    if (round.number === 4 && round.fed.length === 1) talk.after(LINES.more);
    else {
      if (round.number > 1) countTry();
      if (round.number > 1) talk.after(gap === 1 ? LINES.nearly : talk.pick('short'));
    }
    pony.pose('reach', 'normal');
    pony.open(0.3);
    pony.lookAt(() => chicks.above(pony.k)[0]?.sprite);
    const nearest = chicks.above(pony.k)[0];
    chicks.reachDown(nearest, true);
    chicks.peep(nearest, { vol: 0.5 });
    chicks.dream(nearest);
    kit.after(1500, () => { if (nearest.state === 'stuck') chicks.reachDown(nearest, false); });
  }

  // The bales that are still missing light up one by one: that is what he needs next.
  function showGap() {
    const from = pony.k, [gap] = gaps();
    if (!gap) return;
    stack.ladder(from, gap, { vol: 0.35, go: () => !farm.riding && !tray.held && pony.k === from });
  }

  function wentTooFar(spot) {
    const kind = layout.kind(spot);
    talk.after(LINES[kind] || talk.pick('far'));
  }

  async function lookBack() {
    pony.pose('stand', 'normal');
    pony.open(0.2, 0.7);
    pony.lookAt(() => chicks.dreamers()[0]?.sprite);
    kit.sfx('hum', { pitch: 1.5, vol: 0.6 });
    await kit.wait(330);
  }

  function countTry() {
    round.tries++;
    round.help = Math.max(round.help, round.tries - 1);
  }

  // --- the tray ---

  function restock(cob, tooFar) {
    const missing = gaps();
    if (!missing.length) return;
    if (round.help >= 2) return allExact(cob.slot, missing[0]);
    const n = refill({ gaps: missing, others: tray.numbers(), wentTooFar: tooFar, keepEmpty: round.number === 4, pick: kit.pick });
    if (n) kit.after(120, () => tray.put(cob.slot, n));
  }

  // Three tries: now every cob is the right one, even the one in the child's hand.
  function allExact(emptySlot, n) {
    tray.present().forEach(c => tray.change(c, n));
    kit.after(120, () => tray.put(emptySlot, n));
  }

  // --- the story of each round ---

  const [first, second, third, fourth, smallest] = chicks.all;
  async function comingHome() {
    await rides.slideTo(0);
    stack.untagAll();
  }

  const story = {
    async one() {
      begin(1, LINES.start, { wait: 300 });
      chicks.show(first);
      chicks.stuckOn(first, 3);
      kit.after(350, () => { chicks.dream(first); chicks.peep(first); });
      ready = true;
      tray.fill([1, 1, 1]);
      await firstFeeds();
      return LINES.cheerTwo;
    },

    async two() {
      const bale = kit.int(3, 4);
      begin(2, LINES.which);
      talk.after(LINES.wish);
      audience.join(0);
      chicks.climb(second, bale);
      await tray.fill(kit.shuffle(ROUND2_TRAYS[bale]));
      await solve();
      await comingHome();
      return LINES.cheerExact(round.fed.at(-1));
    },

    async three() {
      const last = kit.load('pair', -1);
      const pair = kit.pick(PAIRS.map((_, i) => i).filter(i => i !== last));
      kit.save('pair', pair);
      const [a, b] = PAIRS[pair];
      begin(3, LINES.twoChicks);
      audience.join(1);
      chicks.climb(third, b);
      chicks.climb(fourth, a, 380);
      await tray.fill(kit.shuffle([a, b - a, b]));
      await solve();
      await comingHome();
      return LINES.cheerBoth;
    },

    async four() {
      const top = plays === 0 ? 5 : plays === 1 ? 6 : kit.int(5, 7);
      begin(4, LINES.high);
      const grown = top > 5 && stack.growTo(top);
      chicks.climb(smallest, top, grown ? 300 : 0);
      await Promise.all([grown, tray.fill(kit.shuffle(TALL_TRAYS[top]))]);
      await solve();
      pony.pose('wide', 'happy');
      // This is how much the two cobs made together: Tipi says it, and the bales show it.
      stack.untagAll();
      recap = stack.ladder(0, top, { step: RECAP / top, tags: true });
      return LINES.cheerSum(round.fed, top);
    },
  };

  // Round 1 is the rule itself: one kernel, one pop. Then two.
  async function firstFeeds() {
    manners.calm(true);
    let cob = await feedOnce();
    chicks.reachDown(first, true);
    pony.pose('reach', 'normal');
    pony.lookAt(() => first.sprite);
    chicks.peep(first);
    await kit.wait(300);
    talk.after(LINES.rule);
    tray.put(cob.slot, 1);
    tray.present().forEach((c, i) => kit.after(300 + i * 160, () => tray.change(c, 2)));
    kit.after(500, showGap);
    await kit.wait(900);
    farm.riding = false;
    manners.calm(true);
    kit.thaw();
    chicks.reachDown(first, false);
    cob = await feedOnce();
    await chicks.rescue(first);
    await kit.wait(200);
    await comingHome();
  }

  async function feedOnce() {
    ready = true;
    const cob = await tray.feed();
    ready = false;
    farm.riding = true;
    talk.dropTask();
    await rides.ride(cob);
    return cob;
  }

  // Down to the yard with all five chicks, and the stack is back to five bales for the finale.
  async function sledgeRide() {
    await recap;
    farm.sledge.under(pony);
    const extra = layout.bales > 5 ? kit.wait(500).then(() => stack.shrinkTo(5)) : null;
    await comingHome();
    await extra;
    pony.stand(0);
    farm.sledge.off();
  }

  return {
    story, sledgeRide,
    nextMove() {
      if (ready && tray.waiting) {
        const cob = best();
        return cob && !cob.held ? { drag: [cob.sprite, pony.mouthPoint()] } : null;
      }
      return rides.nextMove();
    },
  };
}
