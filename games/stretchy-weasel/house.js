// The animals' home: the round door in the foot of the giant tree, its mat, its glow and its chimney.
import { door, doormat, HINGE } from './art-forest.js';
import { Spring } from './geometry.js';
import { PLACES } from './levels.js';
import { Actor } from './rig.js';

export const CHIMNEY = { x: -78, y: -128 };                                    // from the middle of the door
const STACK = [{ x: -24, y: 28 }, { x: 26, y: 32 }, { x: 0, y: -22 }];         // where faces look out

export class House {
  constructor(world) {
    this.kit = world.kit;
    this.world = world;
    this.mat = new Actor(world, doormat(this.kit), { spot: PLACES.mat, shift: { x: 0, y: 14 }, layer: 'back' });
    this.door = new Actor(world, door(this.kit), { spot: PLACES.door, layer: 'back' });
    this.leaf = this.door.sprite.find('.leaf');
    this.knob = this.door.sprite.find('.knob');
    this.halo = this.door.sprite.find('.glow');
    this.swing = new Spring(0, { stiffness: 130, damping: 11 });               // 0 shut, 1 wide open
    this.wrinkle = new Spring(0, { stiffness: 300, damping: 9 });
    this.glow = 0;                                                              // how much it invites, 0 to 1.3
    this.shownGlow = 0;
    this.inside = 0;
    this.clock = 0;
    this.kit.frame(dt => this.#update(dt));
  }

  #update(dt) {
    this.clock += dt;
    const open = Math.max(-0.06, this.swing.step(dt));
    this.leaf.setAttribute('transform', `translate(${HINGE} 0) skewY(${(open * -7).toFixed(1)}) scale(${(1 - open * 0.8).toFixed(3)} 1)`);
    const w = this.wrinkle.step(dt);
    this.knob.setAttribute('transform', `translate(-108 14) scale(${(1 + w).toFixed(3)} ${(1 - w).toFixed(3)})`);
    this.shownGlow += (this.glow - this.shownGlow) * Math.min(1, dt / 200);
    const size = this.shownGlow * (1 + Math.sin(this.clock / 260) * 0.05);
    this.halo.setAttribute('opacity', Math.min(1, this.shownGlow).toFixed(2));
    this.halo.setAttribute('transform', `scale(${Math.max(0.01, size).toFixed(3)})`);
  }

  remove() {
    this.mat.remove();
    this.door.remove();
  }
  open(k = 1) { this.swing.target = k; }
  close() {
    this.swing.target = 0;
    this.inside = 0;
  }
  knock() {
    this.kit.sfx('drum', { pitch: 1.6, vol: 0.7 });
    this.kit.after(150, () => this.kit.sfx('drum', { pitch: 1.6, vol: 0.7 }));
    this.wrinkle.kick(7);
    this.swing.kick(0.9);
  }
  // The next free place for a face in the doorway.
  nextPlace() { return STACK[this.inside++ % STACK.length]; }
}
