// The Stomp: the Egg jumps from head to head and plays the row of necks as a tune.
// Everything in a lap is read from the lap's one start time, so it never drifts.
import { clamp, lerp, smoothstep } from './shapes.js';
import { NOTES } from './notes.js';

export const BEAT = 440;
export const BOW = 6.75; // the beat on which Mabel throws the Egg off her head
const HOME = 8; // the beat on which it lands
const CROUCH = 0.2; // the part of a hop spent getting ready
const DIP = 24;
export const GONE = { up: 300, plop: 1000, falls: 920, lands: 1100 }; // ms after the third throw

export function makeStomp(world) {
  const { kit, layout, choir, egg, trail, band } = world;
  let lap = null;

  const walk = () => layout.eggWalk().scale;
  const ceiling = scale => 30 + 84 * scale;
  function onHead(l) {
    const scale = walk();
    return { x: l.head.x, y: Math.max(ceiling(scale), l.head.y - egg.above(l)), scale, rot: l.head.rot * 0.5 };
  }
  function onCloud(l) {
    const scale = walk(), s = l.scale();
    return { x: l.x() - 66 * s, y: layout.bodyY - 44 * s - 97 * scale, scale, rot: 0 };
  }

  // From a to b, landing exactly at k = 1. Both ends may move meanwhile.
  function leap(a, b, k, { arc, turns = 0, crouch = CROUCH, lean = 0 }) {
    if (k < crouch) return { ...a, tall: 1 - 0.2 * Math.sin((k / crouch) * Math.PI * 0.5) };
    const q = (k - crouch) / (1 - crouch);
    const scale = lerp(a.scale, b.scale, q);
    return {
      x: lerp(a.x, b.x, q), y: Math.max(ceiling(scale), lerp(a.y, b.y, q) - 4 * arc * q * (1 - q)), scale,
      rot: lerp(a.rot || 0, b.rot || 0, q) + turns * 360 * smoothstep(q) + lean * Math.sin(Math.PI * q), tall: 1 + 0.1 * Math.abs(1 - 2 * q),
    };
  }

  // Bigger gaps, sillier hops.
  function hopStyle(from, to) {
    const gap = Math.abs(to - from);
    if (lap.size !== undefined && gap === 0) return { pose: 'patter', arc: 12, crouch: 0, level: true };
    if (gap < 2) return { pose: 'patter', arc: 45 + 22 * gap };
    if (gap === 2) return { pose: 'star', arc: 45 + 22 * gap };
    return { pose: 'tuck', arc: 45 + 22 * gap, turns: 1, slide: to > from ? 1.2 : 0.7 };
  }

  const note = l => clamp(Math.round(l.note), 0, 4);

  function takeOff(i) { // from head i (or the cloud, 0) to head i + 1
    const llamas = lap.row;
    const next = llamas[i];
    lap.on = i ? llamas[i - 1] : null;
    lap.hop = { i, ...hopStyle(i ? note(llamas[i - 1]) : note(next), note(next)) };
    if (!i) lap.hop = { i, pose: 'patter', arc: 60 };
    lap.flat[i] = !!lap.hop.level;
    egg.pose = lap.hop.pose;
    egg.droop = !!lap.hop.level;
    egg.flying = true;
    if (lap.hop.slide) kit.sfx('slide', { pitch: lap.hop.slide, vol: 0.5 });
    if (next === choir.mabel) next.mood = { inhale: 0.06, lid: 0.95, lookX: -1 };
  }

  function land(i) { // on head i, 1 … n
    const l = lap.row[i - 1];
    lap.on = l;
    lap.tune[i - 1] = note(l);
    egg.flying = false;
    egg.droop = false;
    egg.pose = 'stand';
    egg.squash(5);
    egg.twitch();
    l.press(DIP);
    l.sing(lap.beat * 0.95);
    kit.note(NOTES[note(l)], { type: 'marimba', vol: 0.4 });
    kit.sfx('drum', { vol: 0.5 });
    kit.sfx('squeak', { vol: 0.5, pitch: kit.rand(0.85, 1.1) });
  }

  function hog() { // Mabel never lets go of the last note
    const m = choir.mabel;
    m.sing(lap.beat * (lap.bow - lap.n) - 40);
    m.mood = { lid: 0.96, open: 1.05, lookX: 0, lookY: -0.4 };
    if (m.note > 3.7) m.mood = { open: 1.1 };
    choir.look = l => (l === m ? null : m.at());
  }
  const bootTap = () => {
    egg.squash(1.5);
    egg.pose = 'balance';
    kit.after(80, () => { if (egg.pose === 'balance') egg.pose = 'stand'; });
    kit.sfx('tap', { pitch: 1.3 });
  };

  // While she hogs the note, her vibrato grows and the shell buzzes along with it.
  function buzz(b) {
    const from = lap.crackAt - 0.85;
    if (!lap.opera || b < from || b > lap.crackAt) return;
    const k = (b - from) / 0.85;
    choir.mabel.voice.style.vib = lerp(0.025, 0.045, k);
    egg.shake = lerp(2, 8, k);
  }

  function bow() {
    const m = choir.mabel;
    m.hush();
    m.voice.style.vib = m.voice.calm;
    m.mood = { lid: 0.96, open: 0 };
    choir.look = null;
    kit.tween(110, k => { m.bowed = k; }, 'out')
      .then(() => kit.wait(230))
      .then(() => { m.mood = {}; return kit.tween(420, k => { m.bowed = 1 - k; }, 'back'); });
    kit.sfx('whoosh');
    lap.on = null;
    trail.tune = lap.tune;
    egg.flying = true;
    egg.pose = 'hang';
    lap.thrown = { x: egg.x, y: egg.y, scale: egg.scale, rot: 0 };
  }

  const THROWS = {
    arc: { pose: 'hang', path: { arc: 230, lean: -26 } },
    somersaults: { pose: 'tuck', path: { arc: 260, turns: -2.5 }, upsideDown: true },
  };
  // Where the Egg lands on its head: a shell is shorter on that side.
  const upsideDown = () => { const h = layout.eggHome(); return { ...h, y: h.y + 13 * h.scale, rot: 180 }; };

  // Throw 3: straight up out of the picture, and back somewhere else. In between, not even its boots may show.
  const wayOut = y => Math.max(1100, y - (layout.top - 170));
  function gone(ms) {
    if (ms < GONE.up) return { ...lap.thrown, y: lap.thrown.y - wayOut(lap.thrown.y) * (ms / GONE.up) ** 1.4 };
    const to = onCloud(choir.llamas[0]);
    const k = clamp((ms - GONE.falls) / (GONE.lands - GONE.falls), 0, 1);
    return { ...to, y: to.y - wayOut(to.y) * (1 - k * k), rot: 0 };
  }

  function place() {
    const b = (world.t - lap.start) / lap.beat;
    const llamas = lap.row;
    if (b < 0) return leap(lap.from, onCloud(llamas[0]), clamp(b + 1, 0, 1), { arc: 90 });
    if (lap.thrown) {
      const k = clamp((b - lap.bow) / (lap.end - lap.bow), 0, 1);
      if (lap.exit === 'again') return leap(lap.thrown, onCloud(llamas[0]), k, { arc: 210, turns: -1, crouch: 0 });
      if (lap.exit === 'gone') return gone(k * (lap.end - lap.bow) * lap.beat);
      const how = THROWS[lap.exit];
      return { ...leap(lap.thrown, layout.eggHome(), k, { ...how.path, crouch: 0 }), tall: 1 };
    }
    if (egg.flying && lap.hop) {
      const { i } = lap.hop;
      const a = i ? onHead(llamas[i - 1]) : onCloud(llamas[0]);
      return leap(a, onHead(llamas[i]), clamp(b - i, 0, 1), lap.hop);
    }
    return lap.on ? onHead(lap.on) : onCloud(llamas[0]);
  }

  // plan: { exit, onCrack, reset (on beat 7), marks (more [beat, fn]), opera (the long gag on Mabel's head),
  //         size (how big the song is, round 4 only), beat, start, end }
  // Resolves on the landing beat with the tune that was played.
  function run(plan) {
    const row = [...choir.llamas]; // a newcomer may drop in before the lap is over
    const n = row.length;
    return new Promise(resolve => {
      lap = {
        beat: BEAT, start: world.t + BEAT, bow: BOW, end: HOME, opera: true, crackAt: n + 1.75,
        ...plan, row, n, tune: [], flat: [], on: null, hop: null, thrown: null, resolve, from: { ...layout.eggHome(), ...(plan.from || {}) },
      };
      const marks = [[0, touchdown], ...row.flatMap((_, i) => [[i, () => takeOff(i)], [i + 1, () => land(i + 1)]]), [n, hog]];
      for (let h = plan.size === undefined ? 1 : 0; h / 2 < (plan.size === undefined ? BOW : HOME); h++) marks.push([h / 2, () => band.tick(h, plan.size || 0)]);
      marks.push(...(plan.marks?.(n) || []));
      if (lap.opera) marks.push([n + 0.45, bootTap], [n + 0.72, bootTap], [lap.crackAt, crack]);
      marks.push([BOW, bow]);
      if (plan.reset) marks.push([7, plan.reset]);
      marks.push([lap.end, finish]);
      lap.marks = marks.map((m, i) => [...m, i]).sort((x, y) => x[0] - y[0] || x[2] - y[2]);
      egg.place = place;
      egg.flying = world.t < lap.start;
      egg.pose = 'crouch';
      trail.clear();
      trail.row = row;
    });
  }

  function touchdown() {
    const l = lap.row[0];
    l.body.squash();
    l.nudge(-120);
    kit.puff(l.x() - 66 * l.scale(), layout.bodyY - 40, { n: 6 });
    kit.sfx('shaker');
    egg.squash(5);
  }
  function crack() {
    egg.shake = 0;
    egg.crack();
    lap.onCrack?.(lap.tune);
  }
  function finish() {
    const done = lap;
    egg.flying = false;
    if (done.exit === 'arc' || done.exit === 'somersaults') {
      const upside = THROWS[done.exit].upsideDown;
      egg.place = upside ? upsideDown : layout.eggHome;
      egg.pose = upside ? 'kick' : 'stand';
      egg.squash(6);
      kit.sfx('thud', { vol: 0.7 });
      kit.puff(egg.x, egg.y + 80, { n: 8 });
    } else egg.place = () => ({ ...onCloud(choir.llamas[0]) });
    if (done.exit !== 'again') {
      trail.fade(300);
      world.scenery.addHill(done.tune);
    }
    if (lap === done) lap = null;
    done.resolve(done);
  }

  return {
    run, onHead, onCloud,
    get lap() { return lap; },
    // The Egg stays on Mabel's head, and nothing else of the lap happens any more.
    hold() {
      lap.marks = [];
      lap.resolve(lap);
    },
    leave() { lap = null; },
    step(dt) {
      for (const l of choir.llamas) l.carrying += ((lap?.on === l ? 1 : 0) - l.carrying) * Math.min(1, dt / 45);
      if (!lap) return;
      const b = (world.t - lap.start) / lap.beat;
      buzz(b);
      const mine = lap;
      while (mine.marks.length && mine.marks[0][0] <= b) mine.marks.shift()[1]();
      if (lap !== mine) return;
      if (b >= 0 && lap.hop && !lap.thrown) {
        const { i } = lap.hop;
        trail.flat = lap.flat;
        trail.reach = Math.min(lap.n, egg.flying ? i + smoothstep((b - i - CROUCH) / (1 - CROUCH)) : i + 1);
      }
      if (lap.on && !egg.flying && egg.pose !== 'crouch') egg.pose = lap.on.pulling ? 'balance' : egg.pose === 'balance' ? 'stand' : egg.pose;
    },
  };
}
