// The quiet clock: what happens when nobody touches the glass. First somebody inside the picture invites, then the kit's
// hand shows the move, and in the end the game makes the tap itself, so it always comes to its end.
import { biggest, drop, RANK } from './state.js';

const INVITE = 5000, COMPARE = 3000, FIRST = 10000, AGAIN = 3000;

export function makeQuiet(world, act) {
  const { kit, pose, input } = world;
  let left = FIRST, alone = false, invited = false, idle = 0;
  world.touched = () => { left = FIRST; alone = false; invited = false; };

  // The first help in rounds 3 and 4 names nobody, it compares: Auntie Pom opens wide, and the biggest one outside stretches
  // towards her until he is as broad as she is. The hand comes after that. A touch on a doll ends it.
  world.compare = () => {
    const out = world.outside(), { dolls } = world, d = dolls[biggest(out)], g = dolls.G;
    if (!world.thinking || world.phase !== 'play' || out.length < 2 || world.busy || world.held || g.isOpen || d.flight) return false;
    const res = drop(world.inside, d.who, 'G'), dir = Math.sign(g.p.x - d.p.x);
    world.thinking = false;
    world.showing = true;
    pose.open(res.path.map(w => dolls[w]), res.out && dolls[res.out], { side: dir, notes: false });
    const mine = g.pose;
    world.sound.pop(0.7, 0.6);
    world.face(d, { mouth: 'open' }, 1300);
    world.face(g, { mouth: 'open' }, 1300);
    kit.after(200, () => {
      if (g.pose !== mine) return;
      world.sound.squeak(0.8);
      world.sound.sing(d.who, { ms: 420, delay: 260 });
      d.kick('compare', 1000, k => { const a = Math.min(1, Math.sin(Math.PI * k) * 1.6); return { sx: 0.13 * a, sy: 0.05 * a, tilt: 6 * dir * a, x: 16 * dir * a }; });
    });
    (async () => {
      const start = kit.now();
      await world.until(() => g.pose !== mine || kit.now() - start > 1300);
      world.showing = false;
      if (g.pose === mine) pose.shut(g, { clack: 0.5 });
    })();
    return true;
  };

  // Somebody outside lifts his top at a smaller neighbour; if nobody can, Auntie Pom peeps out under her own.
  const invite = (world.invite = (ms = 750) => {
    const out = world.outside();
    if (world.phase !== 'play' && world.phase !== 'knock' || world.compare()) return;
    const big = biggest(out), small = out.find(w => RANK[w] < RANK[big]);
    const d = small ? world.dolls[big] : world.dolls.G;
    if (world.busy || d.isOpen || d.flight || world.feet?.who === d.who) return;
    const other = small && world.dolls[small];
    (async () => {
      if (d.guest || !small) pose.peep(d, 40);
      else pose.open([d], null, { side: other.p.x < d.p.x ? -1 : 1, notes: false });
      world.sound.pop(1, 0.4);
      const eyes = { look: other ? [Math.sign(other.p.x - d.p.x), 0.4] : [0, 0.6] };
      world.face(d, { mouth: 'open', eyes }, ms + 50);
      // Not a turn of its own: the child can act meanwhile, and whoever moves her top then has it.
      const mine = d.pose;
      await kit.wait(ms);
      if (d.pose === mine) pose.shut(d, { clack: 0.4 });
    })();
  });

  kit.frame(dt => {
    if (input.down || kit.hinting) return; // the hand is never cut short
    if (!world.move()) { idle += dt; return; }
    // After a longer cutscene a new thing to do starts with a fresh clock, unless the game is carrying the child along.
    if (idle > 1500 && !alone) { left = FIRST; invited = false; }
    idle = 0;
    left -= dt;
    // The comparison has to come before the kit's hand, which may show up 3.5 s after a new task.
    if (!invited && !alone && left < FIRST - (world.thinking ? COMPARE : INVITE)) { invited = true; invite(); }
    if (left > 0) return;
    left = AGAIN;
    alone = true;
    act(world.move());
  });
}
