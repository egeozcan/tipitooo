// Tickling. A finger puts fuel into whatever is under it, and laughing burns that fuel at its own pace:
// wild scrubbing makes a wilder laugh, never an earlier one, and ten taps get there too.

const TANK_MS = 400; // never more than this much laughter in stock
const MS_PER_UNIT = 2;
const MS_PER_POKE = 200;
const MS_PER_REST = 0.5; // for every ms a finger only lies there
const REST_LIMIT = 5000; // then it's a parked palm, not a tickle
const STEP = 40;

export class Tank {
  // ms: how long it takes to fill up at full rate.
  constructor(ms, { onGrow, onFull } = {}) {
    Object.assign(this, { ms, onGrow, onFull, fuel: 0, g: 0, cap: 1, open: true });
  }
  add(ms) {
    if (this.open) this.fuel = Math.min(TANK_MS, this.fuel + ms);
  }
  empty() {
    this.fuel = 0;
    this.g = 0;
  }
  step(dt) {
    const burned = Math.min(this.fuel, dt);
    if (!burned || !this.open) return;
    this.fuel -= burned;
    const before = this.g;
    this.g = Math.min(this.cap, before + burned / this.ms);
    if (this.g > before) this.onGrow?.(this.g, before);
    if (this.g >= 1 && before < 1) this.onFull?.();
  }
  // How much fuel one touch is worth.
  touch({ dist = 0, poke = 0, rest = 0 }) {
    this.add(dist * MS_PER_UNIT + poke * MS_PER_POKE + rest * MS_PER_REST);
  }
}

// Decides when the next syllable is due: one per `every` units of travel, but never closer than `gap` ms.
export class Chuckle {
  constructor(kit, { every = 60, gap = 80 } = {}) {
    Object.assign(this, { kit, every, gap, travel: every, ready: true });
  }
  due({ dist = 0, poke = 0, rest = 0 }) {
    this.travel += dist + rest * 0.13 + poke * this.every;
    if (this.travel < this.every || !this.ready) return false;
    this.travel = 0;
    this.ready = false;
    this.kit.after(this.gap, () => { this.ready = true; });
    return true;
  }
}

// Pushes a jelly spring sideways the way the finger goes.
let side = 1;
export function shove(jelly, { dx = 0, poke = 0 }, strength = 1) {
  if (poke) {
    side = -side;
    jelly.push(160 * side * strength);
  }
  jelly.push(dx * 1.6 * strength);
}

// The finger. find(pt) names the thing under a point; things have tickle(touch), and a touch is
// { pt, dist, dx } for rubbing, { pt, poke } for a tap, { pt, rest } for a finger lying still.
export class Hand {
  constructor(kit, find) {
    this.kit = kit;
    this.find = find;
    this.zest = 0; // 0 calm … 1 wild
    this.touches = 0;
    this.travelled = 0;
    this.finger = null;
    // The kit follows one finger only. Once that one has rested for a moment the kit hands over to the next,
    // so a parked thumb can't stop the other hand. Until then this sheet of glass catches every other touch.
    const glass = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
    const others = kit.tap(glass, pt => this.poke(pt, 2));
    others.enabled = false;
    this.glass = glass;
    kit.pointer({
      down: pt => {
        others.enabled = true;
        this.finger = { pt, rested: 0, still: pt };
        this.poke(pt, 1);
      },
      move: pt => this.rub(pt),
      up: () => {
        others.enabled = false;
        this.finger = null;
      },
    });
  }

  poke(pt, worth) {
    this.touches++;
    this.zest = Math.min(1, this.zest + 0.12);
    this.find(pt).tickle({ pt, poke: worth });
  }

  rub(to) {
    const { finger } = this;
    if (!finger) return;
    const from = finger.pt;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    finger.pt = to;
    if (Math.hypot(to.x - finger.still.x, to.y - finger.still.y) > 20) Object.assign(finger, { rested: 0, still: to });
    if (!dist) return;
    this.travelled += dist;
    const n = Math.ceil(dist / STEP);
    for (let i = 1; i <= n; i++) {
      const pt = { x: from.x + ((to.x - from.x) * i) / n, y: from.y + ((to.y - from.y) * i) / n };
      this.find(pt).tickle({ pt, dist: dist / n, dx: (to.x - from.x) / n });
    }
  }

  update(dt) {
    const speed = (this.travelled / dt) * 1000;
    this.zest += (Math.min(1, speed / 2000) - this.zest) * Math.min(1, dt / 150);
    this.travelled = 0;
    const { finger } = this;
    if (!finger || finger.rested > REST_LIMIT) return;
    finger.rested += dt;
    this.find(finger.pt).tickle({ pt: finger.pt, rest: dt });
  }
}
