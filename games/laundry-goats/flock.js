// Three hens sit on the rope like beads. They slide when it dips and fly when it twangs.
import { featherSvg, henDefs, henSvg } from './hen-art.js';
import { clamp, lerp } from './shapes.js';
import { LINES } from './talk.js';

const GRAVITY = 2400;
const CLEAR = 60; // a full launch puts the feet this far above the top of the screen
const GAP = 80; // hens queue this far apart
const need = k => 160 + 80 * k; // the pull that sends the k-th nearest hen off the screen

export function createFlock(world) {
  const { kit, sound } = world;
  const { color, stage } = kit;
  stage.defs(henDefs());
  let flown = false;

  const hens = [color.sand, color.tangerine, color.cocoa].map((coat, i) => {
    const sprite = stage.add(henSvg(kit, coat), { layer: 'back' });
    const parts = Object.fromEntries(['hen', 'plump', 'look', 'awake', 'asleep', 'shock', 'beak', 'gawp', 'legs'].map(c => [c, sprite.find(`.${c}`)]));
    const hen = { i, coat, sprite, parts, wings: sprite.findAll('.wing'), farWing: sprite.find('.far-wing'),
      mode: 'line', s: 0.5, v: 0, facing: i === 2 ? -1 : 1, turn: 0, squash: 1, flap: 0, lookX: 0, lookY: 0, landing: 'proud' };
    kit.tap(sprite, () => touched(hen), { hit: 65 });
    return hen;
  });

  const spot = () => world.layout.hens;
  const homeOf = hen => spot().s[hen.i];

  function face(hen, look) {
    if (hen.look === look) return;
    hen.look = look;
    const { awake, asleep, shock, beak, gawp } = hen.parts;
    const show = (el, on) => el.setAttribute('display', on ? 'inline' : 'none');
    show(awake, !look);
    show(asleep, look === 'asleep');
    show(shock, look === 'shock');
    show(beak, look !== 'shock');
    show(gawp, look === 'shock');
  }

  function touched(hen) {
    if (world.hush) {
      sound.tick();
      hen.lookY = 1;
      return;
    }
    sound.bok({ pitch: 1.15 - hen.i * 0.18 });
    if (hen.mode === 'air') return;
    hen.squash = 0.45;
    face(hen, 'shock');
    kit.after(260, () => {
      if (hen.look === 'shock' && !world.hush) face(hen, null);
      hen.turn = 0;
    });
  }

  // pull: how long the rope was. s: where it was let go. Everybody flies the first time.
  function launch(pull, s, delay) {
    const order = hens.filter(h => h.mode === 'line' || h.mode === 'asleep').sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s));
    const first = !flown;
    flown = true;
    order.forEach((hen, k) => {
      const f = first ? 1 : Math.min(1, pull / need(k));
      kit.after(delay + (first ? 60 * k : 25 * k), () => {
        if (hen.mode === 'line' || hen.mode === 'asleep') shoot(hen, f, Math.max(0, pull - need(k)));
      });
    });
    if (first) world.talk.light(LINES.launch);
  }

  const topRise = hen => world.rope.resting(spot().rope, hen.s).y - stage.view.y + CLEAR;

  // f 1 takes her off the screen; extra makes the flight longer and the landing sillier.
  function shoot(hen, f, extra = 0) {
    const rise = Math.max(24, f * topRise(hen));
    const up = Math.sqrt((2 * rise) / GRAVITY) * 1000;
    const from = { x: hen.sprite.x, y: Math.min(hen.sprite.y, world.rope.resting(spot().rope, hen.s).y) };
    Object.assign(hen, {
      mode: 'air', flight: { t: 0, up, rise, away: Math.min(900, extra * 5), from, big: f > 0.6 },
      s: hen.s, landing: f < 0.6 ? 'proud' : extra > 220 ? 'hanging' : extra > 70 ? 'backwards' : 'proud',
      v: 0, squash: 1.3,
    });
    const free = homeOf(hen) + kit.rand(-0.04, 0.04);
    hen.flight.to = free;
    face(hen, 'shock');
    if (f > 0.3) sound.bok({ pitch: 1.5 + kit.rand(0, 0.3), times: 2 });
    for (let i = 0; i < Math.min(4, extra / 60); i++) feather(hen, i);
  }

  function feather(hen, i) {
    const f = stage.add(featherSvg(hen.coat), { x: hen.sprite.x, y: hen.sprite.y - 60, layer: 'back', scale: 0.9 });
    f.el.setAttribute('pointer-events', 'none');
    f.sway(35, 1300 + i * 150);
    const x = hen.sprite.x + kit.rand(-130, 130);
    f.to({ y: Math.max(stage.view.y + 40, hen.sprite.y - 200 - i * 30) }, 260)
      .then(() => f.to({ x, y: world.layout.solo.y - 60 }, 2600 + i * 200, 'linear'))
      .then(() => f.to({ opacity: 0 }, 400))
      .then(() => f.remove());
  }

  function fly(hen, dt) {
    const { flight } = hen;
    flight.t += dt;
    const { t, up, rise, away, from } = flight;
    const target = world.rope.at(spot().rope, flight.to);
    const total = up * 2 + away;
    const k = clamp(t / total, 0, 1);
    let y;
    if (t < up) y = from.y - rise * (1 - (1 - t / up) ** 2);
    else if (t < up + away) y = from.y - rise;
    else y = from.y - rise + (0.5 * GRAVITY * (t - up - away) ** 2) / 1e6;
    const turns = flight.big ? 1 : 0;
    hen.turn = 360 * turns * k + (hen.landing === 'hanging' ? 180 * k : 0);
    hen.squash = lerp(hen.squash, 1.12, 0.2);
    hen.sprite.set({ x: lerp(from.x, target.x, k), y: Math.min(y, target.y), rot: hen.turn });
    if (t > up + away && y >= target.y) land(hen);
  }

  function land(hen) {
    hen.mode = 'line';
    hen.s = hen.flight.to;
    hen.squash = 0.55;
    world.rope.pluck(spot().rope, hen.s, 26);
    kit.sfx('boing', { vol: 0.2, pitch: 1.5 });
    const { landing } = hen;
    const facing = hen.facing;
    hen.turn = landing === 'hanging' ? 180 : 0;
    if (landing === 'backwards') hen.facing = -facing;
    face(hen, landing === 'proud' ? null : 'shock');
    if (landing !== 'proud') kit.after(landing === 'hanging' ? 1000 : 700, () => {
      if (hen.mode !== 'line') return;
      hen.facing = facing;
      hen.turn = 0;
      hen.squash = 0.6;
      face(hen, null);
      sound.bok({ vol: 0.2 });
    });
  }

  // On the rope: slide towards a dip, queue behind each other, or shuffle back home.
  function balance(hen, dt) {
    const { rope } = world;
    const r = spot().rope;
    const length = rope.length(r);
    const tug = rope.held(r);
    const h = dt / 1000;
    const slope = rope.slope(r, hen.s);
    if (tug && Math.hypot(tug.x, tug.y) > 40) {
      hen.v = clamp(hen.v + 900 * slope * h, -900, 900) * (1 - 0.6 * h);
      hen.s += (hen.v * h) / length;
      keepClear(hen, tug, length);
    } else {
      hen.v = 0;
      const step = (45 * h) / length;
      hen.s += clamp(homeOf(hen) - hen.s, -step, step);
    }
    hen.s = clamp(hen.s, 0.04, 0.96);
    const p = rope.at(r, hen.s);
    const tilt = hen.turn === 180 ? 0 : clamp(Math.atan(rope.slope(r, hen.s)) * 57, -50, 50) * 0.7;
    hen.sprite.set({ x: p.x, y: p.y - (hen.turn === 180 ? -4 : 6), rot: hen.turn + tilt });
    hen.flap = Math.abs(hen.v) > 120 ? 1 : 0;
  }

  // Hens on the same side of the garment line up like beads.
  function keepClear(hen, tug, length) {
    const side = hen.s < tug.s ? -1 : 1;
    const ahead = hens.filter(o => o !== hen && o.mode === 'line' && Math.sign(o.s - tug.s) === side && Math.abs(o.s - tug.s) < Math.abs(hen.s - tug.s)).length;
    const nearest = (70 + ahead * GAP) / length;
    if (Math.abs(hen.s - tug.s) >= nearest) return;
    if (Math.abs(hen.v) > 160) {
      hen.squash = 0.7;
      sound.bok({ vol: 0.16, pitch: 1.3 });
    }
    hen.s = tug.s + side * nearest;
    hen.v = 0;
  }

  function dress(hen, dt, t) {
    const { parts, sprite } = hen;
    hen.squash += (1 - hen.squash) * Math.min(1, dt * 0.009);
    const flying = hen.mode === 'air' || hen.flap || hen.fluster;
    const focus = world.focus;
    const wantX = focus ? clamp((focus.x - sprite.x) / 260, -1, 1) * hen.facing : 0.2 * Math.sin(t / 1700 + hen.i * 2);
    const wantY = focus ? clamp((focus.y - sprite.y) / 260, -1, 1) : 0;
    hen.lookX = lerp(hen.lookX, wantX, Math.min(1, dt * 0.012));
    hen.lookY = lerp(hen.lookY, wantY, Math.min(1, dt * 0.012));
    const breath = hen.mode === 'line' ? 1 + 0.02 * Math.sin(t / 420 + hen.i) : 1;
    const y = hen.squash * breath;
    parts.hen.setAttribute('transform', `scale(${(hen.facing * (2 - y)).toFixed(3)} ${y.toFixed(3)})`);
    parts.look.setAttribute('transform', `translate(${(hen.lookX * 5).toFixed(1)} ${(hen.lookY * 4).toFixed(1)})`);
    const angle = hen.cover ? -118 : flying ? 60 + 55 * Math.sin(t / 26) : 4 * Math.sin(t / 700 + hen.i);
    hen.wings.forEach(w => w.setAttribute('transform', `rotate(${angle.toFixed(1)})`));
    hen.farWing.setAttribute('display', flying || hen.cover ? 'inline' : 'none');
    parts.legs.setAttribute('transform', hen.mode === 'air' ? `translate(0 ${3 + 4 * Math.sin(t / 60)})` : '');
  }

  function step(dt, t) {
    for (const hen of hens) {
      if (hen.mode === 'line' || hen.mode === 'asleep') balance(hen, dt);
      else if (hen.mode === 'air') fly(hen, dt);
      dress(hen, dt, t);
    }
  }

  const free = hen => { hen.mode = 'guest'; hen.flap = 0; hen.v = 0; hen.turn = 0; };

  return {
    hens, step, launch, face,
    shootAll(extra = 0) { hens.forEach((hen, i) => kit.after(i * 50, () => { if (hen.mode !== 'air') { freshStart(hen); shoot(hen, 1, extra); } })); },
    settle() { hens.forEach(hen => { hen.s = homeOf(hen); hen.v = 0; if (hen.mode === 'air') { hen.mode = 'line'; hen.turn = 0; face(hen, null); } }); },
    // Takes a hen off the rope for a scene; the scene moves her sprite from now on.
    borrow(hen) { free(hen); hen.sprite.set({ rot: 0 }); face(hen, null); return hen.sprite; },
    async giveBack(hen) {
      if (hen.mode !== 'guest') return;
      hen.fluster = true;
      const p = world.rope.at(spot().rope, homeOf(hen));
      await hen.sprite.hop(p.x, p.y, 520, 90);
      hen.fluster = false;
      if (hen.mode !== 'guest') return;
      hen.s = homeOf(hen);
      hen.mode = 'line';
      face(hen, null);
    },
  };

  function freshStart(hen) {
    hen.fluster = false;
    hen.sprite.set({ rot: 0 });
    hen.s = homeOf(hen);
  }
}
