// Three rounds: Pip is cold, Bo is cold too, and then the big one: who goes in first?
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
    street.dump(kit.pos(5, 2));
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
    const path = [g, b];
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
    const landed = moves.fly(p, spot, 640, { turns: 2, height: 200, face: { mouth: 'open' } });
    if (stays) pose.open([g], null, { ms: 120, notes: false });
    else {
      b.setLayer(false);
      b.leave();
      moves.flyHome(b);
      pose.open([g], null, { ms: 120, notes: false });
    }
    if (stays) { b.setLayer(false); b.set({ depth: 110 }).to({ depth: 330 }, 200, 'in'); }
    const t = world.add('T', day.big, kit.pos({ x: 1070, y: 330 }, { x: 640, y: 390 }));
    const roof = 2;
    t.calm = true;
    t.set({ opacity: 0 }).to({ opacity: 1 }, 120);
    await kit.wait(300);
    pose.shut(g, { clack: 0.9, crooked: true });
    kit.after(500, moves.straighten);
    street.dump(roof);
    t.wobble(10, 400);
    kit.sfx('slide', { pitch: 0.7, vol: 0.6 });
    await landed;
    sound.flump();
    await kit.wait(60);
    world.hooks.onTop = () => { say(LINES.onTop); };
    p.leaving = t.leaving = true;
    await moves.onTop(t, p);
    world.hooks = {};
    t.leaving = false;
    // He bends his top forward and looks into his own little bowl. Nothing in it.
    await moves.hopHome(p, 420);
    t.calm = false;
    sound.pop(1.3, 0.6);
    const tall = kit.stage.portrait;
    p.setTopInFront(true);
    p.isOpen = 'look';
    p.pose = {};
    p.to({ lift: 58, rot: tall ? -10 : 14, dx: tall ? -6 : 6, back: 0, faceX: 4, faceY: 6 }, 220, 'back');
    world.face(p, { mouth: 'o', eyes: { look: [0, 1] } }, 1350);
    say(LINES.empty, { queue: true });
    await world.pause(1100, 700);
    p.to({ lift: 0, rot: 0, dx: 0, faceX: 0, faceY: 0 }, 160, 'in');
    await kit.wait(160);
    p.setTopInFront(false);
    p.isOpen = null;
    sound.clack(1.3, 0.6);
    p.calm = p.leaving = false;
  }

  // The second hiccup throws out everybody: a fountain of dolls. When Bo had stayed in the first time, nobody is in the way
  // now; otherwise Pip lands in the big guest, and somebody has to come out before they all fit.
  async function fountain(g) {
    const { T: t, B: b, P: p } = dolls;
    const all = [p, b, t];
    say(LINES.allOut);
    [0.7, 0.85, 1].forEach((f, i) => sound.pop(f, 1, 60 + i * 90));
    pose.open([g, t, b], p, { ms: 120, stagger: 0, notes: false, side: 1 });
    g.kick('top', 700, k => ({ lift: Math.sin(Math.PI * k) * 60 }));
    moves.flakesOut(g);
    await kit.wait(200);
    world.inside = {};
    all.forEach(d => { d.leaving = true; });
    const high = !day.boStays && (() => ({ x: layout.home('T').x, y: layout.home('T').y - 400 }));
    const up = async (d, rest, goal) => {
      d.setLayer(false);
      d.leave();
      pose.open([g, ...rest], null, { ms: 100, stagger: 0, notes: false, side: 1 });
      if (!goal) return moves.flyHome(d);
      sound.fweee(900, 1.1);
      sound.cuckoo('P', { octave: 1.12, vol: 0.7 });
      return moves.fly(d, goal, 1250, { turns: 3, height: 90, face: { mouth: 'open' }, land: false });
    };
    const landed = [up(p, [t, b], high)];
    await kit.wait(170);
    landed.push(up(b, [t]));
    await kit.wait(170);
    landed.push(up(t, []));
    await kit.wait(260);
    pose.shut(g, { clack: 0.9, crooked: true });
    kit.after(500, moves.straighten);
    if (high) {
      kit.after(440, () => pose.open([t], null, { notes: false }));
      await landed[0];
      const res = drop({}, 'P', 'T');
      world.inside = res.inside;
      await moves.goIn(p, res);
      say(LINES.landed[day.big], { queue: true });
    } else await Promise.all(landed);
    all.forEach(d => { d.leaving = false; });
  }

  async function whoGoesFirst(line, hops) {
    kit.instruction(line, { queue: true });
    world.flew = 0;
    world.tuneAllowed = true;
    world.hooks.in = () => tune.check();
    world.phase = 'play';
    await world.until(allIn);
    begin('scene');
    world.hooks = {};
    // The whole nest hops round once, all the tops clapping in time.
    const g = dolls.G;
    const nest = ['G', ...world.nest('G')];
    for (let i = 0; i < hops; i++) {
      g.jump(46, 400);
      kit.after(200, () => { g.hopTop(44, 210); sound.pop(0.8 + i * 0.12, 0.6); });
      kit.after(400, () => { sound.clack(0.9 + i * 0.06, 0.9); g.squashDown(0.1, 200); });
      g.kick('turn', 430, k => ({ tilt: Math.sin(Math.PI * 2 * k) * 6, x: Math.sin(Math.PI * 2 * k) * 22 }));
      world.face(g, { mouth: 'open', eyes: { happy: true } }, 600);
      await kit.wait(450);
    }
    tune.stop();
    if (!world.flew) await somersault(g);
    sound.chord(nest, { muffled: false, vol: 1 });
    await kit.wait(250);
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
      await whoGoesFirst(LINES.whoFirst, 2);
      kit.cheer(LINES.nest[day.big]);
      await kit.wait(700);
      await hiccup(3, fountain);
      await whoGoesFirst(LINES.onceMore, 4);
      kit.cheer(LINES.nobodyCold); // meanwhile somebody small comes round the corner
      await kit.wait(200);
      kit.progress(4, DOTS);
    },
  };
}
