// The rules of one round: which star the yarn catches on, and what everybody does about it.
import { COPYCATS, clamp, dist, lerp, numbering } from './shapes.js';
import { shapeOf, isTwins, line } from './creatures.js';
import { makeStar } from './stars.js';
import { makeStrand } from './yarn.js';
import { makePull } from './pull.js';
import { makeLonelyEyes } from './eyes.js';
import { makeHelp } from './help.js';
import { makeCopycats } from './copycat.js';
import { unit } from './motion.js';
import { twang } from './sounds.js';

// How close a finger has to come, in stage units.
const HOOK = 85; // the right star catches the yarn in passing
const HOOK_DROP = 130; // ... and from further away when the finger lets go
const BRUSH = 75; // a wrong star ducks
const DROP = 100; // letting go this close to a wrong star is a try
const DWELL = 400; // so is staying this long
const CLEAR = 110; // after a hook nothing answers until the finger is this far from it

const HOP_EVERY = 1400;
const THREAD = 150; // Mup trails this far behind the pom-pom once she can fly
export const COAT = [165, 138, 112, 86, 56]; // how thick Mup's wool is when each round begins

// Resolves with everything that is hanging in the sky once the yarn is back at number one.
export function stringUp(world, { index, kind, colour, step }) {
  const { kit, mup, lines, talk, tell } = world;
  const shape = shapeOf(kind);
  const n = shape.p.length;
  const flying = index === 3;
  const asks = index >= 2; // nobody hops: the row stops short and the child finds the next number
  let order = numbering(shape, kit.stage.portrait, step);
  let strung = 0;
  let caught = null; // the star just hooked, until the finger has left it
  let sinceHook = 0;
  let hopping = true;
  let sinceHop = HOP_EVERY - 700;
  let hang = [0, 0];
  let pulled = false;
  let done = false;

  const corner = i => {
    const f = world.frame();
    const [x, y] = shape.p[order[i]];
    return { x: f.x + x, y: f.y + y };
  };
  const stars = shape.p.map((_, i) => makeStar(world, {
    n: i + 1, place: () => corner(i), asleep: index === 0 && i > 0, delay: i * 80, onTap: tapped,
  }));
  const strands = [];
  const right = () => stars[strung % n];
  const lastStar = () => stars[strung - 1];
  const loose = () => stars.slice(strung);
  const freshCorner = () => order[strung - 1];

  // --- where things rest ---

  // Before the first link the pom-pom sits on Mup's side; after it, it dangles from the last star,
  // at the free spot farthest from the right one, so that every link is a real pull.
  function chooseRest() {
    if (!strung) return;
    const home = lastStar().place();
    const { w, h } = kit.stage;
    const ways = [[0, 92], [-88, 40], [88, 40], ...(strung === n ? [[0, -92]] : [])];
    const spots = ways.map(([x, y]) => ({ x: clamp(home.x + x, 58, w - 58), y: clamp(home.y + y, 58, h - 58) }));
    const guest = copycats.expected();
    const free = p => dist(p, home) >= 80 && loose().every(s => dist(p, s.place()) >= 145) && (!guest || dist(p, guest) >= 130);
    const far = p => dist(p, right().place());
    const usable = spots.filter(free);
    const best = (usable.length ? usable : spots).reduce((a, b) => (far(b) > far(a) ? b : a));
    hang = [best.x - home.x, best.y - home.y];
  }
  function rest() {
    if (strung) {
      const at = lastStar().place();
      return { x: at.x + hang[0], y: at.y + hang[1], round: at };
    }
    const at = mup.place();
    const d = unit(at, stars[0].place());
    return { x: at.x + d.x * 130, y: at.y + d.y * 130, round: at };
  }

  // Where Mup hangs while she flies: on the side away from the next star, so she never sits in the way.
  function towed(pom) {
    const d = unit(pom, right().place());
    return { x: pom.x - d.x * THREAD, y: pom.y - d.y * THREAD };
  }

  // How much room a pair of eyes has at p, beyond what it needs. Below zero it is in somebody's way.
  function roomAt(p, others) {
    const fromStars = stars.map(s => {
      const at = s.place();
      const dx = Math.max(0, Math.abs(p.x - at.x) - 62), dy = Math.max(0, Math.abs(p.y - at.y) - 26);
      return Math.hypot(dx, dy) - (p.y < at.y ? 122 : 88);
    });
    return Math.min(...fromStars, ...others.map(o => dist(p, o.at) - o.need));
  }
  // The bodiless eyes stay as near to home as they can without being in the way;
  // where the sky is too crowded for that, they take the roomiest spot.
  function eyeSpot([hx, hy]) {
    const f = world.frame();
    const pomAt = rest();
    const guest = copycats.expected();
    const others = [{ at: pomAt, need: 130 }];
    if (guest) others.push({ at: guest, need: 150 });
    if (flying && strung) others.push({ at: towed(pomAt), need: 130 });
    let best = { score: -Infinity };
    for (let dx = -140; dx <= 140; dx += 10) {
      for (let dy = -140; dy <= 140; dy += 10) {
        const room = roomAt({ x: f.x + hx + dx, y: f.y + hy + dy }, others);
        const score = room > 0 ? 1000 - Math.hypot(dx, dy) : room;
        if (score > best.score) best = { score, at: [hx + dx, hy + dy] };
      }
    }
    return best.at;
  }

  // --- the cast ---

  const waiting = side => [shape.e0[0] * side, shape.e0[1]];
  const someone = side => {
    const e = makeLonelyEyes(world, { kind, colour, spot: waiting(side), scale: flying ? 1.1 : 1, deep: flying ? 0.8 : 1 });
    e.side = side;
    return e;
  };
  const eyes = [someone(isTwins(kind) ? -1 : 1)];
  const everyEye = fn => eyes.forEach(fn);

  const copycats = makeCopycats(world, {
    table: COPYCATS[kind]?.[step > 0 ? 'cw' : 'ccw'],
    corner: freshCorner,
    stars, loose, onTap: tapped,
  });
  const pull = makePull(world, {
    colour, strands, rest,
    from: pom => (strung ? lastStar().place() : mup.edge(pom)),
    onGrab: () => { caught = null; loose().forEach(s => { s.near = 0; s.answered = false; }); help.grabbed(); },
    onFinger: reach,
    onRelease: letGo,
  });
  // While she flies Mup is towed on a thread of her own.
  const thread = flying ? makeStrand(kit, world.slots.yarn, { colour, playable: false, from: () => mup.edge(pull.pom), to: () => pull.pom }) : null;
  if (thread) {
    thread.width = 8;
    thread.sprite.el.setAttribute('display', 'none'); // until star 1 has taken over the first strand
  }

  const help = makeHelp(world, { pull, stars, right, strung: () => strung, n, eyes, asks });
  const hoop = kit.stage.add(line('M-85 0A85 85 0 1 1 85 0A85 85 0 1 1-85 0', kit.color[colour].light, 12, 'stroke-dasharray="4 20"'), { parent: world.slots.trail, opacity: 0 });
  hoop.el.setAttribute('pointer-events', 'none');

  // --- the finger on the yarn ---

  function reach(p, dt) {
    if (done) return;
    everyEye(e => e.look(p));
    if (!pulled && dist(p, mup.place()) > 200) firstPull();
    if (caught) {
      if (dist(p, caught.place()) <= CLEAR) {
        if (sinceHook >= DWELL) copycats.arrive(p);
        return;
      }
      caught = null;
    }
    copycats.arrive(p);
    if (dist(p, right().place()) < HOOK) return hook();
    if (copycats.brush(p, dt)) return caughtOut();
    for (const s of loose()) if (s !== right()) brush(s, p, dt);
  }

  function brush(s, p, dt) {
    const d = dist(p, s.place());
    if (d < BRUSH) {
      if (s.asleep) {
        if (!s.near) s.mumble();
        s.near += dt + 0.01;
        return;
      }
      if (!s.ducked && !s.answered) s.duck(p);
      s.near += dt;
      if (s.near >= DWELL && !s.answered) attempt(s);
    } else if (d > CLEAR) {
      if (s.ducked) s.unduck();
      s.near = 0;
      s.answered = false;
    }
  }

  function letGo(p) {
    everyEye(e => e.look({ x: e.holder.x, y: e.holder.y }));
    loose().forEach(s => { if (s.ducked) s.unduck(); });
    const resting = caught;
    caught = null;
    if (done || resting) return;
    if (dist(p, right().place()) < HOOK_DROP) return hook();
    if (copycats.under(p)) return caughtOut();
    const wrong = loose().find(s => s !== right() && !s.asleep && !s.answered && dist(p, s.place()) < DROP);
    pull.snapHome();
    if (wrong) attempt(wrong);
    else help.released();
  }

  function firstPull() {
    pulled = true;
    if (!flying) return;
    tell(lines.light);
    mup.lift(() => towed(pull.pom));
  }

  // --- links ---

  function hook() {
    const star = right();
    const links = strung + 1;
    world.quiet();
    if (strung === n) return close();
    if (!pulled) firstPull();
    const from = strung ? lastStar() : null;
    strung++;
    caught = star;
    sinceHook = 0;
    thread?.sprite.el.removeAttribute('display');
    if (from || !flying) {
      const strand = makeStrand(kit, world.slots.yarn, {
        colour, note: strung - 1, onPluck: world.quiet,
        from: from ? from.place : () => mup.edge(stars[0].place()), to: star.place,
      });
      strands.push(strand);
      strand.shake();
    }
    copycats.plan(strung);
    chooseRest();
    hopping = !asks || strung === n;
    sinceHop = 0;
    help.reset();

    const at = star.place();
    star.tie(colour);
    twang(kit, strung - 1);
    kit.ring(at.x, at.y, { color: kit.color[colour].light });
    kit.sparkle(at.x, at.y, { color: kit.color[colour].base, n: 8 });
    mup.shrinkTo(lerp(COAT[index], COAT[index + 1], links / (n + 1)));
    mup.twirl();
    if (flying && pulled && kit.chance(0.3)) mup.rollOver();
    pull.pom.pop();
    stars.forEach(s => { if (s.ducked) s.unduck(); });
    everyEye(e => { e.cheer(at, strung); e.moveTo(eyeSpot(waiting(e.side))); });
    speak(star);
    if (strung < n && right().asleep) right().wake();
  }

  function speak(star) {
    const first = index === 0 && strung === 1;
    talk(lines.number(star.n), { queue: world.important() }).then(() => {
      if (first && strung === 1 && !done) tell(lines.next);
    });
    const guess = Math.ceil(n / 2) + 1;
    if (strung === n) talk(kit.pick(lines.close), { queue: true });
    else if (isTwins(kind) && strung === 4) {
      const other = someone(1);
      eyes.push(other);
      other.pair.flash('asleep', 260);
      other.moveTo(eyeSpot(waiting(1)));
      eyes[0].look(other.holder);
      other.look(eyes[0].holder);
      talk(lines.two, { queue: true });
    } else if (!isTwins(kind) && strung === guess) {
      eyes[0].showClue();
      talk(kit.pick(lines.clue(kind)), { queue: true });
    }
  }

  function close() {
    done = true;
    world.move = null;
    copycats.leave();
    help.stop();
    stop();
    hoop.remove();
    offLayout();
    const from = lastStar();
    const strand = makeStrand(kit, world.slots.yarn, { colour, note: 8, from: from.place, to: stars[0].place, onPluck: world.quiet });
    strands.push(strand);
    twang(kit, 8);
    stars[0].tie(colour);
    mup.shrinkTo(COAT[index + 1]);
    pull.burst();
    thread?.remove();
    finish({ stars, strands, eyes, lead: flying ? null : strands[0] });
  }

  // --- when it doesn't fit ---

  function attempt(star) {
    star.answered = true;
    if (pull.held) star.peek(pull.finger, [...stars, ...eyes]);
    else if (star.ducked) star.unduck();
    help.wrong(star, pull.held);
  }

  function caughtOut() {
    copycats.grabYarn(pull, original => {
      help.again();
      original.hop(46, 0.4);
    });
  }

  function tapped(star) {
    if (done) return star.twinkle();
    if (star.asleep) return star.mumble();
    if (star.yarn) {
      star.body.squash();
      twang(kit, star.n - 1);
      return talk(lines.number(star.n));
    }
    world.show(async pause => {
      await star.count(pause);
      if (star === right() && !pull.held) pull.leapTowards(star.place());
    }, star.settle);
  }

  // --- time ---

  const stop = kit.frame(dt => {
    sinceHop += dt;
    sinceHook += dt;
    if (!pull.held && sinceHook > DWELL) copycats.arrive(null);
    const wanted = hopping || help.pointing();
    if (wanted && sinceHop >= HOP_EVERY && !world.showing() && !right().ducked) {
      sinceHop = 0;
      right().hop();
    }
    if (!pulled && index === 0 && !pull.held) invite(dt);
    if (strung === n) pulseHoop(dt);
    help.tick(dt);
  });

  // Until the first pull the pom-pom shows what it is for: two little jumps, every three seconds.
  let sinceInvite = 1600;
  function invite(dt) {
    sinceInvite += dt;
    if (sinceInvite < 3000) return;
    sinceInvite = 0;
    pull.leapTowards(stars[0].place(), 70);
    kit.after(430, () => !pulled && !done && pull.leapTowards(stars[0].place(), 70));
  }

  let pulse = 0;
  function pulseHoop(dt) {
    pulse = (pulse + dt / 1000) % 1;
    hoop.set({ ...stars[0].place(), scale: 1 + 0.3 * pulse, opacity: 1 - pulse ** 2, rot: pulse * 24 });
  }

  let finish;
  const offLayout = kit.onLayout(() => {
    if (!strung) order = numbering(shape, kit.stage.portrait, step);
    stars.forEach(s => s.relayout());
    copycats.relayout();
    chooseRest();
    everyEye(e => { e.spot = eyeSpot(waiting(e.side)); e.relayout(); });
    pull.settle();
  });

  world.move = () => ({ drag: [pull.pom, right().place()] });
  kit.after(400, () => !done && eyes[0].say());
  return new Promise(resolve => { finish = resolve; });
}
