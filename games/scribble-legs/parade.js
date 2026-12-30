// Everybody marches past the big Oskar, and whenever a finger draws, the whole beach is a statue.
import { makeAnswer } from './answer.js';
import { TAU, clamp, lerp, plot } from './geometry.js';
import { SIZE } from './layout.js';

const BEAT = 600; // ms; a hop per beat, three hops to the next one's place
const HANG = 48;
const WANTED = 2; // so many new ones of hers join the row
// Every new one brings its own voice to the march: when it sounds, in half beats of two bars.
const BAND = [
  [[1, 3, 5, 7], 'E5'],
  [[0, 3, 6], 'C4'],
  [[2, 5, 6], 'G4'],
  [[0, 1, 2, 4, 5, 6], 'C5'],
];
const VOICE = { bird: 'pluck', sock: 'flute', flipper: 'bass', spring: 'marimba' };
// And everybody learns from it what fits its shape: a tiny one teaches them to jump sky high, a round one to go head
// over heels, a tall one to stretch, a long one to turn round. Two of a kind: twice as much of it.
// From then on they do in turn, on every second beat, whatever has been learnt.
const TRICK = { spring: 'jump', flipper: 'roll', sock: 'stretch', bird: 'turn' };
const LESSON = 2; // beats
// The very end: two jumps of everybody together, or the big bird takes off and flies once round.
const LEAP = 1500, FLIGHT = 3800;
const MOST = 6; // so many of hers go round and round
const PATIENCE = 16000; // when so long nobody new has come, that was all

export async function parade(w, big, { flies }) {
  const { kit, oskar, lines, sea } = w;
  const P = () => w.L().parade;
  const gone = []; // out of the row for good
  const row = []; // { a, slot, at }: slot is the place in the row, at glides towards it
  let beat = 0, marching = false, last = -1, passes = 0, mine = 0, calm = 0, rested = 0, loud = 1, half = -1, joy = 0, leaps = 0;
  const band = []; // those who play along
  let trick = null, much = 1; // the trick of this beat, and how much of it
  const learnt = []; // { trick, much }: what everybody can do
  const teachers = []; // new ones they are about to learn from
  let lesson = null, lasts = 0; // what they are learning, and for how many more beats
  let closing = false, final = null, finish; // the last one of hers that joined ends it, once it has passed
  const over = new Promise(done => { finish = done; });
  const hops = () => { const b = Math.floor(beat), k = beat - b; return { k, pos: (b + (k < 0.2 ? 0 : 1 - (1 - (k - 0.2) / 0.8) ** 2)) / 3 }; };
  const xOf = r => P().x + (hops().pos - r.at - 2) * P().gap;
  const size = a => () => a.fit(P().size);

  // --- the big one walks to the water's edge ---

  w.floor = () => (big.moving ? P().free - 10 : w.L().sand + 4);
  big.moving = true;
  const from = { x: big.x, y: big.y };
  big.legs.forEach(l => { l.was = l.len; });
  oskar.gaze(null);
  // Here he has one size, on his seat and on the sand.
  const riderSeat = () => { const { back, up } = w.L().seat, k = big.scale / w.L().big.scale; return { x: big.x - back * k, y: big.under() - up * k + 92 * riderSize + (SIZE - riderSize) * 30, scale: riderSize }; };
  let riderSize = SIZE;
  oskar.ride = riderSeat;
  // Each has a straight way to its place: whoever swam on the right has just marched past the big one, the others are still to come.
  const right = sea.crowd.filter(a => a.x > P().x).sort((a, b) => a.x - b.x), left = sea.crowd.filter(a => !right.includes(a)).sort((a, b) => b.x - a.x);
  [...right.map((a, i) => [a, -3 - i]), ...left.map((a, i) => [a, i - 1])].forEach(([a, i]) => {
    a.leaveSea();
    a.mode = 'walk';
    w.slots.actors.append(a.el);
    const r = { a, slot: i, at: i, passed: i < -2 };
    row.push(r);
    a.travel(() => ({ x: xOf(r), y: P().feet }), { ms: 1000, scale: size(a), ...a.gait(), stops: 0, bow: 0, pace: 3 }).then(() => { a.mode = 'march'; });
  });
  kit.instruction(lines.march, { queue: true });
  const steps = { n: -1 };
  await w.gap.tween(1000, k => {
    const e = k * k * (3 - 2 * k);
    big.x = lerp(from.x, P().x, e);
    big.y = lerp(from.y, P().y, e) - Math.abs(Math.sin(k * Math.PI * 4)) * 14;
    riderSize = lerp(SIZE, P().rider, e);
    big.scale = lerp(w.L().big.scale, P().scale, e);
    big.legs.forEach(l => { l.len = lerp(l.was, Math.min(l.was, P().leg), e); });
    const n = Math.floor(k * 4);
    if (n !== steps.n) { steps.n = n; big.squashV += 2.5; kit.sfx('drum', { pitch: 0.7, vol: 0.6 }); }
  });
  // Both feet on the ground: a leg that was too short to reach has grown up.
  big.legs.forEach(l => { l.len = Math.max(...big.legs.map(q => q.len)); });
  if (big.legs.length < 2) big.addLeg({ p: plot(10, t => [big.x + big.hip(1 - big.legs[0].side), t * big.legs[0].len]) }, big.legs[0].colour);

  // --- drawing in the parade ---

  const answer = makeAnswer(w, {
    show: home,
    field: () => { const [a, b, , d] = w.L().field; return [a, b, P().up, d]; },
    onUp(being) {
      mine++;
      calm = 0;
      // It runs in just before the big bird: whatever she drew is the next to pass.
      const slot = Math.floor(hops().pos - 2 + 0.75) + 1, r = { a: being, slot, at: slot };
      row.forEach(q => { if (q.slot >= slot) q.slot++; });
      row.push(r);
      band.push(being);
      closing ||= mine >= WANTED;
      if (closing) final ??= r; // whoever comes after that joins in, but nobody has to wait for it
      kit.after(closing ? 260 : 620, () => {
        being.mode = 'walk';
        being.travel(() => ({ x: xOf(r), y: P().feet }), { ms: closing ? 600 : 900, scale: size(being), ...being.gait(), stops: 0, bow: 0, pace: 3 }).then(() => { being.mode = 'march'; if (!closing || r === final) teachers.push(being); });
      });
    },
  });
  // Back to his dry seat, at once: down here he would stand in front of whoever is just passing.
  function home() {
    oskar.trembling(0);
    oskar.pose('bothFeet', 120);
    oskar.leap(riderSeat(), { ms: 460, h: 110, flip: -1 }).then(() => {
      if (w.drawing || w.turn.running) return;
      oskar.ride = riderSeat;
      oskar.flip = -1;
      oskar.pose('bliss', 200);
      oskar.bounce(5);
      oskar.gaze(null);
    });
  }
  const owner = answer.owner, sneak = owner.sneak;
  // He flutters down first.
  owner.sneak = span => {
    if (!oskar.ride) return sneak(span);
    oskar.ride = null;
    const b = w.mine.strokes.at(-1).p[0], left = b[0] > kit.stage.w / 2 ? -1 : 1;
    oskar.pose('bothFeet', 80);
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.4 });
    oskar.leap({ x: clamp(b[0] + left * 190, 100, kit.stage.w - 100), y: Math.max(w.floor(), Math.min(b[1], w.L().field[3])) }, { ms: Math.min(420, span * 0.5), h: 60, flip: -left });
    const at = kit.now();
    w.gap.wait(Math.min(430, span * 0.5)).then(() => { if (w.turn.owner === owner && !w.drawing && kit.now() - at < 700) sneak(span - Math.min(430, span * 0.5)); });
    if (span < 700) sneak(span * 0.5);
  };
  w.use({
    ...answer.ctx,
    top: () => P().free,
    released() {
      if (marching) bomm(mine); // the more there are, the bigger it is
    },
    relay() { Object.assign(big, { x: P().x, y: P().y, scale: P().scale }); oskar.scale = riderSize = P().rider; answer.ctx.relay(); },
  });
  if (w.mine.strokes.some(s => !s.live)) answer.ctx.lifted();

  // Every foot comes down at once.
  const bomm = size => {
    kit.sfx('drum', { pitch: 0.6 - 0.05 * size, vol: 0.9 });
    kit.sfx('thud', { pitch: 0.85 - 0.08 * size, vol: 0.5 + 0.12 * size });
    big.squashV += 5 + size;
    for (const { a } of row) {
      a.bounce(-4);
      if (size && a.x > 0 && a.x < kit.stage.w) kit.puff(a.x, a.y, { color: kit.color.sand.light, n: 2 + size });
    }
  };

  w.move = () => {
    if (w.mine.strokes.length || w.drawing || w.turn.running || closing) return null;
    const [x, y] = w.L().paths.march;
    return { path: plot(18, t => ({ x: x - 130 + 260 * t, y: y - 34 * Math.sin(t * 2 * TAU) })) };
  };

  // Off to the right with Oskar on its back, and in again from the left.
  let flaps = 0;
  function fly(k, view) {
    const off = clamp((k - 0.12) / 0.38, 0, 1) ** 2, back = 1 - (1 - clamp((k - 0.5) / 0.44, 0, 1)) ** 2, beats = k * 13;
    const high = Math.sin((clamp(k / 0.2, 0, 1) * Math.PI) / 2) * (1 - clamp((k - 0.84) / 0.12, 0, 1) ** 2);
    big.x = k < 0.5 ? lerp(P().x, view.x + view.w + 420, off) : lerp(view.x - 420, P().x, back);
    big.air = high * (70 + 12 * Math.sin(beats * TAU));
    big.tilt = high * (k < 0.5 ? -7 : 4);
    big.flap = high * (1.3 + 1.7 * Math.sin(beats * TAU));
    big.stamp = [high * 26, high * 44]; // tucked up
    big.stare = [0.9, 0.1];
    if (Math.floor(beats) !== flaps) { flaps = Math.floor(beats); if (high > 0.3) kit.sfx('whoosh', { pitch: 0.7, vol: 0.3 }); }
  }

  // --- the beat ---

  marching = true;
  oskar.pose('bliss', 260);
  kit.frame(dt => {
    if (!w.drawing) {
      if (joy) joy += dt / (flies ? FLIGHT : LEAP); else beat += dt / BEAT;
      calm += dt;
    }
    const up = joy && joy < 1 ? Math.abs(Math.sin(joy * (flies ? 5 : 2) * Math.PI)) * (flies ? 0.6 : 1) : 0; // all of them in the air
    if (joy && Math.floor(joy * (flies ? 1.04 : 2)) > leaps && leaps < 2) { leaps++; bomm(4); }
    if (!finish) w.loud = loud = Math.max(0, loud - dt / 2400); // behind the card they march on tiptoe
    const free = !oskar.ride && !oskar.busy && !w.drawing && !w.turn.running && (!finish || !w.mine.strokes.length);
    rested = free ? rested + dt : 0;
    if (rested > 750) home();
    const { k, pos } = hops(), b = Math.floor(beat);
    if (b !== last) {
      last = b;
      if (loud) kit.sfx('drum', b % 2 ? { pitch: 0.95, vol: 0.22 * loud } : { pitch: 0.6, vol: 0.55 * loud });
      big.squashV += 1.6;
      trick = null;
      if (!joy && !lasts && teachers.length) {
        const a = teachers.shift(), name = TRICK[a.data.feet];
        lesson = learnt.find(l => l.trick === name);
        if (lesson) lesson.much = Math.min(3, lesson.much + 1);
        else learnt.push(lesson = { trick: name, much: 1 });
        lasts = LESSON;
        kit.sparkle(a.x, a.y - 120, { n: 8 });
        kit.sfx('giggle', { pitch: 1.4, vol: 0.4 });
      }
      const now = joy ? null : lasts ? lesson : learnt.length && b % 2 === 0 ? learnt[(b / 2) % learnt.length] : null;
      if (lasts) { lasts--; row.forEach(({ a }) => { a.giggling = BEAT; }); }
      if (now) {
        ({ trick, much } = now);
        big.squashV += 3;
        if (loud) kit.sfx(trick === 'jump' || trick === 'stretch' ? 'boing' : 'whoosh', { pitch: trick === 'roll' ? 1.2 : 1.6, vol: 0.3 * loud });
      }
    }
    if (Math.floor(beat * 2) !== half) {
      half = Math.floor(beat * 2);
      band.forEach((a, i) => {
        if (!BAND[i]?.[0].includes(half % 8)) return;
        if (loud) kit.note(BAND[i][1], { type: VOICE[a.data.feet], ms: 130, vol: 0.26 * loud });
        a.bounce(1.6);
      });
    }
    big.stamp = [0, 1].map(i => ((b + i) % 2 === 0 ? Math.sin(clamp(k * 1.6, 0, 1) * Math.PI) * (24 + 5 * mine) : 0));
    const { view } = kit.stage;
    big.flap = up || Math.max(0, Math.sin(beat * Math.PI));
    big.stare = [0.1, 0.8];
    big.air = up * 46 + (trick === 'jump' ? Math.sin(clamp((k - 0.15) / 0.85, 0, 1) * Math.PI) * 30 : 0);
    big.x = P().x;
    big.tilt = 0;
    if (joy && joy < 1 && flies) fly(joy, view);
    else if (up) big.stamp = [up * 50, up * 50];
    big.y = P().y - big.air;
    for (const r of row) {
      if (!w.drawing) r.at += clamp(r.slot - r.at, -dt / 700, dt / 700);
      const { a } = r;
      if (a.mode === 'march') {
        a.x = xOf(r);
        a.y = P().feet;
        a.scale = size(a)();
        a.dir = 1;
        a.phase = beat / 2;
        const air = clamp((k - 0.15) / 0.85, 0, 1), e = air * air * (3 - 2 * air);
        a.lift = lerp(Math.sin(air * Math.PI) * ({ jump: 130 + 45 * much, roll: 105 + 20 * (much - 1), turn: 70 }[trick] || 42) + up * 130, HANG, a.fright);
        a.roll = trick === 'roll' ? 360 * much * e : 0;
        a.turn = trick === 'turn' ? Math.cos(e * much * 2 * Math.PI) : 1;
        a.tall = trick === 'stretch' ? 1 + (0.45 + 0.2 * much) * Math.sin(air * Math.PI) * (1 - a.fright) : 1;
      }
      const passed = pos - r.at - 2 >= 0;
      if (passed && !r.passed) {
        r.passed = true;
        if (loud) {
          a.voice(0.8 * loud);
          a.sound?.(b);
          kit.note(['C5', 'E5', 'G5', 'A5', 'C6'][passes++ % 5], { type: 'marimba', ms: 160, vol: 0.4 * loud });
        }
      }
      // Out on the right, and round again from the left.
      if (r.passed && a.mode === 'march' && a.x > view.x + view.w + 220) {
        // Of very many only the newest go round again.
        if (band.length > MOST && band[0] === a) { band.shift(); gone.push(r); continue; }
        r.slot = r.at = Math.max(Math.max(...row.map(q => q.slot)) + 1, Math.ceil(pos - 2 + (P().x - view.x + 220) / P().gap));
        r.passed = false;
      }
    }
    for (const r of gone.splice(0)) { row.splice(row.indexOf(r), 1); w.actors.delete(r.a); r.a.el.remove(); }
    if (calm > PATIENCE) closing = true;
    // What is still lying in the sand gets up and passes too.
    const busy = w.drawing || w.turn.running || w.mine.strokes.length;
    if (finish && closing && !joy && !teachers.length && !lasts && !trick && (final ? final.passed && final.a.mode === 'march' : !busy)) {
      // The last one is in, and the big bird toots: everybody jumps at once.
      joy = 0.001;
      kit.sfx('toot', { pitch: 0.55, vol: 0.9 });
      kit.sfx('yay', { vol: 0.5 });
      row.forEach(({ a }) => { if (flies) a.gaze = () => ({ x: big.x, y: big.y - 200 }); else a.giggling = LEAP; });
      kit.sparkle(big.x, big.y - 300, { n: 16 });
      if (oskar.ride) oskar.pose('bothFeet', 90);
    }
    if (finish && joy >= 1) {
      finish();
      finish = null;
      joy = 0;
      row.forEach(({ a }) => { a.gaze = null; });
      if (oskar.ride) oskar.pose('bliss', 200);
      w.close();
      // What is still in the sand gets up behind the card, and Oskar goes back to his seat.
      if (w.mine.strokes.length) w.turn.hurry(owner);
    }
  });
  await over;
}
