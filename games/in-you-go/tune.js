// The music is whoever is inside Auntie Pom. One bar of four beats: the big guest on 1 and 3 with his trick, Bo on 2 and 4,
// Pip on the quavers after 2 and 4. Everybody in the street rocks to it.
const BAR = 1800, BEAT = BAR / 4;

export function makeTune(world) {
  const { kit, sound, street, moves } = world, C = kit.color;
  let on = false, start = 0, bar = 0, notes = 0;
  const inside = () => world.nest('G');
  const level = () => (kit.talking ? 0.3 : 1) * 0.75;

  function play(who, at) {
    kit.after(at, () => {
      if (!on || !inside().includes(who) || world.dolls.G.isOpen) return;
      sound.sing(who, { ms: who === 'P' ? 200 : 300, vol: level(), muffled: who !== 'T' });
      if (who === 'T') moves.trick(world.dolls.T, level() * 0.7);
      const g = world.dolls.G.base(), k = notes++ % 5;
      street.note(g.x + [-150, 170, -60, 120, -190][k], g.y - 500 + [30, 0, -20, 40, 10][k], who === 'T' ? world.dolls.T.art.c.shade : who === 'B' ? C.leaf.base : C.berry.base, { T: 1.6, B: 1.3, P: 1.05 }[who]);
    });
  }
  kit.frame((dt, now) => {
    if (on && inside()[0] !== 'T') { on = false; return; }
    if (!on || now < start + bar * BAR) return;
    bar++;
    play('T', 0); play('B', BEAT); play('P', BEAT * 1.5);
    play('T', BEAT * 2); play('B', BEAT * 3); play('P', BEAT * 3.5);
  });
  world.tilt = now => {
    if (!on) return 0;
    const t = now - start;
    return Math.sin((t / (BEAT * 2)) * Math.PI) * 7 * Math.min(1, t / 700);
  };
  return {
    // From the clack on the big guest on.
    check() { if (!on && world.tuneAllowed && inside()[0] === 'T') { on = true; start = kit.now() + 60; bar = 0; } },
    stop() { on = false; world.tuneAllowed = false; },
    get on() { return on; },
  };
}
