// Laundry Goats: tug patterned washing off a rubber clothesline and feed it to the goat who wears that pattern.
import { BIG_KINDS, DYES, KINDS, PATTERNS } from './cloth.js';
import { createHugs } from './hugs.js';
import { createNests } from './nests.js';
import { createScarf } from './scarf.js';
import { LINES } from './talk.js';
import { createWorld } from './world.js';

const CHAPTERS = 5;

export default async function start(kit) {
  const world = createWorld(kit);
  const { herd, washing, talk } = world;
  const patterns = choosePatterns(kit);
  const hungry = () => washing.left().length > 0; // there is still something to feed them

  kit.nextMove(() => world.nextMove());

  // New washing rides in while the cheer is still playing, so nobody waits.
  await roundOne();
  cheer(1);
  await roundTwo();
  cheer(2);
  await roundThree();
  cheer(3);
  await roundFour();
  cheer(4);
  await finale();

  async function roundOne() {
    kit.progress(0, CHAPTERS);
    const meh = herd.add('meh');
    meh.settle(world.homeOf('meh'));
    world.beginRound();
    washing.hang(threeOfAKind(patterns[0]));
    kit.after(300, () => meh.call());
    talk.instruct(LINES.start, { after: 600, stillToDo: hungry });
    await world.allEaten();
  }

  async function roundTwo() {
    kit.progress(1, CHAPTERS);
    world.solo = false;
    world.beginRound();
    const muh = herd.add('muh'), mih = herd.add('mih');
    herd.get('meh').walkTo(world.homeOf('meh'));
    comeIn(muh, 420, 900);
    comeIn(mih, 420, 700);
    const [many, few] = kit.shuffle(patterns.slice(1));
    washing.hang(mixed([many, many, many, few, few]));
    talk.instruct(LINES.round2, { after: 2200, stillToDo: hungry });
    await world.allEaten();
  }

  async function roundThree() {
    kit.progress(2, CHAPTERS);
    world.beginRound({ pileUp: true });
    world.pace = 1.4;
    const kinds = kit.shuffle(BIG_KINDS).slice(0, 2);
    const dyes = kit.shuffle(DYES);
    washing.hang(kit.shuffle(patterns.flatMap(pattern => kinds.map(kind => ({ pattern, kind }))).map((look, i) => ({ ...look, dye: dyes[i] }))));
    const dye = kit.pick(herd.goats).dye;
    kit.after(2200, () => runColour(dye));
    await world.allEaten();
  }

  async function roundFour() {
    kit.progress(3, CHAPTERS);
    world.pace = 1;
    const scarf = createScarf(world, { dyes: kit.shuffle(DYES).slice(0, 3) });
    world.scenes = [scarf];
    talk.instruct(LINES.round4, { after: 2200, stillToDo: () => scarf.hanging });
    await scarf.finished;
    world.scenes = [];
    scarf.remove();
  }

  // The goats lay the washing, and the farmer's new pyjamas get hugged full of patterns.
  async function finale() {
    kit.progress(4, CHAPTERS);
    const nests = createNests(world);
    world.scenes = [nests];
    nests.layout();
    nests.arrive();
    await nests.finished;
    await kit.wait(380);
    const hugs = createHugs(world, nests);
    world.scenes = [hugs, nests];
    hugs.enter();
    await hugs.finished;
    kit.progress(5, CHAPTERS);
    kit.win();
  }

  // Walks in from beyond the right edge, hungry.
  async function comeIn(goat, outside, ms) {
    const home = world.homeOf(goat.kind);
    goat.settle(home);
    goat.off = { x: kit.stage.view.x + kit.stage.view.w + outside - home.x, y: 0 };
    await goat.walkTo(home, ms);
    goat.call();
    await kit.wait(goat.kind === 'mih' ? 500 : 200);
    herd.yearn(goat, world.nearestWashing(goat));
  }

  // One drop falls, and a wave of a single colour runs along the rope.
  function runColour(dye) {
    const inOrder = washing.left().sort((a, b) => a.sprite.x - b.sprite.x || a.sprite.y - b.sprite.y);
    if (!inOrder.length) return;
    talk.strong(LINES.round3(dye));
    talk.instruct(LINES.look, { after: 1500, stillToDo: hungry });
    kit.sfx('bubble');
    inOrder.forEach((piece, i) => kit.after(200 + i * 110, () => {
      washing.redye(piece, dye);
      world.sound.rung(i, 0, 0.45);
      kit.puff(piece.sprite.x, piece.sprite.y, { color: world.cloth.deep(dye), n: 6 });
    }));
  }

  function threeOfAKind(pattern) {
    const kinds = kit.shuffle(KINDS), dyes = kit.shuffle(DYES);
    return [0, 1, 2].map(i => ({ pattern, kind: kinds[i], dye: dyes[i] }));
  }

  function mixed(list) {
    const kinds = kit.shuffle(KINDS), dyes = kit.shuffle(DYES);
    return kit.shuffle(list).map((pattern, i) => ({ pattern, kind: kinds[i], dye: dyes[i] }));
  }

  function cheer(round) {
    talk.cheer(LINES.cheers[round - 1]);
  }
}

// The pattern left out last time opens this play, so it starts with an act the child has not just seen.
function choosePatterns(kit) {
  const first = kit.load('skipped', null);
  const start = PATTERNS.includes(first) ? first : kit.pick(PATTERNS);
  const others = kit.shuffle(PATTERNS.filter(p => p !== start));
  kit.save('skipped', others[2]);
  return [start, others[0], others[1]];
}
