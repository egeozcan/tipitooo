// Decides when Tipi may speak, so a count is always heard whole.
import { LINES, count } from './lines.js';

export function createTalk(kit) {
  let newest = 0;
  let talking = false;
  let task = null; // the next thing to do, waiting for a quiet moment
  const lastPick = {};

  const say = (text, options) => {
    const mine = ++newest;
    talking = true;
    kit.say(text, options).then(() => { if (mine === newest) talking = false; });
  };

  kit.frame((dt, t) => {
    if (!task) return;
    task.from ??= t + task.wait;
    if (t < task.from || talking || !task.ready()) return;
    const { line } = task;
    task = null;
    const mine = ++newest;
    talking = true;
    kit.instruction(line).then(() => { if (mine === newest) talking = false; });
  });

  return {
    get talking() { return talking; },
    // Numbers must come on the beat, so they cut in.
    count: n => say(count(n)),
    // Everything else waits its turn.
    after: line => say(line, { queue: true }),
    pick(key) {
      const line = kit.pick(LINES[key].filter(l => l !== lastPick[key]));
      lastPick[key] = line;
      return line;
    },
    // What there is to do now. The voice button repeats it.
    task(line, { wait = 0, ready = () => true } = {}) { task = { line, wait, ready }; },
    dropTask() { task = null; },
  };
}
