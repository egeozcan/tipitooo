// The cobs in front of the stack: picking them up, singing their tune, and handing one to Dumpling.
import { createCob } from './cob.js';
import { until } from './motion.js';

const TUNE_STEP = 110;
const PAIR_STEP = 560; // time enough to say a number and to look from kernel to bale

// mode() tells how much a held cob explains: 'tune', 'light' (bales light up too) or 'match' (one pair after another, counted).
export function createTray(kit, { layout, pony, manners, stack, sounds, talk, mode }) {
  let cobs = []; // by slot; an eaten cob leaves a hole
  let places = 3;
  let accepting = null; // resolves the promise of feed()
  let held = null;
  let favourite = null; // the cob that hops first when he is ready again
  let song = 0;

  const home = slot => {
    const [x, y] = layout.place().trays[places][slot];
    return { x, y };
  };
  const present = () => cobs.filter(Boolean);
  const onTray = cob => cobs[cob.slot] === cob;

  // It is no cob of the tray any more: no finger can pick it up again, and touches go right through it.
  function retire(cob) {
    cobs[cob.slot] = undefined;
    cob.ctl.off();
    cob.sprite.el.style.pointerEvents = 'none';
  }
  // Takes all cobs away, except the one in the child's hand: that one is returned.
  function sweep() {
    const keep = held?.held ? held : null;
    for (const cob of present()) {
      if (cob === keep) continue;
      retire(cob);
      cob.leave();
    }
    cobs = [];
    return keep;
  }

  function put(slot, n) {
    const cob = createCob(kit, { n, at: home(slot) });
    cob.slot = slot;
    cobs[slot] = cob;
    cob.ctl = kit.drag(cob.sprite, {
      hit: places === 3 ? 85 : 65,
      lift: 1,
      home: home(slot),
      targets: () => pony.dropZones(pony.k > 0),
      onGrab: () => pickUp(cob),
      onDrop: () => offer(cob),
      onMiss: () => manners.sniff(cob.sprite),
    });
    kit.sfx('pop', { pitch: 0.8 + n * 0.06, vol: 0.4 });
    return cob;
  }

  function pickUp(cob) {
    held = cob;
    cob.raise(true);
    manners.watch(cob);
    sing(cob);
  }

  // The cob's own little tune: the notes of the bales he would land on.
  async function sing(cob) {
    const mine = ++song;
    const from = pony.k, go = () => song === mine && cob.held && pony.k === from;
    const how = accepting ? mode() : 'tune';
    await kit.wait(90);
    if (how === 'tune') {
      for (let i = 0; i < cob.n && go(); i++) {
        cob.hopKernel(i);
        sounds.bale(from + i + 1, 0.25);
        await kit.wait(TUNE_STEP);
      }
      return;
    }
    stack.puff(from, cob.n);
    const match = how === 'match';
    await stack.ladder(from, cob.n, {
      step: match ? PAIR_STEP : TUNE_STEP, tags: match, vol: match ? 0.45 : 0.25, go,
      onStep: j => {
        cob.hopKernel(j - 1);
        if (match) talk.count(j);
      },
    });
  }

  function offer(cob) {
    if (!onTray(cob)) return false;
    if (!accepting) {
      favourite = cob;
      manners.refuse();
      return false;
    }
    pony.snatch(cob.sprite);
    retire(cob);
    const take = accepting;
    accepting = null;
    take(cob);
    return true;
  }

  kit.frame(() => {
    if (!held || held.held) return;
    held.raise(false);
    held = null;
    song++;
    stack.unpuff();
    manners.watch(null);
  });

  function hopOne() {
    const list = present().filter(c => !c.held);
    if (!list.length) return;
    const cob = list.includes(favourite) ? favourite : kit.pick(list);
    favourite = null;
    cob.hop();
    kit.sfx('tap', { pitch: 1.5, vol: 0.3 });
  }

  const tray = {
    get held() { return held; },
    get waiting() { return !!accepting; },
    present, hopOne,
    numbers: () => present().map(c => c.n),
    // A new set of cobs. One that is in the child's hand stays there and takes on its new number.
    fill(numbers) {
      const keep = sweep();
      places = numbers.length;
      if (keep) {
        keep.slot = Math.min(keep.slot, places - 1);
        keep.ctl.home = home(keep.slot);
        cobs[keep.slot] = keep;
        tray.change(keep, numbers[keep.slot]);
      }
      numbers.forEach((n, i) => { if (i !== keep?.slot) kit.after(i * 70, () => put(i, n)); });
      return kit.wait(numbers.length * 70);
    },
    put,
    // Waits until the child hands him a cob.
    feed() {
      const fed = new Promise(resolve => { accepting = resolve; });
      if (favourite) kit.after(250, hopOne);
      return fed;
    },
    // Kernels pop in or out one by one until the cob counts n; its tune starts again in the child's hand.
    // A cob he is fed meanwhile keeps the number it shows at that moment.
    async change(cob, n) {
      const step = Math.sign(n - cob.n);
      while (cob.n !== n) {
        if (!onTray(cob)) return;
        cob.setKernels(cob.n + step);
        kit.sfx('pop', { pitch: 0.9 + cob.n * 0.1, vol: 0.5 });
        await kit.wait(110);
      }
      if (cob.held && onTray(cob)) sing(cob);
    },
    // No more small cobs. One still in the child's hand calls onLetGo when it is let go.
    clear(onLetGo) {
      const keep = sweep();
      if (!keep) return;
      until(kit, () => !keep.held).then(() => {
        onLetGo(keep);
        keep.remove();
      });
    },
    relayout() {
      present().forEach(c => {
        c.ctl.home = home(c.slot);
        if (!c.held) c.sprite.set(c.ctl.home);
      });
    },
  };
  return tray;
}
