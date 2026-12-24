// The line: string, bell, bows and everybody on it, and what they do together.
import { bell as bellArt } from './art-things.js';
import { bow as bowArt } from './art-recruits.js';
import { smoothPath, turnBetween, unit } from './rig.js';
import { Rope } from './rope.js';

export function createFlock(sky, layers) {
  const { kit, places, gerda } = sky;
  const rope = new Rope(gerda, places);
  const string = kit.stage.add('<path class="string" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="string light" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', { parent: layers.string });
  const [dark, light] = string.findAll('.string');
  dark.setAttribute('stroke', kit.color.sun.shade);
  dark.setAttribute('stroke-width', 10);
  light.setAttribute('stroke', kit.color.sun.base);
  light.setAttribute('stroke-width', 6);
  light.setAttribute('transform', 'translate(-1 -1.5)');

  const bell = kit.stage.add(bellArt(kit), { parent: layers.members });
  let bellRing = 0;
  let bellSwing = 0;
  const bows = new Map(); // empty seat -> its bow
  const hangBow = seat => bows.set(seat, kit.stage.add(bowArt(kit, 0.92), { x: seat.x, y: seat.y, parent: layers.string }));
  rope.seats.forEach(hangBow);

  const flock = {
    rope,
    joinedAt: -5000,
    strings: null, // () => lists of points, when a formation wants the string drawn differently
    get members() { return rope.seats.map(s => s.member).filter(Boolean); },
    get last() { return rope.seats[rope.seats.length - 1]; },
    get bell() { return rope.bell; },
    find: name => flock.members.find(m => m.name === name),
  };

  // --- joining and leaving ---

  // Straight into a seat, without ceremony.
  flock.seat = (member, seat = rope.seats.find(s => !s.member && !s.promised) || addSeat()) => {
    seat.member = member;
    member.seat = seat;
    member.size = member.lineSize;
    bows.get(seat)?.remove();
    bows.delete(seat);
    return seat;
  };

  const addSeat = () => {
    const seat = rope.addSeat();
    hangBow(seat);
    return seat;
  };

  flock.release = member => {
    const { seat } = member;
    seat.member = null;
    member.seat = null;
    hangBow(seat);
    bows.get(seat).pop();
  };

  // Gerda takes a good look, honks, and the recruit swoops to its place, which keeps moving meanwhile.
  flock.join = async (member, { inspect = true, swoop = 450, greeting = true } = {}) => {
    member.joining = true;
    flock.joinedAt = sky.now;
    if (inspect) await gerda.inspect(member);
    const seat = rope.seats.find(s => !s.member && !s.promised) || addSeat();
    seat.promised = true;
    const from = { x: member.x, y: member.y, size: member.size };
    let before = 0;
    await kit.tween(swoop, (_, k) => {
      const e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
      member.moveTo(from.x + (seat.x - from.x) * e, from.y + (seat.y - from.y) * e - Math.sin(Math.PI * k) * 110, (k - before) * swoop);
      before = k;
      member.size = from.size + (member.lineSize - from.size) * e;
      member.rot = Math.sin(Math.PI * k) * -26 * member.facing;
    }, 'linear');
    flock.seat(member, seat);
    seat.promised = false;
    member.joining = false;
    flock.joinedAt = sky.now;
    if (!greeting) return;
    member.dressUp();
    sky.sounds.event(() => { kit.sfx('click'); kit.sfx('squeak', { vol: 0.7 }); });
    member.sprite.squash();
    kit.sparkle(member.x, member.y, { n: 8 });
    ripple(seat);
    await kit.wait(200);
    member.honk({ width: 96 });
    await kit.wait(160);
  };

  // --- everybody together ---

  // A small jolt that runs up the string to Gerda.
  function ripple(from, step = 60) {
    const seats = rope.seats;
    const start = from ? seats.indexOf(from) : seats.length - 1;
    for (let i = start; i >= 0; i--) {
      kit.after((start - i) * step, () => {
        const s = seats[i];
        const ahead = i ? seats[i - 1] : gerda;
        const u = unit(s, ahead);
        if (!rope.guide) rope.push(s, s.vx + u.y * 190, s.vy - u.x * 190);
        s.member?.sprite.squash();
        bows.get(s)?.wiggle();
      });
    }
    return start + 1;
  }

  // One after the other calls out. `each(member, i)` replaces the ordinary honk.
  flock.callOut = async ({ gap = 110, backwards = false, each = m => m.honk() } = {}) => {
    const order = backwards ? flock.members.reverse() : flock.members;
    for (const [i, m] of order.entries()) {
      each(m, i);
      await kit.wait(gap);
    }
  };

  // An empty bow at the end of the line somersaults too.
  flock.spinBow = seat => {
    const bow = bows.get(seat);
    kit.tween(620, k => { bow.turned = 360 * k; }, 'inOut').then(() => { bow.turned = 0; });
  };

  // --- the bell ---
  flock.jingle = vol => {
    sky.sounds.jingle(vol);
    kit.ring(bell.x, bell.y, { color: kit.color.sun.light });
  };
  flock.ringBell = () => {
    sky.sounds.touch(() => sky.sounds.jingle(0.4));
    kit.after(130, () => sky.sounds.event(() => sky.sounds.jingle(0.4)));
    kit.sparkle(bell.x, bell.y, { color: kit.color.sun.base, n: 7 });
    kit.tween(560, k => { bellRing = 360 * k; }, 'inOut').then(() => { bellRing = 0; });
    const steps = ripple(null);
    kit.after(steps * 60, () => gerda.lookAt(() => bell, 900));
  };

  // --- frame by frame ---
  // Everybody is hauled backwards, towards the one behind.
  flock.haul = speed => {
    const chain = [gerda, ...rope.nodes.slice(1)];
    const ways = chain.slice(0, -1).map((n, i) => unit(n, chain[i + 1]));
    ways.forEach((u, i) => {
      if (i) rope.push(chain[i], u.x * speed, u.y * speed);
      else gerda.fling(u.x * speed, u.y * speed, 900, 1800);
    });
  };

  const drawString = () => {
    const lists = flock.strings?.() || [[gerda, ...rope.nodes.slice(1)]];
    const d = lists.map(smoothPath).join('');
    dark.setAttribute('d', d);
    light.setAttribute('d', d);
  };

  flock.draw = (dt, t) => {
    drawString();
    rope.seats.forEach((s, i) => {
      const ahead = i ? rope.seats[i - 1] : gerda;
      const m = s.member;
      if (m?.away) m.draw(dt, t);
      else if (m) {
        m.moveTo(s.x, s.y, dt);
        m.faceTowards(flock.facing?.(m) || ahead, dt);
        m.draw(dt, t);
      } else {
        const u = unit(s, ahead);
        const bow = bows.get(s);
        bow?.set({ x: s.x, y: s.y, rot: Math.atan(u.y / (Math.abs(u.x) + 0.4)) * 30 + (bow.turned || 0) });
      }
    });
    const b = rope.bell;
    const u = unit(b, rope.seats[rope.seats.length - 1]);
    const hangs = Math.atan2(u.x, -u.y);
    bellSwing += turnBetween(bellSwing, hangs) * (1 - Math.exp(-0.02 * dt));
    bell.set({ x: b.x, y: b.y, rot: (bellSwing * 180) / Math.PI + bellRing });
  };

  flock.step = ms => rope.step(ms);
  return flock;
}
