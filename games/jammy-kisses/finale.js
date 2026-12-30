// Who has none? First Bruno, then you. He kisses the inside of the screen, and licks it clean.
import { flatLipsSvg } from './art-glass.js';
import { jarSvg } from './art-print.js';
import { createGlass } from './glass.js';
import { distance, dough, ease } from './shapes.js';

export function createFinale(world, cast) {
  const { kit, sound, glide, bruno, hand, talk, L } = world;
  const { stage, color } = kit, { LINES } = talk;

  async function play() {
    kit.progress(4, 5);
    world.cues = 'none';
    world.move = () => null;
    world.pretending = null;
    await andBruno();
    await andYou();
  }

  // --- 1. Bruno ---
  async function andBruno() {
    const row = world.wagon.sleepers, rooster = row.find(s => s.who === 'rooster'), rest = row.filter(s => s !== rooster);
    let asked = 0, ready = false, busy = false;
    world.router = () => { asked = Math.max(asked, 1); if (ready && !busy) { bruno.flap = 0.6; glide(bruno, { flap: 0 }, 200, 'linear'); } kit.sfx('pop', { vol: 0.35 }); return null; };
    world.move = () => (!busy ? { hold: { x: bruno.p.x, y: bruno.p.y + 40 }, ms: 600 } : null);
    const look = async () => {
      bruno.setBrow(0.6);
      bruno.goTo({ rot: 0, x: L.bruno.x, y: L.bruno.y + 10 }, 300);
      for (const s of [row[0], row.at(-1)]) { bruno.lookAt(s.rest()); await pause(260); }
      bruno.setFace('half', [-0.8, 0.8]);
      bruno.hoof(true, 220, -112, 60);
      await pause(420);
      kit.sfx('tap', { vol: 0.3 });
      await bruno.hoof(false, 130);
      bruno.setFace('half', [0.8, 0.8]);
      bruno.hoof(true, 220, 112, 60);
      await pause(430);
      kit.sfx('tap', { vol: 0.3 });
    };
    const pause = async ms => { const end = kit.now() + ms; await world.until(() => kit.now() > end || asked); };
    talk.task(LINES.andBruno, { queued: true });
    await look();
    bruno.earGoal = -1;
    bruno.setBrow(1);
    bruno.setFace('open', [0, 0.3]);
    sound.sigh();
    ready = true;
    let since = kit.now();
    const waitAsk = async () => { since = kit.now(); await world.until(() => asked || (kit.now() - since > 12000 && !hand.down)); asked = 0; busy = true; };
    await waitAsk();

    // The rooster has been hiding a little jar all evening.
    // He holds it up beside his comb, on the side away from Bruno.
    const beside = (s, side) => ({ x: s.rest().x + side * 128, y: s.rest().y - 92 }), out = Math.sign(rooster.rest().x - L.bruno.x) || 1;
    let jarSpot = () => beside(rooster, out);
    const jar = stage.add(jarSvg(kit, { lid: false }), { ...rooster.rest(), scale: 0, layer: 'main' });
    jar.el.setAttribute('pointer-events', 'none');
    world.onTurn = () => jar.set(jarSpot());
    rooster.setMood('oneeye');
    glide(rooster, { sink: 0, roll: 0 }, 160);
    glide(rooster, { tall: 0.8 }, 240, 'back');
    jar.to({ scale: 1.15, ...jarSpot() }, 300, 'back');
    sound.clink();
    await kit.wait(560);
    glide(rooster.away, { x: out * 34, y: -14, rot: out * 22 }, 120).then(() => glide(rooster.away, { x: 0, y: 0, rot: 0 }, 120));
    sound.blup();
    await kit.wait(200);
    bruno.hoof(false, 160);
    bruno.setFace('wide', [-0.4, 0.8]);
    bruno.goTo({ y: L.bruno.y + (L.portrait ? 60 : 70), rot: 6 }, 200);
    rooster.setMood('scrunch');
    const flight = fling(rooster, 0, { x: -60, y: 66 }, 210);
    jar.front();
    await flight;
    smackBruno(0, false);
    talk.say(LINES.oneBruno);
    rooster.setMood('delighted');
    bruno.setFace('happy');
    bruno.earGoal = 0.4;
    await kit.wait(180);
    back(rooster);
    glide(rooster, { tall: 0 }, 420, 'inOut');
    jarSpot = () => beside(rest[0], 1);
    jar.to(jarSpot(), 380);
    await kit.wait(460);
    bruno.setFace('open', [0.6, 0.3]);
    bruno.goTo({ rot: -6 }, 240);
    busy = false;
    asked = 0;
    await waitAsk();

    // And now all of them.
    rest.forEach(s => { s.setMood('eager'); glide(s, { sink: 0, roll: 0 }, 140); });
    bruno.hoof(false, 160);
    bruno.setFace('squeeze');
    sound.mmmUp = sound.mmm();
    await kit.wait(130);
    const flights = rest.map((s, i) => fling(s, 1, [{ x: 86, y: -48 }, { x: 98, y: 50 }, { x: 14, y: 108 }][i], 230));
    jar.front();
    await Promise.all(flights);
    rest.forEach(s => s.setMood('scrunch'));
    await kit.tween(240, k => sound.mmmUp.set(1800 * k), 'linear');
    sound.mmmUp.stop();
    smackBruno(1, true);
    bruno.popCorks();
    talk.say(LINES.twoBruno);
    rest.forEach(s => { s.setMood('delighted'); s.react(); });
    await kit.wait(160);
    rest.forEach(back);
    bruno.setFace('happy');
    bruno.setBrow(1.2);
    bruno.earGoal = 1;
    glide(bruno, { blush: 1 }, 800);
    await kit.wait(420);
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) kit.after(i * 130, () => { const p = bruno.local({ x: side * 210, y: -90 - i * 26 }); kit.puff(p.x, p.y, { n: 4 }); });
    sound.hiss({ from: 2400, to: 3600, ms: 420, vol: 0.08 });
    await kit.wait(480);
    sound.moo();
    bruno.flap = 0.5;
    glide(bruno, { flap: 0 }, 420, 'linear');
    glide(bruno.p, { rot: 0 }, 300);
    await kit.wait(480);
    world.onTurn = null;
    jar.to({ scale: 0 }, 200).then(() => jar.remove());
  }

  // A head flies up to one of Bruno's cheeks on its long neck.
  function fling(s, i, off, ms) {
    s.mount.front(s);
    const c = bruno.cheek(i), k = bruno.p.scale, r = s.rest();
    s.wagon.sprite.front();
    return glide(s.away, { x: c.x + off.x * k - r.x, y: c.y + off.y * k - r.y, rot: i ? -18 : 18 }, ms, 'back');
  }
  function back(s) {
    glide(s.away, { x: 0, y: 0, rot: 0 }, 320, 'inOut').then(() => { s.squashV = 9; sound.cabbage(); });
    kit.after(420, () => { s.setMood('bliss'); });
  }
  function smackBruno(i, big) {
    sound.smack(big ? 1500 : 200, { grand: big });
    sound.sing(i + 1);
    bruno.setPrint(i);
    const p = bruno.cheek(i);
    kit.sparkle(p.x, p.y, { n: big ? 14 : 6, color: color.berry.light });
    const rot = bruno.p.rot;
    glide(bruno.p, { rot: rot + (i ? -13 : 9) }, 70).then(() => glide(bruno.p, { rot: 0 }, 420, 'back'));
    world.wagon.kick(big ? 6 : 2, 0);
  }

  // --- 2. you ---
  async function andYou() {
    const glass = createGlass(world), row = world.wagon.sleepers;
    row.forEach((s, i) => { if (i % 2) { s.setMood('asleep'); glide(s, { sink: 1, roll: s.rollTo || 12 }, 300); } else { glide(s, { sink: 0.6, roll: (s.rollTo || 12) * 0.6 }, 300); s.setMood('oneeye'); kit.after(500 + i * 260, () => s.setMood('awake', [0, 0.4])); } });
    let coming = true, hurry = false, given = 0, kissing = false, lips = null;
    world.router = pt => { if (coming) { hurry = true; early = pt; kit.sfx('pop', { vol: 0.3 }); return null; } return glassKiss(pt); };
    let early = null;
    world.move = () => (!coming && !kissing && given < 2 ? { hold: L.glass, ms: 700 } : null);

    // He dips his lips into the little jar and turns round, still pink.
    sound.blup();
    bruno.setLips(true);
    bruno.setFace('half', [0, 0.3]);
    bruno.earGoal = -0.4;
    await kit.wait(120);
    const front = stage.layers.front;
    bruno.shoulders.to({ opacity: 0 }, 200);
    for (const s of [bruno.jarSprite, bruno.head]) front.insertBefore(s.el, world.blob.el);
    if (world.rider) front.insertBefore(world.rider.sprite.el, bruno.tube.el);
    world.onGlass = true;
    bruno.jarSprite.to({ opacity: 0 }, 260);
    if (world.rider) glide(world.rider.spot, { y: -116 }, 600);
    const fog = stage.add('<circle r="150" fill="url(#jammy-kisses-fog)"/>', { ...L.glass, scale: 0, layer: 'front' });
    fog.el.setAttribute('pointer-events', 'none');
    const fogStop = world.onStep((dt, t) => { fog.set({ ...L.glass, scale: fog.want ? fog.now * (1 + 0.08 * Math.sin(t / 700)) : 0 }); });
    fog.now = 0;
    const at = (q, ms, ease2 = 'inOut') => bruno.goTo({ x: q.x, y: q.y, scale: q.scale, rot: q.rot || 0 }, ms, ease2);
    if (world.rider) { world.rider.mood('delighted'); world.rider.wave = 1; }
    kit.sfx('thud', { vol: 0.25 });
    await at({ ...L.step1, rot: 0 }, 500);
    talk.task(LINES.you, {});
    glide(bruno.p, { rot: 9 }, 260);
    const end = kit.now() + 520;
    await world.until(() => kit.now() > end || hurry);
    kit.sfx('thud', { vol: 0.3 });
    front.insertBefore(bruno.shoulders.el, bruno.jarSprite.el);
    bruno.shoulders.set({ opacity: 1 });
    bruno.bulk = 0;
    glide(bruno, { bulk: 1 }, hurry ? 360 : 600, 'inOut');
    await at({ ...L.step2, rot: 0 }, hurry ? 360 : 600);
    bruno.puff = 0.55;
    fog.want = true;
    glide(fog, { now: 1 }, 700);
    glide(world.dim, { opacity: 0.25 }, 500);
    coming = false;
    world.onTurn = () => { glass.relayout(); at(L.step2, 0); };
    world.onTurn(); // also puts him right if the screen has turned on his way
    world.onStep((dt, t) => glass.step(dt, t));
    world.hand.front();

    let done = 0;
    if (early) { const h = glassKiss(early); h?.up(); }
    await world.until(() => done === 2);
    await mess(glass);
    fogStop();
    fog.remove();
    bruno.puff = 0;
    await asleep(glass);
    return;

    function glassKiss(pt) {
      if (kissing || given >= 2) { if (given >= 2) glass.splat(pt); return null; }
      kissing = true;
      const second = given === 1, h = { p: glass.clampLips(pt), held: true, t: 0 };
      kit.sfx('pop', { vol: 0.35 });
      (second ? little(h) : big(h)).then(() => { kissing = false; done++; });
      given++;
      return { move(dx, dy, p) { h.p = glass.clampLips(p); }, up() { h.held = false; } };
    }

    async function big(h) {
      bruno.setFace('squeeze');
      sound.fwip();
      // His head follows only so far that his eyes stay in the picture; the lips stretch for the rest.
      const spot = () => glass.clampLips(h.p);
      const goal = () => { const home = L.step2, q = spot(); return { x: home.x + (q.x - home.x) * 0.45, y: Math.max(home.y - 90, Math.min(home.y, q.y - 170)) }; };
      bruno.goTo(goal(), 200);
      await bruno.reach(spot, 200);
      lips = stage.add(flatLipsSvg(kit), { ...spot(), layer: 'front', scale: 0.55 });
      lips.el.setAttribute('pointer-events', 'none');
      bruno.lips.el.setAttribute('visibility', 'hidden');
      lips.to({ scale: 1 }, 160, 'back');
      const m = sound.mmm();
      kit.sfx('squeak', { vol: 0.3, pitch: 0.6 });
      let last = spot(), t = 0;
      const stop = world.onStep((dt, now) => {
        t += dt;
        m.set(t);
        const e = ease(dt, 110), q = spot();
        lips.set({ x: lips.x + (q.x - lips.x) * e, y: lips.y + (q.y - lips.y) * e, rot: 3 * Math.sin(now / 90) });
        const g = goal();
        bruno.p.x += (g.x - bruno.p.x) * e; bruno.p.y += (g.y - bruno.p.y) * e;
        if (distance(last, lips) > 60) { last = { x: lips.x, y: lips.y }; kit.sfx('squeak', { vol: 0.22, pitch: kit.rand(0.6, 0.9) }); }
      });
      await world.until(() => t > 420 && (!h.held || t > 3200));
      stop();
      m.stop();
      const p = { x: lips.x, y: lips.y };
      lips.remove();
      bruno.lips.el.removeAttribute('visibility');
      glass.kissPrint(p, 340);
      glass.firstPrint = p;
      sound.smack(1500, { grand: true });
      sound.sing(1, { vol: 0.4 });
      jolt();
      bruno.retract(200);
      bruno.goTo({ x: L.step2.x, y: L.step2.y }, 320, 'back');
      bruno.setFace('happy');
      kit.sparkle(p.x, p.y, { n: 12, color: color.berry.light });
      talk.say(LINES.one);
      await kit.wait(700);
      bruno.setFace('half', [0, 0.3]);
    }

    // The second one comes down his nose and gives its own.
    async function little(h) {
      const r = world.rider, from = { ...r.sprite.center() }, s0 = r.scale * bruno.p.scale;
      r.wave = 0;
      r.size = s0;
      r.at = from;
      sound.tone({ from: 1300, to: 500, ms: 520, vol: 0.14 });
      const print = marksFree(h.p), size = s0;
      await kit.tween(560, k => { r.at = { x: from.x + (print.x - from.x) * k, y: from.y + (print.y - 60 - from.y) * k ** 1.6 }; r.size = size + 0.18 * k; r.tilt = cast.hidden === 'kitten' ? 90 * Math.sin(Math.PI * Math.min(1, k * 1.2)) : 14 * Math.sin(k * 14); }, 'linear');
      r.tilt = 0;
      r.mood('scrunch');
      await kit.tween(240, k => { r.size = size + 0.18 + 0.2 * k; }, 'back');
      let t = 0;
      const stop = world.onStep(dt => { t += dt; });
      await world.until(() => t > 60 && (!h.held || t > 900));
      stop();
      glass.kissPrint(print, 104);
      sound.smack(0);
      sound.sing(2, { vol: 0.4 });
      sound.voice(cast.hidden);
      kit.sparkle(print.x, print.y, { n: 12 });
      r.mood('delighted');
      talk.say(LINES.twoYou);
      const back2 = { ...r.at };
      kit.tween(620, k => { const to = bruno.local(r.spot); r.at = { x: back2.x + (to.x - back2.x) * k, y: back2.y + (to.y - back2.y) * k - 120 * Math.sin(Math.PI * k) }; r.size = size + 0.38 * (1 - k); }, 'inOut').then(() => { r.at = null; r.wave = 1; kit.after(1400, () => { r.wave = 0; }); });
      await kit.wait(700);
    }
    function marksFree(p) { // beside the big one, never on top of it
      const c = glass.firstPrint || L.glass, side = p.x < c.x ? -1 : 1;
      return distance(p, c) > 230 ? p : glass.clampLips({ x: c.x + side * 215, y: c.y + 80 });
    }
  }

  function jolt() {
    const els = [stage.layers.main, stage.layers.back];
    kit.tween(260, k => els.forEach(el => el.setAttribute('transform', k === 1 ? '' : `translate(0 ${(12 * Math.sin(k * 19) * (1 - k)).toFixed(1)})`)), 'linear').then(() => els.forEach(el => el.removeAttribute('transform')));
  }

  // --- 3 and 4: the mess and the lick ---
  async function mess(glass) {
    const T = glass.tongue, start = kit.now();
    let stroke = null, wind = null, lastMove = kit.now(), licking = false, duckUntil = 0, shownAt = 0, held = 0, smeared = false;
    bruno.setFace('open', [0, 0.7]);
    kit.after(900, () => { if (!licking) bruno.setFace('open', [0, 0]); });
    kit.after(1700, () => { if (!licking) bruno.setFace('half', [0, 0.8]); });
    const slurp = async () => {
      if (licking) return;
      licking = true;
      wind?.stop();
      wind = null;
      bruno.setFace('squeeze');
      await glass.slurp();
      T.done = true;
    };
    world.router = pt => {
      lastMove = kit.now();
      if (licking) { kit.sfx('squeak', { vol: 0.2 }); return null; }
      if (glass.onTongue(pt)) {
        T.state = 'held';
        T.finger = pt;
        held = 1;
        kit.sfx('squeak', { vol: 0.35, pitch: 0.7 });
        kit.sfx('giggle', { vol: 0.25 });
        const w = sound.smear();
        return { move(dx, dy, p) { T.finger = p; lastMove = kit.now(); w.set({ pitch: 900 - p.y * 0.5, vol: 0.16 }); }, up() { w.stop(); held = 0; slurp(); } };
      }
      smeared = true;
      glass.splat(pt);
      const mine = (stroke = glass.begin(pt));
      wind?.stop();
      wind = sound.smear();
      let before = pt;
      return {
        move(dx, dy, p) {
          lastMove = kit.now();
          glass.extend(mine, p);
          wind?.set({ pitch: 380 + Math.min(500, distance(p, before) * 9), vol: Math.min(0.2, 0.05 + distance(p, before) * 0.004) });
          before = p;
          mine.y = p.y;
        },
        up() { wind?.stop(); wind = null; if (stroke === mine) stroke = null; if (kit.now() - start > 18000) slurp(); },
      };
    };
    const swipe = kit.pos([{ x: 420, y: 330 }, { x: 760, y: 380 }, { x: 460, y: 470 }], [{ x: 240, y: 480 }, { x: 580, y: 560 }, { x: 260, y: 680 }]);
    world.move = () => (T.state === 'away' && !smeared && !licking && kit.now() - start > 500 ? { path: swipe } : T.state === 'wait' && !licking && T.tip < L.tongue.y + 30 ? { path: kit.pos([{ x: 600, y: 745 }, { x: 600, y: 520 }, { x: 600, y: 280 }, { x: 600, y: 45 }], [{ x: 400, y: 1135 }, { x: 400, y: 800 }, { x: 400, y: 400 }, { x: 400, y: 45 }]) } : null);
    const stop = world.onStep((dt, t) => {
      if (licking) return;
      if (T.state === 'away' && !T.done && (t - start > 7500 || t - lastMove > 3000)) { T.state = 'wait'; shownAt = t; T.tip = stage.view.y + stage.view.h + 30; sound.lick(); kit.sfx('squeak', { vol: 0.2, pitch: 0.5 }); }
      if (stroke && (stroke.y ?? 0) > L.tongue.duck && (T.state === 'wait')) { T.state = 'duck'; kit.sfx('giggle', { vol: 0.4, pitch: 0.9 }); }
      if (stroke && (stroke.y ?? 0) > L.tongue.duck) duckUntil = t + 400;
      if (T.state === 'duck' && t > duckUntil) { T.state = 'wait'; shownAt = t; }
      if (wind && t - lastMove > 120) wind.set({ vol: 0.001 });
      if (T.state === 'wait' && !held && t - Math.max(lastMove, shownAt) > 2500 && !hand.down && !kit.hinting) slurp();
      if (T.state === 'held' && t - lastMove > 2500) { held = 0; slurp(); }
    });
    await world.until(() => T.done);
    stop();
    world.move = () => null;
    // One drop is left in the top corner.
    world.router = () => { kit.sfx('squeak', { vol: 0.2, pitch: 1.2 }); return null; };
    bruno.setFace('half', [1.2, -1]);
    bruno.goTo({ rot: -7 }, 220);
    await kit.wait(480);
    const d = glass.drop;
    if (d) {
      const m = bruno.mouth(), lick = stage.add('<path class="t"/><path class="g" fill="none" stroke-linecap="round" stroke-width="10"/>', { layer: 'front' });
      lick.el.setAttribute('pointer-events', 'none');
      lick.find('.t').setAttribute('fill', color.coral.light);
      lick.find('.g').setAttribute('stroke', color.coral.base);
      sound.lick();
      let gone = false;
      await kit.tween(420, k => {
        const r = Math.sin(Math.PI * k), to = { x: m.x + (d.x + 6 - m.x) * r, y: m.y + (d.y + 6 - m.y) * r };
        const c1 = { x: m.x + (to.x - m.x) * 0.1, y: m.y + (to.y - m.y) * 0.5 }, c2 = { x: m.x + (to.x - m.x) * 0.6, y: m.y + (to.y - m.y) * 0.95 };
        lick.find('.t').setAttribute('d', dough(m, c1, c2, to, t => 88 - 30 * t));
        lick.find('.g').setAttribute('d', `M${m.x} ${m.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`);
        if (k > 0.5 && !gone) { gone = true; glass.dropDrop(); kit.sfx('pop', { pitch: 1.5, vol: 0.5 }); }
      }, 'linear');
      lick.remove();
    }
    bruno.setFace('happy');
    bruno.goTo({ rot: 0 }, 240);
    talk.say(LINES.licked);
    await kit.wait(900);
  }

  // --- 5. asleep ---
  async function asleep(glass) {
    world.router = pt => { kit.sfx('squeak', { vol: 0.25, pitch: 1.2 }); kit.ring(pt.x, pt.y); return null; };
    kit.progress(5, 5);
    world.wagon.sleepers.forEach(s => { s.setMood('asleep'); glide(s, { sink: 1, roll: s.rollTo || 12 }, 300); });
    const fog = r => { const f = stage.add(`<circle r="${r}" fill="url(#jammy-kisses-fog)"/>`, { ...L.glass, scale: 0.2, layer: 'front' }); f.el.setAttribute('pointer-events', 'none'); return f; };
    // Where he rests and what lies on the glass, for every ending: asked again when the screen turns.
    let rest = () => ({ ...L.step2, rot: 0 }), redraw = () => {};
    world.onTurn = () => { glass.relayout(); bruno.goTo(rest(), 0); redraw(); };
    // The fog goes on breathing under the win card, but without a sound.
    const breathing = (f, big) => { redraw = () => f.set({ ...L.glass }); const go = async () => { if (!world.hush) sound.snore(0, 0.1); await f.to({ scale: big }, 1100, 'inOut'); await f.to({ scale: big * 0.55 }, 1100, 'inOut'); go(); }; go(); };
    if (world.rider) { world.rider.wave = 0; kit.after(700, () => world.rider.mood('asleep')); }
    if (cast.sleep === 'tongue') {
      // His tongue sticks to the glass; he pulls, plop, and is gone.
      const strand = stage.add(`<path fill="${color.coral.light}"/><ellipse class="stuck" rx="62" ry="46" fill="${color.coral.base}"/><ellipse class="stuck" rx="52" ry="37" cx="-4" cy="-3" fill="${color.coral.light}"/>`, { layer: 'front' });
      strand.el.setAttribute('pointer-events', 'none');
      const draw = () => { const p = { x: L.glass.x + 90, y: L.glass.y + 30 }; strand.findAll('.stuck').forEach(e => e.setAttribute('transform', `translate(${p.x} ${p.y})`)); const m = bruno.mouth(), len = distance(m, p), w = Math.max(16, 70 * Math.sqrt(90 / Math.max(90, len))); strand.find('path').setAttribute('d', dough(m, { x: m.x, y: m.y + 60 }, { x: p.x - 30, y: p.y - 30 }, p, t => w + 40 * (2 * t - 1) ** 6)); };
      const stop = world.onStep(draw);
      kit.sfx('squeak', { vol: 0.35, pitch: 0.7 });
      bruno.setFace('wide', [0.2, 0.8]);
      const m = sound.mmm();
      await kit.tween(950, k => { bruno.p.y = L.step2.y - 150 * k + 6 * Math.sin(k * 60) * k; bruno.p.x = L.step2.x - 60 * k; bruno.p.rot = -10 * k; m.set(1800 * k); }, 'out');
      m.stop();
      stop();
      strand.remove();
      sound.pop(0);
      sound.twang();
      bruno.setFace('squeeze');
      rest = () => ({ ...L.step2, y: L.h + 120 * (L.portrait ? 2 : 1.6), rot: 0 });
      await bruno.goTo(rest(), 480, 'in');
      kit.sfx('thud', { vol: 0.5, pitch: 0.7 });
      jolt();
      bruno.setFace('shut');
      breathing(fog(170), 1.3);
    } else if (cast.sleep === 'yawn') {
      bruno.setFace('shut');
      sound.hiss({ from: 300, to: 900, ms: 900, vol: 0.2 });
      bruno.puff = 1;
      bruno.fat = 1;
      await glide(bruno, { fat: 1.5 }, 700, 'inOut');
      const all = stage.add('<path fill-rule="evenodd" fill="#fff" opacity=".78"/>', { layer: 'front', opacity: 0 });
      all.el.setAttribute('pointer-events', 'none');
      let open = 0;
      const shape = () => { const c = { x: L.glass.x, y: L.h * (L.portrait ? 0.45 : 0.5) }, hole = { r: open ? 40 + (L.portrait ? 330 : 350) * open + 10 * Math.sin(open * 40) * (1 - open) : 0.1 }; all.find('path').setAttribute('d', `M-3000-3000H4000V4000H-3000ZM${c.x - hole.r} ${c.y}a${hole.r} ${hole.r} 0 1 0 ${2 * hole.r} 0a${hole.r} ${hole.r} 0 1 0 ${-2 * hole.r} 0Z`); };
      shape();
      redraw = shape;
      await all.to({ opacity: 1 }, 420);
      bruno.fat = 1; bruno.puff = 0;
      bruno.bulk = undefined; // he steps back behind the wagon while nobody can see it
      stage.layers.back.append(bruno.shoulders.el);
      rest = () => ({ ...L.bruno, y: L.bruno.y + 20, rot: 10 });
      bruno.goTo(rest(), 10);
      glide(world.dim, { opacity: 0 }, 10);
      await kit.wait(260);
      for (let i = 0; i < 5; i++) kit.after(i * 130, () => kit.sfx('squeak', { vol: 0.25, pitch: 0.9 + i * 0.08 }));
      await kit.tween(800, k => { open = k; shape(); }, 'inOut');
    } else {
      // Slower and slower he blinks, and falls asleep on the spot, one cheek squashed against the glass.
      for (const ms of [220, 360]) { bruno.setFace('shut'); await kit.wait(ms); bruno.setFace('half', [0, 0.6]); await kit.wait(260); }
      bruno.setFace('shut');
      bruno.setBrow(1);
      rest = () => ({ ...L.step2, rot: 17, y: L.step2.y + 46, x: L.step2.x + 20 });
      await bruno.goTo(rest(), 520, 'bounce');
      kit.sfx('squeak', { vol: 0.3, pitch: 0.6 });
      const f = fog(170);
      breathing(f, 1.35);
    }
    // Whoever pokes him now gets a snort and a flap of the ears. He sleeps on.
    const nose = () => ({ x: bruno.p.x, y: Math.min(bruno.p.y, L.h - 70) });
    let poked = false;
    world.router = pt => {
      kit.ring(pt.x, pt.y);
      if (distance(pt, nose()) > 260) { kit.sfx('squeak', { vol: 0.25, pitch: 1.2 }); return null; }
      poked = true;
      sound.snort();
      bruno.earGoal = -1;
      kit.after(260, () => { bruno.earGoal = 0.6; });
      const y = bruno.p.y;
      if (!bruno.poking) { bruno.poking = true; kit.tween(340, k => { bruno.p.y = y - 16 * Math.sin(Math.PI * k); }, 'linear').then(() => { bruno.poking = false; }); }
      return null;
    };
    world.move = () => (poked ? null : { tap: nose() });
    await kit.wait(300);
    talk.say(LINES.night);
    await kit.wait(1700);
    world.move = () => null;
    glass.tongue.state = 'away';
    world.hush = true;
    kit.win();
  }

  return { play };
}
