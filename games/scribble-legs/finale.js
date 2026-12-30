// Dry feet for Oskar: everybody draws a big Oskar together, and the child gives it legs.
import { ask } from './asking.js';
import { TAU, plot } from './geometry.js';
import { SIZE } from './layout.js';
import { BigBird, PARTS } from './bigbird.js';
import { isWet, makeWave } from './wave.js';
import { parade } from './parade.js';

// Colours from those who swim here, no two neighbours alike, and one kept back for the legs.
function chooseColours(w) {
  const { kit } = w, legs = w.colours();
  const theirs = w.sea.crowd.map(a => a.data?.colour || (a.hairs ? 'lime' : 'coral'));
  const pool = [...new Set([...kit.shuffle(theirs), ...kit.shuffle(['berry', 'grape', 'lagoon', 'coral', 'lime', 'leaf', 'sun'])])].filter(c => c !== legs && c !== 'tangerine');
  return { legs, body: pool[0], head: pool[1], wing: pool[2], tail: pool[3] };
}

export async function finale(w, { flies }) {
  const { kit, oskar, lines, sea } = w;
  const colours = chooseColours(w);
  const G = () => w.L().big;
  w.move = null;
  let place = () => {};
  w.use({ lifted: () => w.mine.stir(), relay: () => place() });

  // --- one bird from everybody ---

  kit.instruction(lines.together, { queue: true });
  const spot = i => () => ({ x: G().x + (i % 2 ? 1 : -1) * (30 + 22 * i), y: G().y - 20 + (i % 3) * 22 });
  const crowd = [...sea.crowd];
  sea.moveAside();
  oskar.trembling(0);
  oskar.gaze(() => ({ x: G().x, y: G().y - 150 }));
  if (!w.drawing) {
    oskar.pose('watch', 200);
    oskar.leap(kit.pos({ x: 270, y: 640 }, { x: 150, y: 1010 }), { ms: 400, h: 60, flip: 1 });
  }
  crowd.forEach((a, i) => {
    a.leaveSea();
    a.mode = 'walk';
    w.slots.actors.append(a.el);
    a.travel(spot(i), { ms: 520 + i * 50, bow: 20, ...a.gait(), stops: 0, pace: 4 });
  });
  const big = new BigBird(w, colours, colours.legs);
  place = () => { if (!big.moving) Object.assign(big, { x: G().x, y: G().y, scale: G().scale }); };
  place();
  await w.gap.wait(380);
  const cloud = dust(w, () => ({ x: big.x, y: big.y - 110 }));
  await w.gap.wait(150);
  for (const p of PARTS) {
    big.show(p);
    kit.sfx('munch', { pitch: kit.rand(0.7, 1.3), vol: 0.5 });
    kit.note(['C4', 'E4', 'G4', 'A4', 'C5', 'E5'][PARTS.indexOf(p)], { type: 'marimba', ms: 120, vol: 0.5 });
    await w.gap.wait(130);
  }
  cloud.burst();
  big.complete = true;
  big.squashV = 5;
  w.noises.plop();
  crowd.forEach((a, i) => {
    a.seat = sea.seatFor(a);
    kit.after(120 + i * 70, () => a.intoSea(800));
  });
  kit.after(200, () => kit.sfx('squeak', { pitch: 0.35, vol: 0.9 }));
  await w.gap.wait(250);

  // --- like a hen on her egg ---

  const seat = () => ({ x: big.x - w.L().seat.back, y: big.under() - w.L().seat.up + 92 * SIZE });
  oskar.pose('stand', 200);
  oskar.gaze(w.child);
  const seated = oskar.getTo(seat, { ms: 480, h: 150, flip: -1 }).then(() => {
    oskar.pose('stand', 120);
    oskar.flip = -1;
    oskar.ride = seat;
    oskar.bounce(6);
    big.squashV = 4;
    kit.sfx('thud', { pitch: 1.6, vol: 0.4 });
    big.starts = true;
  });

  // --- legs, and the wave that tries them out ---

  const wave = makeWave(w, big);
  let fresh = false, tried = false, dry = false, asking = false; // fresh: new legs; tried: a wave has passed under them
  const wetFeet = () => {
    const gone = () => w.drawing || !oskar.ride;
    const steps = [['oneFoot', 0], ['otherFoot', 300], ['bothFeet', 560]];
    const f = () => ({ x: oskar.x, y: oskar.y });
    kit.ring(f().x, f().y, { color: '#ffffff' });
    kit.puff(f().x, f().y - 10, { color: kit.color.lagoon.light, n: 8 });
    kit.sfx('splash', { pitch: 1.4, vol: 0.4 });
    oskar.gaze(() => ({ x: oskar.x, y: oskar.y + 40 }));
    steps.forEach(([p, t], i) => kit.after(t, () => { if (gone()) return; oskar.pose(p, 80); kit.sfx('squeak', { pitch: 1.2 + i * 0.25, vol: 0.55 }); }));
    kit.after(1000, () => { if (gone()) return; oskar.pose('stand', 120); oskar.bounce(6); big.squashV = 3; oskar.gaze(w.child); big.stare = [-0.2, 0.7]; });
    big.stare = [-0.8, 0.4];
  };
  const dryFeet = () => {
    // One toe down towards the water: he cannot reach it.
    if (w.drawing) return;
    oskar.gaze(() => ({ x: oskar.x, y: oskar.y + 60 }));
    oskar.pose('watch', 160, { bfy: 6, bkx: 18 });
    big.stare = [-0.8, 0.4];
  };

  // Every wave looks at the legs as they are when it passes. They only ever grow: once dry, dry for good.
  const pass = () => { tried = true; dry = !isWet(kit, big.reachHeight()); if (dry) dryFeet(); else wetFeet(); };
  const grown = () => {
    fresh = true;
    tried = false;
    wave.test();
    kit.after(260, () => { if (tried || w.drawing) return; oskar.gaze(() => ({ x: wave.x, y: big.y })); big.stare = [-0.1, 0.5]; });
  };
  // Oskar rides, so nobody has to jump aside; what is drawn is a leg.
  const take = s => { big.addLeg(s, colours.legs); grown(); };
  // The first one is on its way while he hops up.
  await new Promise(done => { wave.roll({ onPass: () => seated.then(() => { wetFeet(); done(); }) }); });
  kit.instruction(lines.wet, { queue: kit.talking });
  w.drawOver(true);
  asking = true;
  w.ctx.lifted = s => { const data = w.mine.plain(s); w.mine.drop(s); take(data); };
  [...w.mine.strokes].filter(s => !s.live).forEach(s => w.ctx.lifted(s));
  const path = () => { const x = big.x + 10 * (big.scale / 1.5), y = big.y - 52; return { path: plot(8, t => ({ x: x + 5 * Math.sin(t * TAU), y: y + 148 * t })) }; };
  w.move = () => (!asking || fresh || wave.testing || w.drawing || w.mine.strokes.length ? null : path());

  while (!dry) {
    if (!fresh) {
      await ask(w, {
        line: big.legs.length ? lines.longer : lines.wet,
        first: -1200,
        answered: () => fresh,
        steps: [[0, () => wave.running || wave.roll({ onPass: pass }), true], [3600, () => oskar.blink(350)]],
        hold: () => ownLegs(w, big, seat, grown),
      });
    }
    // The wave that is on its way tries them out; once it has gone by, the next one does.
    while (!tried && !dry) {
      if (!wave.running) wave.roll({ testing: true, onPass: pass });
      while (wave.running) await kit.wait(50);
    }
    fresh = false;
    if (!dry) kit.instruction(lines.longer);
  }
  asking = false;
  w.ctx.lifted = () => w.mine.stir();
  w.drawOver(false);
  w.move = null;
  oskar.perch = 'bliss';
  kit.instruction(lines.dry);
  kit.sfx('hum', { pitch: 1.2 });
  kit.sparkle(oskar.x, oskar.y - 300, { n: 14 });
  oskar.gaze(w.child);
  if (!w.drawing) oskar.pose('bliss', 260);
  oskar.bounce(5);
  big.stare = [-0.2, 0.6];
  await w.gap.wait(1100);
  wave.remove();
  await parade(w, big, { flies });
}

// Nobody drew: he hops down and scratches two long legs himself.
async function ownLegs(w, big, seat, done) {
  const { kit, oskar, his } = w;
  oskar.ride = null;
  for (const i of [0, 1]) {
    const x = big.x + big.hip(i), pts = plot(12, t => [x + 4 * Math.sin(t * 9), big.y + 20 + 145 * t]);
    const at = p => oskar.reach({ x: p[0], y: p[1] - 6 }, { side: i ? -1 : 1, y: big.y + 160 });
    const first = at(pts[0]);
    await oskar.getTo(() => first, { ms: 380, h: 80, flip: first.flip });
    w.noises.tik(500);
    await w.gap.tween(520, k => { his.write(pts, 0.1 + 0.9 * k); const s = at(his.strokes[0].p.at(-1)); if (w.drawing) return; oskar.set(s); oskar.pose('draw', 40, { bend: s.bend, by: s.by }); });
    his.clear();
    big.addLeg({ p: pts }, 'tangerine');
    await w.gap.wait(260);
  }
  oskar.pose('stand', 200);
  await oskar.getTo(seat, { ms: 480, h: 160, flip: -1 });
  oskar.flip = -1;
  oskar.ride = seat;
  oskar.bounce(6);
  done();
}

// Flying sand.
function dust(w, at) {
  const { kit } = w, C = kit.color.sand, slot = w.slots.air;
  const puffs = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * TAU, r: 70 + (i % 3) * 30, size: 74 + (i % 4) * 16, c: [C.light, kit.mix(C.base, C.shade, 0.3), C.shade][i % 3] }));
  slot.insertAdjacentHTML('beforeend', `<g>${puffs.map((p, i) => `<path d="${kit.art.blob(p.size, 8, i + 1)}" fill="${p.c}" opacity=".92"/>`).join('')}</g>`);
  const el = slot.lastElementChild, blobs = [...el.children];
  let t = 0, grow = 0, fly = 0, next = 0;
  const stop = kit.frame(dt => {
    if (!w.drawing) { t += dt / 1000; grow = Math.min(1, grow + dt / 260); if (fly) fly += dt / 330; }
    const { x, y } = at();
    puffs.forEach((p, i) => {
      const r = p.r * (1.1 + 0.25 * Math.sin(t * 9 + i * 2)) * grow + fly * 220, a = p.a + t * (i % 2 ? 2.4 : -1.7);
      blobs[i].setAttribute('transform', `translate(${(x + Math.cos(a) * r * 1.5).toFixed(1)} ${(y + Math.sin(a) * r * 0.9).toFixed(1)}) scale(${(grow * (1 + 0.12 * Math.sin(t * 13 + i)) * (1 - fly * 0.5)).toFixed(3)}) rotate(${(a * 40).toFixed(0)})`);
    });
    el.setAttribute('opacity', Math.max(0, 1 - fly).toFixed(2));
    if (t > next && !fly) { next = t + 0.16; kit.puff(x + kit.rand(-150, 150), y + kit.rand(-90, 90), { color: C.light, n: 3 }); kit.sfx('rustle', { vol: 0.4, pitch: kit.rand(0.6, 1) }); }
    if (fly >= 1) { stop(); el.remove(); }
  });
  return { burst() { fly = 0.01; kit.puff(at().x, at().y, { color: C.light, n: 16 }); } };
}
