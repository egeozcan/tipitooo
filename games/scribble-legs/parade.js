// Everybody marches past the big Oskar, and whenever a finger draws, the whole beach is a statue.
import { makeAnswer } from './answer.js';
import { TAU, clamp, lerp, plot } from './geometry.js';
import { SIZE } from './layout.js';

const BEAT = 600; // ms; a hop per beat, three hops to the next one's place
const HANG = 48;

export async function parade(w, big) {
  const { kit, oskar, lines, sea } = w;
  const P = () => w.L().parade;
  const row = []; // { a, slot, at }: slot is the place in the row, at glides towards it
  let beat = 0, marching = false, last = -1, mine = 0, closing = false, closed = false, finish;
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
  const riderSeat = () => ({ x: big.x - w.L().seat.back, y: big.under() - w.L().seat.up + 92 * oskar.scale + (SIZE - oskar.scale) * 30, scale: oskar.ride ? riderSize : oskar.scale });
  let riderSize = SIZE;
  oskar.ride = riderSeat;
  sea.crowd.forEach((a, i) => {
    a.leaveSea();
    a.mode = 'walk';
    w.slots.actors.append(a.el);
    const r = { a, slot: i, at: i };
    row.push(r);
    a.travel(() => ({ x: xOf(r), y: P().feet }), { ms: 1250, scale: size(a), ...a.gait(), stops: 0, bow: 0, pace: 3 }).then(() => { a.mode = 'march'; });
  });
  kit.instruction(lines.march, { queue: true });
  const steps = { n: -1 };
  await w.gap.tween(1300, k => {
    const e = k * k * (3 - 2 * k);
    big.x = lerp(from.x, P().x, e);
    big.y = lerp(from.y, P().y, e) - Math.abs(Math.sin(k * Math.PI * 4)) * 14;
    riderSize = lerp(SIZE, P().rider, e);
    big.legs.forEach(l => { l.len = lerp(l.was, Math.min(l.was, P().leg), e); });
    const n = Math.floor(k * 4);
    if (n !== steps.n) { steps.n = n; big.squashV += 2.5; kit.sfx('drum', { pitch: 0.7, vol: 0.6 }); }
  });
  // Both feet on the ground: a leg that was too short to reach has grown up.
  big.legs.forEach(l => { l.len = Math.max(...big.legs.map(q => q.len)); });
  if (big.legs.length < 2) big.addLeg({ p: plot(10, t => [big.x + big.hip(1 - big.legs[0].side), t * big.legs[0].len]) }, big.legs[0].colour);

  // --- drawing in the parade ---

  const answer = makeAnswer(w, {
    field: () => { const [a, b, , d] = w.L().field; return [a, b, kit.pos(300, 560), d]; },
    onUp(being) {
      mine++;
      const next = Math.floor(hops().pos - 2 + 0.75) + 1, tail = Math.max(...row.map(r => r.slot)) + 1;
      // The first one, and the very last one, run in just before the big bird; others join at the end.
      const slot = mine === 1 || closing ? next : Math.max(next, tail);
      const r = { a: being, slot, at: slot, mine: true, final: closing };
      if (mine === 1 || closing) row.forEach(q => { if (q.slot >= slot) q.slot++; });
      row.push(r);
      if (closing) closed = true;
      kit.after(520, () => {
        being.mode = 'walk';
        being.travel(() => ({ x: xOf(r), y: P().feet }), { ms: 900, scale: size(being), ...being.gait(), stops: 0, bow: 0, pace: 3 }).then(() => { being.mode = 'march'; });
      });
      kit.after(1000, home);
    },
  });
  // Back to his dry seat, if nothing is waiting for him.
  function home() {
    if (oskar.ride || w.drawing || w.turn.running || w.mine.strokes.length) return;
    oskar.pose('bothFeet', 120);
    oskar.scale = SIZE;
    const s = riderSeat();
    oskar.leap(s, { ms: 460, h: 110, flip: -1 }).then(() => {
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
    oskar.scale = SIZE;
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
    lifted(s) { if (closed) w.mine.stir(); else answer.ctx.lifted(s); },
    released() { if (marching) { kit.sfx('drum', { pitch: 0.55, vol: 0.9 }); kit.sfx('thud', { pitch: 0.8, vol: 0.6 }); big.squashV += 5; for (const r of row) r.a.bounce(-4); } },
    relay() { if (big.moving) Object.assign(big, { x: P().x, y: P().y }); riderSize = P().rider; answer.ctx.relay(); },
  });
  if (w.mine.strokes.some(s => !s.live)) answer.ctx.lifted();

  w.move = () => {
    if (w.mine.strokes.length || w.drawing || w.turn.running || closing) return null;
    const [x, y] = w.L().paths.march;
    return { path: plot(18, t => ({ x: x - 130 + 260 * t, y: y - 34 * Math.sin(t * 2 * TAU) })) };
  };

  // --- the beat ---

  marching = true;
  oskar.pose('bliss', 260);
  kit.frame(dt => {
    if (!w.drawing) beat += dt / BEAT;
    const { k, pos } = hops(), b = Math.floor(beat);
    if (b !== last) {
      last = b;
      if (b % 2 === 0) kit.sfx('drum', { pitch: 0.6, vol: 0.55 }); else kit.sfx('drum', { pitch: 0.95, vol: 0.22 });
      big.squashV += 1.6;
    }
    big.stamp = [0, 1].map(i => ((b + i) % 2 === 0 ? Math.sin(clamp(k * 1.6, 0, 1) * Math.PI) * 26 : 0));
    big.flap = Math.max(0, Math.sin(beat * Math.PI));
    big.stare = [0.1, 0.8];
    const right = kit.stage.view.x + kit.stage.view.w + 220;
    for (const r of row) {
      const before = r.at;
      if (!w.drawing) r.at += clamp(r.slot - r.at, -dt / 700, dt / 700);
      const { a } = r;
      if (a.mode === 'march') {
        a.x = xOf(r);
        a.y = P().feet;
        a.scale = size(a)();
        a.dir = 1;
        a.phase = beat / 2;
        a.lift = lerp(Math.sin(clamp((k - 0.15) / 0.85, 0, 1) * Math.PI) * 42, HANG, a.fright);
      }
      const passed = pos - r.at - 2 >= 0;
      if (passed && !r.passed) {
        r.passed = true;
        a.voice(0.8);
        a.sound?.(b);
        kit.note(['C5', 'E5', 'G5', 'A5', 'C6'][row.filter(q => q.passed).length % 5], { type: 'marimba', ms: 160, vol: 0.4 });
        if (r.final) r.done = true;
      }
      // Round again from the left, for as long as the card is up.
      if (closing && r.passed && a.mode === 'march' && a.x > right) { r.slot += row.length; r.at = r.slot; }
      if (before !== r.at && passed) continue;
    }
    if (!closing && row.filter(r => !r.mine).every(r => r.passed)) closing = true;
    if (closing && finish) {
      const waiting = w.drawing || w.turn.running || (w.mine.strokes.length && !closed);
      const late = row.some(r => r.final && !r.passed) || row.some(r => r.mine && r.a.mode === 'walk');
      if (!waiting && !late && !(closed && !row.some(r => r.final))) { const f = finish; finish = null; closed = true; f(); }
      else if (closed && !late) { const f = finish; finish = null; f(); }
    }
  });
  await over;
}
