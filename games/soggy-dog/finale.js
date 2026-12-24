// The garden dog: he falls asleep with seeds, water and sunshine in his fur, the garden grows on him,
// and then comes the biggest shake of all.
import { flowerArt, FLOWER_TINT } from './bits-art.js';
import { createFluff } from './fluff.js';
import { LINES } from './voice.js';
import { brrr, poof, yawn } from './sounds.js';
import { clamp } from './spring.js';

const TUNE = ['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'E5', 'D5', 'G5', 'C6'];
const SHOOTS = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];

export async function playFinale(kit, world) {
  const { layout, farm, dog, spray, garden, wim, guests, bees, meadow, voice, crown, play } = world;
  const { stage, color } = kit;
  const { rig, sprite } = dog;
  const kinds = play.flowers;
  let state = 'nap';
  let ms = 0;                    // time within the state, for nextMove
  let shakeDue = () => {};       // the child let go of the garden dog
  let shield = null;
  const enter = name => { state = name; ms = 0; };
  kit.frame(dt => { ms += dt; });

  // However he is let go now, it means one thing only.
  play.takeOver = () => {
    if (state === 'garden') shakeDue();
    return true;
  };
  play.finaleMove = () => {
    if (state === 'bloom') { const b = nextBud(); return b ? { tap: crown.point(b) } : null; }
    if (state === 'garden') return dog.held ? null : { drag: [sprite, upAndAway()] };
    if (state === 'shake') return ms > 700 && ms < 3300 ? { tap: sprite } : null;
    if (state === 'fluff') return { tap: { x: stage.w / 2 - 150, y: stage.h / 2 } };
    return null;
  };
  // Far enough that the hint hand really lifts him: up, and over to the roomier side.
  const upAndAway = () => ({ x: sprite.x + (sprite.x > stage.w / 2 ? -230 : 230), y: Math.max(200, sprite.y - 190) });
  const bloomed = () => crown.buds.filter(b => b.stage === 'flower').length;
  const nextBud = () => crown.buds.find(b => b.stage === 'bud');

  // One raw pointer for everything the sleeping dog and the big fluff are asked to do.
  const touch = {};
  kit.pointer({ down: p => touch.down?.(p), move: p => touch.move?.(p) });

  await nap();
  await bloomHim();
  await wakeUp();
  await biggestShake();
  await fluff();
  await meadowDay();

  // --- 1. brr... brr... and he is gone ---
  async function nap() {
    voice.hush();
    farm.dim(null);
    farm.quiet(true);
    wim.say(null);
    bees.gather(() => sprite);
    play.need = null;
    play.ready = false;
    dog.stopAll('asleep');
    dog.ctl.enabled = false;
    touch.down = p => { if (onDog(p)) mumble(); };
    await coldStart();
    await flop();
    await timeToGuess();
    await sproutAllOver();
  }
  function mumble() {
    rig.squish.v = 1.5;
    kick();
    kit.sfx('hum', { pitch: 0.8, vol: 0.4 });
  }
  // Like a car that won't start.
  async function coldStart() {
    rig.strike('brace');
    rig.look(0, 0);
    await sprite.to(layout.clampNap(sprite), 200);
    rig.squish.v = 3;
    kit.sfx('thud', { vol: 0.35 });
    [110, 340].forEach(at => kit.after(at, async () => {
      const sound = brrr(kit, { ms: 150, high: 80, peak: 0.22 });
      rig.face('squeeze', 'grin');
      await kit.tween(150, k => { rig.wob = k < 1 ? { phase: k * 14, amp: part => (part < 3 ? 7 : 2) } : null; }, 'linear');
      sound.stop();
      rig.face('open', 'shut');
    }));
    await kit.wait(620);
  }
  // A yawn, once round himself, down.
  async function flop() {
    rig.strike('yawn');
    yawn(kit);
    farm.moveBeam(() => ({ x: sprite.x, y: sprite.y + 96 }));
    await kit.wait(900);
    voice.speak('say', LINES.nap);
    rig.face('sleepy', 'shut');
    const spot = { x: sprite.x, y: sprite.y };
    await kit.tween(420, k => {
      const turn = Math.sin(k * Math.PI * 2), at = layout.clampNap(spot); // the screen may turn meanwhile
      sprite.set({ x: at.x + turn * 26, y: at.y - Math.abs(turn) * 14, rot: turn * 9 });
    }, 'linear');
    sprite.set({ rot: 0 });
    rig.strike('doze');
    rig.squish.v = 4.5;
    rig.rows.back.kick(400);
    rig.breath = 2.2;
    kit.sfx('thud', { vol: 0.7, pitch: 0.9 });
    kit.puff(sprite.x, sprite.y + 90, { n: 8, color: color.sand.light });
    await kit.wait(250);
    kit.sfx('snore', { vol: 1 });
    await kit.wait(140);
  }
  // Silence. Everybody leans in, and a seed in his fur twitches.
  async function timeToGuess() {
    leanIn(1);
    rig.seedTwitch = 1;
    await kit.wait(700);
    rig.seedTwitch = 0;
  }
  async function sproutAllOver() {
    const kind = i => kinds[i % kinds.length];
    for (let i = 0; i < 10; i++) {
      const bud = crown.buds[i] || crown.sprout(i, kind(i));
      bud.kind = kind(i);
      crown.become(bud, 'bud');
      kit.note(SHOOTS[i], { type: 'pluck', vol: 0.7 });
      rig.squish.v += 0.8;
      await kit.wait(i ? 90 : 420);
    }
    crown.buds[9].snore = true;
    dog.leftovers.seeds = rig.dew = 0;
    dog.loads.seeds = dog.loads.sun = false;
    dog.loads.water = 0;
    dog.dressLoads();
    leanIn(0);
  }
  function onDog(p) { return Math.abs(p.x - sprite.x) < 190 && p.y > sprite.y - 130 && p.y < sprite.y + 140; }
  function kick() {
    rig.dreams = 1.6;
    kit.after(420, () => { rig.dreams = state === 'bloom' ? 0.5 : 0; });
  }
  function leanIn(k) {
    for (const { sprite: s } of [...guests.all.filter(g => !g.hidden), ...bees.bees, wim]) {
      const way = Math.sign(sprite.x - s.x) || 1;
      s.to({ rot: k * way * 11 }, 380, 'back');
    }
    farm.hen.awake(!!k);
  }

  // --- 2. tickle the flowers awake ---
  function bloomHim() {
    enter('bloom');
    voice.speak('step', LINES.bloom);
    kit.thaw();
    rig.dreams = 0.5;
    sprite.hit(180);
    // Lies over him and his neighbours, so the outermost buds are as easy to reach as the others.
    const blanket = stage.add('<rect x="-235" y="-210" width="470" height="370" rx="90" fill="transparent"/>', { layer: 'front', x: sprite.x, y: sprite.y });
    const onBlanket = p => Math.abs(p.x - sprite.x) < 235 && p.y > sprite.y - 210 && p.y < sprite.y + 160;
    let since = 0;
    return new Promise(done => {
      const stop = kit.frame(dt => {
        since += dt;
        blanket.set({ x: sprite.x, y: sprite.y });
        if (since > 4000 && nextBud()) openBud(nextBud());
        if (nextBud()) return;
        stop();
        blanket.remove();
        touch.down = p => { if (onDog(p)) tickle(); else farm.onTouch(p); };
        touch.move = null;
        kit.wait(500).then(done);
      });
      let last = null;
      touch.down = p => { last = p; if (onBlanket(p)) openBud(nearest(p, 120) || nextBud()); else farm.onTouch(p); };
      touch.move = p => {
        if (last && kit.near(p, last, 34)) return;
        last = p;
        const b = nearest(p, 70);
        if (b) openBud(b);
      };
      // The one on his nose comes last.
      const nearest = (p, r) => {
        const away = b => Math.hypot(crown.point(b).x - p.x, crown.point(b).y - p.y);
        return crown.buds.filter(b => b.stage === 'bud' && b.i !== 9 && away(b) < r).sort((x, y) => away(x) - away(y))[0];
      };

      function openBud(b) {
        if (!b || b.stage !== 'bud') return;
        since = 0;
        const n = bloomed();
        crown.become(b, 'flower');
        kit.note(TUNE[n % 10], { type: 'bell', ms: 420, vol: 0.55 });
        const at = crown.point(b);
        kit.sparkle(at.x, at.y, { n: 8, color: color[FLOWER_TINT[b.kind]].light });
        rig.squish.v += 1.8;
        kick();
        rig.wag = 1.8;
        const visitor = { 2: 0, 5: 1, 8: 2 }[n];
        if (visitor !== undefined) bees.drink(bees.bees[visitor], () => { const q = crown.point(b); return { x: q.x + 26, y: q.y - 34 }; });
      }
    });
  }

  // Touched before he can be picked up again: his nose twitches and a petal comes off.
  function tickle() {
    pip();
    rig.squish.v += 2;
    petal();
  }
  function pip() {
    rig.sniff = 9;
    rig.drawNose();
    kit.sfx('squeak', { pitch: 1.5, vol: 0.4 });
    kit.after(70, () => { rig.sniff = 0; rig.drawNose(); });
  }

  // --- 3. one eye, then the other ---
  async function wakeUp() {
    enter('wake');
    rig.dreams = 0;
    rig.wag = 1;
    rig.breath = 1;
    crown.buds[9].snore = false;
    rig.eyelids(0);
    kit.sfx('hum', { pitch: 1.3 });
    await kit.wait(260);
    rig.eyelids(1);
    await kit.wait(220);
    rig.strike('sit');
    rig.squish.v = -4;
    rig.face('crossed', 'oh');
    kit.sfx('squeak', { pitch: 0.7 });
    await kit.wait(420);
    rig.face('open', 'oh');
    rig.look(-1, 0.4);
    await kit.wait(230);
    rig.look(1, 0.4);
    await kit.wait(230);
    rig.face('wide', 'grin');
    rig.look(0, 0);
    rig.spinTail = 2;
    dog.ruff();
    await kit.tween(520, k => sprite.set({ y: sprite.y, rot: Math.sin(k * Math.PI) * -8 + Math.sin(k * 40) * 1.5 }), 'linear');
    farm.quiet(false);
    touch.down = null;
    dog.ctl.enabled = true;
    dog.mode = 'sit';
    dog.stareAt = () => null;
    enter('garden');
    voice.speak('step', LINES.garden);
    kit.thaw();
  }

  // --- 4. the biggest shake ---
  async function biggestShake() {
    await carriedAbout();
    dog.held = false;
    dog.stopAll('script');
    dog.ctl.enabled = false;
    // From here every touch, wherever it lands, belongs to the big shake.
    shield = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
    enter('shake');
    await holdBreath();
    await whirl();
    rig.frozen = true;
    enter('still');
    crown.buds.splice(0).forEach(b => b.el.remove());
    petal(true);
    await kit.wait(340);
    kit.sfx('click', { pitch: 1.4, vol: 0.5 });
    await kit.wait(110);
  }
  // He sheds a petal with every swing, until he is let go.
  async function carriedAbout() {
    let shed = 0, swung = 0;
    const stop = kit.frame(() => {
      if (!dog.held || !dog.lifted) return;
      const side = Math.sign(rig.swingV);
      if (side !== swung && Math.abs(rig.swing) > 6 && shed < 30) { shed++; swung = side; petal(); }
    });
    await new Promise(go => { shakeDue = go; });
    stop();
  }
  // Total silence. Then the nose alone: pip. pip. pip.
  async function holdBreath() {
    rig.strike('brace');
    rig.face('open', 'shut');
    await sprite.to(layout.clampNap(sprite), 180, 'in');
    kit.sfx('thud', { vol: 0.5 });
    rig.squish.v = 3;
    rig.wag = rig.breath = 0;
    wim.hide(true);
    farm.hen.awake(true);
    guests.all.forEach(g => !g.hidden && g.slot.thing.react(500, k => ({ rot: Math.sin(k * Math.PI) * 4 }), 'settle'));
    touch.down = pip;
    await kit.wait(520);
    for (let i = 0; i < 3; i++) { pip(); await kit.wait(133); }
  }
  async function whirl() {
    const long = 2200;
    const fling = createFling();
    const sound = brrr(kit, { ms: long, low: 45, high: 320, peak: 0.45 });
    touch.down = () => {
      for (let i = 0; i < 3; i++) kit.after(i * 50, fling);
      sound.raise();
      kit.sfx('pop', { pitch: kit.rand(0.9, 1.5) });
    };
    rig.strike('shake');
    const props = kit.shuffle(farm.props.filter(q => q.sprite.opacity));
    let phase = 0, flung = 0, rattled = 0, before = 0;
    await kit.tween(long, (_, k) => {
      phase += (k - before) * long * 0.001 * Math.PI * 2 * (5 + 8 * k);
      before = k;
      const amp = 4 + 23 * Math.min(1, k * 1.6);
      rig.wob = { phase, amp: part => amp * clamp((k * long - part * 90) / 200, 0, 1) };
      rig.flare = clamp((k - 0.2) * 2.4, 0, 1) * (0.72 + 0.16 * Math.sin(phase * 0.5));
      while (flung < k * 34 - 1 && flung < 30) { flung++; fling(); }
      while (rattled < props.length && rattled < k * 26) props[rattled++].sprite.shake();
      rig.size.goal = 1 + k * 0.12;
    }, 'linear');
    sound.stop();
    touch.down = pip;
  }
  // Each call throws one flower, in a spiral: first to everyone who should get one, then over the ground.
  function createFling() {
    const goals = kit.shuffle(landingPlaces());
    const loose = kit.shuffle(crown.buds);
    let thrown = 0;
    return () => {
      const kind = kinds[thrown % kinds.length];
      const goal = goals[thrown++];
      if (loose.length && thrown % 3 === 0) crown.drop(loose.pop());
      if (goal?.glass) return spray.smack(kind);
      const a = thrown * 2.4;
      const note = SHOOTS[(thrown * 3) % 10];
      return spray.launch({
        kind, ms: 620, high: 240, size: 0.95, spin: thrown % 2 ? 1.5 : -1.5,
        from: () => ({ x: sprite.x + Math.cos(a) * 110, y: sprite.y + Math.sin(a) * 60 }),
        to: goal ? goal.spot() : {
          x: clamp(sprite.x + Math.cos(a) * kit.rand(260, 640), 60, stage.w - 60),
          y: clamp(sprite.y + Math.sin(a) * kit.rand(120, 420), layout.horizon() + 70, stage.h - 30),
        },
        land(p) {
          kit.note(note, { type: 'pluck', vol: 0.4 });
          if (goal) stick(goal, kind); else meadow.splat('flower', p, kind);
        },
      });
    };
  }
  function petal(slow = false) {
    const from = { x: sprite.x + kit.rand(-90, 90), y: sprite.y - (slow ? 200 : 0) };
    const kind = kit.pick(kinds);
    spray.launch({ kind, from, to: { x: from.x + kit.rand(-90, 90), y: from.y + (slow ? 260 : 170) }, ms: slow ? 440 : 700, high: 0, size: 0.4, spin: 0.6 });
    if (!slow) kit.sfx('rustle', { vol: 0.4 });
  }

  // Everyone and everything gets a flower.
  function landingPlaces() {
    const on = (s, x, y, size = 0.62) => ({ sprite: s, x, y, size, spot: () => ({ x: s.x + x, y: s.y + y }) });
    const crow = farm.crow.sprite;
    const posts = farm.props.filter(p => p.post !== undefined && p.sprite.x > 40 && p.sprite.x < stage.w - 40).slice(0, 5);
    const heads = { snail: [-46, -104], piglet: [0, -128], ducklings: [6, -112], sheep: [-34, -140], frog: [26, -124], mouse: [0, -124] };
    return [
      on(farm.hen.sprite, 8, -52), on(crow, -36, -222), on(crow, -98, -126), on(crow, 98, -126), on(farm.bucket.sprite, 14, -92, 0.8),
      ...posts.map(p => on(p.sprite, 0, -92, 0.55)), on(farm.barn.sprite, -60, -228, 1), on(farm.barn.sprite, 78, -218, 1),
      ...guests.all.map(g => (g.hidden ? on(g.slot.thing, 10, -246) : on(g.sprite, ...heads[g.kind]))),
      { glass: true }, { glass: true }, { glass: true },
    ];
  }
  function stick(goal, kind) {
    const s = stage.add(flowerArt(kit, kind), { parent: goal.sprite, x: goal.x, y: goal.y, scale: 0 });
    s.el.setAttribute('pointer-events', 'none');
    s.to({ scale: goal.size }, 300, 'back');
    goal.sprite.squash();
  }

  // --- 5. the fluff fills the whole screen ---
  async function fluff() {
    rig.frozen = false;
    rig.wob = null;
    rig.flare = 0;
    rig.size.goal = 1;
    poof(kit, 2);
    kit.ring(sprite.x, sprite.y);
    const big = createFluff(kit, sprite);
    await big.grow();
    spray.clearGlass();
    enter('fluff');
    dressTheFarm();
    touch.down = big.poke;
    touch.move = big.follow;
    await big.enough();
    touch.down = touch.move = null;
    enter('after');
    shield.remove();
    kit.sfx('whoosh', { pitch: 0.7 });
    fluffOff(big);
    await kit.wait(320);
  }
  async function fluffOff(big) {
    const home = layout.home();
    await big.shrink(home);
    rig.squish.v = 6;
    rig.rows.back.toss(90);
    rig.rows.middle.toss(80);
  }
  // Behind the fluff the last brown corner becomes a meadow.
  function dressTheFarm() {
    sprite.set({ ...layout.home(), rot: 0 });
    dog.stopAll('sit');
    dog.sit();
    rig.face('wide', 'oh');
    rig.wag = 1;
    rig.breath = 1;
    farm.green(3, 200);
    farm.clearSky(1);
    farm.moveBeam(layout.sun);
    garden.bloomStrip();
    garden.place();
    wim.hide(false);
    bees.rest([[0, -10], [3, 40], [4, 40]].map(([i, dx]) => () => { const p = garden.holes[i].at(); return { x: p.x + dx, y: p.y - 130 }; })); // clear of Wim's face
    rig.wear(flowerArt(kit, kinds[0]));
    kit.save('flower', kinds[0]);
  }

  // --- 6. look what Waffle shook out ---
  async function meadowDay() {
    kit.progress(4, 4);
    ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => kit.note(n, { type: 'pluck', delay: i * 70, vol: 0.55 }));
    voice.speak('say', LINES.end);
    guests.all.forEach((g, i) => kit.after(300 + i * 220, () => { if (!g.hidden) g.sprite.hop(g.sprite.x, g.sprite.y, 260, 50); g.touch(); }));
    dog.stareAt = null;
    rig.look(-1, -0.2);
    kit.after(700, () => rig.look(1, -0.2));
    kit.after(1300, () => { rig.look(0, 0); rig.face('happy', 'grin'); rig.spinTail = 1; dog.ruff(); });
    dog.ctl.enabled = true;
    play.takeOver = null;
    play.finaleMove = () => null;
    await kit.wait(2200);
    kit.win();
  }
}
