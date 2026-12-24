// The finale, second half: poor plain farmer, three hugs, and the biggest MEH of the day.
import { createFarmer } from './farmer.js';
import { distance } from './shapes.js';
import { LINES } from './talk.js';

const ASK = 2500;
const ASKING_REACH = 90;
const PARTS = ['trousers', 'shirt', 'cap'];

export function createHugs(world, nests) {
  const { kit, herd, flock, sound, talk, farm, rope } = world;
  const { stage } = kit;
  const [meh, muh, mih] = ['meh', 'muh', 'mih'].map(herd.get);
  const waiting = [mih, muh, meh];
  const farmer = createFarmer(world);
  let phase = 'entrance'; // entrance | hugs | hugging | asking | loud
  let asking = 0;
  let painted = 0;
  let answered = null;
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });
  const copies = new Map();

  // While a goat hugs, a copy of its neck and head lies on top of the farmer; the goat itself sits behind its box.
  function overlay(goat, on) {
    if (on && !copies.has(goat)) {
      const copy = stage.add(`<g class="figure" stroke-linecap="round"><use href="#laundry-goats-neck-${goat.kind}"/><use href="#laundry-goats-face-${goat.kind}"/></g>`, { layer: 'front' });
      copy.el.setAttribute('pointer-events', 'none');
      copies.set(goat, copy);
    }
    if (!on) {
      copies.get(goat)?.remove();
      copies.delete(goat);
    }
  }

  function trackCopies() {
    for (const [goat, copy] of copies) {
      copy.set({ x: goat.sprite.x, y: goat.sprite.y, scale: goat.sprite.scale });
      copy.find('.figure').setAttribute('transform', goat.el.figure.getAttribute('transform'));
    }
  }

  // --- the entrance ---
  async function enter() {
    world.hush = true;
    world.attention = farmer.sprite;
    kit.tap(farmer.sprite, () => { pokeFarmer(); });
    farm.openDoor();
    kit.after(250, () => sound.creak(200));
    await kit.wait(120);
    await farmer.shuffleIn();
    await fetchPyjamas();
    // From here on everybody can be touched; the farmer's long face goes on until somebody is.
    world.hush = false;
    world.attention = null;
    for (const goat of [meh, muh, mih]) goat.onPoke = () => ask(goat);
    phase = 'hugs';
    asking = 1100;
    lookAtThePyjamas();
  }

  // Down at all that white, then at the goats, then down again.
  async function lookAtThePyjamas() {
    const { nod, turn } = farmer.pose;
    nod.goal = 14;
    kit.sfx('hum', { pitch: 0.7, vol: 0.4 });
    await kit.wait(420);
    talk.strong(LINES.poor).then(() => { if (phase === 'hugs' && waiting.length === 3) talk.instruct(LINES.hug); });
    for (const [n, side, ms] of [[-4, 14, 220], [-4, -14, 260]]) {
      if (waiting.length < 3) break;
      nod.goal = n;
      turn.goal = side;
      await kit.wait(ms);
    }
    turn.goal = 0;
    nod.goal = 14;
  }

  // Pulls a bundle out from under a hen and holds it up.
  async function fetchPyjamas() {
    const bundle = nests.takeBundle(farmer.sprite.x);
    sound.bok({ pitch: 1.4, vol: 0.2 });
    farmer.pose.left.goal = farmer.pose.right.goal = -150;
    const up = farmer.at(0, -390);
    await bundle.hop(up.x, up.y, 300, 40);
    await kit.wait(120);
    farmer.dress();
    farmer.pose.left.goal = farmer.pose.right.goal = -20;
    bundle.remove();
  }

  // --- asking for hugs ---
  const next = () => waiting[0];

  function invite(dt) {
    asking -= dt;
    if (asking > 0 || phase !== 'hugs') return;
    asking = ASK;
    const goat = next();
    const side = Math.sign(goat.x - farmer.sprite.x);
    farmer.armsOut(true);
    farmer.pose.lean.goal = side * 8;
    farmer.pose.wobble.kick(110);
    if (goat === meh) return reluctantly();
    reachAThird(goat);
  }

  // In front of its neighbour's body. Mih sits before them all already, right behind the front of her own box.
  function comeForward(goat) {
    if (goat !== mih) goat.sprite.front();
  }

  // From far away it is less than a third, so that nobody hides a neighbour's face.
  function reachAThird(goat) {
    const way = distance(goat.mouth, hugPoint(goat));
    comeForward(goat);
    goat.reach(() => hugPoint(goat), { part: Math.min(0.34, ASKING_REACH / way), speed: 9 });
    goat.gape(false);
    goat.pose.ear.goal = 26;
    kit.sfx('slide', { vol: 0.22, pitch: goat === muh ? 0.5 : 0.9 });
    kit.after(1250, () => {
      if (phase !== 'hugs') return;
      goat.rest(20);
      goat.pose.ear.goal = 0;
      farmer.pose.lean.goal = 0;
      kit.sfx('click', { vol: 0.25 });
    });
  }

  // Meh looks left, looks right, sighs, and reaches out as if by accident.
  function reluctantly() {
    const look = x => { meh.lookAway = x; };
    look(-1);
    kit.after(330, () => look(1));
    kit.after(660, () => {
      look(0);
      if (phase !== 'hugs') return;
      kit.sfx('hum', { pitch: 0.6, vol: 0.3 });
      reachAThird(meh);
    });
  }

  const hugPoint = goat => {
    const side = Math.sign(goat.x - farmer.sprite.x) || 1;
    return goat === meh ? farmer.at(side * 74, -232) : farmer.at(side * 84, -262);
  };

  function ask(goat) {
    if (world.hush && phase !== 'asking') return sound.tick();
    if (phase === 'asking') return answer(goat);
    if (phase !== 'hugs') return kit.sfx('tap', { vol: 0.5 });
    if (!waiting.includes(goat)) {
      goat.call({ long: 0.7 });
      goat.pose.sy.kick(3);
      return;
    }
    if (goat === meh && next() !== meh) return notMe();
    talk.understood();
    hug(goat);
  }

  function notMe() {
    kit.sfx('tap', { vol: 0.5 });
    meh.call();
    meh.lookAway = -1;
    meh.nodding = -20;
    kit.after(900, () => { meh.lookAway = 0; meh.nodding = 0; });
    asking = Math.min(asking, 900);
  }

  // The neck stretches right across the screen for a cuddle, and the pattern rubs off.
  async function hug(goat) {
    phase = 'hugging';
    waiting.splice(waiting.indexOf(goat), 1);
    const side = Math.sign(goat.x - farmer.sprite.x) || 1;
    overlay(goat, true);
    kit.sfx('slide', { pitch: 1.2 });
    farmer.armsOut(true);
    farmer.pose.lean.goal = 0;
    await goat.shoot(() => hugPoint(goat), 300, 'inOut');
    kit.sfx('squeak', { pitch: 0.7 });
    goat.pose.sx.kick(2);
    goat.face('happy');
    farmer.pose.left.goal = farmer.pose.right.goal = 18;
    farmer.smile(true);
    const rub = { x: 0 };
    goat.reach(() => ({ x: hugPoint(goat).x - side * rub.x, y: hugPoint(goat).y }), { speed: 26 });
    const part = PARTS[painted++];
    const cuddle = kit.tween(520, k => { rub.x = 16 * Math.sin(k * Math.PI * 4); farmer.pose.lean.goal = -side * 5 * Math.sin(k * Math.PI * 4); }, 'linear');
    kit.after(180, () => farmer.giggle());
    await Promise.all([cuddle, farmer.paint(part, goat.pattern, goat.dye)]);
    goat.face('open');
    goat.call();
    farmer.pose.lean.goal = 0;
    goat.rest(18);
    await kit.wait(260);
    overlay(goat, false);
    if (waiting.length) {
      phase = 'hugs';
      asking = 300;
      return;
    }
    grandFinale();
  }

  function pokeFarmer() {
    if (world.hush) {
      sound.tick();
      farmer.pose.left.kick(120);
      return;
    }
    farmer.giggle();
    if (phase !== 'hugs') return;
    const side = Math.sign(next().x - farmer.sprite.x);
    const arm = side > 0 ? farmer.pose.right : farmer.pose.left;
    arm.goal = -95;
    asking = Math.min(asking, 500);
  }

  // --- MEH ---
  async function grandFinale() {
    world.hush = true;
    phase = 'twirl';
    farmer.twirl();
    await kit.wait(640);
    const side = Math.sign(meh.x - farmer.sprite.x);
    farmer.pose.lean.goal = side * 9;
    farmer.armsOut(true);
    world.attention = meh.sprite;
    meh.stare = true;
    meh.chewing = true;
    phase = 'asking';
    // Everyone looks at Meh. He answers when he is touched, or after a good long chew.
    await Promise.race([new Promise(resolve => { answered = resolve; }), kit.wait(3200)]);
    phase = 'loud';
    meh.chewing = false;
    sound.tick();
    await kit.wait(900);
    await theBigMeh();
    finish();
  }

  function answer(goat) {
    if (goat !== meh) return sound.tick();
    kit.sfx('tap', { vol: 0.4 });
    answered();
  }

  async function theBigMeh() {
    meh.pose.lid.goal = 0;
    meh.pose.wide.goal = 1.35;
    meh.pose.ear.goal = 42;
    meh.grin(true);
    meh.upright = 96;
    farmer.pose.lean.goal = 0;
    meh.sprite.front();
    const lens = meh.grow;
    kit.tween(500, k => { meh.grow = lens * (1 + 0.5 * k); }, 'elastic');
    sound.grandMeh();
    meh.tremble = 4;
    kit.after(120, blowEverythingAway);
    await kit.wait(1500);
    meh.tremble = 0;
    farmer.smile(true);
    farmer.giggle();
    talk.strong(LINES.loves);
    meh.pose.lift.kick(500);
    await kit.wait(1500);
  }

  function blowEverythingAway() {
    sound.twang(400);
    for (let r = 0; r < rope.count; r++) rope.pluck(r, 0.4, 130);
    flock.hens.forEach(hen => stage.layers.back.append(hen.sprite.el));
    flock.shootAll(200);
    farm.dropApples(5);
    farmer.pose.cap.goal = 30;
    farmer.pose.cap.kick(500);
    farmer.pose.knees.kick(-4);
    farmer.pose.lean.kick(80);
    [muh, mih].forEach(g => { g.pose.wide.goal = 1.3; g.pose.ear.kick(500); g.pose.sy.kick(5); });
  }

  function step(dt, t) {
    invite(dt);
    farmer.step(dt, t);
    trackCopies();
  }

  // Meh, then, when everybody waits for his answer, Meh once more.
  function nextMove() {
    const goat = phase === 'hugs' ? next() : phase === 'asking' ? meh : null;
    if (!goat) return null;
    const { x, y } = world.layout.nests[goat.kind];
    return { tap: { x, y: y - 160 } };
  }

  return { enter, step, nextMove, finished };
}
