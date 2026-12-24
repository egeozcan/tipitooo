// A copycat looks like any star, but its number is already on the yarn. Catching one is a joke, not a miss.
import { makeStar } from './stars.js';
import { dist } from './shapes.js';

const GIGGLE = 75;
const CATCH = 50;
const STAY = 400;

export function makeCopycats(world, { table, corner, stars, loose, onTap }) {
  const { kit, lines, talk } = world;
  let numbers = table ? kit.shuffle([1, 2, 3]) : [];
  let plan = null; // where the next one will slip in, while it is waiting
  let cat = null;

  const at = spot => () => {
    const f = world.frame();
    return { x: f.x + spot[0], y: f.y + spot[1] };
  };

  // Everybody ducks and pops up together, so nobody sees who is new. Only the number tells.
  function slipIn() {
    const { spot, n } = plan;
    plan = null;
    loose().forEach(s => s.popUpAgain());
    kit.sfx('giggle', { vol: 0.3, pitch: 1.3 });
    cat = makeStar(world, { n, place: at(spot), copy: true, delay: 130, onTap });
  }

  const me = {
    // Called after each hook: whoever was here gives up laughing, and the next one gets ready.
    plan(strung) {
      me.leave();
      const spot = table && strung >= 2 && strung < stars.length && table[corner()];
      if (!spot) return;
      const n = numbers.find(v => v <= strung) ?? 1;
      numbers = [...numbers.filter(v => v !== n), n];
      plan = { spot, n };
    },
    expected: () => (plan ? at(plan.spot)() : cat && cat.place()),
    // Comes when the child is about to choose, but never right under the finger.
    arrive(finger) {
      if (plan && (!finger || dist(finger, at(plan.spot)()) > GIGGLE)) slipIn();
    },
    // The yarn passes: true once the copycat has got hold of it.
    brush(p, dt) {
      if (!cat || cat.answered) return false;
      const d = dist(p, cat.place());
      if (d >= GIGGLE) {
        cat.near = 0;
        return false;
      }
      if (!cat.near) {
        kit.sfx('giggle', { vol: 0.35, pitch: 1.3 });
        cat.body.wiggle();
      }
      cat.near += dt + 0.01;
      return d < CATCH || cat.near >= STAY;
    },
    under: p => !!cat && !cat.answered && dist(p, cat.place()) < GIGGLE,
    async grabYarn({ live, held, finger }, thenOriginal) {
      const joker = cat;
      joker.answered = true;
      world.quiet();
      joker.flip('laugh');
      joker.hop(20, 0);
      kit.sfx('giggle', { pitch: 1.2 });
      if (held) joker.peek(finger, stars);
      live.via = joker.shownAt;
      talk(kit.pick(lines.copycat)(joker.n));
      thenOriginal(stars[joker.n - 1]);
      await kit.wait(700);
      live.via = null;
      live.shake(26);
      if (cat === joker) cat = null;
      if (!joker.away) joker.vanish();
    },
    leave() {
      plan = null;
      if (cat && !cat.away) {
        kit.sfx('giggle', { vol: 0.3, pitch: 1.4 });
        cat.vanish();
      }
      cat = null;
    },
    relayout: () => cat?.relayout(),
  };
  return me;
}
