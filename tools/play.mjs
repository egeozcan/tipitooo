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
        await this.send('touchMove', { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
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
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/?dev&speed=${at}&seed=${seed}#/play/${id}`);
  await page.waitForFunction(() => window.__tipi, null, { timeout: 10000 }).catch(() => errors.push('the game never started'));
  const finger = new Finger(page, v.mouse ? null : await context.newCDPSession(page), v.mouse);
  return { page, context, finger, errors, view };
}

// Is the thing the child should touch really on top, and big enough for a small thumb?
const targetReport = (page, m) => page.evaluate(({ p, raw }) => {
  const { stage } = window.__tipi.kit;
  const touch = (x, y) => document.elementFromPoint(x, y)?.closest('.touch, button');
  const centre = touch(p.x, p.y);
  const out = raw.x < 0 || raw.y < 0 || raw.x > stage.w || raw.y > stage.h;
  if (!centre) return { out, none: true };
  const r = 55 * stage.px;
  let hits = 0;
  for (let i = 0; i < 8; i++) if (touch(p.x + Math.cos(i * 0.785) * r, p.y + Math.sin(i * 0.785) * r) === centre) hits++;
  return { out, button: centre.tagName === 'BUTTON', small: hits < 6 };
}, { p: m.points[0], raw: m.raw[0] });

async function play(run, { label, shots, turn = false, id }) {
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
  let moves = 0, quietSince = null, longest = 0, first = null, lastDone = -1, nextShot = every, doneAt = 0;
  const rounds = [];
  let began = null;
  let repeats = 0, lastKey = '';
  for (;;) {
    if (errors.length > 5) break;
    const state = await page.evaluate(() => ({ ...window.__tipi.probe(), move: window.__tipi.move(), nodes: document.querySelectorAll('.stage *').length })).catch(e => { errors.push(e.message); return null; });
    if (!state) break;
    began ??= state.t;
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
    if (state.t > GAME_LIMIT) { errors.push('still not won after 9 minutes of game time'); return { won: false, moves, warnings, paths, said: state.said, longest, first, rounds }; }
    const m = state.move;
    if (!m) {
      quietSince ??= state.t;
      longest = Math.max(longest, state.t - quietSince);
      if (state.t - quietSince > STUCK) { errors.push(`stuck: nextMove returned nothing for ${STUCK / 1000} s of game time`); await shoot('stuck'); return { won: false, moves, warnings, paths, said: state.said, longest, first, rounds }; }
      await sleep(40);
      continue;
    }
    quietSince = null;
    first ??= state.t - began;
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

async function mash(run, seconds) {
  const { page, finger } = run;
  const { width, height } = page.viewportSize();
  let s = 7;
  const r = n => { s = (s * 16807) % 2147483647; return (s / 2147483647) * n; };
  const spot = () => ({ x: 20 + r(width - 40), y: 90 + r(height - 110) });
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
// number of machine-wide slots, so timings stay honest however many runs are going.
const SLOTS = 10;
const slotDir = join(tmpdir(), 'tipitooo-slots');
mkdirSync(slotDir, { recursive: true });
const mySlots = new Set();
process.on('exit', () => mySlots.forEach(f => rmSync(f, { force: true })));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(130));

async function withSlot(fn) {
  for (;;) {
    for (let i = 0; i < SLOTS; i++) {
      const file = join(slotDir, String(i));
      try {
        writeFileSync(file, String(process.pid), { flag: 'wx' });
      } catch {
        // Taken. Free it if its owner is gone.
        try { process.kill(Number(readFileSync(file, 'utf8')) || 0, 0); } catch (e) { if (e.code === 'ESRCH') rmSync(file, { force: true }); }
        continue;
      }
      mySlots.add(file);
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

async function scenario(id, label, { view = 'tablet', seed, shots = false, turn = false, mashing = 0 }) {
  const run = await open(id, view, { seed });
  if (mashing) await mash(run, mashing);
  const r = await play(run, { id, label, shots, turn });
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
    jobs.push(async () => ({ id, ...await scenario(id, 'mashing, then playing', { seed: 11, mashing: 15 }) }));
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
