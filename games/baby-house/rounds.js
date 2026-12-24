// The rounds: THINK (one feeling, one gift that helps), then PLAY (drop anything, as often as you like).
import { LINES } from './lines.js';

const DROPS_WANTED = 3;
const DROPS_AT_MOST = 6;

export function createRounds(g) {
  const { kit, view, house, rig, hands, cart, talk, drop, help, feelings, world, neighbours, sounds, plan } = g;
  const { sfx, wait } = kit;
  const rounds = {};
  const tongue = [];
  let drops = 0;
  let solved = () => {};
  let praisedHug = false;
  const again = kit.shuffle(LINES.again.slice(1));

  // --- giving: every thing that is let go on the house ends up here ---
  g.open = false; // may the hands take what is given?
  const canTake = () => !hands.busy && g.open;
  g.given = thing => {
    thing.poked = false;
    if (canTake() && !tongue.length) take(thing);
    else keepOnTongue(thing);
  };
  function keepOnTongue(thing) {
    const side = tongue.some(t => t.side === -1) ? 1 : -1;
    Object.assign(thing, { where: 'tongue', side });
    thing.ctl.enabled = false;
    tongue.push(thing);
    sfx('bubble');
    cart.track(thing, () => ({ ...view.P(side * 55, 2), scale: view.now.S * 0.74 }), 260, { easing: 'back', height: 30 });
    g.curlTongue(true);
  }
  // Runs whenever the hands become free or a phase opens.
  const serve = () => {
    if (canTake() && tongue.length) take(tongue.shift());
    g.curlTongue(tongue.length > 0);
  };
  async function take(thing) {
    hands.busy = true;
    thing.where = 'hands';
    thing.ctl.enabled = false;
    g.follow.stop(thing.sprite);
    if (g.phase === 'play') await playDrop(thing);
    else if (g.phase === 'lonely') await g.hugToy(thing);
    else await tryGift(thing);
    hands.free();
    g.freeAt = g.now;
    kit.thaw();
    serve();
  }
  rounds.serve = serve;
  rounds.clearTongue = () => {
    tongue.length = 0;
    g.curlTongue(false);
  };

  // --- THINK ---
  rounds.think = async round => {
    const { name, gift, cart: kinds } = plan.rounds[round - 1];
    const f = feelings[name];
    Object.assign(g, { phase: 'think', feeling: f, gift, faceIsUp: false, open: false });
    const faceOnly = round === 3;
    help.prepare({ world: faceOnly ? f.world : null, clue: giveClue });
    cart.set(kinds);
    const answered = new Promise(resolve => { solved = resolve; });
    await feelings.onset(f, { faceOnly });
    Object.assign(g, { faceIsUp: true, open: true });
    serve();
    ask(LINES.think[round], f);
    await answered;
  };
  // Says the question, and starts the help clock when it has been heard.
  async function ask(line, f) {
    const stillAsking = () => g.phase === 'think' && g.feeling === f;
    await talk.task(line, stillAsking);
    if (stillAsking()) help.start();
  }
  function giveClue() {
    const gift = cart.find(g.gift);
    if (!gift) return;
    talk.comment(LINES.clue);
    lookAtGift();
    g.nudge = () => { if (gift.where === 'cart' && !gift.sprite.dragging) cart.wave(gift); };
  }
  function lookAtGift() {
    const gift = cart.find(g.gift);
    if (gift) rig.look(drop.lookAt(gift.sprite));
  }

  async function tryGift(thing) {
    const f = g.feeling;
    if (thing.kind === g.gift) return giveHelp(thing, f);
    if (help.worldNow()) await wait(200);
    if (thing.kind === 'duck') return hug(thing, f);
    return misfit(thing, f);
  }
  async function giveHelp(thing, f) {
    Object.assign(g, { phase: 'help', open: false, faceIsUp: false });
    if (help.worldNow()) await wait(480);
    help.stop();
    talk.taskDone();
    rig.look(() => [0, 0.12]);
    world.bend = 0;
    if (f) {
      await hands.take(thing, 220);
      await f.help[thing.kind](thing);
    } else await feedBottle(thing);
    solved();
  }

  // It tries the thing where the trouble is, the trouble answers, and the thing goes home the long way.
  async function misfit(thing, f) {
    const { fair } = thing;
    await hands.take(thing, 220);
    rig.look(f.look);
    await f.misfit[thing.kind](thing);
    if (fair) countMiss(f);
    sounds.uh({ sad: true });
    kit.after(150, () => sounds.oh({ sad: true }));
    const flung = hands.letGo();
    const { x, y } = hands.centre();
    const from = view.P(x, y);
    feelings.feel(f.name, 1.25);
    if (help.clueOut) lookAtGift();
    flyOverRoof(flung, from);
    await wait(170);
  }
  async function flyOverRoof(thing, from) {
    thing.where = 'air';
    thing.spin.removeAttribute('transform');
    const size = thing.sprite.scale;
    await kit.tween(440, k => {
      const to = view.P(-150, house.attic);
      thing.sprite.set({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 120 * view.now.S, rot: -360 * k, scale: size });
    }, 'linear');
    thing.sprite.set({ rot: 0 });
    drop.fall(thing);
  }
  function countMiss(f) {
    kit.miss();
    help.misses++;
    if (help.misses === 1) talk.interrupt(LINES.miss[f.name]);
    if (help.misses === 2) {
      help.giveClue();
      kit.after(700, () => { if (g.phase === 'think') kit.showHint(); });
    }
    if (help.misses >= 3) cart.things.filter(t => t.kind !== g.gift).forEach(cart.nap);
  }

  // Comforting a sad friend with a toy is a fair idea, so it gets a real hug. Then the trouble interrupts.
  async function hug(duck, f) {
    await hands.take(duck, 220);
    hands.go(() => ({ x: 0, y: -120 }), 200);
    rig.look(() => [0, 0.5]);
    rig.face('smile', { ms: 160 });
    rig.squash();
    sfx('squeak', { pitch: 1.2 });
    await wait(720);
    rig.look(f.look);
    await f.hugged(duck);
    feelings.feel(f.name, 1.15);
    if (help.clueOut) lookAtGift();
    if (!praisedHug) talk.comment(f.name === 'sore' ? LINES.hug.sore : LINES.hug.other, { within: 1500 });
    praisedHug = true;
    await handBack(duck);
  }
  // An arm lays a toy back in its place. The child may take it out of the mitten on the way.
  async function handBack(thing) {
    hands.letGo();
    thing.tilt = 0;
    thing.where = 'cart';
    thing.ctl.enabled = !thing.napping;
    thing.sprite.to({ rot: 0 }, 300);
    sfx('slide', { pitch: 1.2, vol: 0.5 });
    hands.open = 0;
    const laidDown = cart.track(thing, () => cart.place(thing), 450, { easing: 'inOut' });
    const way = g.follow.current(thing.sprite);
    const mine = () => g.follow.current(thing.sprite) === way;
    hands.go(() => (mine() ? view.local(thing.sprite) : { x: -120, y: house.attic + 70 }), 60, 'linear', { spread: thing.width * 0.5 });
    await laidDown;
    if (mine()) cart.land(thing);
  }
  rounds.handBack = handBack;

  // --- round 1: the only thing in the game that goes in the mouth ---
  rounds.breakfast = async () => {
    Object.assign(g, { phase: 'think', feeling: null, gift: 'bottle', faceIsUp: true, open: true });
    cart.set(['bottle']);
    feelings.feel('hungry');
    world.bend = 1;
    rig.look(drop.lookAt(cart.find('bottle').sprite));
    kit.instruction(LINES.start);
    talk.quietAt = g.now + 420 + LINES.start.length * 62 + 300;
    await new Promise(resolve => { solved = resolve; });
  };
  async function feedBottle(bottle) {
    rig.face('panting', { ms: 120 });
    await hands.take(bottle, 200);
    bottle.tilt = 152;
    await hands.go(() => ({ x: 34, y: -140 }), 220, 'back', { spread: 40 });
    rig.to({ w: 30, t: 30, b: 34, lidL: 0.5, lidR: 0.5, cheek: 0.5 }, 140);
    for (let i = 0; i < 3; i++) {
      kit.note(['C4', 'E4', 'G4'][i], { type: 'marimba' });
      sfx('bubble', { pitch: 0.55 + i * 0.12 });
      bottle.spin.innerHTML = cart.art.bottle(0.66 - i * 0.33);
      rig.to({ bloom: 0.5 + i * 0.25 }, 200);
      rig.squash();
      await wait(290);
    }
    // The empty bottle stays, as a vase.
    const at = view.local(bottle.sprite);
    hands.letGo();
    cart.things = [];
    bottle.sprite.remove();
    const vase = house.add('.sill', `<g>${cart.art.vase()}</g>`);
    const moustache = house.add('.marks', `<g transform="translate(0 -118)">${house.art.marks.milk()}</g>`);
    kit.after(9000, () => kit.tween(500, k => moustache.setAttribute('opacity', 1 - k)).then(() => moustache.remove()));
    hands.free();
    feelings.feel('happy');
    sounds.aaah();
    await kit.tween(420, k => {
      const y0 = at.y - house.roofY;
      vase.setAttribute('transform', `translate(${(at.x + (-34 - at.x) * k).toFixed(1)} ${(y0 + (-14 - y0) * k - Math.sin(Math.PI * k) * 60).toFixed(1)}) scale(${(0.5 + 0.5 * k).toFixed(2)})`);
    }, 'inOut');
    kit.note('C5', { type: 'marimba' });
  }

  // --- hup! ---
  rounds.grow = async round => {
    await wait(600);
    g.feeling?.end();
    Object.assign(g, { phase: 'between', feeling: null });
    world.sky('morning');
    world.dayPasses();
    if (round === 0) neighbours.deliver(from => cart.toss('duck', from));
    rig.look(() => [0, 0.1]);
    rig.face('strain', { ms: 140, live: v => { v.shake = Math.sin(g.now / 14) * 3.5; } });
    sfx('hum', { pitch: 0.5, vol: 0.5 });
    await wait(450);
    rig.face('astonished', { ms: 90 });
    rig.to({ tall: 1.1, wide: 0.94 }, 90);
    sounds.hup();
    sounds.whistleUp(talk.quiet() ? 0.2 : 0.07);
    g.growing = true;
    drops = 0;
    const floor = house.addFloor();
    view.move(view.shots.round(house.n), 600);
    cart.layout();
    world.oohBoth();
    await house.unfold(floor);
    rig.look(() => [0, -1]);
    await wait(120);
  };

  // --- PLAY ---
  rounds.play = async round => {
    Object.assign(g, { phase: 'play', growing: false, open: true, playRound: round, freeAt: g.now });
    cart.things.forEach(cart.wake);
    feelings.feel('happy');
    rig.look(begging);
    talk.task(LINES.play[round ? 1 : 0], () => g.phase === 'play' && drops === 0);
    serve();
    // Once it has had a toy, the next feeling comes by itself. Then the kit's idle clock starts with the 5 s below,
    // so its hand never turns up just before they are over.
    const stopWaking = kit.frame(() => { if (drops && g.now <= begsSince()) kit.thaw(); });
    await g.until(playIsOver);
    stopWaking();
    Object.assign(g, { phase: 'between', open: false });
    talk.taskDone();
  };
  // From here on it only begs: the hands are free, and Tipi has said her line.
  const begsSince = () => Math.max(g.freeAt, talk.quietAt);
  // Looks at a toy, then at the child, then at the toy.
  function begging() {
    const toy = cart.inHand || cart.lying()[0];
    if (!toy || (!cart.inHand && g.now % 2400 < 900)) return [0, 0.15];
    return drop.lookAt(toy.sprite)();
  }
  function playIsOver() {
    if (!drops || hands.busy || tongue.length || cart.inHand || g.lodger.inHand || g.lodger.away) return false;
    if (drop.landsAt - g.now > 1500) return false;
    const from = begsSince();
    return drops >= DROPS_WANTED || g.now - Math.max(from, g.lastTouch) > 5000 || g.now - from > 12000;
  }
  async function playDrop(thing) {
    const gag = plan.gags[g.playRound][drops] || 'plain';
    drops++;
    if (drops >= DROPS_AT_MOST) cart.things.forEach(cart.nap);
    await drop.run(thing, gag, { hurry: tongue.length > 0 });
    if (drops < DROPS_WANTED) feelings.feel('happy', 1);
    rig.look(() => (g.now < g.freeAt + 1400 ? drop.lookAt(thing.sprite)() : begging()));
  }
  g.dropLine = () => {
    if (g.playRound === 0) return [LINES.dropped, LINES.again[0]][drops - 1];
    return drops === 1 ? again[g.playRound - 1] : null;
  };
  g.wantsToy = () => g.phase === 'play' && !hands.busy && drops < DROPS_WANTED;
  // Is there still room for another toy in this PLAY?
  rounds.wantsMore = () => !tongue.length && drops < DROPS_WANTED;
  rounds.drops = () => drops;

  // --- what a hand hovering near the face does ---
  let curiousAbout = null;
  rounds.hover = () => {
    const thing = cart.inHand;
    g.reached = null;
    if (!thing || hands.busy || !g.open || thing.poked) { curiousAbout = null; rig.soften(0); return; }
    const face = view.P(0, -165);
    if (Math.hypot(thing.sprite.x - face.x, thing.sprite.y - face.y) > view.reach + 60) { rig.soften(0); curiousAbout = null; return; }
    const fits = g.phase !== 'think' || thing.kind === g.gift;
    if (fits) {
      g.reached = thing;
      if (g.phase === 'think') rig.soften(thing.kind === 'bottle' ? 1 : 0.35, thing.kind === 'bottle' ? 'panting' : 'curious');
      if (g.phase === 'lonely') rig.soften(0.4, 'smile');
    } else if (curiousAbout !== thing) {
      curiousAbout = thing;
      rig.glance(drop.lookAt(thing.sprite), 550);
    }
  };
  return rounds;
}
