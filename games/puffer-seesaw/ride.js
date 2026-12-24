// The ride: only two of the same size can do this. Either end can be pushed, and one push is a whole swing.
import { LINES } from './lines.js';

const LONGEST_PUSH = 3000;
const BY_THEMSELVES = 2500;

export class Ride {
  // tilts: how far each push swings. One, two, THREE: the last push throws the friend into the air.
  constructor(game, friend, tilts = [0.6, 0.8, 1]) {
    Object.assign(this, { game, friend, tilts });
    this.pushes = 0;
    this.phase = 'ready';
    this.waited = 0;
    this.done = new Promise(resolve => { this.resolve = resolve; });
    game.log.goal = 0;
    friend.calm = false;
  }

  get firstHalf() { return this.game.log.heavy ? 500 : 400; }
  get swinging() { return this.phase !== 'ready'; }

  touch() { this.push(-1); }
  touchFriend(friend) { if (friend === this.friend) this.push(1); }
  touchLog() { this.push(1); }

  push(side, byFinger = true) {
    if (this.swinging) {
      this.game.kit.sfx('squeak', { pitch: this.game.kit.rand(1, 1.6), vol: 0.4 });
      this.game.log.hopPearl();
      return;
    }
    this.byFinger = byFinger && side < 0;
    this.tilt = this.tilts[this.pushes];
    this.last = this.pushes === this.tilts.length - 1;
    this.side = side;
    this.swing(side < 0 ? 1 : -1, 'first');
  }

  // way 1: Poff's end goes down and the friend flies up.
  swing(way, phase) {
    const { log, kit, poff, sounds } = this.game;
    this.phase = phase;
    this.way = way;
    this.phaseFor = 0;
    log.swingTo(way * this.tilt);
    sounds.creak();
    kit.sfx('whoosh', { pitch: way > 0 ? 1.15 : 0.95, vol: 0.45 });
    const up = way > 0 ? this.friend : poff;
    const down = way > 0 ? poff : this.friend;
    up.react({ mouth: way > 0 ? 'open' : 'smile', eyes: 'beam' }, 520);
    down.react({ mouth: way > 0 ? 'shut' : 'oh', eyes: 'wide' }, 420);
    if (way > 0) {
      this.friend.takePose('up');
      this.friend.play(0.4);
    } else {
      this.friend.takePose('rest');
      kit.sfx('squeak', { pitch: 1.1 + this.pushes * 0.12, vol: 0.8 });
    }
  }

  step(dt) {
    if (this.phase === 'ready') {
      this.waited += dt;
      if (this.waited > BY_THEMSELVES) this.push(-1, false);
      return;
    }
    this.phaseFor += dt;
    const poffDown = this.way > 0;
    if (this.last && poffDown && !this.thrown && this.phaseFor > 550) this.throwFriend(); // the sand was missed
    if (this.phase === 'first') this.stepFirst();
    else if (this.phase === 'second' && this.phaseFor > 600 && !(this.last && poffDown)) this.counted();
  }

  stepFirst() {
    if (this.phaseFor < this.firstHalf) return;
    if (this.last && this.way > 0) return; // the landing friend ends it
    const held = this.byFinger && this.game.hands.pressing && this.phaseFor < LONGEST_PUSH;
    if (held) return;
    this.game.hands.rest();
    this.swing(-this.way, 'second');
  }

  sand(side) { if (this.last && side > 0 && this.way > 0) this.throwFriend(); }

  // Poff's end hits the sand, and the friend leaves the seat.
  async throwFriend() {
    if (this.thrown) return;
    this.thrown = true;
    const { game, friend } = this;
    const { kit, poff } = game;
    kit.sfx('boing', { pitch: friend.spec.ping });
    kit.sfx('squeak', { pitch: friend.spec.ping * 1.2 });
    poff.lookAt(() => friend.middle);
    friend.lookAt(null);
    await friend.trick(friend.rideTrick, { height: friend.spec.throwHeight });
    game.bomp(friend);
    friend.lookAt(() => poff.eyePoint);
    poff.lookAt(game.rivalEyes);
    game.hands.rest();
    this.phase = 'landing';
    game.log.swingTo(-this.tilt);
    game.log.push(-5);
    kit.sfx('squeak', { pitch: 1.4 });
    poff.react({ mouth: 'smile', eyes: 'beam' }, 700);
    await kit.wait(600);
    this.counted();
  }

  counted() {
    this.pushes++;
    this.phase = 'ready';
    this.waited = 0;
    this.game.log.goal = 0;
    this.game.hands.rest();
    this.friend.takePose('rest');
    if (this.pushes < this.tilts.length) return;
    this.phase = 'over';
    this.friend.calm = true;
    this.game.kit.after(420, () => this.resolve());
  }

  move() { return this.phase === 'ready' ? { hold: this.game.poffPoint, ms: 500 } : null; }
}

// Eye to eye: both blink at the same moment, then beam.
export async function eyeToEye(game, friend, line) {
  const { kit, poff, log } = game;
  game.interlude();
  log.goal = 0;
  poff.setFace('shut');
  poff.lookAt(() => friend.eyePoint);
  friend.lookAt(() => poff.eyePoint);
  await kit.wait(330);
  poff.rig.eyes.blink();
  friend.eyes.blink();
  await kit.wait(220);
  poff.setFace('smile');
  for (const one of [poff, friend]) one.react({ mouth: one === poff ? 'smile' : 'open', eyes: 'beam' }, 900);
  poff.hop(16);
  friend.hop(16);
  const at = game.toStage(log.pearl);
  kit.sparkle(at.x, at.y - 20, { n: 8 });
  if (line === LINES.push) game.instruct(line);
  else game.say(line);
  await kit.wait(300);
  friend.takePose('rest');
}
