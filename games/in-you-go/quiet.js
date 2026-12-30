// The quiet clock: what happens when nobody touches the glass. First somebody inside the picture invites, then the kit's
// hand shows the move, and in the end the game makes the tap itself, so it always comes to its end.
import { biggest, RANK } from './state.js';

const INVITE = 5000, FIRST = 10000, AGAIN = 3000;

export function makeQuiet(world, act) {
  const { kit, pose, input } = world;
  let left = FIRST, alone = false, invited = false, idle = 0;
  world.touched = () => { left = FIRST; alone = false; invited = false; };

  // Somebody outside lifts his top at a smaller neighbour; if nobody can, Auntie Pom peeps out under her own.
  function invite() {
    const out = world.outside();
    if (world.phase !== 'play' && world.phase !== 'knock') return;
    const big = biggest(out), small = out.find(w => RANK[w] < RANK[big]);
    const d = small ? world.dolls[big] : world.dolls.G;
    if (world.busy || d.isOpen || d.flight || world.feet?.who === d.who) return;
    const other = small && world.dolls[small];
    (async () => {
      if (d.guest || !small) pose.peep(d, 40);
      else pose.open([d], null, { side: other.p.x < d.p.x ? -1 : 1, notes: false });
      world.sound.pop(1, 0.4);
      const eyes = { look: other ? [Math.sign(other.p.x - d.p.x), 0.4] : [0, 0.6] };
      world.face(d, { mouth: 'open', eyes }, 800);
      // Not a turn of its own: the child can act meanwhile, and whoever moves her top then has it.
      const mine = d.pose;
      await kit.wait(750);
      if (d.pose === mine) pose.shut(d, { clack: 0.4 });
    })();
  }

  kit.frame(dt => {
    if (input.down || kit.hinting) return; // the hand is never cut short
    if (!world.move()) { idle += dt; return; }
    // After a longer cutscene a new thing to do starts with a fresh clock, unless the game is carrying the child along.
    if (idle > 1500 && !alone) { left = FIRST; invited = false; }
    idle = 0;
    left -= dt;
    if (!invited && !alone && left < FIRST - INVITE) { invited = true; invite(); }
    if (left > 0) return;
    left = AGAIN;
    alone = true;
    act(world.move());
  });
}
