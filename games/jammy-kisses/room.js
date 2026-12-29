// The rules of a row: who is pressed, who needs a kiss, what the faces tell, and the good-night.
import { LIPS } from './art-print.js';
import { distance } from './shapes.js';

export function createRoom(world) {
  const { kit, sound, glide, bruno, kisser, pull, hand, talk } = world;
  let showing = 0, cueAt = 0, cueTurn = 0, bumped = {};
  world.cues = 'none'; // loud, quiet, prints, none

  // --- counting ---
  world.fewest = () => world.sleepers().filter(s => s !== pull.rooster && s.n < 2).reduce((a, b) => (!a || b.n < a.n ? b : a), null);
  const fullest = () => world.sleepers().reduce((a, b) => (b.shown > (a?.shown ?? -1) ? b : a), null);
  world.rowDone = () => kisser.idle && world.sleepers().every(s => s.n === 2 && (s === pull.rooster ? s.prints.filter(Boolean).length === 2 : s.shown === 2));

  // --- pressing ---
  hand.press = pt => {
    showing++;
    cueAt = kit.now() + (world.cues === 'prints' ? 5000 : 3000);
    world.touched?.();
    if (world.router) return world.router(pt);
    const flying = world.sleepers().find(s => s.lift > 40 && distance(s.centre(), pt) < 110);
    if (world.post?.here && world.post.near(pt)) return world.pressPost ? world.pressPost(pt) : pressFace(world.post.bird);
    if (flying) return pressFace(flying);
    if (world.phase === 'play' && pull.inReach(pt)) return pull.grab(pt);
    if (world.lump && !world.lump.out && world.lump.wagon === world.wagon && world.phase === 'play' && distance(pt, world.lump.at(world.wagon)) < 80) return world.pressLump();
    const { L, wagon } = world, bed = wagon.bedAt(pt, L.circle(wagon.size));
    if (bed >= 0) {
      const face = wagon.sleepers.find(s => s.bed === bed);
      if (face) return pressFace(face);
      if (world.phase === 'play' && world.lump) return world.pressEmpty();
    }
    return pressScenery(pt);
  };

  const handleFor = job => job && {
    move(dx, dy) { if (Math.hypot(dx - job.dx, dy - job.dy) > 1) job.moved = true; job.dx = dx; job.dy = dy; },
    up() { job.held = false; },
  };

  function pressFace(f) {
    if (f.onPost ? !world.post.open : world.phase !== 'play') return snuggle(f);
    if (f.n < 2) {
      if (pull.rooster && !f.onPost) {
        if (pull.spare() < 1) return snuggle(f);
        const print = pull.claim();
        if (!print) return snuggle(f);
        pull.rooster.n--;
        return handleFor(kisser.kiss(f, { child: true, held: true, fetch: true, print }));
      }
      return handleFor(kisser.kiss(f, { child: true, held: true }));
    }
    if (f.onPost) { world.extra?.(); return null; }
    if (f === pull.rooster) return snuggle(f);
    world.clean = false;
    return handleFor(kisser.quilt(f));
  }
  world.pressFace = pressFace;

  function snuggle(f) {
    sound.hmm(f.bed || 0);
    f.squashV = 5;
    if (f.sink > 0.5) { glide(f, { roll: (f.rollTo || 12) + 6 }, 160).then(() => glide(f, { roll: f.rollTo || 12 }, 320, 'back')); }
    return null;
  }

  // --- a face that has two shows why it needs no more ---
  world.showOff = async (f, small = false) => {
    const mine = ++showing, on = () => mine === showing && !f.removed;
    bumped[f.id] = (bumped[f.id] || 0) + 1;
    world.onFull?.(f, bumped[f.id]);
    const needy = world.fewest();
    if (!small && needy) for (const s of world.sleepers()) if (s.n < 2 && s !== pull.rooster && !world.pretending?.(s)) { s.lookAt(f.rest(), 'eager'); kit.tween(360, k => { s.hop = Math.sin(Math.PI * k) * 20; }, 'linear'); }
    if (!small) { sound.hmm(1); f.setMood(world.pretending?.(f) ? 'pretend' : 'bliss'); }
    await kit.wait(small ? 260 : 160);
    for (let i = 0; i < 2 && on(); i++) { f.light(i, 420); sound.sing(i + 1); await kit.wait(190); }
    if (!on()) return;
    if (needy && needy.n < 2) {
      if (!world.pretending?.(f)) f.lookAt(needy.rest(), 'awake');
      if (!world.pretending?.(needy)) needy.lookAt(f.rest(), 'eager');
      needy.dimple(700);
      sound.voice(needy.r.voice);
      await kit.wait(500);
    }
    if (on()) f.calm();
  };

  // --- the picture answers everywhere ---
  function pressScenery(pt) {
    const { L, wagon } = world, w = L.wagon, b = bruno.p;
    if (distance(pt, { x: b.x, y: b.y }) < 190 * b.scale || distance(pt, bruno.mouth()) < 110) { if (!bruno.busy) pressBruno(); return null; }
    if (distance(pt, L.lantern) < 110) { swingLantern(); return null; }
    if (distance(pt, L.hatch) < 130) { twinkle(); return null; }
    const toe = wagon.toeAt.find(q => distance(pt, { x: q.x, y: q.y }) < 66);
    if (toe) {
      kit.sfx('giggle', { vol: 0.4, pitch: 1.3 });
      kit.tween(520, k => { toe.wag = 16 * Math.sin(k * 26) * (1 - k); toe.wave = -0.7 * Math.sin(Math.PI * k); }, 'linear');
      return null;
    }
    if (pt.y > wagon.places[0].y && pt.y < w.quiltBottom && pt.x > w.left && pt.x < w.right) {
      kit.sfx('rustle', { vol: 0.5 });
      kit.puff(pt.x, pt.y, { n: 6, color: kit.color.sand.light });
      wagon.kick(0.8, 0);
      return null;
    }
    kit.sfx('thud', { vol: 0.35, pitch: 1.3 });
    kit.puff(pt.x, pt.y, { n: 3, color: kit.color.cocoa.light });
    return null;
  }
  function pressBruno() {
    sound.brrr();
    bruno.flap = 1;
    bruno.earGoal = 1;
    glide(bruno, { flap: 0 }, 520, 'linear');
    const needy = world.phase === 'play' && world.fewest();
    kit.after(520, () => {
      bruno.earGoal = 0;
      if (bruno.busy || !needy || needy.removed) return;
      bruno.lookAt(needy.rest());
      needy.dimple(700);
      kit.after(900, () => { if (!bruno.busy) bruno.setFace('open'); });
    });
  }
  function swingLantern() {
    kit.sfx('ding', { vol: 0.25, pitch: 0.7 });
    kit.tween(1500, k => world.lantern.set({ rot: 14 * Math.sin(k * 16) * (1 - k) }), 'linear');
  }
  function twinkle() {
    kit.note(kit.pick(['E6', 'G6', 'C7']), { vol: 0.2 });
    kit.sparkle(world.L.hatch.x, world.L.hatch.y, { n: 5, color: kit.color.sun.light });
  }

  // --- what the faces tell while nobody touches anything ---
  world.onStep((dt, t) => {
    if (world.phase !== 'play' || !kisser.idle || hand.down || t < cueAt || world.cues === 'none') return;
    const needy = world.sleepers().filter(s => s.n < 2 && s !== pull.rooster);
    if (!needy.length) return;
    const s = needy[cueTurn++ % needy.length];
    if (world.cues === 'loud') {
      cueAt = t + 1500;
      kit.tween(460, k => { s.hop = Math.sin(Math.PI * k) * 26; }, 'linear');
      s.dimple(620);
      return;
    }
    if (world.cues === 'prints') { cueAt = t + 5000; world.lightPrints(true); return; }
    cueAt = t + 3000;
    const f = fullest();
    if (hand.idle() > 4000) for (let i = 0; i < Math.min(2, f.shown); i++) kit.after(i * 180, () => f.light(i, 500));
    const dir = Math.sign(f.rest().x - s.rest().x) || 1;
    s.lookAt(f.rest(), 'eager');
    glide(s, { lean: dir * 11 }, 240).then(() => kit.wait(260)).then(() => {
      glide(s, { lean: 0 }, 220);
      if (s.n < 2 && kisser.idle) { s.dimple(700); s.setMood('eager'); }
    });
  });

  // Round 3: the barn dims, and the prints speak, face by face; at a bare cheek there is a rest in the tune.
  world.lightPrints = async (dimples = false) => {
    const mine = showing;
    glide(world.dim, { opacity: 0.32 }, 260);
    for (const s of world.sleepers()) {
      for (let i = 0; i < 2; i++) {
        if (mine !== showing) break;
        if (i < s.shown) { s.light(i, 700); sound.sing(i + 1, { vol: 0.34 }); } else if (dimples && i === s.shown) s.dimple(800);
        await kit.wait(190);
      }
      await kit.wait(60);
    }
    glide(world.dim, { opacity: 0 }, 420);
  };

  // --- good-night ---
  world.goodnight = async cheer => {
    const row = world.sleepers(), { wagon } = world;
    world.phase = 'night';
    showing++;
    kisser.dropQuilts();
    wagon.setHem('snug');
    glide(wagon, { flash: 1 }, 100).then(() => glide(wagon, { flash: 0 }, 300));
    sound.zip();
    row.forEach((s, i) => { s.cheek = 0; s.wanted = 0; s.offerQueued = false; if (!s.sink) s.setMood('bliss'); if (i < 3) sound.hmm(i); });
    await kit.wait(260);
    if (world.clean && world.given.length) {
      for (const [k, g] of world.given.entries()) { g.f.light(g.i, 380); sound.sing(g.i + 1, { vol: 0.34, ms: 200 }); await kit.wait(k < 8 ? 125 : 60); }
      await kit.wait(80);
    }
    for (let i = 0; i < 2; i++) {
      row.forEach((s, j) => { s.light(i, 460); const o = row[(j + 1) % row.length]; s.lookAt(o.rest(), 'awake'); kit.tween(260, k => { s.hop = -8 * Math.sin(Math.PI * k); }, 'linear'); });
      sound.sing(i + 1, { vol: 0.42 });
      await kit.wait(i ? 260 : 250);
    }
    if (world.clean) { sound.chord(); blowKiss(row); }
    row.forEach((s, i) => kit.after(i * 80, () => { if (!s.removed) { s.setMood('yawn'); s.squashV = -5; } }));
    await kit.wait(360);
    row.forEach((s, i) => {
      s.setMood('asleep');
      s.rollTo = (i % 2 ? 1 : -1) * 12;
      glide(s, { sink: 1, roll: s.rollTo }, 260, 'back');
      s.squashV = 8;
    });
    kit.sfx('thud', { vol: 0.35, pitch: 0.8 });
    sound.cabbage();
    talk.cheer(cheer);
    world.phase = 'asleep';
    snore(wagon);
    if (!world.onGlass) hopeful();
    await kit.wait(600);
  };

  // His own cheek, turned to the sleepers. Nobody ever thinks of him.
  function hopeful() {
    if (bruno.busy) return;
    bruno.setFace('shut');
    bruno.setBrow(1);
    bruno.earGoal = 0.6;
    const p = world.L.bruno;
    bruno.goTo({ rot: 14, y: p.y + 34 }, 360, 'back');
  }
  world.sighs = () => { sound.sigh(); bruno.setFace('half', [0, 0.6]); bruno.earGoal = -0.7; bruno.setBrow(0.7); kit.after(700, () => { bruno.earGoal = 0; }); };

  function snore(wagon) {
    const go = i => {
      if (wagon.gone || wagon.sleepers.every(s => s.mood !== 'asleep')) return;
      const quiet = wagon === world.wagon ? 0.05 : 0.025;
      wagon.sleepers.forEach((s, j) => { if (s.mood === 'asleep') { if (!world.hush) sound.snore(j, quiet / 1.5); glide(s, { hop: 5 }, 900, 'inOut').then(() => glide(s, { hop: 0 }, 900, 'inOut')); } });
      kit.after(2100, () => go(i + 1));
    };
    kit.after(500, () => go(0));
  }

  function blowKiss(row) {
    const { color } = kit, mid = row.reduce((a, s) => a + s.rest().x, 0) / row.length, y = row[0].rest().y - 60;
    row.forEach(s => s.setMood('delighted'));
    const lips = kit.stage.add(`<g opacity=".95"><path d="${LIPS}" fill="${color.sun.base}" stroke="${color.sun.light}" stroke-width="10" stroke-linejoin="round"/><path d="M-30 3Q0-6 30 3" stroke="${color.sun.shade}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`, { x: mid, y, scale: 0.4, layer: 'front' });
    lips.el.setAttribute('pointer-events', 'none');
    kit.sfx('sparkle', { vol: 0.4 });
    const goal = world.L.hatch;
    let popped = false;
    const pop = () => { if (popped) return; popped = true; kit.sparkle(lips.x, lips.y, { color: color.sun.light, n: 14 }); lips.remove(); };
    kit.tween(1900, k => {
      if (popped) return;
      lips.set({ x: mid + (goal.x - mid) * k + Math.sin(k * 9) * 40 * (1 - k), y: y + (goal.y - y) * k ** 0.8, scale: 0.4 + 1.5 * Math.sin(Math.PI * Math.min(1, k * 0.75)), rot: Math.sin(k * 8) * 10 });
    }, 'linear').then(pop);
    const was = world.touched;
    world.touched = () => { was?.(); if (!popped) { sound.smack(0, { soft: true }); pop(); } world.touched = was; };
  }

  world.newRow = () => { world.given = []; world.clean = true; bumped = {}; cueTurn = 0; cueAt = kit.now() + 1500; showing++; world.pretending = null; world.onFull = (f, times) => { if (times > 1) kit.miss(); }; };
  world.delayCues = ms => { cueAt = kit.now() + ms; };
}
