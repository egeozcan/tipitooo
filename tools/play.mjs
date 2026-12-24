// Lets the robot child of tools/robot.js play games in a browser, and reports what went wrong.
// Usage: node tools/play.mjs <id>... | --all  [--full] [--view tablet] [--seed 1] [--speed 3] [--shots dir] [--every ms] [--virtual | --real] [--jobs 8] [--quiet]
//        node tools/play.mjs <id>... --eager 10   ten plays by a child who is always ahead of the game: finds lock-ups
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { checkGame } from './check.mjs';

// require, not import, so a globally installed Playwright (NODE_PATH) works too.
const { chromium } = createRequire(import.meta.url)('playwright');

const VIEWS = {
  // hz: a game must run at the same speed on every screen and on a slow tablet that drops frames.
  tablet: { width: 1024, height: 768, hz: 60 },
  phone: { width: 390, height: 844, hz: 120 },
  'phone-land': { width: 844, height: 390, hz: 90 },
  portrait: { width: 768, height: 1024, hz: 20 },
  desktop: { width: 1440, height: 900, mouse: true, hz: 60 },
};
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i < 0 ? fallback : argv[i + 1]; };
const has = name => argv.includes(`--${name}`);
const valued = new Set(['--jobs', '--view', '--seed', '--speed', '--shots', '--every', '--eager']);
let ids = argv.filter((a, i) => !a.startsWith('--') && !valued.has(argv[i - 1]));
const root = new URL('../', import.meta.url);
if (has('all')) ids = readdirSync(new URL('games/', root)).filter(d => !d.startsWith('_') && existsSync(new URL(`games/${d}/index.js`, root)));
if (!ids.length) { console.error('Usage: node tools/play.mjs <id>... | --all [--full] [--view name] [--seed n] [--speed n] [--shots dir] [--every ms]'); process.exit(2); }

const speed = Number(flag('speed', 3));
const shotsRoot = resolve(flag('shots', fileURLToPath(new URL('.shots', root))));
const every = Number(flag('every', 0));
const GAME_LIMIT = 9 * 60e3; // game time
const WALL_LIMIT = 20 * 60e3; // real time, for a page that hangs

const { server, port } = await serve();
const browser = await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Sends a series of real touches (or real mouse moves) to the browser: [['down', point], ['move', point], …]
function realTouch(page, cdp) {
  let slow = Promise.resolve();
  const send = async (type, p) => {
    if (cdp) slow = cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x: p.x, y: p.y, id: 1 }] });
    else slow = type === 'move' ? page.mouse.move(p.x, p.y) : type === 'up' ? page.mouse.up() : page.mouse.move(p.x, p.y).then(() => page.mouse.down());
    slow.catch(() => {});
    // A finger doesn't wait for a slow page: at most 60 ms per step, then it moves on.
    await (type === 'move' ? Promise.race([slow, sleep(60)]) : slow);
  };
  return async (touches, gap = 0) => {
    for (const [type, p] of touches) {
      await send(type, p);
      if (gap) await sleep(type === 'down' ? 0 : gap);
    }
  };
}

async function open(id, view, { seed = Number(flag('seed', 1)), virtual = false, shots = null } = {}) {
  const v = VIEWS[view];
  const context = await browser.newContext({ viewport: { width: v.width, height: v.height }, hasTouch: !v.mouse });
  const page = await context.newPage();
  page.setDefaultTimeout(180e3); // a busy machine is not a broken game
  const errors = [], paths = [];
  page.on('pageerror', e => errors.push(`${e.message}\n      ${(e.stack || '').split('\n').slice(1, 4).join('\n      ')}`));
  page.on('console', m => { if (m.type() === 'error') { const at = m.location(); errors.push(`${m.text()}${at?.url ? ` (${at.url.replace(/^.*?\/\/[^/]+/, '')}:${at.lineNumber + 1})` : ''}`); } });
  await page.exposeFunction('__touch', realTouch(page, v.mouse ? null : await context.newCDPSession(page)));
  await page.exposeFunction('__turn', async () => {
    const { width, height } = page.viewportSize();
    await page.setViewportSize({ width: height, height: width });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  });
  await page.exposeFunction('__shoot', async name => {
    if (!shots) return;
    if (name === 'won') await sleep(1000); // the card slides in on the browser's own clock
    const path = join(shotsRoot, id, `${shots}-${name}.png`);
    await page.screenshot({ path });
    paths.push(path);
  });
  await page.goto(`http://127.0.0.1:${port}/?dev&seed=${seed}&${virtual ? `clock=manual&frame=${(1000 / v.hz).toFixed(2)}` : `speed=${speed}`}#/play/${id}`);
  await page.waitForFunction(() => window.__tipi, null, { timeout: 90e3 }).catch(() => errors.push('the game never started'));
  return { page, context, errors, paths, how: { virtual, mouse: !!v.mouse, speed } };
}

const robot = (run, fn, ...args) => run.page.evaluate(async ({ fn, args }) => (await import('/tools/robot.js'))[fn](...args), { fn, args });

function report(id, label, run, r) {
  const ok = r.won && !run.errors.length;
  const info = r.won ? `${r.moves} moves, ${r.seconds} s of game time (rounds ${r.rounds.join('/')} s), first move after ${((r.first || 0) / 1000).toFixed(1)} s, longest wait ${(r.longest / 1000).toFixed(1)} s` : `NOT WON after ${r.moves} moves`;
  const lines = [`${ok ? 'ok  ' : 'FAIL'} ${id} [${label}] ${info}`];
  [...new Set(run.errors)].slice(0, 6).forEach(e => lines.push(`     error: ${e}`));
  // On the real clock a busy machine stretches every wait.
  if (r.longest > (run.how.virtual ? 5000 : 8000)) lines.push('     warning: the child has nothing to do for over 5 s at some point');
  if (r.first > 6000) lines.push('     warning: more than 6 s before the child can do anything');
  [...r.warnings].slice(0, 6).forEach(w => lines.push(`     warning: ${w}`));
  return { ok, lines };
}

// Several people or agents may test at once on one machine. Every open page takes one of a fixed
// number of machine-wide slots, so timings stay honest however many runs are going. Waiting pages
// queue with a ticket: runs with the fewest open pages go first, then whoever came first.
const SLOTS = 7;
const slotDir = join(tmpdir(), 'tipitooo-slots');
mkdirSync(slotDir, { recursive: true });
const mySlots = new Set();
const alive = pid => { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code !== 'ESRCH'; } };
let tickets = 0;
function queueSpot(ticket) {
  const files = readdirSync(slotDir);
  const holders = files.filter(f => /^\d+$/.test(f)).map(f => { try { return Number(readFileSync(join(slotDir, f), 'utf8')); } catch { return 0; } });
  const held = pid => holders.filter(h => h === pid).length;
  const waiting = files.filter(f => f.startsWith('t-')).map(f => { const [, time, pid] = f.split('-').map(Number); return { f, time, pid }; })
    .filter(t => alive(t.pid) || rmSync(join(slotDir, t.f), { force: true }))
    .sort((a, b) => held(a.pid) - held(b.pid) || a.time - b.time || (a.f < b.f ? -1 : 1));
  return waiting.findIndex(t => t.f === ticket);
}
process.on('exit', () => mySlots.forEach(f => rmSync(f, { force: true })));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));

async function withSlot(fn) {
  const ticket = `t-${Date.now()}-${process.pid}-${tickets++}`;
  const ticketFile = join(slotDir, ticket);
  writeFileSync(ticketFile, '');
  mySlots.add(ticketFile);
  const since = Date.now();
  let told = 0;
  for (;;) {
    if (Date.now() - since > 15e3 && !told++) console.error(`     (waiting for a free test slot: ${queueSpot(ticket)} pages are ahead of this one)`);
    // Only the first in line may take a slot; the next one is up as soon as this ticket is gone.
    for (let i = 0; i < SLOTS && queueSpot(ticket) === 0; i++) {
      const file = join(slotDir, String(i));
      try {
        writeFileSync(file, String(process.pid), { flag: 'wx' });
      } catch {
        // Taken. Free it if its owner is gone.
        try { const pid = Number(readFileSync(file, 'utf8')); if (pid && !alive(pid)) rmSync(file, { force: true }); } catch { /* freed just now */ }
        continue;
      }
      mySlots.add(file);
      mySlots.delete(ticketFile);
      rmSync(ticketFile, { force: true });
      try { return await fn(); } finally { mySlots.delete(file); rmSync(file, { force: true }); }
    }
    await sleep(200 + Math.random() * 300);
  }
}

// Scenarios don't depend on each other, so they run side by side.
async function pool(jobs, width) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(width, jobs.length) }, async () => {
    while (next < jobs.length) {
      const i = next++, r = (results[i] = await withSlot(jobs[i]));
      // Shown at once, so that a run that is cut short still tells something.
      r.lines.forEach(l => console.log(l));
    }
  }));
  return results;
}

async function leaving(id) {
  const l = await open(id, 'phone', { seed: 13 });
  for (const mashing of [900, 4500, 12000]) {
    await robot(l, 'mash', mashing, l.how);
    await l.page.evaluate(() => { location.hash = '#/'; });
    await sleep(500);
    if (await l.page.evaluate(() => !!window.__tipi || document.querySelectorAll('.play').length)) l.errors.push('the game is still there after leaving');
    await l.page.evaluate(id => { location.hash = `#/play/${id}`; }, id);
    await l.page.waitForFunction(() => window.__tipi, null, { timeout: 90e3 }).catch(() => l.errors.push('could not start again after leaving'));
  }
  await l.context.close();
  const ok = !l.errors.length;
  return { ok, lines: [`${ok ? 'ok  ' : 'FAIL'} ${id} [leaving and coming back]`, ...l.errors.slice(0, 5).map(e => `     error: ${e}`)], said: [], paths: [] };
}

async function scenario(id, label, { view = 'tablet', seed, virtual, again = false, shots = false, turning = false, clumsy = false, eager = false, mashing = 0, luck }) {
  const run = await open(id, view, { seed, virtual, shots: shots && label });
  const nothing = { won: false, moves: 0, warnings: [], said: [], longest: 0, first: 0, rounds: [] };
  let hung;
  const playOnce = () => robot(run, 'play', { how: run.how, limit: GAME_LIMIT * (clumsy || eager ? 1.7 : 1), clumsy, eager, turning, every, mashing, luck });
  const playAll = async () => {
    const first = await playOnce();
    if (!again || !first.won) return first;
    // A game that keeps state in its module, or can't handle what it saved, breaks on the second play.
    await run.page.evaluate(() => { document.querySelector('.won .again').click(); });
    return playOnce();
  };
  const r = await Promise.race([
    playAll().catch(e => { run.errors.push(e.message); return nothing; }),
    new Promise(done => { hung = setTimeout(() => { run.errors.push(`gave up after ${WALL_LIMIT / 60e3} real minutes`); done(nothing); }, WALL_LIMIT); }),
  ]);
  clearTimeout(hung);
  run.errors.push(...(r.errors || []));
  await run.context.close();
  return { ...report(id, label, run, r), said: r.said, paths: run.paths };
}

const seed = i => Number(flag('seed', 1)) + i;
const jobs = [];
for (const id of ids) {
  const { problems } = checkGame(id);
  if (problems.length) jobs.push(async () => ({ id, ok: false, lines: [`FAIL ${id} [check]`, ...problems.map(p => `     ${p}`)], said: [], paths: [] }));
  if (has('eager')) {
    const names = Object.keys(VIEWS);
    for (let i = 0; i < (Number(flag('eager')) || 5); i++) {
      const view = names[i % names.length], luck = seed(i) * 7919;
      jobs.push(async () => ({ id, ...await scenario(id, `eager, ${view}, seed ${seed(i)}`, { view, seed: seed(i), virtual: !has('real'), eager: true, luck }) }));
    }
    continue;
  }
  const views = has('full') ? Object.keys(VIEWS) : [flag('view', 'tablet')];
  // One play with real touches on the real clock; the others step the clock themselves, which is much faster.
  const virtual = (view = '') => !has('real') && (has('virtual') || (has('full') && view !== 'tablet'));
  views.forEach((view, i) => jobs.push(async () => ({ id, ...await scenario(id, view, { view, seed: seed(i), virtual: virtual(view), shots: true }) })));
  if (has('full')) {
    jobs.push(async () => ({ id, ...await scenario(id, 'mashing, then clumsy play', { seed: 11, virtual: virtual(), mashing: 12e3, clumsy: true }) }));
    jobs.push(async () => ({ id, ...await scenario(id, 'eager play', { seed: 15, virtual: virtual(), eager: true }) }));
    jobs.push(async () => ({ id, ...await scenario(id, 'turning the screen', { seed: 12, virtual: virtual(), turning: true }) }));
    jobs.push(async () => ({ id, ...await scenario(id, 'playing again', { view: 'phone', seed: 14, virtual: virtual(), again: true }) }));
    jobs.push(async () => ({ id, ...await leaving(id) }));
  }
}
const results = await pool(jobs, Number(flag('jobs', 8)));
let failed = 0;
for (const id of ids) {
  const mine = results.filter(r => r.id === id);
  failed += mine.filter(r => !r.ok).length;
  const said = mine.map(r => r.said).sort((a, b) => b.length - a.length)[0] || [];
  if (said.length && !has('quiet')) console.log(`\n${id}\n     said: ${said.map(s => `"${s}"`).join(' | ')}`);
  const paths = mine.flatMap(r => r.paths);
  if (paths.length && !has('quiet')) console.log(`     screenshots:\n${paths.map(p => `       ${p}`).join('\n')}`);
}
await browser.close();
server.close();
if (!has('virtual')) console.log('\nTip: --virtual plays a whole game in seconds. For your own scripts, ?dev&clock=manual and __tipi.advance(ms) do the same: see "manual clock" in docs/KIT.md.');
console.log(failed ? `\n${failed} problem(s)` : '\nAll good');
process.exit(failed ? 1 : 0);
