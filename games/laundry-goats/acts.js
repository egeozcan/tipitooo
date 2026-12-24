// When nothing of its pattern is left, a goat shows what it has become: a zebra, a ladybird, the night sky or a picnic.
import { teacupSvg } from './hen-art.js';
import { lerp } from './shapes.js';
import { LINES } from './talk.js';

const KEEPS = { stripy: 'mane', spotty: 'feelers', starry: 'moon', checky: 'melon' };

export function createActs(world) {
  const { kit, sound, talk, flock, herd } = world;
  const { stage, color } = kit;
  const night = stage.add(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${color.ink.base}" pointer-events="none"/>`, { opacity: 0 });
  let nightWanted = 0;

  const edge = dir => (dir > 0 ? stage.view.x + stage.view.w + 260 : stage.view.x - 260);
  const slideTo = (goat, x, ms, ease) => {
    const from = goat.off.x;
    return kit.tween(ms, k => { goat.off.x = lerp(from, x() - goat.home.x, k); }, ease);
  };

  function wearKeepsake(goat) {
    kit.sfx('boing', { pitch: 1.3, vol: 0.6 });
    return goat.putOn(KEEPS[goat.pattern]);
  }

  // --- zebra ---
  function gallopOn(goat) {
    goat.gait = { amp: 34, hz: 8, phase: 0 };
    goat.reach(null, { speed: 26 });
    goat.hooves = kit.every(90, () => kit.sfx('drum', { pitch: 1.6, vol: 0.5 }));
  }

  function gallopOff(goat) {
    goat.gait.amp = 0;
    goat.hooves?.();
    goat.hooves = null;
  }

  async function rear(goat, ms = 360) {
    const dir = goat.home.facing;
    goat.pose.tilt.goal = -26 * dir;
    goat.pose.lift.goal = 30;
    goat.legsUp = true;
    goat.call({ pitch: 1.4 });
    await kit.wait(ms);
    goat.pose.tilt.goal = 8 * dir;
    goat.pose.lift.goal = 0;
  }

  async function skid(goat) {
    const dir = goat.home.facing;
    gallopOff(goat);
    goat.pose.tilt.goal = -14 * dir;
    kit.puff(goat.x + 90 * dir, goat.y, { color: color.sand.light });
    kit.sfx('whoosh', { vol: 0.5, pitch: 0.8 });
    await kit.wait(200);
    goat.pose.tilt.goal = 0;
    goat.pose.sx.kick(-3);
  }

  async function zebra(goat) {
    const dir = goat.home.facing;
    world.attention = goat;
    await rear(goat);
    gallopOn(goat);
    await slideTo(goat, () => edge(dir), 540, 'in');
    goat.off.x = edge(-dir) - goat.home.x;
    await slideTo(goat, () => goat.home.x, 620, 'out');
    await skid(goat);
    goat.call();
  }

  // --- ladybird ---
  function takeOff(goat) {
    const wings = goat.putOn('wings');
    goat.buzzing = true;
    sound.buzz(1100);
    goat.pose.wide.goal = 1.15;
    goat.splay = 0.4;
    return wings;
  }

  async function wingsCutOut(goat) {
    goat.buzzing = false;
    goat.pose.lookY.goal = 1;
    goat.stare = true;
    kit.sfx('click', { pitch: 0.7 });
    await kit.wait(220);
    goat.stare = false;
    goat.takeOff('wings');
  }

  function dropDown(goat, ms = 200) {
    const from = goat.pose.lift.value;
    goat.pose.lift.goal = 0;
    return kit.tween(ms, k => goat.pose.lift.jump(from * (1 - k * k)), 'linear').then(() => {
      goat.splay = 0;
      goat.pose.wide.goal = 1;
      goat.pose.sy.kick(-7);
      goat.pose.sx.kick(5);
    });
  }

  async function ladybird(goat) {
    takeOff(goat);
    const from = { ...goat.off };
    await kit.tween(1150, k => {
      const a = k * Math.PI * 2;
      goat.pose.lift.jump(110 * Math.min(1, k * 2.4) + 14 * Math.sin(k * 19));
      goat.off = { x: from.x + 60 * Math.sin(a), y: from.y - 40 * (1 - Math.cos(a)) / 2 };
      goat.pose.tilt.jump(10 * Math.sin(a * 1.5));
    }, 'linear');
    goat.pose.tilt.goal = 0;
    await wingsCutOut(goat);
    await dropDown(goat);
    kit.sfx('thud');
    kit.puff(goat.x, goat.y, { color: color.sand.light });
    world.bump(10);
  }

  // --- night sky ---
  function nightFalls(on, ms = 420) {
    nightWanted = on ? 0.58 : 0;
    return night.to({ opacity: nightWanted }, ms);
  }

  // The stars on the coat rise into the dark and hang there until morning.
  function twinkle(goat, ms = 1500) {
    const { build } = goat;
    ['C6', 'E6', 'G5', 'A5', 'C6', 'D6', 'G6', 'E6'].forEach((note, i) => kit.after(i * 110, async () => {
      const spread = i / 7;
      const from = goat.toStage(lerp(build.left + 26, build.right - 40, ((i * 5) % 8) / 7), lerp(build.top + 22, build.bottom - 34, (i % 3) / 2));
      const to = { x: lerp(0.12, 0.88, spread) * stage.w, y: world.layout.solo.y - 420 - 70 * ((i * 3) % 4) };
      const star = stage.add(kit.art.star(26, color.sun.light, color.sun.base), { ...from, scale: 0.2, layer: 'front' });
      star.el.setAttribute('pointer-events', 'none');
      kit.note(note, { vol: 0.16 });
      await star.to({ ...to, scale: 1, rot: 72 }, 460, 'out');
      star.sway(18, 700 + i * 40);
      await kit.wait(ms - i * 110 - 460);
      await star.to({ scale: 0 }, 180, 'in');
      star.remove();
    }));
  }

  function hensNodOff() {
    flock.hens.forEach((hen, i) => kit.after(i * 120, () => {
      if (hen.mode === 'air') return;
      flock.face(hen, 'asleep');
      hen.squash = 0.8;
    }));
  }

  const hensWake = () => flock.hens.forEach(hen => { if (hen.mode !== 'air') flock.face(hen, null); });

  async function nightSky(goat) {
    nightFalls(true);
    goat.pose.lid.goal = 0.15;
    goat.pose.lookY.goal = -1;
    await kit.wait(260);
    twinkle(goat);
    hensNodOff();
    await kit.wait(560);
    tipOver(flock.hens[kit.int(0, 2)]);
    await kit.wait(540);
    await nightFalls(false, 300);
    hensWake();
    goat.pose.lid.goal = goat.baseLid;
    goat.call();
  }

  // A sleeping hen rolls backwards off the rope, wakes in mid-air and flaps back.
  async function tipOver(hen) {
    if (hen.mode === 'air' || hen.mode === 'guest') return;
    const sprite = flock.borrow(hen);
    flock.face(hen, 'asleep');
    const from = { x: sprite.x, y: sprite.y };
    await kit.tween(520, k => sprite.set({ rot: -200 * k * hen.facing, x: from.x - 30 * k * hen.facing, y: from.y + 230 * k * k }), 'linear');
    if (hen.mode !== 'guest') return;
    flock.face(hen, 'shock');
    sound.bok({ pitch: 1.6, times: 3 });
    sprite.to({ rot: -360 * hen.facing }, 240).then(() => sprite.set({ rot: 0 }));
    await flock.giveBack(hen);
  }

  // --- picnic ---
  function flop(goat) {
    goat.pose.lift.goal = -40;
    goat.splay = 1;
    goat.pose.sy.kick(-5);
    kit.sfx('thud', { vol: 0.5, pitch: 1.3 });
  }

  function standUp(goat) {
    goat.pose.lift.goal = 0;
    goat.splay = 0;
    goat.pose.sy.kick(4);
  }

  const seat = (goat, i) => goat.toStage(lerp(goat.build.left + 34, goat.build.right - 84, i / 2), goat.build.top + 10);

  // The hens come down for tea.
  function teaParty(goat) {
    const guests = flock.hens.filter(h => h.mode !== 'air' && h.mode !== 'guest');
    const party = { guests, cups: [], over: false };
    guests.forEach((hen, i) => kit.after(i * 90, async () => {
      const sprite = flock.borrow(hen);
      sprite.el.parentNode.parentNode.querySelector('.layer-front').append(sprite.el);
      const p = seat(goat, i);
      hen.fluster = true;
      await sprite.hop(p.x, p.y, 380, 60);
      hen.fluster = false;
      if (hen.mode !== 'guest' || party.over) return;
      const cup = stage.add(teacupSvg(kit), { x: p.x + 38 * hen.facing, y: p.y - 40, layer: 'front', scale: 0 });
      cup.el.setAttribute('pointer-events', 'none');
      party.cups.push(cup);
      kit.sfx('ding', { pitch: 1 + i * 0.2, vol: 0.7 });
      await cup.to({ scale: 0.9 }, 160, 'back');
      if (!party.over) await cup.to({ rot: -20 * hen.facing, y: p.y - 52 }, 160);
      if (!party.over) cup.to({ rot: 0, y: p.y - 40 }, 200);
    }));
    return party;
  }

  // where(cup): how each cup leaves.
  function clearAway(party, ms, ease, where) {
    party.over = true;
    party.cups.forEach(cup => {
      cup.to(where(cup), ms, ease);
      kit.after(ms, () => cup.remove());
    });
  }

  const backOnTheRope = hen => kit.stage.layers.back.append(hen.sprite.el);

  async function picnic(goat) {
    flop(goat);
    await kit.wait(200);
    const party = teaParty(goat);
    await kit.wait(880);
    goat.stare = false;
    goat.pose.lookX.kick(-9);
    await kit.wait(180);
    goat.call();
    await kit.wait(230);
    standUp(goat);
    clearAway(party, 420, 'in', cup => ({ y: goat.y, x: cup.x + kit.rand(-90, 90), rot: 200, opacity: 0 }));
    party.guests.forEach((hen, i) => {
      sound.bok({ pitch: 1.4 - i * 0.15 });
      backOnTheRope(hen);
      flock.giveBack(hen);
    });
    await kit.wait(260);
  }

  const SHOW = { stripy: zebra, spotty: ladybird, starry: nightSky, checky: picnic };

  async function perform(goat) {
    goat.busy = 'act';
    goat.gape(false);
    goat.rest();
    goat.yearning = false;
    world.attention = goat;
    wearKeepsake(goat);
    talk.strong(LINES.become[goat.pattern]);
    await kit.wait(120);
    await SHOW[goat.pattern](goat);
    goat.rest();
    world.attention = null;
    goat.busy = null;
  }

  // --- everybody at once ---
  async function pileUp() {
    const of = pattern => herd.owner(pattern);
    const runner = of('stripy') || of('spotty');
    const sitter = of('checky') || of('starry');
    const third = herd.goats.find(g => g !== runner && g !== sitter);
    herd.goats.forEach(g => { g.busy = 'act'; g.gape(false); g.rest(); g.yearning = false; });
    talk.strong(LINES.pileUp);
    const party = sitter.pattern === 'checky' ? (flop(sitter), teaParty(sitter)) : null;
    if (sitter.pattern === 'starry' || third.pattern === 'starry') {
      nightFalls(true, 300);
      twinkle(sitter.pattern === 'starry' ? sitter : third);
      if (!party) hensNodOff();
    }
    if (third.pattern === 'spotty') flyInCircles(third);
    if (third.pattern === 'checky') flop(third);
    world.attention = runner;
    await (runner.pattern === 'stripy' ? chargeInto(runner, sitter) : flyInto(runner, sitter));
    bang(runner, sitter, party);
    await kit.wait(480);
    herd.goats.forEach(g => { g.face('squeezed'); });
    await kit.wait(240);
    herd.goats.forEach(g => { g.face('open'); });
    herd.get('meh').call();
    await kit.wait(300);
    await Promise.all(herd.goats.map(backToPlace));
    herd.goats.forEach((g, i) => {
      sound.gurgle(i * 320);
      kit.after(i * 320, () => { g.pose.belly.kick(2.5); g.pose.wide.kick(4); });
    });
    world.attention = null;
    herd.goats.forEach(g => { g.busy = null; });
  }

  async function chargeInto(runner, sitter) {
    const dir = sitter.home.x > runner.home.x ? 1 : -1;
    // Runs away from the sitter first, so that the way back leads straight through it.
    runner.facingNow = runner.home.facing;
    gallopOn(runner);
    runner.pose.tilt.goal = -10 * dir;
    await slideTo(runner, () => edge(-dir), 370, 'in');
    runner.off.x = edge(dir) - runner.home.x;
    turnTo(runner, -dir);
    await slideTo(runner, () => sitter.x + 120 * dir, 560, 'linear');
    gallopOff(runner);
  }

  async function flyInto(runner, sitter) {
    takeOff(runner);
    await kit.tween(820, k => {
      runner.pose.lift.jump(230 * Math.min(1, k * 1.8) + 10 * Math.sin(k * 20));
      runner.off.x = (sitter.x - runner.home.x) * k;
    }, 'inOut');
    await wingsCutOut(runner);
    await dropDown(runner, 170);
  }

  async function flyInCircles(goat) {
    takeOff(goat);
    await kit.tween(1000, k => {
      goat.pose.lift.jump(120 * Math.min(1, k * 2));
      goat.off.x = 50 * Math.sin(k * 7);
    }, 'linear');
    goat.buzzing = false;
    await dropDown(goat);
    goat.takeOff('wings');
  }

  function turnTo(goat, facing) { goat.home = { ...goat.home, facing }; }

  function bang(runner, sitter, party) {
    kit.sfx('thud');
    kit.sfx('ding');
    nightFalls(false, 120);
    hensWake();
    kit.puff(sitter.x, sitter.y - 90, { n: 16 });
    kit.sparkle(sitter.x, sitter.y - 150);
    if (party) clearAway(party, 700, 'out', cup => ({ y: stage.view.y - 80, x: cup.x + kit.rand(-120, 120), rot: 700 }));
    flock.hens.forEach(backOnTheRope);
    flock.shootAll(120);
    standUp(sitter);
    kit.tween(620, k => {
      sitter.pose.lift.jump(170 * Math.sin(Math.PI * k));
      sitter.pose.tilt.jump(360 * k);
    }, 'linear').then(() => {
      sitter.pose.tilt.jump(0);
      sitter.pose.lift.jump(0);
      sitter.pose.sy.kick(-6);
      kit.sfx('thud', { vol: 0.6 });
      world.bump(10);
    });
    // Everybody ends up in one heap, never far from the middle.
    const heap = lerp(stage.w / 2, sitter.home.x, 0.4);
    slideTo(sitter, () => heap, 560, 'out');
    herd.goats.filter(g => g !== sitter).forEach(g => { g.splay = 0; if (g.buzzing) g.buzzing = false; g.hop(46, 380); });
    herd.goats.forEach((g, i) => g.accessories?.forEach(a => {
      a.up.kick(1500);
      a.turn.goal = [17, -16, 21][i];
      a.turn.kick(400);
    }));
    world.rope.pluck(0, 0.5, 60);
    herd.goats.filter(g => g !== sitter).forEach((g, i) => {
      const side = i ? 1 : -1;
      slideTo(g, () => heap + side * 150 * g.size, 460, 'out');
      g.pose.tilt.goal = 7 * -side;
    });
  }

  async function backToPlace(goat) {
    goat.pose.tilt.goal = 0;
    goat.gait = { amp: 20, hz: 3.6, phase: 0 };
    await slideTo(goat, () => goat.home.x, 520, 'inOut');
    goat.gait.amp = 0;
    goat.off = { x: 0, y: 0 };
    turnTo(goat, world.homeOf(goat.kind).facing);
  }

  return { perform, pileUp, night };
}
