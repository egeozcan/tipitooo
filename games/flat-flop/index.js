// Flat Flop: the child paints Pinch's friends into the sand until they vanish, and one touch bursts the
// finished picture into forty fish.
import { EelAct, FlopAct, StarsAct, TinyAct } from './acts.js';
import { finale } from './finale.js';
import { GAGS, playGag } from './gags.js';
import { Game } from './game.js';
import { LINES } from './lines.js';
import { paperSet } from './paints.js';

// Which joke of each pair, by play: every one of the first five has something never seen before.
const SHOWS = ['AAA', 'BAA', 'ABA', 'BAB', 'ABB', 'BBA', 'AAB', 'BBB'];
const GIANTS = ['pinch', 'cupcake', 'pinch', 'cupcake', 'tipi', 'pinch', 'cupcake', 'tipi'];
const ROUNDS = 4;

export default async function start(kit) {
  const plays = kit.load('n', 0), show = plays % SHOWS.length;
  const paints = kit.shuffle(paperSet(kit, plays + Math.floor(plays / 4)));
  const game = new Game(kit, paints);
  const { reef, pinch, eyes, help, voice } = game;
  const gagFor = { flop: 0, stars: 1, eel: 2 };

  const flop = new FlopAct(game), stars = new StarsAct(game), eel = new EelAct(game), tiny = new TinyAct(game);
  const acts = plays % 2 ? [flop, eel, stars, tiny] : [flop, stars, eel, tiny];
  const greeting = { flop: LINES.flop, stars: LINES.stars, eel: LINES.eel, tiny: LINES.tiny };

  kit.nextMove(() => {
    const { path, tap } = nextMove() || {};
    if (path) return { path: path.map(p => game.sheet.toStage(p)) };
    return tap ? { tap: game.sheet.toStage(tap) } : null;
  });

  function nextMove() {
    if (game.finale) return game.finale.nextMove();
    if (game.gag) {
      // What is just flying past the edge of the sheet comes back by itself.
      const thing = game.gag.playing && game.gag.gag.things().find(({ x, y }) => Math.abs(x) < 395 && Math.abs(y) < 340);
      return thing ? { tap: thing } : null;
    }
    const bit = game.act !== tiny && game.bits.find(b => !b.hidden);
    return bit ? bit.move() : game.act?.move();
  }

  hangLastPicture();
  kit.progress(0, ROUNDS);
  await opening();
  for (let round = 0; round < ROUNDS - 1; round++) await closeCall(round);
  await tiny.whenHidden;
  help.over();
  game.act = null;
  await finale(game, GIANTS[show]);

  // By Pinch's door hangs what the child painted last time. The very first time the frame is empty.
  function hangLastPicture() {
    const { ctx } = reef.picture, saved = kit.load('pic', null);
    ctx.fillStyle = '#F3EDD3';
    ctx.fillRect(0, 0, 480, 480);
    if (!saved) return;
    const picture = new Image();
    picture.onload = () => ctx.drawImage(picture, 0, 0, 480, 480);
    picture.src = saved;
  }

  // Pinch has just gone in; Flop comes, and one clam shows with a single spit what this is all about.
  async function opening() {
    game.act = flop;
    game.choose(reef.clams[0]);
    pinch.slipIn();
    kit.after(300, () => voice.instruction(LINES.flop, { fits: () => game.act === flop }));
    await flop.enter();
    help.watch(flop);
    await kit.wait(350);
    reef.clams[0].spit({ x: -150, y: -352 }, 74);
  }

  // Somebody has just vanished: she nearly finds him, goes home, and behind her back he swims a lap
  // while the next guest lies down.
  async function closeCall(round) {
    const act = acts[round], next = acts[round + 1];
    const peeping = kit.frame(() => {
      if (act.share < 0.4 || !pinch.home) return; // a very quick painter: she is still on her way home
      peeping();
      pinch.peep(act.peepSpot);
    });
    await act.whenHidden;
    peeping();
    help.over();
    game.act = null;
    if (act === flop) kit.save('n', plays + 1);
    voice.say(LINES.coming[round], { within: 1500 });
    const joke = Number(SHOWS[show][gagFor[act.key]] === 'B');
    const home = await playGag(game, GAGS[act.key][joke]);
    pinch.goHome(home.ms, home.how);

    kit.progress(round + 1, ROUNDS);
    eyes.awake = true;
    const last = round === ROUNDS - 2;
    if (last) voice.cheer(LINES.cheer[act.key]);
    kit.after(550, () => act.leave({ upsideDown: act === flop }).then(() => { if (act === stars) mentionClams(next); }));
    if (!last) kit.after(1450, () => voice.cheer(LINES.cheer[act.key]));
    kit.after(last ? 2300 : 2800, async () => {
      await voice.instruction(greeting[next.key], { fits: () => game.act === next });
      next.introduced = true;
    });
    nextPaint(round + 1);
    game.act = next;
    await next.enter();
    help.watch(next);
  }

  // For a child who has never touched a clam and has a quiet moment right after the stars have left. A child
  // who is busy with the next guest never hears it.
  function mentionClams(next) {
    game.tellAboutClams({
      rest: 3000, within: 12000, fits: () => game.act === next,
      ready: () => !game.finger.down && game.now - help.lastTouch > 3000,
    });
  }

  // One clam after the other has its turn, so the pattern changes by itself.
  async function nextPaint(round) {
    const clam = reef.clams[round % 3];
    if (!clam.awake) for (const c of reef.clams) if (!c.awake) c.yawn();
    await kit.wait(1100);
    if (game.act !== acts[round] || round === 3) return;
    game.choose(clam);
    clam.jump.kick(300);
    clam.spit({ x: kit.rand(-120, 120), y: kit.rand(180, 320) }, 70);
  }
}
