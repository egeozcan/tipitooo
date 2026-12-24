// Surprise! Pinch finds the painting, the painting opens its eyes, and one touch bursts it into forty fish.
import { TURN, dist } from './geometry.js';
import { FISH_FOR, GIANTS, PAPERS } from './giants.js';
import { LINES } from './lines.js';
import { Shoal } from './shoal.js';
import { Spring, mixNum } from './rigs.js';
import { circle } from './moves.js';

const STAGE = { x: 40, y: 10 }; // where Pinch stands in the middle of the painting
const WAVE = 0.8; // units per ms
const ALONE_BURST = 9000, RUB_AFTER = 1200, RUB = 60;
const LEAD_TOUCHED = 10000, LEAD_MOST = 14000;
const FORM_MS = 1600, MOVE_MS = 1200, MOVE_ALONE = 1800, MOVES = 3, GIANT_MOST = 12000, REST_AFTER = 1500;
const NOTES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];

export async function finale(game, giantName) {
  const show = new Finale(game, giantName);
  game.finale = show;
  await show.discover();
  await show.nearlyCaught();
  await show.waitForBurst();
  await show.burst();
  await show.lead();
  await show.formGiant();
  await show.playGiant();
  await show.present();
  game.kit.win();
}

class Finale {
  constructor(game, giantName) {
    Object.assign(this, { game, kit: game.kit, pinch: game.pinch, giantName, phase: 'discover', time: 0, wave: null });
    this.shoal = new Shoal(game);
    this.scraps = [];
    this.bends = {};
  }

  // --- the painting opens its eyes ---
  async discover() {
    const { kit, pinch, game } = this, { rig } = pinch;
    game.voice.cheer(LINES.cheer.tiny);
    await kit.wait(500);
    pinch.comeOutOfDoor();
    rig.glad(-1);
    rig.mouth('m-wave');
    pinch.look(0, 0.8);
    await kit.wait(300);
    await pinch.go(STAGE, 1400, { easing: 'inOut' });
    game.reef.openDoor(false);
    // She looks down. Then she looks again.
    rig.flat.kick(5);
    pinch.look(0, 1);
    await kit.wait(260);
    rig.glad(1.3);
    rig.eyes('wide');
    rig.stern = 0;
    rig.mouth('m-oh');
    kit.sfx('slide', { pitch: 1.3, vol: 0.4 });
    game.voice.say(LINES.loves);
    for (const [x, y] of [[-1, 0.4], [1, 0.4], [0, -1]]) {
      pinch.look(x, y);
      rig.lean.target = x * 10;
      await kit.wait(230);
    }
  }

  // She turns to the child, deeply moved, and behind her forty eyes open.
  async nearlyCaught() {
    const { kit, pinch, shoal, game } = this, { rig } = pinch;
    rig.lean.target = 0;
    pinch.look(0, 0.2);
    rig.mouth('m-open');
    rig.cheeks.target = 1;
    rig.eyes('open');
    shoal.pick(FISH_FOR[this.giantName]);
    shoal.addFriends();
    const inwards = [...shoal.fish].sort((a, b) => dist(b.eye, STAGE) - dist(a.eye, STAGE));
    inwards.forEach((f, i) => kit.after(i * 25, () => {
      f.eye.asleep = false;
      f.eye.staring = pinch.middle;
      if (i % 3 === 0) {
        kit.sfx('pop', { pitch: 1.4 + i * 0.03, vol: 0.35 });
        kit.note(NOTES[Math.floor(i / 4)], { type: 'marimba', vol: 0.25 });
      }
    }));
    await kit.wait(420);
    this.phase = 'giggle';
    await Promise.race([kit.wait(1200), new Promise(resolve => { this.giveAway = resolve; })]);
    this.phase = 'caught';
    // She whirls round: nothing there.
    rig.cheeks.target = 0;
    rig.stern = 1;
    rig.mouth('m-stern');
    rig.eyes('wide');
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.6 });
    await kit.wait(110);
    shoal.fish.forEach(f => { f.eye.shutFor = 1e6; });
    kit.sfx('click', { pitch: 0.6 });
    for (const x of [-1, 1]) {
      pinch.look(x, 0.5);
      rig.lean.target = x * 12;
      game.sounds.clack();
      await kit.wait(330);
    }
    // Back to the child, and all eyes open again, twice as wide.
    pinch.look(0, 0.2);
    rig.lean.target = 0;
    rig.stern = 0;
    rig.mouth('m-smile');
    rig.eyes('open');
    rig.cheeks.target = 1;
    await kit.wait(200);
    shoal.fish.forEach(f => Object.assign(f.eye, { shutFor: 0, big: 1.45, staring: null }));
    kit.sfx('pop', { pitch: 1.6 });
    game.sounds.eep(0.35);
    const flop = game.guests.find(g => g.kind === 'flop');
    flop.peekOut(700, 1);
    await kit.wait(500);
  }

  waitForBurst() {
    this.phase = 'armed';
    this.armedAt = this.time;
    this.rubbed = 0;
    this.game.voice.instruction(LINES.ready, { fits: () => this.phase === 'armed' });
    this.kit.after(ALONE_BURST, () => this.setOff({ x: 0, y: 0 }));
    return new Promise(resolve => { this.setOff = at => { if (this.phase === 'armed') { this.phase = 'burst'; this.burstAt = at; resolve(); } }; });
  }

  // --- before the burst the finger still paints; these say whether a touch was more than that ---
  touch(p) {
    if (this.phase === 'giggle') this.eyesGiggle(p);
    if (this.phase === 'caught') this.game.sounds.eep(0.2);
    if (this.phase !== 'armed') return false;
    this.setOff(p);
    return true;
  }

  rub(p, d) {
    if (this.phase === 'giggle') this.eyesGiggle(p);
    if (this.phase !== 'armed' || this.time - this.armedAt < RUB_AFTER || (this.rubbed += d) < RUB) return false;
    this.setOff(p);
    return true;
  }

  eyesGiggle(p) {
    const near = [...this.shoal.fish].sort((a, b) => dist(a.eye, p) - dist(b.eye, p)).slice(0, 4);
    near.forEach(f => f.eye.squint(260));
    this.kit.sfx('giggle', { pitch: 1.6 });
    this.kit.after(180, () => this.giveAway());
  }

  // --- the burst ---
  async burst() {
    const { game, kit, shoal, pinch } = this, { rig } = pinch;
    this.leadGoal = { ...this.burstAt };
    game.brush.end();
    game.brush.settle();
    this.takePicture();
    shoal.cutAll({ beak: this.giantName === 'tipi' });
    game.takeover = this;
    game.eyes.list.forEach(e => { e.big = 1.45; });
    this.dimple();
    await kit.wait(120);
    game.voice.interrupt(LINES.surprise);
    kit.sfx('toot');
    kit.progress(4, 4);
    kit.confetti();
    game.sounds.chord();
    game.reef.clap();
    pinch.hopping.kick(1500);
    rig.glad(1.5);
    rig.eyes('wide');
    rig.mouth('m-open');
    rig.cheeks.target = 0;
    rig.claws(-14);
    rig.open(30);
    this.phase = 'wave';
    this.wave = 0;
    await kit.wait(1150 / WAVE);
  }

  dimple() {
    const s = this.game.sheet.toStage(this.burstAt);
    this.kit.ring(s.x, s.y);
    this.kit.sfx('drop', { pitch: 0.5 });
  }

  // The finished painting, as Pinch will hang it up and as it hangs there next time.
  takePicture() {
    const { kit, game } = this;
    this.gift = kit.stage.paper({ w: 480, h: 480 });
    this.gift.el.style.display = 'none';
    this.copySquare(this.gift.ctx, 480);
    const small = kit.stage.paper({ w: 240, h: 240 });
    small.el.remove();
    this.copySquare(small.ctx, 240);
    kit.save('pic', small.el.toDataURL('image/jpeg', 0.7));
    game.sheet.unitSpace(game.sheet.papers.painting.ctx);
  }

  // Its white edge and its shadow, in stage units. It takes them off on its way into the frame.
  dressGift(k) {
    const u = this.kit.stage.px * k;
    Object.assign(this.gift.el.style, { outline: `${17 * u}px solid #fff`, boxShadow: `${14 * u}px ${31 * u}px 0 ${17 * u}px rgba(43,35,80,.18)` });
  }

  copySquare(ctx, size) {
    ctx.fillStyle = '#EAE2BF';
    ctx.fillRect(0, 0, size, size);
    ctx.setTransform(size / 800, 0, 0, size / 800, size / 2, size / 2);
    this.game.sheet.copyPaper(ctx, this.game.sheet.papers.painting, { x: -400, y: -400, w: 800, h: 800 });
  }

  // The wave runs out from the finger; whatever it reaches comes loose, and behind it the sand is clean. It runs
  // on into the next scene, until it has been in the furthest corner.
  waveStep(dt) {
    const { game, shoal, burstAt: from } = this, { ctx } = game.sheet.papers.painting;
    this.wave += dt * WAVE;
    if (this.wave > 1700) {
      ctx.clearRect(-800, -800, 1500, 1500);
      this.wave = null;
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(from.x, from.y, this.wave, 0, 7);
    ctx.fill();
    ctx.restore();
    for (const s of [...shoal.fish, ...shoal.friends]) {
      if (s.loose || dist(s, from) > this.wave) continue;
      shoal.release(s, from);
      this.pluck();
    }
    this.addScraps(from);
  }

  pluck() {
    if (this.time - (this.lastPluck || 0) < 40) return;
    this.lastPluck = this.time;
    this.plucked = (this.plucked || 0) + 1;
    this.kit.note(NOTES[this.plucked % 10], { type: 'pluck', ms: 180, vol: 0.35 });
  }

  addScraps(from) {
    const { kit } = this, colours = this.game.reef.clams.flatMap(c => [c.paint.a, c.paint.b]);
    if (this.scraps.length > 60 || this.wave > 760) return;
    for (let i = 0; i < 2; i++) {
      const a = kit.rand(0, TURN), r = this.wave;
      this.scraps.push({ x: from.x + Math.cos(a) * r, y: from.y + Math.sin(a) * r, vx: Math.cos(a) * 160, vy: Math.sin(a) * 120 - 220, a, turn: kit.rand(-6, 6), r: kit.rand(12, 26), colour: kit.pick(colours), age: 0 });
    }
  }

  drawScraps(ctx, dt) {
    const s = dt / 1000, { sheet } = this.game;
    this.scraps = this.scraps.filter(p => (p.age += dt) < 1500 && Math.abs(p.x) < 700 && p.y > -740);
    for (const p of this.scraps) {
      p.vy -= 160 * s;
      p.x += p.vx * s + Math.sin(p.age / 120) * 2;
      p.y += p.vy * s;
      p.a += p.turn * s;
      const k = 1 - (p.age / 1500) ** 3;
      sheet.turnedSpace(ctx, p.x, p.y, p.a, k, k * Math.sin(p.age / 110));
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.moveTo(-p.r, -p.r * 0.5);
      ctx.quadraticCurveTo(0, -p.r * 0.9, p.r, -p.r * 0.3);
      ctx.quadraticCurveTo(p.r * 0.5, p.r * 0.7, -p.r * 0.6, p.r * 0.6);
      ctx.fill();
      sheet.touched(p.x, p.y, p.r * 1.6 + 6);
    }
    sheet.unitSpace(ctx);
  }

  // --- the finger leads the shoal ---
  async lead() {
    const { kit, game } = this;
    this.phase = 'lead';
    game.voice.instruction(LINES.follow, { fits: () => this.phase === 'lead' });
    this.leadStart = this.time;
    const chords = kit.every(1500, () => game.sounds.chord());
    await new Promise(resolve => { this.leadDone = resolve; });
    chords();
  }

  leadStep() {
    const { finger } = this.game;
    const led = this.time - this.leadStart;
    if (finger.down) this.led = true;
    if (led > LEAD_MOST || (led > LEAD_TOUCHED && !finger.down)) this.leadDone?.();
  }

  goal(dt) {
    const { finger } = this.game, t = this.time;
    const to = finger.down && finger.at && this.phase === 'lead' ? finger.at
      : { x: this.pinch.x + Math.cos(t / 800) * 60, y: this.pinch.y - 40 + Math.sin(t / 800) * 60 };
    const k = Math.min(1, dt / 120);
    this.leadGoal = { x: mixNum(this.leadGoal.x, to.x, k), y: mixNum(this.leadGoal.y, to.y, k) };
    return this.leadGoal;
  }

  // From now on the finger lays no paint, only a short trail of bubbles.
  down(p) {
    this.touchedAt = this.time;
    this.trail = p;
    if (this.phase === 'giant') return this.poke(p);
    this.kit.sfx('bubble');
    this.kit.sfx('giggle', { pitch: 1.4, vol: 0.4 });
    for (const s of this.shoal.all) if (s.loose && dist(s, p) < 260) s.startle(p);
  }

  move(p) {
    if (!this.trail || dist(p, this.trail) < 60) return;
    this.trail = p;
    this.touchedAt = this.time;
    const s = this.game.sheet.toStage(p);
    this.game.bubble(s, { x: s.x, y: s.y - 46 }, 14, 500);
    this.kit.note(NOTES[Math.max(0, Math.min(9, Math.floor((400 - p.y) / 80)))], { type: 'flute', ms: 140, vol: 0.2 });
    if (this.phase === 'giant') this.poke(p);
  }

  up() {}

  // --- the giant ---
  async formGiant() {
    const { kit, shoal, pinch, game } = this;
    this.phase = 'forming';
    game.voice.say(LINES.making);
    this.springs = {};
    for (const name of ['left', 'right', 'clack', 'biteLeft', 'biteRight', 'dark', 'beak', 'burst']) this.springs[name] = new Spring(0, 3, 0.42);
    this.bends = { notes: 0 };
    shoal.arrange(GIANTS[this.giantName](this.bends), PAPERS[this.giantName]?.());
    shoal.friends.forEach(f => f.becomeShape());
    this.dance = DANCES[this.giantName](this);
    pinch.rig.claws(0);
    pinch.rig.open(8);
    pinch.look(0, -1);
    pinch.go(this.dance.stand, 700);
    await kit.tween(FORM_MS, (_, k) => { shoal.eager = k * k; });
    shoal.still = true;
    game.voice.say(LINES.giant[this.giantName]);
    kit.sfx('yay');
    const c = game.sheet.toStage({ x: 0, y: 0 });
    kit.sparkle(c.x, c.y, { n: 24 });
    pinch.bounce(1.4);
    pinch.rig.glad(1.3);
  }

  async playGiant() {
    const { kit } = this;
    this.phase = 'giant';
    this.moves = 0;
    this.touchedAt = this.time;
    const start = this.time;
    await kit.wait(700);
    for (;;) {
      this.next = false;
      this.moving = true;
      this.dance.moves[this.moves % MOVES]();
      this.moves++;
      await kit.wait(MOVE_MS);
      this.moving = false;
      const done = () => this.moves >= MOVES && (this.time - this.touchedAt > REST_AFTER || this.time - start > GIANT_MOST);
      if (done()) return;
      const until = this.time + MOVE_ALONE - MOVE_MS;
      while (!this.next && this.time < until) await kit.wait(40);
      if (this.time - start > GIANT_MOST) return;
    }
  }

  // Every touch: Pinch does her next move. While she is at it, the fish under the finger twirl.
  poke(p) {
    this.touchedAt = this.time;
    if (!this.moving) this.next = true;
    this.kit.sfx('bubble', { pitch: 1.3 });
    for (const s of this.shoal.all) if (s.who !== 'tiny' && s.who !== 'eel' && !s.spin && dist(s, p) < 80) s.twirl();
  }

  // --- the present ---
  async present() {
    const { kit, game, gift, pinch } = this, { reef } = game;
    this.phase = 'present';
    const centre = () => game.sheet.origin;
    gift.place({ ...centre(), scale: 0.3 });
    this.dressGift(1);
    gift.el.style.display = '';
    pinch.rig.cheeks.target = 1;
    pinch.rig.mouth('m-smile');
    kit.sfx('whoosh', { pitch: 0.8 });
    await kit.tween(420, k => gift.place({ ...centre(), scale: 0.3 + 1.15 * k }), 'back');
    await kit.wait(380);
    await kit.tween(900, k => {
      const a = centre(), b = reef.places.frame;
      gift.place({ x: mixNum(a.x, b.x, k), y: mixNum(a.y, b.y, k), scale: mixNum(1.45, 0.25, k) });
      this.dressGift(1 - k);
    }, 'inOut');
    kit.onLayout(() => gift.place(reef.places.frame));
    kit.sfx('ding');
    reef.swing.kick(30);
    pinch.bounce(1.2);
    pinch.clack(true);
    game.voice.say(LINES.hungUp);
    const f = reef.places.frame;
    kit.sparkle(f.x, f.y);
    await kit.wait(1500);
  }

  // --- every frame, on the live canvas ---
  frame(ctx, dt) {
    this.time += dt;
    const { shoal } = this;
    if (this.wave !== null) this.waveStep(dt);
    if (this.phase === 'lead') this.leadStep();
    if (!this.game.takeover) return;
    for (const [name, spring] of Object.entries(this.springs || {})) this.bends[name] = Math.max(-0.1, spring.step(dt));
    if (shoal.layout) shoal.layout = GIANTS[this.giantName](this.bends);
    shoal.paperShown = shoal.eager * (1 - Math.min(1, Math.max(0, (this.bends.burst || 0) * 2)));
    shoal.lookAt = shoal.still ? this.pinch.middle : this.game.finger.down ? this.game.finger.at : this.pinch.middle;
    shoal.step(dt, this.goal(dt), this.phase === 'wave' ? 1.25 : 1);
    shoal.draw(ctx, dt);
    this.drawScraps(ctx, dt);
    if (shoal.still) this.pinch.look(0, -1);
  }

  // For the hint hand and the robot.
  nextMove() {
    if (this.phase === 'lead') return circle();
    if (this.phase === 'giant') return this.moving ? null : { tap: this.pinch.middle }; // one move at a time
    if (this.phase !== 'armed' && this.phase !== 'giggle') return null;
    const eye = this.shoal.fish.map(f => f.eye).filter(e => dist(e, STAGE) > 150).sort((a, b) => dist(a, STAGE) - dist(b, STAGE))[0];
    return { tap: eye || { x: -150, y: 0 } };
  }
}

// What Pinch does under each giant, and how the giant answers. Three moves each, over and over.
const DANCES = {
  // Whatever she does, the giant crab does 300 ms later.
  pinch({ kit, pinch, springs, game }) {
    const lift = (side, claws) => () => {
      pinch.rig.claws(...claws);
      game.sounds.clack();
      kit.after(300, () => { springs[side].target = 1; springs[side].kick(6); kit.sfx('slide', { pitch: 0.7, vol: 0.5 }); kit.note(side === 'left' ? 'C4' : 'E4', { type: 'brass', ms: 350 }); });
      kit.after(1050, () => { springs[side].target = 0; pinch.rig.claws(0); });
    };
    return {
      stand: { x: 0, y: 310 },
      moves: [lift('left', [-34, 0]), lift('right', [0, -34]), () => {
        for (const at of [0, 330]) {
          kit.after(at, () => pinch.clack());
          kit.after(at + 300, () => { springs.clack.target = 1; kit.sfx('drum', { pitch: 1.3 }); kit.sfx('click', { pitch: 0.4 }); });
          kit.after(at + 460, () => { springs.clack.target = 0; });
        }
        kit.after(700, () => { kit.sfx('yay'); pinch.bounce(1.3); });
      }],
    };
  },

  // She pretends to bite. The fish dart aside, giggling, long before she gets there.
  cupcake({ kit, pinch, springs, game }) {
    const nom = (x, side) => () => {
      pinch.go({ x, y: 320 }, 240, { silent: true }).then(() => {
        pinch.rig.mouth('m-open');
        pinch.rig.lean.target = x < 0 ? 24 : -24;
        springs[side].target = 1;
        kit.sfx('giggle', { pitch: 1.5 });
        kit.after(240, () => { kit.sfx('chomp', { pitch: 1.2 }); pinch.rig.mouth('m-smile'); pinch.rig.flat.kick(5); });
        kit.after(700, () => { springs[side].target = 0; pinch.rig.lean.target = 0; });
      });
    };
    return {
      stand: { x: -300, y: 320 },
      moves: [nom(-300, 'biteLeft'), nom(300, 'biteRight'), () => {
        pinch.rig.eyes('shut');
        pinch.rig.mouth('m-oh');
        kit.after(420, () => { game.sounds.fff(); springs.dark.target = 1; });
        kit.after(860, () => { springs.dark.target = 0; kit.sfx('pop', { pitch: 1.4 }); kit.note('G5'); pinch.rig.eyes('wide'); pinch.rig.mouth('m-open'); pinch.bounce(); });
        kit.after(1150, () => pinch.rig.eyes('open'));
      }],
    };
  },

  // She clacks, and the giant toucan toots.
  tipi({ kit, pinch, springs, bends }) {
    const toot = (pitch, last) => () => {
      pinch.clack(true);
      kit.after(200, () => {
        springs.beak.target = 1;
        springs.beak.kick(5);
        kit.sfx('toot', { pitch });
        if (last) springs.burst.target = 1;
        else kit.tween(800, k => { bends.notes = k; }, 'inOut').then(() => { bends.notes = 0; });
      });
      kit.after(900, () => { springs.beak.target = springs.burst.target = 0; pinch.bounce(1.2); });
    };
    return { stand: { x: 240, y: 250 }, moves: [toot(0.7), toot(1), toot(0.5, true)] };
  },
};
