// The robot child. It runs inside a test page and plays a game by following the game's own nextMove().
// It passes time and touches in one of two ways:
//   real      the game runs on the screen's clock, and tools/play.mjs sends true touches to the browser
//   virtual   the robot steps the game's clock itself, so a whole game takes seconds even on a busy machine
// All times here are game time in ms.

const STUCK = 25e3;
const HURRY = 7e3;

let seed = 7;
const r = n => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * n; };
// Stays clear of the buttons at the top.
const anywhere = () => ({ x: 20 + r(innerWidth - 40), y: 90 + r(innerHeight - 110) });

function hands({ virtual, mouse, speed }) {
  const pass = virtual ? ms => window.__tipi.advance(ms) : ms => new Promise(done => setTimeout(done, ms / speed));
  const touch = virtual
    ? (type, p) => {
      const on = type === 'down' ? document.elementFromPoint(p.x, p.y) : window;
      on?.dispatchEvent(new PointerEvent(`pointer${type}`, {
        bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: mouse ? 'mouse' : 'touch', buttons: type === 'up' ? 0 : 1, clientX: p.x, clientY: p.y,
      }));
    }
    : (type, p) => window.__touch([[type, p]]);

  async function tap(p, ms = 120) {
    await touch('down', p);
    await pass(ms);
    await touch('up', p);
  }
  async function drag(points, { gap = 36, midway } = {}) {
    const steps = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (points.length > 3 ? 24 : 40)));
      for (let k = 1; k <= n; k++) steps.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
    // Real touches go out in one go: asking again for every step would take seconds on a busy machine.
    if (!virtual && !midway) return window.__touch(steps.map((p, i) => [i ? 'move' : 'down', p]).concat([['up', steps.at(-1)]]), gap / speed);
    for (const [i, p] of steps.entries()) {
      await touch(i ? 'move' : 'down', p);
      if (gap) await pass(gap);
      if (midway && i === steps.length >> 1) await midway();
    }
    if (gap) await pass(90);
    await touch('up', steps.at(-1));
  }
  return { pass, tap, drag };
}

// Pokes, swipes and grabs at random, about four times a second.
export async function mash(ms, how) {
  const { tap, drag } = hands(how);
  const { kit, probe, move } = window.__tipi;
  const end = kit.now() + ms;
  while (window.__tipi?.kit === kit && kit.now() < end && !probe().won) {
    const k = r(10), m = move();
    if (k < 4 || (k >= 6 && !m)) await tap(anywhere(), 45);
    else if (k < 6) await drag([anywhere(), anywhere(), anywhere()], { gap: 12 });
    // Grabbing the right thing and dropping it anywhere, or tapping it over and over.
    else if (k < 8) await drag([m.points[0], anywhere()], { gap: 12 });
    else for (let i = 0; i < 5; i++) await tap(m.points[0], 30);
  }
}

// Something on the stage that can be touched right now.
function something() {
  const all = [...document.querySelectorAll('.touch')].map(el => { const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })
    .filter(p => p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight && document.elementFromPoint(p.x, p.y)?.closest('.touch'));
  return all[Math.floor(r(all.length))] || anywhere();
}

// A child who is ahead of the game: does the last right thing again at once, takes something else to the same place,
// pokes at whatever is still moving. Lock-ups hide in these moments.
async function hurry({ tap, drag, pass }, recent) {
  const again = recent[Math.floor(r(recent.length))], k = r(6);
  if (again && k < 3) await (again.kind === 'drag' ? drag(again.points, { gap: 10 }) : tap(again.points[0], again.kind === 'hold' ? r(500) : 30));
  else if (again && k < 4.2) await drag([something(), again.points.at(-1)], { gap: 8 });
  else await tap(something(), 30);
  if (k % 1 < 0.6) await pass(r(260));
}

// What a small child does between two right moves: drops things nowhere, pokes at the others.
async function getItWrong({ tap, drag, pass }, m) {
  const other = something();
  const k = r(5);
  if (k < 1) await drag([m.points[0], anywhere()], { gap: 12 });
  // A flick so quick that it begins and ends within one frame.
  else if (k > 4) await drag([k > 4.5 ? m.points[0] : other, anywhere()], { gap: 0 });
  else if (k < 2) await tap(other);
  else if (k < 3) await drag([other, m.points.at(-1)], { gap: 12 });
  else await drag([other, anywhere(), anywhere()], { gap: 12 });
  await pass(300);
}

// Is the thing the child should touch really on top, and big enough for a small thumb?
function inspectTarget(m, stage) {
  const p = m.points[0], raw = m.raw[0];
  const touchable = (x, y) => document.elementFromPoint(x, y)?.closest('.touch, button');
  const centre = touchable(p.x, p.y);
  const where = `${m.kind} at ${Math.round(raw.x)},${Math.round(raw.y)}`;
  if (raw.x < 0 || raw.y < 0 || raw.x > stage.w || raw.y > stage.h) return `outside the safe box: ${where}`;
  if (centre?.tagName === 'BUTTON') return `hidden under a button: ${where}`;
  if (!centre || m.kind === 'drag') return null;
  const reach = 55 * stage.px;
  let hits = 0;
  for (let i = 0; i < 8; i++) if (touchable(p.x + Math.cos(i * 0.785) * reach, p.y + Math.sin(i * 0.785) * reach) === centre) hits++;
  return hits < 6 ? `touch target under 110 units: ${where}` : null;
}

// Plays to the end. `shoot(name)` and `turn()` are done by tools/play.mjs, from outside the page.
export async function play({ how, limit, clumsy = false, eager = false, turning = false, every = 0, mashing = 0, luck = 7 }) {
  seed = luck;
  const { kit, probe, move } = window.__tipi;
  const hand = hands(how);
  const shoot = window.__shoot;
  const warnings = new Set(), errors = [], rounds = [];
  let failures = 0;
  addEventListener('error', () => failures++);
  addEventListener('unhandledrejection', () => failures++);

  // How long is there nothing to do? Only counted while the robot keeps its hands still.
  const waits = { start: kit.now(), first: null, since: null, longest: 0, busy: mashing > 0 };
  kit.every(100, () => {
    const idle = !probe().won && !move(), t = kit.now();
    if (!idle) waits.first ??= t - waits.start;
    if (waits.busy) waits.since = null;
    else if (idle) waits.since ??= t;
    else if (waits.since !== null) { waits.longest = Math.max(waits.longest, t - waits.since); waits.since = null; }
  });

  const recent = []; // the last few right moves
  let moves = 0, quietSince = null, lastDone = -1, doneAt = 0, nextShot = every, repeats = 0, lastKey = '';
  const finish = (won, error) => {
    if (error) errors.push(error);
    return { won, errors, seconds: Math.round(kit.now() / 1000), moves, longest: waits.longest, first: waits.first ?? 0, rounds, warnings: [...warnings], said: probe().said };
  };
  if (mashing) await mash(mashing, how);

  for (;;) {
    waits.busy = false;
    const { won, progress } = probe();
    const t = kit.now();
    if (failures > 5) return finish(false);
    if (document.querySelectorAll('.stage *').length > 2500) warnings.add('over 2500 SVG elements on stage: too heavy for an old tablet');
    if (progress[0] !== lastDone) {
      if (lastDone >= 0) rounds.push(((t - doneAt) / 1000).toFixed(0));
      doneAt = t;
      lastDone = progress[0];
      if (!won) { await hand.pass(750); await shoot(`round${lastDone}`); }
      // Every round and the finale get a burst of mashing, not just the start.
      if (clumsy && !won) { waits.busy = true; await mash(6000, how); continue; }
    }
    if (every && t > nextShot) { await shoot(`t${String(Math.round(t / 1000)).padStart(3, '0')}`); nextShot = t + every; }
    if (won) {
      await hand.pass(2400);
      await shoot('won');
      return finish(true);
    }
    if (t > limit) return finish(false, `still not won after ${Math.round(t / 60e3)} minutes of game time`);

    const m = move();
    if (!m) {
      quietSince ??= t;
      if (t - quietSince > STUCK) { await shoot('stuck'); return finish(false, `stuck: nextMove returned nothing for ${STUCK / 1000} s of game time`); }
      // Even an eager child stops in the end. If nothing has come by then, it isn't the poking that holds the game up.
      waits.busy = eager;
      if (eager && t - quietSince < HURRY) await hurry(hand, recent); else await hand.pass(100);
      continue;
    }
    quietSince = null;
    const key = JSON.stringify(m.raw.map(p => [Math.round(p.x / 8), Math.round(p.y / 8)])) + progress[0];
    repeats = key === lastKey ? repeats + 1 : 0;
    lastKey = key;
    if (repeats > 30) { await shoot('stuck'); return finish(false, `stuck: the same ${m.kind} was tried 30 times at ${JSON.stringify(m.raw[0])}`); }

    waits.busy = true;
    const problem = inspectTarget(m, kit.stage);
    if (problem) warnings.add(`${problem} (round ${progress[0]})`);
    moves++;
    if (m.kind === 'tap') await hand.tap(m.points[0]);
    else if (m.kind === 'hold') await hand.tap(m.points[0], (m.ms || 1000) + 180);
    // Now and then the screen turns while a finger is still dragging.
    else await hand.drag(m.points, { gap: eager ? 10 : 36, midway: turning && moves % 5 === 0 ? window.__turn : null });
    if (eager) {
      recent.unshift(m);
      recent.length = Math.min(recent.length, 3);
      for (let n = r(4); n > 1; n--) await hurry(hand, recent);
      continue;
    }
    if (clumsy && moves % 2 === 0) await getItWrong(hand, m);
    if (turning && moves % 3 === 0) await window.__turn();
    await hand.pass(180);
  }
}
