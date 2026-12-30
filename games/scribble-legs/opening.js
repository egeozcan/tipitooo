// Round 1: the child begins, Oskar answers. Two creatures.
import { ask } from './asking.js';
import { makeAnswer } from './answer.js';
import { TAU, plot } from './geometry.js';

// Oskar's own short wavy line. It sinks into the wet sand; it is his try.
export function squiggle(w) {
  const { kit, oskar, his } = w;
  const points = () => { const { x0, x1, y } = w.L().squiggle; return plot(34, t => [x0 + (x1 - x0) * t, y + 20 * Math.sin(t * 2.2 * TAU)]); };
  const at = p => oskar.reach({ x: p[0], y: p[1] - 8 }, { side: 1, by: 16 });
  let sound = null, writing = null;
  const hush = () => { sound?.stop(); sound = null; };
  return {
    points,
    start() {
      hush();
      his.clear();
      const ps = points(), mine = (writing = {});
      const first = at(ps[0]);
      oskar.leap(first, { ms: 160, h: 16, flip: 1 });
      oskar.pose('draw', 120, { bend: first.bend, by: first.by });
      oskar.gaze(() => oskar.tip());
      oskar.trembling(1.4);
      sound = kit.steady({ type: 'sawtooth', pitch: 95, vol: 0.05 });
      w.gap.tween(760, k => {
        if (writing !== mine || w.drawing) return;
        his.write(ps, 0.06 + 0.94 * k);
        const p = at(his.strokes[0].p.at(-1));
        oskar.set(p);
        oskar.pose('draw', 40, { bend: p.bend, by: p.by });
        if (k === 1) hush();
      });
    },
    proud() {
      hush();
      oskar.trembling(0);
      oskar.pose('watch', 200);
      oskar.gaze(w.child);
      kit.after(500, () => !w.drawing && oskar.blink(300));
    },
    sink(ms = 850) {
      const mine = (writing = {});
      hush();
      if (!his.strokes.length) return;
      kit.sfx('bubble', { pitch: 0.5, vol: 0.4 });
      kit.tween(ms, k => { if (writing === mine) { his.close(1 - k); if (k === 1) his.clear(); } }, 'linear');
    },
    crouch() {
      const { x, y } = w.L().oskar;
      oskar.pose('sneak', 260);
      oskar.trembling(0.8);
      oskar.gaze(w.child);
      oskar.sneak({ x, y }, 420, { flip: 1, steps: 2 });
    },
  };
}

export async function opening(w, { friend }) {
  const { kit, oskar, lines } = w;
  const line = friend ? lines.again : lines.start;
  let up = 0, pending = false, ended = false;
  const creatures = [];
  let settle;
  const two = new Promise(done => { settle = done; });

  const answer = makeAnswer(w, {
    onUp(being) {
      up++;
      being.seat = w.sea.seatFor(being);
      creatures.push(being);
      pending = false;
      kit.after(420, () => { if (up === 1) kit.instruction(lines.walking); });
      kit.after(620, async () => {
        await being.intoSea();
        if (creatures[0] === being) kit.sparkle(being.x, being.y - 60, { n: 6 });
      });
      if (up === 2) kit.after(900, settle); // the wave comes while it is still on its way
    },
  });
  w.use({
    ...answer.ctx,
    lifted(s) {
      if (!w.caughtOnce) { w.caughtOnce = true; kit.say(lines.caught, { queue: kit.talking }); }
      if (ended) return w.mine.stir(); // waits in the sand for whoever asks next
      pending = true;
      answer.ctx.lifted(s);
    },
  });

  w.move = () => (ended || up >= 2 || w.mine.strokes.length || w.drawing || w.turn.running ? null : { path: w.guide() });

  kit.after(400, () => kit.instruction(line, { queue: kit.talking }));
  const s = squiggle(w), o = w.L().oskar;
  oskar.set({ ...o, flip: 1 });
  // Somebody from last time: hello again.
  if (friend) kit.after(900, () => { friend.bounce(6); friend.voice(0.9); kit.sparkle(friend.x, friend.y - 70, { n: 7 }); });
  while (up < 2 && !pending) {
    await ask(w, {
      line: up ? lines.walking : line,
      first: up ? -2300 : 0,
      answered: () => pending,
      reset: () => s.sink(260),
      // Behind the place where the hand draws.
      aside: () => { const [x, y] = w.L().paths.free; oskar.leap({ x, y: y - 72 }, { ms: 260, h: 50, flip: 1 }); },
      steps: [[0, () => s.start()], [900, () => s.proud()], [1700, () => s.sink(), true], [2700, () => s.crouch()], [4000, () => oskar.blink(400)]],
      // Nobody draws: his own line gets up. That is no catch.
      async hold() {
        s.proud();
        await w.gap.wait(300);
        const p = w.his.strokes[0].p;
        w.his.clear();
        const own = w.mine.begin({ x: p[0][0], y: p[0][1] });
        p.slice(1).forEach(q => w.mine.extend(own, { x: q[0], y: q[1] }));
        w.mine.lift(own);
        pending = true;
        answer.ctx.lifted(own);
      },
    });
    // Until this one is up, everything drawn belongs to it.
    while (pending) await kit.wait(60);
  }
  await two;
  // One that was begun before then still gets up.
  while (pending) await kit.wait(60);
  ended = true;
  answer.forget();
  return creatures;
}
