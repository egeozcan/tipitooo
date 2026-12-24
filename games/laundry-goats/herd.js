// What the goats do with the washing: catch it, eat it, snatch it from each other, or hiccup it back.
import { goatDefs } from './goat-art.js';
import { Goat } from './goat.js';
import { clamp, lerp } from './shapes.js';
import { LINES } from './talk.js';
import { TWANG_RADIUS } from './washing.js';

const ON_HORNS = 2;

export function createHerd(world) {
  const { kit, sound, talk } = world;
  kit.stage.defs(goatDefs(['meh', 'muh', 'mih']));
  const goats = [];
  let eagerPiece = null; // the garment that was refused twice; its goat reaches for it

  const zoneOf = goat => world.zoneOf(goat.kind);
  const owner = pattern => goats.find(g => g.pattern === pattern);
  const welcomes = (goat, piece) => !goat.pattern || goat.pattern === piece.pattern;
  const rightGoat = piece => owner(piece.pattern) || goats.find(g => !g.pattern && hasRoom(g)) || goats.find(g => !g.pattern);
  const hasRoom = goat => !goat.busy || (goat.busy === 'eating' && goat.waiting.length < ON_HORNS);
  const pace = ms => ms / world.pace;

  // --- catching ---
  // One rule for the mouth and for the drop, so that an open mouth always bites:
  // a goat takes what it likes from afar, and anything else that is held or let go right at its mouth.
  const catches = (goat, piece) => ({ ...zoneOf(goat), r: welcomes(goat, piece) ? zoneOf(goat).r : TWANG_RADIUS });
  const onStage = () => goats.filter(g => g.busy !== 'act');
  const zones = piece => onStage().map(goat => ({ ...catches(goat, piece), goat }));
  const away = (goat, piece) => world.washing.distanceTo(piece, zoneOf(goat));
  const isNear = piece => onStage().some(g => away(g, piece) <= TWANG_RADIUS);

  // While a piece is in the child's hand: open the mouth it is near.
  function watch(piece) {
    for (const goat of goats) {
      if (goat.busy) continue;
      const shut = tooOften(piece) && !welcomes(goat, piece);
      const close = away(goat, piece);
      const wants = !shut && close <= catches(goat, piece).r;
      goat.gape(wants);
      goat.turnedAway = shut && close < 260;
      goat.pose.ear.goal = shut ? -6 : 22;
      if (wants) goat.reach(() => piece.sprite, { part: 0.5, short: 30, speed: 18 });
      else goat.rest();
    }
  }

  function lookUp(piece) {
    for (const goat of goats) {
      if (goat.busy) continue;
      goat.head.y.kick(-260);
      goat.lick = 500;
      goat.yearning = false;
      if (tooOften(piece)) continue;
      goat.pose.ear.kick(140);
    }
  }

  function relax() {
    for (const goat of goats) {
      goat.turnedAway = false;
      goat.pose.ear.goal = goat.eaten * 6;
      if (goat.busy) continue;
      goat.gape(false);
      goat.rest();
    }
  }

  const duck = () => goats.forEach(g => { if (!g.busy) { g.pose.sy.kick(-2.2); g.pose.ear.kick(-160); } });
  const tooOften = piece => piece.misses >= 4;

  // --- a garment is let go at a goat ---
  function offer(goat, piece) {
    if (!hasRoom(goat) || goat.busy === 'holding') return refuse(goat, piece);
    if (tooOften(piece) && !welcomes(goat, piece)) return refuse(goat, piece, true);
    const boss = owner(piece.pattern);
    if (!goat.pattern && boss && !hasRoom(boss)) return refuse(goat, piece);
    world.washing.arm(piece, false);
    piece.state = 'horn';
    piece.goat = goat;
    goat.waiting.push(piece);
    if (goat.busy) {
      kit.sfx('boing', { vol: 0.6, pitch: 1.4 });
      goat.head.y.kick(300);
    } else serve(goat);
  }

  // Not a mistake: this goat has its mouth or its horns full, or has seen this one too often.
  function refuse(goat, piece, politely = false, sendHome = world.washing.flyHome) {
    goat.gape(false);
    if (politely) notForMe(goat, piece);
    else {
      kit.sfx('boing', { vol: 0.5 });
      shakeHead(goat);
    }
    sendHome(piece);
  }

  // "Mm-mm", and whoever wants the piece says so.
  function notForMe(goat, piece) {
    kit.sfx('hum', { pitch: 0.6, vol: 0.7 });
    kit.after(240, () => kit.sfx('hum', { pitch: 0.5, vol: 0.7 }));
    shakeHead(goat);
    callFans(piece);
    talk.light(owner(piece.pattern) ? LINES.clash(piece.pattern) : LINES.onlyLikes(goat.kind, goat.pattern));
  }

  // Let go on a goat that wears something else, but not at its mouth. Not a mistake: it may have been dropped
  // on the way to the right one.
  function decline(piece) {
    const goat = onStage().filter(g => !welcomes(g, piece) && away(g, piece) <= zoneOf(g).r)
      .sort((a, b) => away(a, piece) - away(b, piece))[0];
    if (!goat) return;
    notForMe(goat, piece);
    if (++piece.declined >= 2) eagerPiece = piece;
  }

  function shakeHead(goat) {
    for (let i = 0; i < 4; i++) kit.after(i * 110, () => goat.head.turn.kick(i % 2 ? -240 : 240));
  }

  async function serve(goat) {
    goat.busy = 'eating';
    while (goat.waiting.length) await taste(goat, goat.waiting.shift());
    goat.busy = null;
    goat.rest();
    world.afterMeal(goat);
  }

  async function taste(goat, piece) {
    const boss = owner(piece.pattern);
    if (goat.pattern === piece.pattern || (!goat.pattern && !boss)) return eat(goat, piece);
    if (goat.pattern) return hiccup(goat, piece);
    // Its owner may be busy with another bite; the plain goat holds it out until then.
    piece.state = 'mouth';
    goat.gape(true);
    goat.rest();
    carry(goat, piece);
    while (boss.busy) await kit.wait(60);
    boss.busy = 'eating';
    await snatch(boss, goat, piece);
    kit.after(0, () => eat(boss, piece).then(() => serve(boss)));
  }

  // --- eating ---
  async function bite(goat, piece) {
    piece.state = 'mouth';
    const { sprite } = piece;
    const at = { x: sprite.x, y: sprite.y };
    goat.gape(true);
    await goat.shoot(() => at, pace(100));
    kit.sfx('chomp', { vol: 0.6 });
    const cloth = sprite.find('.cloth');
    const scale = sprite.scale;
    sprite.set({ rot: 0 });
    await kit.tween(pace(130), k => {
      const mouth = goat.mouth;
      sprite.set({ x: lerp(at.x, mouth.x, k), y: lerp(at.y, mouth.y + 60, k), scale: lerp(scale, 0.62, k) });
      cloth.setAttribute('transform', `scale(${lerp(1, 0.55, k)} ${lerp(1, 1.25, k)})`);
      piece.squeezed = true;
    }, 'in');
    sprite.set({ opacity: 0 });
    goat.gape(false);
    goat.startNoodle(piece);
    goat.pose.mouth.goal = 0.25;
    goat.rest(20);
  }

  // Three gulps. upTo: 1 swallows all of it.
  async function slurp(goat, upTo = 1, ms = 480) {
    const { noodle } = goat;
    const from = noodle.eaten, to = noodle.length * upTo;
    kit.sfx('slide', { pitch: goat.kind === 'muh' ? 0.6 : goat.kind === 'mih' ? 1.4 : 1, vol: 0.9 });
    kit.sfx('munch');
    goat.pose.cheek.goal = 1.6;
    let gulp = 0;
    await kit.tween(pace(ms), k => {
      const n = Math.min(2, Math.floor(k * 3));
      const inner = clamp(k * 3 - n, 0, 1);
      if (goat.noodle) noodle.eaten = lerp(from, to, (n + 1 - (1 - inner) ** 3) / 3);
      if (n >= gulp) {
        gulp = n + 1;
        goat.head.y.kick(-200);
        goat.pose.cheek.kick(6);
        goat.pose.sy.kick(1.6);
      }
    }, 'linear');
  }

  async function eat(goat, piece) {
    goat.pattern ||= piece.pattern;
    goat.gape(false);
    if (goat.kind !== 'mih') goat.nodding = 0;
    await bite(goat, piece);
    await slurp(goat);
    goat.endNoodle();
    goat.pose.mouth.goal = 0;
    goat.pose.cheek.goal = 1;
    goat.dye = piece.dye;
    world.washing.gone(piece);
    kit.sfx('splash', { vol: 0.3, pitch: 0.6 });
    kit.sfx('bubble', { pitch: 0.6, vol: 0.5 });
    talk.light(LINES.word(piece.pattern));
    goat.pose.belly.goal = 1 + 0.025 * (goat.eaten + 1);
    goat.pose.belly.kick(1.6);
    goat.keepLayer(await goat.wash(piece.pattern, piece.dye, undefined, pace(500)));
    goat.meals.push(piece.kind);
    goat.pose.lid.goal = goat.baseLid;
    goat.pose.ear.goal = goat.eaten * 6;
    goat.call();
    if (goat.waiting.length) await kit.wait(pace(180));
  }

  // --- snatching ---
  async function snatch(boss, goat, piece) {
    kit.sfx('slide', { pitch: 1.4 });
    boss.gape(true);
    await boss.shoot(() => piece.sprite, 220, 'in');
    boss.gape(false);
    kit.sfx('squeak', { pitch: 0.8 });
    // They stare at each other.
    boss.pose.wide.goal = goat.pose.wide.goal = 1.2;
    await kit.wait(160);
    boss.pose.wide.goal = 1;
    piece.carrier = boss;
    boss.rest(15);
    goat.gape(false);
    goat.pose.mouth.kick(20);
    talk.light(kit.pick(LINES.snatch)(piece.pattern));
    kit.after(260, () => {
      kit.sfx('click', { vol: 0.5 });
      goat.pose.wide.goal = 1;
      goat.call({ pitch: 1.2 });
      kit.after(300, () => shakeHead(goat));
    });
    await kit.wait(280);
    piece.carrier = null;
  }

  // The piece hangs from this goat's mouth.
  function carry(goat, piece) { piece.carrier = goat; }

  // --- the hiccup: a goat with a pattern is given a different one ---
  async function hiccup(goat, piece) {
    const start = piece.sprite.scale;
    await bite(goat, piece);
    const swallowing = slurp(goat, 0.5, 400);
    await upset(goat, piece, async () => {
      await swallowing;
      goat.endNoodle();
      const { mouth } = goat;
      piece.squeezed = false;
      piece.sprite.set({ ...mouth, scale: start, opacity: 1 });
      piece.sprite.find('.cloth').removeAttribute('transform');
      world.washing.flyHome(piece, { from: mouth, spin: 2 });
    });
    if (piece.misses >= 2) eagerPiece = piece;
  }

  // The new pattern spreads to the middle of its back, the two patterns fight, and out it comes: HIC!
  async function upset(goat, piece, spit) {
    const { pose } = goat;
    kit.sfx('splash', { vol: 0.25, pitch: 0.6 });
    const layer = await goat.wash(piece.pattern, piece.dye, 0.5, 400);
    pose.cross.goal = 1;
    pose.lid.goal = 0;
    pose.cheek.goal = 2.1;
    goat.spinEars = true;
    goat.chewing = false;
    kit.sfx('bubble', { pitch: 0.5 });
    await kit.tween(400, k => {
      layer.el.setAttribute('display', Math.floor(k * 4.2) % 2 ? 'none' : 'inline');
      pose.sy.goal = 1 + 0.06 * k;
    }, 'linear');
    await spit();
    hic(goat);
    piece.misses++;
    kit.miss();
    explain(goat, piece);
    await goat.unwash(layer, 0.5);
    pose.cross.goal = 0;
    await kit.wait(250);
    pose.lid.goal = goat.baseLid;
    goat.chewing = true;
    kit.after(200, () => goat.call());
  }

  function hic(goat) {
    const { pose } = goat;
    sound.hic();
    goat.spinEars = false;
    pose.cheek.goal = 1;
    pose.sy.goal = 1;
    pose.sy.kick(5);
    pose.mouth.kick(40);
    pose.lift.kick(420);
    goat.head.y.kick(-900);
    kit.after(420, () => world.flock.hens.forEach(h => { h.squash = 0.6; }));
  }

  // Whoever would love this piece says so, so that a wrong try shows where it belongs.
  function explain(goat, piece) {
    callFans(piece);
    talk.light(owner(piece.pattern) ? LINES.clash(piece.pattern) : LINES.lonelyClash(goat.kind, goat.pattern));
  }

  function callFans(piece) {
    const boss = owner(piece.pattern);
    const fans = boss ? [boss] : goats.filter(g => !g.pattern);
    fans.filter(g => !g.busy).forEach((fan, i) => {
      fan.pose.ear.kick(400);
      fan.lick = 900;
      if (boss) fan.shimmer();
      kit.after(350 + i * 120, () => fan.call());
    });
  }

  // --- longing for the washing, which shows a child who can't hear what to do ---
  async function yearn(goat, piece) {
    if (goat.busy || goat.yearning || !piece) return;
    goat.yearning = true;
    goat.pose.ear.kick(200);
    // Mostly upwards, so that it doesn't cover its neighbour's face.
    goat.reach(() => ({ x: lerp(goat.x, piece.sprite.x, 0.6), y: piece.sprite.y + 215 }), { speed: 9 });
    goat.gape(true);
    goat.lick = 900;
    kit.sfx('slide', { vol: 0.25, pitch: goat.kind === 'muh' ? 0.5 : 0.8 });
    await kit.wait(1000);
    if (!goat.yearning) return;
    goat.yearning = false;
    if (goat.busy) return;
    goat.gape(false);
    goat.rest(22);
    kit.sfx('click', { vol: 0.35 });
  }

  // --- every frame ---
  function step(dt, t) {
    helpWithTheMissedOne();
    for (const goat of goats) {
      lookAround(goat, dt, t);
      goat.step(dt, t);
      goat.waiting.forEach((piece, i) => { if (piece.state === 'horn') ride(goat, piece, i, t); });
    }
    for (const piece of world.washing.pieces) if (piece.carrier && piece.state === 'mouth') hangFromMouth(piece, t);
  }

  function helpWithTheMissedOne() {
    if (!eagerPiece) return;
    const goat = rightGoat(eagerPiece);
    if (!world.washing.pieces.includes(eagerPiece) || world.washing.held) {
      if (!world.washing.pieces.includes(eagerPiece)) eagerPiece = null;
      return;
    }
    if (!goat || goat.busy || eagerPiece.state !== 'hung') return;
    const piece = eagerPiece;
    goat.yearning = false;
    goat.reach(() => piece.sprite, { part: 0.5, speed: 10 });
    goat.gape(true);
    goat.pulsing = true;
  }

  function lookAround(goat, dt, t) {
    const { pose } = goat;
    if (goat.lookAway) {
      pose.lookX.goal = goat.lookAway * goat.home.facing;
      return;
    }
    if (goat.stare) {
      pose.lookX.goal = 0;
      pose.lookY.goal = 0;
      return;
    }
    const focus = world.focus;
    const head = goat.headPoint();
    pose.lookX.goal = focus ? clamp((focus.x - head.x) / 240, -1, 1) * goat.home.facing : 0.5 * Math.sin(t / 1300 + goat.build.big * 11);
    pose.lookY.goal = focus ? clamp((focus.y - head.y) / 240, -1, 1) : 0;
    goat.lick = Math.max(0, (goat.lick || 0) - dt);
    if (!goat.busy && !goat.gaping) pose.mouth.goal = goat.lick ? 0.35 + 0.25 * Math.sin(t / 55) : 0;
    if (goat.busy !== 'nest') goat.nodding = goat.turnedAway ? -22 : 0;
    if (goat.pulsing) {
      goat.pose.sy.goal = eagerPiece ? 1 + 0.03 * Math.sin(t / 160) : 1;
      goat.pulsing = !!eagerPiece;
    }
  }

  function ride(goat, piece, i, t) {
    const p = goat.hornPoint(i);
    const swing = clamp(-goat.head.x.velocity * 0.04, -40, 40) + 5 * Math.sin(t / 260 + i * 2) + (goat.rattled ? 18 * Math.sin(t / 50) : 0);
    piece.sprite.set({ x: lerp(piece.sprite.x, p.x, 0.4), y: lerp(piece.sprite.y, p.y + 46, 0.4), scale: lerp(piece.sprite.scale, 0.58, 0.25), rot: swing });
  }

  function hangFromMouth(piece, t) {
    const p = piece.carrier.mouth;
    piece.sprite.set({ x: lerp(piece.sprite.x, p.x, 0.5), y: lerp(piece.sprite.y, p.y + 60, 0.5), rot: 6 * Math.sin(t / 120), scale: lerp(piece.sprite.scale, 0.75, 0.3) });
  }

  // --- poking a goat ---
  function poke(goat) {
    if (goat.onPoke) return goat.onPoke();
    if (world.hush) {
      sound.tick();
      goat.pose.ear.kick(200);
      return;
    }
    kit.sfx('tap', { vol: 0.6 });
    if (goat.waiting.length) {
      goat.rattled = true;
      kit.after(500, () => { goat.rattled = false; });
      sound.tick();
    }
    if (goat.kind === 'meh') return stareBack(goat);
    if (goat.busy) return goat.head.y.kick(-120);
    if (goat.kind === 'muh') {
      goat.call();
      world.bump(6);
      goat.pose.sx.kick(3.5);
      goat.pose.sy.kick(-3);
    } else {
      goat.call();
      if (!goat.hopping) {
        goat.hopping = true;
        goat.hop(60, 380).then(() => { goat.hopping = false; });
      }
    }
  }

  // The pause is the joke.
  function stareBack(goat) {
    if (goat.busy) {
      goat.pose.lookX.kick(-8);
      return;
    }
    if (goat.stare) return;
    goat.stare = true;
    goat.chewing = false;
    goat.pose.sx.kick(1);
    kit.after(380, () => {
      goat.call();
      goat.chewing = true;
      kit.after(300, () => { goat.stare = false; });
    });
  }

  return {
    goats, owner, rightGoat, hasRoom, zones, zoneOf, isNear, watch, lookUp, relax, duck, offer, decline, yearn, step, shakeHead, upset, refuse,
    add(kind) {
      const goat = new Goat(world, kind);
      goats.push(goat);
      kit.tap(goat.sprite, () => { poke(goat); });
      return goat;
    },
    get: kind => goats.find(g => g.kind === kind),
    clearHelp() { eagerPiece = null; },
    get eagerPiece() { return eagerPiece; },
  };
}
