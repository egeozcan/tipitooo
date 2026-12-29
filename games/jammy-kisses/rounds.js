// The four wagons, told from start to end.
import { createLump, createRider } from './lump.js';
import { createPost } from './post.js';
import { SLOTS } from './art-faces.js';
import { distance } from './shapes.js';
import { Wagon } from './wagon.js';

export function createRounds(world, cast) {
  const { kit, sound, glide, bruno, kisser, pull, hand, talk, L } = world;
  const { LINES } = talk;
  const standing = () => world.phase === 'play' && Math.abs(world.wagon.x) < 70;
  const holdFewest = (ms = 600) => { if (!standing()) return null; const f = world.fewest(); return f && { hold: { x: f.rest().x, y: f.rest().y + 10 }, ms }; };

  // Counting aloud, only in rounds 1 and 2.
  function countAloud(lapOf) {
    return j => {
      if (!j.child) return;
      const f = j.face, n = f.shown;
      if (lapOf && world.sleepers().every(s => s.shown === 1)) return; // the last one of the first lap is counted together with the turn
      const line = n === 2 ? LINES.two : LINES.one;
      talk.count(line, () => !f.removed && kisser.idle && f.shown === n);
    };
  }

  // --- between the wagons ---
  async function roll(beds, { rider = false, before } = {}) {
    const old = world.wagon, far = () => Math.max(L.w, kit.stage.view.w) + 160; // asked anew every frame, the screen may turn
    bruno.setBrow(0.2);
    world.sighs();
    bruno.goTo({ x: L.bruno.x + (L.portrait ? 130 : 220), y: L.bruno.y + 40, rot: -12 }, 260);
    await kit.wait(260);
    if (rider) rider = climb();
    const wagon = new Wagon(world, beds);
    old.sprite.el.before(wagon.sprite.el);
    world.next = wagon;
    wagon.x = far();
    wagon.step(0, kit.now());
    world.old = old;
    kit.sfx('slide', { vol: 0.4 });
    kit.sfx('rustle', { vol: 0.3 });
    const start = kit.now();
    kit.tween(760, k => { old.x = -far() * k; wagon.x = far() * (1 - k); }, 'inOut').then(() => { old.gone = true; old.remove(); if (world.old === old) world.old = null; });
    bruno.goTo({ x: L.bruno.x - 60, rot: -16 }, 500);
    world.newRow();
    before?.(wagon);
    const stands = kit.wait(760);
    await kit.wait(380);
    world.wagon = wagon;
    world.next = null;
    world.phase = 'play';
    await stands;
    wagon.kick(3, -1);
    kit.sfx('thud', { vol: 0.3 });
    if (kisser.idle) bruno.goHome();
    if (!bruno.busy) { bruno.setFace('open'); bruno.setBrow(-0.1); }
    bruno.earGoal = 0;
    return { wagon, start };
  }

  const beds = (names, starts) => names.map((who, i) => ({ who, n: starts[i] }));
  const shuffled = pairs => kit.shuffle(pairs);

  // --- round 1: one for you, one for you ---
  async function one() {
    const wagon = world.wagon = new Wagon(world, beds([cast.one, cast.one, cast.one], [0, 0, 0]));
    world.newRow();
    world.settle();
    world.phase = 'play';
    world.cues = 'loud';
    world.onSmack = countAloud(true);
    world.move = () => (world.phase === 'play' ? holdFewest() : null);
    kit.after(300, () => talk.task(LINES.start[cast.one]));
    const row = wagon.sleepers;
    let turned = false;
    await world.until(() => {
      if (!turned && kisser.idle && row.every(s => s.n === 1 && s.shown === 1)) {
        turned = true;
        talk.say(LINES.lastOne);
        talk.task(LINES.otherCheek, { queued: true });
        row.forEach((s, i) => { sound.hmm(i); s.calm(); kit.after(120, () => { if (s.n < 2) { s.dimple(1000); glide(s, { push: 1 }, 200, 'back').then(() => kit.wait(500)).then(() => glide(s, { push: 0 }, 200)); } }); });
        world.delayCues(1800);
      }
      return world.rowDone();
    });
    await kit.wait(260);
    await world.goodnight(LINES.allTwo[cast.one]);
    await latecomer();
  }

  // The rooster has none yet. Then he wants more.
  async function latecomer() {
    const post = world.post = createPost(world), { bird } = post;
    if (kisser.idle) { bruno.setFace('wide', [-0.8, 0.3]); bruno.setBrow(0.6); bruno.goTo({ rot: -4, y: L.bruno.y }, 260); }
    await post.arrive();
    post.open = true;
    let asked = 0;
    world.move = () => (bird.n < 2 && post.here ? { hold: { x: post.at.x, y: post.at.y + 20 }, ms: 300 } : null);
    world.pressPost = () => {
      if (bird.n < 2) return world.pressFace(bird);
      post.beg();
      asked++;
      return null;
    };
    talk.task(LINES.roosterNone, { queued: true, silent: bird.n >= 2 });
    post.showCheeks();
    const since = kit.now();
    let given = false;
    await world.until(() => {
      if (!given && bird.n < 2 && kisser.idle && kit.now() - since > 9000 && hand.idle() > 5000 && !kit.hinting) {
        given = true;
        while (bird.n < 2) kisser.kiss(bird, { child: false });
      }
      return bird.shown === 2 && kisser.idle;
    });
    world.move = () => null;
    await kit.wait(420);
    post.beg();
    const at = world.L.kissing(L.post.bruno);
    bruno.goTo({ x: at.x, y: at.y + 10 }, 200);
    bruno.setFace('wide', [0.8, 0.9]);
    bruno.puff = 0.9;
    const wise = world.sleepers().at(-1);
    glide(wise, { roll: 0, sink: 0.4 }, 240);
    wise.setMood('oneeye');
    await kit.wait(340);
    for (let i = 0; i < 2; i++) { wise.light(i, 520); sound.sing(i + 1); await kit.wait(230); }
    bird.setMood('bliss');
    bird.light(0, 400); bird.light(1, 400);
    await kit.wait(330);
    wise.setMood('asleep');
    glide(wise, { roll: wise.rollTo || 12, sink: 1 }, 300);
    bruno.puff = 0;
    bird.lookAt({ x: bruno.jarSprite.x + 900, y: post.at.y }, 'eager');
    post.open = false;
    await post.leave();
  }

  // --- round 2: some help themselves ---
  async function two() {
    const c = cast.two, names = [...c.takers, ...c.others];
    const row = shuffled(names.map(who => ({ who, n: 0 })));
    kit.progress(1, 5);
    world.cues = 'none';
    let taker;
    const want = c.start;
    const order = c.takers.length === 1 ? [0, 0] : want[1] === 1 ? [0, 1, 0] : [0, 1, 0, 1];
    let taking = true;
    const { wagon } = await roll(row, {
      before(w) {
        // What they are going to take counts from the start, so a press on them is already one too many.
        c.takers.forEach((who, i) => { const s = w.sleepers.find(o => o.who === who); s.n = want[i]; s.setMood('eager'); });
        world.onSmack = countAloud(false);
        world.move = () => {
          if (!standing()) return null;
          const f = world.fewest();
          if (!f) return null;
          const q = f.rest();
          if (!world.hasSwung && !world.given.length) { const s = q.x > L.w / 2 ? -1 : 1; return { path: [q, { x: q.x + 70 * s, y: q.y }, { x: q.x - 50 * s, y: q.y }, q].map(p => ({ x: p.x, y: p.y + 10 })) }; }
          return holdFewest();
        };
      },
    });
    const find = who => wagon.sleepers.find(o => o.who === who);
    // Shoved to the front of the queue, last one first.
    order.map((t, k) => ({ f: find(c.takers[t]), k })).reverse().forEach(({ f, k }) => {
      const last = k === order.length - 1;
      kisser.kiss(f, { first: true, counted: true, slot: order.slice(0, k).filter(t => c.takers[t] === f.who).length, own: last ? { ms: 1250, steer: t => (t < 160 ? 0 : 110 * Math.sin((t - 160) / 165)) } : { ms: 110 } });
    });
    taker = find(c.takers[0]);
    taker.setMood('eager');
    sound.voice(taker.r.voice);
    kit.tween(420, k => { taker.hop = Math.sin(Math.PI * k) * 44; }, 'linear');
    wagon.sleepers.filter(s => s.n < 2).forEach(s => s.lookAt(taker.rest(), 'eager'));
    talk.task(want[1] === 2 ? LINES.tookBoth : LINES.took[c.takers[0]], { queued: true });
    world.until(() => c.takers.every(who => find(who).shown === find(who).n)).then(() => {
      taking = false;
      world.cues = 'quiet';
      world.delayCues(900);
      c.takers.forEach(who => { if (!find(who).removed) find(who).calm(); });
    });
    await world.until(() => !taking && world.rowDone());
    await kit.wait(240);
    await world.goodnight(LINES.everybody);
  }

  // --- round 3: who is fooling whom? ---
  async function three() {
    const c = cast.three;
    kit.progress(2, 5);
    world.cues = 'none';
    const three = shuffled([c.special, ...c.others].map((who, i) => ({ who, n: c.start[i] })));
    const empty = L.portrait ? kit.pick([1, 3]) : kit.int(1, 3);
    const row = [...three.slice(0, empty), null, ...three.slice(empty)];
    const lump = world.lump = createLump(world, cast.hidden);
    let little = null, caught = false;
    world.pressLump = () => { digOut(); return null; };
    world.pressEmpty = () => {
      const cab = world.wagon.cabbages[world.wagon.empty];
      sound.cabbage();
      kit.tween(420, k => { cab.off = 16 * Math.sin(k * 18) * (1 - k); }, 'linear');
      if (!lump.out) lump.wriggle();
      return null;
    };
    world.onSmack = j => {
      if (!world.pretending) return;
      // The SMACK jolts the quilt out of their fists. They pretend on, much worse than before.
      world.wagon.sleepers.forEach(s => { if (s.fists) glide(s, { fists: 0 }, 160); });
      if (world.wagon.hemKind === 'fist') world.wagon.setHem('loose', 200);
      const others = world.wagon.sleepers.filter(s => s !== j.face && s.pretends);
      if (others.length) { const s = kit.pick(others); s.setMood('peep'); kit.after(420, () => { if (s.mood === 'peep') { s.setMood('pretend'); sound.snort(); } }); }
    };
    world.onStick = j => { const f = world.fewest(); if (f && f !== j.face && f.pretends && world.pretending) glide(f, { push: 1 }, 180, 'back').then(() => kit.wait(400)).then(() => glide(f, { push: 0 }, 200)); };
    let ready = false;
    const { wagon } = await roll(row, {
      before(w) {
        lump.wagon = w;
        lump.refresh(w);
        w.sleepers.forEach((s, i) => { s.fists = 0; s.pretends = false; s.setMood('delighted'); kit.tween(700, k => { s.lean = 12 * Math.sin(k * 14 + i * 2) * (1 - k); }, 'linear'); });
        kit.sfx('giggle', { vol: 0.45, pitch: 1.2 });
        kit.after(330, () => kit.sfx('giggle', { vol: 0.4, pitch: 1.5 }));
        world.move = () => {
          if (world.phase !== 'play' || !ready) return null;
          if (lump.called && !lump.out) return { hold: lump.at(w), ms: 300 };
          return holdFewest();
        };
      },
    });
    const wide = wagon.sleepers.filter(s => !world.kisser.pendingFor(s));
    wide.forEach(s => { s.setMood('stare'); s.hop = 0; });
    world.pretending = f => !!f?.pretends;
    talk.task(LINES.pretending, { queued: true });
    kit.sfx('pop', { vol: 0.3, pitch: 0.8 });
    await kit.wait(300);
    sound.snort();
    wagon.sleepers.forEach(s => { s.pretends = true; if (s.mode === 'rest') s.setMood('pretend'); s.shoulders = 1; });
    if (kisser.idle && !world.given.length) {
      wagon.sleepers.forEach(s => glide(s, { fists: 1 }, 160, 'back'));
      wagon.setHem('fist', 170);
      kit.sfx('whoosh', { vol: 0.3 });
    }
    kit.after(900, () => wagon.sleepers.forEach(s => { s.shoulders = 0; }));
    await kit.wait(400);
    ready = true; // whoever has seen enough may press during the joke already
    if (kisser.idle) await joke(wagon, cast.joke, cast.first ? wagon.sleepers.find(s => s.n === 0) : kit.pick(wagon.sleepers));
    world.cues = 'prints';
    world.delayCues(6600);
    // First only the light and the notes, so that a child can find the bare cheek alone. The dimple comes with the repeat.
    if (kisser.idle && world.phase === 'play' && !world.given.length) world.lightPrints(false);

    world.onFull = (f, times) => { kit.miss(); if (times) world.fewest()?.dimple(900); };
    const threeDone = () => kisser.idle && wagon.sleepers.every(s => s === little || (s.n === 2 && s.shown === 2));
    await world.until(() => {
      if (!caught && !lump.out && !lump.digging && threeDone()) { caught = true; catchQuilt(wagon); }
      return little && !lump.digging && world.rowDone();
    });
    await kit.wait(200);
    world.pretending = null;
    world.onStick = null;
    wagon.sleepers.forEach(s => { s.pretends = false; });
    await world.goodnight(LINES.nobody);

    async function catchQuilt(w) {
      lump.digging = true;
      world.cues = 'none';
      w.sleepers.forEach((s, i) => sound.hmm(i));
      await kit.wait(180);
      sound.zip(true);
      w.setHem('snug', 110, 'out');
      w.sleepers.forEach(s => { s.pretends = false; s.setMood('stare'); glide(s, { fists: 1 }, 120); });
      for (let i = 0; i < 2; i++) { await kit.wait(140); w.kick(1.6, i ? 1 : -1); kit.sfx('click', { vol: 0.3, pitch: 0.6 }); lump.hop = 10; await kit.wait(60); lump.hop = 0; }
      w.setHem('loose', 220);
      w.sleepers.forEach(s => { glide(s, { fists: 0 }, 160); s.lookAt(lump.at(w), 'eager'); });
      if (!lump.out) {
        lump.wriggle(true);
        lump.called = true;
        talk.task(LINES.forgotten);
        const again = () => { if (lump.out || lump.gone || w.gone) return; if (!lump.digging) lump.wriggle(); kit.after(1400, again); };
        kit.after(1400, again);
      }
      lump.digging = false;
    }

    function digOut() {
      if (lump.digging || lump.out) { lump.wriggle(); return; }
      lump.digging = true;
      const early = !caught;
      kit.sfx('pop', { vol: 0.3 });
      lump.wriggle();
      kisser.script(async () => {
        const w = world.wagon, at = () => { const q = lump.at(w); return { x: q.x, y: q.y - 76 - lump.stretch }; };
        const g = L.kissing(at().x);
        await bruno.goTo({ x: g.x, y: g.y, rot: g.rot }, 170);
        sound.fwip();
        await bruno.reach(at, 100);
        const m = sound.mmm();
        await kit.tween(330, k => { lump.stretch = 90 * k; m.set(k * 900); }, 'out');
        m.stop();
        sound.smack(900);
        bruno.retract();
        lump.stretch = 0;
        lump.out = true;
        w.kick(5, 0);
        w.g.lump.innerHTML = '';
        kit.sfx('whoosh', { vol: 0.35 });
        little = w.seat(cast.hidden, w.empty, 0);
        world.little = little;
        little.setMood('delighted');
        little.pop = 0.3;
        w.drawToes(world.recipes);
        w.drawFists();
        glide(little, { pop: 1 }, 380, 'back');
        kit.tween(460, k => { little.hop = Math.sin(Math.PI * k) * 120 - 60 * (1 - k); }, 'linear');
        kit.puff(little.rest().x, little.rest().y + 70, { n: 9, color: kit.color.sand.light });
        await kit.wait(430);
        little.hop = 0;
        little.react();
        if (cast.hidden === 'mouse') await kit.wait(200);
        little.setMood('eager');
        lump.digging = false;
        world.cues = early ? 'prints' : 'quiet';
        world.delayCues(1200);
        little.dimple(900);
        if (early) { talk.say(LINES.found[cast.hidden]); if (!caught) talk.task(LINES.noKisses, { queued: true, silent: true }); } else talk.task(LINES.noKisses);
      });
    }
  }

  // One of them gives it away, once.
  async function joke(wagon, kind, s) {
    if (!s) return;
    if (kind === 'hiccup') {
      kit.sfx('squeak', { vol: 0.35, pitch: 0.8 });
      sound.voice(s.r.voice);
      s.part = null;
      s.react();
      await kit.tween(320, k => { s.hop = Math.sin(Math.PI * k) * 46; }, 'linear');
      const still = () => s.mode === 'rest' && !kisser.pendingFor(s); // not while he is being kissed
      if (still()) s.setMood('peep');
      await kit.wait(200);
      if (still()) s.setMood('pretend');
    } else if (kind === 'snore') {
      sound.hiss({ from: 300, to: 700, ms: 260, vol: 0.18 });
      await kit.tween(280, k => { s.hop = 16 * k; }, 'out');
      sound.voice(s.r.voice);
      sound.tone({ from: 1500, to: 900, ms: 260, vol: 0.12, delay: 120 });
      await kit.tween(300, k => { s.hop = 16 * (1 - k); }, 'linear');
    } else {
      const toe = wagon.toeAt.find(q => q.s === s);
      kit.sfx('squeak', { vol: 0.25 });
      if (toe) await kit.tween(560, k => { toe.wag = 22 * Math.sin(k * 30) * (k < 0.8 ? 1 : 0); toe.wave = k < 0.8 ? 0.8 : 0; }, 'linear');
      kit.sfx('click', { vol: 0.25 });
      if (toe) { toe.wag = 0; toe.wave = 0; }
    }
  }

  // After round 3 the little one stays: it climbs up between Bruno's horns.
  function climb() {
    const { little } = world;
    if (!little || little.removed) return;
    const rider = world.rider = createRider(world, cast.hidden);
    const from = little.centre(), row = little.wagon;
    rider.size = little.scale;
    rider.at = from;
    row.sleepers = row.sleepers.filter(s => s !== little);
    row.drawToes(world.recipes);
    row.drawFists();
    little.remove();
    kit.sfx('boing', { vol: 0.35, pitch: 1.5 });
    const goal = rider.scale * bruno.p.scale, size = rider.size;
    kit.tween(560, k => {
      const to = bruno.local(rider.spot);
      rider.at = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 90 };
      rider.size = size + (goal - size) * k;
    }, 'inOut').then(() => { rider.at = null; kit.sfx('squeak', { vol: 0.2 }); });
  }

  // The rooster gets every kiss that is left. Nobody asks the child for it, but the child can drum it.
  async function volley() {
    const post = world.post = createPost(world), { bird } = post, goal = world.startFour = cast.four.start;
    bird.n = 2;
    bird.show(2);
    bird.setMood('eager');
    // Drumming him full is something to do. The volley is over long before the hint hand would point at it.
    let drumming = false;
    world.move = () => (drumming ? { hold: { x: post.at.x, y: post.at.y + 20 }, ms: 60 } : null);
    let next = 0, pressed = false, near = null;
    world.pressPost = pt => { pressed = true; next = 0; near = pt; kit.sfx('pop', { vol: 0.3 }); return null; };
    const watch = world.touched;
    world.touched = () => { if (!post.gone) { next = Math.min(next, kit.now()); } };
    await post.arrive();
    const at = L.kissing(L.post.bruno);
    bruno.setFace('wide', [-0.9, 0.4]);
    bruno.setBrow(1);
    bruno.goTo({ x: at.x, y: at.y + 14, rot: -6 }, 170);
    sound.voice('ak');
    bird.squashV = 9;
    kit.after(130, () => sound.voice('ak'));
    await kit.wait(260);
    bird.light(0, 400); bird.light(1, 400);
    kit.after(120, () => sound.voice('ak'));
    await kit.wait(120);
    bruno.setFace('half', [-0.8, 0.8]);
    drumming = true;
    const m = sound.mmm();
    for (let n = 3; n <= goal; n++) {
      let slot = n - 1;
      if (near) slot = SLOTS.map((_, i) => i).filter(i => i < goal && !bird.prints[i]).reduce((a, b) => (distance(bird.slot(b), near) < distance(bird.slot(a), near) ? b : a));
      near = null;
      const last = n === goal;
      bruno.reach(() => bird.slot(slot), 70);
      await kit.wait(75);
      bird.setPrint(slot, true);
      bird.shown = bird.n = n;
      bird.squashV = last ? 14 : 8;
      sound.smack(last ? 900 : 100);
      kit.after(60, () => sound.sing(n, { ms: 200 }));
      bird.lean = (n % 2 ? 1 : -1) * 7;
      if (n % 2) bird.setMood('delighted'); else bird.setMood('eager');
      kit.sparkle(bird.slot(slot).x, bird.slot(slot).y, { n: 4, color: kit.color.berry.light });
      bruno.jar = (0.3 * (goal - n)) / (goal - 2);
      bruno.retract(60);
      world.old?.kick?.(1, 0);
      world.wagon?.kick(1.6, -0.4);
      next = kit.now() + (pressed ? 420 : 110);
      await world.until(() => kit.now() >= next);
      await kit.wait(30);
    }
    m.stop();
    drumming = false;
    bird.lean = 0;
    world.touched = watch;
    // Upside down over his nose: empty.
    sound.clink();
    bruno.jar = 0;
    bruno.setLips(false);
    bruno.setFace('wide', [0.6, -0.6]);
    bruno.jarAt.busy = true;
    glide(bruno.jarAt, { x: -bruno.jarX * 172 * bruno.p.scale, y: -235 * bruno.p.scale, rot: 180 }, 260, 'back').then(async () => {
      await kit.tween(420, k => { bruno.jarAt.rot = 180 + 22 * Math.sin(k * 22); }, 'linear');
      sound.clink();
      bruno.flick();
      await kit.wait(120);
      glide(bruno.jarAt, { x: 0, y: 0, rot: 0 }, 260);
    });
    talk.say(LINES.empty, { queued: true });
    bird.straws(6);
    bird.setMood('glum');
    world.wagon.sleepers.forEach(s => { s.setMood('awake', [-1, -0.6]); });
    kit.after(240, () => sound.hmm(2));
    await kit.wait(420);
    return post;
  }

  // --- round 4: he has them all ---
  async function four() {
    const post = await volley();
    const c = cast.four, { bird } = post;
    kit.progress(3, 5);
    world.cues = 'none';
    const rest = shuffled([{ who: c.special, n: 0 }, { who: c.others[0], n: 8 - c.start }, { who: c.others[1], n: 0 }]);
    const place = L.portrait ? 2 : kit.pick([1, 2]);
    const row = [...rest.slice(0, place), { who: 'rooster', n: c.start }, ...rest.slice(place)];
    let started = false, turns = 0, aim = null;
    const { wagon } = await roll(row, {
      rider: true,
      before(w) {
        const r = w.sleepers.find(s => s.who === 'rooster');
        r.tall = 1;
        w.setHem('loose', 0);
        r.straws(6);
        r.setMood('glum');
        r.prints.forEach(q => { if (q) q.size = 1; });
        for (const el of [r.chest, r.head]) el.setAttribute('visibility', 'hidden');
        bruno.jarSide = r.place.x > L.w / 2 ? -1 : 1;
        // Glued to his post, he is carried off, and lands in the new wagon.
        kit.after(330, async () => {
          sound.schlup();
          bird.setMood('stare');
          glide(bird, { scale: r.scale }, 420);
          post.here = false;
          const from = { ...post.at };
          await kit.tween(430, k => {
            const to = r.centre();
            post.at.x = from.x + (to.x - from.x) * k; post.at.y = from.y + (to.y - from.y) * k; post.at.over = Math.sin(Math.PI * k) * 120;
          }, 'linear');
          for (const el of [r.chest, r.head]) el.removeAttribute('visibility');
          r.squashV = 14;
          w.kick(4, 0);
          kit.sfx('thud', { vol: 0.35 });
          post.remove();
        });
        pull.begin(r);
        world.afterJam = () => bruno.setLips(false);
        world.onStick = null;
        world.onFull = null;
        world.onSmack = j => {
          pull.landed(j);
          turns++;
          if (!j.aimed) return;
          // Aiming is the better toy: the one it was meant for is beside itself with joy.
          const f = j.face, p = f.centre();
          kit.sparkle(p.x, p.y - 40, { n: 14 });
          kit.tween(620, k => { f.lean = 360 * k; }, 'inOut').then(() => { f.lean = 0; });
          kit.after(200, () => sound.voice(f.r.voice));
          wagon.sleepers.filter(s => s !== f && s !== r).forEach((s, i) => kit.after(80 * i, () => kit.tween(320, k => { s.hop = Math.sin(Math.PI * k) * 18; }, 'linear')));
        };
        world.move = () => {
          if (!standing()) return null;
          const f = world.fewest(), from = pull.loosePoint();
          if (!f || !from || pull.held) return null;
          if (!aim || aim.n >= 2 || kisser.idle) aim = f;
          return { drag: [from, { x: f.rest().x, y: f.rest().y + 20 }] };
        };
      },
    });
    talk.task(LINES.tooMany, { queued: true });
    world.cues = 'quiet';
    world.delayCues(2600);
    let reachAt = kit.now() + 4000, did = false;
    const stop = world.onStep((dt, t) => {
      if (world.phase !== 'play' || !kisser.idle || pull.held || hand.down) { reachAt = Math.max(reachAt, t + 2500); return; }
      if (hand.idle() > 14000 && t - wagon.born > 14000 && !did && !kit.hinting) { did = true; pull.demo(); return; }
      if (t > reachAt && hand.idle() > 4000) {
        reachAt = t + 4200;
        const r = pull.rooster, f = world.fewest();
        if (f) { glide(r, { leanBody: Math.sign(f.rest().x - r.rest().x) * 34 }, 260, 'back').then(() => glide(r, { leanBody: 0 }, 400, 'back')); f.dimple(700); sound.voice('ak'); }
      }
    });
    wagon.born = kit.now();
    started = true;
    await world.until(() => started && world.rowDone());
    stop();
    await kit.wait(560);
    pull.end();
    world.afterJam = null;
    await world.goodnight(LINES.everybody);
  }

  return { one, two, three, four };
}
