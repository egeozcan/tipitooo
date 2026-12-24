// Tests everything around the games: menu, navigation, buttons under a resting thumb, loading, stickers, grown-ups' page.
// Usage: node tools/shell.mjs [--only text] [--shots dir]
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { serve } from './serve.mjs';
import { GAMES } from '../src/registry.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const flag = name => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? null : process.argv[i + 1]; };
const shots = flag('shots') && resolve(flag('shots'));
const only = flag('only') || '';
const { server, port } = await serve();
const browser = await chromium.launch();
const url = `http://127.0.0.1:${port}/`;
const sleep = ms => new Promise(done => setTimeout(done, ms));

let failed = 0;
const VIEWS = { tablet: [1024, 768], portrait: [768, 1024], phone: [390, 844], 'phone-land': [844, 390], desktop: [1440, 900] };

async function test(name, view, fn, { init, query = '' } = {}) {
  if (!`${name} [${view}]`.includes(only)) return;
  const [width, height] = VIEWS[view];
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: view !== 'desktop' });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.setDefaultTimeout(120e3);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const cdp = await context.newCDPSession(page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) });
  const t = {
    page, context, errors, touch,
    ok(condition, what) { if (!condition) errors.push(`expected: ${what}`); },
    playing: () => page.evaluate(() => /#\/play\/([\w-]+)/.exec(location.hash)?.[1] || null),
    started: () => page.waitForFunction(() => window.__tipi, null),
    atMenu: () => page.waitForFunction(() => !document.querySelector('.play')),
    centre: sel => page.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel),
    shoot: async label => { if (shots) await page.screenshot({ path: join(shots, `${label}-${view}.png`) }); },
  };
  t.tap = async sel => page.touchscreen.tap(...await t.centre(sel));
  // Taps while another finger rests on the glass.
  t.tapWithThumb = async (sel, { thumbFirst = false, thumb = [6, height - 6] } = {}) => {
    const [x, y] = await t.centre(sel);
    await touch('touchStart', [...thumb, 1]);
    await sleep(60);
    await touch('touchStart', [...thumb, 1], [x, y, 2]);
    await sleep(60);
    await touch('touchEnd', thumbFirst ? [...thumb, 1] : [x, y, 2]);
    await sleep(60);
    await touch('touchEnd');
  };
  try {
    await page.goto(url + query);
    await page.waitForSelector('.menu .tile, .play');
    await sleep(300);
    await fn(t);
  } catch (e) { errors.push(e.message.split('\n')[0]); }
  await context.close();
  if (errors.length) failed++;
  console.log(`${errors.length ? 'FAIL' : 'ok  '} ${name} [${view}]`);
  [...new Set(errors)].slice(0, 6).forEach(e => console.log(`     ${e}`));
}

const bring = (page, id) => page.evaluate(id => document.querySelector(`.tile[data-id="${id}"]`).scrollIntoView({ block: 'center' }), id);
const tile = id => `.tile[data-id="${id}"]`;

const tests = [
  ...Object.keys(VIEWS).map(view => () => test('the menu shows every game, and nothing covers a tile', view, async t => {
    t.ok(await t.page.locator('.tile').count() === GAMES.length, `${GAMES.length} tiles`);
    t.ok(await t.page.evaluate(() => { const s = document.querySelector('.scroller'); return s.scrollWidth <= s.clientWidth; }), 'no sideways scrolling');
    await t.shoot('menu');
    for (const g of GAMES) {
      await bring(t.page, g.id);
      const clear = await t.page.evaluate(id => {
        const el = document.querySelector(`.tile[data-id="${id}"]`), b = el.querySelector('.pic').getBoundingClientRect();
        return el.querySelector('img').naturalWidth > 0 && [[0.5, 0.5], [0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]].every(([x, y]) => document.elementFromPoint(b.x + b.width * x, b.y + b.height * y)?.closest('.tile') === el);
      }, g.id);
      t.ok(clear, `${g.id} to be visible and free to touch`);
    }
  })),

  // Every game through its own tile, at normal speed, as a child would.
  ...[0, 1, 2, 3].map(part => () => test(`tiles open their games, part ${part + 1} of 4`, ['tablet', 'phone', 'portrait', 'phone-land'][part], async t => {
    for (const g of GAMES.filter((_, i) => i % 4 === part)) {
      await bring(t.page, g.id);
      await t.tap(tile(g.id));
      await t.started();
      t.ok(await t.playing() === g.id, `${g.id} to open`);
      await sleep(1500);
      const state = await t.page.evaluate(() => ({ time: window.__tipi.kit.now(), art: document.querySelectorAll('.stage *').length, dots: document.querySelectorAll('.hud .dots svg').length }));
      t.ok(state.time > 0 && state.art > 20, `${g.id} to show something and run`);
      t.ok(state.dots > 0, `${g.id} to show progress dots`);
      await t.shoot(`start-${g.id}`);
      await t.tap('.hud .home');
      await t.atMenu();
      await sleep(800);
    }
  })),

  () => test('buttons work while a thumb rests on the glass', 'tablet', async t => {
    await t.tapWithThumb('.dock [data-land="sea"]');
    await sleep(1200);
    t.ok(await t.page.evaluate(() => document.querySelector('.scroller').scrollTop > 500), 'the dock to scroll to the sea');
    await t.page.evaluate(() => { document.querySelector('.scroller').scrollTop = 0; });
    await t.tapWithThumb('.tile');
    await t.started();
    await sleep(500);
    await t.tapWithThumb('.hud .home', { thumbFirst: true });
    await t.atMenu();
    t.ok(await t.playing() === null, 'to be back at the menu');
  }),

  () => test('a double tap on Home does not start another game', 'phone', async t => {
    for (const id of GAMES.slice(0, 4).map(g => g.id)) {
      // Puts the tile exactly under the Home button.
      await t.page.evaluate(id => { const s = document.querySelector('.scroller'); s.scrollTop += document.querySelector(`.tile[data-id="${id}"]`).getBoundingClientRect().top - 10; }, id);
      const [x, y] = await t.centre(tile(id));
      if (y > 0) await t.page.touchscreen.tap(x, y);
      await t.started();
      await sleep(300);
      const [hx, hy] = await t.centre('.hud .home');
      // Not awaited: a busy machine would turn quick taps into slow ones.
      const sent = [];
      for (let n = 0; n < 4; n++) { sent.push(t.touch('touchStart', [hx, hy, 1]), t.touch('touchEnd')); await sleep(120); }
      await Promise.all(sent);
      await sleep(900);
      t.ok(await t.playing() === null, 'to stay at the menu');
      t.ok(t.page.url().startsWith(url), 'to stay in the app');
      await sleep(500);
    }
  }),

  () => test('the back button leaves a game and never replays old ones', 'desktop', async t => {
    for (const g of GAMES.slice(0, 3)) {
      await t.page.click(tile(g.id));
      await t.started();
      await t.page.click('.hud .home');
      await t.atMenu();
      await sleep(800);
    }
    await t.page.click('.tile');
    await t.started();
    await t.page.goBack();
    await t.atMenu();
    t.ok(await t.page.evaluate(() => history.length) <= 4, 'a short history');
    await sleep(800);
    await t.page.click('.tile');
    await t.started();
    await t.page.keyboard.press('Escape');
    await t.atMenu();
  }),

  () => test('a link straight to a game leads back to the menu', 'phone', async t => {
    await t.page.goto(`${url}#/play/${GAMES[5].id}`);
    await t.started();
    await t.tap('.hud .home');
    await t.atMenu();
    t.ok(t.page.url().startsWith(url), 'to stay in the app');
  }),

  () => test('the grown-ups page opens at the top and asks before taking stickers', 'phone', async t => {
    const won = GAMES[0].id;
    t.ok(await t.page.locator('.won-it').count() === 1, 'one sticker to start with');
    await t.tap('.adults');
    await sleep(300);
    await t.shoot('grown-ups');
    const top = await t.page.evaluate(() => ({ open: document.querySelector('.info').open, scroll: document.querySelector('.info').scrollTop, focus: document.activeElement.className }));
    t.ok(top.open && top.scroll === 0 && top.focus === 'close', `to open at the top with Close focused, not ${JSON.stringify(top)}`);
    await t.page.locator('.clear').tap();
    t.ok(await t.page.evaluate(id => JSON.parse(localStorage['tipitooo.v1']).won[id] > 0, won), 'one tap to keep the stickers');
    await t.page.locator('.clear').tap();
    t.ok(await t.page.locator('.won-it').count() === 0, 'a second tap to take them off');
    await t.tap('.adults');
    await t.page.evaluate(id => { location.hash = `#/play/${id}`; }, won);
    await t.started();
    t.ok(!await t.page.evaluate(() => document.querySelector('.info').open), 'the page to close when a game opens');
  }, { init: `localStorage['tipitooo.v1'] ||= ${JSON.stringify(JSON.stringify({ won: { [GAMES[0].id]: 2 } }))}` }),

  ...['{"won":null,"games":null,"muted":7}', '{"won":5,"games":[]}', 'null', 'rubbish'].map(saved => () => test(`damaged saved data: ${saved}`, 'phone', async t => {
    await t.tap('.tile');
    await t.started();
    await t.page.evaluate(() => { window.__tipi.kit.save('x', 1); window.__tipi.kit.win(); });
    await t.page.waitForSelector('.won .done');
    await sleep(2500);
    await t.shoot('won');
    await t.tap('.won .done');
    await t.atMenu();
    t.ok(await t.page.locator('.won-it').count() === 1, 'a sticker');
  }, { init: `if (!sessionStorage.set) { localStorage['tipitooo.v1'] = ${JSON.stringify(saved)}; sessionStorage.set = 1; }` })),

  () => test('a game that is slow to load shows Tipi, a way home and another try', 'tablet', async t => {
    await t.page.route('**/games/*/index.js', () => {}); // never answers
    await t.tap('.tile');
    await sleep(1200);
    await t.shoot('loading');
    t.ok(await t.page.locator('.loading svg').isVisible() && await t.page.locator('.hud .home').isVisible(), 'Tipi and a Home button');
    await t.page.waitForSelector('.won .again');
    await sleep(2500); // the card's buttons slide in
    await t.shoot('try-again');
    await t.tap('.won .done');
    await t.atMenu();
  }),

  () => test('sound off survives a reload and shows in a game', 'phone', async t => {
    await t.tap('.mute');
    await t.page.reload();
    await t.page.waitForSelector('.tile');
    t.ok(await t.page.getAttribute('.mute', 'aria-pressed') === 'true', 'to stay off');
    await t.tap('.tile');
    await t.started();
    t.ok(await t.page.locator('.voice .hush').count() === 1, 'a crossed-out speaker in the game');
    await sleep(600);
    await t.shoot('muted');
  }),

  () => test('turning the screen keeps the place in the menu', 'phone', async t => {
    const id = GAMES[13].id;
    await bring(t.page, id);
    await sleep(300);
    for (const [width, height] of [[844, 390], [390, 844]]) {
      await t.page.setViewportSize({ width, height });
      await sleep(500);
      const seen = await t.page.evaluate(land => { const b = document.querySelector(`#land-${land}`).getBoundingClientRect(); return b.top < innerHeight / 2 && b.bottom > innerHeight / 2; }, GAMES[13].land);
      t.ok(seen, `${GAMES[13].land} still in the middle at ${width}x${height}`);
    }
  }),
];

let next = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (next < tests.length) await tests[next++](); }));
await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : '\nAll good');
process.exit(failed ? 1 : 0);
