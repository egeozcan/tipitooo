// Enumerates every spoken line across the menu, shell, kit, and all 24 games,
// verifies 100% Turkish translation coverage, and prints all unique Turkish clips.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { GAMES } from '../src/registry.js';
import { UI, GAMES_TR, translateSpeech, BBS_AGAIN_TAIL } from '../src/i18n.js';

const root = resolve(new URL('..', import.meta.url).pathname);
const load = rel => import(pathToFileURL(resolve(root, rel)).href);

const english = new Set();
const turkishDirect = new Set();

function addEn(val) {
  if (!val) return;
  if (typeof val === 'string') {
    const s = val.trim();
    if (s) english.add(s);
  } else if (Array.isArray(val)) {
    val.forEach(addEn);
  } else if (typeof val === 'object') {
    Object.values(val).forEach(addEn);
  }
}

// 1. UI, menu, shell, kit
addEn(UI.en.tipiSay);
Object.values(UI.en.lands).forEach(l => addEn(l.say));
addEn(UI.en.winLines);
addEn(UI.en.praise);
turkishDirect.add(UI.tr.langGreeting);
turkishDirect.add(UI.tr.tipiSay);
Object.values(UI.tr.lands).forEach(l => turkishDirect.add(l.say));
UI.tr.winLines.forEach(s => turkishDirect.add(s));
UI.tr.praise.forEach(s => turkishDirect.add(s));
Object.values(GAMES_TR).forEach(g => turkishDirect.add(g.say));
turkishDirect.add(BBS_AGAIN_TAIL);

// 2. All 24 games
// baby-house
{ const { LINES } = await load('games/baby-house/lines.js'); addEn(LINES); }

// bathtub-moose
{
  const { LINES } = await load('games/bathtub-moose/lines.js');
  addEn(LINES);
  const guests = ['seal', 'turtle', 'lobster', 'octopus', 'puffin', 'cat'];
  const toys = ['duck', 'ball', 'coconut', 'apple', 'anchor', 'spoon', 'key', 'saucepan'];
  const founds = ['sock', 'toothbrush', 'duck'];
  guests.forEach(w => { addEn(LINES.deck(w)); addEn(LINES.found(w)); addEn(LINES.upGoes(w)); });
  toys.forEach(t => { addEn(LINES.floats(t)); addEn(LINES.sinks(t)); });
  founds.forEach(t => addEn(LINES.gulls(t)));
}

// boom-boom-squeak
{
  const { LINES, WORD, cap } = await load('games/boom-boom-squeak/lines.js');
  addEn(LINES);
  Object.values(WORD).forEach(w => addEn(`${cap(w)}!`));
  addEn(LINES.again(['Boom', 'squeak', 'boing']));
}

// button-up
{
  const { LINES, NOISE, missLine } = await load('games/button-up/lines.js');
  addEn(LINES);
  for (const w of ['baker', 'driver', 'florist', 'band']) {
    addEn(LINES.dress.first(w));
    addEn(LINES.dress.second(w));
    addEn(LINES.shut(w));
  }
  addEn(LINES.dress.again());
  addEn(LINES.dress.third());
  addEn(LINES.dress.fourth());
  addEn(LINES.mayor.baker());
  addEn(LINES.mayor.driver());
  for (const [kid, noise] of Object.entries(NOISE)) {
    addEn(LINES.mayor.florist(noise));
    addEn(LINES.finale.hat(noise));
    addEn(LINES.finale.reveal(`${kid}s`));
    addEn(LINES.finale.climb(`${kid}s`));
  }
  for (const k of ['snorkel', 'saucepan', 'ring', 'skates']) addEn(missLine({ kind: k }));
  for (const d of [1, 3, 'spots', 'stripes', 'long', 'short', 'feather', 'pompom', 'stars', 'moons', 'bow', 'buckle', 'other']) {
    addEn(missLine({ kind: 'item', detail: d }));
  }
}

// cheeky-chipmunks
{
  const { LINES, fill, nameOf } = await load('games/cheeky-chipmunks/lines.js');
  const items = ['cup', 'trumpet', 'cake', 'hat', 'umbrella', 'pillow', 'phone', 'boot'];
  addEn(LINES.rain.rounds);
  addEn(LINES.rain.knowing);
  addEn(LINES.allFull); addEn(LINES.rollCall); addEn(LINES.swap);
  addEn(LINES.wish); addEn(LINES.found); addEn(LINES.foundUmbrella);
  addEn(LINES.nubFirst); addEn(LINES.nubKnowing); addEn(LINES.roundEnd);
  addEn(LINES.storm); addEn(LINES.askNub); addEn(LINES.again);
  addEn(LINES.sun); addEn(LINES.why); addEn(LINES.otherCheek); addEn(LINES.encore);
  for (const w of items) {
    addEn(nameOf(w));
    addEn(fill(LINES.rain.first, { want: w }));
    addEn(fill(LINES.rain.second, { want: w }));
    addEn(fill(LINES.firstWish, { want: w }));
    addEn(fill(LINES.pairNext, { want: w }));
    addEn(fill(LINES.afterJoke[0], { got: w }));
    addEn(fill(LINES.afterJoke[1], { want: w }));
    addEn(fill(LINES.help, { want: w }));
    for (const g of items) {
      if (g === w) continue;
      addEn(fill(LINES.pair, { got: g, want: w }));
      addEn(fill(LINES.joke[w], { got: g, want: w }));
    }
  }
}

// excuse-me-olga
{
  const { LINES } = await load('games/excuse-me-olga/lines.js');
  addEn(LINES);
  for (const t of ['ball', 'clock', 'kettle', 'bikebell', 'cowbell', 'tinybell']) {
    addEn(LINES.first(t)); addEn(LINES.find(t)); addEn(LINES.belongs(t));
  }
}

// flat-flop
{ const { LINES } = await load('games/flat-flop/lines.js'); addEn(LINES); }

// gulp
{
  const { LINES } = await load('games/gulp/lines.js');
  addEn(LINES);
  const doors = ['cat', 'mouse', 'frog', 'badger'];
  for (const a of doors) {
    addEn(LINES.first(a)); addEn(LINES.next(a)); addEn(LINES.again(a)); addEn(LINES.notYet(a));
    for (const b of doors) if (a !== b) addEn(LINES.order(a, b));
  }
}

// honk-line
{ const { LINES } = await load('games/honk-line/voice.js'); addEn(LINES); }

// laundry-goats
{
  const { LINES } = await load('games/laundry-goats/talk.js');
  addEn(LINES);
  const patterns = ['stripy', 'spotty', 'starry', 'checky'];
  const kinds = ['sock', 'jumper', 'towel', 'shorts', 'hat', 'pyjamas'];
  const dyes = ['red', 'blue', 'green', 'purple', 'orange', 'pink'];
  const goats = ['meh', 'muh', 'mih'];
  for (const p of patterns) {
    addEn(LINES.word(p));
    addEn(LINES.snatch[0](p));
    addEn(LINES.snatch[1]());
    addEn(LINES.clash(p));
    for (const k of kinds) addEn(LINES.name({ pattern: p, kind: k }));
    for (const g of goats) {
      addEn(LINES.onlyLikes(g, p));
      addEn(LINES.lonelyClash(g, p));
    }
  }
  for (const d of dyes) addEn(LINES.round3(d));
}

// llama-la-la
{ const { LINES } = await load('games/llama-la-la/talk.js'); addEn(LINES); }

// popcorn-pony
{
  const { LINES, count, pops } = await load('games/popcorn-pony/lines.js');
  addEn(LINES);
  for (let n = 0; n <= 10; n++) addEn(count(n));
  for (let n = 1; n <= 10; n++) addEn(pops(n));
  for (let n = 1; n <= 5; n++) addEn(LINES.cheerExact(n));
  // All realistic 2-part and 3-part sums to 5, 6, 7 from cobs 1..5
  for (const total of [5, 6, 7]) {
    for (let a = 1; a <= 5; a++) {
      for (let b = 1; b <= 5; b++) {
        if (a + b === total) addEn(LINES.cheerSum([a, b], total));
        for (let c = 1; c <= 5; c++) {
          if (a + b + c === total) addEn(LINES.cheerSum([a, b, c], total));
        }
      }
    }
  }
}

// prickly-hug
{ const { LINES } = await load('games/prickly-hug/lines.js'); addEn(LINES); }

// puffer-seesaw
{
  const { LINES } = await load('games/puffer-seesaw/lines.js');
  addEn(LINES);
  const friends = ['Shrimp', 'Crab', 'Turtle', 'Penguin', 'Octopus'];
  const all = [...friends, 'Whale'];
  for (const f of all) {
    addEn(`${f}!`);
    addEn(LINES.up(f));
    addEn(LINES.upAgain(f));
  }
  for (const f of friends) {
    addEn(LINES.seated(f));
    addEn(LINES.other(f));
    LINES.bubble.forEach(fn => addEn(fn(f)));
  }
  for (let i = 0; i < friends.length; i++) {
    for (let j = i + 1; j < friends.length; j++) {
      addEn(LINES.choose(friends[i], friends[j]));
    }
  }
}

// shadow-sneeze
{
  const { LINES } = await load('games/shadow-sneeze/talk.js');
  addEn(LINES);
  const critters = ['heron', 'duck', 'squirrel', 'boar', 'snail', 'beaver', 'frog', 'bear'];
  for (const p of ['rabbit', 'dog', 'bird']) addEn(LINES.bye(p));
  for (const a of critters) {
    LINES.home.forEach(fn => addEn(fn(a)));
    addEn(LINES.uncurled(a));
    for (const b of critters) if (a !== b) addEn(LINES.like(a, b));
  }
}

// soggy-dog
{ const { LINES } = await load('games/soggy-dog/voice.js'); addEn(LINES); }

// stretchy-weasel
{
  const { LINES, PRAISE } = await load('games/stretchy-weasel/lines.js');
  addEn(LINES);
  addEn(PRAISE);
  for (const k of ['mouse', 'beetle', 'rabbit']) {
    addEn(LINES.stuck(k)); addEn(LINES.aboard(k)); addEn(LINES.missing(k));
  }
}

// wheres-granny
{ const { LINES } = await load('games/wheres-granny/lines.js'); addEn(LINES); }

// wobbly-phone
{
  const { LINES, cheerFor } = await load('games/wobbly-phone/lines.js');
  addEn(LINES);
  const kitMock = { pick: arr => { arr.forEach(addEn); return arr[0]; } };
  for (const f of ['snip', 'jelly', 'twirl']) {
    for (const loops of [[], [1], [1, 2], [1, 2, 3]]) {
      for (const bumps of [null, 'wave', 'zigzag', 'bump']) {
        addEn(cheerFor(kitMock, { loops, bumps }, f));
      }
    }
  }
}

// jammy-kisses
{ const { allLines } = await load('games/jammy-kisses/lines.js'); addEn(allLines()); }

// in-you-go
{ const { allLines } = await load('games/in-you-go/lines.js'); addEn(allLines()); }

// squelch
{ const { allLines } = await load('games/squelch/lines.js'); addEn(allLines()); }

// scribble-legs
{ const { allLines } = await load('games/scribble-legs/lines.js'); addEn(allLines()); }

// yarn-yak
{
  const { LINES } = await load('games/yarn-yak/lines.js');
  addEn(LINES);
  for (const k of ['duck', 'frog', 'fox']) addEn(LINES.clue(k));
  for (let n = 1; n <= 8; n++) {
    addEn(LINES.number(n));
    LINES.notMe.forEach(fn => addEn(fn(n)));
    LINES.copycat.forEach(fn => addEn(fn(n)));
  }
  addEn(LINES.row([1]));
  addEn(LINES.answer([1], 2));
  for (let n = 2; n <= 7; n++) {
    addEn(LINES.row([n - 1, n]));
    addEn(LINES.answer([n - 1, n], n + 1));
  }
  addEn(LINES.answer([], 1));
}

// Verify every single English line translates!
const IDENTICAL_OK = new Set(['Tipi-tooo!', 'Ta-daa!', 'Hey!']);
const untranslated = [];
const allTurkish = new Set(turkishDirect);

for (const en of english) {
  const tr = translateSpeech(en, 'tr');
  if (Array.isArray(tr)) {
    tr.forEach(part => allTurkish.add(part));
  } else {
    if (tr === en && !IDENTICAL_OK.has(en)) untranslated.push(en);
    allTurkish.add(tr);
  }
}

export function getAllTurkishLines() {
  return [...allTurkish].sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`English lines checked: ${english.size}`);
  console.log(`Untranslated: ${untranslated.length}`);
  if (untranslated.length) {
    console.log('MISSING:', untranslated);
    process.exit(1);
  }
  const lines = getAllTurkishLines();
  const chars = lines.reduce((a, b) => a + b.length, 0);
  console.log(`Unique Turkish audio clips: ${lines.length}`);
  console.log(`Total Turkish characters: ${chars}`);
  if (process.argv.includes('--list')) {
    lines.forEach((l, i) => console.log(`${String(i + 1).padStart(4)}: ${l}`));
  }
}
