// After a rescue the Mud tries something on. It is never a boot.
import { mudFoot } from './art-mud.js';
import { THINGS, ON_FOOT, ON_HEAD } from './art-things.js';
import { carry } from './carry.js';
import { clamp, lerp, smooth } from './layout.js';
import { LINES } from './lines.js';
import { move, put, show } from './shapes.js';

const WAITS = 3500;            // ms without a finger, and the guest throws it himself
const STAYS = 3000;            // and as long after the last throw
const PLAYS = { 0: 7000, 2: 5000 };    // after that a game of catch ends with the next landing
const RESTS = 1000;            // the thing sits still for this long before a foot throws it by itself
const KICKS = 3;               // round 2: the foot juggles, and with the last kick somebody gets it
const HIDDEN = 250;            // how far below the lip a foot waits

// One bare foot (or a pair of them) that can come up out of the lip.
export class BareFoot {
  constructor(world, side = 0) {
    Object.assign(this, { world, side, up: 0, rot: 0, wiggle: 0, stretch: 0, hop: 0 });
    this.s = world.kit.stage.add(`<g class="flip">${mudFoot()}</g><g class="wear"></g>`, { parent: world.layers.well, y: 3000 });
    this.toes = this.s.findAll('.toe');
    this.wear = this.s.find('.wear');
    if (side > 0) this.s.find('.flip').setAttribute('transform', 'scale(-1 1)');
  }
  place(L) { return this.side ? { x: L.cx + this.side * L.feet.dx, y: L.feet.y, k: L.feet.k } : L.foot; }
  draw(now) {
    const p = this.place(this.world.L);
    const breath = Math.sin(now / 500 + this.side) * 0.015;
    Object.assign(this.s, { x: p.x, y: p.y + (1 - this.up) * HIDDEN * p.k - this.hop });
    put(this.s.el, 'transform', `translate(${p.x.toFixed(1)} ${this.s.y.toFixed(1)}) rotate(${(this.rot + this.side * 6).toFixed(1)}) scale(${(p.k * (1 - breath)).toFixed(3)} ${(p.k * (1 + breath + this.stretch)).toFixed(3)})`);
    show(this.s.el, this.up > 0.01);
    this.toes.forEach((el, i) => move(el, 0, Math.sin(now / 90 + i * 0.9) * 7 * this.wiggle, 0, 1));
  }
  remove() { this.s.remove(); }
}

// The bare foot comes up and wants something. The guest holds up what was lying in the mud, the child brings it.
// round 0: it tries the thing on. 1: it juggles with it. 2: two feet come up, already shoving
// each other; whichever is nearer gets it, the other one grabs it, they tug at it, and then they share it.
export async function tryOn(world, thing, guest, round) {
  const { kit, mud, sounds, talk, drops } = world;
  const two = round === 2, juggles = round === 1;
  const feet = two ? [new BareFoot(world, -1), new BareFoot(world, 1)] : [new BareFoot(world)];
  let foot = feet[0];            // the one that gets it
  const isFoot = who => feet.includes(who);
  const stop = world.paint((dt, now) => feet.forEach(f => {
    f.draw(now);
    f.wiggle = Math.max(0.25, f.wiggle - dt / 900);
  }));
  mud.noPillar();
  mud.mood = 'up';
  mud.width = two ? 1.05 : 0.95;

  const on = ON_FOOT[thing], size = on.k || 1, held = guest.k * 1.25;
  const item = kit.stage.add(THINGS[thing](), { parent: world.layers.top, y: 3000 });
  guest.wear(null);
  guest.squash = -0.1;
  feet.forEach((f, i) => kit.after(i * 140, () => { f.wiggle = 1.4; sounds.bloop(1 + i * 0.2); kit.tween(460, k => { f.up = k; }, 'back'); }));
  // the voice button knows what the foot wants, but only the first foot says so
  if (!round) talk.task(LINES.footOne); else kit.instruction(LINES.footOne, { silent: true });
  const since = kit.now();
  // Two feet and one thing: they shove each other while they wait, and crane after it once it is in the hand.
  let shoves = 0, wantedAt = since;
  function want(where, x, k, now) {
    const near = f => Math.abs(f.place(world.L).x - x);
    if (where === 'hand') foot = feet.reduce((a, b) => (near(b) < near(a) ? b : a));
    const beat = (now - since) / 260, shove = where === 'held' ? Math.sin(beat * Math.PI) * 12 : 0;
    if (where === 'held' && feet[1].up > 0.9 && Math.floor(beat) > shoves) { shoves = Math.floor(beat); if (shoves % 2) { sounds.hop(0.1 + 0.3 * (shoves % 4 > 1)); mud.jolt(0.5); } }
    const ease = Math.exp((wantedAt - now) / 90);
    wantedAt = now;
    for (const f of feet) {
      const lean = where === 'held' ? -f.side * 7 + shove : clamp((x - f.place(world.L).x) * 0.06, -13, 13);
      f.wiggle = Math.max(f.wiggle, 1);
      f.rot = where === 'fly' ? f.rot * (1 - k) : lerp(lean, f.rot, ease);
    }
  }

  await carry(world, {
    wait: WAITS,
    ready: () => feet.every(f => f.up > 0.9),
    goal: () => { const p = foot.place(world.L); return { x: p.x + on.x * p.k, y: p.y + on.y * p.k }; },
    from(now) {
      const h = guest.headTop();
      return { x: h.x, y: h.y - (20 + 26 * Math.abs(Math.sin(now / 190))) * clamp((now - since) / 300) };
    },
    draw({ where, x, y, vx, k, now }) {
      if (where !== 'fly') { foot.wiggle = Math.max(foot.wiggle, 1); guest.wave = 1; }
      if (two) want(where, x, k, now);
      const turn = where === 'held' ? Math.sin(now / 190) * 9 : where === 'hand' ? clamp(vx * 1.2, -26, 26) : (360 + on.rot) * k;
      item.set({ x, y, rot: turn, scale: where === 'fly' ? lerp(held, size * foot.place(world.L).k, k) : where === 'hand' ? Math.max(held, 0.8) : held });
    },
  });

  // and there it sits; the second foot is the mirror picture of the first
  const X = f => (f.side > 0 ? -1 : 1) * on.x, turned = f => (f.side > 0 ? -1 : 1) * on.rot;
  for (const f of feet) {
    f.wear.innerHTML = `<g transform="translate(${X(f)} ${on.y}) rotate(${turned(f)}) scale(${size})"><g class="thing">${THINGS[thing]()}</g></g>`;
    show(f.wear, f === foot);
  }
  foot.wiggle = 1.5;
  foot.stretch = -0.16;
  mud.lookAt = { x: world.L.cx, y: world.L.S - 260 };
  mud.jolt(1.2);
  drops.burst(world.L.cx, world.L.S - 10, { n: 6, speed: 330 });
  sounds.trick[thing]();
  talk.later(LINES.notABoot[thing]);
  feet.forEach(f => { f.rot = 0; });
  const other = feet.find(f => f !== foot);

  // Now it is a game of catch. Every touch throws the thing to whoever is nearest to the finger, a guest or the
  // foot; and whoever is touched while he has it throws it on. On the foot it does its trick each time.
  // In round 3 the feet show how it goes: the other one snatches it.
  // In round 2 the foot juggles instead: every touch is a kick, each one higher, the last one on to the guest's head.
  const everybody = [...feet, ...world.resting.keys()], friends = everybody.length - feet.length;
  const spot = who => {
    if (isFoot(who)) { const p = who.place(world.L); return { x: p.x + X(who) * p.k, y: p.y + on.y * p.k, k: size * p.k, rot: turned(who) }; }
    const h = who.headTop();
    return { x: h.x, y: h.y + (30 + ON_HEAD[thing]) * who.k, k: who.k, rot: 0 };
  };
  const middle = who => (isFoot(who) ? { x: spot(who).x, y: who.place(world.L).y - 90 } : { x: who.x, y: Math.min(who.y, kit.stage.h - 20) });
  let shared = null, at = foot, turn = 0, landed = kit.now(), flight = null, falling = false, own = two ? 1 : 0, kicks = 0;
  const began = landed;
  let playedAt = landed;

  const land = who => {
    at = who;
    flight = null;
    landed = kit.now();
    sounds.trick[thing]();
    if (isFoot(who)) {
      who.wiggle = 1.5;
      who.stretch = -0.12;
      mud.jolt(0.8);
      show(who.wear, true);
    } else {
      shed(world, who);
      who.wear(thing);
      who.squash = 0.16;
      world.hopOnGrass(who);
      sounds.giggle(0.8);
    }
  };
  const toss = (to, { high = 190, ms = 480 } = {}) => {
    flight = { from: spot(at), to, t: 0, high, ms };
    if (isFoot(at)) { show(at.wear, false); at.stretch = 0.14; } else { at.wear(null); world.hopOnGrass(at); }
    feet.forEach(f => { f.wiggle = 1.5; });
    kit.sfx('whoosh', { vol: 0.5 });
  };
  const kick = () => {
    kicks++;
    kit.sfx('boing', { pitch: 0.9 + kicks * 0.2, vol: 0.4 });
    mud.jolt(0.6);
    if (kicks === KICKS) sounds.wheee();
    toss(kicks < KICKS ? foot : guest, { high: 170 + 50 * kicks, ms: 500 + 60 * kicks });
  };
  const stopPlay = world.paint((ms, now) => {
    feet.forEach(f => { f.stretch *= Math.exp(-ms / 120); });
    if (flight) {
      const f = flight, g = spot(f.to);
      f.t = clamp(f.t + ms / f.ms);
      const x = lerp(f.from.x, g.x, f.t), y = lerp(f.from.y, g.y, f.t) - Math.sin(Math.PI * f.t) * f.high;
      item.set({ x, y, scale: lerp(f.from.k, g.k, f.t), rot: lerp(f.from.rot, g.rot + 360 * (g.x < f.from.x ? -1 : 1), f.t) });
      mud.lookAt = { x, y };
      if (f.t === 1) land(f.to);
    } else if (isFoot(at) && !falling) {
      TRICK[thing](at.wear.querySelector('.trick'), at.wear.querySelector('.thing'), at, (now - landed) / 1000);
      if (now - landed > RESTS) {
        if (juggles) kick();
        else if (own) { own--; toss(at === foot ? other : foot); }
      }
    }
    if (!shared) show(item.el, !!flight);
  });
  world.setMode({
    answers(pt) {
      own = 0;
      playedAt = kit.now();
      if (flight) { foot.wiggle = 1.5; sounds.blup(1.3); return true; }
      if (juggles) { if (at === foot) kick(); return true; }
      const far = who => { const m = middle(who); return Math.hypot(m.x - pt.x, m.y - pt.y); };
      const nearest = everybody.reduce((a, b) => (far(b) < far(a) ? b : a));
      if (nearest !== at) toss(nearest);
      else toss(isFoot(at) ? everybody[feet.length + (turn++ % friends)] : foot);
      return true;
    },
    next: () => (flight || falling ? null : { tap: middle(isFoot(at) && !juggles ? everybody.at(-1) : foot) }),
  });
  await new Promise(done => {
    const stopWait = kit.frame((dt, now) => {
      if (flight || own || (juggles ? at === foot : now - Math.max(playedAt, landed - (STAYS - RESTS)) < STAYS && now - began < PLAYS[round])) return;
      stopWait();
      done();
    });
  });
  world.setMode(null);
  if (kit.now() - landed < 500) await kit.wait(500);

  // Whoever has it on his head keeps it. From the foot it falls off; but two feet want it back.
  falling = true;
  feet.forEach(f => { f.wiggle = 0; });
  if (two) await share();
  else await fall();
  kit.tween(520, k => feet.forEach(f => { f.up = 1 - smooth(k); }), 'linear').then(() => { stop(); stopPlay(); shared?.(); item.remove(); feet.forEach(f => f.remove()); });
  mud.lookAt = null;

  // It falls off, and the foot sighs.
  async function fall() {
    mud.mood = 'rest';
    kit.sfx('slide', { pitch: 0.5, vol: 0.3 });
    sounds.aah();
    const last = isFoot(at) ? at : foot, hung = last.wear.querySelector('.thing');
    await kit.tween(380, k => {
      move(hung, 90 * k, 330 * k * k - 60 * Math.sin(Math.PI * k), 200 * k, 1);
      last.rot = -7 * k;
    }, 'linear');
    sounds.blup(0.7);
  }

  // Each foot wants it for itself: they lean together and tug, to and fro, wherever it was. Then they put their toes together under it,
  // giggle, and take it down with them.
  async function share() {
    const from = spot(at), far = !isFoot(at);
    let pull = 0, arrived = 0, lean = 0, hop = 0;
    if (far) { at.wear(null); world.hopOnGrass(at); kit.sfx('whoosh', { vol: 0.5 }); } else { show(at.wear, false); kit.sfx('squeak', { pitch: 0.8, vol: 0.5 }); }
    show(item.el, true);
    shared = world.paint((ms, now) => {
      const p = foot.place(world.L), y = p.y + (Math.min(on.y, -186) + 16) * p.k + (1 - foot.up) * HIDDEN * p.k;
      feet.forEach(f => { f.rot = -f.side * 9 * lean + pull * 9; f.hop = 0; });
      item.set({ x: lerp(from.x, world.L.cx + pull * 44 * p.k, arrived), y: lerp(from.y, y, arrived) - hop - (far ? 190 * Math.sin(Math.PI * arrived) : 0), scale: lerp(from.k, size * p.k, arrived), rot: lerp(from.rot, pull * 20, arrived) });
      mud.lookAt = foot.up > 0.9 ? { x: item.x, y: item.y } : null;
    });
    await kit.tween(far ? 480 : 220, k => { arrived = lean = k; }, 'inOut');
    let tugs = 0;
    await kit.tween(900, k => {
      pull = Math.sin(k * Math.PI * 4) * (1 - 0.3 * k);
      if (k * 4 > tugs) { tugs++; sounds.hop(tugs % 2 ? 0.2 : 0.6); mud.jolt(0.6); }
    }, 'linear');
    pull = 0;
    sounds.trick[thing]();
    sounds.giggle(0.8);
    mud.mood = 'shut';
    world.layers.well.artEl.append(item.el);       // from here on it can sink with them
    kit.sparkle(item.x, item.y, { n: 8 });
    feet.forEach(f => { f.wiggle = 2; f.stretch = -0.1; });
    await kit.tween(620, k => { hop = Math.abs(Math.sin(k * Math.PI * 2)) * 26 * (1 - k); }, 'linear');
    sounds.aah();
  }
}

// What somebody already has on his head makes room for the next thing: it hops off into the grass.
function shed(world, guest) {
  const { kit } = world;
  if (!guest.thing) return;
  const h = guest.headTop(), side = h.x < world.L.cx ? -1 : 1;
  const old = kit.stage.add(THINGS[guest.thing](), { parent: world.layers.top, x: h.x, y: h.y, scale: guest.k });
  kit.tween(700, k => old.set({ x: h.x + side * 110 * k, y: h.y - 150 * Math.sin(Math.PI * Math.min(1, k * 1.2)) + (guest.feet.y - h.y) * k * k, rot: side * 300 * k, opacity: clamp(4 - 4 * k) }), 'linear').then(() => old.remove());
}

const TRICK = {
  cup(trick, hung, foot, t) {
    // spins on the big toe like a top
    const k = clamp(1 - t / 0.9);
    move(trick, 0, 0, Math.sin(t * 22) * 9 * k, Math.cos(t * 17 * k) * 0.35 * k + 1 - 0.35 * k, 1);
    move(hung, 0, -30 * Math.sin(Math.PI * clamp(t / 0.35)));
  },
  bucket(trick, hung, foot, t) {
    const k = clamp(t / 0.42);
    move(hung, 0, -86 * Math.sin(Math.PI * k), 10 * Math.sin(Math.PI * k * 2));
    move(trick, 0, 0, 0, 1, k >= 1 ? 1 - 0.12 * Math.max(0, Math.sin(clamp((t - 0.42) / 0.2) * Math.PI)) : 1);
  },
  umbrella(trick, hung, foot, t) {
    // shuts, opens with a foomp, and lifts the foot on tiptoe
    const shut = t < 0.14 ? 1 - t / 0.14 : clamp((t - 0.14) / 0.16);
    const over = 1 + 0.16 * Math.sin(clamp((t - 0.3) / 0.35) * Math.PI);
    put(trick, 'transform', `scale(${(lerp(0.16, 1, shut) * over).toFixed(3)} ${lerp(1.15, 1, shut).toFixed(3)})`);
    foot.hop = 38 * Math.sin(Math.PI * clamp((t - 0.24) / 0.7));
  },
  bell(trick, hung, foot, t) {
    const k = clamp(1 - t / 1.4);
    put(trick, 'transform', `translate(0 -50) rotate(${(Math.sin(t * 13) * 34 * k).toFixed(1)}) translate(0 50)`);
  },
};
