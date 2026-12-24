// The rules: where the dog was let go, what comes out of his fur, and what the garden makes of it.
import { LINES } from './voice.js';

const JOKE = {
  water: { seeds: 'waterForSeeds', sun: 'anyForSun' },
  seeds: { water: 'seedsForWater', sun: 'anyForSun' },
  sun: { seeds: 'sunForSeeds', water: 'sunForWater' },
};
const segmentNear = (a, b, p, r) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y) <= r;
};

export function createPlay(kit, world) {
  const { layout, farm, dog, spray, garden, wim, guests, meadow, voice } = world;
  const { stage } = kit;
  const { spots } = farm;

  const play = {
    round: 0, need: null, later: [], ready: false, helping: false, signDue: false,
    flowers: ['daisy'],
    expect, open, clear, step, nextMove,
  };
  let delivered = () => {};
  let taught = false;      // the one free lesson: a needed load let go on open ground
  let misfits = 0, fruitless = 0;
  let explaining = false;  // Wim is telling his joke
  let again = false;       // tapped after the dead stop: shake again when the fur is down
  let quietFor = 0, performed = 0, focus = null, focusFor = 0;

  // --- the story asks for a load and waits until it has landed ---
  function expect(kind, later = []) {
    play.need = kind;
    play.later = later;
    play.ready = false;
    play.helping = false;
    play.signDue = false;
    misfits = fruitless = 0;
    return new Promise(resolve => { delivered = resolve; });
  }
  // The stage is free and the child can go on.
  function open({ sign = false, line = true } = {}) {
    if (!play.need) return;
    play.ready = true;
    play.signDue = sign;
    quietFor = 0;
    kit.thaw(); // restarts the idle clock, so the hand doesn't give the answer away at once
    if (line) voice.step();
    pointWim();
  }
  function arrive(kind) {
    if (play.need !== kind) return;
    play.need = null;
    play.ready = false;
    play.helping = false;
    farm.dim(null);
    wim.say(null);
    delivered(kind);
  }
  // Resolves when Waffle no longer stands in front of the plant.
  function clear() {
    return new Promise(resolve => {
      const stop = kit.frame(() => {
        const s = dog.shake;
        if (s && s.patch && !s.inHand && s.ms < s.time.drop + 60) return;
        stop();
        resolve();
      });
    });
  }

  // --- places ---
  const strip = () => play.round === 3;
  function onPlant(p) {
    if (strip()) {
      const m = layout.strip(), z = layout.stripSize();
      return Math.abs(p.x - m.x) < z.w / 2 + 60 && Math.abs(p.y - m.y) < z.h / 2 + 60;
    }
    const s = layout.slot(play.round);
    return kit.near(p, { x: s.x, y: s.y + 40 }, 170);
  }
  const loaded = () => !!play.need && !!dog.loads[play.need];
  const atPatch = p => (loaded() ? layout.inPatchZone(p) : onPlant(p));
  // The five buds never get their sunshine out of a shake: with it in his fur he falls asleep instead.
  const wantsNap = () => strip() && play.need === 'sun';
  const napDue = () => wantsNap() && play.ready && dog.loads.sun && !dog.held;
  const nap = () => arrive('sun'); // that is what the story waits for before the finale
  const radius = s => (play.round === 0 && s.kind === 'water' ? 150 : s.r);

  // The shake that finishes a plant is a plain one: the big moment comes after it.
  function goShake(ms = 250) {
    dog.travelTo(() => layout.shaking(play.round), { ms, height: ms > 300 ? 90 : 46, then: () => (napDue() ? nap() : dog.shakeHere({ patch: true, plain: loaded() && !play.later.length })) });
  }
  function goHome() {
    dog.travelTo(layout.home, { ms: 300, height: 120, trip: !dog.carrying && dog.homeward() });
  }
  function shakeNow() {
    if (napDue()) return nap();
    if (play.round === 0 && loaded() && play.ready) return goShake(400);
    if (atPatch(dog.sprite)) return goShake();
    if (cloudAsleep() && kit.near(dog.sprite, layout.sun(), 130)) return bounceOnCloud();
    dog.shakeHere();
  }
  const cloudAsleep = () => !farm.cloud.up && !farm.cloud.busy && !spots.sun.open;
  function bounceOnCloud() {
    const p = { x: dog.sprite.x, y: dog.sprite.y };
    farm.cloud.sprite.squash();
    kit.sfx('boing');
    dog.travelTo(p, { ms: 620, height: 230, then: () => { farm.cloud.sprite.squash(); kit.sfx('boing', { pitch: 1.2 }); dog.shakeHere(); } });
  }
  // "Ruff!" He comes when Wim or the plant is touched and he has what they need.
  function call() {
    if (!loaded() || !play.ready || dog.held || dog.shake || !['hold', 'bath', 'sit'].includes(dog.mode)) return false;
    dog.ruff();
    if (napDue() && dog.mode !== 'bath') nap(); else goShake(400);
    return true;
  }

  // --- the finger lets go ---
  dog.hooks.letGo = ({ tap, moved, finger }) => {
    if (play.takeOver?.({ tap })) return;
    if (tap) return tapped();
    if (dog.shake) return landMidShake();
    const spot = spotUnder(finger, moved);
    if (spot) dog.load(spot.kind);
    if (spot && !(napDue() && spot.kind === 'sun')) return dog.bathe(spot, { leave: play.round === 0 ? 1800 : 2500 });
    land();
  };
  // However high he is, he comes down first, and never under a button. Then he shakes.
  function land() {
    const goal = layout.clamp(dog.ground(), dog.loads.water > 1 ? 190 : 120);
    const fall = goal.y - dog.sprite.y;
    if (fall > 40) kit.sfx('slide', { pitch: 0.6, vol: 0.5 });
    dog.drop(goal, fall > 40 ? 200 : 90).then(landed => landed && !dog.held && shakeNow());
  }
  // The finger wins over his middle, but only if it has really gone somewhere.
  function spotUnder(finger, moved) {
    const all = Object.values(spots).filter(s => s.open);
    const pointed = finger && moved >= 60 && all.find(s => kit.near(finger, s, Math.max(105, radius(s) - 15)));
    return pointed || all.find(s => kit.near(dog.sprite, s, radius(s)));
  }
  function landMidShake() {
    dog.mode = 'shake';
    const goal = layout.clamp(dog.sprite);
    dog.sprite.to(goal, 160, 'in');
  }
  function tapped() {
    if (dog.shake) {
      if (dog.mode === 'shake') landMidShake(); // the touch may have caught him on his way down
      if (dog.shake.boost()) burst(4, dog.shake.kinds || ['dust']);
      else if (dog.shake.ms > dog.shake.time.stop) again = true;
      return;
    }
    if (dog.mode === 'bath' && !(napDue() && dog.spot.kind === 'sun')) return dog.enjoy();
    if (dog.resume()) return;
    if (kit.near(dog.sprite, layout.clamp(dog.ground()), 3)) shakeNow(); else land();
  }

  // --- carrying him through a spot ---
  let brushed = [];
  dog.hooks.passes = (a, b) => {
    const met = Object.values(spots).filter(s => s.open && segmentNear(a, b, s, radius(s)));
    if (!play.takeOver) return met.forEach(s => dog.load(s.kind));
    // The garden dog has flowers to shake out and nothing else: the spot answers, his fur stays as it is.
    met.filter(s => !brushed.includes(s)).forEach(s => { stir(s); kit.sfx(s.kind === 'water' ? 'splash' : 'rustle'); });
    brushed = met;
  };
  function stir({ kind, sprite }) {
    sprite.squash();
    if (kind === 'water') farm.splash({ x: dog.sprite.x, y: dog.sprite.y + 60 });
    if (kind === 'seeds') farm.scatter();
    if (kind === 'sun') kit.sparkle(dog.sprite.x, dog.sprite.y, { n: 10, color: kit.color.sun.light });
  }
  dog.hooks.loaded = kind => {
    stir(spots[kind]);
    pointWim();
  };
  dog.hooks.grabbed = () => { voice.hurry(); quietFor = 0; };
  dog.hooks.plopped = s => {
    if (s.kind === 'water') farm.splash({ x: dog.sprite.x, y: dog.sprite.y + 40 });
    else s.sprite.squash();
  };
  dog.hooks.bubble = p => farm.bubble(p);
  dog.hooks.scatter = () => farm.scatter();
  dog.hooks.drip = p => spray.drop(p, { x: p.x + kit.rand(-8, 8), y: Math.min(stage.h - 10, dog.sprite.y + 112 + kit.rand(0, 30)) });
  dog.hooks.bathOver = spot => {
    if (napDue() && spot.kind === 'sun') nap();
    else if (play.round === 0 && loaded() && play.ready) goShake(400);
    else goHome();
  };

  // --- what comes out ---
  dog.hooks.release = s => {
    if (napDue()) return nap(); // the buds came up while he was taking a deep breath
    const kinds = Object.keys(dog.loads).filter(k => dog.loads[k]);
    const need = play.need || play.later[0]; // while the plant is drinking, the next step counts
    const fits = loaded() && play.ready && !wantsNap();
    s.kinds = kinds.length ? kinds : ['dust'];
    s.dry = !kinds.length;
    // Too early: the plant is still busy, so he keeps what it will want next.
    const early = !fits && !!dog.loads[need];
    s.half = early || (fits && !s.patch && !taught && play.round > 0);
    if (s.half) {
      if (fits) taught = true;
      dog.take([need], true);
      dog.take(kinds.filter(k => k !== need));
      return burst(14, kinds);
    }
    if (!fits) {
      dog.take(kinds);
      s.misfit = s.patch && play.ready && !!need && play.round > 0;
      if (play.ready && need) fruitless++;
      if (s.patch) aim(s.kinds[0], 0, p => bounceOff(s.kinds[0], p));
      else burst(7, s.kinds);
      return burst(7, s.kinds, true);
    }
    const goes = need === 'seeds' && dog.loads.water && play.later.includes('water') ? ['seeds', 'water'] : [need];
    dog.take(kinds.filter(k => k !== 'sun' || need === 'sun' || !play.later.includes('sun')));
    fruitless = 0;
    goes.forEach((kind, i) => aim(kind, i * 500, () => spray.patter(kind), () => arrive(kind)));
    burst(7, kinds, true);
  };

  const rim = () => { const a = kit.rand(0, Math.PI * 2); return dog.rig.toStage(Math.cos(a) * 95, Math.sin(a) * 60 - 10); };
  // Seven blobs for the plant; the last one to land brings the news.
  function aim(kind, delay, land, done) {
    for (let i = 0; i < 7; i++) {
      const to = garden.target();
      const arc = kit.near(dog.sprite, to, 420) ? { ms: 500, high: 150 } : { ms: 700, high: 260 };
      spray.launch({
        kind, from: rim, to, ...arc, delay: delay + i * 40, size: 1.05,
        land(p) { land(p); spray.splat(p, kind); if (i === 6) done?.(); },
      });
    }
  }
  function bounceOff(kind, p) {
    spray.patter(kind);
    if (kind !== 'dust') spray.launch({ kind, from: p, to: { x: p.x + kit.rand(-90, 90), y: p.y + kit.rand(20, 60) }, ms: 320, high: 60, size: 0.6, land: q => spray.splat(q, kind) });
  }
  // All the others: the nearest props and guests, the ground, the glass.
  function burst(count, kinds, social = false) {
    const friends = social ? kit.shuffle(neighbours()).slice(0, 4) : [];
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      const delay = i * 40 + (social ? 280 : 0);
      if (social && i >= 4) { if (kind !== 'dust') spray.smack(kind, delay + 200); continue; }
      const friend = friends[i];
      spray.launch({
        kind, from: rim, to: friend ? friend.spot() : besideHim(), delay, ms: 500, high: kit.rand(120, 210), size: kit.rand(0.75, 1.05), spin: kind === 'dust' ? 1 : null,
        land(p) {
          spray.patter(kind);
          spray.splat(p, kind);
          if (friend) friend.splat(kind); else meadow.splat(kind, p, kit.pick(play.flowers));
        },
      });
    }
    if (kinds.includes('sun')) kit.after(420, () => meadow.shine(dog.sprite));
  }
  // The seven props and guests nearest to him.
  function neighbours() {
    const away = p => Math.hypot(p.spot().x - dog.sprite.x, p.spot().y - dog.sprite.y);
    return farm.props.filter(p => p.sprite.x > stage.view.x && p.sprite.opacity > 0 && away(p) < 620)
      .sort((a, b) => away(a) - away(b)).slice(0, 7);
  }
  function besideHim() {
    const a = kit.rand(0, Math.PI * 2);
    return { x: dog.sprite.x + Math.cos(a) * kit.rand(130, 230), y: Math.min(stage.h - 10, dog.sprite.y + 90 + Math.sin(a) * kit.rand(40, 110)) };
  }

  // What the farm itself lets fly: the bucket, the cloud, the heap of seeds.
  farm.spill = p => { for (let i = 0; i < 3; i++) kit.after(i * 120, () => meadow.splat('water', { x: p.x + i * 34, y: p.y + 10 }, play.flowers[0])); };
  farm.rain = p => spray.launch({ kind: 'water', from: p, to: { x: p.x, y: kit.rand(layout.horizon() + 80, stage.h * 0.6) }, ms: 620, high: 0, size: 0.8, land: q => { spray.patter('water'); spray.splat(q, 'water'); meadow.splat('water', q, play.flowers[0]); } });
  farm.scatter = () => {
    const p = layout.seeds();
    for (let i = 0; i < 4; i++) spray.launch({ kind: 'seeds', from: { x: p.x + kit.rand(-40, 40), y: p.y - 30 }, to: { x: p.x + kit.rand(-100, 100), y: p.y + kit.rand(0, 24) }, delay: i * 30, ms: 380, high: 70, size: 0.6 });
  };
  // A touch on soil or grass: three bits hop up round the finger.
  farm.crumbs = (p, kind) => {
    for (let i = 0; i < 3; i++) spray.launch({ kind, from: { x: p.x + (i - 1) * 16, y: p.y }, to: { x: p.x + (i - 1) * kit.rand(46, 74), y: p.y + kit.rand(4, 26) }, delay: i * 25, ms: 360, high: kit.rand(70, 110), size: kit.rand(0.75, 1), spin: (i - 1) * 0.7 });
  };
  dog.hooks.lastDrop = p => spray.launch({ kind: 'water', from: p, to: { x: p.x + 60, y: p.y + 120 }, ms: 300, high: 40, size: 0.5 });

  // --- the POOF and after ---
  dog.hooks.poof = s => {
    const { x, y } = dog.sprite;
    kit.puff(x, y, { n: 12, color: '#FFF6DF' });
    kit.ring(x, y, { color: '#FFF6DF' });
    guests.gust(dog.sprite, 1 + s.power * 0.2);
    meadow.gust(dog.sprite);
    const rock = (sprite, angle, phase = 0) => sprite.react(600, k => ({ rot: Math.sin(k * Math.PI * 4 + phase) * angle * (1 - k) }), 'settle');
    if (kit.near(dog.sprite, farm.crow.sprite, 380)) { rock(farm.crow.sprite, 9); farm.hen.sprite.pop(); }
    if (s.power > 1) farm.props.filter(p => p.post !== undefined).forEach(p => rock(p.sprite, 5, p.post));
  };
  // The frog's TOOT blows everybody's hair back.
  dog.gust = p => {
    dog.rig.rows.front.kick(420);
    dog.rig.rows.middle.kick(300);
    meadow.gust(p);
    guests.gust(p, 1.4);
    farm.hen.sprite.pop();
  };
  dog.hooks.goHome = () => {
    if (napDue()) return; // he stays where he is, and lies down when his fur is
    if (dog.shake.misfit) explain(dog.shake);
    else if (dog.shake.dry && play.round === 0) garden.cough(garden.slots[0]);
    goHome();
  };
  dog.hooks.shaken = s => {
    const more = again;
    again = false;
    if (napDue()) return nap();
    if (more && dog.mode !== 'travel' && !dog.held) return shakeNow();
    if (s.half && play.round > 0) return play.ready && !wantsNap() && tooFar();
    if (s.dry && !s.patch) lostAndFound();
    if (play.ready && fruitless >= 3 && !play.helping) help();
    // Dunked while he was still shaking: in round 1 that is enough to win, too.
    if (play.round === 0 && loaded() && play.ready && !dog.held && dog.mode !== 'travel') return goShake(400);
    if (!s.patch && layout.inPatchZone(dog.sprite) && !dog.held) goHome();
  };
  // Half of it is still in his fur, and the plant is over there.
  function tooFar() {
    garden.current().forEach(garden.actOut);
    wim.excited();
    if (voice.quiet) voice.speak('say', LINES.far);
  }
  function lostAndFound() {
    farm.findLost({ x: dog.sprite.x, y: dog.sprite.y - 20 }).then(kind => {
      if (kind && voice.quiet && kit.chance(0.5)) voice.speak('say', kind === 'sock' ? LINES.lost[0] : kit.pick(LINES.lost.slice(1)));
    });
    if (dog.mode === 'sit') wagFor(900);
  }

  // --- a try that doesn't fit: Wim's joke, then his sign ---
  async function explain(shake) {
    const [kind] = shake.kinds;
    const { need } = play;
    explaining = true;
    misfits++;
    await kit.wait(300);
    if (play.need === need) {
      wim.joke(JOKE[kind]?.[need] || 'nothing');
      if (need === 'sun' && kind === 'water') squirt();
      if (need === 'water') garden.current().forEach(garden.actOut);
      await kit.wait(700);
    }
    if (play.need === need) { play.signDue = true; pointWim(); }
    await kit.wait(160);
    explaining = false;
    if (play.need === need && (misfits >= 2 || fruitless >= 3)) help();
  }
  // The bud didn't want water: it squirts it back onto his nose. He loves it.
  function squirt() {
    const [slot] = garden.current();
    const from = { x: slot.at().x, y: slot.at().y - 80 };
    kit.sfx('bubble', { pitch: 0.6 });
    const nose = () => ({ x: dog.sprite.x, y: dog.sprite.y - 10 });
    const land = () => { dog.rig.nudge(); spray.patter('water'); };
    for (let i = 0; i < 7; i++) spray.launch({ kind: 'water', from, to: nose, delay: 200 + i * 45, ms: 420, high: 150, size: 0.6, land });
  }
  function help() {
    play.helping = true;
    play.signDue = true;
    performed = 1600;
    farm.dim(play.need);
    voice.step();
    pointWim();
    kit.after(400, () => { if (play.helping && !dog.held && !dog.shake) kit.showHint(); });
  }

  // --- Wim says what to fetch, or where to bring it ---
  function pointWim() {
    if (!play.need || !play.ready) return;
    wim.say(loaded() ? 'come' : play.signDue ? { sign: play.need } : null);
  }
  wim.onTouch = () => {
    quietFor = 0;
    if (!play.ready) return;
    play.signDue = true;
    kit.after(330, pointWim);
    call();
  };
  wim.onPoint = () => { const p = garden.current()[0]?.at(); if (p && !strip()) kit.ring(p.x, p.y - 20, { color: '#FFF6DF' }); };
  wim.fountain = p => { for (let i = 0; i < 5; i++) spray.launch({ kind: 'water', from: p, to: { x: p.x + kit.rand(-60, 60), y: p.y + 70 }, delay: i * 50, ms: 380, high: 90, size: 0.45 }); };
  garden.onTouch = slot => {
    garden.actOut(slot);
    touched({ x: slot.at().x, y: slot.at().y - 40 });
    if (garden.current().includes(slot)) call();
  };

  // --- Waffle looks where the finger was, or at the plant ---
  farm.onTouch = touched;
  farm.onSpot = s => {
    touched(s);
    if (dog.mode !== 'sit') return;
    dog.rig.squish.v = -3;
    wagFor(700);
  };
  function wagFor(ms) {
    dog.rig.spinTail = 1;
    kit.after(ms, () => { dog.rig.spinTail = 0; });
  }
  function touched(pt) { focus = pt; focusFor = 2200; quietFor = 0; }
  dog.stareAt = () => {
    if (focusFor > 0 && focus) return focus;
    const p = garden.current()[0]?.at();
    return p && { x: p.x, y: p.y - 60 };
  };

  // --- every frame ---
  function step(dt) {
    focusFor -= dt;
    const swims = dog.mode === 'bath' && dog.spot?.kind === 'water';
    farm.lip(swims);
    const pond = farm.swell(swims ? Math.min(1, Math.max(0, (dog.rig.size.value - 1) / 0.6)) : 0, dt);
    if (swims) dog.waterline(pond);
    if (dog.held && dog.lifted) {
      dog.hooks.passes(dog.sprite, dog.sprite);
      if (dog.loads.water && kit.near(dog.sprite, spots.water, radius(spots.water))) dog.soak(dt);
    }
    if (!play.ready) return;
    if (!dog.held && !dog.shake) quietFor += dt;
    if (quietFor > 5000 && !play.signDue) { play.signDue = true; pointWim(); }
    if (play.helping && (performed += dt) > 2000) { performed = 0; spots[play.need].perform(); }
    pointWim();
  }

  // --- what a child should do now ---
  function nextMove() {
    if (play.finaleMove) return play.finaleMove();
    if (dog.held && !dog.sprite.dragging) return null;
    if (!play.need || !play.ready || explaining || dog.shake || dog.mode === 'travel' || dog.mode === 'dizzy') return null;
    if (dog.mode === 'fall') return null;
    if (dog.sprite.x < 0) return null;
    const patch = layout.shaking(play.round);
    return { drag: loaded() ? [dog.sprite, patch] : [dog.sprite, spots[play.need].center(), patch] };
  }
  return play;
}
