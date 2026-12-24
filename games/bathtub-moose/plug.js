// Round 4: the bottom of the bottom. Up to where the chain holds, down to where the sea ends,
// and then the child pulls out what the Moon has been chained to all along.
import { LINES } from './lines.js';
import { clamp, fade } from './rig.js';
import { lerp } from './layout.js';
import { warmer } from './rounds.js';

const SLACK = 170, STRETCH = 140, FULL = SLACK + STRETCH;
const RUBBER = 170; // units a second: however wild the hand, the plug is chewy

export async function bottomRound(g) {
  await stuckAtTheTop(g);
  await lastWater(g);
  await pullThePlug(g);
}

// --- up: the chain goes straight, TWANG. Down: the tub lands beside the pit. ---
async function stuckAtTheTop(g) {
  const { kit, bus, sea, tide, moon, chain } = g;
  const s = { twanged: false, told: false, last: false, twangs: 0 };
  const atDock = () => bus.leg.to === 'dock' && bus.leg.k > 0.97;
  bus.ring(5, 170);
  bus.cheering = true;
  bus.gaze = () => moon.center();
  g.guests.forEach(guest => guest.stance('up'));
  kit.after(1600, () => { bus.cheering = false; });

  const call = warmer(g, () => bus.ring(1));

  const twang = () => {
    s.twanged = true;
    s.twangs++;
    g.sounds.twang();
    chain.shake(2.6);
    chain.shine(s.twangs > 1 ? 2200 : 900);
    moon.mood('open', 'oh', 1500);
    moon.springs.squash.kick(3);
    kit.puff(g.L.pit[0], g.L.floor, { n: 5, color: '#E0C79F' });
    kit.puff(g.L.pit[1], g.L.floor, { n: 5, color: '#E0C79F' });
    chain.bubble(20 + 5 * Math.min(3, s.twangs), 1500, 250);
    bus.gaze = () => ({ x: g.L.pitX, y: g.L.floor });
    bus.cheering = false;
    bus.mood('wide', 'oh', 1500);
    g.guests.forEach(guest => { guest.feel('oh', 1600); guest.tilt = 9; });
    kit.after(1750, () => { s.told = true; });
  };
  const up = () => ({ min: -900, max: g.L.hi + 8, aim: g.L.hi }), down = () => ({ min: g.L.latch, max: 3000, aim: g.L.deep });
  g.beat = {
    asker: bus,
    goal: () => (s.last ? null : s.twanged ? (s.told ? down() : null) : up()),
    // In portrait the pier hangs over the way back from the pit, so the sea stays under it until he is past.
    limits: () => [!s.last && g.L.portrait && !atDock() ? 955 : g.L.hi, g.L.deep],
    advice: () => (s.last ? null : s.told ? LINES.stuck : s.twanged ? null : LINES.aboard),
    next: () => (s.last || (s.twanged && !s.told) ? null : s.twanged ? g.pull(g.L.deep) : g.pull(g.L.hi - 40)),
    onEnd: end => {
      if (end === 'top' && atDock()) twang();
      else if (end === 'top') moon.strainUntil = g.now + 500;
      return true;
    },
    miss: () => { if (!s.twanged || !s.told) return; twang(); },
    hopHeight: () => (g.L.portrait && !atDock() ? 0 : 20),
    tick: () => {
      if (!s.twanged && tide.want <= g.L.hi + 8 && sea.y < g.L.hi + 26) twang();
      if (sea.y > g.L.lo + 14) s.twanged = s.told = true; // straight down first is just as good
      parkBesideThePit(g);
      call();
    },
  };
  await g.until(() => sea.y > g.L.latch);
  s.last = true;
}

// On the sand his gold feet tiptoe back from the edge; when the sea returns he paddles to the dock.
function parkBesideThePit(g) {
  const { bus, kit } = g;
  if (bus.landed && bus.leg.to !== 'pit') {
    for (let i = 0; i < 5; i++) kit.after(i * 85, () => { kit.sfx('tap', { pitch: 1.5 + (i % 2) * 0.3, vol: 0.5 }); bus.rot.kick(i % 2 ? 26 : -26); });
    g.sinkers.forEach((thing, i) => { if (!thing.shoved) kit.after(i * 90, () => thing.shove()); });
    bus.drive('pit', 420);
  } else if (!bus.landed && bus.leg.to === 'pit' && bus.leg.k === 1 && g.sea.y < g.L.ground - 12) {
    bus.drive('dock', g.L.portrait ? 520 : 350);
  }
}

// --- the last water runs out by itself, whatever the finger does ---
async function lastWater(g) {
  const { kit, bus, sea, tide, moon, chain, shoal, finger } = g;
  if (bus.leg.to !== 'pit') bus.drive('pit', 300);
  const nudge = { y: 0, by: 0 };
  finger.use({ grab: () => { nudge.by = 0; }, drag: (p, d) => { nudge.by = clamp(nudge.by + d.y * 0.4, -40, 40); }, release: () => { nudge.by = 0; } });
  const start = { sea: g.L.q(sea.y), y: g.L.q(g.L.seaAt(tide.y)) };
  sea.scripted = true;
  tide.held = false;
  tide.drift = null;
  g.beat = {
    plugFree: true, busy: true, flow: () => 260,
    limits: () => [g.L.hi, g.L.deep],
    advice: () => null, next: () => null,
    tick: dt => { nudge.y += (nudge.by - nudge.y) * Math.min(1, dt * 9); moon.springs.bob.x = nudge.y; moon.springs.bob.v = 0; },
  };
  const tub = i => () => bus.toWorld([[-46, 40][i], -70]);
  const pit = { x: g.L.pitX, y: g.L.floor + 20 };
  [0, 1].forEach(i => shoal.leap(i, pit, tub(i), 620, 190 * g.L.s, 200 + i * 240).then(() => { kit.sfx('splash', { pitch: 1.8, vol: 0.4 }); bus.squash.kick(-1.2); fade(bus.parts.stowaways, i ? 1 : 0.6); }));
  bus.gaze = () => ({ x: g.L.pitX, y: g.L.floor });
  bus.mood('wide', 'oh', 3600);
  g.guests.forEach(guest => { guest.feel('oh', 2600); guest.stance('rest'); guest.tilt = 10; });
  kit.after(420, () => g.sounds.slurp());
  kit.after(600, () => { moon.blushUntil = g.now + 5000; moon.mood('open', 'tight', 2600); g.voice.tell(LINES.plug); });
  kit.after(1050, () => { kit.sfx('shaker', { pitch: 0.7 }); kit.sfx('ding', { pitch: 1.4, vol: 0.4 }); });
  chain.slack = Math.min(110, 0.35 * (tide.want - g.L.hi));
  const slack0 = chain.slack;
  await kit.tween(1500, k => {
    sea.y = g.L.level(lerp(start.sea, -1.35, k));
    tide.y = g.L.moonAt(Math.min(g.L.deep, g.L.level(lerp(start.y, -1, k))));
    chain.slack = lerp(slack0, 60, k);
    chain.coiled = clamp(k * 3 - 2, 0, 1);
  }, 'inOut');
  chain.dry = true;
  shoal.gone = true;
  g.drained = true;
  moon.springs.bob.to = 0;
}

// --- there is no water left to lift, so now the child pulls the plug ---
async function pullThePlug(g) {
  const { kit, bus, tide, moon, chain, finger } = g;
  const s = { got: 0, v: 0, tugs: 0, up: 0, gain: 0, droop: 0, clonked: false, creak: 0, before: 0, done: false };
  const wanted = () => clamp(s.got - SLACK, 0, STRETCH);
  const add = up => {
    const old = s.got;
    const ease = s.tugs >= 3 ? 1 : 0.6;
    s.got += s.got < SLACK ? Math.min(up, SLACK - s.got) + Math.max(0, up - (SLACK - s.got)) * ease : up * ease;
    s.got = Math.min(FULL, s.got);
    s.gain += s.got - old;
    s.up += up;
  };
  // Small hands make small tugs: he rounds them up, with a grunt.
  const endTug = () => {
    if (s.up >= 12) {
      s.tugs++;
      if (s.gain < 40) { s.got = Math.min(FULL, s.got + 40 - s.gain); g.sounds.honk(150, 120, 0.12, 0.2); }
    }
    s.up = s.gain = 0;
  };
  finger.use({
    grab: () => { s.droop = 0; s.before = s.got; s.up = s.gain = 0; },
    drag: (p, d) => { if (d.y < 0) { s.droop = 0; add(-d.y); } else if (d.y > 3) { endTug(); if (s.got < FULL) s.droop = 18; } },
    release: () => { endTug(); if (s.got < FULL && s.got > 0) { s.droop = 18; kit.sfx('click', { pitch: 0.4 }); } },
  });
  const pathUp = () => ({ path: [moon.center(), { x: moon.x, y: Math.max(g.L.moon.plugTop, moon.y - 420) }] });
  let sag = 0;
  g.beat = {
    plugFree: true, busy: true, flow: () => 0,
    rumble: () => (s.v > 0 && s.v < STRETCH ? 0.1 + 0.14 * (s.v / STRETCH) : 0),
    limits: () => [-3000, g.L.deep],
    advice: () => (s.got < FULL ? LINES.pull : null),
    next: () => (s.got < FULL ? pathUp() : null),
    nearer: () => s.got > s.before + 2,
    tick: dt => {
      if (s.done) return;
      const goal = wanted();
      s.v = Math.min(goal, s.v + RUBBER * dt);
      sag += (s.droop - sag) * Math.min(1, dt * 24);
      tide.y = g.L.moon.deepY - Math.min(s.got, SLACK) - s.v + sag;
      chain.v = Math.max(0, s.v - (s.v > 0 ? sag * 0.6 : 0));
      chain.slack = 0.35 * (SLACK - Math.min(s.got, SLACK)) + (s.v > 0 ? 0 : sag * 0.6);
      if (!s.clonked && s.got >= SLACK) { s.clonked = true; clonk(g); }
      if (s.v > 0) strain(g, s);
    },
  };
  await g.until(() => s.v >= STRETCH);
  s.done = true;
  g.beat.rumble = () => 0;
  await kit.wait(150);
}
function clonk(g) {
  g.chain.tighten();
  g.kit.sfx('ding', { pitch: 0.5 });
  g.kit.sfx('click');
  g.chain.shake(0.8);
  g.bus.gaze = () => g.moon.center();
}
function strain(g, s) {
  const { kit, bus, moon, chain } = g, k = s.v / STRETCH;
  moon.strainUntil = g.now + 120;
  chain.wobble.x = Math.sin(g.now * 0.09) * 1.2 * k;
  bus.fright = k > 0.5;
  bus.lean = -5 * k;
  bus.seats.forEach(guest => { if (guest) { guest.tilt = -16 * k; guest.stance('lean'); } });
  if (s.v - s.creak > 20) {
    s.creak = s.v;
    kit.sfx('click', { pitch: 0.4 + 0.4 * k });
    kit.sfx('boing', { pitch: 0.5 + 0.7 * k, vol: 0.25 });
  }
}
