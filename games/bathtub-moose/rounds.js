// Rounds 1 to 3: three passengers, three levels of the sea. Up, down, and in between.
import { LINES } from './lines.js';
import { clamp } from './rig.js';

const SLIP = 12; // a lifting finger may slide this far without meaning it
const knockGap = (g, goal) => (Math.abs(g.tide.gapTo(goal, g.sea.y)) < 90 ? 600 : 2400);

// Runs `call` every 2.4 s, and every .6 s when the sea is nearly right: warmer, colder.
export function warmer(g, call) {
  let next = g.now + 1200;
  return () => {
    const goal = g.goal();
    if (!goal || g.now < next) return;
    next = g.now + knockGap(g, goal);
    call();
  };
}

// --- round 1: up to the ledge ---
export async function ledgeRound(g) {
  const { kit, bus, tide } = g, guest = g.guests[0];
  let boarding = false;
  guest.stance('wave');
  const call = warmer(g, () => { guest.hop(0.7); kit.sfx('tap', { pitch: 1.3, vol: 0.4 }); });
  // Dragging the guest is the natural wrong idea: she leans after the finger, toes gripping the edge.
  const lean = p => {
    if (g.finger.hit !== 'guest' || boarding) return;
    guest.tilt = clamp((p.x - guest.at.x) * 0.16, -16, 22);
    guest.stance('lean');
  };
  g.beat = {
    shows: true, asker: guest,
    goal: () => (boarding ? null : g.L.goals.ledge),
    advice: () => (boarding ? null : LINES.ledge),
    next: () => (boarding ? null : g.pull(g.L.goals.ledge.aim)),
    dragged: lean,
    miss: () => overTheEdge(g, guest),
    tick: () => {
      if (boarding) return;
      call();
      guest.gazeX = Math.sign(bus.x - guest.at.x);
      if (!g.finger.on && guest.stands === 'lean' && !guest.teetering) shakesHead(g, guest);
    },
  };
  await g.until(() => tide.pulled >= 30 && g.inside(g.L.goals.ledge));
  boarding = true;
  guest.tilt = 0;
  g.voice.cheer(LINES.first);
  // The Moon is delighted with his work and bobs up a little, so the next pull is a real one.
  // Not once she has begun to pull down: that is the next round's move, and it stays hers.
  const from = tide.y;
  const begunDown = () => tide.y > from + SLIP || (tide.leg.dir > 0 && tide.leg.len > SLIP);
  g.until(() => !g.finger.on).then(() => {
    const aim = g.L.moonAt(g.L.goals.ledge.aim);
    if (tide.y > aim && !begunDown()) tide.drift = aim;
  });
  await g.board(guest, 0);
}
function shakesHead(g, guest) {
  guest.tilt = 0;
  guest.shake();
  guest.stance('up'); // points at the Moon
  g.moon.springs.squash.kick(2);
  g.kit.after(1300, () => { if (guest.place === 'wait') guest.stance('wave'); });
}
function overTheEdge(g, guest) {
  guest.teetering = true;
  guest.tilt = 15;
  guest.stance('lean');
  guest.feel('oh', 1300);
  g.sounds.guest(guest.kind);
  g.bus.bow(-10, -22, -4);
  g.bus.mood('wide', 'oh', 1100);
  g.kit.after(1200, () => { guest.teetering = false; guest.tilt = 0; if (guest.place === 'wait') guest.stance('wave'); g.bus.bow(0, 0, 0); });
}

// --- round 2: down to the floor ---
export async function floorRound(g) {
  const { kit, bus, house, moon, chain } = g, guest = g.guests[1];
  let found = false;
  const call = warmer(g, () => house.knock());
  house.knock(1.2);
  kit.after(260, () => house.knock(1.2));
  kit.after(520, () => house.knock(1.2));
  bus.gaze = () => house.spot();
  g.beat = {
    asker: house,
    goal: () => (found ? null : g.L.goals.floor),
    advice: () => (found ? null : LINES.floor),
    next: () => (found ? null : g.pull(g.L.goals.floor.aim)),
    onEnd: (end, over) => (end === 'low' && !found ? false : g.usualEnd(end, over)), // no jokes about the plug yet
    miss: () => { kit.miss(house); house.bubbles(); peers(g); },
    tick: call,
  };
  await g.until(() => g.sea.y > g.L.goals.floor.min && bus.landed);
  found = true;
  if (!g.finger.on) g.tide.drift = g.L.moonAt(g.L.lo);
  kit.sfx('thud');
  bus.mood('wide', 'oh', 900);
  await kit.wait(220);
  g.voice.cheer(LINES.found(guest.kind));
  await house.flip(guest);
  guest.feel('oh', 500);
  bus.gaze = null;
  await kit.wait(320);
  await g.board(guest, 1);
  // A fair clue: something glints in the pit, and the Moon looks away.
  chain.shine(1100);
  g.sounds.tink(0.2);
  moon.innocent();
}
function peers(g) {
  g.bus.bow(-46, 34, -16);
  g.kit.after(500, () => { g.sounds.honk(150, 110, 0.3); g.bus.rot.kick(40); });
  g.kit.after(1100, () => g.bus.bow(0, 0, 0));
}

// --- round 3, first half: up to the pier ---
export async function deckRound(g) {
  const { kit, bus } = g, guest = g.guests[2];
  let aboard = false;
  bus.ring(3);
  kit.after(350, () => wakeUp(g, guest));
  const call = warmer(g, () => { guest.hop(0.7); g.sounds.guest(guest.kind); });
  g.beat = {
    asker: guest,
    goal: () => (aboard ? null : g.L.goals.deck),
    advice: () => (aboard ? null : LINES.deck(guest.kind)),
    next: () => (aboard ? null : g.pull(g.L.goals.deck.aim)),
    miss: () => { kit.miss(guest); dangles(g, guest); },
    tick: () => {
      if (aboard) return;
      call();
      bus.paddling = 1;
      if (bus.landed) throwSand(g);
    },
  };
  bus.gaze = () => guest.at;
  await g.until(() => g.sea.y < g.L.goals.deck.max);
  aboard = true;
  bus.paddling = 0;
  bus.gaze = null;
  g.voice.tell(LINES.full);
  await g.board(guest, 2, { direct: true });
}
function wakeUp(g, guest) {
  guest.asleep = false;
  guest.hop(1.6);
  guest.feel('oh', 700);
  guest.tilt = 0;
  g.sounds.guest(guest.kind);
  g.kit.after(700, () => { if (guest.place === 'wait') guest.stance('wave'); });
}
function dangles(g, guest) {
  guest.stance('lean');
  guest.tilt = -24;
  g.kit.after(1300, () => { guest.tilt = 0; if (guest.place === 'wait') guest.stance('wave'); });
}
// The brush paddles on dry ground: sand flies, about three times a second.
function throwSand(g) {
  if (g.t < g.sandAt) return;
  g.sandAt = g.t + 0.36;
  const { bus, kit, L } = g, x = bus.x - 150 * bus.scale;
  kit.sfx('shaker', { pitch: 0.5, vol: 0.5 });
  kit.puff(x + g.cam.x, L.floor - 14 + g.cam.y, { n: 4, color: '#E0C79F' });
}

// --- round 3, second half: under the pier, not too high and not too low ---
export async function pierRound(g) {
  const { kit, bus } = g, gap = () => g.L.goals.gap;
  const fits = () => g.sea.y >= gap().min && g.sea.y <= gap().max;
  const s = { sailing: false, showing: true, bonkedAt: null, done: false, stuckSince: null };
  const tooHigh = () => g.sea.y < gap().min, onSand = () => g.sea.y > gap().max;
  g.beat = {
    asker: bus,
    goal: () => (s.done || s.showing || (s.sailing && fits()) ? null : gap()),
    limits: () => (s.sailing ? [gap().min, g.L.lo] : [g.L.hi, g.L.lo]),
    advice: () => {
      if (s.done || s.bonkedAt === null || g.now - s.bonkedAt < 1000) return null;
      return tooHigh() ? LINES.tooTall : onSand() ? LINES.aground : null;
    },
    next: () => (s.done || s.showing || (s.sailing && fits()) ? null : g.pull(gap().aim)),
    onEnd: (end, over) => (s.sailing && end === 'top' ? squeeze(g) : g.usualEnd(end, over)),
    miss: () => { if (onSand()) kit.miss(bus); },
    sailing: () => s.sailing,
    hopHeight: () => (s.sailing ? 0 : 60),
  };
  bus.shake ||= () => bus.rot.kick(80);

  await kit.wait(600);
  while (!fits()) {
    if (tooHigh() && !bus.landed) {
      s.showing = s.bonkedAt === null;
      await charge(g, s, fits);
      if (fits()) break;
      s.showing = false;
    }
    s.showing = false;
    const again = g.now + 4000;
    await g.until(() => fits() || (g.now > again && tooHigh()) || sandy(g, onSand));
  }
  s.showing = false;
  s.sailing = true;
  await sail(g, fits, onSand);
  s.sailing = false;
  s.done = true;
  bus.duck(false);
  bus.hideAll(false);
  bus.squash.kick(3);
  bus.ring(2);
  g.sounds.mwup({ delighted: true });
  g.voice.cheer(LINES.between);
  await kit.wait(450);
}
function sandy(g, onSand) {
  g.bus.paddling = onSand() ? 1 : 0;
  if (onSand()) throwSand(g);
  return false;
}
function squeeze(g) {
  g.moon.strainUntil = g.now + 500;
  g.bus.squash.kick(-1.5);
  g.kit.sfx('squeak', { pitch: 0.5, vol: 0.6 });
  return true;
}

// Captain Moose runs at the gap without looking up. BONK. Then he shows the answer himself.
async function charge(g, s, fits) {
  const { kit, bus } = g, tub = () => g.L.tub, high = g.sea.y < tub().bonkSwap;
  bus.lean = -12;
  bus.fright = true;
  bus.squash.to = 0.94;
  bus.paddling = 1;
  for (let i = 0; i < 4; i++) kit.after(i * 110, () => kit.sfx('shaker', { pitch: 0.7 + i * 0.15 }));
  await bus.drive(high && tub().windupHigh ? 'windupHigh' : 'windup', 500);
  bus.lean = 0;
  bus.squash.to = 1;
  bus.squash.kick(3);
  if (fits()) { bus.fright = false; return; }
  bus.head.rot.kick(140);
  await bus.drive(g.sea.y < tub().bonkSwap ? 'bonkRim' : 'bonkCap', 180, 'in');
  bus.fright = false;
  bus.paddling = 0;
  if (fits()) return;
  bonk(g, high);
  s.bonkedAt = g.now;
  s.showing = false; // from here on she may help him, even while he is still pointing
  g.voice.drop(LINES.full);
  await bus.drive('home', 420, 'back');
  await kit.wait(260);
  await showTheWay(g, () => fits() && Math.abs(g.sea.v) < 150);
}
function bonk(g, high) {
  const { bus, kit, L } = g, x = L.pier.left + g.cam.x, y = high ? bus.y - 50 * bus.scale : bus.y - 190 * bus.scale;
  g.sounds.tok();
  kit.puff(x, y, { n: 6, color: '#ffffff' });
  bus.swing.kick(420);
  bus.rot.kick(-120);
  bus.head.rot.kick(-190);
  bus.capFlies(0.8);
  bus.mood('dizzy', 'oh', 900);
  bus.dizzyUntil = g.now + 1100;
  bus.seats.forEach(guest => { guest?.feel('oh', 800); guest?.springs.lean.kick(160); });
  g.el('pier-deck').animate?.([{ transform: 'translate(5px,0)' }, { transform: 'translate(-3px,0)' }, { transform: 'none' }], 200);
}
// A child who already has the sea right need not wait for the end of the lesson.
async function showTheWay(g, understood) {
  const { bus, kit } = g;
  const pause = ms => { const end = g.now + ms; return g.until(() => understood() || g.now >= end); };
  bus.gaze = () => ({ x: g.L.pier.right, y: g.L.pier.under + 60 });
  bus.bow(20, 62, 16); // bends down and peers under the logs
  bus.brow.to = -8;
  await pause(620);
  bus.bow(0, 112, 0); // ducks behind the rim
  kit.sfx('drop', { pitch: 1.2 });
  await pause(420);
  bus.bow(0, 0, 0);
  kit.sfx('pop', { pitch: 0.9 });
  bus.brow.to = 0;
  if (!understood()) {
    bus.point(true);
    g.sounds.mwup();
    kit.tween(850, k => { bus.wag = Math.sin(k * Math.PI * 4) * 13; }, 'linear');
    await pause(850);
    bus.point(false);
  }
  bus.gaze = null;
}

// Three seconds under the logs, everybody ducked. Only the right level moves him on.
async function sail(g, fits, onSand) {
  const { kit, bus } = g;
  g.voice.drop(LINES.full);
  g.voice.chat(LINES.duck);
  bus.duck(true);
  bus.hideAll(true);
  bus.fright = false;
  bus.lean = 0;
  bus.squash.to = 1;
  bus.gaze = null;
  const from = bus.x, washFrom = g.floaters.map(f => f.washed);
  bus.leg = { from, to: 'dock', k: 0 };
  const { leg } = bus;
  let started = 0;
  kit.after(900, () => { g.sounds.bell(1); kit.after(420, () => kit.note('E6', { ms: 180, vol: 0.14 })); });
  await new Promise(resolve => {
    const stop = kit.frame(ms => {
      started += ms;
      const strain = g.finger.on && g.tide.over < 0, high = g.sea.y < g.L.goals.gap.min;
      const speed = started < 420 ? 0 : onSand() ? 0 : strain || high ? 0.5 : 1;
      leg.k = clamp(leg.k + (ms / 3000) * speed, 0, 1);
      bus.squash.to = strain ? 0.92 : 1;
      bus.paddling = 1;
      sandy(g, onSand);
      g.floaters.forEach((f, i) => { f.washed = Math.max(f.washed, washFrom[i], clamp(leg.k * 1.7 - i * 0.12, 0, 1)); });
      if (leg.k >= 1) { stop(); resolve(); }
    });
  });
  bus.paddling = 0;
  bus.squash.to = 1;
}
