// Rounds 1–4: a sneeze, a tangle of shadows, and everybody safely back on the log.
import { COLUMNS } from './layout.js';
import { PUPPETS } from './hand-art.js';
import { LINES } from './talk.js';

const EASY_SET = ['snail', 'beaver', 'frog'];
const OTHER_SET = ['duck', 'squirrel', 'boar'];
const TINY = ['snail', 'frog', 'duck', 'squirrel'];
const TALL = [0.9, 1, 1.1];

// Who comes in which round. The first two plays are fixed, so the best jokes come first.
export function chooseCast(kit) {
  const plays = kit.load('plays', 0);
  const lastFirst = kit.load('first', null);
  const lookAlikes = plays === 0 ? EASY_SET : plays === 1 ? OTHER_SET : kit.pick([EASY_SET, OTHER_SET]);
  const others = [...(lookAlikes === EASY_SET ? OTHER_SET : EASY_SET), 'heron'];
  const firsts = plays === 0 ? ['duck', 'squirrel'] : plays === 1 ? ['snail', 'frog'] : others.filter(k => k !== 'heron');
  const first = kit.pick(firsts.filter(k => k !== lastFirst));
  const trio = others.filter(k => k !== first);
  const swapped = plays === 0 ? ['heron', 'boar'] : plays === 1 ? ['heron', kit.pick(trio.filter(k => k !== 'heron'))] : kit.shuffle(trio).slice(0, 2);
  kit.save('plays', plays + 1);
  kit.save('first', first);
  return { first, trio, swapped, lookAlikes, puppet: PUPPETS[plays % PUPPETS.length] };
}

// A shuffle in which nobody's shadow lies right below its owner, so there is always something to find.
function deranged(kit, list) {
  const out = kit.shuffle(list);
  return out.some((v, i) => v === list[i]) ? [...list.slice(1), list[0]] : out;
}

export function createRounds(forest, stick, cast) {
  const { kit, magnus, talk } = forest;
  let nosy = false; // he is waiting for a poke

  // Everybody who is still on the grass makes room, and the new ones hop in from the right.
  async function arrive(kinds) {
    forest.arriving = true;
    for (const c of forest.critters) if (c.status === 'grass') stick.sit(c);
    const { stage } = kit;
    const newcomers = kinds.map((kind, i) => {
      const c = forest.add(kind, { spot: COLUMNS[i] });
      stick.makeSticky(c);
      const home = c.home();
      c.sprite.set({ x: stage.view.x + stage.view.w + 160, y: home.y });
      kit.after(i * 60, () => {
        c.leap(home, 640, 120);
        kit.sfx('boing', { pitch: c.pitch, vol: 0.3 });
      });
      return c;
    });
    forest.restack();
    await kit.wait(700);
    forest.arriving = false;
    return newcomers;
  }

  async function sneeze(opts) {
    nosy = true;
    const byChild = await magnus.windUp(opts);
    nosy = false;
    // With nothing to show this only takes away a hint hand that is still pointing at the nose.
    if (!byChild) kit.showHint();
  }

  function blowOff(critters, { long = 0 } = {}) {
    const slots = critters.map(c => c.slot);
    const spots = critters.length === 1 ? slots : deranged(kit, slots);
    return critters.map((c, i) => {
      stick.floatUp(c, slots[i]);
      return stick.throwDown(c, spots[i], { delay: 20 + 150 * i, long, tall: long ? 1 : kit.pick(TALL) });
    });
  }

  const tied = ([goo, critter]) => goo.wearer === critter && goo.status === 'loose';

  // The mixed-up pairs take turns showing off. The second go comes with a word from Tipi, later ones are quieter.
  async function showOff(pairs, gap) {
    const goes = pairs.map(() => 0);
    for (let turn = 0; pairs.some(tied); turn++) {
      const i = turn % pairs.length;
      const [goo, critter] = pairs[i];
      if (!tied(pairs[i])) { await kit.wait(100); continue; }
      if (++goes[i] === 2) talk.chat(LINES.like(critter.kind, goo.kind));
      if (!goo.show && !critter.show) await forest.perform(goo.kind, [goo, critter], { vol: goes[i] < 3 ? 1 : 0.5 });
      await kit.wait(gap);
    }
  }

  // --- the rounds ---
  async function first() {
    const c = forest.add(cast.first, { spot: 'solo', slot: 'solo' });
    stick.makeSticky(c);
    kit.progress(0, 5);
    const done = stick.begin({ number: 1, count: 1, cheer: () => LINES.cheers[0] });
    await kit.wait(300);
    await magnus.windUp({ step: 370, patience: 1100 });
    talk.now(LINES.sorry);
    const [thrown] = blowOff([c]);
    talk.instruct(LINES.start, () => c.status === 'air');
    thrown.then(goo => { goo.reachFor = c; });
    await done;
  }

  async function mixup() {
    const critters = await arrive(kit.shuffle(cast.trio));
    critters.forEach((c, i) => { c.slot = COLUMNS[i]; });
    let poked = false;
    talk.instruct(LINES.boop, () => !poked);
    await sneeze({ patience: 6000, hintAt: 2500 });
    poked = true;
    const done = stick.begin({ number: 2, count: 3, cheer: () => LINES.cheers[1] });
    const goos = await Promise.all(blowOff(critters));
    talk.instruct(LINES.mixup, () => forest.floating().length > 0);
    await kit.wait(250);
    const [a, b] = cast.swapped.map(kind => goos.find(g => g.kind === kind));
    const pairs = [[a, b.owner], [b, a.owner]].filter(([goo, critter]) => goo.status === 'loose' && !goo.held && critter.status === 'air' && !critter.held);
    for (const [goo, critter] of pairs) {
      kit.sfx('whoosh', { pitch: 1.3 });
      stick.tie(goo, critter, 500);
      critter.squish.kick(5);
    }
    kit.after(600, () => showOff(pairs, 350));
    await done;
  }

  async function lookAlikes() {
    const critters = await arrive(kit.shuffle(cast.lookAlikes));
    critters.forEach((c, i) => { c.slot = COLUMNS[i]; c.coldUntil = Infinity; });
    kit.sfx('shaker', { vol: 0.5 });
    await sneeze({ patience: 3500 });
    const done = stick.begin({ number: 3, count: 3, cheer: () => LINES.cheers[2] });
    for (const c of critters) {
      c.coldUntil = 0;
      c.redraw(true);
      c.squish.kick(8);
      kit.sfx('pop', { pitch: c.pitch });
    }
    blowOff(critters);
    talk.instruct(LINES.same, () => forest.floating().length > 0);
    await done;
  }

  async function giant() {
    const settled = kit.shuffle(forest.sitters().filter(c => !c.lift));
    const a = settled.find(c => TINY.includes(c.kind));
    const b = settled.find(c => c !== a);
    [a, b].forEach((c, i) => {
      stick.standUp(c);
      Object.assign(c, { status: 'grass', spot: ['patting', 'waiting'][i], slot: ['near', 'far'][i] });
      kit.after(i * 90, () => c.leap(c.home(), 640, 130));
      kit.after(900 + i * 300, () => { c.bounce(30); c.lean.kick(-60); kit.sfx('pop', { pitch: c.pitch, vol: 0.4 }); });
    });
    for (const c of forest.critters) if (c.status === 'grass' && c !== a && c !== b) stick.sit(c);
    forest.restack();
    await kit.wait(700);
    await sneeze({ patience: 3500, size: 1.3 });
    const done = stick.begin({ number: 4, count: 3, cheer: last => (last === magnus ? LINES.cheers[3] : LINES.evenGiant) });
    blowOff([a, b], { long: 1 });
    await kit.wait(350);
    talk.instruct(LINES.giant, () => magnus.status === 'air');
    magnus.drift();
    stick.floatUp(magnus, 'giant');
    const goo = await stick.throwDown(magnus, 'giant', { delay: 250, long: 1 });
    await kit.wait(350);
    const wearer = [a, b].find(c => c.status === 'air' && !c.held && !c.tie);
    if (wearer && goo.status === 'loose' && !goo.held) {
      kit.sfx('whoosh', { pitch: 0.8 });
      stick.tie(goo, wearer, 500);
      kit.after(550, () => showOff([[goo, wearer]], 1200));
    }
    await done;
  }

  return {
    async play() {
      for (const [i, round] of [first, mixup, lookAlikes, giant].entries()) {
        forest.setHour(i);
        await round();
      }
    },
    // The nose comes first, whenever it is waiting.
    suggest: () => (nosy ? { tap: magnus.nose() } : null),
  };
}
