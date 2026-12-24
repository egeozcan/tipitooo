// Pinch meets somebody she can't see. Every joke has the same shape: `beside` is where she looks round,
// `beat(i)` is the thing that is fun to set off again and again, `punch()` is the punch line.
import { cloth, creamHat, cupcake, noseBubble, pillow, plate } from './art-pinch.js';
import { dist } from './geometry.js';
import { eelV } from './outlines.js';
import { mixNum } from './rigs.js';

const PINCH_R = 100, BUBBLE_R = 90, PLATE_R = 90, CAKE_R = 80, STAR_R = 75;

const hiddenGuest = (game, kind) => game.guests.filter(g => g.kind === kind);

// A thing lying on the sheet, near Pinch.
const prop = (game, art, at) => game.kit.stage.add(art, { parent: game.sheet.groups.crab, scale: 0, ...at });

// ---------------------------------------------------------------- Flop
// She sits down on him with a sigh. What a good cushion!
function cushion(game) {
  const { kit, pinch, sounds } = game, [flop] = hiddenGuest(game, 'flop');
  const seat = { x: -205, y: -286 };
  const sit = n => {
    pinch.rig.flat.target = 0.34;
    pinch.rig.flat.kick(6);
    pinch.rig.glad(1.3);
    pinch.rig.eyes('wide');
    kit.after(260, () => { pinch.rig.eyes('open'); pinch.rig.glad(0.4); });
    sounds.queak(n);
    flop.bulge.nudge(0.7);
    flop.peekOut(420, n % 2);
  };
  return {
    beside: { x: 30, y: -250 },
    max: 8,
    things: () => [{ ...pinch.middle, r: PINCH_R }],
    beat(i) {
      if (i) {
        pinch.rig.flat.target = 0;
        pinch.hopping.kick(560);
        kit.after(190, () => sit(i));
        return kit.wait(190);
      }
      return pinch.go(seat, 330, { high: 42 }).then(() => sit(0));
    },
    // She bows to the very good cushion.
    async punch() {
      const { rig } = pinch;
      rig.flat.target = 0;
      rig.eyes('open');
      await pinch.go({ x: -20, y: -262 }, 300, { high: 70 });
      pinch.look(-1, 0.4);
      rig.mouth('m-smile');
      rig.stern = 0;
      rig.lean.target = -20;
      rig.flat.target = 0.5;
      rig.claws(40);
      pinch.clack();
      await kit.wait(420);
      rig.lean.target = rig.flat.target = 0;
      rig.claws(0);
      await kit.wait(180);
    },
  };
}

// She sets her picnic plates on him, one on the other, until he gets the hiccups.
function plates(game) {
  const { kit, pinch, sounds } = game, [flop] = hiddenGuest(game, 'flop');
  const tower = [];
  const at = i => ({ x: -190 + (i % 2 ? 5 : -5), y: -238 - i * 21 });
  // Where they land on her: both claws, both stalks, and the middle of her head.
  const lands = [[-78, -74, -14], [78, -74, 14], [-34, -118, -8], [34, -118, 8], [0, -62, 0]];
  return {
    beside: { x: 30, y: -250 },
    max: 5,
    things: () => [{ ...pinch.middle, r: PINCH_R }, { x: -190, y: -270, r: PLATE_R }],
    async beat(i) {
      pinch.look(-1, 0);
      pinch.rig.claws(i % 2 ? 0 : 46, i % 2 ? 46 : 0);
      kit.after(220, () => pinch.rig.claws(0));
      const p = prop(game, plate(kit, i), { x: pinch.x - 70, y: pinch.y - 70, scale: 0.6 });
      tower.push(p);
      await kit.tween(210, (_, k) => {
        const to = at(i);
        p.set({ x: mixNum(-40, to.x, k), y: mixNum(-320, to.y, k) - Math.sin(k * Math.PI) * 60, scale: 0.6 + k * 0.4, rot: k * 360 });
      }, 'linear');
      p.set({ rot: 0 });
      sounds.clink(i);
      tower.forEach((q, j) => { q.squash(); q.to({ x: at(j).x + (j - i / 2) * 3 }, 120, 'back'); });
    },
    async punch() {
      const { rig } = pinch;
      sounds.hic();
      flop.bulge.nudge(1.6);
      flop.peekOut(1500);
      rig.glad(1.4);
      rig.eyes('wide');
      rig.mouth('m-oh');
      const flying = tower.map((p, i) => {
        const from = { x: p.x, y: p.y };
        return kit.tween(620 + i * 45, (_, k) => {
          const [dx, dy] = lands[i];
          p.set({ x: mixNum(from.x, pinch.x + dx, k), y: mixNum(from.y, pinch.y + dy, k) - Math.sin(k * Math.PI) * (190 - i * 12), rot: k * 720 * (i % 2 ? 1 : -1) });
        }, 'linear').then(() => { sounds.clink(i); p.remove(); wearPlates(tower.slice(0, i + 1)); });
      });
      const wearPlates = done => pinch.wear(done.map((_, i) => { const [x, y, rot] = lands[i]; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(.86)">${plate(kit, i)}</g>`; }).join(''));
      await Promise.all(flying);
      rig.claws(8);
      rig.open(0);
      rig.mouth('m-stern');
      await kit.wait(700);
      rig.eyes('open');
    },
    home: { ms: 1100, how: { high: 0, silent: true } },
  };
}

// ---------------------------------------------------------------- the starfish
// Done when it lands: the wobble after that may go on into the next hop.
const HOP_CROUCH = 110;
function hopTo(kit, thing, { x, y }, ms, height) {
  thing.hop(x, y, ms, height);
  return kit.wait(HOP_CROUCH + ms);
}

const CLOTH = { x: 90, y: -215 }, CAKE = { x: 96, y: -232 };

function picnic(game) {
  const { kit, pinch } = game;
  const sheet = prop(game, cloth(kit), CLOTH);
  const cake = prop(game, cupcake(kit), { ...CAKE, scale: 0 });
  sheet.el.parentNode.insertBefore(sheet.el, pinch.el);
  return {
    sheet, cake,
    spread() {
      kit.sfx('whoosh', { pitch: 1.3, vol: 0.5 });
      sheet.to({ scale: 1 }, 260, 'back');
      cake.set({ x: pinch.x - 60, y: pinch.y - 70 });
      cake.to({ scale: 1 }, 160);
      return hopTo(kit, cake, CAKE, 260, 70).then(() => kit.wait(130));
    },
    async clear() {
      cake.to({ scale: 0 }, 220, 'in').then(() => cake.remove());
      await sheet.to({ scale: 0, rot: 40 }, 280, 'in');
      sheet.remove();
    },
  };
}

// Her cupcake goes for a walk, from star to star.
function cupcakeWalk(game) {
  const { kit, pinch } = game, stars = hiddenGuest(game, 'star');
  const route = [0, 3, 4, 1, 2];
  let set = null, on = null;
  const step = async i => {
    const star = stars[route[i % 5]];
    if (on) on.blinkOut();
    on = star;
    star.peekOut();
    star.sing(0.6);
    kit.sfx('giggle', { pitch: 1.5, vol: 0.5 });
    await hopTo(kit, set.cake, { x: star.at.x, y: star.at.y - 46 }, 230, 80);
    star.bulge.nudge(0.6);
  };
  return {
    beside: { x: 250, y: -240 },
    max: 5,
    things: () => [{ x: set?.cake.x ?? CAKE.x, y: set?.cake.y ?? CAKE.y, r: CAKE_R }, ...stars.map(s => ({ ...s.at, r: STAR_R }))],
    async beat(i) {
      if (!set) {
        set = picnic(game);
        pinch.go({ x: 262, y: -236 }, 200);
        await set.spread();
        pinch.look(1, -0.4);
        pinch.rig.mouth('m-smile');
        pinch.rig.glad(0.2);
      }
      return step(i);
    },
    // It is back, with one small bite gone.
    async punch() {
      on?.blinkOut();
      set.cake.art(cupcake(kit, { bite: true }));
      kit.sfx('munch');
      await set.cake.hop(CAKE.x, CAKE.y, 300, 90);
      pinch.rig.mouth('m-stern');
      pinch.rig.stern = 1.3;
      for (const [x, y] of [[-1, 0.4], [0, 0.6], [-1, 0.4]]) {
        pinch.look(x, y);
        pinch.rig.glad(x ? 0.9 : 0);
        pinch.rig.eyes(x ? 'wide' : 'open');
        kit.sfx('click', { pitch: 0.9, vol: 0.4 });
        await kit.wait(400);
      }
      await set.clear();
    },
  };
}

// She wants to make a wish. The starfish have other plans for her candle.
function candle(game) {
  const { kit, pinch, sounds } = game, stars = hiddenGuest(game, 'star');
  const order = [3, 0, 4, 1, 2];
  let set = null;
  const cake = lit => set.cake.art(cupcake(kit, { lit }));
  const puff = star => {
    star.peekOut(420);
    sounds.fff();
    const from = game.sheet.toStage(star.at), to = game.sheet.toStage({ x: CAKE.x, y: CAKE.y - 95 });
    game.bubble(from, to, 11, 200);
  };
  return {
    beside: { x: 250, y: -240 },
    max: 5,
    things: () => [{ ...CAKE, r: CAKE_R }, ...stars.map(s => ({ ...s.at, r: STAR_R }))],
    async beat(i) {
      if (!set) {
        set = picnic(game);
        pinch.go({ x: 236, y: -222 }, 200);
        await set.spread();
      }
      cake(true);
      pinch.clack();
      kit.note(['C5', 'D5', 'E5', 'G5', 'A5'][i], { type: 'bell', vol: 0.35 });
      pinch.look(-1, 0.2);
      pinch.rig.eyes('shut');
      pinch.rig.mouth('m-smile');
      await kit.wait(130);
      puff(stars[order[i % 5]]);
      await kit.wait(110);
      cake(false);
      game.puff({ x: CAKE.x, y: CAKE.y - 100 }, '#C6CCDD');
      pinch.rig.eyes('open');
      pinch.rig.mouth('m-wave');
    },
    // All five puff at once and the cream lands on her head.
    async punch() {
      const { rig } = pinch;
      cake(true);
      pinch.clack();
      rig.eyes('shut');
      await kit.wait(160);
      stars.forEach(puff);
      await kit.wait(120);
      set.cake.art(cupcake(kit, { cream: false }));
      kit.sfx('splash', { pitch: 1.4, vol: 0.6 });
      const hat = prop(game, creamHat(kit), { x: CAKE.x, y: CAKE.y - 20, scale: 1 });
      rig.eyes('wide');
      rig.glad(1);
      await kit.tween(430, (_, k) => hat.set({ x: mixNum(CAKE.x, pinch.x, k), y: mixNum(CAKE.y - 20, pinch.y - 48, k) - Math.sin(k * Math.PI) * 170, rot: k * 360 }), 'linear');
      hat.remove();
      pinch.wear(`<g transform="translate(0 -46) scale(1.15)">${creamHat(kit)}</g>`);
      kit.sfx('drop', { pitch: 0.8 });
      rig.flat.kick(7);
      rig.eyes('open');
      await kit.wait(260);
      rig.mouth('m-open');
      kit.sfx('munch', { pitch: 1.3 });
      await kit.wait(260);
      rig.mouth('m-smile');
      rig.stern = 0;
      for (let i = 0; i < 2; i++) {
        rig.flat.kick(5);
        await kit.wait(170);
      }
      await set.clear();
    },
  };
}

// ---------------------------------------------------------------- Shush
// He shoots her home. spin: turns she makes on the way.
async function blownHome(game, eel, { ms, high, spin }) {
  const { kit, pinch, sounds } = game;
  game.hush = true;
  sounds.shhh();
  eel.shout();
  game.jet(eel.faceSpot);
  const { rig } = pinch;
  rig.eyes('wide');
  rig.mouth('m-open');
  rig.claws(70);
  pinch.takeOff();
  game.reef.openDoor(true);
  await pinch.go(() => pinch.doorstep(), ms, { high, silent: true, turn: spin * 360, easing: 'linear' });
  pinch.rot = 0;
  game.hush = false;
}

// She lies down for a nap across his back while he swells and swells.
function nap(game) {
  const { kit, pinch } = game, [eel] = hiddenGuest(game, 'eel');
  const bed = { x: 0, y: eelV(0) - 42 };
  let bubble = null;
  const nose = r => ({ x: pinch.x + 34 + r * 0.8, y: pinch.y - 6 - r * 0.6 });
  const cushionAt = { x: bed.x - 78, y: bed.y + 6 };
  let soft = null;
  return {
    beside: { x: 0, y: -190 },
    max: 3,
    endsOnTouch: true,
    things: () => [{ ...nose(40), r: BUBBLE_R }],
    async beat(i) {
      const r = [26, 40, 54][Math.min(2, i)];
      if (!i) {
        soft = prop(game, pillow(kit), cushionAt);
        soft.el.parentNode.insertBefore(soft.el, pinch.el);
        soft.to({ scale: 1 }, 200, 'back');
        await pinch.go(bed, 260, { high: 60 });
        pinch.rig.flat.target = 0.55;
        pinch.rig.lean.target = -14;
        pinch.rig.glad(-0.7);
        pinch.rig.eyes('shut');
        pinch.rig.mouth('m-oh');
        pinch.rig.claws(60, 40);
        bubble = prop(game, noseBubble(), nose(20));
        bubble.breathe(0.08, 900);
      }
      kit.sfx('snore', { pitch: 1.4 });
      bubble.to({ scale: r / 50, ...nose(r) }, 420, 'back');
      eel.bulge.swollen = 0.02 + i * 0.022;
      eel.holdBreath(i);
    },
    async punch() {
      kit.sfx('pop', { pitch: 1.3 });
      const at = game.sheet.toStage(nose(40));
      kit.puff(at.x, at.y, { color: '#7FE0E4', n: 7 });
      bubble?.remove();
      eel.bulge.swollen = 0;
      pinch.rig.flat.target = pinch.rig.lean.target = 0;
      soft?.to({ rot: 300, scale: 0, x: 300, y: -300 }, 700).then(() => soft.remove());
      await blownHome(game, eel, { ms: 900, high: 60, spin: 3 });
      // Lands on her feet, and holds up a claw: shh yourself.
      pinch.rig.flat.kick(9);
      pinch.rig.glad(0.3);
      pinch.rig.eyes('open');
      pinch.rig.mouth('m-stern');
      await kit.wait(260);
      pinch.look(-1, 0.2);
      pinch.rig.claws(-20, 60);
      game.sounds.fff();
      await kit.wait(480);
    },
    home: { ms: 220, how: { silent: true } },
  };
}

// Down his waves from head to tail, stalks flying. Again!
function slide(game) {
  const { kit, pinch } = game, [eel] = hiddenGuest(game, 'eel');
  const on = u => ({ x: u, y: eelV(u) - 78 });
  return {
    beside: { x: 210, y: -190 },
    max: 3,
    gap: 700,
    things: () => [{ ...pinch.middle, r: PINCH_R }],
    async beat(i) {
      const { rig } = pinch;
      eel.bulge.swollen = 0.02 + i * 0.02;
      eel.holdBreath(i);
      await pinch.go(on(320), i ? 170 : 220, { high: i ? 120 : 60 });
      rig.claws(-20);
      rig.glad(1.4);
      rig.eyes('wide');
      rig.mouth('m-open');
      rig.stern = 0;
      kit.sfx('whoosh', { pitch: 0.9 + i * 0.2 });
      kit.sfx('slide', { pitch: 1.4, vol: 0.4 });
      await kit.tween(480, k => {
        const u = 320 - k * 640, p = on(u);
        pinch.x = p.x;
        pinch.y = p.y;
        pinch.rot = (Math.atan2(eelV(u + 20) - eelV(u - 20), 40) * 180) / Math.PI;
      }, 'inOut');
      pinch.rot = 0;
      rig.flat.kick(6);
    },
    async punch() {
      eel.bulge.swollen = 0;
      await blownHome(game, eel, { ms: 900, high: 330, spin: 2 });
      kit.sfx('click', { pitch: 0.6 });
    },
    home: { ms: 260, how: { silent: true } },
  };
}

// The six jokes: A and B for each of the three guests she meets.
export const GAGS = { flop: [cushion, plates], stars: [cupcakeWalk, candle], eel: [nap, slide] };

const FIRST = 1400, SECOND = 1800, THIRD = 2250, UNTOUCHED = 2700; // ms, the last three after beat 1

// Plays the beats: by themselves, or at once for a child who touches the right thing.
class Player {
  constructor(game, gag) {
    Object.assign(this, { game, gag, beats: 0, time: 0, lastBeat: -1e4, lastTouch: null, playing: true });
    this.nextBeat();
    this.done = new Promise(resolve => { this.finish = resolve; });
    this.stop = game.kit.frame(dt => this.step(dt));
  }

  nextBeat() {
    this.lastBeat = this.time;
    this.wanted = false;
    this.beating = true;
    this.beat = this.gag.beat(this.beats++).then(() => { this.beating = false; });
  }

  // One beat at a time. A tap that comes too early for the next one is kept until then.
  touch(p, sliding) {
    if (!this.playing || !this.gag.things().some(t => dist(t, p) < t.r)) return false;
    if (this.gag.endsOnTouch) this.end();
    else if (this.beats < this.gag.max && (!sliding || this.isTimeFor(330))) {
      this.wanted = true;
      this.answer();
    }
    return true;
  }

  isTimeFor(gap) { return !this.beating && this.time - this.lastBeat >= Math.max(this.gag.gap || 250, gap); }

  answer() {
    if (!this.wanted || !this.isTimeFor(0)) return;
    this.lastTouch = this.time;
    this.nextBeat();
  }

  step(dt) {
    this.time += dt;
    this.answer();
    const { time, lastTouch } = this;
    if (lastTouch !== null) {
      if (time - lastTouch > (this.beats >= this.gag.max ? Math.max(400, this.gag.gap || 0) : 1200)) this.end();
      return;
    }
    if (this.beats === 1 && time > SECOND) this.nextBeat();
    else if (this.beats === 2 && time > Math.max(THIRD, SECOND + (this.gag.gap || 0))) this.nextBeat();
    else if (time > Math.max(UNTOUCHED, SECOND + 2 * (this.gag.gap || 0) + 100)) this.end();
  }

  async end() {
    this.playing = false;
    this.stop();
    await this.beat;
    this.finish();
  }
}

// She comes out from where she was peeping, finds nobody, and the joke runs its course.
// Says how she goes home afterwards.
export async function playGag(game, makeGag) {
  const { kit, pinch } = game;
  const gag = makeGag(game);
  await pinch.comeOut(gag.beside, 700);
  await Promise.all([pinch.lookAround(), kit.wait(FIRST - 700)]);
  pinch.rig.glad(0);
  pinch.rig.mouth('m-stern');
  const player = (game.gag = new Player(game, gag));
  await player.done;
  await gag.punch();
  game.gag = null;
  return gag.home || { ms: 1100, how: {} };
}
