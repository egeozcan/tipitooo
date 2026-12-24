// FOOOOSH: the whole sea comes back up as one column and carries the bus to the Moon.
// The finger pays into `bank`; the height one sees, `alt`, glides after it at its own pace.
import { GIANTS } from './art-things.js';
import { Column } from './column.js';
import { upFromTheTub } from './drain.js';
import { Heavens } from './heavens.js';
import { lerp } from './layout.js';
import { LINES } from './lines.js';
import { Spring, clamp, place, slices } from './rig.js';

const TOP = 2200, AHEAD = 600, GAIN = 2.2, FASTEST = 450, READY = 2180;
const RISE_MS = 700, NEAR_MOON = 1600;
const smooth = k => k * k * (3 - 2 * k);

export async function fountain(g, show) {
  const { kit, bus, moon } = g, name = kit.pick(Object.keys(GIANTS)), giant = { name, art: GIANTS[name] };
  const column = (show.column = new Column(g)), heavens = (show.heavens = new Heavens(g, giant)), ride = new Ride();
  kit.sfx('pop', { pitch: 0.6 });
  bus.fright = false;
  bus.gaze = null;
  bus.cheering = true;
  bus.mood('wide', 'laugh', 1600);
  g.guests.forEach(guest => { guest.stance('up'); guest.feel('happy'); });
  ride.hand.kick(-(g.L.portrait ? 90 : 45) * 15); // the cork jumps
  shootOut(g, giant);
  kit.after(260, () => g.sounds.foosh());
  moon.lasting = null;
  moon.mood('open', 'laugh', 1500);

  const spurt = () => {
    ride.swell = 0.3;
    column.bulge.kick(5);
    g.spray.burst(bus.x, bus.y - 40, 6, { up: 520, spread: 330 });
    kit.sfx('whoosh', { vol: 0.35, pitch: 1.2 });
  };
  g.finger.use({
    drag: (p, d) => { if (ride.pay(-d.y)) spurt(); ride.hand.to = clamp(ride.hand.to + d.y * 0.35, -g.L.climb.follow, 80); },
    release: () => { ride.hand.to = 0; },
  });

  Object.assign(g.beat, {
    touch: () => false,
    advice: () => (ride.bank < TOP ? LINES.rattle : null),
    next: () => (ride.bank < TOP ? upFromTheTub(g) : null),
    gain: () => ride.pulled, // any pull up counts, also one the fountain has no room for
    flow: () => 260 + ride.v * 0.9 + (ride.swell > 0 ? 380 : 0),
    rumble: () => 0.1,
    tick: dt => {
      ride.step(dt);
      show.alt = ride.alt;
      show.drawCamera();
      moveIn(g, show, ride.alt);
      show.drawMoon(dt);
      placeTub(g, show, ride);
      column.draw(dt, ride.rise, ride.v);
      heavens.tick(ride.alt, dt, bus.y + g.cam.y);
    },
  });
  await g.until(() => ride.alt >= READY);
  bus.cheering = false;
}

class Ride {
  constructor() { Object.assign(this, { alt: 0, v: 0, bank: 0, pulled: 0, wasted: 0, swell: 0, rise: 0, hand: new Spring(0, 150, 12) }); }
  // Pays an upward move in. True when so much was too much that the fountain spurts.
  pay(up) {
    if (up <= 0) return false;
    this.pulled += up;
    const paid = clamp(Math.min(TOP, this.alt + AHEAD) - this.bank, 0, up * GAIN);
    this.bank += paid;
    this.wasted += up - paid / GAIN;
    if (this.wasted < 80) return false;
    this.wasted = 0;
    return true;
  }
  step(dt) {
    this.rise = Math.min(1, this.rise + (dt * 1000) / RISE_MS);
    this.swell -= dt;
    this.hand.step(dt);
    if (this.rise < 1) return;
    slices(dt, h => {
      this.v += (Math.min(FASTEST, (this.bank - this.alt) * 5) - this.v) * 8 * h;
      this.alt = Math.min(TOP, this.alt + this.v * h);
    });
  }
  // 0 while he flies, 1 when he has arrived under the Moon.
  get arrived() { return smooth(clamp((this.alt - NEAR_MOON) / (READY - NEAR_MOON), 0, 1)); }
}

// High up the night begins, the Moon wakes and grows, and both come close enough for a tickle.
function moveIn(g, show, alt) {
  const { moon, bus, cam } = g;
  g.backdrop.night = clamp((alt - 1200) / 1000, 0, 1);
  if (alt > 1400 && !show.awake) { show.awake = true; moon.mood('open', 'smile', 0); }
  if (show.awake) moon.lookAt({ x: bus.x + cam.x, y: bus.y + cam.y });
  if (alt > NEAR_MOON) show.between('whirl', 'tickle', smooth(clamp((alt - NEAR_MOON) / (READY - NEAR_MOON), 0, 1)));
}
function placeTub(g, show, ride) {
  const { L, t, bus } = g, up = smooth(ride.rise), k = ride.arrived;
  const bob = Math.sin(t * 2.4) * 14 * (ride.v < 60 ? 1 : 0.4) * ride.rise * (1 - k * 0.6);
  const y = lerp(lerp(L.floor - 44 * L.s, L.climb.y, up), L.tickle.y, k) + bob + ride.hand.x * (1 - k);
  show.tubAt(L.whirl.x + Math.sin(t * 1.7) * 8 * ride.rise, Math.max(y, L.climb.y - 90), lerp(L.s, L.scale, up));
  bus.rot.to = Math.sin(t * 1.9) * 4;
}

// Something enormous comes out of the drain first, past everybody, and away.
async function shootOut(g, giant) {
  const { kit, L } = g, el = g.moonLayer.find('.behind').appendChild(g.child('bubbles')), way = kit.pick([-1, 1]);
  el.innerHTML = giant.art();
  kit.sfx('slide', { pitch: 0.6 });
  kit.sfx('boing', { pitch: 0.5 });
  await kit.tween(1000, k => {
    const size = 0.35 + 0.75 * Math.min(1, k * 2.4), up = Math.sin(Math.min(1, k * 1.08) * Math.PI * 0.5);
    place(el, { x: L.whirl.x + way * 330 * k, y: L.floor - 40 - (L.floor + 420) * up, rot: way * 400 * k, sx: size, sy: size });
  }, 'linear');
  el.remove();
}
