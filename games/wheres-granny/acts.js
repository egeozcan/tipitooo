// What Bramble does up there. She looks in ridiculous places and never notices a thing.
import { HAT_HOME, HAT_OVER_FACE, HAT_OVER_HEAD } from './bramble.js';
import { lerp } from './paint.js';
import { LINES } from './lines.js';

export class Acts {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    this.bramble = world.bramble;
    this.busy = false;
    this.gagsSaid = 0;
    this.nextGag = 5000;
  }

  // Runs one scene. A newer scene silently stops the older one at its next beat.
  play(scene) {
    const id = (this.scene = {});
    this.busy = true;
    const beat = ms => new Promise(go => this.kit.after(ms, () => { if (this.scene === id) go(); }));
    return scene(beat).then(() => { if (this.scene === id) this.busy = false; });
  }

  // Gags fill the time while the child is busy.
  update(dt) {
    if (this.busy || !this.gagging) return;
    this.nextGag -= dt;
    if (this.nextGag > 0) return;
    this.nextGag = this.kit.rand(5000, 7000);
    this.gag(this.kit.pick(['leaf', 'snail', 'hat']));
  }

  reset() {
    const { bramble, world } = this;
    bramble.hold(null);
    Object.assign(bramble, { pose: 'proud', walking: false, kick: false, shoving: false, lean: 0, onHill: true });
    bramble.speaking = null;
    bramble.setMood('sure');
    if (Math.abs(bramble.hatPose.x - HAT_HOME.x) + Math.abs(bramble.hatPose.rot - HAT_HOME.rot) > 1) bramble.hatTo({ ...HAT_HOME, scale: 1 }, 160);
    if (!world.picture.hung) world.picture.show(false, 120);
  }

  async walkTo(x, beat) {
    const { bramble } = this;
    const from = bramble.x;
    if (Math.abs(from - x) < 4) return;
    bramble.facing = Math.sign(x - from);
    bramble.walking = true;
    const id = (this.walk = {});
    const ms = Math.abs(x - from) * 8;
    this.kit.tween(ms, k => { if (this.walk === id) bramble.x = lerp(from, x, k); }, 'linear');
    await beat(ms);
    bramble.walking = false;
  }

  gag(kind) {
    const { bramble, world, kit } = this;
    return this.play(async beat => {
      this.reset();
      await this.walkTo(kit.pick([-70, 0, 70]), beat);
      if (kind === 'hat') await this.intoHat(beat, 1100);
      else {
        bramble.hold(kind);
        bramble.pose = 'peer';
        bramble.lean = 14;
        bramble.setMood('puzzled');
        await beat(900);
        bramble.hold(null);
      }
      this.reset();
      world.laughs.bramble();
      this.shakeHead();
      if (this.gagsSaid < 3 && world.talk.quiet > 4000) {
        this.gagsSaid++;
        world.talk.bramble(LINES.B.idle[kind]);
      }
      await beat(700);
    });
  }
  shakeHead(ms = 520) {
    const { bramble, kit } = this;
    return kit.tween(ms, k => { bramble.lean = Math.sin(k * Math.PI * 5) * 9 * (1 - k); }, 'linear');
  }
  // Her whole head goes into the hat: now she sees nothing at all.
  async intoHat(beat, ms) {
    const { bramble } = this;
    bramble.pose = 'hatHead';
    bramble.blind = true;
    bramble.hatTo(HAT_OVER_HEAD, 260, 'inOut');
    await beat(ms);
    bramble.blind = false;
  }

  // Marches along the crest with her head in the hat, while Granny winks behind her back.
  searchHat(ms = 1900) {
    return this.play(async beat => {
      this.reset();
      await this.walkTo(-70, beat);
      this.bramble.facing = -1;
      await this.intoHat(beat, ms);
      this.world.granny.snapShut();
      this.reset();
      await this.walkTo(0, beat);
      this.bramble.facing = 1;
    });
  }

  // Every find: she looks from the picture to the friend and shakes her head.
  compare() {
    const { bramble, world, kit } = this;
    world.granny.snapShut();
    return this.play(async beat => {
      this.reset();
      this.walk = null;
      bramble.setMood('gasp');
      bramble.pose = 'gasp';
      bramble.facing = -bramble.facing;
      bramble.mover.fly(bramble.mover.spot, { ms: 260, height: 46 });
      bramble.x = 0;
      await beat(130);
      bramble.facing = 1;
      await beat(130);
      bramble.hatFalls();
      world.picture.hold();
      world.picture.show(true);
      kit.sfx('whoosh', { pitch: 1.5, vol: 0.5 });
      bramble.pose = 'picture';
      await beat(500);
      bramble.setMood('sure');
      this.shakeHead(900);
      await beat(1500);
      this.reset();
    });
  }

  // The hill hiccups under her. She looks everywhere except at what she is standing on… well, almost.
  bounced(height = 420) {
    const { bramble, kit } = this;
    if (bramble.lying || bramble.away) return bramble.mover.jump(height);
    bramble.mover.jump(height);
    return this.play(async beat => {
      this.reset();
      bramble.setMood('gasp');
      bramble.pose = 'fling';
      for (const facing of [-1, 1, -1, 1]) {
        bramble.facing = facing;
        await beat(110);
      }
      await beat(320);
      bramble.pose = 'proud';
      bramble.setMood('puzzled');
      for (const facing of [-1, 1]) {
        bramble.facing = facing;
        await beat(260);
      }
      bramble.lean = 16; // down at her own sole
      bramble.kick = true;
      await beat(380);
      bramble.kick = false;
      bramble.lean = 0;
      bramble.pose = 'fling'; // a shrug
      await beat(240);
      this.reset();
      kit.sfx('squeak', { pitch: 0.9, vol: 0.5 });
      await beat(200);
    });
  }

  tickled() {
    const { bramble, kit } = this;
    if (this.beingTickled) return;
    this.beingTickled = true;
    const down = bramble.lying || bramble.away; // she can't turn round now, but she squeaks and kicks at every touch
    kit.after(down ? 200 : 1150, () => { this.beingTickled = false; });
    kit.sfx('squeak', { pitch: down ? kit.rand(1.1, 1.5) : 1.3 });
    if (down) {
      const id = (this.kicking = {});
      bramble.kick = true;
      kit.after(500, () => { if (this.kicking === id) bramble.kick = false; });
      return;
    }
    this.play(async beat => {
      this.reset();
      bramble.setMood('happy');
      bramble.hatFalls();
      for (const facing of [-1, 1, -1, 1]) {
        bramble.facing = facing;
        await beat(100);
      }
      for (let i = 0; i < 6; i++) {
        kit.sfx('squeak', { pitch: 1.2 + i * 0.08, vol: 0.5 });
        bramble.jelly.push(i % 2 ? 130 : -130);
        await beat(75);
      }
      bramble.sprite.squash();
      kit.sfx('thud', { pitch: 1.6, vol: 0.4 });
      await beat(250);
      this.reset();
    });
  }

  // --- lying down ---
  lie(x = 0) {
    const { bramble, kit } = this;
    this.scene = null;
    this.busy = true;
    this.reset();
    bramble.x = x;
    bramble.facing = 1;
    bramble.setMood('shut');
    kit.sfx('slide', { pitch: 0.7, vol: 0.4 });
    return kit.tween(420, k => { bramble.lying = k; }, 'bounce');
  }
  coverFace() { return this.bramble.hatTo(HAT_OVER_FACE, 260, 'inOut'); }
  async getUp() {
    const { bramble, kit } = this;
    await kit.tween(300, k => { bramble.lying = 1 - k; }, 'back');
    this.busy = false;
    this.reset();
  }
}
