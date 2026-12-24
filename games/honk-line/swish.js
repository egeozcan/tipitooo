// Round 3: something is stuck in a big fluffy cloud. Gerda bounces off it; only her tail can sweep it away.
import { nightBird, puff as puffArt } from './art-things.js';
import { Member } from './members.js';
import { rollCall } from './rollcall.js';
import { clamp, distance, lerp, nearest, unit } from './rig.js';
import { LINES } from './voice.js';

const BUMP = 110; // Gerda bounces this close to a puff
const SLAP = 90; // a member knocks a puff off from here
const SWISH = { ms: 600, most: 3, fast: 300, rest: 900 };
const ENOUGH = 15; // then the rest bursts by itself

export async function swish(sky, name) {
  const { kit, places, gerda, flock, voice, sounds, air, layers } = sky;
  const thing = new Member(sky, name, { ...places.at.middle, layer: layers.back });
  thing.size = 0.01;

  const puffs = Array.from({ length: 18 }, (_, i) => {
    const outer = i < 12;
    const r = kit.rand(58, 74);
    return {
      outer, angle: outer ? i * 30 : (i - 12) * 60 + 15, r,
      // An inner puff sits tight until the two in front of it are gone.
      behind: outer ? [] : [2 * (i - 12), 2 * (i - 12) + 1],
      sprite: kit.stage.add(puffArt(kit, r), { scale: 0, rot: kit.rand(0, 60), parent: layers.back }),
      x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, bulge: 0,
    };
  });
  // Outer puffs first, so the inner ones lie on top and the cloud looks round.
  const birdHome = kit.pick(puffs);
  const setPuffs = () => puffs.forEach(p => {
    const [a, b] = places.at.puffs[p.outer ? 'outer' : 'inner'];
    Object.assign(p, places.ring({ a, b }, p.angle));
  });
  setPuffs();
  puffs.forEach((p, i) => kit.after(i * 45, () => { p.sprite.to({ scale: 1 }, 420, 'back'); if (i % 3 === 0) kit.sfx('pop', { pitch: 0.6 + i * 0.03, vol: 0.4 }); }));
  kit.tween(600, k => { thing.size = Math.max(0.01, k); });

  let gone = 0;
  let free = false;
  let bumpAt = 0;
  let lastGone = sky.now;
  let swishAt = -5000;
  let swept = 0;
  let slaps = [];
  let loose = false;
  let naming;
  const loosePuffs = () => puffs.filter(p => !p.gone && p.behind.every(j => puffs[j].gone));

  // --- the trampoline ---
  function bounce() {
    const p = nearest(gerda, puffs.filter(q => !q.gone), BUMP);
    if (!p || sky.now - bumpAt < 250) return;
    const out = unit(p, gerda);
    const into = gerda.vx * out.x + gerda.vy * out.y;
    if (into >= 0) return;
    bumpAt = sky.now;
    const speed = Math.max(560, -into * 0.7);
    gerda.fling(gerda.vx + (speed - into) * out.x, gerda.vy + (speed - into) * out.y, 800);
    gerda.sprite.squash();
    gerda.puffUp(300);
    sounds.event(() => kit.sfx('boing', { pitch: kit.rand(0.9, 1.2) }));
    shove(p, { x: -out.x, y: -out.y }, 900);
    // The jolt runs down the line: one after the other is flung at the same spot.
    flock.rope.seats.forEach((seat, i) => slaps.push({ at: sky.now + 80 + 50 * i, seat, p }));
  }

  // Dents the cloud around one puff.
  const shove = (from, way, force) => puffs.forEach(p => {
    if (p.gone) return;
    const near = Math.max(0, 1 - distance(p, from) / 230);
    p.vx += way.x * force * near;
    p.vy += way.y * force * near;
  });

  function slap() {
    slaps = slaps.filter(s => {
      if (sky.now < s.at) return true;
      const u = unit(s.seat, s.p);
      if (!flock.rope.guide) flock.rope.push(s.seat, u.x * 900, u.y * 900);
      return false;
    });
  }

  // --- the swish ---
  function sweep() {
    for (const m of flock.members) {
      const p = nearest(m, loosePuffs(), SLAP);
      if (!p) continue;
      const { speed } = m.seat;
      const age = sky.now - swishAt;
      if (age > SWISH.ms + SWISH.rest) {
        swishAt = sky.now;
        swept = 0;
      }
      const open = sky.now - swishAt < SWISH.ms;
      if (open && (!swept || (speed > SWISH.fast && swept < SWISH.most))) knockOff(p, m.seat);
      else if (speed > 200 && sky.now - (p.jiggled || 0) > 300) {
        p.jiggled = sky.now;
        shove(p, unit(m, p), 260);
      }
    }
  }

  function knockOff(p, by) {
    swept++;
    if (swept === 1) kit.after(SWISH.ms, () => puffs.forEach(q => { q.vx += kit.rand(-260, 260); q.vy += kit.rand(-260, 260); q.bulge = 0.2; }));
    sendOff(p, { x: by.vx, y: by.vy });
    if (gone >= ENOUGH) open();
  }

  function sendOff(p, v) {
    p.gone = true;
    gone++;
    lastGone = sky.now;
    let speed = Math.hypot(v.x, v.y);
    const way = speed > 60 ? { x: v.x / speed, y: v.y / speed } : unit(places.at.middle, p);
    speed = clamp(speed, 420, 1000);
    const from = { x: p.x, y: p.y };
    const turn = kit.rand(-260, 260);
    sounds.event(() => {
      kit.sfx('rustle', { vol: 0.8 });
      kit.sfx('pop', { pitch: 0.75 * 1.04 ** gone });
    });
    kit.puff(p.x, p.y, { n: 6 });
    if (p === birdHome) wakeBird(from);
    const { sprite } = p;
    layers.air.artEl.append(sprite.el);
    kit.tween(700, (_, k) => {
      const e = 1 - (1 - k) ** 2;
      sprite.set({ x: from.x + way.x * speed * 0.55 * e, y: from.y + way.y * speed * 0.55 * e, rot: turn * e, scale: 1 - 0.45 * k, opacity: Math.min(1, (1 - k) * 2.2) });
    }, 'linear').then(() => sprite.remove());
  }

  // Somebody was asleep in there.
  async function wakeBird(at) {
    const bird = air.add(nightBird(kit), { ...at, scale: 0 });
    sounds.event(() => { kit.sfx('squeak', { pitch: 1.3 }); });
    kit.after(120, () => sounds.event(() => kit.sfx('squeak', { pitch: 1.0 })));
    await bird.to({ scale: 1.05 }, 260, 'back');
    bird.shake();
    await kit.wait(650);
    const right = at.x > places.at.middle.x ? 1 : -1;
    const start = { x: bird.x, y: bird.y };
    await kit.tween(1700, (_, k) => bird.set({
      x: start.x + right * 760 * k * k, y: start.y - 330 * k - Math.abs(Math.sin(k * 14)) * 26, rot: Math.sin(k * 14) * 10, scale: 1.05 - 0.4 * k,
    }), 'linear');
    bird.remove();
  }

  // --- the thing inside ---
  let peepAt = sky.now + 1300;
  let peep = 0; // 1 = its face is out of the cloud, calling
  function struggle(dt) {
    const { middle } = places.at;
    const up = kit.pos({ x: 62, y: -96 }, { x: 34, y: -170 });
    const out = clamp(gone / ENOUGH, 0, 1);
    const kick = Math.sin(sky.now / 90) * (5 + 8 * out);
    const rise = 100 * peep;
    thing.moveTo(middle.x + up.x * (1 - out * 0.6) + kick, middle.y + up.y * (1 - out * 0.7) - Math.abs(kick) * 1.5 - rise, dt);
    thing.tip = 24 - 18 * peep + kick * 1.2;
    if (sky.now < peepAt) return;
    peepAt = sky.now + 2800;
    kit.tween(1300, (_, k) => { peep = Math.sin(Math.PI * k) ** 0.5; }, 'linear');
    puffs.forEach(p => { p.bulge = kit.rand(0.08, 0.26); });
    sounds.event(() => kit.sfx(name === 'kite' ? 'squeak' : 'bubble', { pitch: 0.6, vol: 0.35 }));
    kit.after(200, () => { if (!loose) air.show(() => ({ x: thing.x + 80, y: thing.y - 60 }), { width: 70, spikes: 4, ms: 700 }); });
  }

  function open() {
    if (loose) return;
    loose = true;
    puffs.filter(p => !p.gone).forEach((p, i) => kit.after(i * 60, () => sendOff(p, { x: 0, y: 0 })));
    sounds.event(() => kit.sfx('splash', { pitch: 1.3, vol: 0.6 }));
    celebrate();
  }

  // So happy that it flies one slow, perfect loop: the move the child will need next.
  async function celebrate() {
    layers.members.artEl.append(thing.sprite.el);
    const { middle } = places.at;
    const from = { x: thing.x, y: thing.y, tip: thing.tip };
    const at = k => places.ring({ a: 130, b: 130 }, 90 - 360 * k, middle);
    let before = 0;
    const fly = (ms, where) => {
      before = 0;
      return kit.tween(ms, (_, k) => {
        const p = where(k);
        thing.moveTo(p.x, p.y, Math.max(1, (k - before) * ms));
        before = k;
        thing.tip = lerp(thing.tip, 0, 0.2);
      }, 'linear');
    };
    sounds.event(() => kit.sfx('slide'));
    await fly(320, k => ({ x: lerp(from.x, at(0).x, k), y: lerp(from.y, at(0).y, k) }));
    const trail = [];
    let ribbon = null;
    let notes = 0;
    await fly(1600, k => {
      trail.push(at(k));
      ribbon?.remove();
      ribbon = air.ribbon(trail, { ms: 0, opacity: 0.75, on: layers.string });
      if (k * 6 > notes) kit.note(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][notes++] || 'C6', { vol: sounds.quiet ? 0 : 0.25 });
      return at(k);
    });
    ribbon.to({ opacity: 0 }, 1100, 'in').then(() => ribbon.remove());
    free = true;
    naming = voice.say(LINES.short[name]);
    await flock.join(thing, { inspect: false });
    free = 'joined';
  }

  let giggledAt = 0;
  const giggle = () => {
    if (sky.now - giggledAt < 500) return;
    giggledAt = sky.now;
    thing.sprite.wiggle();
    sounds.touch(() => kit.sfx('giggle', { pitch: 1.2 }));
  };
  const spot = { at: () => (thing.seat ? { x: -9999, y: 0 } : thing), poke: giggle };
  sky.tricks.spots.add(spot);

  const stop = kit.frame(dt => {
    const s = dt / 1000;
    if (!loose) {
      struggle(dt);
      bounce();
      slap();
      sweep();
      helpAlong();
    }
    if (!thing.seat) thing.draw(dt, sky.now);
    for (const p of puffs) {
      if (p.gone) continue;
      p.vx += (-170 * p.dx - 9 * p.vx) * s;
      p.vy += (-170 * p.dy - 9 * p.vy) * s;
      p.dx = clamp(p.dx + p.vx * s, -60, 60);
      p.dy = clamp(p.dy + p.vy * s, -60, 60);
      p.bulge *= Math.exp(-3 * s);
      if (p.sprite.scale > 0.98 || p.settled) {
        p.settled = true;
        p.sprite.set({ x: p.x + p.dx, y: p.y + p.dy, scale: 1 + p.bulge + 0.02 * Math.sin(sky.now / 400 + p.angle) });
      } else p.sprite.set({ x: p.x, y: p.y });
    }
  });

  // Stuck for a while: the thing inside kicks one off itself.
  function helpAlong() {
    if (sky.now - lastGone < 7000) return;
    const p = nearest(gerda, loosePuffs());
    if (!p) return;
    lastGone = sky.now - 4500;
    const was = lastGone;
    sendOff(p, { x: 0, y: 0 });
    lastGone = was;
    if (gone >= ENOUGH) open();
  }

  const forgetTurn = places.onTurn(setPuffs);
  sky.nextMove = () => {
    if (free) return null;
    if (loose) return { drag: [places.fingerFor(gerda), places.fingerFor(thing)] };
    const p = nearest(gerda, loosePuffs());
    if (!p) return null;
    const u = unit(gerda, p);
    return { drag: [places.fingerFor(gerda), places.fingerFor({ x: p.x + u.x * 120, y: p.y + u.y * 120 })] };
  };
  voice.task(LINES.swish, () => loose);

  await sky.until(() => free === 'joined');
  sky.nextMove = null;
  stop();
  forgetTurn();
  sky.tricks.spots.delete(spot);
  await rollCall(sky, { round: 2, naming, gap: 130 });
}
