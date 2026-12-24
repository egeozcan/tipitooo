// A robot child: plays games with real touches by following each game's own nextMove().
// Usage: node tools/play.mjs <id>... | --all  [--full] [--view tablet] [--seed 1] [--speed 3] [--shots dir] [--every ms] [--jobs 8] [--quiet]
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
  tablet: { width: 1024, height: 768 },
  phone: { width: 390, height: 844 },
  'phone-land': { width: 844, height: 390 },
  portrait: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900, mouse: true },
};
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i < 0 ? fallback : argv[i + 1]; };
const has = name => argv.includes(`--${name}`);
const valued = new Set(['--jobs', '--view', '--seed', '--speed', '--shots', '--every']);
let ids = argv.filter((a, i) => !a.startsWith('--') && !valued.has(argv[i - 1]));
const root = new URL('../', import.meta.url);
if (has('all')) ids = readdirSync(new URL('games/', root)).filter(d => !d.startsWith('_') && existsSync(new URL(`games/${d}/index.js`, root)));
if (!ids.length) { console.error('Usage: node tools/play.mjs <id>... | --all [--full] [--view name] [--seed n] [--speed n] [--shots dir] [--every ms]'); process.exit(2); }

const speed = Number(flag('speed', 3));
const shotsRoot = resolve(flag('shots', fileURLToPath(new URL('.shots', root))));
const every = Number(flag('every', 0));
const GAME_LIMIT = 9 * 60e3; // game time
const WALL_LIMIT = 20 * 60e3; // real time, for a page that hangs
const STUCK = 25e3;

const { server, port } = await serve();
const browser = await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));

class Finger {
  constructor(page, cdp, mouse) { Object.assign(this, { page, cdp, mouse }); }
  async send(type, p) {
    if (this.mouse) {
      if (type === 'touchStart') { await this.page.mouse.move(p.x, p.y); await this.page.mouse.down(); }
      else if (type === 'touchMove') await this.page.mouse.move(p.x, p.y);
      else await this.page.mouse.up();
      return;
    }
    await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: p.x, y: p.y, id: 1 }] });
  }
  async tap(p, ms = 40) { await this.send('touchStart', p); await sleep(ms); await this.send('touchEnd'); }
  async drag(points, gap = 12) {
    await this.send('touchStart', points[0]);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (points.length > 3 ? 24 : 40)));
      for (let k = 1; k <= n; k++) {
        // A finger doesn't wait for a slow page: at most 60 ms per step, then it moves on.
        const sent = this.send('touchMove', { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
        sent.catch(() => {});
        await Promise.race([sent, sleep(60)]);
        await sleep(gap);
      }
    }
    await sleep(30);
    await this.send('touchEnd');
  }
}

async function open(id, view, { seed = Number(flag('seed', 1)), at = speed } = {}) {
  const v = VIEWS[view];
  const context = await browser.newContext({ viewport: { width: v.width, height: v.height }, hasTouch: !v.mouse });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(`${e.message}\n      ${(e.stack || '').split('\n').slice(1, 4).join('\n      ')}`));
  page.on('console', m => { if (m.type() === 'error') { const at = m.location(); errors.push(`${m.text()}${at?.url ? ` (${at.url.replace(/^.*?\/\/[^/]+/, '')}:${at.lineNumber + 1})` : ''}`); } });
  await page.goto(`http://127.0.0.1:${port}/?dev&speed=${at}&seed=${seed}#/play/${id}`);
  await page.waitForFunction(() => window.__tipi, null, { timeout: 10000 }).catch(() => errors.push('the game never started'));
  await page.evaluate(watchWaits).catch(() => {});
  const finger = new Finger(page, v.mouse ? null : await context.newCDPSession(page), v.mouse);
  return { page, context, finger, errors, view };
}

// Runs in the page, so a slow machine can't make a wait look longer than it is.
function watchWaits() {
  if (!window.__tipi) return;
  const { kit, probe, move } = window.__tipi;
  const w = (window.__waits = { start: probe().t, first: null, since: null, longest: 0, busy: false });
  kit.every(100, () => {
    const { t, won } = probe();
    const idle = !won && !move();
    if (!idle) w.first ??= t - w.start;
    if (idle && !w.busy) w.since ??= t;
    else { if (w.since !== null && !w.busy) w.longest = Math.max(w.longest, t - w.since); w.since = null; }
  });
}

// Is the thing the child should touch really on top, and big enough for a small thumb?
const targetReport = (page, m) => page.evaluate(({ p, raw }) => {
  const { stage } = window.__tipi.kit;
  if (window.__waits) window.__waits.busy = true;
  // The scene may have moved on since the move was read.
  const now = window.__tipi.move();
  if (!now || Math.hypot(now.raw[0].x - raw.x, now.raw[0].y - raw.y) > 20) return {};
  const touch = (x, y) => document.elementFromPoint(x, y)?.closest('.touch, button');
  const centre = touch(p.x, p.y);
  const out = raw.x < 0 || raw.y < 0 || raw.x > stage.w || raw.y > stage.h;
  if (!centre) return { out, none: true };
  const r = 55 * stage.px;
  let hits = 0;
  for (let i = 0; i < 8; i++) if (touch(p.x + Math.cos(i * 0.785) * r, p.y + Math.sin(i * 0.785) * r) === centre) hits++;
  return { out, button: centre.tagName === 'BUTTON', small: hits < 6 };
}, { p: m.points[0], raw: m.raw[0] });

async function play(run, { label, shots, turn = false, clumsy = false, id }) {
  const { page, finger, errors } = run;
  const dir = join(shotsRoot, id);
  if (shots) mkdirSync(dir, { recursive: true });
  const paths = [];
  const shoot = async name => {
    if (!shots) return;
    const path = join(dir, `${label}-${name}.png`);
    await page.screenshot({ path });
    paths.push(path);
  };
  const warnings = new Set();
  let moves = 0, quietSince = null, longest = 0, first = 0, lastDone = -1, nextShot = every, doneAt = 0;
  const rounds = [];
  let repeats = 0, lastKey = '';
  for (;;) {
    if (errors.length > 5) break;
    const state = await page.evaluate(() => { const waits = window.__waits; if (waits?.busy) Object.assign(waits, { busy: false, since: null }); return { ...window.__tipi.probe(), waits, move: window.__tipi.move(), nodes: document.querySelectorAll('.stage *').length }; }).catch(e => { errors.push(e.message); return null; });
    if (!state) break;
    if (state.waits) { longest = state.waits.longest; first = state.waits.first ?? 0; }
    if (state.nodes > 2500) warnings.add('over 2500 SVG elements on stage: too heavy for an old tablet');
    if (state.progress[0] !== lastDone) {
      if (lastDone >= 0) rounds.push(((state.t - doneAt) / 1000).toFixed(0));
      doneAt = state.t;
      lastDone = state.progress[0];
      if (!state.won) { await sleep(500 / Math.min(speed, 2)); await shoot(`round${lastDone}`); }
    }
    if (every && state.t > nextShot) { await shoot(`t${String(Math.round(state.t / 1000)).padStart(3, '0')}`); nextShot = state.t + every; }
    if (state.won) {
      await sleep(2400);
      await shoot('won');
      return { won: true, seconds: Math.round(state.t / 1000), moves, longest, first, rounds, warnings, paths, said: state.said };
    }
    if (state.t > GAME_LIMIT * (clumsy ? 1.7 : 1)) { errors.push(`still not won after ${Math.round(state.t / 60e3)} minutes of game time`); return { won: false, moves, warnings, paths, said: state.said, longest, first, rounds }; }
    const m = state.move;
    if (!m) {
      quietSince ??= state.t;
      if (state.t - quietSince > STUCK) { errors.push(`stuck: nextMove returned nothing for ${STUCK / 1000} s of game time`); await shoot('stuck'); return { won: false, moves, warnings, paths, said: state.said, longest, first, rounds }; }
      await sleep(40);
      continue;
    }
    quietSince = null;
    const key = JSON.stringify(m.raw.map(p => [Math.round(p.x / 8), Math.round(p.y / 8)])) + state.progress[0];
    repeats = key === lastKey ? repeats + 1 : 0;
    lastKey = key;
    if (repeats > 30) { errors.push(`stuck: the same ${m.kind} was tried 30 times at ${JSON.stringify(m.raw[0])}`); await shoot('stuck'); return { won: false, moves, warnings, paths, said: state.said, longest, first, rounds }; }

    const t = await targetReport(page, m);
    const where = `${m.kind} at ${Math.round(m.raw[0].x)},${Math.round(m.raw[0].y)} (round ${state.progress[0]})`;
    if (t.out) warnings.add(`outside the safe box: ${where}`);
    if (t.button) warnings.add(`hidden under a button: ${where}`);
    if (t.small && m.kind !== 'drag') warnings.add(`touch target under 110 units: ${where}`);

    if (m.kind === 'tap') await finger.tap(m.points[0]);
    else if (m.kind === 'hold') await finger.tap(m.points[0], (m.ms || 1000) / speed + 60);
    else await finger.drag(m.points);
    moves++;
    if (clumsy && moves % 2 === 0) await getItWrong(run, m);
    if (turn && moves % 3 === 0) {
      const { width, height } = page.viewportSize();
      await page.setViewportSize({ width: height, height: width });
      await sleep(120);
    }
    await sleep(60);
  }
  await shoot('error');
  return { won: false, moves, warnings, paths, said: [], longest, first, rounds };
}

let chaos = 7;
const r = n => { chaos = (chaos * 16807) % 2147483647; return (chaos / 2147483647) * n; };
const anywhere = page => { const { width, height } = page.viewportSize(); return { x: 20 + r(width - 40), y: 90 + r(height - 110) }; };

// What a small child does between two right moves: drops things nowhere, pokes at the others.
async function getItWrong({ page, finger }, m) {
  const others = await page.evaluate(() => {
    window.__waits && (window.__waits.busy = true);
    return [...document.querySelectorAll('.touch')].map(el => { const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })
      .filter(p => p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight && document.elementFromPoint(p.x, p.y)?.closest('.touch'));
  });
  const other = others[Math.floor(r(others.length))] || anywhere(page);
  const k = r(4);
  if (k < 1) await finger.drag([m.points[0], anywhere(page)], 4);
  else if (k < 2) await finger.tap(other);
  else if (k < 3) await finger.drag([other, m.points.at(-1)], 4);
  else await finger.drag([other, anywhere(page), anywhere(page)], 4);
  await sleep(100);
}

async function mash(run, seconds) {
  const { page, finger } = run;
  const spot = () => anywhere(page);
  await page.evaluate(() => { window.__waits && (window.__waits.busy = true); });
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    const state = await page.evaluate(() => ({ won: window.__tipi?.probe().won, move: window.__tipi?.move() }));
    if (state.won !== false) return;
    const k = r(10);
    if (k < 4) await finger.tap(spot(), 15);
    else if (k < 6) await finger.drag([spot(), spot(), spot()], 4);
    // Grabbing the right thing and dropping it anywhere, or tapping it over and over.
    else if (k < 8 && state.move) await finger.drag([state.move.points[0], spot()], 4);
    else if (state.move) for (let i = 0; i < 5; i++) await finger.tap(state.move.points[0], 10);
  }
}

function report(id, label, run, r) {
  const ok = r.won && !run.errors.length;
  const info = r.won ? `${r.moves} moves, ${r.seconds} s of game time (rounds ${r.rounds.join('/')} s), first move after ${((r.first || 0) / 1000).toFixed(1)} s, longest wait ${(r.longest / 1000).toFixed(1)} s` : `NOT WON after ${r.moves} moves`;
  const lines = [`${ok ? 'ok  ' : 'FAIL'} ${id} [${label}] ${info}`];
  [...new Set(run.errors)].slice(0, 6).forEach(e => lines.push(`     error: ${e}`));
  if (r.longest > 5000) lines.push('     warning: the child has nothing to do for over 5 s at some point');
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
    while (next < jobs.length) { const i = next++; results[i] = await withSlot(jobs[i]); }
  }));
  return results;
}

async function leaving(id) {
  const l = await open(id, 'phone', { seed: 13 });
  for (const pause of [300, 1500, 4000]) {
    await mash(l, pause / 1000);
    await l.page.evaluate(() => { location.hash = '#/'; });
    await sleep(500);
    if (await l.page.evaluate(() => !!window.__tipi || document.querySelectorAll('.play').length)) l.errors.push('the game is still there after leaving');
    await l.page.evaluate(id => { location.hash = `#/play/${id}`; }, id);
    await l.page.waitForFunction(() => window.__tipi, null, { timeout: 8000 }).catch(() => l.errors.push('could not start again after leaving'));
  }
  await l.context.close();
  const ok = !l.errors.length;
  return { ok, lines: [`${ok ? 'ok  ' : 'FAIL'} ${id} [leaving and coming back]`, ...l.errors.slice(0, 5).map(e => `     error: ${e}`)], said: [], paths: [] };
}

async function scenario(id, label, { view = 'tablet', seed, shots = false, turn = false, clumsy = false, mashing = 0 }) {
  const run = await open(id, view, { seed });
  if (mashing) await mash(run, mashing);
  let hung;
  const r = await Promise.race([
    play(run, { id, label, shots, turn, clumsy }),
    new Promise(done => { hung = setTimeout(() => { run.errors.push(`gave up after ${WALL_LIMIT / 60e3} real minutes`); done({ won: false, moves: 0, warnings: [], paths: [], said: [], longest: 0, first: 0, rounds: [] }); }, WALL_LIMIT); }),
  ]);
  clearTimeout(hung);
  await run.context.close();
  return { ...report(id, label, run, r), said: r.said, paths: r.paths };
}

const jobs = [];
for (const id of ids) {
  const { problems } = checkGame(id);
  if (problems.length) jobs.push(async () => ({ id, ok: false, lines: [`FAIL ${id} [check]`, ...problems.map(p => `     ${p}`)], said: [], paths: [] }));
  const views = has('full') ? Object.keys(VIEWS) : [flag('view', 'tablet')];
  const seed = i => Number(flag('seed', 1 + i));
  views.forEach((view, i) => jobs.push(async () => ({ id, ...await scenario(id, view, { view, seed: seed(i), shots: true }) })));
  if (has('full')) {
    jobs.push(async () => ({ id, ...await scenario(id, 'mashing, then clumsy play', { seed: 11, mashing: 10, clumsy: true }) }));
    jobs.push(async () => ({ id, ...await scenario(id, 'turning the screen', { seed: 12, turn: true }) }));
    jobs.push(async () => ({ id, ...await leaving(id) }));
  }
}
const results = await pool(jobs, Number(flag('jobs', 8)));
let failed = 0;
for (const id of ids) {
  const mine = results.filter(r => r.id === id);
  for (const r of mine) { if (!r.ok) failed++; r.lines.forEach(l => console.log(l)); }
  const said = mine.map(r => r.said).sort((a, b) => b.length - a.length)[0] || [];
  if (said.length && !has('quiet')) console.log(`     said: ${said.map(s => `"${s}"`).join(' | ')}`);
  const paths = mine.flatMap(r => r.paths);
  if (paths.length && !has('quiet')) console.log(`     screenshots:\n${paths.map(p => `       ${p}`).join('\n')}`);
}
await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : '\nAll good');
process.exit(failed ? 1 : 0);
