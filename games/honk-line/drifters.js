// Round 1: lazy drifters. They want to be caught.
import { Member } from './members.js';
import { rollCall } from './rollcall.js';
import { distance, ease, farthest, unit } from './rig.js';
import { LINES } from './voice.js';

const LAZY = 60;
const KEEN = 130;
const ONE_AT_A_TIME = 450; // Gerda takes a proper look at each

// How each one floats along, on top of where it is going.
const STYLE = {
  umbrella: ms => ({ x: Math.sin(ms / 620) * 46, y: Math.abs(Math.cos(ms / 620)) * 34 - 20, tip: Math.cos(ms / 620) * 16 }),
  towel: ms => ({ x: 0, y: Math.sin(ms / 480) * 30, tip: Math.cos(ms / 480) * 8 }),
  book: ms => ({ x: 0, y: -Math.abs(Math.sin(ms / 330)) * 44 + 20, tip: Math.sin(ms / 330) * 7 }),
};

export async function drifters(sky) {
  const { kit, places, gerda, flock, voice, layers } = sky;
  const names = kit.shuffle(['umbrella', 'towel', 'book']);
  let flying = [];
  let joined = 0;
  let signedAt = -ONE_AT_A_TIME;
  let naming = Promise.resolve();

  const waypoint = () => {
    const { left, right, top, bottom } = places.at.drift;
    return { x: kit.rand(left, right), y: kit.rand(top, bottom) };
  };

  function sailIn(name, i) {
    const { view } = kit.stage;
    const at = { x: view.x + view.w + 90 + i * 120, y: places.at.drift.top + 60 + i * 190 };
    const m = new Member(sky, name, { ...at, layer: layers.members });
    // Somewhere the child has to fly to, not right under Gerda's beak.
    const goal = farthest(gerda, Array.from({ length: 12 }, waypoint));
    flying.push({ name, m, at, goal, v: { x: 0, y: 0 }, born: sky.now, arriving: true, phase: kit.rand(0, 5000) });
  }

  function float(d, dt) {
    const age = sky.now - d.born;
    if (d.m.caught) return d.m.draw(dt, sky.now);
    const keen = age > 8000 || distance(d.at, gerda) < 320;
    if (d.arriving && (distance(d.at, d.goal) < 40 || age > 1500)) d.arriving = false;
    if (!d.arriving && distance(d.at, d.goal) < 50) d.goal = waypoint();
    const goal = keen && !d.arriving ? gerda : d.goal;
    const u = unit(d.at, goal);
    const speed = d.arriving ? Math.max(LAZY, u.d * 2.6) : keen ? (age > 8000 ? 200 : KEEN) : LAZY;
    d.v.x = ease(d.v.x, u.x * speed, 5, dt);
    d.v.y = ease(d.v.y, u.y * speed, 5, dt);
    d.at.x += (d.v.x * dt) / 1000;
    d.at.y += (d.v.y * dt) / 1000;
    const style = STYLE[d.name](sky.now + d.phase);
    d.m.moveTo(d.at.x + style.x, d.at.y + style.y, dt);
    d.m.facing = gerda.x > d.m.x ? 1 : -1;
    d.m.tip = style.tip;
    d.m.draw(dt, sky.now);
    const reached = age < 1800 ? distance(gerda, d.m) < sky.REACH : sky.catches(d.m);
    if (d.m.x < places.at.w - 30 && reached && sky.now - signedAt > ONE_AT_A_TIME) sign(d);
    return undefined;
  }

  async function sign(d) {
    d.m.caught = true;
    d.m.tip = 0;
    joined++;
    signedAt = sky.now;
    // No time for a long line when the next one is already on its way to her.
    const next = free().some(o => distance(o.m, gerda) < 360);
    naming = voice.name(joined === 3 || next ? LINES.short[d.name] : LINES.joining[d.name]);
    const done = flock.join(d.m);
    await done;
    flying = flying.filter(f => f !== d);
  }

  const free = () => flying.filter(d => !d.m.caught);
  const stop = kit.frame(dt => flying.forEach(d => { if (!d.m.seat) float(d, dt); }));
  const forgetTurn = places.onTurn(map => flying.forEach(d => { Object.assign(d.at, map(d.at)); d.goal = waypoint(); }));

  sky.nextMove = () => {
    const next = free().sort((a, b) => distance(a.m, gerda) - distance(b.m, gerda))[0];
    if (!next || next.m.x > places.at.w - 40) return null;
    return { drag: [places.fingerFor(gerda), places.fingerFor({ x: next.m.x + next.v.x / 2, y: next.m.y + next.v.y / 2 })] };
  };
  voice.task(LINES.gone);

  sailIn(names[0], 0);
  await sky.until(() => joined === 1 && !flying.length);
  sailIn(names[1], 0);
  sailIn(names[2], 1);
  await sky.until(() => joined === 3 && !flying.length);
  sky.nextMove = null;
  stop();
  forgetTurn();
  await rollCall(sky, { round: 0, naming });
}
