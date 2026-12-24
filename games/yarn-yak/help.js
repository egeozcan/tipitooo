// What happens when a child is stuck or pulls to another number: the row of numbers itself does the telling.
import { fluffSvg } from './art.js';

const ASK_AFTER = 1200;
const NUDGE_AFTER = 4000;

export function makeHelp(world, { pull, stars, right, strung, n, eyes, asks }) {
  const { kit, lines, talk } = world;
  let misses = 0; // at this link
  let owed = null; // an answer that waits until the pom-pom has been let go
  let asked = false;
  let nudges = 0;
  let trail = [];
  let points = false;

  // The last two strung stars pop up in order, each with its note.
  const lastTwo = () => stars.slice(Math.max(0, strung() - 2), strung());
  async function row(pause) {
    for (const s of lastTwo()) {
      s.hop(40, 0.4);
      if (!await pause(550)) return false;
    }
    return true;
  }

  // Three, four... and then a gap where the next note belongs. The gap is the question.
  function ask() {
    asked = true;
    world.show(async pause => {
      talk(lines.row(lastTwo().map(s => s.n)));
      if (!await row(pause)) return;
      for (const [x, y] of [[-1, 0.1], [1, 0.1], [0, -1]]) {
        eyes.forEach(e => e.pair.look(x, y));
        if (!await pause(420)) return;
      }
    });
  }

  function nudge() {
    right().hop(34, 0.35);
    eyes.forEach(e => e.look(right().place()));
  }

  // After a miss the row comes with its answer, and the right star counts itself.
  function answer() {
    points = true;
    world.show(async pause => {
      await world.hushed(); // first the star says who it is
      if (!await pause(150)) return;
      talk(lines.answer(lastTwo().map(s => s.n), right().n));
      if (!await row(pause)) return;
      right().hop(60, 0.45);
      if (!await pause(650)) return;
      await right().count(pause);
    }, () => right().settle());
  }

  // Second miss at the same link: a trail of wool beads leads the way, then the hand shows the pull.
  function lead(delay) {
    points = true;
    clearTrail();
    right().hop(50, 0.4);
    const from = pull.rest();
    const to = right().place();
    trail = Array.from({ length: 7 }, (_, i) => {
      const k = (i + 1.4) / 8.6;
      const bead = kit.stage.add(fluffSvg(kit, world.colour(), 14), { parent: world.slots.trail, x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, scale: 0 });
      bead.el.setAttribute('pointer-events', 'none');
      kit.after(i * 70, () => bead.to({ scale: 1 }, 260, 'back'));
      return bead;
    });
    kit.after(delay, () => { if (trail.length && !pull.held) kit.showHint(); });
  }
  function clearTrail() {
    trail.forEach(b => b.to({ scale: 0 }, 160).then(() => b.remove()));
    trail = [];
  }

  return {
    pointing: () => points,
    wrong(star, held) {
      misses++;
      world.quiet();
      kit.sfx('giggle');
      star.laugh(700);
      talk(kit.pick(lines.notMe)(star.n));
      if (misses === 1) {
        star.body.shake();
        kit.sfx('boing', { vol: 0.25 });
      } else {
        kit.miss(star.body);
      }
      if (held) pull.live.shake(24);
      const help = misses === 1 ? answer : () => lead(700);
      if (held) owed = help;
      else help();
    },
    released() {
      const help = owed;
      owed = null;
      help?.();
    },
    grabbed: clearTrail,
    // The question may be asked once more.
    again() { asked = false; pull.still = 0; },
    reset() {
      misses = nudges = 0;
      owed = null;
      asked = points = false;
      clearTrail();
    },
    tick() {
      const waiting = asks && !points && strung() > 0 && strung() < n;
      if (!waiting || pull.held || world.showing() || world.talking()) return;
      if (!asked && pull.still > ASK_AFTER) return ask();
      if (pull.still > NUDGE_AFTER * (nudges + 1)) {
        nudges++;
        nudge();
      }
      if (pull.still < 100) nudges = 0;
    },
    stop() {
      clearTrail();
      world.quiet();
    },
  };
}
