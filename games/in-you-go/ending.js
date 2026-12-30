// The small guest, the flight up to the sky, and the light. Whoever gets into the light goes through it.
import { LINES } from './lines.js';
import { drop } from './state.js';

const HURRY = 900, CREEP = 5000; // quickly round the corner, then slowly up to her

export function makeEnding(world) {
  const { kit, layout, sound, street, moves, pose, input, day } = world, { dolls } = world;

  // Nobody asks for anything: the child can knock on the full doll while the small guest comes creeping round the corner.
  async function smallGuest() {
    const s = world.add('S', day.small, layout.enter());
    let gone = 0, there = false;
    s.creeping = true;
    world.phase = 'play';
    kit.instruction(LINES.small[day.small], { silent: true });
    world.ready = () => there || gone > HURRY;
    const walk = kit.frame(dt => {
      if (there) { s.creeping = false; return walk(); }
      if (s === world.held?.doll || s.host || s.flight || world.feet?.who === 'S' || !world.outside().includes('S')) { there = true; s.set({ sx: 1, sy: 1 }); return; }
      gone += dt;
      const from = layout.enter(), to = layout.home('S'), corner = to.x + 115, wave = Math.sin(gone / 240);
      const k = Math.min(1, Math.max(0, gone - HURRY) / CREEP), snail = day.small === 'snail';
      // The snail stretches and pulls; the mouse runs, stops and listens.
      const step = snail ? k + wave * 0.01 * (1 - k) : Math.min(1, (Math.floor(k * 4) + Math.min(1, (k * 4 % 1) * 2.4)) / 4);
      const x = k ? corner + (to.x - corner) * step : from.x + (corner - from.x) * (1 - (1 - gone / HURRY) ** 2);
      s.set({ x, y: to.y, ...(snail ? { sx: 1 + wave * 0.06, sy: 1 - wave * 0.05 } : {}) });
      if (k === 1) { there = true; s.set({ sx: 1, sy: 1 }); }
    });
    const creeping = kit.every(day.small === 'snail' ? 700 : 1330, () => { if (!there) (day.small === 'snail' ? sound.squeak(0.6, 0.35) : kit.sfx('squeak', { vol: 0.35 })); });
    let told = false;
    const telling = kit.frame(() => { if (there && !told && world.outside().includes('S') && !world.busy) { told = true; kit.instruction(LINES.small[day.small], { queue: true }); } });

    // The big flight happens with the drop itself, so the moves get their own version of it.
    let up;
    world.flight = d => (up = bump(d));
    await world.until(() => !world.outside().includes('S'));
    creeping();
    telling();
    await world.until(() => up);
    world.ready = () => true;
    s.set({ sx: 1, sy: 1 });
    await up;
  }

  // Pip shoots up and bumps his head on the sky. There he sticks, flat and astonished; then he drops to his place.
  async function bump(p) {
    input.letGo();
    world.phase = 'scene';
    const mark = () => layout.mark();
    sound.fweee(900, 1, 1.3);
    sound.cuckoo('P', { octave: 1.12, delay: 150 });
    await moves.fly(p, mark, 1000, { turns: 3, height: 0, ease: 'out', face: { mouth: 'open' }, land: false });
    p.flight = { face: { mouth: 'o', eyes: { look: [0, -1] } } };
    p.set({ x: mark().x, y: mark().y, sx: 1.08, sy: 0.84 });
    p.shaded = false;
    street.wake(120);
    street.tok(mark().x);
    sound.bonk();
    kit.ring(mark().x, mark().y - 60, { color: kit.color.sun.light });
    await kit.wait(320);
    street.mark();
    p.set({ sx: 1, sy: 1 });
    await moves.fly(p, () => layout.home('P'), 650, { height: -30, ease: 'in', face: { mouth: 'o' } });
    sound.flump();
    kit.puff(p.p.x, p.p.y, { n: 7 });
    p.leaving = false;
    p.calm = true;
  }

  // One second for one thing: his picture in the paint. Then the sky answers, and this time it stays open a crack.
  async function light() {
    const { G, S, P } = dolls;
    world.lookUp(2600, layout.mark());
    kit.after(150, street.glint);
    const gape = { mouth: 'o' };
    for (const d of [G, S, P]) d.told = null;
    const m = layout.mark();
    for (const d of [G, S, P]) world.face(d, { ...gape, eyes: { look: [Math.sign(m.x - d.mid().x) * 0.7, -0.8] } }, 1500);
    await world.pause(900);
    sound.skyTok(1.2);
    world.warm = true;
    street.open(560);
    await kit.wait(330);
    sound.greatCuckoo();
    for (const d of [G, S, P]) world.face(d, { mouth: 'open', eyes: { look: [0, -1] } }, 900);
    await kit.wait(750);
    P.calm = false;
    kit.instruction(LINES.push);
    world.rules = rules();
    world.phase = 'light';
    const calling = kit.every(2400, call);
    kit.after(500, call);
    const flyer = await new Promise(done => { world.through = done; });
    calling();
    world.phase = 'scene';
    input.letGo();
    return flyer;
  }

  // Without a word: the small one stretches for the light, and Pip hops towards Auntie Pom and pushes the air.
  function call() {
    const { G, S, P } = dolls;
    if (world.phase !== 'light' || world.busy || world.held || S.flight || P.flight || !S.host) return;
    const g = G.mid(), p = P.mid(), far = Math.hypot(g.x - p.x, g.y - p.y), dx = (g.x - p.x) / far, dy = (g.y - p.y) / far, turn = Math.sign(dx);
    world.face(P, { mouth: 'open', eyes: { look: [dx, dy] } }, 1300);
    P.kick('call', 1300, k => {
      const there = Math.min(1, Math.min(k, 1 - k) * 5), shove = Math.max(0, Math.sin((k - 0.2) * Math.PI * 5)) * (k > 0.2 && k < 0.8 ? 1 : 0);
      return { x: dx * (44 * there + 34 * shove), y: dy * (44 * there + 34 * shove) - 4 * there * (1 - there) * 46, tilt: turn * (6 * there + 14 * shove), sx: 0.08 * shove };
    });
    for (const ms of [390, 900]) kit.after(ms, () => { if (P.kicks.call) sound.squeak(1.3, 0.3); });
    S.kick('call', 1300, k => { const a = Math.abs(Math.sin(Math.PI * 2 * k)); return { y: -46 * a, sy: 0.16 * a, sx: -0.07 * a }; });
    sound.sing('S', { ms: 160, vol: 0.5, octave: 1.19, delay: 200 });
  }

  function rules() {
    const { G, S, P } = dolls;
    let tries = 0, taken = false, pushing = false;
    const seat = S.host;
    // S stands in the seat of the open cake, as a figure of his own.
    const sitDown = async (height = 30) => {
      if (taken) return;
      const top = () => { const b = seat.base(); return { x: b.x, y: b.y + seat.jy + 36 }; };
      if (await moves.fly(S, top, 320 + height, { height, land: false, face: { mouth: 'open' } }) && !taken) {
        S.sitIn(seat).set({ depth: 36 });
        S.shaded = true;
        S.squashDown(0.12);
        sound.plop(1.2);
      }
    };
    async function into(d) {
      if (taken) return;
      taken = true;
      input.release();
      if (d.host) d.leave();
      world.streetEl.append(d.el);
      sound.fweee(620, 1, 1.4);
      sound.cuckoo(d.who, { octave: 1.12 });
      const x = d.p.x;
      kit.after(200, () => { kit.sparkle(d.p.x, layout.rimY(d.p.x) + 20, { color: kit.color.sun.light, n: 14 }); });
      await moves.fly(d, () => ({ x: x + 10, y: -360 }), 520, { height: 0, ease: 'in', turns: d === P ? 1 : 0, face: { mouth: 'open' }, land: false });
      d.shaded = false;
      world.through(d);
    }
    return {
      // Pip gives the push: the same move as before, now on purpose.
      push(from = P) {
        if (taken || pushing) return;
        const res = drop(world.inside, 'P', 'G');
        if (S.host !== seat) { S.flight = null; S.sitIn(seat).set({ depth: 36 }); }
        world.inside = res.inside;
        world.feet = null;
        pushing = true;
        world.enqueue(() => moves.goIn(from, res, { stay: true, flyOut: d => into(d) }));
      },
      extra: () => (S.host && !taken && !pushing ? [S] : []),
      lift(d) { delete d.kicks.call; if (d === S && S.host) S.leave(); },
      rim(d) { into(d); },
      knock() {
        if (world.feet) return this.push(); // he stands at her feet: in with him
        sound.tok(1);
        for (const [i, d] of [G, seat, S].entries()) kit.after(i * 90, () => { if (!taken) { d.squashDown(0.08, 260); sound.sing(d.who, { ms: 160, vol: 0.8 }); } });
      },
      drop(d, over) {
        if (taken) return;
        if (d === S) return sitDown();
        if (over) return this.push(d);
        moves.hopHome(d);
      },
      tap(d) {
        delete d.kicks.call;
        // The tap slid a little and lifted him out of the seat: whatever else is going on, he sits down again.
        const lifted = d === S && !S.host && !S.flight;
        if (taken || world.busy || d.flight) return lifted ? sitDown() : d.wobble();
        if (d === S) {
          tries++;
          if (tries >= 3) return into(S);
          if (lifted) return sitDown(tries * 50);
          sound.fweee(180, 1 + tries * 0.2, 0.7);
          S.kick('leap', 520, k => ({ y: -4 * k * (1 - k) * (tries === 1 ? 60 : 105) }));
          return;
        }
        this.jump(d);
      },
      // Pip jumps at Auntie Pom as ever; the third jump tips him in.
      jump(d) {
        const at = (world.feet ||= { who: 'P', tries: 0 });
        if (++at.tries >= 3) return this.push(d);
        const up = at.tries === 1 ? 105 : 190;
        world.enqueue(async () => {
          const foot = () => layout.feet('P');
          if (world.held?.doll === d) return;
          if (at.tries === 1 && !await moves.fly(d, foot, 300, { height: 40, face: { mouth: 'open' } })) return;
          sound.fweee(180, 0.9 + at.tries * 0.2, 0.7);
          if (await moves.fly(d, foot, 460, { height: up, face: { mouth: 'open', eyes: { look: [0, -1] } } })) sound.squeak(1.2);
          await kit.wait(100);
          if (at.tries === 1) kit.after(100, () => { if (!world.held && !taken && !world.busy) kit.showHint(); });
        });
      },
    };
  }

  return { smallGuest, light };
}
