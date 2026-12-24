// The call: Trudy shouts into the cord, the shout runs along the child's line, and the friend
// bends the way the line did. Plucking the cord joins in at every step.
import { bendFriend, pancake } from './bend.js';
import { hello, laughBall } from './art-things.js';
import { hic, humPitch, linePitch, shoutHello } from './sounds.js';
import { START } from './layout.js';
import { LINES } from './lines.js';

const FIRST = { breath: 250, shout: 250, hold: 350 };
const LATER = { breath: 200, shout: 100, hold: 200 };
export const armsFor = shape => (shape.loops.length ? 'curl' : { wave: 'wave', zigzag: 'zig', one: 'bump' }[shape.bumps] || 'stiff');

export class Call {
  // friends: whoever listens; the first one holds the phone. cheer(): resolves after the praise.
  constructor(world, { shape, friends, first, cheer, afterRun }) {
    Object.assign(this, { world, kit: world.kit, shape, friends, cheer, afterRun });
    this.pace = first ? FIRST : LATER;
    this.plucks = 0;
    this.tickled = 0; // game time until which a pluck makes the bend bigger
    this.phase = 'pickup';
  }

  async run() {
    const { world, friends } = this;
    const { cord, trudy } = world;
    cord.onPluck = () => this.pluck();
    trudy.onTap = () => this.fire?.();
    friends.forEach(f => {
      f.straighten('listen');
      f.onTap = () => this.tickle(f);
    });
    world.move = () => ({ tap: this.freeSpot() });

    await this.pickUp();
    await this.shout();
    await this.runHello();
    await this.hold();
    await this.bend();
    await this.laugh();

    trudy.onTap = cord.onPluck = null;
    friends.forEach(f => { f.onTap = null; });
    world.move = () => null;
  }

  // A spot on the cord that nobody stands on; never the same one many times over.
  freeSpot() {
    const { cord, trudy, friends } = this.world;
    const near = [trudy, ...Object.values(friends)];
    const tries = [0.5, 0.7, 0.3, 0.6, 0.4];
    const spots = tries.map((_, i) => cord.stageAt(tries[(i + this.plucks) % tries.length]));
    const free = p => near.every(a => Math.hypot(a.x - p.x, a.y - p.y) > (a === trudy ? 215 : 125 * a.sprite.scale + 60));
    return spots.find(free) || spots[0];
  }

  // --- what a touch does ---

  pluck() {
    this.plucks++;
    const { kit } = this;
    if (this.phase === 'run') {
      this.leap = 150;
      kit.sfx('squeak', { pitch: 1.5 });
      this.helloSprite?.pop();
    } else if (this.phase === 'bend') {
      this.tickled = this.t() + 400;
      kit.sfx('squeak', { pitch: 1.2, vol: 0.8 });
    } else if (this.phase === 'laugh') {
      this.friends.forEach(f => { f.giggle(); f.sprite.squash(); });
    }
  }

  tickle(friend) {
    if (this.phase === 'bend') this.tickled = this.t() + 400;
    friend.giggle();
    friend.sprite.squash();
    return true;
  }

  t() { return this.world.phone.t; }

  // --- one beat after the other ---

  async pickUp() {
    const { world, kit, friends: [holder] } = this;
    const { phone, cord } = world;
    this.phase = 'pickup';
    kit.sfx('ding');
    holder.sprite.squash();
    phone.body.go(() => holder.ear(), 200, { ease: 'back' });
    // The cord plucks itself once: this is where the finger goes next.
    cord.pluck(0.5);
    const p = cord.stageAt(0.5);
    kit.ring(p.x, p.y);
  }

  async shout() {
    const { kit } = this;
    const { trudy, cord } = this.world;
    this.phase = 'breath';
    await kit.wait(this.pace.breath);
    trudy.setPose('up');
    trudy.setEyes('shut');
    trudy.hush('small');
    trudy.lean({ scale: 1.15 }, this.pace.shout, 'out');
    await Promise.race([kit.wait(this.pace.shout), new Promise(go => { this.fire = () => { go(); return true; }; })]);
    this.fire = null;
    shoutHello(kit);
    kit.say(LINES.hello);
    trudy.setPose('rest');
    trudy.setEyes('wide');
    trudy.hush('huge');
    trudy.lean({ scale: 1 }, 260, 'elastic');
    trudy.sprite.squash();
    kit.after(520, () => { trudy.setEyes(); trudy.hush('smile'); });
    cord.wobble(0, 26);
  }

  // What the Hello has been through by the time it gets to s.
  milestones() {
    const { reading, loops, bumps, corners, flat } = this.shape;
    if (flat) return [{ s: 0, look: 'thin' }];
    const list = loops.map(l => ({ s: l.at / reading.length, look: 'dizzy' }));
    if (bumps === 'zigzag') corners.forEach(c => list.push({ s: c / reading.length, look: 'spiky', corner: true }));
    if (bumps === 'wave') reading.turns.forEach(t => list.push({ s: t.at / reading.length, look: 'wavy' }));
    if (bumps === 'one') list.push({ s: reading.tip.at / reading.length, look: 'lump' });
    return list.sort((a, b) => a.s - b.s);
  }

  async runHello() {
    const { kit, shape } = this;
    const { cord, trudy } = this.world;
    this.phase = 'run';
    const length = shape.reading.length;
    const ms = 1000 * Math.max(0.8, Math.min(1.8, length / 1200));
    const steps = this.milestones();
    const sprite = (this.helloSprite = kit.stage.add(hello(kit, 'round'), { ...cord.stageAt(0), scale: 0.3, layer: 'front' }));
    sprite.el.style.pointerEvents = 'none';
    sprite.to({ scale: 1 }, 220, 'back');
    const voice = kit.steady({ type: 'triangle', pitch: humPitch(START.v), vol: 0.16 });
    trudy.watch = () => sprite.center();
    let s = 0, angle = 0;
    await new Promise(done => {
      const stop = kit.frame(dt => {
        const jump = Math.min(this.leap || 0, dt * 1.5);
        this.leap = (this.leap || 0) - jump;
        s = Math.min(1, s + dt / ms + jump / length);
        const p = cord.pointAt(s);
        angle += turnTo(angle, (p.angle * 180) / Math.PI) * Math.min(1, dt / 50);
        sprite.set({ ...cord.space.toStage(p), rot: angle });
        cord.glow(s);
        voice.set({ pitch: humPitch(p.v) });
        while (steps.length && s >= steps[0].s) this.pass(steps.shift(), sprite);
        if (s < 1) return;
        stop();
        done();
      });
    });
    voice.stop();
    this.world.watchPhone();
    cord.glow(null);
    const ear = this.friends[0].ear();
    kit.sfx('pop');
    await sprite.to({ x: ear.x, y: ear.y - 40, scale: 0.2 }, 90, 'in');
    sprite.remove();
    this.helloSprite = null;
    await this.afterRun?.();
  }

  pass({ look, corner }, sprite) {
    if (look !== this.look) sprite.art(hello(this.kit, look));
    this.look = look;
    sprite.pop();
    if (corner) hic(this.kit, 0.6);
    else if (look === 'dizzy') this.kit.sfx('giggle', { pitch: 1.5, vol: 0.5 });
  }

  // Cheeks full, eyes huge. Silence.
  async hold() {
    this.phase = 'hold';
    this.friends.forEach(f => { f.face('listen'); f.lean({ scale: 1.14 }, 160, 'back'); });
    await this.kit.wait(this.pace.hold);
    this.friends.forEach(f => f.lean({ scale: 1 }, 120));
    this.dropPhone();
  }

  // The holder needs both hands to wobble: the phone lies down on the sand beside it.
  dropPhone() {
    const { phone, space } = this.world;
    const [holder] = this.friends;
    phone.body.go(() => {
      const p = space.toLogic(holder.where());
      return { ...space.toStage({ u: p.u - 160 * holder.where().scale, v: Math.min(740, p.v + 140 * holder.where().scale) }), scale: holder.where().scale > 0.8 ? 0.9 : 0.62 };
    }, 320, { height: 40, ease: 'linear' });
    phone.face('whee', 2600);
  }

  async bend() {
    this.phase = 'bend';
    const { kit, shape, friends } = this;
    const crowd = friends.length > 1;
    const voice = shape.flat ? null : kit.steady({ type: 'triangle', pitch: 330, vol: 0.16 });
    let boost = 1;
    const grow = kit.frame(dt => { boost += ((this.t() < this.tickled ? 1.5 : 1) - boost) * Math.min(1, dt / 60); });
    await Promise.all(friends.map(async (f, i) => {
      await kit.wait(i * 120);
      if (shape.flat) return pancake(kit, f, { quiet: i > 0 });
      return bendFriend(kit, f, shape, {
        strips: crowd ? 10 : 16, quiet: i > 0, boost: () => boost,
        voice: i ? null : (p, head) => voice.set({ pitch: linePitch(p * boost), vol: head > 1 ? 0.05 : 0.16 }),
      });
    }));
    voice?.stop();
    grow();
  }

  async laugh() {
    this.phase = 'laugh';
    const { kit, shape, friends } = this;
    const { cord, trudy, phone } = this.world;
    phone.face('whee', 1200);
    friends.forEach((f, i) => collapse(kit, f, shape, i));
    kit.after(220, async () => {
      await Promise.all([0, 1, 2].map(async i => {
        await kit.wait(i * 90);
        const ball = kit.stage.add(laughBall(kit), { ...cord.stageAt(1), layer: 'front', scale: 1.2 });
        ball.el.style.pointerEvents = 'none';
        await kit.tween(500, k => ball.set({ ...cord.stageAt(1 - k), rot: -k * 540 }), 'linear');
        ball.remove();
      }));
      trudy.setEyes('happy');
      trudy.hush('grin');
      kit.sfx('giggle', { pitch: 0.75 });
      await trudy.bend(armsFor(shape), 620);
      trudy.setEyes();
      trudy.hush('smile');
    });
    await this.cheer();
  }
}

const turnTo = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;

// Everybody laughs in their own way.
async function collapse(kit, friend, shape, i) {
  await kit.wait(i * 90);
  if (shape.loops.length) {
    friend.face('dizzy');
    friend.sprite.wiggle();
    await kit.wait(420);
  }
  if (friend.id === 'snip') {
    // He holds it, and holds it...
    friend.face('listen');
    kit.tween(420, k => { friend.off.x = Math.sin(k * 50) * 4; }, 'linear').then(() => { friend.off.x = 0; });
    await kit.wait(430);
    kit.sfx('sneeze', { pitch: 1.6, vol: 0.35 });
    friend.bubble();
  }
  if (friend.id === 'jelly') friend.tied = true;
  friend.face('idle');
  friend.face('giggle');
  friend.giggle();
  // Twirl curtsies, in the wrong direction.
  if (friend.id === 'twirl') friend.lean({ rot: 34 }, 260).then(() => friend.lean({ rot: 0 }, 420, 'back'));
  for (let n = 0; n < 3; n++) {
    friend.sprite.squash();
    await kit.wait(330);
  }
}
