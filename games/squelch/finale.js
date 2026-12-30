// The Mud gets boots of its own, puts them on, and stands up.
import { BareFoot } from './foot.js';
import { frog } from './art-guests.js';
import { EYES_BELOW_TOP, Giant } from './giant.js';
import { color as C } from './house.js';
import { clamp, lerp, smooth } from './layout.js';
import { LINES } from './lines.js';
import { Puller } from './pull.js';
import { BEAR_BOOTS, MUD, at, boot, put, show } from './shapes.js';
import { createTraces } from './traces.js';

const BEAR_THROWS = 4000;
const PARTY = 30000, OWN_STAMP = 1500, OWN_STAMPS = 4;
const LILY_PACE = 2.5;
const SWEEP = 160;
const SONGS = {
  plain: 'C4 D4 E4 C4 E4 G4 G4 E4 F4 E4 D4 B3 C4 E4 C4 C4',
  frog: 'C4 D4 E4 G4 E4 G4 A4 G4 E4 D4 C4 A3 C4 D4 C4 C4',
  star: 'C4 D4 E4 F4 G4 C5 B4 G4 A4 F4 E4 D4 E4 D4 C4 C4',
};

const backOut = k => 1 + 1.9 * (k - 1) ** 3 + 0.9 * (k - 1) ** 2;
const mixPlace = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), k: lerp(a.k, b.k, k) });

export async function playFinale(world, cast, guests) {
  const { kit, mud, sounds, talk, drops } = world;
  const kind = BEAR_BOOTS[cast.kind];
  let riding = null;
  const feet = [new BareFoot(world, -1), new BareFoot(world, 1)];
  kit.frame((dt, now) => feet.forEach(f => { f.draw(now); f.wiggle = lerp(f.wanted ?? 1, f.wiggle, Math.exp(-dt / 300)); }));

  await gift();
  await fitting();
  await lily();
  await party();
  await goodNight();

  // --- 1. the bear gives his boots away, and the child brings them ---
  async function gift() {
    const { bear } = guests;
    const pair = kit.stage.add(`<g class="turn">${[-1, 1].map(s => at(s * 74, 105, boot(210, C[kind.color], { w: 112, muddy: 0, flip: s, kind: kind.kind }))).join('')}</g>`, { parent: world.layers.top });
    const turn = pair.find('.turn');
    bear.bootless = true;
    const off = { t: 0 };
    let where = 'bear', x = 0, y = 0, movedAt = kit.now(), seen = null, fly = null, resolve;
    const landed = new Promise(done => { resolve = done; });
    const held = () => ({ x: bear.x, y: bear.y - 268 * bear.k - 105 * world.L.giftBoots + 6 });
    ({ x, y } = held());
    pair.set({ x, y: y + 200, scale: 0.1 });
    kit.sfx('pop');
    kit.after(170, () => kit.sfx('pop', { pitch: 1.2 }));
    kit.after(240, () => sounds.bloop());
    kit.after(430, () => sounds.bloop(1.2));
    feet.forEach((f, i) => { kit.after(240 + i * 190, () => kit.tween(420, k => { f.up = k; }, 'back')); f.wanted = 1.2; });
    talk.task(LINES.gift);
    mud.mood = 'up';
    mud.width = 1.05;

    const goal = () => ({ x: world.L.cx, y: world.L.feet.y - 105 * world.L.feet.k });
    const throwThem = () => {
      if (where === 'fly' || where === 'on') return;
      where = 'fly';
      fly = { t: 0, x, y };
      kit.sfx('whoosh');
      world.setMode(null);
    };
    const stop = kit.frame((ms, now) => {
      const dt = ms / 1000;
      off.t = Math.min(1, off.t + dt / 0.45);
      bear.wave = 1;
      bear.mood = 'happy';
      const size = world.L.giftBoots, L = world.L;
      if (where === 'bear') {
        const h = held(), wob = Math.sin(now / 160) * 6;
        x = h.x;
        y = h.y + (1 - smooth(off.t)) * 230 * bear.k - Math.abs(wob);
        put(turn, 'transform', `rotate(${(wob * 0.8).toFixed(1)})`);
        pair.set({ x, y, scale: size * (0.6 + 0.4 * off.t) });
      } else if (where === 'hand') {
        const q = 1 - Math.exp(-ms / 60);
        const vx = (world.hand.pt.x - x) * q;
        x += vx;
        y = lerp(y, world.hand.pt.y, q);
        put(turn, 'transform', `rotate(${clamp(vx * 1.2, -26, 26).toFixed(1)})`);
        pair.set({ x, y, scale: size * 1.06 });
        if (!seen || Math.hypot(world.hand.pt.x - seen.x, world.hand.pt.y - seen.y) > 14) { seen = world.hand.pt; movedAt = now; }
      } else if (where === 'fly') {
        fly.t += dt / 0.52;
        const k = clamp(fly.t), g = goal();
        x = lerp(fly.x, g.x, k);
        y = lerp(fly.y, g.y, k * k) - Math.sin(Math.PI * k) * 150;
        put(turn, 'transform', `scale(${lerp(1, L.feet.dx / (74 * L.feet.k), k).toFixed(3)} ${Math.cos(Math.PI * smooth(k)).toFixed(3)})`);
        pair.set({ x, y, scale: lerp(size, L.feet.k, k) });
        if (k === 1) { where = 'on'; resolve(); }
      }
      mud.lookAt = { x, y };
      if (where !== 'fly' && now - movedAt > BEAR_THROWS) throwThem();
    });
    world.setMode({
      answers() {
        if (where !== 'bear') return false;
        where = 'hand';
        movedAt = kit.now();
        kit.sfx('grab');
        return true;
      },
      down() { movedAt = kit.now(); },
      up() { throwThem(); },
      next() {
        if (where !== 'bear' || off.t < 1) return null;
        const g = goal(), n = 20;
        return { path: Array.from({ length: n + 1 }, (_, i) => ({ x: lerp(x, g.x, i / n), y: lerp(y, g.y, i / n) - Math.sin((Math.PI * i) / n) * 60 })) };
      },
    });
    await landed;
    stop();
    pair.remove();
    bear.wave = 0;
    // from now on the feet wear boots, soles up
    feet.forEach((f, i) => {
      f.boots = true;
      show(f.s.find('.flip'), false);
      f.wear.innerHTML = `<path d="M0 90V-60" stroke="${MUD.shade}" stroke-width="72"/><path d="M-9 90V-60" stroke="${MUD.limb}" stroke-width="54"/><g transform="translate(0 -210) scale(1 -1)">${boot(210, C[kind.color], { w: 112, muddy: 0, flip: i ? 1 : -1, kind: kind.kind })}</g>`;
      f.stretch = -0.2;
    });
    sounds.fwup();
    kit.after(130, () => sounds.fwup());
    mud.jolt(2.5);
    drops.burst(world.L.cx, world.L.S - 20, { n: 8, speed: 420 });
    kit.sparkle(world.L.cx, world.L.S - 200, { n: 16 });
  }

  // --- 2. they fit; down go the feet, and the eyes slide together under the lily ---
  async function fitting() {
    talk.now(LINES.fits);
    mud.mood = 'up';
    mud.lookAt = { x: world.L.cx, y: world.L.S - 220 };
    let clicks = 0;
    await kit.tween(1750, k => {
      const turn = k < 0.45 ? Math.sin((k / 0.45) * Math.PI * 2) * 16 : 0;
      const click = k > 0.45 ? Math.max(0, Math.sin(((k - 0.45) / 0.55) * Math.PI * 4 - 0.6)) * 13 : 0;
      feet.forEach((f, i) => { f.rot = turn + (i ? -1 : 1) * click; f.stretch = f.stretch * 0.8; });
      if (click > 12.4 && !clicks) { clicks = 1; sounds.tok(0); mud.jolt(0.8); } else if (click < 4) clicks = 0;
    }, 'linear');
    sounds.gulp();
    mud.mood = 'shut';
    await kit.tween(380, k => feet.forEach(f => { f.up = 1 - k * k; f.rot = 0; }), 'linear');
    mud.jolt(1.6);
    mud.lookAt = null;
    mud.mood = 'up';
    kit.sfx('slide', { pitch: 0.6, vol: 0.4 });
    await kit.tween(420, k => { mud.gather = k; }, 'inOut');
  }

  // How far the giant is down when its eyes are where the puddle's eyes were.
  function depth() { const { L } = world; return L.S - L.eyeUp - (L.giant.G - L.giant.h + EYES_BELOW_TOP); }

  // --- 3. the same puller, but now it holds nothing back ---
  function lily() {
    return new Promise(resolve => {
      const giant = (world.giant = new Giant(world, kind));
      giant.sunk = depth();
      giant.waterline = world.L.S + 34;
      giant.frogOn(mud.frogHome);
      giant.tick(0.016, kit.now());
      mud.faceless = true;
      let aloneAt = kit.now() + 10000, lean = 0, humming = false;
      const p = new Puller({ pace: LILY_PACE, on: { release() { mode.over = true; sounds.hush(); resolve(); } } });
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
          const { L } = world;
          giant.sunk = depth() - L.D * p.d;
          giant.waterline = L.S + 34;
          giant.squash = -0.05 * p.x;
          giant.lookAt = world.hand.held ? { x: world.hand.pt.x, y: world.hand.pt.y - 200 } : null;
          mud.width = lerp(1.15, 1.5, p.d);
          mud.kiss = 0;
          if (p.climbing) { sounds.hum({ r: p.r, long: p.d, shaking: false }, now); humming = true; if (kit.chance(0.12)) drops.burst(L.cx + kit.rand(-1, 1) * 150, L.S, { n: 1, speed: 420 }); } else if (humming) { sounds.hush(); humming = false; }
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
    const traces = createTraces(world, kind.kind);
    let turned = world.L.p;
    const song = SONGS[kind.kind].split(' ');
    let note = 0, touchedAt = kit.now(), own = 0, over = false, mark = null, robotSide = 0;
    let done;
    const finished = new Promise(r => { done = r; });

    const stamp = x => {
      if (over) return;
      if (!sounds.stamp(song[note % song.length], kind.kind)) return;
      note++;
      const foot = giant.stamp(x);
      robotSide = 1 - robotSide;
      world.scenery.leap(0.8);
      if (giant.standing) traces.leave(foot);
      else drops.burst(world.L.cx, world.L.S, { n: 8, speed: 600, spread: 1.5 });
      for (const [, r] of world.resting) r.hop = 1;
      if (note % 8 === 0) sounds.giggle(0.6);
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
      next: () => (over ? null : { tap: { x: world.L.cx + (robotSide ? 210 : -210), y: world.L.giant.G + 30 } }),
      tick(dt, now) {
        if (world.L.p !== turned) { turned = world.L.p; traces.clear(); }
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
      giant.arms = smooth(clamp((k - 0.35) / 0.55));
      world.scenery.zoom = lerp(1, 0.55, smooth(k));
      for (const who of ['bear', 'ped']) dance[who].place = P => mixPlace(from[who](P), P.dance[who], smooth(k));
    }, 'linear');
    giant.sunk = 0;
    giant.standing = true;
    mud.shown = 0;
    giant.waterline = 5000;
    for (const who of ['bear', 'ped']) dance[who].place = P => P.dance[who];
    guests.ped.dance = 1;
    if (world.L.p) guests.bear.live('fore');
    giant.squash = 0.12;
    kit.sfx('thud');
    world.scenery.leap(1);
    jumpOnMitts();
    talk.task(LINES.stamp, { stillTrue: () => !over });
    kit.after(PARTY, () => { if (!over) { over = true; done(); } });
    await finished;
    world.setMode(null);
    traces.clear();
  }

  // Stork and hare ride on its mitts from here on.
  function jumpOnMitts() {
    const seats = [['stork', 0], ['hare', 1]].map(([who, i]) => ({ g: guests[who], i, t: 0, from: null }));
    for (const s of seats) {
      world.unrest(s.g);
      s.g.live('air');
      s.from = { x: s.g.x, y: s.g.y, k: s.g.k };
    }
    kit.sfx('boing', { vol: 0.35 });
    riding = kit.frame((ms, now) => {
      const giant = world.giant;
      for (const s of seats) {
        s.t = Math.min(1, s.t + ms / 520);
        const m = giant.mittAt(s.i), g = s.g, big = (s.i ? 0.36 : 0.42) * (world.L.p ? 1 : 0.9);
        const up = Math.abs(Math.sin(now / 170 + s.i)) * 10 + giant.beltKick * 26;
        g.k = lerp(s.from.k, big, s.t);
        const y = m.y - up - g.SIT * g.k;
        g.x = lerp(s.from.x, m.x, s.t);
        g.y = lerp(s.from.y, y, s.t) - Math.sin(Math.PI * s.t) * 160;
        g.rot = (s.i ? 1 : -1) * 4 + Math.sin(now / 260) * 5;
        const a = (g.rot * Math.PI) / 180;
        g.feet = { x: g.x - Math.sin(a) * g.SIT * g.k, y: g.y + Math.cos(a) * g.SIT * g.k, rot: g.rot };
        g.mood = 'happy';
        g.wave = 0.7;
      }
    });
  }

  // --- 5. one last jump, and a puddle again ---
  async function goodNight() {
    const { giant } = world;
    guests.ped.dance = 0;
    giant.tx = 0;
    giant.lookAt = { x: world.L.cx, y: 0 };
    // the riders get off first
    riding?.();
    for (const who of ['stork', 'hare']) backToGrass(guests[who]);
    for (const who of ['bear', 'ped']) {
      const r = world.resting.get(guests[who]), from = r.place;
      kit.tween(1500, k => { r.place = P => mixPlace(from(P), P.gift[who], smooth(k)); }, 'linear').then(() => { r.place = P => P.gift[who]; });
    }
    await kit.tween(520, k => { giant.crouch = 0.16 * Math.sin(k * Math.PI * 0.5); giant.arms = 1 - 0.7 * k; }, 'linear');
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
    giant.remove();
    world.giant = null;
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
    for (const [, r] of world.resting) r.hop = 1;
    kit.tween(520, k => { mud.shown = Math.max(0.03, k); }, 'back').then(() => { mud.shown = 1; });
    mud.jolt(3);
    feet.forEach((f, i) => { f.wanted = 0; f.rot = 0; kit.after(260 + i * 130, () => { sounds.bloop(1 + i * 0.2); kit.tween(420, k => { f.up = k; }, 'back'); }); });
    kit.frame((dt, now) => feet.forEach((f, i) => { f.rot = Math.sin(now / 420 + i * 0.7) * 9; }));
    // the frog sits down on one of them
    const seat = kit.stage.add(frog(), { parent: world.layers.top, scale: 0 });
    kit.after(800, () => {
      sounds.quaak(0.9);
      let t = 0;
      kit.frame((ms, now) => {
        t = Math.min(1, t + ms / 420);
        const p = feet[0].place(world.L), a = ((feet[0].rot - 6) * Math.PI) / 180, h = 232 * p.k;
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
