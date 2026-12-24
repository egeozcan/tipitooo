// Round 4: the child is the composer. The Stomp never stops, level neighbours are boring, and every
// step that goes up or down can crack the shell a little further.
import { LINES, shapeOf } from './talk.js';
import { makeGuide } from './match.js';
import { clamp, lerp } from './shapes.js';

const BEATS = [440, 400, 360, 330]; // every crack makes the song faster
const CRACKS = 4;
const NOD_OFF = 250;
const TOP = 3.95, HIGHEST = 4.35; // the second one is as far as a neck comes with a short arm
const HOLD_MIN = 1400; // the shell gets time to shake, however quick the child is

const bumps = notes => notes.filter((n, i) => i && n !== notes[i - 1]).length;
const isLevel = (notes, i) => notes[i - 1] === notes[i] || notes[i + 1] === notes[i];

// The note farthest from both neighbours; the higher one if there are two.
function farthest(notes, i) {
  const away = n => Math.min(...[notes[i - 1], notes[i + 1]].filter(v => v !== undefined).map(v => Math.abs(n - v)));
  return [4, 3, 2, 1, 0].reduce((best, n) => (away(n) > away(best) ? n : best), 4);
}

export async function singAlong(world, start) {
  const { kit, choir, stomp, talk, egg } = world;
  const { llamas } = choir;
  const guide = makeGuide(world);
  let cracks = 0;
  let dry = 0; // laps in a row without a crack
  let lastTune = '';
  let holding = null;
  let alone = false; // the child left the hold to Mabel

  const now = () => llamas.map(l => (l.pulling ? clamp(Math.round(l.note), 0, 4) : l.home));

  // Llamas that stand level with a neighbour nod off and lean on it.
  function nod(dt) {
    const notes = choir.notes();
    llamas.forEach((l, i) => {
      l.levelFor = isLevel(notes, i) && !holding && !l.aloft ? (l.levelFor || 0) + dt : 0;
      if (l.levelFor > NOD_OFF) l.dull = { lean: notes[i + 1] === notes[i] ? 1 : -1 };
      else if (l.dull) {
        l.dull = null;
        l.flap = 260;
        l.head.pop();
        kit.sfx('pop', { pitch: 1.2 });
      }
    });
  }

  function fix() {
    const notes = now();
    const i = notes.findIndex((_, at) => isLevel(notes, at));
    return i < 0 ? null : { l: llamas[i], to: llamas[i].target(farthest(notes, i)) };
  }

  world.scene = {
    move() {
      if (holding) return holding.move();
      if (cracks >= CRACKS || bumps(now()) > cracks || llamas.some(l => l.inAir)) return null;
      const way = fix();
      return way && { drag: [way.l.handle, way.to] };
    },
    step(dt, t) {
      nod(dt);
      holding?.step(dt, t);
      const way = dry >= 2 && !holding && !choir.pulled ? fix() : null;
      guide.show(way && { from: way.l.at(), to: way.to }, t);
    },
  };

  // Once a lap, on Mabel's head: does the tune go up and down more often than the shell is cracked?
  function judge(tune) {
    const steps = bumps(choir.notes());
    const changed = tune.join() !== lastTune && lastTune !== '';
    lastTune = tune.join();
    if (steps > cracks) {
      cracks++;
      dry = 0;
      egg.crack();
      if (cracks === CRACKS) stomp.hold();
      else if (changed) talk.chat(LINES.shapes[shapeOf(tune)]);
      return;
    }
    dry++;
    yawnTogether();
    if (dry === 2 || (dry > 2 && (dry - 2) % 3 === 0)) talk.instruct(LINES.yawning, () => !holding);
    else if (changed) talk.chat(LINES.shapes[shapeOf(tune)]);
  }
  function yawnTogether() {
    const sleepy = llamas.filter(l => l.dull).slice(0, 2);
    kit.sfx('hum', { pitch: 0.7, vol: 1.4 });
    sleepy.forEach(l => {
      l.mood = { lid: 0.95, open: 1.15 };
      kit.after(900, () => { l.mood = {}; });
    });
    egg.pose = 'balance'; // points a boot at them
  }

  let at = start;
  let lap;
  do {
    const beat = BEATS[cracks];
    lap = await stomp.run({
      start: at, beat, size: cracks, exit: 'again', opera: false,
      marks: n => [
        [n + 0.4, () => { kit.sfx('click'); kit.sfx('click', { pitch: 1.2 }); egg.squash(2); }],
        [n + 0.9, () => judge(stomp.lap.tune)],
      ],
    });
    at += 8 * beat;
  } while (cracks < CRACKS);

  guide.show(null);
  holding = makeHold(world);
  llamas.forEach(l => { l.dull = null; });
  talk.event(LINES.nearly, { instruction: true });
  alone = await holding.burst;
  holding = null;
  world.scene = null;
  world.dropHint();
  choir.look = null;
  llamas.forEach(l => { l.mood = {}; l.hush(); l.volume = 1; });
  return { tune: lap.tune, alone };
}

// The last note belongs to the child: Mabel does not stop, and begs to be pulled higher.
function makeHold(world) {
  const { kit, choir, egg } = world;
  const { mabel, llamas } = choir;
  // From where she really is: a child who already holds her at the top has to lift her a little more.
  const from = mabel.pulling ? mabel.note : mabel.home;
  const goal = from > 3.5 ? clamp(from + 0.2, 4.2, HIGHEST) : TOP;
  let won = 0, age = 0, idle = 0, shown = 0, chord = 0, lifted = false, done = null;
  mabel.crown = 150 * mabel.scale();
  mabel.hush();
  choir.look = l => (l === mabel ? null : mabel.at());
  const burst = new Promise(resolve => { done = resolve; });

  // She shows the move herself: up on tiptoe, trembling, and back down with a look at the child.
  function show() {
    mabel.strain(1, { size: mabel.home >= 4 ? 0.15 : 0.8 });
    shown++;
  }
  return {
    burst,
    move: () => {
      const to = mabel.target(4);
      return lifted ? null : { drag: [mabel.handle, goal > 4 || mabel.home >= 4 ? { x: to.x, y: to.y - 130 } : to] };
    },
    step(dt, t) {
      if (!done) return;
      llamas.forEach(l => {
        l.sing(120);
        l.volume = l === mabel ? 1 : 0.35;
        if (l !== mabel) l.mood = { open: 0.5 + 0.1 * Math.sin(t / 80 + l.x()) };
      });
      mabel.mood = mabel.pulling && mabel.note > 3.6 ? {} : { lookX: 0, lookY: 0.15, lid: 0, open: 0.95 + 0.12 * Math.sin(t / 50), inhale: 0.05 };
      won = Math.max(won, clamp((mabel.note - from) / Math.max(0.4, goal - from), 0, 1));
      const straining = mabel.act ? 0.25 : 0;
      egg.shake = lerp(3.5, 12, clamp(won + straining, 0, 1));
      mabel.voice.style.vib = lerp(0.03, 0.06, won);
      if ((chord -= dt) <= 0) {
        chord = 700;
        kit.sfx('drum', { pitch: 1.4 + won, vol: 0.35 });
        kit.sfx('shaker', { vol: 0.3 });
      }
      age += dt;
      if (!mabel.pulling) idle += dt;
      else if (mabel.note > 3.5) idle += dt * 2; // held on the top note: that will do, too
      if (shown < 1 && idle > 1000 && !mabel.held) show();
      if (shown < 2 && idle > 3000 && !mabel.held) show();
      lifted ||= mabel.pulling && mabel.note >= goal;
      if ((lifted && age > HOLD_MIN) || idle > 6000) {
        mabel.crown = 0;
        egg.shake = 0;
        mabel.voice.style.vib = mabel.voice.calm;
        const finish = done;
        done = null;
        finish(!lifted && !mabel.held);
      }
    },
  };
}
