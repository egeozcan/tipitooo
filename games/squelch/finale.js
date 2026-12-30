// The Mud gets boots of its own, puts them on, and stands up.
import { BareFoot } from './foot.js';
import { frog } from './art-guests.js';
import { ON_HEAD, TOP } from './art-things.js';
import { giveBoots, tryBoots } from './gift.js';
import { EYES_BELOW_TOP, Giant } from './giant.js';
import { clamp, lerp, mixPlace, smooth } from './layout.js';
import { LINES } from './lines.js';
import { Puller } from './pull.js';
import { BEAR_BOOTS, show } from './shapes.js';
import { createTraces } from './traces.js';

const PARTY = 24000, ENOUGH = 18000;     // it ends then, or already with the end of the song once everybody has had enough
const OWN_STAMP = 1500, OWN_STAMPS = 4;
const LILY_PACE = 2.5;
const SWEEP = 160;
const GROWS = 20;          // stamps until the party is as wild as it gets
const FIGURE = 5;          // stamps from one figure of the dance to the next
const SONGS = {
  plain: 'C4 D4 E4 C4 E4 G4 G4 E4 F4 E4 D4 B3 C4 E4 C4 C4',
  frog: 'C4 D4 E4 G4 E4 G4 A4 G4 E4 D4 C4 A3 C4 D4 C4 C4',
  star: 'C4 D4 E4 F4 G4 C5 B4 G4 A4 F4 E4 D4 E4 D4 C4 C4',
};

const backOut = k => 1 + 1.9 * (k - 1) ** 3 + 0.9 * (k - 1) ** 2;

export async function playFinale(world, cast, guests) {
  const { kit, mud, sounds, talk, drops } = world;
  const kind = BEAR_BOOTS[cast.kind];
  let riding = null, changeMitts = null, frogHop = null;
  const feet = [new BareFoot(world, -1), new BareFoot(world, 1)];
  world.paint((dt, now) => feet.forEach(f => { f.draw(now); f.wiggle = lerp(f.wanted ?? 1, f.wiggle, Math.exp(-dt / 300)); }));

  world.scenery.day(4);
  await giveBoots(world, kind, guests, feet);
  await tryBoots(world, feet);
  await lily();
  await party();
  await goodNight();

  // How far the giant is down when its eyes are where the puddle's eyes were.
  function depth() { const { L } = world; return L.S - L.eyeUp - (L.giant.G - L.giant.h + EYES_BELOW_TOP); }

  // --- 3. the same puller, but now it holds nothing back ---
  function lily() {
    return new Promise(resolve => {
      const giant = (world.giant = new Giant(world, kind));
      giant.sunk = depth();
      giant.waterline = world.L.S + 34;
      giant.tick(0.016, kit.now());
      mud.faceless = true;
      let aloneAt = kit.now() + 10000, lean = 0, humming = false;
      const p = new Puller({ pace: LILY_PACE, on: { release() { mode.over = true; resolve(); } } });
      const hop = () => { sounds.hop(p.r); p.hop(); giant.beltKick = 1; };
      const mode = {
        answers: pt => {
          if (Math.abs(pt.x - world.L.cx) > 200 || Math.abs(pt.y - giant.top()) > 260) return false;
          giant.squash = 0.06;
          sounds.giggle(0.8);
          return true;
        },
        down(pt) { p.grab(); aloneAt = kit.now() + 10000; lean = pt.x; },
        move(pt, up) { if (up) { p.move(up); aloneAt = kit.now() + 10000; } giant.tx = clamp((pt.x - lean) * 0.3, -40, 40); },
        up() { p.drop(); giant.tx = 0; },
        tap() { hop(); },
        tick(dt, now) {
          if (mode.over) return;
          if (now > aloneAt) { aloneAt = now + 3000; hop(); }
          p.tick(dt);
          if (mode.over) return;
          const { L } = world;
          giant.sunk = depth() - L.D * p.d;
          giant.waterline = L.S + 34;
          giant.squash = -0.05 * p.x;
          giant.lookAt = world.hand.held ? { x: world.hand.pt.x, y: world.hand.pt.y - 200 } : null;
          mud.width = lerp(1.15, 1.5, p.d);
          mud.kiss = 0;
          if (p.climbing) { sounds.hum({ r: p.r, long: p.d, shaking: false }, now); humming = true; if (kit.chance(1 - Math.exp(-dt * 7))) drops.burst(L.cx + kit.rand(-1, 1) * 150, L.S, { n: 1, speed: 420 }); } else if (humming) { sounds.hush(); humming = false; }
        },
        next() {
          if (mode.over) return null;
          const y = clamp(giant.top() + 40, 330, 1160), { cx } = world.L;
          return { path: Array.from({ length: 21 }, (_, i) => ({ x: cx, y: y - i * 11 })) };
        },
      };
      talk.task(LINES.lily, { stillTrue: () => !mode.over });
      world.setMode(mode);
    });
  }

  // --- 4. up it comes, taller than the trees, and stamps ---
  async function party() {
    const { giant } = world;
    sounds.hush();
    const traces = createTraces(world, kind.kind);
    const song = SONGS[kind.kind].split(' ');
    // the figures of the dance, in another order each time
    const figures = kit.shuffle([
      () => { giant.twirl = 1; sounds.wheee(); },
      () => changeMitts(),
      () => { world.scenery.cartwheel(); sounds.wheee(); },
      ...(giant.hasFrog ? [() => frogHop.next()] : []),
    ]);
    let note = 0, figure = 0, figureAt = FIGURE, stoodAt = 0, touchedAt = kit.now(), own = 0, over = false, mark = null, robotSide = 0;
    let done;
    const finished = new Promise(r => { done = r; });

    const stamp = x => {
      if (over) return;
      // the longer they stamp, the higher everybody jumps, the more trees join in, the fuller the song
      const power = clamp(note / GROWS);
      if (!sounds.stamp(song[note % song.length], kind.kind, power)) return;
      note++;
      const foot = giant.stamp(x, power);
      robotSide = 1 - robotSide;
      world.scenery.leap(0.7 + 0.6 * power, 260 + 1500 * power);
      if (giant.standing) traces.leave(foot);
      else drops.burst(world.L.cx, world.L.S, { n: 8, speed: 600, spread: 1.5 });
      for (const [, r] of world.resting) { r.hop = 1; r.high = 1 + 1.4 * power; }
      if (power === 1 && note % 2) petals();
      if (!giant.standing) return;
      // the song is over, and everybody has had enough
      if (note % song.length === 0 && note > GROWS && kit.now() - stoodAt > ENOUGH) { over = true; done(); return; }
      if (note >= figureAt) { figureAt = note + FIGURE; sounds.giggle(0.6); figures[figure++ % figures.length](); }
    };
    world.setMode({
      answers: () => true,
      down(pt) { touchedAt = kit.now(); own = 0; mark = pt; stamp(pt.x); giant.lookAt = pt; },
      move(pt) {
        touchedAt = kit.now();
        giant.lookAt = pt;
        if (Math.hypot(pt.x - mark.x, pt.y - mark.y) < SWEEP) return;
        mark = pt;
        stamp(pt.x);
      },
      up() { giant.lookAt = null; },
      turned() { traces.wipe(); },
      next: () => (over ? null : { tap: { x: world.L.cx + (robotSide ? 170 : -170), y: world.L.giant.G - 100 } }),
      tick(dt, now) {
        if (over || !giant.standing || now - touchedAt < OWN_STAMP) return;
        touchedAt = now;
        if (own++ >= OWN_STAMPS) { over = true; done(); return; }
        stamp(world.L.cx + (own % 2 ? 90 : -90));
      },
    });

    // SHLOOOP, the longest of all
    sounds.shloop(2);
    drops.burst(world.L.cx, world.L.S - 40, { n: 24, speed: 820, spread: 1.4 });
    world.scenery.leap(1);
    const down = giant.sunk / depth();
    const dance = { bear: world.resting.get(guests.bear), ped: world.resting.get(guests.ped) };
    const from = { bear: dance.bear.place, ped: dance.ped.place };
    talk.now(LINES.up);
    await kit.tween(1400, k => {
      const { L } = world, q = smooth(clamp(k * 1.15));
      giant.sunk = down * depth() * (1 - backOut(q));
      giant.waterline = lerp(L.S + 34, L.giant.G + 60, smooth(clamp(k * 1.4 - 0.4)));
      mud.shown = 1 - smooth(clamp((k - 0.3) / 0.5));
      mud.worn = clamp((k - 0.05) / 0.8);
      giant.arms = smooth(clamp((k - 0.35) / 0.55));
      world.scenery.zoom = lerp(1, 0.55, smooth(k));
    }, 'linear');
    giant.sunk = 0;
    giant.standing = true;
    stoodAt = kit.now();
    mud.shown = 0;
    mud.worn = 1;
    giant.waterline = 5000;
    guests.ped.dance = 1;
    if (world.L.p) guests.bear.live('fore');
    giant.squash = 0.12;
    kit.sfx('thud');
    world.scenery.leap(1);
    jumpOnMitts();
    // only now that stork and hare are out of the way do the others walk past
    kit.tween(900, k => { for (const who of ['bear', 'ped']) dance[who].place = P => mixPlace(from[who](P), P.dance[who], smooth(k)); }, 'linear');
    frogHop = travellingFrog();
    talk.task(LINES.stamp, { stillTrue: () => !over });
    kit.after(PARTY, () => { if (!over) { over = true; done(); } });
    await finished;
    world.setMode(null);
    traces.clear();
  }

  // At the height of the party the garland throws petals.
  function petals() {
    const { giant } = world, y = giant.top() + world.L.giant.h * 0.6;
    for (const side of [-1, 1]) {
      const x = giant.x + world.L.cx + side * kit.rand(60, 200), dx = side * kit.rand(80, 260), turn = kit.rand(-300, 300), high = kit.rand(180, 420);
      const s = kit.stage.add(`<ellipse rx="13" ry="19" fill="${kit.pick(['#fff', '#F9A8CB', '#FFC83D'])}"/>`, { parent: world.layers.back, x, y });
      kit.tween(1300, k => s.set({ x: x + dx * k, y: y - Math.sin(Math.PI * Math.min(1, k * 1.15)) * high + 260 * k * k, rot: turn * k, opacity: clamp(5 - 5 * k) }), 'linear').then(() => s.remove());
    }
  }

  // Stork and hare ride on its mitts from here on.
  function jumpOnMitts() {
    const seats = [['stork', 0], ['hare', 1]].map(([who, i]) => ({ g: guests[who], i, t: 0, from: null, roll: 0 }));
    for (const s of seats) {
      world.unrest(s.g);
      s.g.live('air');
      s.from = { x: s.g.x, y: s.g.y, k: s.g.k };
    }
    kit.sfx('boing', { vol: 0.35 });
    // head over heels past each other, each on to the other mitt
    changeMitts = () => seats.forEach(s => {
      Object.assign(s, { i: 1 - s.i, t: 0, roll: s.i ? -360 : 360, from: { x: s.g.x, y: s.g.y, k: s.g.k } });
      sounds.voice(s.g.who);
    });
    riding = world.paint((ms, now) => {
      const { giant, L } = world;
      const sky = L.view.y + 74;       // up there are the stars of the progress
      for (const s of seats) {
        s.t = Math.min(1, s.t + ms / (s.roll ? 760 : 520));
        const m = giant.mittAt(s.i), g = s.g, big = (g.who === 'hare' ? 0.36 : 0.42) * (world.L.p ? 1 : 0.9);
        const up = Math.abs(Math.sin(now / 170 + s.i)) * 10 + giant.beltKick * (20 + 34 * giant.power);
        g.k = lerp(s.from.k, big, s.t);
        const y = m.y - up - g.SIT * g.k;
        g.x = lerp(s.from.x, m.x, s.t);
        // the higher one flies as high as the picture allows, the other one well below him
        g.y = lerp(s.from.y, y, s.t);
        if (s.roll) {
          const high = clamp(g.y - g.SIT * g.k - sky, 0, 210);
          g.y -= Math.sin(Math.PI * s.t) * (s.roll > 0 ? high : high - 110);
        } else g.y -= Math.sin(Math.PI * s.t) * 90;
        g.rot = (s.i ? 1 : -1) * 4 + s.roll * smooth(s.t) + Math.sin(now / 260) * 5;
        const a = (g.rot * Math.PI) / 180;
        g.feet = { x: g.x - Math.sin(a) * g.SIT * g.k, y: g.y + Math.cos(a) * g.SIT * g.k, rot: g.rot };
        g.mood = 'happy';
        g.wave = 0.7;
      }
    });
  }

  // The frog leaps from the giant's lily on to the bear's head, from there to the centipede, and home again.
  function travellingFrog() {
    const { giant } = world;
    const onHead = g => { const h = g.headTop(), high = g.thing ? TOP[g.thing] - ON_HEAD[g.thing] - 30 : 0; return { x: h.x, y: h.y - (high + 6) * g.k, k: 0.62 }; };
    const seats = [() => giant.frogSeat(), () => onHead(guests.bear), () => onHead(guests.ped)];
    const s = kit.stage.add(frog(), { parent: world.layers.top, scale: 0 });
    let at = 0, t = 1, from = null, landed = null;
    const stop = world.paint(ms => {
      show(s.el, at > 0 || t < 1);
      giant.hasFrog = !at && t === 1 && !landed;
      if (giant.hasFrog) return;
      const was = t, to = seats[at]();
      t = Math.min(1, t + ms / 700);
      s.set(t < 1
        ? { x: lerp(from.x, to.x, t), y: Math.max(world.L.view.y + 105, lerp(from.y, to.y, t) - Math.sin(Math.PI * t) * 200), scale: lerp(from.k, to.k, t), rot: 360 * t * Math.sign(to.x - from.x) }
        : { x: to.x, y: to.y, scale: to.k, rot: 0 });
      if (was < 1 && t === 1) { sounds.blup(1.4); landed?.(); landed = null; }
    });
    const go = n => { from = t < 1 ? { x: s.x, y: s.y, k: s.scale } : seats[at](); at = n; t = 0; sounds.quaak(1.1); };
    return {
      next() { if (t === 1) go((at + 1) % seats.length); },
      // back on the lily, before the big jump
      home: () => new Promise(done => { if (at) { landed = done; go(0); } else done(); }),
      remove() { stop(); s.remove(); },
    };
  }

  // --- 5. one last jump, and a puddle again ---
  async function goodNight() {
    const { giant } = world;
    guests.ped.dance = 0;
    giant.tx = 0;
    giant.lookAt = { x: world.L.cx, y: 0 };
    // the riders get off once the bear has gone past
    kit.after(600, () => { riding(); for (const who of ['stork', 'hare']) backToGrass(guests[who]); });
    for (const who of ['bear', 'ped']) {
      const r = world.resting.get(guests[who]), from = r.place;
      kit.tween(1500, k => { r.place = P => mixPlace(from(P), P.gift[who], smooth(k)); }, 'linear').then(() => { r.place = P => P.gift[who]; });
    }
    sounds.finale();
    world.scenery.day(5);
    world.scenery.leap(1.2);
    for (const [, r] of world.resting) { r.hop = 1; r.high = 1.6; }
    const frogBack = frogHop.home();
    await kit.tween(520, k => { giant.crouch = 0.16 * Math.sin(k * Math.PI * 0.5); giant.arms = 1 - 0.7 * k; }, 'linear');
    await frogBack;
    kit.sfx('boing', { pitch: 0.7 });
    sounds.wheee();
    giant.flying = true;
    giant.crouch = -0.1;
    world.scenery.leap(1);
    const shadow = kit.stage.add(`<ellipse rx="300" ry="44" fill="#2B2350" opacity=".22"/>`, { parent: world.layers.puddle, scale: 0 });
    world.layers.ground.artEl.append(shadow.el);
    await kit.tween(480, k => {
      giant.y = k * (world.L.giant.G - world.L.view.y + 260);
      shadow.set({ x: world.L.cx, y: world.L.S, scale: 0.9 * (1 - k) });
    }, 'in');
    frogHop.remove();
    giant.remove();
    world.giant = null;
    mud.worn = 0;                  // the garland has nobody to hang on any more
    mud.lookAt = null;
    // silence, and a shadow that grows
    await kit.tween(620, k => {
      shadow.set({ x: world.L.cx, y: world.L.S, scale: 0.15 + 1.15 * k });
      world.scenery.zoom = lerp(0.55, 1, smooth(k));
    }, 'linear');
    shadow.remove();
    mud.gather = 0;
    mud.faceless = false;
    mud.frogHome = false;
    mud.mood = 'shut';
    mud.width = 1.1;
    sounds.splat(2.2);
    kit.sfx('splash', { pitch: 0.7 });
    drops.burst(world.L.cx, world.L.S, { n: 26, speed: 900, spread: 1.6 });
    world.scenery.leap(1);
    for (const [, r] of world.resting) r.hop = r.high = 1;
    kit.tween(520, k => { mud.shown = Math.max(0.03, k); }, 'back').then(() => { mud.shown = 1; });
    mud.jolt(3);
    feet.forEach((f, i) => { f.wanted = 0; f.rot = 0; kit.after(260 + i * 130, () => { sounds.bloop(1 + i * 0.2); kit.tween(420, k => { f.up = 1.2 * k; }, 'back'); }); });
    // boots with eyes sleep too
    for (const f of feet) { f.s.findAll('.awake').forEach(e => show(e, false)); f.s.findAll('.asleep').forEach(e => show(e, true)); }
    kit.frame((dt, now) => feet.forEach((f, i) => { f.rot = Math.sin(now / 420 + i * 0.7) * 9; }));
    // the frog sits down on one of them
    const seat = kit.stage.add(frog(), { parent: world.layers.top, scale: 0 });
    kit.after(800, () => {
      sounds.quaak(0.9);
      let t = 0;
      world.paint((ms, now) => {
        t = Math.min(1, t + ms / 420);
        const p = feet[0].place(world.L), a = ((feet[0].rot - 6) * Math.PI) / 180, h = 282 * p.k;
        seat.set({ x: p.x + Math.sin(a) * h, y: p.y - Math.cos(a) * h - Math.sin(Math.PI * t) * 160 + Math.sin(now / 420) * 2, scale: 0.6 * t, rot: feet[0].rot });
      });
    });
    await kit.wait(900);
    kit.sfx('snore', { vol: 0.8 });
    talk.now(LINES.night);
    kit.progress(5, 5);
    await kit.wait(1600);
  }

  async function backToGrass(g) {
    const from = { x: g.x, y: g.y, k: g.k }, who = g.who;
    kit.sfx('boing', { vol: 0.3, pitch: 1.2 });
    await kit.tween(620, k => {
      const to = world.L.gift[who];
      g.k = lerp(from.k, to.k, k);
      g.x = lerp(from.x, to.x, k);
      g.y = lerp(from.y, to.y - g.SIT * to.k, k) - Math.sin(Math.PI * k) * 130;
      g.rot = 0;
      g.feet = { x: g.x, y: g.y + g.SIT * g.k, rot: 0 };
    }, 'linear');
    world.rest(g, L => L.gift[who]);
    sounds.tok(who === 'hare' ? 1 : 0);
  }
}
