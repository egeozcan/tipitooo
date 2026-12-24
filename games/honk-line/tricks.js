// What the child can do with the line at any moment: loops, whips, high fives, pokes.
import { distance, nearest, roundLoop, turnBetween } from './rig.js';

const LOOP_TURN = (280 * Math.PI) / 180;
const LOOP_FORGIVES = (60 * Math.PI) / 180; // turning back more than this starts the count again
const LOOP_MEMORY = 7000;
const LOOP_REST = 1200;
const WHIP_SPEED = [1300, 1300, 1300, 1300, 1200, 1100, 600, 600, 600, 450]; // by number of members: long lines are lazier
const WHIP_REST = 1500;
const POKE = 90;

export function createTricks(sky) {
  const { kit, gerda, flock, hand, sounds, air } = sky;
  const trail = []; // {ms, x, y, turn}
  let heading = null;
  let loopAt = -LOOP_REST;
  let whipAt = 0;
  let jingleAt = 0;
  let topLast = 0;
  let topBell = 0;

  const tricks = {
    onLoop: null, // (points) => true if handled: the lap of honour has waves of its own
    whipQuietUntil: 0,
    spots: new Set(), // {x, y, poke()}: anything besides the line that answers a finger
  };

  // Called at a steady pace: slow, wobbly and stop-and-go circles count too.
  tricks.watchHeading = ms => {
    // In a ring or a V she flies for the flock, and those turns are not the child's.
    if (sky.formations.holding) {
      trail.length = 0;
      heading = null;
      return;
    }
    while (trail.length && trail[0].ms < ms - LOOP_MEMORY) trail.shift();
    if (gerda.speed < 60) return;
    const now = Math.atan2(gerda.vy, gerda.vx);
    trail.push({ ms, x: gerda.x, y: gerda.y, turn: heading === null ? 0 : turnBetween(heading, now) });
    heading = now;
    if (ms - loopAt < LOOP_REST) return;
    const start = startOfLoop();
    if (start < 0) return;
    loopAt = ms;
    const points = trail.splice(start).filter((_, i) => i % 3 === 0);
    looped(points);
  };

  function startOfLoop() {
    let sum = 0;
    let peak = 0;
    for (let i = trail.length - 1; i >= 0; i--) {
      sum += trail[i].turn;
      if (Math.abs(sum) >= LOOP_TURN) return i;
      if (Math.abs(sum) > Math.abs(peak)) peak = sum;
      else if (Math.abs(peak - sum) > LOOP_FORGIVES) return -1;
    }
    return -1;
  }

  // However clumsy the circle was, what hangs in the air is a proper ring.
  function looped(way) {
    const points = roundLoop(way);
    if (tricks.onLoop?.(points)) return;
    air.ribbon(points);
    gerda.honk({ width: 84 });
    kit.after(110, () => flock.callOut({ gap: 110 }));
  }

  tricks.watchTail = () => {
    topLast = Math.max(topLast, flock.last.speed);
    topBell = Math.max(topBell, flock.bell.speed);
  };

  function whip(ms) {
    const n = flock.members.length;
    const free = !flock.rope.guide && ms > tricks.whipQuietUntil && ms - flock.joinedAt > 1500;
    if (!free || topLast < WHIP_SPEED[Math.min(n, 9)] || ms - whipAt < WHIP_REST) return;
    whipAt = ms;
    const { last } = flock;
    kit.puff(last.x, last.y, { n: 8 });
    sounds.event(() => kit.sfx('slide', { vol: 0.8, pitch: kit.rand(0.95, 1.15) }));
    if (last.member) last.member.somersault();
    else flock.spinBow(last);
  }

  function jingle(ms) {
    if (topBell < (flock.members.length >= 6 ? 500 : 700) || ms - jingleAt < 250) return;
    jingleAt = ms;
    sounds.jingle(0.15);
  }

  // Flying through her own line: both slap wings, once per pass.
  function highFives() {
    flock.members.forEach((m, i) => {
      const d = distance(gerda, m);
      if (d > 110) m.passed = false;
      if (d > 60 || i === 0 || m.passed || flock.rope.guide) return;
      m.passed = true;
      m.sprite.wiggle();
      gerda.sprite.wiggle();
      sounds.event(() => kit.sfx('giggle', { pitch: 1.1, vol: 0.7 }));
      kit.sparkle((m.x + gerda.x) / 2, (m.y + gerda.y) / 2, { n: 6 });
    });
  }

  tricks.frame = ms => {
    whip(ms);
    jingle(ms);
    highFives();
    topLast = 0;
    topBell = 0;
  };

  // Every touch is answered: by whatever is under it, or by the sky itself.
  hand.onTouch(p => {
    const targets = [
      ...flock.members.map(m => ({ x: m.x, y: m.y, poke: () => pokeMember(m) })),
      { x: flock.bell.x, y: flock.bell.y, poke: flock.ringBell },
      ...[...tricks.spots].map(s => ({ ...s.at(), poke: () => s.poke(p) })),
      { x: gerda.x, y: gerda.y, poke: gerda.ruffle },
    ];
    const hit = nearest(p, targets, POKE);
    kit.ring(p.x, p.y);
    if (hit) hit.poke();
    else {
      sounds.touch(() => kit.sfx('whoosh', { vol: 0.6, pitch: kit.rand(0.9, 1.2) }));
      gerda.beat();
    }
  });

  function pokeMember(m) {
    m.honk({ sound: () => sounds.touch(() => sounds.honkOf(m.name)) });
    m.sprite.wiggle();
    gerda.lookAt(() => m, 900);
  }

  return tricks;
}
