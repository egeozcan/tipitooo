// Decides when Tipi may speak, so that a count, an answer and a praise are always heard whole.
import { LINES, count } from './lines.js';
import { until } from './motion.js';

// kit.cheer() does not tell when its line is over, so this is the time the kit itself allows for a line.
const speakingTime = line => 420 + line.length * 62;

export function createTalk(kit) {
  let newest = 0;
  let talking = false;
  let task = null; // the next thing to do, waiting for a quiet moment
  const lastPick = {};

  // Tipi is talking until `over` resolves, unless a newer line has begun meanwhile.
  function speaking(over) {
    const mine = ++newest;
    talking = true;
    over.then(() => { if (mine === newest) talking = false; });
  }
  const now = line => speaking(kit.say(line));

  kit.frame((dt, t) => {
    if (!task) return;
    task.from ??= t + task.wait;
    if (t < task.from || talking || !task.ready()) return;
    const { line } = task;
    task = null;
    speaking(kit.instruction(line, { queue: true })); // queued, in case a slow voice is still busy
  });

  return {
    // Numbers must come on the beat and answers at once, so they cut in.
    now,
    count: n => now(count(n)),
    // Everything else waits its turn.
    after: line => speaking(kit.say(line, { queue: true })),
    pick(key) {
      const line = kit.pick(LINES[key].filter(l => l !== lastPick[key]));
      lastPick[key] = line;
      return line;
    },
    // The end of a round. A cheer cuts in too, so ask for quiet() before it.
    quiet: () => until(kit, () => !talking),
    cheer(line) {
      kit.cheer(line);
      speaking(kit.wait(speakingTime(line)));
    },
    // What there is to do now: the voice button knows it at once, Tipi says it in the next quiet moment.
    task(line, { wait = 0, ready = () => true } = {}) {
      kit.instruction(line, { silent: true });
      task = { line, wait, ready };
    },
    dropTask() { task = null; },
  };
}
