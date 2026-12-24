// Two shapes the whole flock can take: a ring round the cloud, and a proper goose V. Both follow the finger.
import { lerp, radians } from './rig.js';

const RING = { radius: 250, beside: 52, apart: 32 };
const GROWN = 0.8;

export function createFormations(sky) {
  const { kit, places, gerda, flock, hand, maureen } = sky;
  const { rope } = flock;

  const resize = (size, ms = 500) => flock.members.forEach(m => {
    const from = m.size;
    const to = size(m);
    kit.tween(ms, k => { m.size = lerp(from, to, k); }, 'back');
  });

  // The circle turns once round the cloud while it closes.
  function ring(ms) {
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
    const others = () => flock.members.filter(m => m !== maureen);
    const arm = side => [gerda, ...others().filter((_, i) => i % 2 === side).map(m => m.seat)];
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
    flock.strings = () => [arm(0), arm(1), [gerda, maureen.seat, rope.bell]];
    flock.facing = m => ({ x: m.x + 200, y: m.y });
    resize(m => (m === maureen ? 1 : GROWN * m.full));
  }

  function loose() {
    gerda.autopilot = null;
    gerda.heading = 0;
    maureen.mostLean = 50;
    hand.limit(null);
    rope.guide = null;
    flock.strings = null;
    flock.facing = null;
    resize(m => m.lineSize);
  }

  places.onTurn(() => { if (hand.bounds) hand.limit(places.at.vee); });
  return { ring, vee, loose };
}
