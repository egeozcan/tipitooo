// Who may interrupt whom: a praise is always heard to its end, and counting never talks over anything.
import { LINES } from './lines.js';

export function createTalk(kit) {
  let mainUntil = false, token = 0;
  const main = promise => { const mine = (mainUntil = {}); promise.then(() => { if (mainUntil === mine) mainUntil = false; }); };
  return {
    LINES,
    // A new task. queued: after whatever is being said. If the child has done it by then, only the voice button knows it.
    task(text, { queued = false, silent = false } = {}) {
      token++;
      main(kit.instruction(text, { queue: queued, silent }));
    },
    say(text, { queued = false } = {}) { token++; main(kit.say(text, { queue: queued })); },
    cheer(text) { token++; mainUntil = {}; const mine = mainUntil; kit.after(2600, () => { if (mainUntil === mine) mainUntil = false; }); return kit.cheer(text); },
    count(text, still) {
      const mine = ++token;
      kit.after(260, () => { if (mine === token && !(mainUntil && kit.talking) && still()) kit.say(text); });
    },
  };
}
