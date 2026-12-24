// The toy: living goo that sticks an animal and its shadow together again. Pull either end.
import { Goo } from './actor.js';
import { clamp, dist, lerp } from './motion.js';
import { LINES } from './talk.js';
import { pointOf } from './forest.js';
import { squeakOf, timesFor } from './moves.js';

const HALF_WAY = 0.5;
const LANE = 120; // how far from the straight line a drag may stray and still count
const PULLED = 14; // further than this it is a pull, not a poke
const REACH = 0.72; // how far up a goo arm gets, measured from the feet
const LANDING_NOTES = ['C5', 'E5', 'G5'];

const isGoo = thing => thing instanceof Goo;

// How far p has come along the way from a to b, and how far off the line it is.
function along(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const l2 = dx * dx + dy * dy || 1;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2;
  return { t, off: Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / Math.sqrt(l2) };
}

export function createStick(forest) {
  const { kit, layout, talk, sounds } = forest;
  let round = null;
  // The kit shows the hint hand after every press without a pull. That would give the answer away, so there is
  // no next move for a moment. Only for a moment: every pause sets back the hint for a child who is stuck.
  let poked = null, quietUntil = 0;

  // --- finding the partner ---
  const partnersOf = thing => (isGoo(thing) ? forest.floating() : forest.loose());
  const homeOf = thing => pointOf(thing.home());
  const isEasy = (goo, critter) => goo.owner === critter && (round.number === 1 || round.easy === goo);

  function reachOf(thing, partner) {
    const [goo, critter] = isGoo(thing) ? [thing, partner] : [partner, thing];
    if (isEasy(goo, critter)) return dist(homeOf(goo), homeOf(critter)) - 40;
    if (goo.kind === 'bear' || critter.kind === 'bear') return 190;
    return isGoo(partner) ? 150 : layout.zone();
  }

  // The usual zones, and one more: past half way the goo does the rest by itself.
  function zonesFor(thing, finger) {
    const { x, y } = thing.sprite;
    const zones = partnersOf(thing).map(partner => ({ x: partner.sprite.x, y: partner.sprite.y, r: reachOf(thing, partner), partner }));
    if (zones.some(z => dist(z, { x, y }) <= z.r || (finger && dist(z, finger) <= z.r))) return zones;
    const home = homeOf(thing);
    const lanes = zones.map(z => ({ ...along({ x, y }, home, z), partner: z.partner })).filter(l => l.t > HALF_WAY && l.off < LANE);
    const best = lanes.sort((a, b) => a.off - b.off)[0];
    return best ? [...zones, { x, y, r: 60, partner: best.partner, fling: true }] : zones;
  }

  function rehome(thing, ms, easing = 'back') {
    const home = homeOf(thing);
    if (thing.drag) thing.drag.home = home;
    if (ms && !thing.held) thing.sprite.to(home, ms, easing);
  }

  const cut = actor => { actor.show = null; actor.pose = null; };
  // A move that is already running carries on.
  const play = (kind, actors, opts) => { if (!actors[0].show) forest.perform(kind, actors, opts); };

  // --- a touch always gets an answer ---
  function poke(thing) {
    if (isGoo(thing)) return pokeGoo(thing);
    squeakOf(kit, thing.kind);
    if (thing.status === 'grass') {
      thing.squish.kick(5);
      play(thing.kind, [thing]);
    } else if (thing.status === 'air') {
      kit.tween(420, k => { thing.lift = -40 * Math.sin(Math.PI * k); }, 'linear');
      const own = forest.loose().find(g => g.owner === thing && !g.wearer && !g.held);
      if (thing.tie) play(thing.tie.kind, [thing, thing.tie]);
      else play(thing.kind, [thing, own].filter(Boolean));
    } else {
      thing.squish.kick(-4);
      thing.gape();
    }
  }

  function pokeGoo(goo) {
    sounds.shlup(goo.pitch);
    kit.after(100, () => kit.sfx('giggle', { pitch: goo.pitch, vol: 0.8 }));
    goo.gape();
    goo.squish.x = 0.22;
    goo.squish.kick(-6);
    if (goo.status === 'loose') play(goo.kind, [goo, goo.wearer].filter(Boolean));
  }

  // Both ends can be poked at any time and pulled whenever they are apart.
  function makeSticky(thing) {
    const { sprite } = thing;
    const big = thing.kind === 'bear';
    let finger = null, start = null, torn = false, nearby = null, further = 0, squeakedAt = 0;
    if (!big || isGoo(thing)) forest.tap(sprite, () => { poke(thing); }, { hit: big ? 150 : 90 });

    // A rubbery squeak for every step further out: up for a shadow, down for an animal.
    function squeakOut() {
      const d = dist(sprite, homeOf(thing));
      const step = isGoo(thing) ? 60 : 80;
      const n = Math.floor(d / step);
      if (n > further && forest.now - squeakedAt > 70) {
        squeakedAt = forest.now;
        const pitch = isGoo(thing) ? 0.6 + d / 700 : Math.max(0.5, 1.3 - d / 700);
        kit.sfx('squeak', { pitch: pitch * lerp(1, thing.pitch, 0.35), vol: 0.35 });
      }
      further = Math.max(n, further > n + 1 ? n : further);
    }

    function tear() {
      torn = true;
      poked = null;
      quietUntil = 0;
      cut(thing);
      if (isGoo(thing)) untie(thing);
      else if (thing.tie) untie(thing.tie);
    }

    thing.drag = forest.drag(sprite, {
      hit: big ? 150 : 90, lift: 1.05, home: homeOf(thing),
      targets: () => zonesFor(thing, finger),
      onGrab() {
        start = { x: sprite.x, y: sprite.y };
        finger = null;
        torn = false;
        further = 0;
        poked = round?.number > 1 ? thing : null;
        quietUntil = poked ? forest.now + 600 : 0;
      },
      onMove(pt, target) {
        finger = pt;
        if (!torn && dist(start, sprite) > PULLED) tear();
        squeakOut();
        const partner = target?.partner || null;
        if (partner !== nearby && partner) {
          partner.gape(400);
          partner.squish.kick(-3.5); // stretches out towards it
          kit.sfx('pop', { pitch: 1.4, vol: 0.3 });
        }
        nearby = partner;
      },
      onDrop(target) {
        nearby = null;
        if (round) round.lastEnd = isGoo(thing) ? 'goo' : 'animal';
        return target.fling ? fling(thing, target.partner) : join(thing, target.partner);
      },
      onMiss() {
        nearby = null;
        if (isGoo(thing)) {
          kit.sfx('boing', { pitch: 1.3 });
          kit.after(380, () => { thing.squish.kick(6); kit.sfx('giggle', { pitch: thing.pitch, vol: 0.6 }); });
        } else {
          kit.sfx('slide', { pitch: thing.pitch, vol: 0.6 });
        }
      },
    });
    thing.drag.enabled = false;
  }

  const join = (thing, partner) => (isGoo(thing) ? match(thing, partner, thing) : match(partner, thing, thing));

  async function fling(thing, partner) {
    // Nobody may grab either end during the last bit of the way.
    thing.drag.enabled = partner.drag.enabled = false;
    kit.sfx('whoosh');
    await thing.sprite.to(pointOf(partner.sprite), 200, 'in');
    thing.drag.enabled = partner.drag.enabled = true;
    return join(thing, partner);
  }

  // One rule for both ends. True when the shadow belongs to the animal.
  function match(goo, critter, held) {
    if (goo.status !== 'loose' || critter.status !== 'air') {
      for (const thing of [goo, critter]) thing.drag.enabled = thing.status === 'loose' || thing.status === 'air';
      return false;
    }
    const at = critter.anchor();
    kit.ring(at.x, at.y, { color: kit.color.grape.light });
    kit.sfx('splash', { pitch: 1.7, vol: 0.5 });
    kit.sfx('bubble', { pitch: 0.8 });
    critter.squish.kick(6);
    if (goo.owner === critter) pullHome(goo, critter, held);
    else wrongShadow(goo, critter);
    return goo.owner === critter;
  }

  // --- the strand ---
  function tie(goo, critter, haulMs) {
    if (goo.wearer && goo.wearer !== critter) untie(goo);
    if (critter.tie && critter.tie !== goo) untie(critter.tie);
    goo.wearer = critter;
    critter.tie = goo;
    cut(goo);
    cut(critter);
    rehome(critter, haulMs, 'back');
  }

  function untie(goo) {
    const critter = goo.wearer;
    if (!critter) return;
    goo.wearer = critter.tie = goo.joke = null;
    kit.sfx('pluck', { pitch: 2 });
    cut(goo);
    cut(critter);
    critter.lean.kick(160);
    critter.gape(700);
    rehome(critter, 700);
    if (!goo.held) somersault(goo, 90);
  }

  async function somersault(goo, height) {
    kit.tween(480, k => { goo.lift = Math.sin(Math.PI * k) * height; }, 'linear');
    await goo.sprite.to({ rot: 360 }, 480, 'inOut');
    goo.sprite.set({ rot: 0 });
    goo.squish.kick(5);
  }

  // --- the right shadow: taut, yoink, THUMP ---
  async function pullHome(goo, critter, held) {
    const last = --round.left === 0;
    const nth = round.matched++;
    const bear = critter.kind === 'bear';
    if (goo.wearer !== critter) untie(goo);
    if (critter.tie !== goo && critter.tie) untie(critter.tie);
    cut(goo);
    cut(critter);
    critter.status = 'falling';
    critter.called = 0;
    goo.status = 'homing';
    goo.joke = null;
    goo.reach = 0;
    goo.drag.enabled = critter.drag.enabled = false;
    goo.wearer = critter;
    critter.tie = goo;
    if (!bear) critter.spot = goo.spot;
    critter.gape(900);
    round.lastMissed = null;
    if (round.easy === goo) round.easy = null;
    forest.restack();

    kit.tween(250, k => { goo.long = Math.min(goo.long, 1 - k); goo.tall = lerp(goo.tall, 1, k); });
    if (held === goo) goo.sprite.to(goo.home(), 250, 'in');
    else {
      goo.sprite.to(goo.home(), 200);
      critter.sprite.to({ x: goo.home().x, y: goo.home().y - (bear ? 200 : 170) }, 250, 'out');
    }
    await kit.wait(250);

    kit.sfx('squeak', { pitch: 1.6, vol: 0.8 });
    critter.squish.kick(-5);
    if (bear) {
      critter.sprite.to({ rot: 0, scale: 1 }, 200, 'inOut');
      kit.tween(200, k => { critter.grip = 1 - k; });
    }
    const y = critter.sprite.y;
    kit.tween(200, k => { if (critter.status === 'falling') critter.sprite.set({ y: y + Math.sin(k * Math.PI * 1.5) * 20 }); }, 'linear');
    await kit.wait(200);

    critter.sprite.to(critter.home(), 450, 'in');
    kit.sfx('slide', { pitch: 1.3 });
    await kit.wait(450);
    land(goo, critter, nth, last);

    await kit.tween(220, k => {
      goo.flop = k;
      goo.puddle = Math.max(0, 1 - 2 * k);
      goo.sprite.set({ opacity: lerp(1, 0.35, k) });
    }, 'in');
    critter.castShows = 1;
    goo.remove();
    if (last) round.done();
    if (bear) return critter.relax();
    if (last) {
      sit(critter);
      return play(critter.kind, [critter]);
    }
    await forest.perform(critter.kind, [critter]);
    if (critter.status === 'grass') sit(critter);
  }

  function land(goo, critter, nth, last) {
    const bear = critter.kind === 'bear';
    critter.status = 'grass';
    goo.wearer = critter.tie = null;
    goo.asleep = true;
    const home = critter.home();
    critter.sprite.set(home);
    critter.squish.kick(bear ? 7 : 9);
    kit.puff(home.x, home.y + critter.feet, { n: 10, color: kit.mix(kit.color.lime.light, '#ffffff', 0.5) });
    kit.sfx('thud', bear ? { pitch: 0.6 } : {});
    kit.note(LANDING_NOTES[nth] || 'C6', { type: 'marimba' });
    forest.thump(critter, bear ? 60 : 14);
    if (bear) {
      goo.spot = 'bear';
      goo.sprite.to(goo.home(), 200);
      critter.land();
    }
    if (critter.rolled) {
      critter.redraw(false);
      critter.squish.kick(-9);
      kit.sfx('pop', { pitch: 0.8 });
    }
    if (last) {
      kit.progress(round.number, 5);
      talk.cheer(round.cheer(critter));
    } else if (nth % 2 === 0) {
      talk.chat(round.number === 3 ? LINES.uncurled(critter.kind) : bear ? LINES.cheers[3] : kit.pick(LINES.home)(critter.kind));
    }
  }

  // --- the wrong shadow: the best joke in the game ---
  async function wrongShadow(goo, critter) {
    const joke = (goo.joke = critter.joke = {});
    const running = () => goo.joke === joke && critter.joke === joke && goo.wearer === critter;
    round.misses++;
    round.lastMissed = goo;
    tie(goo, critter);
    goo.joke = joke; // tie() may have ended an older one
    await kit.wait(450);
    if (!running()) return;
    rehome(critter, 400);
    kit.sfx('squeak', { pitch: 1.6, vol: 0.6 });
    await kit.wait(400);
    if (!running()) return;

    talk.chat(round.number === 3 ? LINES.look[goo.kind] : LINES.like(critter.kind, goo.kind));
    const owner = goo.owner;
    const thatsMine = owner.status === 'air' && !owner.tie && !owner.held ? [owner] : [];
    thatsMine.forEach(o => { cut(o); o.gape(1200); o.squish.kick(-5); });
    forest.laugh();
    await forest.perform(goo.kind, [goo, critter, ...thatsMine], { times: timesFor(goo.kind) });
    if (!running()) return;
    untie(goo);
    kit.miss();
  }

  // --- helping after a few misses ---
  function slideBelowOwner(goo) {
    const column = goo.owner.slot;
    const other = forest.loose().find(g => g !== goo && g.spot === column);
    if (other) other.spot = goo.spot;
    goo.spot = column;
    for (const c of forest.critters) if (c.status === 'grass' && c.spot === column) sit(c);
    for (const g of [goo, other].filter(Boolean)) rehome(g, 500, 'inOut');
    kit.sfx('slide', { pitch: 0.8, vol: 0.6 });
    round.easy = goo;
    goo.reachFor = goo.owner;
  }

  function help() {
    const goo = round.lastMissed;
    if (!goo || goo.status !== 'loose' || goo.wearer || goo.held || goo.owner.held || goo.owner.status !== 'air') return;
    if (round.misses >= 4 && round.easy !== goo) slideBelowOwner(goo);
    if (round.misses < 2 || goo.show || goo.owner.show || forest.now < round.nextHelp) return;
    if (goo.owner.called !== 60) {
      goo.owner.called = 60;
      rehome(goo.owner, 600);
    }
    round.nextHelp = forest.now + timesFor(goo.kind) * 1300 + 900;
    for (const a of [goo, goo.owner]) kit.sparkle(a.sprite.x, a.sprite.y - 40, { n: 5 });
    forest.perform(goo.kind, [goo, goo.owner], { vol: 0.5 });
  }

  // The goo reaches an arm up to its owner, and the owner stretches its feet down.
  function reachUp(goo) {
    const { owner } = goo;
    if (goo.held || goo.wearer || owner.held || owner.status !== 'air') { goo.reach = 0; return; }
    const t = (forest.now - goo.landedAt) % 2500;
    const k = clamp(t / 1300, 0, 1);
    const before = goo.reach;
    goo.reach = REACH * Math.sin(Math.PI * k) ** 0.8 || 0;
    if (before < REACH * 0.9 && goo.reach >= REACH * 0.9) {
      owner.squish.kick(-5);
      owner.gape(400);
      kit.sfx('squeak', { pitch: 0.8, vol: 0.3 });
    }
  }

  kit.frame(() => {
    if (!round) return;
    if (poked?.held) quietUntil = forest.now + 600;
    for (const goo of forest.goos) {
      if (goo.status !== 'loose') continue;
      if (goo.reachFor) reachUp(goo);
      // Loose shadows give themselves away by the way they move.
      if (!goo.held && !goo.show && !goo.wearer && forest.now > goo.nextShow) {
        goo.nextShow = forest.now + kit.rand(3800, 4600);
        forest.perform(goo.kind, [goo], { vol: 0 });
      }
    }
    help();
  });

  // --- places ---
  function sit(critter) {
    critter.seat ??= forest.critters.filter(c => c.seat !== null).length;
    critter.status = 'log';
    critter.sprite.el.setAttribute('pointer-events', 'none'); // the log answers for its sitters
    forest.restack();
    critter.leap(critter.home(), 600, 130);
  }

  function standUp(critter) {
    critter.sprite.el.removeAttribute('pointer-events');
  }

  // Throws a shadow from its owner's feet onto a spot of its own.
  async function throwDown(critter, spot, { delay = 0, long = 0, tall = 1, puddle = 1 } = {}) {
    const goo = new Goo(forest, critter, spot);
    forest.goos.push(goo);
    makeSticky(goo);
    Object.assign(goo, { long, tall });
    goo.sprite.set({ x: critter.sprite.x, y: critter.sprite.y, opacity: 0 });
    critter.castShows = 0;
    await kit.wait(delay);
    goo.sprite.set({ opacity: 1 });
    goo.gape(900);
    goo.sprite.to(goo.home(), 480, 'linear');
    goo.sprite.to({ rot: kit.pick([-360, 360]) }, 480, 'linear');
    await kit.tween(480, k => { goo.lift = Math.sin(Math.PI * k) * 170; }, 'linear');
    goo.sprite.set({ rot: 0 });
    goo.lift = 0;
    goo.status = 'loose';
    goo.landedAt = forest.now;
    goo.nextShow = forest.now + kit.rand(2600, 4200);
    goo.squish.kick(9);
    kit.sfx('bubble', { pitch: 0.55 * goo.pitch + 0.2 });
    kit.sfx('drop', { pitch: 0.7, vol: 0.6 });
    kit.tween(300, k => { goo.puddle = k * puddle; }, 'back');
    goo.drag.home = homeOf(goo);
    goo.drag.enabled = true;
    forest.restack();
    return goo;
  }

  // With no shadow to hold it down an animal bobs up like a balloon.
  function floatUp(critter, slot) {
    cut(critter);
    critter.status = 'air';
    critter.slot = slot;
    critter.called = 0;
    critter.gape(1200);
    critter.squish.kick(-5);
    kit.sfx('slide', { pitch: 0.7 * critter.pitch, vol: 0.5 });
    rehome(critter, 900);
    critter.drag.enabled = true;
    forest.restack();
  }

  return {
    poke, makeSticky, sit, standUp, throwDown, floatUp, tie, untie, rehome, play,

    // Starts a round and resolves when every shadow in it is back home.
    begin({ number, count, cheer }) {
      return new Promise(done => {
        round = { number, left: count, matched: 0, misses: 0, lastMissed: null, lastEnd: 'goo', easy: null, nextHelp: 0, cheer, done };
      });
    },

    end: () => { round = null; },

    // What should the child do right now?
    suggest() {
      if (!round || forest.now < quietUntil) return null;
      const open = forest.loose().filter(g => g.owner.status === 'air' && (!g.wearer || !g.joke));
      const goo = open.find(g => g === round.lastMissed) || open.find(g => g.wearer) || open[0];
      if (!goo) return null;
      const downwards = round.lastEnd === 'animal' || (round.number === 3 && round.matched === 1);
      return { drag: downwards ? [goo.owner.sprite, goo.sprite] : [goo.sprite, goo.owner.sprite] };
    },
  };
}
