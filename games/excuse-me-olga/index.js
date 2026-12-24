// Excuse Me, Olga: an elegant ostrich has swallowed everything on the farm that makes a noise.
// Poke a lump to hear what it is, push it up her neck, burp, and it goes home to its owner.
import { usePaper } from './paper.js';
import { LINES } from './lines.js';
import { Requests } from './requests.js';
import { OWNER } from './things.js';
import { pushOut } from './push.js';
import { bigBurp, hitchUp, lastKey, pokeForKey } from './finale.js';
import { ride } from './ride.js';
import { hilltop } from './hilltop.js';
import { Yard } from './yard.js';
import { spots } from './layout.js';

const FIRST_VISIT = 0; // which of the three endings a new player sees first
const ROUNDS = 5;
const BURP_LINES = { cowbell: LINES.bigBurp, tinybell: LINES.tinyBurp };

export default async function start(kit) {
  usePaper(kit);
  const visit = kit.load('visit', FIRST_VISIT);
  kit.save('visit', visit + 1);
  const ending = visit % 3;

  const yard = new Yard(kit, { barnGone: ending === 1 });
  const { acting, belly, sounds, farmer } = yard;
  const requests = new Requests(yard);
  const friend = thing => yard.friends[OWNER[thing]];
  kit.nextMove(() => (yard.next || yard.scene.next)?.() || null);

  let beads = null; // three stolen things on their way down
  const deal = dealThings(kit);
  const hideouts = kit.shuffle(['flowerpot', 'bucket', 'oneDaisy']);

  kit.progress(0, ROUNDS);
  await gulpBeforeOurEyes(friend(deal[0][0]));
  await playRound(0, deal[0]);
  await somethingIsRumbling();
  await playRound(1, deal[1]);
  await herBellyRattles();
  await playRound(2, deal[2]);
  await pressKey(LINES.key);
  const stolen = await stealEverythingBack();
  await playRound(3, stolen);
  await pressKey(LINES.keyAgain);
  await herBellySwells();
  await pushOut(yard);
  kit.progress(ROUNDS, ROUNDS);
  await bigBurp(yard);
  await lastKey(yard);
  await pokeForKey(yard);
  await hitchUp(yard);
  await curtain(kit, () => yard.close());
  const trip = await ride(kit, yard);
  await curtain(kit, () => trip.close());
  await hilltop(kit, yard, ending);
  kit.win();

  // --- the rounds ---
  async function playRound(n, things) {
    let hiccup = null;
    for (const [i, thing] of things.entries()) {
      const who = friend(thing), last = i === things.length - 1;
      const full = (n === 1 && i === 0) || (n === 2 && thing.endsWith('bell') && thing !== 'bikebell');
      if (n > 0) {
        const line = full ? LINES.listen[thing] : LINES.find(thing);
        await requests.serve(who, { line, ready: i || n < 3 ? hiccup : beads, ...(n === 3 && { arrive: () => yard.hopDown(who) }) });
      }
      home(who);
      // In round 4 the hiccups come right after the burp, and they have a line of their own.
      if ((n === 1 || n === 2) && i === 0) kit.after(500, () => sounds.say(BURP_LINES[thing] || LINES.burp));
      if (last) {
        kit.progress(n + 1, ROUNDS);
        if (n === 2) yard.farmerGoes('waiting', 1200);
        if (n === 3) yard.farmerGoes('front', 1500);
        await kit.wait(400);
        await kit.cheer(LINES.cheers[n]);
      } else {
        hiccup = n === 3 ? requests.hiccup(i === 0) : null;
        if (!hiccup) kit.after(400, () => acting.hide());
        await kit.wait(800);
      }
    }
  }
  async function home(who) {
    await who.rejoice();
    await yard.board(who);
  }

  // Round 1 opens with the noise outside Olga, so that a sound belongs to a thing.
  async function gulpBeforeOurEyes(owner) {
    const { thing } = owner;
    yard.asking = owner;
    owner.appear(spots(kit).ask);
    yard.listen(owner);
    const hurry = new Promise(resolve => { yard.onAnyTouch = resolve; });
    sounds.thing(thing);
    owner.play();
    const prey = () => owner.spotOf(owner.slot);
    acting.lookAt(acting.local(prey()), 700, { size: 1.2 });
    acting.stretchTo(prey(), 700, 0.72);
    await Promise.race([kit.wait(700), hurry]);
    acting.show({ x: 0, y: -1, lid: 0.2 }, 200);
    await Promise.race([kit.wait(200), hurry]);
    yard.onAnyTouch = null;
    await gulp(owner, 130);
    sounds.say(LINES.first(thing), { task: true });
    await acting.snapUp(150);
    const lump = belly.newLump(thing, 1);
    belly.busy = true;
    requests.serve(owner, { line: LINES.first(thing), arrive: () => { yard.asking = owner; }, bubbleAt: 250, callAfter: 1e9 }).then(() => requests.firstDone());
    await belly.swallow(lump, 600);
    belly.free();
    acting.whistle();
    await new Promise(resolve => { requests.firstDone = resolve; });
  }

  async function gulp(owner, ms) {
    const at = owner.spotOf(owner.slot);
    acting.wish.beak = 1;
    acting.lookAt(acting.local(at), 300, { size: 1.3 });
    acting.stretchTo(at, ms);
    owner.has = false;
    const slurped = yard.air.slurp(owner.thing, at, owner.slot[2] * owner.sprite.scale, () => requests.beak(), Math.max(ms, 200));
    owner.wear();
    await slurped;
    acting.wish.beak = 0;
    acting.pulse('cheeks', 1, 500);
  }

  // Between the rounds: putt... putt... Something big is in there.
  async function somethingIsRumbling() {
    yard.putt(2);
    yard.air.smoke(requests.beak());
    acting.hide(900);
    await kit.wait(700);
    sounds.say(LINES.what);
    await newBumps(deal[1], 300);
    kit.after(400, () => yard.stroll(hideouts[0]));
  }
  async function herBellyRattles() {
    yard.putt(3);
    acting.jitterbug(1300);
    for (let i = 0; i < 4; i++) kit.after(i * 160, () => acting.jiggle(2));
    await kit.wait(700);
    sounds.say(LINES.noise);
    await newBumps(deal[2], 150);
    kit.after(400, () => yard.stroll(hideouts[1]));
  }
  // Two or three bumps rise in the feathers. The last one doesn't have to be waited for.
  async function newBumps(things, gap) {
    const places = kit.shuffle([0, 1, 2]);
    for (const [i, thing] of kit.shuffle(things).entries()) {
      if (i) await kit.wait(gap);
      belly.rise(thing, places[i]);
    }
  }

  // --- the key: the farmer holds it up, the child presses it, and Olga goes beep-beep ---
  async function pressKey(line) {
    if (farmer.busy) await kit.wait(200);
    farmer.raise();
    if (yard.farmerAt === 'front') wishForTractor();
    kit.sfx('ding');
    kit.sparkle(farmer.keyPoint().x, farmer.keyPoint().y);
    const from = yard.t;
    let glintAt = from, hinted = false, press;
    const pressed = new Promise(resolve => { press = resolve; });
    yard.scene = {
      key: press,
      next: () => ({ tap: farmer.keyPoint() }),
      step: () => {
        const { t } = yard, spot = farmer.keyPoint();
        if (t - glintAt > 2000) {
          glintAt = t;
          farmer.jingle();
          kit.sparkle(spot.x, spot.y, { n: 5, color: kit.color.sun.light });
          sounds.aside(() => sounds.thing('jingle', { vol: 0.5 }));
        }
        if (!hinted && t - Math.max(from, yard.lastTouch) > 4000) { hinted = true; kit.showHint(); }
        if (t - from > 9000) press();
      },
    };
    let done = false;
    kit.instruction(line, { silent: true });
    kit.after(300, () => { if (!done) sounds.say(line, { task: true }); });
    await pressed;
    done = true;
    kit.instruction(LINES.excuse, { silent: true });
    yard.scene = {};
    farmer.press();
    yard.beep();
    yard.bubble.hide();
  }
  function wishForTractor() {
    farmer.sit(true);
    farmer.show(0);
    yard.bubble.place(spots(kit).ask, 270);
    yard.bubble.show('tractor');
    kit.every(1600, () => { if (yard.bubble.thing === 'tractor') yard.bubble.play(); });
  }

  // Everybody answers the beep at once, and it is too much for Olga.
  async function stealEverythingBack() {
    const pair = kit.pick([['cowbell', 'tinybell'], ['clock', 'bikebell']]);
    const other = kit.pick(Object.keys(OWNER).filter(thing => !pair.includes(thing)));
    const loot = kit.shuffle([...pair, other]);
    await kit.wait(300);
    acting.whistle();
    yard.riders.forEach(f => f.sprite.to({ rot: -7 }, 260, 'back'));
    await kit.wait(300);
    farmer.carry();
    farmer.shrug();
    yard.riders.forEach(f => { f.sprite.to({ rot: 0 }, 200); f.play(); f.mood('happy'); sounds.thing(f.thing, { vol: 0.5 }); });
    yard.cart.wiggle();
    acting.show({ x: 0.9, y: 0.5, lid: 0, size: 1.7 }, 900);
    await kit.wait(800);

    sounds.say(LINES.again);
    for (const [i, thing] of loot.entries()) {
      acting.wish.cheeks = (i + 1) / 3;
      await gulp(friend(thing), 120);
    }
    yard.riders.forEach((f, i) => kit.after(i * 90, () => f.giggle([1.2, 0.9, 0.8, 1, 0.5, 1.6][i])));
    await acting.snapUp(180);
    acting.wish.cheeks = 0;
    // They run down like beads on a string.
    const places = kit.shuffle([0, 1, 2]);
    beads = Promise.all(loot.map(async (thing, i) => {
      await kit.wait(i * 150);
      await belly.swallow(belly.newLump(thing, places[i]), 600);
    })).then(() => acting.whistle());
    return loot;
  }

  async function herBellySwells() {
    yard.riders.forEach(f => f.sprite.to({ rot: -7 }, 260, 'back'));
    await kit.wait(700);
    yard.riders.forEach(f => f.sprite.to({ rot: 0 }, 260));
    // For the first time she looks at the child, and nods, very small.
    acting.show({ x: 0, y: 0.1, lid: 0.1, size: 1.1 }, 700);
    kit.after(350, () => kit.tween(300, k => { acting.wish.headTilt = 9 * Math.sin(Math.PI * k); }, 'linear'));
    await kit.wait(600);
  }
}

// One thing for round 1, two very different ones for round 2, and the last with the two bells for round 3.
function dealThings(kit) {
  const before = kit.load('first', '');
  const tooAlike = (a, b) => [a, b].sort().join() === 'bikebell,clock';
  let deal;
  do deal = kit.shuffle(['ball', 'clock', 'kettle', 'bikebell']);
  while (deal[0] === before || deal[3] === 'bikebell' || tooAlike(deal[1], deal[2]));
  const [first, second, third, last] = deal;
  kit.save('first', first);
  const [bell, otherBell] = kit.shuffle(['cowbell', 'tinybell']);
  return [[first], [second, third], [bell, ...kit.shuffle([otherBell, last])]];
}

// A bank of evening mist drifts across, and behind it the picture changes.
async function curtain(kit, change) {
  const puffs = Array.from({ length: 9 }, (_, i) => `<circle cx="${-1500 + (i % 2) * 90}" cy="${-1400 + i * 460}" r="330"/><circle cx="${1500 - (i % 2) * 90}" cy="${-1400 + i * 460}" r="330"/>`).join('');
  const mist = kit.stage.add(`<g fill="#FFF8EA">${puffs}<rect x="-1500" y="-1700" width="3000" height="4200"/></g>`, { x: -3400, y: 0, layer: 'front' });
  kit.sfx('whoosh', { pitch: 0.7 });
  await mist.to({ x: 600 }, 380, 'in');
  change();
  mist.front();
  mist.to({ x: 4800 }, 460, 'out').then(() => mist.remove());
}
