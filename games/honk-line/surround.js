// Finale, part one: three geese stretch out a wing each, and the line has to be laid right round their cloud.
import { ARM_LENGTH, GOOSE } from './art-birds.js';
import { createWill } from './hand.js';
import { distance, ease, lerp, nearest, radians, smoothPath, turnBetween, unit } from './rig.js';
import { LINES } from './voice.js';

const GRAB = { reach: 140, eager: 200, behind: 90, first: 700, next: 900 };
const HELP = { eager: 8000, lasso: 16000 };
// Where each goose stretches to, in degrees round the cloud, and how far out it sits itself.
// The tiny one hangs upside down by its feet.
const SPOTS = {
  tall: { angle: 215, tilt: -8, facing: -1, out: 0.5, size: 0.62 },
  round: { angle: -10, tilt: 6, facing: 1, out: 0.5, size: 0.62 },
  tiny: { angle: 95, tilt: 180, facing: 1, out: 0.38, size: 0.78 },
};

export async function surround(sky) {
  const { kit, places, gerda, flock, maureen, hand, voice, sounds, air, cloud, layers } = sky;
  const { rope } = flock;
  const will = createWill(hand);
  const ring = kit.stage.add('', { opacity: 0, parent: layers.back });
  const began = sky.now;
  let lastGrab = began;
  let lastTug = 0;
  const push = { x: 0, y: 0, tx: 0, ty: 0 };
  const held = []; // in the order they grabbed

  const drawRing = () => {
    const { a, b } = places.at.lap;
    ring.art(`<ellipse rx="${a}" ry="${b}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 33"/>`);
    ring.set(places.at.middle);
  };
  drawRing();
  ring.to({ opacity: 0.8 }, 500);

  const centre = () => ({ x: cloud.x, y: cloud.y });
  const geese = cloud.geese.map(g => {
    const spot = SPOTS[g.kind];
    const from = { x: g.x, y: g.y, size: g.size };
    const goose = { g, spot, held: false, tip: () => places.ring(places.at.reach, spot.angle, centre()) };
    const settle = k => {
      const { a, b } = places.at.reach;
      const out = spot.out / cloud.size;
      g.x = lerp(from.x, a * Math.cos(radians(spot.angle)) * out, k);
      g.y = lerp(from.y, b * Math.sin(radians(spot.angle)) * out, k);
      g.size = lerp(from.size, spot.size, k);
    };
    goose.settle = () => settle(1);
    kit.tween(500, settle, 'back');
    kit.tween(500, k => { g.tilt = spot.tilt * k; });
    g.facing = spot.facing;
    g.reach = t => reachOut(goose, t);
    return goose;
  });
  cloud.geese.forEach((g, i) => kit.after(150 + i * 160, () => g.honk()));

  // As far as the wing goes, and a bit further.
  function reachOut({ g, spot, held: caught }, t) {
    const { a, b } = places.at.reach;
    const tip = { x: a * Math.cos(radians(spot.angle)), y: b * Math.sin(radians(spot.angle)) };
    const length = Math.hypot(tip.x, tip.y) * (1 - spot.out);
    const size = g.size * GOOSE[g.kind].size * cloud.size;
    const strain = caught ? 0 : Math.sin(t / 90 + spot.angle) * 0.05;
    const grown = Math.min(1, (sky.now - began) / 600);
    const angle = (Math.atan2(tip.y, tip.x) * 180) / Math.PI - spot.tilt;
    const waggle = caught ? 0 : Math.sin(t / 110 + spot.angle) * (eager(g) ? 16 : 4);
    return { rot: (spot.facing > 0 ? angle : 180 - angle) + waggle, sx: (length / (ARM_LENGTH * size)) * (0.4 + 0.6 * grown + strain) };
  }

  const free = () => geese.filter(o => !o.held);
  const waiting = () => sky.now - lastGrab;
  const eager = g => waiting() > HELP.eager && nearest(gerda, free().map(o => ({ ...o.tip(), g: o.g })))?.g === g;

  // The way the line takes once it is hooked: from Gerda through the wings, bending round the cloud,
  // and from the first goose on along the dotted ring with the wind.
  let track = null;
  function layTrack() {
    if (!held.length) return null;
    const newestFirst = [...held].reverse();
    const points = [{ x: gerda.x, y: gerda.y }, newestFirst[0].tip()];
    newestFirst.slice(1).forEach((o, i) => {
      const from = radians(newestFirst[i].spot.angle);
      const turn = turnBetween(from, radians(o.spot.angle));
      for (let n = 1; n <= 8; n++) points.push(places.ring(places.at.reach, ((from + (turn * n) / 8) * 180) / Math.PI, centre()));
    });
    const angle = newestFirst[newestFirst.length - 1].spot.angle;
    const hooked = lengthOf(points);
    for (let n = 1; n <= 30; n++) points.push(places.ring(places.at.lap, angle - n * 8));
    return { points, hooked };
  }
  const lengthOf = points => points.reduce((sum, p, i) => (i ? sum + distance(p, points[i - 1]) : 0), 0);
  function along(points, way) {
    let left = way;
    for (let i = 1; i < points.length; i++) {
      const d = distance(points[i], points[i - 1]);
      if (left <= d) {
        const k = left / (d || 1);
        return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * k, y: points[i - 1].y + (points[i].y - points[i - 1].y) * k };
      }
      left -= d;
    }
    return points[points.length - 1];
  }
  const hookUp = () => {
    track = layTrack();
    if (!track) return;
    const own = rope.lengthTo(rope.nodes.length - 2);
    const stretch = Math.max(1, track.hooked / own);
    const spots = rope.nodes.map((_, i) => along(track.points, rope.lengthTo(i) * stretch));
    rope.guide = i => spots[i] || spots[spots.length - 1];
  };

  // Points of the line that a goose may grab: everything far enough behind Gerda.
  function grabbable() {
    const path = track ? track.points : [gerda, ...rope.seats];
    const list = [];
    let way = 0;
    for (let i = 1; i < path.length; i++) {
      const d = distance(path[i], path[i - 1]);
      for (let n = 1; n <= 6; n++) {
        if (way + (d * n) / 6 >= GRAB.behind) list.push({ x: path[i - 1].x + ((path[i].x - path[i - 1].x) * n) / 6, y: path[i - 1].y + ((path[i].y - path[i - 1].y) * n) / 6 });
      }
      way += d;
    }
    return list;
  }

  function lookForGrabs() {
    if (waiting() < (held.length ? GRAB.next : GRAB.first)) return;
    const lasso = waiting() > HELP.lasso;
    if (!will.fresh && !lasso) return;
    const line = grabbable();
    let best = null;
    for (const o of free()) {
      const tip = o.tip();
      const p = nearest(tip, line);
      const d = p ? distance(p, tip) : Infinity;
      const reach = lasso ? Infinity : eager(o.g) ? GRAB.eager : GRAB.reach;
      if (d < reach && (!best || d < best.d)) best = { o, d, p };
    }
    if (!best) return;
    will.spend();
    if (best.d > GRAB.eager) throwScarf(best);
    grab(best.o);
  }

  const throwScarf = ({ o, p }) => {
    const scarf = air.add(`<path d="${smoothPath([o.tip(), { x: (o.tip().x + p.x) / 2, y: (o.tip().y + p.y) / 2 - 60 }, p])}" fill="none" stroke="${kit.color.sun.base}" stroke-width="12" stroke-linecap="round"/>`, {});
    scarf.to({ opacity: 0 }, 700, 'in').then(() => scarf.remove());
    sounds.event(() => kit.sfx('whoosh'));
  };

  function grab(o) {
    o.held = true;
    held.push(o);
    lastGrab = sky.now;
    const tip = o.tip();
    sounds.event(() => kit.sfx('grab', { pitch: 0.9 + held.length * 0.15 }));
    kit.note(['C5', 'E5', 'G5'][held.length - 1], { vol: 0.4 });
    o.g.honk({ width: 130 });
    kit.sparkle(tip.x, tip.y, { n: 10 });
    kit.ring(tip.x, tip.y, { color: kit.color.sun.base });
    cloud.sprite.squash();
    const u = unit(cloud, tip);
    push.x += u.x * 26;
    push.y += u.y * 26;
    // Whoever is nearest feels the tug.
    nearest(tip, flock.members)?.sprite.squash();
    hookUp();
  }

  // Her own wings still push the cloud; Maureen's pull it back.
  function tugOfWar(dt) {
    const d = distance(gerda, cloud);
    if (d < 220 && sky.now - lastTug > 1200) {
      lastTug = sky.now;
      const u = unit(gerda, cloud);
      const strength = 40 * (1 - held.length / 3);
      push.tx = u.x * strength;
      push.ty = u.y * strength;
      air.gust(() => gerda, () => cloud, { n: 2, ms: 420, size: 0.8 });
      sounds.event(() => kit.sfx('whoosh', { vol: 0.4 }));
      kit.after(480, () => {
        push.tx = 0;
        push.ty = 0;
        air.gust(() => cloud, () => maureen, { n: 2, ms: 480, size: 0.8 });
      });
    }
    push.x = ease(push.x, push.tx, 7, dt);
    push.y = ease(push.y, push.ty, 7, dt);
    cloud.x = places.at.middle.x + push.x;
    cloud.y = places.at.middle.y + push.y;
  }

  let nagAt = 0;
  const stop = kit.frame(dt => {
    ring.find('ellipse').setAttribute('stroke-dashoffset', (sky.now / 22).toFixed(1));
    tugOfWar(dt);
    hookUp();
    lookForGrabs();
    if (waiting() > HELP.eager && sky.now - nagAt > 2600 && free().length) {
      nagAt = sky.now;
      free().find(o => eager(o.g))?.g.honk();
    }
  });
  const forgetTurn = places.onTurn(() => {
    drawRing();
    geese.forEach(o => o.settle());
  });
  // Even now she looks just past them.
  gerda.lookAt(() => ({ x: places.at.w - gerda.x, y: gerda.y + 200 }), 1800);

  sky.nextMove = () => {
    if (!free().length) return null;
    const { middle, lap } = places.at;
    const here = Math.atan2((gerda.y - middle.y) / lap.b, (gerda.x - middle.x) / lap.a);
    const turns = free().map(o => turnBetween(here, radians(o.spot.angle)));
    const turn = turns.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
    const total = turn + Math.sign(turn || 1) * radians(45);
    const n = Math.max(2, Math.ceil(Math.abs(total) / radians(15)));
    return { path: [places.fingerFor(gerda), ...Array.from({ length: n + 1 }, (_, i) => {
      const p = places.ring(lap, ((here + (total * i) / n) * 180) / Math.PI);
      return { x: p.x, y: Math.min(p.y, places.at.h - 20) };
    })] };
  };
  voice.task(LINES.surround, () => held.length > 1);

  await sky.until(() => held.length === 3);
  sky.nextMove = null;
  await kit.wait(260);
  stop();
  forgetTurn();
  ring.to({ opacity: 0 }, 400).then(() => ring.remove());
}
