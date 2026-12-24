// Finale, part two: the ring, the goose V, Maureen's big breath, and what the geese have to say about it.
import { paperBeak, RECRUITS } from './art-recruits.js';
import { Member } from './members.js';
import { lerp } from './rig.js';
import { LINES } from './voice.js';

const BREATH = { steps: 6, alone: 550, atLeast: 600, atMost: 4000 };
const FULL_COW = 1.5;
const MOOS = { tall: 1.5, round: 1.875, tiny: 2.25 };

export async function closeTheRing(sky) {
  const { kit, gerda, flock, cloud, sounds, layers, formations, air, tricks } = sky;
  tricks.whipQuietUntil = Infinity;
  // The three geese hop onto the end of the line, the tiny one last.
  const geese = cloud.geese.map(g => {
    const p = g.at();
    const m = new Member(sky, g.kind, { ...p, layer: layers.members });
    m.size = g.size * cloud.size;
    g.sprite.remove();
    return m;
  });
  cloud.geese.length = 0;
  const seats = geese.map(m => {
    const seat = flock.rope.addSeat();
    Object.assign(seat, { x: m.x, y: m.y, px: m.x, py: m.y });
    flock.seat(m, seat);
    return seat;
  });
  sounds.event(() => kit.sfx('sparkle'));
  formations.ring(2000);
  seats.forEach((s, i) => kit.after(i * 130, () => { s.member.honk({ picture: false }); s.member.sprite.pop(); }));
  whirlAway(sky);

  const first = flock.members.slice(0, 5);
  gerda.honk();
  for (const m of first) {
    await kit.wait(260);
    m.honk();
  }
  await kit.wait(700);
  formations.vee();
  sounds.event(() => kit.sfx('whoosh', { pitch: 1.1 }));
  air.feathers(gerda, 4);
  await kit.wait(1000);
}

async function whirlAway({ kit, cloud, air }) {
  await kit.wait(250);
  const { sprite } = cloud;
  const size = cloud.size;
  cloud.gone = true;
  kit.puff(cloud.x, cloud.y, { n: 16 });
  air.feathers(cloud, 5);
  await kit.tween(1100, k => sprite.set({ rot: -540 * k, scale: Math.max(0.01, size * (1 - k)), opacity: 1 - k * 0.6 }), 'in');
  kit.puff(cloud.x, cloud.y, { n: 12 });
  sprite.remove();
}

// She takes a breath, and the child sets it off. Every touch and every bit of movement blows her up one step.
export async function bigBreath(sky) {
  const { kit, flock, hand, maureen, sounds, gerda } = sky;
  sounds.quiet = true;
  gerda.lookAt(() => maureen, BREATH.atMost + 500);
  flock.facing = m => (m === maureen ? { x: m.x + 200, y: m.y } : maureen);
  sky.nextMove = () => ({ tap: { x: maureen.x, y: maureen.y } });
  const began = sky.now;
  let step = 0;
  let stepAt = began;
  let off = false;

  const swell = () => {
    if (step >= BREATH.steps) return;
    step++;
    stepAt = sky.now;
    sounds.solo(() => sounds.breath(step));
    const from = maureen.size;
    const to = lerp(1, FULL_COW, step / BREATH.steps);
    kit.tween(260, k => { maureen.size = lerp(from, to, k); maureen.cheeks = step / BREATH.steps; }, 'back');
    maureen.sprite.pop();
  };
  maureen.look = 'shut';
  swell();
  const touches = hand.onTouch(() => { if (sky.now - began > BREATH.atLeast) off = true; });
  const lifts = hand.onLift(() => { if (sky.now - began > BREATH.atLeast) off = true; });
  const efforts = hand.onEffort(() => { if (!off) swell(); });
  const trembling = kit.frame(() => {
    if (sky.now - stepAt > BREATH.alone) swell();
    maureen.tip = step === BREATH.steps ? Math.sin(sky.now / 28) * 2.5 : 0;
  });
  kit.showHint();
  kit.after(2200, () => { if (!off) kit.showHint(); });
  await sky.until(() => off || sky.now - began > BREATH.atMost);
  [touches, lifts, efforts, trembling].forEach(stop => stop());
  sky.nextMove = null;
  maureen.tip = 0;
}

export async function theHonk(sky) {
  const { kit, flock, maureen, sounds, gerda, air, scenery, layers } = sky;
  kit.tween(160, k => { maureen.size = lerp(maureen.size, FULL_COW, k); });
  maureen.cheeks = 0;
  maureen.look = 'open';
  sounds.solo(sounds.bigHonk);
  kit.tween(900, (_, k) => {
    maureen.gape = k < 0.7 ? 1.25 : (1 - k) * 4;
    maureen.squeeze = Math.sin(k * 40) * 0.04 * (1 - k);
  }, 'linear').then(() => { maureen.gape = 0; maureen.squeeze = 0; });
  // Behind her, so that everybody can see who it was.
  air.show(() => ({ x: maureen.x + 30, y: maureen.y - 20 }), { width: 620, spikes: 12, ms: 1200, on: layers.back });
  [0, 180, 360].forEach((d, i) => kit.after(d, () => air.shockwave(maureen, i)));
  scenery.blowClouds(maureen);
  scenery.whirl(3500);
  for (let i = 0; i < 6; i++) air.feathers({ x: maureen.x + kit.rand(-320, 320), y: maureen.y + kit.rand(-220, 220) }, 4);
  gerda.gogglesUp = true;
  gerda.sprite.shake();
  flock.members.forEach(m => m !== maureen && m.sprite.shake());
  flock.rope.seats.forEach(s => {
    if (s.member === maureen) return;
    const away = Math.sign(s.y - maureen.y) || 1;
    flock.rope.push(s, 300, away * 500);
  });
  kit.after(700, () => {
    const from = maureen.size;
    kit.tween(700, k => { maureen.size = lerp(from, 1, k); }, 'elastic');
  });
  const tidyUp = sky.plays % 2 ? beaksFly(sky) : hatDrops(sky);
  await kit.wait(900);
  return tidyUp;
}

// Gag one: the sock (or the pants) lands on Gerda's head like a hat.
function hatDrops(sky) {
  const { kit, flock, gerda } = sky;
  const hat = flock.find('sock') || flock.find('pants');
  hat.away = true;
  const from = { x: hat.x, y: hat.y };
  const onHead = () => ({ x: gerda.x + gerda.facing * 58, y: gerda.y - (hat.name === 'sock' ? 118 : 104) });
  let landed = false;
  kit.tween(750, (_, k) => {
    const to = onHead();
    hat.moveTo(lerp(from.x, to.x, k), lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 190, 16);
    hat.spin = 540 * k;
    hat.size = lerp(0.8, 0.62, k);
  }, 'linear').then(() => {
    hat.spin = hat.name === 'sock' ? 0 : 180;
    landed = true;
    gerda.sprite.squash();
    hat.sprite.squash();
  });
  const follow = kit.frame(dt => { if (landed) hat.moveTo(onHead().x, onHead().y, dt); });
  // Back to its place with a hop and a turn, while that place is on the move.
  return () => {
    follow();
    const start = { x: hat.x, y: hat.y, spin: hat.spin };
    let before = 0;
    kit.tween(750, (_, k) => {
      const e = kit.ease.inOut(k);
      hat.moveTo(lerp(start.x, hat.seat.x, e), lerp(start.y, hat.seat.y, e) - Math.sin(Math.PI * k) * 130, Math.max(1, (k - before) * 750));
      before = k;
      hat.spin = lerp(start.spin, 360, e);
    }, 'linear').then(() => {
      hat.spin = 0;
      hat.away = false;
      hat.sprite.squash();
    });
  };
}

// Gag two: all the paper beaks ping off, and land on the three birds who least need them.
function beaksFly(sky) {
  const { kit, flock, air } = sky;
  const recruits = flock.members.filter(m => m.beakEl && m.name in RECRUITS);
  const geese = ['tall', 'round', 'tiny'].map(flock.find);
  const flying = recruits.map((m, i) => {
    m.loseBeak();
    const goose = geese[i % 3];
    const s = air.add(paperBeak(kit), { x: m.x, y: m.y });
    const from = { x: m.x, y: m.y };
    const pile = Math.floor(i / 3);
    const at = () => ({ x: goose.beak().x - 6 - pile * 8, y: goose.beak().y + 8 - pile * 20 });
    let landed = false;
    kit.tween(700 + i * 60, (_, k) => {
      const to = at();
      s.set({ x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 170, rot: 720 * k, scale: 0.9 });
    }, 'linear').then(() => { landed = true; goose.sprite.squash(); });
    const follow = kit.frame(() => { if (landed) s.set({ ...at(), rot: goose.rot + pile * -12, scale: 0.9 }); });
    return { m, s, follow };
  });
  return () => flying.forEach(({ m, s, follow }, i) => kit.after(i * 60, () => {
    follow();
    s.remove();
    m.dressUp();
  }));
}

// The geese look at each other. Then they say what this flock says.
export async function theAnswer(sky) {
  const { kit, flock, sounds, maureen, gerda, air, answer } = sky;
  const geese = Object.fromEntries(Object.keys(MOOS).map(kind => [kind, flock.find(kind)]));
  flock.facing = m => (m === geese.tall ? geese.round : m === geese.round ? geese.tall : geese.tall);
  await kit.wait(350);
  let ms = 0;
  for (const kind of Object.keys(MOOS)) {
    const goose = geese[kind];
    goose.popUp(500);
    if (kind === 'tiny' && answer) sounds.solo(() => sounds.honkOf(answer));
    else sounds.solo(() => { ms = sounds.moo(MOOS[kind], 0, 0.95); });
    air.show(() => goose.beak(), { width: 116, spikes: 0, ms: 1000, inside: kind === 'tiny' && answer ? tinyPicture(kit, answer) : '' });
    await kit.wait(130);
  }
  await kit.wait(Math.max(ms, 700));
  if (answer) {
    const teacher = flock.find(answer);
    flock.facing = m => (m === teacher ? null : teacher);
    if (!teacher.away) teacher.popUp(900);
    await kit.wait(700);
  }
  sounds.quiet = false;

  // Everybody bursts out laughing.
  flock.facing = () => maureen;
  for (let i = 0; i < 3; i++) {
    flock.members.forEach(m => kit.chance(0.7) && (kit.chance(0.5) ? m.sprite.wiggle() : m.sprite.squash()));
    gerda.sprite.nod();
    sounds.event(() => kit.sfx('giggle', { pitch: 0.7 + 0.2 * i, vol: 0.8 }));
    await kit.wait(330);
  }
  // Goggles down, one look along the line: a perfect flock.
  gerda.gogglesUp = false;
  gerda.lookAt(() => maureen, 900);
  await kit.wait(400);
  gerda.sprite.nod();
  gerda.honk();
}

// What the tiny goose picked up on the way, as a picture in its bubble.
const tinyPicture = (kit, name) => `<g transform="scale(.42)">${RECRUITS[name](kit)}</g>`;

export const sayPunchline = ({ voice, answer }) =>
  voice.say(answer ? LINES.punchlineLater : LINES.punchline);
