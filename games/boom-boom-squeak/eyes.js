// Eyes in the dark. Nobody in this game opens them until the light goes off.
import { stare } from './art-room.js';
import { HEAP } from './bed.js';

const REACH = 0.42; // how far a pupil can go, in radii of its eye

// One pair for every head in the heap, at the place where its lids are.
export function openHeapEyes(g, parent) {
  const { bed } = g;
  return HEAP.map(kind => {
    const { x, y, rot, eyes: [ex, ey, gap, r], centre: [cx, cy] } = bed.heads[kind];
    const off = turned(ex - cx, ey - cy, rot);
    return new Eyes(g, kind, { x: x + off.x, y: y + off.y, rot, gap, r }, parent);
  });
}

function turned(x, y, deg) {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
}

export class Eyes {
  constructor({ kit, bed }, kind, { x, y, rot = 0, gap, r }, parent) {
    this.kit = kit;
    this.bed = bed;
    this.kind = kind;
    this.spot = { x, y };
    this.rot = rot;
    this.r = r;
    this.sprite = kit.stage.add(stare(gap, r, kit), { parent, x: bed.x + x, y, rot });
    this.lids = this.sprite.find('.lids');
    this.pupils = this.sprite.find('.pupils');
    this.right = [...this.lids.querySelectorAll('circle')].filter(c => Number(c.getAttribute('cx')) > 0);
    this.awake = false; // open, or about to be again after a blink
    this.winking = false;
    this.gaze = { x: 0, y: 0 };
    this.set(0);
  }

  // Where to touch it, in stage units.
  get at() { return this.bed.point(this.spot.x, -this.spot.y); }

  // --- lids: one squash of the pair, 0 shut, 1 wide open ---

  set(k) {
    this.k = k;
    this.lids.setAttribute('transform', `scale(1 ${Math.max(0.001, k).toFixed(3)})`);
  }

  // Takes the lids through steps of [how far open, ms]. A finger can come at any moment, so
  // whatever starts last carries on from where they are, and the older movement gives up.
  async move(...steps) {
    const mine = (this.moving = {});
    for (const [k, ms, ease = 'linear'] of steps) {
      const from = this.k;
      await this.kit.tween(ms, q => { if (this.moving === mine) this.set(from + (k - from) * q); }, ease);
      if (this.moving !== mine) return;
    }
  }

  open(ms = 90) { this.awake = true; return this.move([1, ms, 'back']); }
  // Behind the lids they turn back to the middle: whenever they open, they stare at the child.
  shut(ms = 50) { this.awake = false; this.look(0, 0); return this.move([0, ms]); }
  droop() { this.awake = false; return this.move([0.45, 200], [0.45, 100], [0, 200]); }
  blink() { return this.winking ? null : this.move([0.08, 55], [0.08, 60], [1, 80]); }

  async wink(ms) {
    const sizes = this.right.map(c => c.getAttribute('r'));
    this.winking = true;
    this.right.forEach(c => c.setAttribute('r', 0));
    await this.kit.wait(ms);
    this.right.forEach((c, i) => c.setAttribute('r', sizes[i]));
    this.winking = false;
  }

  // --- pupils ---

  // To the side (as the head lies) by x and y, up to 1.
  look(x, y) {
    const far = Math.max(1, Math.hypot(x, y)) / (REACH * this.r);
    const from = this.gaze, to = { x: x / far, y: y / far };
    const mine = (this.looking = {});
    return this.kit.tween(140, k => {
      if (this.looking !== mine) return;
      this.gaze = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
      this.pupils.setAttribute('transform', `translate(${this.gaze.x.toFixed(1)} ${this.gaze.y.toFixed(1)})`);
    });
  }

  // At a point on the stage. Straight ahead when that is right in front of them.
  lookAt(pt) {
    const near = 80, { x, y } = this.at;
    const to = turned((pt.x - x) / near, (pt.y - y) / near, -this.rot);
    return this.look(to.x, to.y);
  }
}
