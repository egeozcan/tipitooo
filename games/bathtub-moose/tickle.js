// Tickle the Moon's chin, and his laugh throws the passengers onto his head one by one.
import { LINES } from './lines.js';
import { clamp } from './rig.js';
import { lerp } from './layout.js';

const CONTACT = 45, RUB = 60, AGAIN = 900, TICKLE = 100;
const ORDER = [0, 2, 1]; // the capped antler last, so somebody tall can always reach his chin
const NOTES = ['C6', 'E6', 'G6'];

export async function tickle(g, show) {
  const { kit, bus, moon } = g;
  const s = { state: 'hover', n: 0, lift: 0, rub: 0, on: false, since: 0 };
  show.riders = [];
  bus.gaze = () => moon.center();
  g.guests.forEach(guest => { guest.stance('up'); guest.feel('smile'); });

  const onDisc = p => Math.hypot(p.x - moon.x, p.y - moon.y) < moon.r + 40;
  const laughNow = () => { if (s.state === 'hover' || s.state === 'squirming') laugh(); };
  const squirm = async () => {
    if (s.state !== 'hover') return;
    s.state = 'squirming';
    kit.sfx('giggle', { pitch: 0.9, vol: 0.6 });
    const from = s.lift;
    await kit.tween(250, k => { s.lift = lerp(from, CONTACT + 10, k); }, 'in');
    laughNow();
  };
  g.finger.use({
    grab: p => { s.on = onDisc(p); s.rub = 0; s.since = g.now; if (s.on && s.state === 'hover') moon.mood('open', 'tight', 500); },
    drag: (p, d) => {
      if (s.state !== 'hover') return;
      if (onDisc(p)) { s.on = true; s.rub += Math.hypot(d.x, d.y); }
      s.lift = clamp(s.lift + d.y, -14, CONTACT);
      moon.lookAt(p);
      if (s.lift >= CONTACT) laughNow();
      else if (s.rub > RUB) squirm();
    },
    release: () => { if (s.on) squirm(); s.on = false; }, // whatever a finger does on him tickles
  });

  await new Promise(resolve => {
    Object.assign(g.beat, {
      touch: pt => { if (!onDisc(pt)) return false; moon.touch(pt); return true; },
      flow: () => 220, rumble: () => 0.05,
      advice: () => (s.n < ORDER.length ? LINES.tickle : null),
      gain: () => (s.n + (s.state === 'hover' ? 0 : 1)) * TICKLE,
      next: () => (s.state === 'hover' ? { path: [moon.center(), { x: moon.x, y: moon.y + 110 }] } : null),
      tick: dt => {
        if (s.state === 'hover') {
          if (!g.finger.on) s.lift += (0 - s.lift) * Math.min(1, dt * 6);
          if (g.finger.on && s.on && g.now - s.since > AGAIN) squirm();
        }
        show.lift += (s.lift - show.lift) * Math.min(1, dt * 26);
        fountainScene(g, show, dt, g.L.tickle.y);
        if (s.state === 'done') resolve();
      },
    });
  });

  async function laugh() {
    s.state = 'laughing';
    const who = ORDER[s.n], start = s.lift;
    moon.mood('happy', 'laugh', 1150);
    moon.springs.squash.kick(-4);
    moon.springs.tilt.kick(kit.pick([-70, 70]));
    kit.sfx('giggle', { pitch: 0.6 });
    kit.after(330, () => kit.sfx('giggle', { pitch: 0.7, vol: 0.8 }));
    kit.sfx('hum', { pitch: 0.8 });
    bus.squash.kick(-3);
    bus.mood('happy', 'laugh', 1000);
    show.column.bulge.kick(6);
    g.spray.burst(bus.x, bus.y - 40, 8, { up: 460, spread: 320 });
    kit.puff(moon.x, moon.y + moon.r, { n: 6, color: '#FFE08A' });
    kit.after(120, () => throwUp(who));
    await kit.tween(AGAIN + 150, k => {
      const bounce = g.L.tickle.bounce;
      s.lift = lerp(start, 0, Math.min(1, k * 2.4)) - Math.abs(Math.sin(k * Math.PI * 3)) * bounce * (1 - k);
    }, 'linear');
    s.since = g.now;
    s.lift = 0;
    s.n++;
    // Decided here and not in the next frame: a rubbing finger may come in between and tickle a fourth time.
    s.state = s.n < ORDER.length ? 'hover' : 'done';
    if (s.state === 'hover') moon.mood('open', 'smile', 0);
  }

  // One passenger somersaults onto his head, beside the plug.
  async function throwUp(i) {
    const seat = bus.seatWorld(i), guest = bus.stand(i), n = show.riders.length, side = [-105, -40, 120][i] * (g.L.portrait ? 0.8 : 1);
    guest.at = { x: seat.x + g.cam.x, y: seat.y + g.cam.y, scale: seat.scale, rot: seat.rot };
    show.riders.push(guest);
    show.crowd.append(guest.el);
    guest.feel('happy');
    bus.bendAntler(i, 1.6);
    g.voice.chat(LINES.upGoes(guest.kind));
    await guest.leap(() => show.perch(n), 620, 130, { spin: side < 0 ? -360 : 360, side });
    guest.place = 'moon';
    guest.springs.squash.kick(-5);
    moon.springs.squash.kick(-2.5);
    kit.note(NOTES[i], { type: 'marimba', ms: 420, vol: 0.7 });
    kit.sfx('drop');
  }
}

// The tub dancing on its fountain with the Moon above it: the last two scenes share this.
export function fountainScene(g, show, dt, tubY) {
  const { bus, t } = g;
  show.drawCamera();
  show.drawMoon(dt);
  show.tubAt(g.L.whirl.x + Math.sin(t * 1.7) * 8, tubY + Math.sin(t * 2.4) * 6, g.L.scale);
  bus.rot.to = Math.sin(t * 1.9) * 3;
  show.column.draw(dt, 1, 60);
  show.heavens.tick(show.alt, dt, g.L.tickle.y);
  show.riders.forEach((guest, i) => { if (guest.place === 'moon') guest.pose(show.perch(i), dt, t); });
}
