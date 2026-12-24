// The town puts all the pieces together and answers the child: what a finger holds, pokes and drops.
// What happens to Bernard afterwards is told in street.js and finale.js.
import { createLayout } from './layout.js';
import { createSounds } from './sounds.js';
import { createTalk } from './talk.js';
import { createPigeons } from './pigeons.js';
import { Scenery } from './scenery.js';
import { Glass } from './glass.js';
import { Shelf } from './shelf.js';
import { Postman } from './postman.js';
import { Recipe } from './recipe.js';
import { snackArt, snackPatterns } from './snack-art.js';
import { POKES } from './acts.js';
import { LINES } from './lines.js';
import { fly } from './motion.js';

const BEAT = 1000; // the frog's bounce, and everything that keeps time with her
const POKE_QUIET = 1200;
const ASK_FOR = 6000; // a question stays open for so long without a touch,
const ASK_AT_MOST = 16000; // and for so long when a child pokes at everything but the snacks

export function createTown(kit) {
  const layout = createLayout(kit);
  const sounds = createSounds(kit);
  const talk = createTalk(kit);
  kit.stage.defs(snackPatterns(kit));

  const town = {
    kit, layout, sounds, talk,
    recipe: new Recipe(),
    stops: [], stickers: [], hands: [], gifts: {}, round: 0,
    hover: null, still: false, asking: false, running: false, lookUp: false,
    show: null, // the performance everybody is watching just now
    jamSeen: false, watchingJam: false, jamShowing: false, jamDue: () => false,
    reach: { glass: 170, bernard: 130, face: 110 },
    now: 0, lastTouch: 0, lastPoke: 0, quietUntil: 0, askedAt: 0, helpUntil: 0, lastLanded: 0, landedOnce: false, passedOnce: false,
  };
  town.beat = createBeat(town);
  town.scenery = new Scenery(kit, layout);
  town.bernard = new Postman(kit, layout, sounds, {
    // As long as the glass still waits for something he has time for another try. Not in the finale: that jump is the one.
    mayDream: () => !town.finale && !town.running && town.recipe.waiting >= 0,
    dreaming: () => town.chorus(),
  });
  town.pigeons = createPigeons(town);
  town.glass = new Glass(kit, () => layout.glass, { count: 1 });
  town.shelf = new Shelf(kit, layout, {
    sounds,
    beat: () => town.beat.phase,
    targets: snack => targets(town, snack),
    lifted: () => { town.quietUntil = 0; town.lastPoke = 0; },
    hovered: (snack, target) => hovered(town, snack, target),
    dropped: (snack, target) => dropped(town, snack, target),
    poked: (snack, pt) => {
      if (town.touched(pt)) return false;
      poked(town);
      return true;
    },
  });

  Object.assign(town, {
    take: name => take(town, name),
    send: (band, from, options) => send(town, band, from, options),
    pokedFace: (stop, person) => pokedFace(town, stop, person),
    pokedSticker: sticker => pokedSticker(town, sticker),
    pokedScenery: (stop, what, pt) => pokedScenery(town, stop, what, pt),
    touched: pt => touched(town, pt),
    playRecipe: () => playRecipe(town),
    // The pigeons stop everything and lean in when he jumps, a bit further each round.
    chorus: () => town.pigeons.leanIn(town.round / 3, 1000 + town.bernard.hang),
    nextMove: () => nextMove(town),
  });

  const { bernard, glass, scenery } = town;
  kit.tap(bernard.sprite, pt => { if (!town.touched(pt)) bernard.poked(); }, { hit: 85 });
  kit.tap(glass.sprite, pt => { pokedGlass(town, pt); });
  kit.tap(scenery.floor, pt => { if (!town.touched(pt)) pokedNothing(town, pt); });
  kit.frame((dt, t) => direct(town, dt, t));
  // The voice button ends with this call, and whoever asks for help gets it: hand, glow and wave.
  const { showHint } = kit;
  kit.showHint = () => {
    helpNow(town);
    showHint();
  };
  return town;
}

// --- the common beat ---
function createBeat(town) {
  const { kit } = town;
  const beat = { phase: 0, rate: 1, count: 0, landing: () => new Promise(resolve => waiting.push(resolve)) };
  let waiting = [], until = 0;
  // Bends the beat so that she lands exactly in so many ms.
  beat.landIn = ms => {
    const laps = Math.max(1, Math.round(beat.phase + ms / BEAT));
    beat.rate = Math.max(0.5, Math.min(1.5, ((laps - beat.phase) * BEAT) / ms));
    until = town.now + ms;
  };
  kit.frame(dt => {
    if (town.still) return;
    if (town.now >= until) beat.rate = 1;
    beat.phase += (dt * beat.rate) / BEAT;
    if (beat.phase < 1) return;
    beat.phase -= 1;
    beat.count++;
    town.stops.forEach(s => s.landed());
    waiting.splice(0).forEach(resolve => resolve());
  });
  return beat;
}

// --- where a snack may be let go ---
function targets(town, snack) {
  const { kit, layout, glass, bernard, reach } = town;
  const top = glass.top(), foot = glass.spot();
  const zones = [top.y, (top.y + foot.y) / 2, foot.y - 60].map(y => ({ x: foot.x, y, r: reach.glass, kind: 'glass' }));
  if (zones.some(z => kit.near(snack.sprite, z, z.r))) return zones;
  zones.push({ x: bernard.anchor(), y: layout.ground - 99 * bernard.k(), r: reach.bernard, kind: 'bernard' });
  return [...zones, ...town.hands.flatMap(stop => stop.faces(reach.face))];
}

function hovered(town, snack, target) {
  if (!target) {
    town.hover = null;
    return;
  }
  const same = town.hover && town.hover.kind === target.kind && town.hover.person === target.person;
  town.hover = { ...target, snack: snack.name, since: same ? town.hover.since : town.now };
}

function dropped(town, snack, target) {
  const from = { x: snack.sprite.x, y: snack.sprite.y };
  if (town.touched(from)) return false;
  if (target.kind === 'face') return feed(town, snack.name, target, from);
  const band = town.take(snack.name);
  if (!band) {
    town.kit.sfx('boing', { pitch: 1.2, vol: 0.7 });
    if (target.kind === 'glass') {
      town.glass.squeeze = 1;
      town.pranks.bounced();
    } else town.bernard.squish(0.16);
    return false;
  }
  if (target.kind === 'bernard') {
    town.bernard.honk(0.2);
    town.bernard.squish(0.1);
    town.send(band, from, { ms: 300, arc: 150 });
  } else {
    town.send(band, from);
  }
  return true;
}

// Takes the band this snack belongs to. The pigeon's layer makes way for a right answer.
function take(town, name) {
  const { recipe } = town;
  const i = recipe.landing(name);
  if (i < 0) return null;
  const old = recipe.bands[i];
  if (old) town.pranks.throwOut(old);
  return (recipe.bands[i] = { snack: name, landed: false });
}

// The snack goes over the rim, sinks, and spreads out: PLOP.
async function send(town, band, from, { ms = 130, arc = 30, hold } = {}) {
  const { kit, glass, recipe, sounds } = town;
  const k = 0.95;
  const flyer = kit.stage.add(`<g transform="translate(0 60)">${snackArt(kit, band.snack)}</g>`, { ...from, layer: 'front' });
  flyer.el.setAttribute('pointer-events', 'none');
  const mouth = () => ({ x: glass.top().x, y: glass.top().y - 46 });
  if (hold) {
    await fly(kit, flyer, () => from, hold, 120, { scale: [1, 0.8] });
    await fly(kit, flyer, hold, hold, 200, { scale: [0.8, 0.8] });
    kit.sfx('whoosh', { vol: 0.5 });
    await fly(kit, flyer, hold, mouth, 400, { arc: 190, spin: 360, scale: [0.8, k] });
  } else {
    await fly(kit, flyer, () => from, mouth, ms, { arc, scale: [1, k] });
  }
  const slot = () => recipe.bands.indexOf(band);
  // Dances on the rim for as long as the straw is still busy with what was there before.
  while (glass.holds(slot())) await fly(kit, flyer, mouth, mouth, 120, { arc: 14, scale: [k, k] });
  await fly(kit, flyer, mouth, () => glass.middleOf(Math.max(0, slot())), 120, { ease: 'in', scale: [k, 0.7] });
  flyer.remove();
  if (!recipe.bands.includes(band)) return;
  band.layer = glass.add(band.snack, slot());
  glass.plop(band.layer);
  kit.sfx('bubble', { pitch: 0.7, vol: 1.3 });
  kit.sfx('splash', { vol: 0.3, pitch: kit.rand(0.9, 1.15) });
  sounds.motif(band.snack);
  band.landed = true;
  town.lastLanded = town.now;
  town.landedOnce = true;
  town.pranks.landed(band);
  town.onLanded?.(band);
}

// --- a neighbour is handed a snack ---
function feed(town, name, { stop, person }, from) {
  const { kit, recipe, talk } = town;
  const i = recipe.landing(name);
  const turn = i >= 0 && (town.finale || stop.index === recipe.at + i);
  if (stop.busy) {
    kit.sfx('boing', { pitch: 1.1, vol: 0.7 });
    if (!turn) return false;
    town.send(town.take(name), from, { ms: 340, arc: 190 });
    return true;
  }
  if (!turn) {
    pointOn(town, stop, person, i);
    return false;
  }
  const band = town.take(name);
  if (!town.passedOnce) talk.say(LINES.passedOn);
  town.passedOnce = true;
  const front = () => { const h = stop.headOf(person); return { x: h.x, y: h.y + 26 }; };
  kit.sfx('squeak', { pitch: 0.9, vol: 0.4 });
  person.act(async () => {
    const reach = 1 / person.scale;
    person.mood({ big: true }, 'open');
    await person.to({ lx: -34 * reach, ly: 22 * reach, rx: 34 * reach, ry: 22 * reach, hy: 0 }, 120);
    person.to({ lookX: -1, lookY: 1, hrot: -7 }, 120);
    await kit.wait(200);
    person.mood({ happy: true }, 'open');
    await person.to({ lx: -84, ly: -40, rx: 60, ry: -60, hrot: -12, hy: -10 }, 130, 'back');
    await kit.wait(220);
  });
  town.send(band, from, { hold: front });
  return true;
}

// "Not me. Them!" No band open at all: then it is the pigeon's doing, or Bernard is on his way.
function pointOn(town, stop, person, i) {
  const { kit, talk, recipe } = town;
  const next = i >= 0 && !town.finale ? town.stops[recipe.at + i] : null;
  const to = next ? next.headOf(next.main) : town.pranks.culprit()?.sprite || town.bernard.middle();
  const me = stop.headOf(person);
  person.acting = null;
  person.toward = to.x < me.x ? -1 : 1;
  person.pointDy = Math.max(-70, Math.min(90, ((to.y - me.y) / town.layout.k / person.scale) * 0.4));
  person.pointUntil = town.now + 700;
  kit.sfx('hum', { pitch: 1.5, vol: 0.5 });
  if (!next) return;
  next.waveUntil = town.now + 1600;
  town.stickers.find(s => s.slot === i)?.hop();
  kit.after(180, () => kit.sfx('ding', { vol: 0.7 }));
  talk.say(LINES.notYet(next.kind));
}

// --- pokes ---
function touched(town, pt) {
  town.lastTouch = town.now;
  town.thirsty = false;
  return !!town.onTouch?.(pt);
}

function poked(town) {
  town.lastTouch = town.now;
  town.lastPoke = town.now;
  town.quietUntil = town.now + POKE_QUIET;
}

function pokedFace(town, stop, person) {
  const { kit, sounds } = town;
  if (town.touched(stop.headOf(person))) return;
  poked(town);
  const poke = POKES[person.kind];
  const scene = { kit, sounds, head: () => stop.headOf(person) };
  poke.sound(scene);
  town.stickers.find(s => s.door === stop.kind)?.hop();
  if (stop.busy || person.acting) person.wobble?.('hrot', 6, 260, 2);
  else poke.act(person, scene);
}

function pokedSticker(town, sticker) {
  const stop = town.stops[town.recipe.at + sticker.slot];
  if (stop && !town.touched(sticker.spot())) pokedFace(town, stop, stop.main);
}

function pokedNothing({ kit, scenery, layout }, pt) {
  const mid = layout.wire.x + layout.wire.gap;
  if ([mid - 200, mid + 210].some(x => kit.near(pt, { x, y: scenery.wireY(x) + 38 }, 70))) {
    scenery.lamps(!scenery.lit);
    kit.sfx('ding', { pitch: scenery.lit ? 1.1 : 0.8 });
    return;
  }
  kit.sfx('tap');
  kit.puff(pt.x, pt.y, { n: 4 });
}

const SCENERY = {
  mat: ({ kit }) => kit.sfx('boing', { vol: 0.6 }),
  washing({ kit }, stop) {
    kit.sfx('rustle');
    const pieces = ['n-pants', 'n-cloth'].map(c => stop.find(c));
    pieces.forEach(el => { el.dataset.home ||= el.getAttribute('transform'); });
    kit.tween(700, (_, k) => pieces.forEach((el, i) => el.setAttribute('transform', `${el.dataset.home} rotate(${(Math.sin(k * 14 + i) * 16 * (1 - k)).toFixed(1)})`)), 'linear');
  },
  pot({ kit }, stop) {
    kit.sfx('rustle', { pitch: 1.2 });
    const pot = stop.find('n-pot');
    kit.tween(500, (_, k) => pot.setAttribute('transform', `translate(112 -314) rotate(${(Math.sin(k * 16) * 9 * (1 - k)).toFixed(1)})`), 'linear');
  },
  flap({ kit, sounds }, stop) {
    sounds.knock();
    const lid = stop.find('n-flap-lid'), eyes = stop.find('n-flap-eyes');
    if (stop.busy) return;
    kit.after(320, () => {
      eyes.removeAttribute('display');
      kit.sfx('click', { pitch: 0.7 });
      lid.setAttribute('transform', 'translate(0 -11) scale(1 .25)');
    });
    kit.after(1300, () => {
      eyes.setAttribute('display', 'none');
      lid.removeAttribute('transform');
    });
  },
  jam({ kit }, stop) {
    kit.sfx('bubble', { pitch: 0.5 });
    const berry = stop.find(`n-berry${kit.int(0, 2)}`), home = (berry.dataset.home ||= berry.getAttribute('transform'));
    const jam = stop.find('n-jam');
    kit.tween(520, (_, k) => {
      berry.setAttribute('transform', `translate(0 ${(-Math.sin(Math.PI * k) * 26).toFixed(1)}) ${home}`);
      const dent = Math.sin(k * 12) * 0.04 * (1 - k);
      jam.setAttribute('transform', `scale(${(1 + dent).toFixed(3)} ${(1 - dent * 3).toFixed(3)})`);
    }, 'linear');
  },
  jar: ({ kit }) => kit.note('E5', { type: 'bell', ms: 120, vol: 0.4 }),
  wall: ({ kit }) => kit.sfx('tap', { pitch: 0.8 }),
};
function pokedScenery(town, stop, what, pt) {
  if (town.touched(pt)) return;
  SCENERY[what](town, stop);
  town.kit.puff(pt.x, pt.y, { n: 4 });
}

function pokedGlass(town, pt) {
  const { kit, glass, thirsty } = town;
  if (town.touched(pt)) return;
  if (!thirsty) return playRecipe(town);
  kit.sfx('pluck', { pitch: 1.2 });
  glass.squeeze = 1;
}

// The glass plays what is in it, from the bottom up, and asks for what is missing.
function playRecipe(town) {
  const { kit, glass, recipe, sounds } = town;
  helpNow(town);
  const filled = recipe.bands.findIndex(b => !b?.landed || b.drunk);
  const layers = glass.layers.filter(l => l.fill > 0.9 && (filled < 0 || l.slot < filled)).sort((a, b) => a.slot - b.slot);
  if (!layers.length) {
    kit.sfx('ding', { pitch: 0.8 });
    glass.squeeze = 1;
  }
  layers.forEach((layer, i) => kit.after(i * 480, () => {
    glass.jump(layer);
    sounds.motif(layer.snack, 0.9);
  }));
  const next = !town.finale && town.stops[recipe.at + recipe.waiting];
  if (recipe.waiting >= 0 && next) kit.after(layers.length * 480, () => {
    next.waveUntil = town.now + 1500;
    town.stickers.find(s => s.slot === recipe.waiting)?.hop();
    kit.sfx('ding', { vol: 0.6 });
  });
}

// --- "What comes first?" ---
// Glow, wave and hand answer that question, so they wait: until it has been asked and the child
// has had some quiet time to think, or until somebody asks for help.
function answered({ asking, askedAt, now, helpUntil, lastTouch, lastLanded }) {
  if (!asking || now < helpUntil) return true;
  return now - Math.max(askedAt, lastTouch) > ASK_FOR || now - Math.max(askedAt, lastLanded) > ASK_AT_MOST;
}
function helpNow(town) { town.helpUntil = town.now + ASK_FOR; }

// --- every frame: who waves, what glows, where everybody looks ---
function direct(town, dt, t) {
  const { recipe, glass, bernard, stops, stickers, hover, shelf, kit } = town;
  town.now = t;
  const idle = !town.landedOnce && town.lastPoke && t - town.lastPoke > 900 && !shelf.snacks.some(s => s.held || s.tricking);
  if (idle) {
    town.lastPoke = 0;
    town.quietUntil = 0;
    kit.showHint();
  }
  // A snack in the hand is a child who is thinking.
  if (shelf.snacks.some(s => s.held)) town.lastTouch = t;
  const waiting = recipe.waiting;
  const lit = answered(town) && !glass.holds(waiting);
  const wanted = hover ? recipe.landing(hover.snack) : -1;
  const turn = hover?.person && (town.finale ? wanted >= 0 : wanted >= 0 && hover.stop.index === recipe.at + wanted);
  const showing = hover && (!hover.person || turn) ? wanted : -1;
  glass.lit = recipe.bands.map((_, i) => (i === showing ? 1.3 : i === waiting && lit ? 1 : town.finale && i === waiting ? 0.7 : 0));
  stickers.forEach(s => { s.glow = glass.lit[s.slot] && s.k === 1 ? Math.min(1, glass.lit[s.slot]) : 0; });

  for (const stop of stops) {
    const waves = !town.finale && !stop.busy && ((lit && waiting >= 0 && stop.index === recipe.at + waiting) || t < (stop.waveUntil || 0));
    for (const person of stop.people) {
      person.attitude = 'rest';
      if (town.lookUp) person.attitude = 'up';
      else if (t < (person.pointUntil || 0)) person.attitude = 'point';
      else if (hover?.person === person && t - hover.since > 150) {
        person.attitude = turn ? 'open' : 'lean';
        const next = !town.finale && stops[recipe.at + wanted];
        person.toward = next && next.index < stop.index ? -1 : 1;
      } else if (person === stop.main && (waves || town.hail)) person.attitude = 'wave';
    }
  }
  const tries = hover && !hover.person && showing >= 0 && bernard.activity === 'idle' && !town.running;
  bernard.tryOn(tries ? hover.snack : null, t, dt);
  if (bernard.activity === 'idle' && !town.running) bernard.watch(shelf.held?.sprite, dt);
}

// --- what should the child do now ---
function nextMove(town) {
  const { shelf, recipe, glass, pranks } = town;
  if (town.move) return town.move();
  if (shelf.snacks.some(s => s.held) || town.now < town.quietUntil) return null;
  if (pranks.move()) return pranks.move();
  if (town.thirsty) return { tap: { x: glass.top().x + 22, y: glass.middleOf(0).y } };
  // While there is something to watch nobody is asked to do anything, and nobody is told the answer to a question.
  if (town.show || town.jamShowing || pranks.busy() || !answered(town)) return null;
  const name = recipe.needed.find(n => shelf.find(n));
  const snack = name && shelf.find(name);
  return snack?.ready ? { drag: [snack.sprite, glass.top()] } : null;
}
