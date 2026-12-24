// Cheeky Chipmunks: it rains on a tea party, four chipmunks keep everything dry in their cheeks,
// and the child remembers who has what. The smallest one keeps the sun.
import { Finale, pickEncore } from './finale.js';
import { LINES, fill } from './lines.js';
import { Party } from './party.js';
import { ROUNDS, Rain, RollCall, clearTable, deal, swapSeats } from './rounds.js';
import { Wishes } from './wishes.js';

const DOTS = ROUNDS.length + 1;

export default async function start(kit) {
  const plays = kit.load('plays', 0);
  const party = new Party(kit, plays);
  const deals = deal(kit);
  kit.nextMove(() => party.turn?.move?.() ?? null);

  let rain = layTable(0);
  for (let round = 0; round < ROUNDS.length; round++) {
    kit.progress(round, DOTS);
    await rain.start(rainLine(round));
    party.siblings.forEach(s => s.setHungry(false));
    party.weather.clear();
    party.scene.dim(0.1, 850);
    await kit.wait(round === 3 ? 320 : 0);
    const orders = await remember(round);
    await new Wishes(party).grantAll(orders);
    party.turn = null;
    party.bubble.close();
    kit.progress(round + 1, DOTS);
    party.siblings.forEach((s, i) => kit.after(i * 120, () => { s.hop(30); s.show('laugh', 'happy', 1000); }));
    kit.cheer(LINES.roundEnd[round]);
    if (round < ROUNDS.length - 1) rain = await moreRain(round + 1);
    else await kit.wait(1250);
  }

  const encore = pickEncore(kit, plays);
  kit.save('plays', plays + 1);
  kit.save('encore', encore);
  await new Finale(party, encore).run();
  kit.win();

  // --- setting up a round ---
  function layTable(round) {
    const { drops, puddle } = ROUNDS[round];
    const next = new Rain(party, deals[round]);
    party.round = round;
    next.setTable();
    party.nub.setRound(round);
    party.weather.rain(drops);
    party.scene.growPuddles(puddle);
    if (round === 0) {
      party.hideInBurrow(party.siblings[2]);
      next.things.forEach(t => { t.show(true); t.settle(); });
    }
    return next;
  }

  function rainLine(round) {
    if (round === 0) return fill(LINES.rain.first, { want: rain.things[0].id });
    if (plays) kit.after(300, () => party.nub.glance());
    return (plays ? LINES.rain.knowing : LINES.rain.rounds)[round];
  }

  // He peers at the grey sky, whips the cloth, and it all starts again.
  async function moreRain(round) {
    party.crumpet.peer();
    await kit.wait(660);
    await clearTable(party);
    const next = layTable(round);
    party.scene.dim(0.22, 700);
    next.things.forEach((t, i) => t.drop(i * 60));
    if (round === 1) party.comeOut(party.siblings[2]);
    showWarmth(round);
    await kit.wait(580);
    return next;
  }

  // Spring comes early around Nub.
  function showWarmth(round) {
    const { nub, scene, row, weather } = party;
    if (ROUNDS[round].flowers) scene.openNear(nub.sprite, ROUNDS[round].flowers);
    weather.hot = () => ({ ...nub.cheekSpot, r: nub.r.value * 1.1 });
    row.forEach((s, i) => { s.warm = round === 3 || (round === 2 && i === 2); s.restArms(); });
  }

  // The help before the wishes, less of it every round. Returns what he will wish for, in order.
  async function remember(round) {
    const { things, order } = rain;
    const [first, ...others] = kit.shuffle(things);
    if (round === 0) return [[first], ...others.map(t => [t])];
    if (round === 1) {
      await new RollCall(party, 'picture').run();
      // Never first the one that went in last: that would be no memory at all.
      const early = kit.pick(order.slice(0, -1));
      return [[early], ...kit.shuffle(things.filter(t => t !== early)).map(t => [t])];
    }
    if (round === 2) return followTheFace(things);
    return pairFirst(things);
  }

  async function followTheFace(things) {
    const sure = party.misses === 0, lost = party.misses >= 3;
    if (!sure) await new RollCall(party, lost ? 'picture' : 'shape').run();
    let moved = await swapSeats(party, lost ? 1400 : 1000);
    if (sure) moved = await swapSeats(party, 850);
    const start = kit.pick(moved).cheeks.R.thing;
    return [[start], ...kit.shuffle(things.filter(t => t !== start)).map(t => [t])];
  }

  // Two things at once, exactly one of them from the face with two full cheeks.
  function pairFirst(things) {
    const [brave] = party.row;
    const mine = [brave.cheeks.L.thing, brave.cheeks.R.thing];
    const pairs = mine.flatMap(a => things.filter(t => !mine.includes(t) && t.group !== a.group).map(b => [a, b]));
    const pair = kit.shuffle(kit.pick(pairs));
    return [pair, ...kit.shuffle(things.filter(t => !pair.includes(t))).map(t => [t])];
  }
}
