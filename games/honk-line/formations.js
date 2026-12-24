// Two shapes the whole flock can take: a ring round the cloud, and a proper goose V. Both follow the finger.
import { along, clamp, distance, lerp, radians } from './rig.js';

const RING = { radius: 250, beside: 52, apart: 32 };
const GROWN = 0.8;
const FOLD = { apart: 35, ms: 450, settle: 200, string: 265 }; // the V becomes a line again, one after the other

export function createFormations(sky) {
  const { kit, places, gerda, flock, hand, maureen } = sky;
  const { rope } = flock;
  const formations = { ring, vee, loose, holding: false };

  const resize = (size, ms = 500) => flock.members.forEach(m => {
    const from = m.size;
    const to = size(m);
    kit.tween(ms, k => { m.size = lerp(from, to, k); }, 'back');
  });

  // The circle turns once round the cloud while it closes.
  function ring(ms) {
    formations.holding = true;
    const { middle } = places.at;
    const start = Math.atan2(gerda.y - middle.y, gerda.x - middle.x);
    const began = sky.now;
    const angle = () => start - 2 * Math.PI * Math.min(1, (sky.now - began) / ms);
    const centre = () => ({ x: places.at.middle.x + (hand.goal.x - places.at.middle.x) * 0.1, y: places.at.middle.y + (hand.goal.y - places.at.middle.y) * 0.1 });
    const at = a => {
      const c = centre();
      return { x: c.x + RING.radius * Math.cos(a), y: c.y + RING.radius * Math.sin(a) };
    };
    const seat = i => at(angle() + radians(RING.beside + RING.apart * (i - 1)));
    gerda.autopilot = () => at(angle() - 0.12);
    rope.guide = i => (i === rope.nodes.length - 1 ? at(angle() - radians(20)) : seat(i));
    flock.strings = () => [[gerda, ...rope.seats, gerda]];
    flock.facing = null;
    resize(m => (m === maureen ? 0.86 : GROWN * m.full));
  }

  // Gerda at the tip, Maureen alone in the centre, everyone else in two arms behind them.
  function vee() {
    formations.holding = true;
    const spotOf = m => {
      if (m === maureen) return { x: -255, y: 0 };
      const i = others().indexOf(m);
      const [x, y] = places.at.vee.arms[Math.min(3, i >> 1)];
      return { x, y: i % 2 ? y : -y };
    };
    gerda.autopilot = null;
    gerda.heading = 1;
    maureen.mostLean = 12;
    hand.limit(places.at.vee);
    rope.guide = (i, node) => {
      if (i === rope.nodes.length - 1) return { x: maureen.seat.x - 90, y: maureen.seat.y + 40 };
      const spot = spotOf(node.member);
      return { x: gerda.x + spot.x, y: gerda.y + spot.y + Math.sin(sky.now / 240) * 6 };
    };
    flock.strings = () => veeStrings([]);
    flock.facing = ahead;
    resize(m => (m === maureen ? 1 : GROWN * m.full));
  }

  const others = () => flock.members.filter(m => m !== maureen);
  const ahead = m => ({ x: m.x + 200, y: m.y });

  // Two arms and Maureen's own string, without those who already hang on the line.
  function veeStrings(line) {
    const arm = side => [gerda, ...others().filter((m, i) => i % 2 === side && !line.includes(m.seat)).map(m => m.seat)];
    const cow = line.includes(maureen.seat) ? [maureen.seat] : [gerda, maureen.seat];
    return [arm(0), arm(1), line.includes(rope.bell) ? [] : [...cow, rope.bell]];
  }

  // Steering is free at once. Behind her the V folds up from the tip backwards, and only when
  // everybody hangs where the wind would have them is the rope let go: from there it can't jerk.
  async function loose() {
    formations.holding = false;
    gerda.autopilot = null;
    gerda.heading = 0;
    hand.limit(null);
    resize(m => m.lineSize);
    const left = rope.nodes.map(n => ({ x: n.x, y: n.y }));
    const began = sky.now;
    const folded = i => clamp((sky.now - began - FOLD.apart * i) / FOLD.ms, 0, 1);
    const line = () => rope.nodes.filter((_, i) => !i || folded(i) > 0);
    let hanging = null;
    let hangingAt = -1;
    rope.guide = i => {
      if (hangingAt !== sky.now) {
        hanging = inTheWind();
        hangingAt = sky.now;
      }
      const k = kit.ease.inOut(folded(i));
      const to = along(hanging, rope.lengthTo(i) * 0.96);
      return { x: lerp(left[i].x, to.x, k), y: lerp(left[i].y, to.y, k) };
    };
    flock.strings = () => [...veeStrings(line()), line()].flatMap(unbroken);
    flock.facing = m => (line().includes(m.seat) ? null : ahead(m));
    await kit.wait(FOLD.apart * rope.nodes.length + FOLD.ms + FOLD.settle);
    maureen.mostLean = 50;
    flock.strings = null;
    flock.facing = null;
    rope.letGo();
  }

  // No string across the sky between two who are still on their way to each other.
  const unbroken = points => points.reduce((pieces, p, i) => {
    if (i && distance(p, points[i - 1]) < FOLD.string) pieces[pieces.length - 1].push(p);
    else pieces.push([p]);
    return pieces;
  }, []);

  // The way a taut line hangs behind Gerda: with the wind, in a widening curl round the middle.
  function inTheWind() {
    const { middle, wind: { a, b } } = places.at;
    const step = 40;
    const points = [{ x: gerda.x, y: gerda.y }];
    let angle = Math.atan2((gerda.y - middle.y) / b, (gerda.x - middle.x) / a);
    let out = Math.max(0.4, Math.hypot((gerda.x - middle.x) / a, (gerda.y - middle.y) / b));
    for (let way = 0; way < 1700; way += step) {
      angle -= step / (out * Math.hypot(a * Math.sin(angle), b * Math.cos(angle)));
      out += (1 - out) * 0.12;
      points.push({ x: middle.x + a * out * Math.cos(angle), y: middle.y + b * out * Math.sin(angle) });
    }
    return points;
  }

  places.onTurn(() => { if (hand.bounds) hand.limit(places.at.vee); });
  return formations;
}
