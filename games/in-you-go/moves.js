// What can happen between two dolls: in, out, on top, a knock, a jump. State changes at once; pictures queue up behind.
import { SIZE } from './cast.js';
import { PITCH } from './sounds.js';
import { drop } from './state.js';

export function makeMoves(world) {
  const { kit, layout, sound, street, pose } = world;
  const G = () => world.dolls.G;
  const doll = who => world.dolls[who];
  const home = who => layout.home(who);

  // --- through the air ---
  // `goal` is looked up on every frame, so turning the screen can't send anybody astray.
  async function fly(d, goal, ms, { height = 60, turns = 0, sway = 0, ease = 'linear', face = null, land = true, toy = false } = {}) {
    const from = { x: d.p.x, y: d.p.y }, mine = (d.flight = { face, toy, until: kit.now() + ms });
    d.shaded = false;
    d.set({ x: from.x, y: from.y });
    await kit.tween(ms, (k, raw) => {
      if (d.flight !== mine) return;
      const to = goal();
      d.p.x = from.x + (to.x - from.x) * k;
      d.p.y = from.y + (to.y - from.y) * k - 4 * raw * (1 - raw) * height;
      d.p.spin = turns * 360 * k;
      d.p.tilt = Math.sin(raw * Math.PI * 4) * sway;
    }, ease);
    if (d.flight !== mine) return false;
    d.flight = null;
    d.set({ spin: 0, tilt: 0 });
    d.shaded = true;
    if (land) d.squashDown(0.14);
    return true;
  }
  const comeDown = d => fly(d, () => world.stand(d.who), 260, { height: 20 });
  const hopHome = (d, ms = 420) => fly(d, () => home(d.who), ms, { height: 50 }).then(ok => { if (ok) sound.crunch(); return ok; });

  // A touch on somebody who is flying anyway: up again, once round, and he still lands where and when he would have.
  function flip(d) {
    const left = d.flight.until - kit.now(), m = d.mid(), dir = home(d.who).x < m.x ? -1 : 1;
    sound.cuckoo(d.who, { vol: 0.8, octave: 1.12 });
    kit.sparkle(m.x, m.y, { color: kit.color.sun.light, n: 10 });
    if (left < 200 || d.kicks.flip) return;
    kit.sfx('boing', { pitch: 1.3, vol: 0.5 });
    d.kick('flip', left, k => ({ spin: 360 * dir * k, y: -4 * k * (1 - k) * 110 }));
  }

  // Everybody has his own way of flying.
  const STYLE = {
    P: dir => ({ turns: 2 * dir, height: 190, face: { mouth: 'open' } }),
    B: () => ({ sway: 14, height: 150, face: { mouth: 'open', eyes: { happy: true } } }),
    S: () => ({ height: 170, sway: 5, face: { mouth: 'o' } }),
    T: () => ({ height: 120, face: { mouth: 'o' } }),
  };
  async function flyHome(d, ms = 700) {
    const to = home(d.who), dir = to.x < d.p.x ? -1 : 1;
    sound.fweee(420, d.who === 'B' ? 0.8 : 1.1);
    if (d.who === 'B') kit.sfx('giggle', { vol: 0.8 });
    if (d.who === 'P') sound.cuckoo('P', { vol: 0.7, delay: 120, octave: 1.12 });
    if (await fly(d, () => home(d.who), ms, { ...STYLE[d.who](dir), toy: true })) {
      sound.flump();
      kit.puff(d.p.x, d.p.y, { n: 7 });
    }
  }

  // --- in you go ---
  const flakesOut = host => { const b = host.base(); street.loose(b.x, b.y + host.jy - 90, 3, 110); };

  // The big moment: POP, somebody shoots out, plop, CLACK, aaah. `out` flies by himself unless `flyOut` says how.
  async function goIn(a, res, { flyOut = flyHome, stay = false } = {}) {
    const path = res.path.map(doll), host = path[0], seat = path.at(-1), out = res.out ? doll(res.out) : null;
    const n = path.length - 1, ready = host.isOpen === 'full';
    const side = out && home(out.who).x < host.p.x ? 1 : -1;
    a.shaded = false;
    a.flight = null;
    host.squashDown(0.2, 420);
    path.forEach((d, i) => sound.pop(PITCH[d.who], i ? 0.8 : 1, i * 90));
    sound.sing(host.who, { ms: 140, vol: 0.7 });
    if (host.who === 'G') kit.after(60, () => sound.sing('G', { ms: 160, vol: 0.5 }));
    const rise = pose.open(path, out, { ms: 150, side, stagger: ready ? 0 : 90, notes: !ready, perch: out?.perch || 0 });
    host.kick('top', 260, k => ({ lift: Math.sin(Math.PI * k) * 34 }));
    flakesOut(host);
    world.face(host, { mouth: 'open' }, 520);

    const wait = rise + (ready ? 60 : 130);
    await kit.wait(wait);
    if (out) {
      out.standing = false;
      out.leave();
      flyOut(out);
      pose.open(path, null, { ms: 160, side, notes: false });
    }
    const mouth = () => { const b = host.base(); return { x: b.x + (stay ? 0 : side * 6), y: b.y + host.jy - pose.STEP * n - 34 }; };
    world.streetEl.append(a.el);
    await fly(a, mouth, 170, { height: 46, ease: 'inOut', face: { mouth: 'open' }, land: false });
    a.sitIn(seat);
    a.standing = true;
    a.shaded = true;
    pose.open(path, a, { ms: 160, side, notes: false });
    a.set({ depth: -34 }).to({ depth: SIZE[a.who].stand }, 110, 'in');
    kit.after(100, () => {
      sound.plop(PITCH[a.who]);
      a.squashDown(0.12, 300);
      host.kick('belly', 260, k => ({ sx: Math.sin(Math.PI * k) * 0.06 }));
    });
    if (stay) return kit.wait(300);
    await kit.wait(270);
    // CLACK: all the tops, the inmost first.
    path.slice(1).forEach((d, i) => sound.clack(PITCH[d.who] + 0.2, 0.6, i * 55));
    pose.shut(host, { ms: 110, clack: 0, crooked: host.who === 'G' });
    await kit.wait(110 + (n ? 50 : 0));
    // A whole tower is heavy, and it clacks on inside her, down to the smallest.
    const more = world.nest(a.who);
    sound.clack(host.who === 'G' ? 0.8 : 1.1, 1);
    host.squashDown(0.12 + more.length * 0.07, 420);
    dust(host);
    more.forEach((w, i) => kit.after(110 + i * 110, () => { sound.clack(PITCH[w] + 0.2, 0.9); host.hopTop(26, 110); }));
    kit.after(120 + more.length * 110, () => aaah(host));
    if (host.who === 'G') kit.after(300, straighten);
    await kit.wait(420);
  }
  function dust(host) {
    const b = host.base();
    for (const s of [-1, 1]) kit.puff(b.x + s * host.half[0] * 0.9, b.y + host.jy, { color: kit.color.sand.light, n: 4 });
  }
  function aaah(host) {
    world.face(host, { mouth: 'smile', puff: true, eyes: { happy: true } }, 700);
    sound.chord([host.who, ...world.nest(host.who)]);
  }
  function straighten() {
    if (!G().isOpen) {
      sound.squeak();
      G().to({ rot: 0 }, 260, 'back');
      G().kick('nod', 320, k => ({ sy: -Math.sin(Math.PI * k) * 0.02 }));
    }
  }

  // Too big: he sits on the little rim like a football on an egg cup and wears the little top as a hat.
  async function onTop(a, b) {
    const s = a.scale, { view } = kit.stage, room = SIZE[a.who].half[0] + 55;
    // At the edge of the picture the little one steps aside, so that all of the big one can be seen.
    const x = Math.max(view.x + room, Math.min(view.x + view.w - room, b.p.x)), aside = Math.abs(x - b.p.x) > 1;
    if (aside) b.to({ x }, 130);
    a.flight = null;
    sound.pop(PITCH[b.who]);
    b.set({ stick: 0 });
    b.isOpen = 'hat';
    b.pose = {};
    b.setTopInFront(true);
    b.squashDown(0.2);
    if (b.guest) b.guest.to({ depth: b.guest.art.h + 40 }, 80);
    const top = () => { const at = b.base(); return { x: at.x, y: at.y + b.jy + 10 }; };
    const hat = SIZE[a.who].hat * s;
    b.to({ lift: hat + 70, back: 0, rot: 0, dx: 0 }, 130, 'out');
    world.streetEl.append(a.el);
    await fly(a, top, 150, { height: 30, land: false, face: { mouth: 'o' } });
    b.slotEl.append(a.el);
    a.host = b; // drawn in him for a moment; the laws know nothing of it
    const under = b.guest;
    a.set({ x: 0, depth: 10, tilt: 0 });
    sound.bonk();
    b.to({ lift: hat, dx: hat * 0.07, rot: 8 }, 130, 'in');
    a.squashDown(0.16, 460);
    a.wobble(6, 900);
    b.kick('wobble', 900, k => ({ tilt: Math.sin(k * Math.PI * 5) * 3 * (1 - k) }));
    world.face(a, { mouth: 'o', eyes: { look: [0, -1] } }, 1450);
    world.face(b, { mouth: 'o', eyes: { look: [0, 1] } }, 1200);
    world.hooks.onTop?.(a, b);
    await kit.wait(900);
    sound.pop(0.6, 0.7);
    b.to({ lift: hat + 40 }, 90);
    a.leave();
    b.guest = under;
    const away = hopHome(a, 480);
    b.to({ lift: 0, dx: 0, rot: 0 }, 260, 'in');
    if (aside && world.held?.doll !== b && !b.flight) b.to({ x: world.stand(b.who).x }, 260, 'inOut');
    await kit.wait(260);
    pose.settle(b);
    b.setTopInFront(false);
    b.isOpen = null;
    sound.clack(1.2, 0.6);
    b.squashDown(0.14);
    await away;
  }

  // --- a knock ---
  let answering = false;
  function skyAnswers(delay = 500) {
    if (answering) return;
    answering = true;
    kit.after(delay, () => {
      street.tok(G().p.x, world.nest('G').length > 1 ? 26 : 0);
      world.lookUp(750);
      kit.after(300, () => { answering = false; world.hooks.answered?.(); });
    });
  }
  function knock() {
    const g = G();
    sound.tok(1);
    g.squashDown(0.07, 300);
    if (world.pokeInstead) return world.pokeInstead();
    if (world.busy) { g.hopTop(16, 200); return; }
    world.enqueue(async () => {
      const nest = world.nest('G').slice(0, world.depth || undefined).map(doll);
      if (!nest.length) {
        pose.open([g], null, { notes: false });
        await kit.wait(330);
      } else {
        const last = nest.at(-1), path = [g, ...nest.slice(0, -1)];
        if (nest[0].who === 'T') { trick(nest[0]); if (nest.length > 1) sound.sing('T', { ms: 120 }); }
        world.hooks.knocked?.(last);
        const rise = pose.open(path, last, { side: nest.length > 1 ? -1 : (kit.chance(0.5) ? 1 : -1), notes: false });
        nest.forEach((d, i) => { if (d.who !== 'T' || nest.length === 1) sound.cuckoo(d.who, { delay: 60 + i * 110, vol: i === nest.length - 1 ? 1 : 0.6 }); });
        world.face(g, { mouth: 'open', eyes: { look: [0, 0.8] } }, 500 + rise);
        await kit.wait(rise + (nest.length > 1 ? 520 : 460));
      }
      pose.shut(g, { ms: 130, clack: 0.8 });
      await kit.wait(150);
      dust(g);
      skyAnswers();
    });
  }

  // The big guest's things poke out of Auntie Pom, and this is what they do there.
  function trick(d = doll('T'), vol = 1) {
    const g = G(), at = g.base(), side = name => g.stickEl.querySelector(`.trick-${name}`);
    const act = (el, ms, shape) => { if (el) kit.tween(ms, k => el.setAttribute('transform', shape(k)), 'linear'); };
    if (d.kind === 'teapot') {
      kit.sfx('toot', { pitch: 1.5, vol: 0.12 * vol });
      steam(at.x + 192, at.y - 280, 3);
      act(side('r'), 260, k => `translate(0 ${(-Math.sin(Math.PI * k) * 14).toFixed(1)})`);
    } else if (d.kind === 'cactus') {
      for (const n of ['l', 'r']) act(side(n), 260, k => `rotate(${((n === 'l' ? 1 : -1) * Math.sin(Math.PI * k) * 16).toFixed(1)} 0 -180)`);
      kit.after(130, () => { sound.tok(1.7, 0.7 * vol); kit.sfx('shaker', { pitch: 0.5, vol: 0.6 * vol }); });
    } else {
      kit.sfx('whoosh', { vol: 0.35 * vol, pitch: 1.2 });
      for (const n of ['l', 'r']) act(side(n), 380, k => { const q = 1 - Math.sin(Math.PI * 2 * k) ** 2 * 0.45; const x = n === 'l' ? -130 : 130; return `translate(${x} 0) scale(${q.toFixed(3)} 1) translate(${-x} 0)`; });
    }
  }
  function steam(x, y, n = 2, size = 1) {
    for (let i = 0; i < n; i++) kit.after(i * 90, () => {
      const s = kit.stage.add(`<circle r="22" fill="#fff" stroke="#D5E3F5" stroke-width="5"/>`, { x: x + i * 8, y, scale: 0.4 * size });
      s.to({ y: y - 90 * size, x: x + kit.rand(-10, 40) * size, scale: (1 + i * 0.2) * size }, 700).then(() => s.to({ opacity: 0 }, 200)).then(() => s.remove());
    });
  }

  // --- one tap: he tries it alone ---
  function goHomeFromFeet() {
    const f = world.feet;
    world.feet = null;
    if (f && world.held?.doll.who !== f.who && world.isLoose(doll(f.who))) hopHome(doll(f.who));
  }
  // He jumps at whoever has room for him.
  function tryAlone(d) {
    if (world.busy || d.flight?.trying) return d.wobble();
    if (world.feet && world.feet.who !== d.who) goHomeFromFeet();
    const at = (world.feet ||= { who: d.who, tries: 0, host: world.goal(d.who) });
    at.tries++;
    const { tries } = at, g = doll(at.host);
    if (tries >= 3) return commit(d, g);
    world.enqueue(async () => {
      const res = drop(world.inside, d.who, g.who), there = () => world.held?.doll !== g && world.isLoose(g);
      if (!res || world.held?.doll === d || !world.isLoose(d) || !there()) return;
      world.streetEl.append(d.el);
      const foot = () => layout.feet(d.who, g.who);
      if (tries === 1) {
        kit.sfx('grab', { pitch: PITCH[d.who] });
        // Somebody picked him up on the way: then he is wherever the child wants him.
        if (!await fly(d, foot, 300, { height: 40, face: { mouth: 'open' } }) || !there()) return;
      }
      const path = res.path.map(doll);
      pose.open(path, res.out ? doll(res.out) : null, { stagger: 60 });
      const up = tries === 1 ? 105 : 190; // the second time his nose gets over the rim
      sound.fweee(180, 0.9 + tries * 0.2, 0.7);
      const mine = (d.flight = { trying: true, face: { mouth: 'open', eyes: { look: [0, -1] } } });
      d.shaded = false;
      const step = async (ms, y, ease) => {
        const y0 = d.p.y - foot().y;
        await kit.tween(ms, k => { if (d.flight === mine) { d.p.x = foot().x; d.p.y = foot().y + y0 + (y - y0) * k; } }, ease);
      };
      await step(190, -up, 'out');
      if (d.flight === mine) { sound.tok(1.4, 0.7); d.kick('grip', 200, k => ({ sy: -0.05 * Math.sin(Math.PI * k) })); g.kick('bump', 200, k => ({ sx: 0.03 * Math.sin(Math.PI * k) })); }
      await kit.wait(tries === 2 ? 140 : 40);
      if (d.flight === mine) { sound.squeak(1.2); mine.face = { mouth: 'o', eyes: { look: [0, -1] } }; }
      await step(260, 0, 'in');
      if (d.flight === mine) { d.flight = null; d.shaded = true; d.squashDown(0.18); sound.crunch(); }
      pose.shut(g, { ms: 120, clack: 0.5 });
      await kit.wait(130);
      if (tries === 1) kit.after(150, () => { if (!world.held && !world.busy) kit.showHint(); });
    });
  }

  // Somebody stands at her feet, and she is touched: "go in there".
  function touchHost(host) {
    const f = world.feet;
    if (f?.host !== host.who || world.phase !== 'play') return false;
    host.squashDown(0.07, 300);
    commit(doll(f.who), host);
    return true;
  }

  // --- letting go ---
  // a is let go on b. The laws answer at once, the picture comes when it is its turn.
  function commit(a, b) {
    if (a.isOpen) pose.shut(a, { ms: 90, clack: 0.4 }); // whoever peeped out of him ducks
    const res = drop(world.inside, a.who, b.who);
    if (world.feet?.who === a.who) world.feet = null;
    if (!res) {
      a.leaving = true;
      return world.enqueue(async () => { await onTop(a, b); }).then(() => { a.leaving = false; world.compare(); kit.miss(); });
    }
    if ([res.out, b.who].includes(world.feet?.who) || world.feet?.host === a.who) goHomeFromFeet();
    world.inside = res.inside;
    if (res.out) world.flew++;
    if (a.who === 'S') world.phase = 'scene';
    a.leaving = true;
    if (res.out) doll(res.out).leaving = true;
    return world.enqueue(async () => {
      await goIn(a, res, {
        stay: a.who === 'S', // the small guest throws Pip up to the sky, and nobody shuts her top any more
        flyOut: a.who === 'S' ? d => world.flight(d) : d => { d.leaving = false; world.hooks.out?.(d, b); return flyHome(d); },
      });
      a.leaving = false;
      world.hooks.in?.(a, b, res);
    });
  }

  // While somebody is in the hand: everybody bigger lifts her top, and the one he touches opens all the way.
  // Whoever stands in the seat leans out to the side he will fly to, or to the other one while the held one covers that.
  function sideOf(a, h, out) {
    if (!out || SIZE[a.who].half[0] <= SIZE[out.who].half[0]) return 0;
    const at = h.base().x, dir = home(out.who).x < at ? -1 : 1, over = (a.mid().x - at) * dir;
    return over > (out.perch === dir ? 70 : 40) ? -dir : dir;
  }
  function preview(a, over) {
    if (world.busy || !world.dolls.G || world.phase !== 'play') return;
    for (const h of world.roots()) {
      if (h.leaving) continue;
      const res = a && drop(world.inside, a.who, h.who);
      // Whoever is in the air or in the hand is shut, whatever he was doing before.
      // Those in the one who is carried look out of him.
      const want = !a || h.flight ? '' : h === a ? (h.guest ? 'peep' : '') : h === over ? 'full' : res ? 'peep' : '';
      const out = want === 'full' && res?.out ? doll(res.out) : null;
      if ((h.isOpen || '') === want && h.openFor === (want && a.who)) {
        if (out) pose.perchOn(h, out, sideOf(a, h, out));
        continue;
      }
      h.openFor = want && a.who;
      if (want === 'full') {
        sound.pop(PITCH[h.who], 0.5);
        pose.open(res ? res.path.map(doll) : [h], out, { perch: out ? sideOf(a, h, out) : 0, side: out && home(out.who).x < h.p.x ? 1 : -1 });
        if (out) sound.cuckoo(out.who, { vol: 0.6, delay: 80 + 110 * (res.path.length - 1) });
      } else if (want === 'peep') pose.peep(h);
      else { pose.shut(h, { clack: 0.35 }); }
    }
  }
  world.refresh = () => { if (world.held) preview(world.held.doll, world.held.over); else if (world.phase === 'play') preview(null); };

  return { fly, flip, touchHost, hopHome, comeDown, flyHome, goIn, onTop, knock, trick, tryAlone, commit, preview, straighten, dust, flakesOut, aaah };
}
