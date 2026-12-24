// Wilf's back half. No face, but strong opinions, all of them told by the tail.
import { BEDSIDE, wilfBottom } from './art-wilf.js';
import { Spring } from './geometry.js';
import { Actor, Joint } from './rig.js';
import { show } from './paint.js';

const LUGGAGE = ['cape', 'pillow', 'bed', 'toad', 'coverlet', ...BEDSIDE];

export class Bottom extends Actor {
  constructor(world, spot) {
    super(world, wilfBottom(world.kit), { spot });
    const joint = name => new Joint(this.sprite, name);
    this.quilt = joint('quilt');
    this.limpTail = joint('limp-tail');
    this.foot = joint('twitch');
    this.tail = joint('tail');
    this.spin = joint('spin');
    this.body = joint('body');
    this.capeJoint = joint('cape');
    this.feet = [joint('foot-l'), joint('foot-r')];
    this.lump = new Spring(0, { stiffness: 260, damping: 10 });     // the blanket's height
    this.wag = new Spring(0, { stiffness: 160, damping: 5 });
    this.stiff = new Spring(1, { stiffness: 420, damping: 13 });    // length of the tail
    this.twitching = 0;
    this.nextTwitch = 2500;
    this.asleep = true;
    this.angle = 0;                    // of a somersault
    this.fanned = 0;                   // how far the feet are spread
    this.clock = 0;
    this.kit.frame(dt => this.#breathe(dt));
  }

  // --- asleep ---

  sleep(spot) {
    this.halt();
    this.asleep = true;
    this.spot = { ...spot };
    this.shift = { x: 0, y: 0 };
    this.raise = this.angle = this.tilt = this.fanned = 0;
    this.carry([]);
    show(this.sprite.find('.asleep'), true);
    show(this.sprite.find('.awake'), false);
    this.place();                      // or it would flash up at the door, where it was last
  }
  grumble() {                          // "no thanks", and the blanket goes up
    this.wag.kick(260);
    this.lump.kick(3.2);
    this.kit.sfx('hum', { pitch: 0.5, vol: 0.9 });
  }
  jolt() { this.lump.kick(2.4); this.wag.kick(90); }
  snore() { this.lump.kick(1.3); this.kit.sfx('snore', { vol: 0.3 }); }

  // --- awake ---

  wake() {
    this.asleep = false;
    show(this.sprite.find('.asleep'), false);
    show(this.sprite.find('.awake'), true);
    this.stiff.value = 0.15;
    this.stiff.target = 1;
    this.fanned = 1;
    this.sprite.pop();
  }
  // What comes along from the bedroom this time.
  carry(things) {
    for (const name of LUGGAGE) show(this.sprite.find(`.${name}`), things.includes(name));
    this.inBed = things.includes('bed');
    this.body.set({ x: this.inBed ? 16 : 0, y: this.inBed ? -4 : 0 });
  }
  // Things that nobody will need again only weigh the picture down.
  leaveBehind(...names) {
    for (const name of names) this.sprite.find(`.${name}`)?.remove();
  }
  startle() { this.stiff.kick(7); this.wag.kick(120); }

  #breathe(dt) {
    this.clock += dt;
    const lump = this.lump.step(dt), wag = this.wag.step(dt);
    if (this.asleep) {
      const breath = Math.sin((this.clock / 2600) * Math.PI * 2) * 0.05;
      const sy = 1 + breath + lump * 0.3;
      this.quilt.set({ y: 58 * (1 - sy), sy, sx: 1 - lump * 0.05 });
      this.limpTail.set({ rot: wag * 0.9 + breath * 40 });
      this.#twitchFoot(dt);
      return;
    }
    const stiff = this.stiff.step(dt);
    this.tail.set({ rot: wag * 0.8 + Math.sin(this.clock / 160) * 3, sy: stiff, sx: 2 - Math.min(1.4, stiff) });
    this.capeJoint.set({ sx: 1 + Math.sin(this.clock / 120) * 0.04, sy: 1 + lump * 0.2 });
    this.spin.set({ rot: this.angle });
    this.feet.forEach((foot, i) => foot.set({ x: (i ? 9 : -9) * this.fanned, rot: (i ? 16 : -16) * this.fanned }));
  }

  #twitchFoot(dt) {
    this.nextTwitch -= dt;
    if (this.nextTwitch < 0) { this.nextTwitch = this.kit.rand(3200, 4800); this.twitching = 420; }
    this.twitching = Math.max(0, this.twitching - dt);
    this.foot.set({ rot: this.twitching ? Math.sin(this.twitching / 28) * 12 : 0 });
  }
}
