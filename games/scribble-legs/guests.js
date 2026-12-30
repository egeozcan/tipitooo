// Rounds 2 and 3. Oskar draws somebody, very proud, and it is nonsense. The child draws what is missing,
// and every line is on the guest the moment the finger lifts.
import { ask } from './asking.js';
import { clamp, lerp, plot, r1, resample, TAU } from './geometry.js';
import { Sausage } from './sausage.js';
import { Baldy, STRANDS, strandSvg } from './baldy.js';
import { wearHair } from './hair.js';

// Oskar draws something big: the beak runs along a line, tiktiktik, and plop.
async function drawGuest(w, points, make, ms = 620) {
  const { kit, oskar, his } = w;
  const at = p => oskar.reach({ x: p[0], y: p[1] - 6 }, { side: p[0] > kit.stage.w * 0.72 ? 1 : p[0] < 220 ? -1 : 1 });
  const go = p => { const s = at(p); oskar.set(s); oskar.pose('draw', 40, { bend: s.bend, by: s.by }); };
  oskar.trembling(1.5);
  oskar.gaze(() => oskar.tip());
  const first = at(points()[0]);
  oskar.pose('draw', 120, { bend: first.bend, by: first.by });
  if (!w.drawing) await oskar.leap(first, { ms: 200, h: 40, flip: first.flip });
  w.noises.tik(ms);
  await w.gap.tween(ms, k => {
    const ps = points();
    his.write(ps, 0.05 + 0.95 * k);
    go(his.strokes[0].p.at(-1));
  });
  his.clear();
  const guest = make();
  guest.scale = 0.7;
  guest.squeezeV = 5;
  guest.travel(() => guest.stand(), { ms: 260, scale: 1, pace: 0, ease: kit.ease.back });
  w.noises.plop();
  kit.puff(guest.x, guest.y - 60, { color: kit.color.sand.light, n: 12 });
  oskar.trembling(0);
  return guest;
}

function showOff(w, place, flip) {
  const { oskar } = w;
  if (w.drawing) return;
  oskar.gaze(w.child);
  oskar.pose('proud', 160);
  oskar.leap(place, { ms: 280, h: 90, flip });
}

// Everything that waits in the sand is for whoever asks now; but first everybody sees what is missing.
// Until then the guest stands on it, and only then he is drawn on.
function handWaiting(w, take, asking) {
  const waiting = () => w.mine.strokes.filter(s => !s.live);
  const give = () => {
    if (!asking()) return;
    waiting().forEach(s => { const data = w.mine.plain(s); w.mine.drop(s); take(data); });
    w.drawOver(true);
  };
  if (waiting().length) w.gap.wait(500).then(give);
  else give();
}

// Oskar walks up to a guest with trembling beak: the first part of his turn is the same for all.
function visit(w, target, more) {
  const { kit, oskar, turn } = w;
  let spot = null;
  const owner = {
    sneak(span) {
      spot = target();
      oskar.gaze(w.child);
      oskar.pose('sneak', 170);
      oskar.trembling(more.eager || 1);
      oskar.sneak(spot, span * 0.92, { flip: spot.flip }).then(() => { if (turn.owner === owner && !w.drawing) oskar.pose('draw', 120, { bend: spot.bend, by: spot.by }); });
    },
    beak() {
      spot = target();
      oskar.set(spot);
      oskar.pose('draw', 60, { bend: spot.bend, by: spot.by });
      oskar.trembling(0);
      more.beak?.();
      if (!w.toldTurn && !more.silent && !kit.talking) { w.toldTurn = true; kit.say(w.lines.hisTurn); }
    },
    ask() {
      oskar.pose('ask', 180, { bend: spot.bend - 4, by: spot.by });
      oskar.gaze(w.child);
      oskar.trembling(0.8);
      more.ask?.();
      kit.after(420, () => { if (!w.drawing && turn.owner === owner) oskar.blink(420); });
    },
    feet(span) { spot = target(); oskar.set(spot); oskar.pose('draw', 90, { bend: spot.bend, by: spot.by }); more.feet?.(span); },
    done() { more.done?.(); },
  };
  return owner;
}

// --- the sausage with its legs on top ---

export async function sausageRound(w, { ends }) {
  const { kit, oskar, turn, his, lines } = w;
  // With a welly at each end it is wider, and lies a little further in.
  const S = () => { const s = w.L().sausage; return ends ? { ...s, x: s.x + s.wide } : s; };
  let guest = null, asking = false, colour = null, walk;
  const away = new Promise(done => { walk = done; });
  const feet = () => ({ x: S().x, y: S().y });
  // The scratched leg with its foot.
  const scratch = () => { const l = S().leg; return resample([...plot(14, t => [l.x + 5 * Math.sin(t * 6), lerp(l.y0, l.y1, t)]), [l.x + 30, l.y1 + 2], [l.x + 58, l.y1 + 4]], 10); };

  const owner = visit(w, () => {
    // From the tail end, so that the face stays free.
    return oskar.reach({ x: guest.x + Math.min(...guest.legs.map(l => l.x)) - 20, y: guest.y - 46 }, { side: 1, y: guest.y + 34 });
  }, {
    beak() { guest.gaze = () => oskar.tip(); },
    ask() { guest.gaze = null; guest.stare = [0, 0.6]; },
    feet(span) {
      guest.stare = [-0.3, 1];
      oskar.trembling(2);
      w.noises.tik(span * 0.8);
      const each = (span * 0.8) / guest.legs.length;
      guest.legs.forEach((l, i) => kit.after(i * each, () => {
        if (w.drawing || l.footed) return;
        l.putFoot();
        kit.note(['C4', 'E4', 'G4', 'A4', 'C5'][i % 5], { type: 'marimba', ms: 130, vol: 0.6 });
      }));
    },
    done: leave,
  });
  function leave() {
    asking = false;
    guest.legs.forEach(l => l.putFoot());
    guest.stare = null;
    guest.bounce(5);
    kit.sfx('ding', { vol: 0.5 });
    if (!w.drawing) {
      oskar.trembling(0);
      oskar.gaze(w.child);
      oskar.leap(S().show, { ms: 240, h: 60, flip: S().show.flip });
      oskar.pose('proud', 160);
    }
    w.catches = 0;
    w.drawOver(false);
    w.ctx.lifted = () => w.mine.stir(); // from now on it is for the next one who asks
    kit.after(250, walk);
  }
  const take = s => {
    colour ??= w.colourBut('berry');
    guest.addLeg(s, colour);
    turn.start(owner, guest.given);
  };
  w.use({
    spots: () => ({ first: S().first, second: S().second }),
    lifted(s) { if (asking) { const data = w.mine.plain(s); w.mine.drop(s); take(data); } else w.mine.stir(); },
    relay() { if (guest && !guest.trip && guest.mode === 'stand') Object.assign(guest, feet()); turn.restart(); },
  });
  w.move = null;

  const line = () => plot(30, t => [S().x + (S().len - 92) * (t - 0.5), S().y - 46]);
  guest = await drawGuest(w, line, () => Object.assign(new Sausage(w, { ends }), feet(), { stand: feet }));
  guest.stare = [0.1, 0.5];
  showOff(w, S().show, S().show.flip);
  await w.gap.wait(600);

  w.move = () => {
    if (!asking || guest.legs.length || w.drawing) return null;
    const [x, y] = w.L().paths.sausage;
    return { path: plot(8, t => ({ x: x + 10 * t + 9 * Math.sin(t * TAU), y: y + 116 * t })) };
  };
  asking = true;
  kit.instruction(lines.legs, { queue: kit.talking });
  handWaiting(w, take, () => asking);

  let sinking = null, writing = null, sound = null;
  const hush = () => { writing = null; sound?.stop(); sound = null; };
  const at = p => oskar.reach({ x: p[0], y: p[1] - 6 }, { side: 1, y: S().first.y });
  await ask(w, {
    line: lines.legs,
    answered: () => guest.legs.length > 0,
    reset() { hush(); his.clear(); },
    aside: () => { guest.gaze = null; oskar.gaze(w.child); oskar.leap(S().show, { ms: 260, h: 60, flip: S().show.flip }); },
    steps: [
      [0, () => {
        const ps = scratch(), first = at(ps[0]), mine = (writing = {});
        sinking = null;
        his.clear();
        guest.gaze = () => oskar.tip();
        oskar.trembling(1.4);
        oskar.gaze(() => oskar.tip());
        oskar.leap(first, { ms: 220, h: 50, flip: 1 });
        oskar.pose('draw', 150, { bend: first.bend, by: first.by });
        w.gap.wait(230).then(() => {
          if (writing !== mine) return;
          sound = kit.steady({ type: 'sawtooth', pitch: 95, vol: 0.05 });
          w.gap.tween(680, k => {
            if (writing !== mine) return;
            his.write(scratch(), 0.06 + 0.94 * k);
            const p = at(his.strokes[0].p.at(-1));
            oskar.set(p);
            oskar.pose('draw', 40, { bend: p.bend, by: p.by });
            if (k === 1) hush();
          });
        });
      }],
      [1050, () => { oskar.trembling(0.5); oskar.pose('sneak', 160); oskar.leap(S().first, { ms: 200, h: 14 }); guest.gaze = null; guest.stare = [0.2, 1]; oskar.gaze(() => ({ x: guest.x + 100, y: guest.y - 60 })); }],
      [1900, () => {
        const mine = (sinking = {});
        kit.sfx('bubble', { pitch: 0.5, vol: 0.4 });
        kit.tween(700, k => { if (sinking === mine && !guest.legs.length) { his.close(1 - k); if (k === 1) his.clear(); } }, 'linear');
      }, true],
      [2700, () => { guest.stare = [0, 0.6]; oskar.gaze(w.child); }],
      [3900, () => oskar.blink(400)],
    ],
    async hold() {
      his.clear();
      guest.addLeg({ p: scratch() }, 'tangerine');
      oskar.pose('proud', 160);
      await w.gap.wait(900);
      if (!turn.running) leave(); // a line that came just now has its turn first
    },
  });
  his.clear();
  await away;
  guest.intoSea(2100);
  await kit.wait(450);
  return { cheer: lines.walks };
}

// --- Baldy, and the hair that Oskar cannot resist ---

export async function baldyRound(w, { how }) {
  const { kit, oskar, turn, his, lines } = w;
  const B = () => w.L().baldy, C = kit.color;
  let guest = null, asking = false, ready = false, colour = null, phase = 1, fallen = [], leave;
  const away = new Promise(done => { leave = done; });
  const feet = () => ({ x: B().x, y: B().y });

  // His three hairs, once they lie on the sand.
  function makeStrand(i) {
    w.slots.actors.insertAdjacentHTML('beforeend', `<g>${strandSvg(C)}</g>`);
    const el = w.slots.actors.lastElementChild;
    const s = {
      el, x: 0, y: 0, rot: 0, high: 0, get z() { return s.high || s.y; },
      show() { el.setAttribute('transform', `translate(${r1(s.x)} ${r1(s.y)}) rotate(${r1(s.rot)})`); },
      home: () => { const [x, y, rot] = B().hairs[i]; return { x, y, rot }; },
      crown: () => ({ x: guest.x, y: guest.y + STRANDS[i][1] + 2, rot: 6 }),
      fly(to, ms, h) {
        const from = { x: s.x, y: s.y, rot: s.rot }, id = (s.flight = {});
        s.high = 4000;
        return kit.tween(ms, k => {
          if (s.flight !== id) return;
          const q = to();
          s.x = lerp(from.x, q.x, k);
          s.y = lerp(from.y, q.y, k) - Math.sin(k * Math.PI) * h;
          s.rot = lerp(from.rot, q.rot, k);
          if (k === 1) s.high = q.y > guest.y - 100 ? 0 : 4000;
          s.show();
        }, 'linear');
      },
    };
    w.things.add(s);
    return s;
  }
  const pling = i => kit.note(['G6', 'E6', 'C6'][i % 3], { type: 'bell', ms: 90, vol: 0.4 });

  const target = () => {
    const hs = guest.hairs, ps = hs.flatMap(h => h.p.map(p => [guest.x + p[0], guest.y + p[1]]));
    // The nearest bit of hair he can reach from his place on the left.
    const p = ps.length ? ps.reduce((a, q) => (q[0] < a[0] ? q : a)) : [guest.x, B().crown];
    const y = clamp(p[1] + 80, w.floor(), B().first.y);
    return oskar.reach({ x: p[0] - 4, y: Math.max(p[1], y - 230) }, { side: 1, y });
  };

  // First he helps himself.
  const thief = visit(w, target, {
    eager: 1.8,
    beak() { guest.stare = [0.3, 0.4]; },
    ask() { guest.stare = [0, 0.5]; },
    feet: steal,
  });
  async function steal() {
    turn.stop();
    asking = false;
    phase = 2;
    w.catches = 0;
    const hairs = guest.loseHair();
    colour = null;
    kit.sfx('whoosh', { pitch: 1.3 });
    kit.after(120, () => kit.sfx('pop'));
    wearHair(kit, oskar.slots, hairs, how);
    kit.sparkle(oskar.tip().x, oskar.tip().y - 60, { n: 6 });
    guest.mood = 'o';
    guest.gaze = () => ({ x: oskar.x + 60, y: oskar.y - 240 });
    guest.bounce(-3);
    asking = true; // a new line is Baldy's at once
    ready = false;
    // He turns this way and that, and bows.
    oskar.trembling(0);
    oskar.gaze(w.child);
    oskar.leap(B().first, { ms: 260, h: 70, flip: 1 });
    const vain = how === 'beard' ? { wing: 0 } : {}; // no wing in front of it
    oskar.pose('proud', 180, vain);
    await w.gap.wait(360);
    if (guest.hairs.length) return;
    oskar.set({ flip: -1 });
    oskar.bounce(3);
    await w.gap.wait(300);
    if (guest.hairs.length) return;
    if (how !== 'tail') oskar.set({ flip: 1 }); // a tail is shown from behind
    oskar.pose(how === 'wig' ? 'bow' : 'proud', 170, vain);
    guest.mood = 'open';
    guest.bounce(4);
    kit.sfx('giggle', { pitch: 0.7 });
    await w.gap.wait(560);
    if (guest.hairs.length) return;
    oskar.pose('proud', 200, vain);
    guest.gaze = null;
    guest.stare = [0, -1];
    guest.mood = 'o';
    await w.gap.wait(320);
    if (guest.hairs.length) return;
    kit.instruction(lines.stolen);
    guest.stare = [0, 0.6];
    askAgain();
  }

  // The second time Baldy plays statues too.
  const caught = visit(w, target, {
    eager: 1.8,
    silent: true, // it is Baldy's turn
    beak: async () => {
      turn.stop();
      asking = false;
      w.drawOver(false); // what is drawn from now on is no longer for him
      await w.gap.wait(180);
      guest.gaze = () => ({ x: oskar.x + 60, y: oskar.y - 200 });
      guest.lean = -5;
      guest.mood = 'o';
      guest.bounce(5);
      w.noises.pip();
      oskar.gaze(() => ({ x: guest.x, y: guest.y - 200 }));
      oskar.trembling(0);
      oskar.pose('statue', 50);
      oskar.leap(B().first, { ms: 130, h: 60, flip: 1 });
      await w.gap.wait(850);
      // Two gentlemen with hair.
      guest.lean = 5;
      guest.mood = 'smile';
      oskar.pose('bow', 200, { bend: 34, wing: 0, wing2: 0 });
      kit.note('C4', { type: 'marimba', ms: 160, vol: 0.5 });
      await w.gap.wait(330);
      guest.lean = 0;
      oskar.pose('stand', 200);
      kit.note('G4', { type: 'marimba', ms: 160, vol: 0.5 });
      await w.gap.wait(260);
      off();
    },
  });
  function off() {
    asking = false;
    turn.stop();
    w.catches = 0;
    w.drawOver(false);
    w.ctx.lifted = () => w.mine.stir();
    guest.gaze = null;
    guest.stare = null;
    guest.mood = 'open';
    leave();
  }

  const take = s => {
    colour ??= w.colourBut('leaf');
    guest.grow(s, colour);
    guest.mood = 'open';
    guest.gaze = null;
    guest.stare = [0, -0.7];
    kit.after(900, () => { guest.stare = [0, 0.5]; });
    w.noises.plop();
    kit.sfx('giggle', { pitch: 0.75, vol: 0.6 });
    fallen.forEach(f => f.stay?.());
    turn.start(phase === 1 ? thief : caught, guest.grown);
  };
  w.use({
    spots: () => ({ first: B().first, second: B().second }),
    // Hair is drawn above his head, so while he asks, lines begin and go on up there too, over the sea.
    top: p => (asking && (w.stroke || Math.abs(p.x - B().x) < 280) ? Math.min(w.dry(), B().crown - 290) : w.dry()),
    lifted(s) { if (asking) { const data = w.mine.plain(s); w.mine.drop(s); take(data); } else w.mine.stir(); },
    relay() {
      if (guest && !guest.trip && guest.mode === 'stand') Object.assign(guest, feet());
      fallen.forEach(s => { s.flight = null; Object.assign(s, s.home()); s.high = 0; s.show(); });
      turn.restart();
    },
  });
  w.move = null;

  // Oskar draws an egg.
  const egg = () => plot(44, t => {
    const a = -Math.PI / 2 + t * TAU, s = Math.sin(a);
    return [B().x + 96 * Math.cos(a), B().y - 200 + (s < 0 ? 140 : 100) * s];
  });
  guest = await drawGuest(w, egg, () => Object.assign(new Baldy(w), feet(), { stand: feet }), 680);
  showOff(w, B().first, 1);
  guest.mood = 'smile';
  guest.tossHair(1000);
  await w.gap.wait(420);
  // Pling, pling, pling.
  for (let i = 0; i < 3; i++) {
    guest.strands[i].setAttribute('display', 'none');
    const s = makeStrand(i);
    fallen.push(s);
    Object.assign(s, { x: guest.x + STRANDS[i][0], y: guest.y + STRANDS[i][1], rot: STRANDS[i][2] });
    s.show();
    s.fly(s.home, 430, 110).then(() => { kit.sfx('click', { pitch: 0.8, vol: 0.3 }); });
    pling(i);
    await w.gap.wait(210);
  }
  guest.mood = 'o';
  guest.stare = [0, -1];
  await w.gap.wait(260);

  w.move = () => {
    if (!asking || !ready || guest.hairs.length || w.drawing) return null;
    const [x, y] = w.L().paths.baldy;
    return { path: plot(24, t => ({ x: x - 100 + 200 * t + 26 * Math.sin(t * 3 * TAU), y: y - 26 * Math.cos(t * 3 * TAU) })) };
  };
  asking = true;
  kit.instruction(lines.hair, { queue: kit.talking });
  handWaiting(w, take, () => asking);

  function askAgain() {
    ready = true;
    const mine = fallen[0];
    const drop = () => { if (mine.up) { mine.up = false; mine.fly(mine.home, 420, 60); pling(0); } };
    fallen.forEach(f => { f.stay = drop; });
    const was = phase;
    const plant = () => oskar.reach({ x: guest.x - 6, y: guest.y - 392 }, { side: 1, y: B().plant.y });
    ask(w, {
      line: was === 1 ? lines.hair : lines.stolen,
      first: was === 1 ? 0 : -1200,
      answered: () => guest.hairs.length > 0 || phase !== was,
      reset: drop,
      aside: () => { guest.gaze = null; oskar.gaze(w.child); oskar.leap(B().first, { ms: 260, h: 60, flip: 1 }); },
      steps: [
        [0, () => { // picks one up
          const h = mine.home(), s = oskar.reach({ x: h.x + 20, y: h.y - 14 }, { side: h.x > kit.stage.w - 200 ? 1 : -1, y: Math.min(h.y + 20, w.L().field[3]) });
          oskar.gaze(() => mine);
          oskar.leap(s, { ms: 300, h: 180, flip: s.flip });
          oskar.pose('draw', 160, { bend: s.bend, by: s.by });
          guest.gaze = () => ({ x: oskar.x, y: oskar.y - 200 });
        }],
        [480, () => { // and plants it on the crown
          const s = plant();
          oskar.leap(s, { ms: 380, h: 240, flip: 1 });
          oskar.pose('draw', 240, { bend: s.bend, by: s.by });
          mine.up = true;
          mine.fly(mine.crown, 400, 200);
        }],
        [900, () => { pling(1); guest.gaze = null; guest.stare = [0, -1]; guest.mood = 'smile'; oskar.pose('watch', 160); }],
        [2100, () => { // it tips over
          guest.mood = 'o';
          mine.fly(() => ({ ...mine.crown(), rot: 80, x: mine.crown().x + 50, y: mine.crown().y + 14 }), 260, 0).then(() => { if (!guest.hairs.length) drop(); });
        }, true],
        [2800, () => { guest.stare = [0, 0.6]; oskar.gaze(w.child); oskar.pose('watch', 200); }],
        [3900, () => oskar.blink(400)],
      ],
      async hold() { // it stands
        guest.mood = 'open';
        guest.tossHair(900);
        fallen = fallen.filter(f => f !== mine);
        w.things.delete(mine);
        mine.el.remove();
        guest.strands[1].setAttribute('display', 'inline');
        pling(0);
        oskar.pose('proud', 160);
        oskar.gaze(w.child);
        await w.gap.wait(1300);
        if (phase === was && !guest.hairs.length) off(); // a line that came just now has its turn first
      },
    });
  }
  askAgain();

  await away;
  guest.intoSea(2100);
  fallen.forEach(s => { w.things.delete(s); s.flight = null; kit.tween(500, k => s.el.setAttribute('opacity', 1 - k)).then(() => s.el.remove()); });
  await kit.wait(450);
  return { cheer: lines.fine };
}
