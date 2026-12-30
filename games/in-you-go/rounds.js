// Three rounds: Pip is cold, Bo is cold too, and then the big one: who goes in first?
import { housemate } from './cast.js';
import { LINES } from './lines.js';
import { drop } from './state.js';

export const DOTS = 5;

export function makeRounds(world) {
  const { kit, layout, sound, street, moves, pose, tune, input, day } = world, { dolls } = world;
  const say = (text, o) => kit.say(text, o);
  const allIn = () => !world.busy && !world.outside().length;

  function begin(phase) { input.letGo(); world.phase = phase; }
  // A round ends when nobody is cold, a moment after the last clack, and after the line has been heard.
  async function finish() {
    await world.until(allIn);
    begin('scene');
    world.hooks = {};
    const since = kit.now();
    await kit.wait(400);
    await world.until(() => !kit.talking || kit.now() - since > 1600);
  }

  async function pipIsCold() {
    const g = world.add('G', 'pom'), home = () => layout.home('P');
    const from = kit.pos({ x: 150, y: 300 }, { x: 640, y: 380 });
    const p = world.add('P', 'pip', from);
    kit.instruction(LINES.pipCold);
    g.set({ rot: 5 });
    kit.after(200, moves.straighten);
    street.dump(kit.pos(0, 2));
    p.calm = true;
    world.phase = 'play'; // a touch ends the arrival
    await moves.fly(p, home, 560, { height: 60, turns: 0, sway: 12, ease: 'in', face: { mouth: 'o' } });
    p.calm = false;
    if (!world.held) { sound.flump(); kit.puff(home().x, home().y, { n: 8 }); }
    // She pats her tummy: tok, tok. Here!
    kit.after(500, () => { if (!world.busy && !world.held) for (const at of [0, 230]) kit.after(at, () => { sound.tok(0.8, 0.8); g.squashDown(0.05, 200); }); });

    await world.until(allIn);
    begin('scene');
    say(LINES.pipIn);
    await world.pause(1000);
    // A flake went in with him.
    kit.sfx('sneeze', { pitch: 1.5, vol: 0.55 });
    await kit.wait(430);
    g.hopTop(100, 380);
    sound.pop(0.8);
    const b = g.base();
    street.loose(b.x, b.y - 300, 4, 120);
    world.face(g, { mouth: 'o', eyes: { look: [0, 0] } }, 1500);
    await kit.wait(380);
    sound.clack(0.8, 0.8);
    g.squashDown(0.12);
    await kit.wait(350);
    kit.instruction(LINES.knock, { queue: true });
    let heard = false;
    world.hooks.answered = () => { heard = true; };
    begin('knock');
    await world.until(() => heard);
    begin('scene');
    await world.until(() => !world.busy);
    world.hooks = {};
    await kit.wait(250);
    await kit.cheer();
  }

  async function boIsCold() {
    kit.progress(1, DOTS);
    const b = world.add('B', 'bo', kit.pos({ x: -160, y: 760 }, { x: -160, y: 1110 }));
    kit.instruction(LINES.boCold, { queue: true });
    world.hooks.out = who => { if (who.who === 'P') { world.hooks.out = null; kit.after(500, () => say(LINES.pipOut)); } };
    world.phase = 'play';
    kit.sfx('giggle', { vol: 0.5, pitch: 0.9 });
    await moves.fly(b, () => layout.home('B'), 620, { height: 90, face: { mouth: 'o' } });
    await finish();
    await kit.cheer(LINES.pipInBo);
  }

  async function hiccup(dot, burst) {
    const g = dolls.G;
    kit.progress(dot, DOTS);
    kit.instruction(LINES.hic, { queue: true });
    begin('knock');
    let popped = false;
    const calm = kit.every(1500, () => { if (!popped) hic(0.8); });
    const hold = { mouth: 'shut', puff: true, eyes: { look: [0, 0.4] } };
    world.face(g, hold, 60000);
    g.to({ sx: 1.07, sy: 0.96 }, 300, 'back');
    function hic(vol) {
      sound.hic();
      g.hopTop(22, 150);
      g.kick('hic', 260, k => ({ sx: 0.05 * Math.sin(Math.PI * k), y: -10 * Math.sin(Math.PI * k) }));
      [1.3, 1, 0.75].forEach((p, i) => sound.clack(p, vol * 0.5, 60 + i * 60));
    }
    hic(1);
    await new Promise(done => { world.pokeInstead = done; });
    world.pokeInstead = null;
    popped = true;
    calm();
    begin('scene');
    world.face(g, { mouth: 'o', eyes: { look: [0, -0.5] } }, 1500);
    sound.hic();
    kit.after(90, sound.hic);
    g.set({ sx: 1, sy: 1 });
    g.squashDown(0.3, 600);
    await burst(g);
  }

  // HIC! Bo and Pip fly out, or only Pip. The bang shakes the big guest off the roof, right on top of Pip.
  async function guestFalls(g) {
    const b = dolls.B, p = dolls.P;
    const path = [g, b], home = street.house;
    street.dump(home.id);
    street.tok(g.p.x, 20);
    sound.pop(0.7, 1, 60);
    sound.pop(1, 1, 150);
    pose.open(path, p, { ms: 120, stagger: 0, notes: false, side: 1 });
    g.kick('top', 400, k => ({ lift: Math.sin(Math.PI * k) * 70 }));
    moves.flakesOut(g);
    await kit.wait(200);
    const stays = day.boStays;
    world.inside = stays ? { G: 'B' } : {};
    p.leave();
    p.calm = true;
    const spot = () => layout.home('T');
    sound.fweee(420, 1.1);
    sound.cuckoo('P', { octave: 1.12, vol: 0.7 });
    const landed = moves.fly(p, spot, 640, { turns: 2, height: 200, face: { mouth: 'open' }, toy: true });
    if (stays) pose.open([g], null, { ms: 120, notes: false });
    else {
      b.setLayer(false);
      b.leave();
      moves.flyHome(b);
      pose.open([g], null, { ms: 120, notes: false });
    }
    if (stays) { b.setLayer(false); b.set({ depth: 110 }).to({ depth: 330 }, 200, 'in'); }
    const t = peepOut(day.big, 950);
    await kit.wait(300);
    pose.shut(g, { clack: 0.9, crooked: true });
    kit.after(500, moves.straighten);
    kit.sfx('slide', { pitch: 0.7, vol: 0.6 });
    await landed;
    sound.flump();
    await kit.wait(60);
    world.hooks.onTop = () => { say(LINES.onTop); };
    p.leaving = t.leaving = true;
    home.leave(t);
    await moves.onTop(t, p);
    world.hooks = {};
    // From here on the child can act; what Pip does now goes on beside it.
    p.leaving = p.calm = t.leaving = t.calm = false;
    looksInside(p);
  }
  // He hops home, bends his top forward and looks into his own little bowl. Nothing in it. Whoever wants him picks him up.
  async function looksInside(p) {
    say(LINES.empty, { queue: true });
    if (!await moves.hopHome(p, 420) || world.held?.doll === p) return;
    const tall = kit.stage.portrait, mine = (p.pose = {}), start = kit.now();
    sound.pop(1.3, 0.6);
    p.calm = true;
    p.setTopInFront(true);
    p.isOpen = 'look';
    p.to({ lift: 58, rot: tall ? -10 : 14, dx: tall ? -6 : 6, back: 0, faceX: 4, faceY: 6 }, 220, 'back');
    world.face(p, { mouth: 'o', eyes: { look: [0, 1] } }, 1350);
    await world.until(() => p.pose !== mine || p.flight || p.host || world.held?.doll === p || kit.now() - start > 1300);
    p.calm = false;
    p.told = null;
    p.to({ faceX: 0, faceY: 0 }, 160, 'in');
    if (p.pose === mine) pose.shut(p, { ms: 160, clack: 0.6 });
  }

  // The big guests live in a house, and it is a doll like everybody: up goes the roof, and out looks somebody.
  function peepOut(kind, ms) {
    const t = world.add('T', kind);
    street.house.enter(t, street.house.floor + 30);
    street.house.roof(130, ms);
    sound.pop(0.85);
    t.calm = t.leaving = true;
    t.shaded = false;
    world.face(t, { mouth: 'o' }, ms);
    t.set({ sx: 0.75, sy: 0.75 }).to({ sx: 1, sy: 1, y: 70 }, 200, 'back');
    return t;
  }
  // The hiccup throws the big guest all the way home: he drops in under the roof, and since a house has one seat as well,
  // his housemate comes flying out of it. So the last round has a new big one, and the old one knocks on the sky at the end.
  async function goesHome(old, landing) {
    const home = street.house;
    old.express({ mouth: 'open', eyes: { happy: true } });
    sound.fweee(500, 0.8);
    old.to({ sx: 0.85, sy: 0.85 }, 560);
    const up = () => { const at = home.eaves(); return { x: at.x, y: at.y + 10 }; };
    const there = moves.fly(old, up, 800, { height: 60, turns: 1, face: {}, land: false });
    await kit.wait(180);
    const t = peepOut(housemate(old.kind), 1500);
    const stop = kit.frame((dt, now) => old.step(now));
    await kit.wait(330);
    home.leave(t);
    const landed = landing(t);
    await there;
    // He looks out once more, warm and happy, and the roof shuts.
    home.enter(old, 10);
    old.express({ mouth: 'smile', puff: true, eyes: { happy: true } });
    old.to({ y: 80 }, 220, 'in');
    sound.plop(0.85);
    await kit.wait(520);
    old.to({ y: home.floor + 40, sx: 0.7, sy: 0.7 }, 180, 'in');
    await kit.wait(200);
    stop();
    home.empty();
    sound.clack(0.85, 0.9);
    home.light();
    await landed;
  }

  // The second hiccup throws out everybody: a fountain of dolls. When Bo had stayed in the first time, they come one by one,
  // otherwise Pip stays in Bo and flies along. And the new big guest lands on Bo.
  async function fountain(g) {
    const { T: old, B: b, P: p } = dolls, pair = !day.boStays;
    say(LINES.allOut);
    street.tok(g.p.x, 34);
    [0.7, 0.85, 1].forEach((f, i) => sound.pop(f, 1, 60 + i * 90));
    pose.open([g, old, b], p, { ms: 120, stagger: 0, notes: false, side: 1 });
    g.kick('top', 700, k => ({ lift: Math.sin(Math.PI * k) * 60 }));
    moves.flakesOut(g);
    await kit.wait(200);
    world.inside = pair ? { B: 'P' } : {};
    for (const d of [p, b, old]) d.leaving = true;
    const out = (d, rest) => {
      d.setLayer(false);
      d.leave();
      if (d.guest) pose.peep(d, 50);
      pose.open([g, ...rest], null, { ms: 100, stagger: 0, notes: false, side: 1 });
      return moves.flyHome(d, 950); // slow enough to be touched on the way
    };
    if (!pair) { out(p, [old, b]); await kit.wait(170); }
    const down = out(b, [old]);
    await kit.wait(170);
    old.setLayer(false);
    old.leave();
    pose.open([g], null, { ms: 100, stagger: 0, notes: false, side: 1 });
    const landed = goesHome(old, async t => {
      sound.fweee(500, 0.8);
      await moves.fly(t, () => { const at = layout.home('B'); return { x: at.x, y: at.y - 300 }; }, 620, { height: 130, sway: 8, face: { mouth: 'o' }, land: false, toy: true });
      await down;
      world.hooks.onTop = () => say(LINES.onBo);
      await moves.onTop(t, b);
      world.hooks = {};
    });
    await kit.wait(260);
    pose.shut(g, { clack: 0.9, crooked: true });
    kit.after(500, moves.straighten);
    await landed;
    for (const d of [p, b, dolls.T]) d.leaving = d.calm = false;
  }

  // With the tower it is the big guest who invites: he opens for the others, and the whole tower goes into Auntie Pom.
  async function whoGoesFirst(line, tower = false) {
    kit.instruction(line, { queue: true });
    world.flew = 0;
    world.tuneAllowed = true;
    world.thinking = !tower;
    world.tower = tower;
    // In, and nobody had to come out: the whole nest jumps, higher with everybody who is in there. The last one is the dance.
    world.hooks.in = (a, host, res) => {
      tune.check();
      if (res.out || !world.outside().length || host === world.held?.doll) return;
      const n = world.nest(host.who).length;
      host.jump(30 + 40 * n, 420 + 60 * n);
      sound.fweee(260, 0.7 + 0.2 * n, 0.6);
      kit.after(420 + 60 * n, () => { host.squashDown(0.06 + 0.05 * n, 380); sound.clack(0.9 + 0.1 * n, 0.8); moves.dust(host); });
    };
    // The first one who has to come out again: he looks at her, and she shows how full she is.
    world.hooks.out = (d, host) => {
      world.hooks.out = null;
      kit.after(800, () => {
        if (world.phase !== 'play') return;
        say(LINES.full);
        world.face(d, { mouth: 'o', puff: true }, 1300);
        host.kick('belly', 700, k => ({ sx: 0.09 * Math.sin(Math.PI * k) }));
        moves.aaah(host);
      });
    };
    world.phase = 'play';
    if (tower) world.invite(1500);
    await world.until(allIn);
    begin('scene');
    world.hooks = {};
    world.thinking = world.tower = false;
    // The whole nest hops round once, all the tops clapping in time.
    const g = dolls.G;
    const nest = ['G', ...world.nest('G')];
    for (let i = 0; i < 2; i++) {
      g.jump(46, 400);
      kit.after(200, () => { g.hopTop(44, 210); sound.pop(0.8 + i * 0.12, 0.6); });
      kit.after(400, () => { sound.clack(0.9 + i * 0.06, 0.9); g.squashDown(0.1, 200); });
      g.kick('turn', 430, k => ({ tilt: Math.sin(Math.PI * 2 * k) * 6, x: Math.sin(Math.PI * 2 * k) * 22 }));
      world.face(g, { mouth: 'open', eyes: { happy: true } }, 600);
      await kit.wait(450);
    }
    tune.stop();
    if (!world.flew) {
      // Biggest first: they stand up in her like stairs, big, small, smallest, and call for more.
      if (!tower) await stairs();
      await somersault(g);
    }
    async function stairs() {
      const path = nest.slice(0, -1).map(w => dolls[w]), last = dolls[nest.at(-1)];
      const rise = pose.open(path, last, { side: -1 });
      path.slice(1).concat(last).forEach((d, i) => sound.cuckoo(d.who, { delay: 60 + i * 130 }));
      await kit.wait(rise + 520);
      pose.shut(g, { ms: 130, clack: 0.8 });
      await kit.wait(150);
    }
    sound.chord(nest, { muffled: false, vol: 1 });
    await kit.wait(250);
  }
  // The question of the first round once more, and this time Pip is deep inside: each knock opens one layer more, until
  // there he is on top of them all.
  async function whereIsPip() {
    const { G: g, P: p, B: b } = dolls;
    kit.instruction(LINES.knock, { queue: true });
    let found = false;
    world.depth = 1;
    world.hooks.knocked = last => {
      world.depth++;
      if (last !== p) return;
      found = true;
      world.phase = 'scene'; // at once, or the next quick knock would start it all over
      kit.after(330, () => {
        const m = p.mid();
        kit.sparkle(m.x, m.y - 60, { color: kit.color.sun.light, n: 16 });
        kit.sfx('giggle', { pitch: 1.2, vol: 0.6 });
        for (const d of [b, p]) d.wobble(9, 520);
      });
    };
    begin('knock');
    // He calls from in there.
    g.hopTop(20, 200);
    for (const [ms, octave] of [[0, 1.19], [190, 1]]) sound.sing('P', { ms: 180, vol: 0.7, muffled: true, octave, delay: ms });
    await world.until(() => found && !world.busy);
    world.hooks = {};
    world.depth = 0;
  }
  // Biggest first, and nobody had to come out again: Auntie Pom, who never leaves her place, turns a somersault.
  async function somersault(g) {
    world.face(g, { mouth: 'open', eyes: { happy: true } }, 1500);
    sound.fweee(600, 0.7, 1);
    g.jump(120, 700);
    g.shaded = false;
    g.set({ spin: 0 }).to({ spin: 360 }, 700, 'inOut');
    await kit.wait(700);
    g.set({ spin: 0 });
    g.shaded = true;
    g.squashDown(0.22, 600);
    sound.flump();
    sound.clack(0.8, 1);
    const at = layout.home('G');
    for (const s of [-1, 1]) kit.puff(at.x + s * 150, at.y, { n: 8 });
    kit.sparkle(at.x, at.y - 300, { color: kit.color.sun.light, n: 18 });
  }

  return {
    async play() {
      kit.progress(0, DOTS);
      await pipIsCold();
      await boIsCold();
      await hiccup(2, guestFalls);
      await whoGoesFirst(LINES.whoFirst);
      kit.cheer(LINES.nest[day.big]);
      await kit.wait(700);
      await hiccup(3, fountain);
      await whoGoesFirst(LINES.room[dolls.T.kind], true);
      kit.cheer(LINES.nobodyCold);
      await kit.wait(500);
      kit.progress(4, DOTS);
      await whereIsPip();
    },
  };
}
