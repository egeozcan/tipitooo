// The washing: every garment, from the moment it rides in on the rope until a goat has it between its teeth.
// state: hung | held | fly | horn | mouth | gone. loose: its pegs have pinged off.
import { pegX } from './cloth.js';
import { GARMENT_DROP } from './layout.js';
import { clamp, distance, lerp, paintFront } from './shapes.js';
import { Spring } from './spring.js';
import { LINES } from './talk.js';

export const TUG = 60; // a pull shorter than this only bounces
export const TWANG_RADIUS = 110; // this close to a goat the pegs ping off
const TOP = -GARMENT_DROP;
const DEG = 180 / Math.PI;

export function createWashing(world) {
  const { kit, cloth, rope, flock, sound, talk } = world;
  let pieces = [];
  let count = 0;

  const slotOf = piece => world.layout.slots[piece.of][piece.n];
  const markup = piece => `<g class="cloth"><g class="cut">${cloth.garment(piece)}</g></g><g class="pegs">${cloth.peg(-pegX(piece.kind), TOP)}${cloth.peg(pegX(piece.kind), TOP)}</g>`;

  // --- making and hanging ---
  function hang(list) {
    return list.map((look, n) => {
      const piece = {
        ...look, id: count++, n, of: list.length, state: 'hung', loose: false, tug: null, misses: 0, declined: 0, creaked: 0,
        swing: 0, spin: 0, lean: 0, stretch: new Spring(1, 30, 0.75), finger: null,
      };
      piece.sprite = kit.stage.add(markup(piece), { x: -400, y: 250 });
      piece.ctl = kit.drag(piece.sprite, {
        hit: 82, keep: true, lift: 1.1,
        targets: () => (piece.state === 'held' && pulled(piece) ? world.herd.zones(piece) : []),
        onGrab: () => grab(piece),
        onMove: finger => {
          piece.finger = finger;
          // Not only once a frame: on a slow tablet a whole flick fits between two frames.
          if (piece.state === 'held' && !piece.loose) stretchRope(piece, 0);
        },
        // Only touched: it hangs again at once, so that the hint hand can show this very garment.
        onEnd: () => {
          if (pulled(piece)) return;
          letGo(piece);
          world.herd.help.tapped(piece);
        },
        onDrop: target => { drop(piece, target.goat); return true; },
        onMiss: () => letGo(piece),
      });
      [piece.r, piece.s] = slotOf(piece);
      piece.home = () => hungPlace(piece);
      pieces.push(piece);
      rideIn(piece);
      return piece;
    });
  }

  async function rideIn(piece) {
    // Looked up again every time: the screen may turn on the way.
    const goal = () => slotOf(piece)[1];
    const slideTo = s => {
      piece.s = s;
      if (piece.tug) rope.slide(piece.tug, s);
    };
    piece.s = 0.015;
    piece.sprite.set({ opacity: 0 });
    // The furthest garment sets off first, like a train.
    await kit.wait((piece.of - 1 - piece.n) * 90);
    piece.sprite.set({ opacity: 1 });
    kit.sfx('click', { vol: 0.7 });
    piece.spin -= 5;
    await kit.tween(520, k => {
      slideTo(lerp(0.015, goal(), k));
      if (k >= 1) piece.arrived = true; // from here on it only swings a little too far and back
    }, 'back');
  }

  // The only way to switch a garment on or off: the kit swallows touches on a sprite whose handlers are off.
  function arm(piece, on) {
    piece.ctl.enabled = on;
    piece.sprite.el.setAttribute('pointer-events', on ? 'auto' : 'none');
  }

  // --- in the hand ---
  const pull = piece => (piece.tug ? Math.hypot(piece.tug.x, piece.tug.y) : 0);
  const pulled = piece => piece.loose || pull(piece) >= TUG;

  function grab(piece) {
    piece.state = 'held';
    piece.finger = null;
    piece.creaked = 0;
    piece.stretch.kick(3);
    if (piece.tug) piece.tug.held = true;
    kit.sfx('rustle');
    talk.lightest(LINES.name(piece));
    world.herd.lookUp(piece);
  }

  // The pegs' place on a garment that leans.
  const pegPoint = ({ x, y, rot, scale }) => {
    const a = rot / DEG;
    return { x: x - Math.sin(a) * TOP * scale, y: y + Math.cos(a) * TOP * scale };
  };

  function stretchRope(piece, dt) {
    const { sprite } = piece;
    piece.tug ||= rope.pull(piece.r, piece.s, { half: pegX(piece.kind), held: true });
    piece.tug.held = true;
    const { tug } = piece;
    const rest = rope.at(piece.r, piece.s, tug);
    const p = pegPoint(sprite);
    tug.x = p.x - rest.x;
    tug.y = p.y - rest.y;
    const L = pull(piece);
    const lean = L < 30 ? 0 : -Math.atan2(tug.x, Math.abs(tug.y) + 60) * DEG * 0.55;
    piece.lean = lerp(piece.lean, lean, Math.min(1, dt * 0.014));
    piece.stretch.goal = 1 + 0.3 * Math.min(1, L / 320);
    sprite.set({ rot: piece.lean });
    if (Math.floor(L / 45) > piece.creaked) sound.creak(L);
    piece.creaked = Math.floor(L / 45);
    if (L >= TUG && world.herd.isNear(piece)) twang(piece, false);
  }

  function dangle(piece, dt) {
    const { sprite } = piece;
    const vx = (sprite.x - (piece.lastX ?? sprite.x)) / Math.max(dt, 1);
    piece.lastX = sprite.x;
    piece.lean = lerp(piece.lean, clamp(vx * 28, -35, 35), Math.min(1, dt * 0.012));
    piece.stretch.goal = 1;
    sprite.set({ rot: piece.lean });
  }

  // --- TWANG ---
  // staysOn: the garment rides back up with the rope; otherwise its pegs ping off.
  function twang(piece, staysOn) {
    const L = pull(piece);
    const { tug } = piece;
    if (staysOn) rope.release(tug, 'laden');
    else {
      rope.release(tug, 'free', 170);
      piece.tug = null;
      piece.loose = true;
      showPegs(piece, false);
      pingPegs(piece);
      piece.stretch.kick(-14);
    }
    sound.twang(L);
    flock.launch(L, piece.s, staysOn ? 105 : 65);
    ringTheOthers(piece);
    world.herd.duck();
    for (const other of pieces) if (other !== piece && other.state === 'hung') other.spin += (other.s < piece.s ? -1 : 1) * clamp(L / 60, 2, 7);
  }

  function ringTheOthers(piece) {
    pieces.filter(p => p !== piece && p.state === 'hung').sort((a, b) => a.sprite.x - b.sprite.x)
      .forEach((p, i) => sound.rung(i, 90 + i * 60));
  }

  function pingPegs(piece) {
    const at = pegPoint(piece.sprite);
    for (const side of [-1, 1]) {
      const peg = kit.stage.add(cloth.peg(), { x: at.x + side * pegX(piece.kind), y: at.y, layer: 'front' });
      peg.el.setAttribute('pointer-events', 'none');
      const from = { x: peg.x, y: peg.y };
      const vx = side * kit.rand(220, 380), vy = -kit.rand(500, 700);
      kit.tween(900, k => {
        const t = k * 0.9;
        peg.set({ x: from.x + vx * t, y: from.y + vy * t + 1100 * t * t, rot: side * 900 * k, opacity: Math.min(1, 4 - 4 * k) });
      }, 'linear').then(() => peg.remove());
    }
  }

  const showPegs = (piece, on) => piece.sprite.find('.pegs').setAttribute('display', on ? 'inline' : 'none');

  // --- letting go ---
  function letGo(piece) {
    if (piece.state !== 'held') return;
    world.herd.relax();
    if (pulled(piece)) world.herd.decline(piece);
    if (piece.loose) return flyHome(piece);
    piece.state = 'hung';
    if (pull(piece) >= TUG) twang(piece, true);
    else if (piece.tug) rope.release(piece.tug, 'laden');
    piece.stretch.goal = 1;
  }

  function drop(piece, goat) {
    if (piece.state !== 'held') return;
    talk.understood();
    if (!piece.loose) twang(piece, false);
    world.herd.relax();
    world.herd.offer(goat, piece);
  }

  const hungPlace = piece => {
    const p = rope.at(piece.r, piece.s);
    return { x: p.x, y: p.y + GARMENT_DROP };
  };

  // A loose garment flips through the air and back onto its pegs. It can be caught on the way.
  async function flyHome(piece, { from = piece.sprite, spin = 1 } = {}) {
    piece.state = 'fly';
    piece.loose = true;
    piece.stretch.goal = 1;
    arm(piece, true);
    const trip = (piece.trip = {});
    const start = { x: from.x, y: from.y };
    const turn = piece.sprite.rot, size = piece.sprite.scale;
    const way = start.x < hungPlace(piece).x ? 1 : -1;
    piece.sprite.set({ opacity: 1 });
    kit.sfx('boing', { vol: 0.5, pitch: 1.2 });
    await kit.tween(440, k => {
      if (piece.trip !== trip || piece.state !== 'fly') return;
      const to = hungPlace(piece);
      piece.sprite.set({ x: lerp(start.x, to.x, k), y: lerp(start.y, to.y, k) - 60 * Math.sin(Math.PI * k), rot: lerp(turn, way * 360 * spin, k), scale: lerp(size, 1, k) });
    }, 'out');
    if (piece.trip !== trip || piece.state !== 'fly') return;
    clickOn(piece);
  }

  function clickOn(piece) {
    piece.state = 'hung';
    piece.loose = false;
    piece.lastX = undefined;
    piece.sprite.set({ rot: 0, scale: 1 });
    piece.lean = 0;
    showPegs(piece, true);
    piece.tug = rope.pull(piece.r, piece.s, { y: 34, half: pegX(piece.kind) });
    piece.stretch.kick(5);
    kit.sfx('click');
    kit.after(90, () => kit.sfx('click', { pitch: 1.2 }));
  }

  // --- every frame ---
  function sway(piece, dt, t) {
    const own = piece.tug;
    if (own) own.owner = piece;
    if (own && Math.hypot(own.x, own.y) < 1 && Math.hypot(own.vx, own.vy) < 8) {
      rope.drop(own);
      piece.tug = null;
    }
    const w = pegX(piece.kind) / rope.length(piece.r);
    const a = rope.at(piece.r, piece.s - w), b = rope.at(piece.r, piece.s + w);
    const tilt = Math.atan2(b.y - a.y, b.x - a.x) * DEG * 0.5;
    for (let left = dt; left > 0; left -= 8) {
      const h = Math.min(8, left) / 1000;
      piece.spin += (-50 * piece.swing - 3.4 * piece.spin) * h;
      piece.swing += piece.spin * h;
    }
    piece.lean = lerp(piece.lean, 0, Math.min(1, dt * 0.01));
    if (piece.wind === undefined) piece.wind = kit.rand(0, 6);
    const breeze = 1.6 * Math.sin(t / 900 + piece.wind);
    const rot = clamp(tilt + piece.swing * DEG + piece.lean + breeze, -65, 65);
    const p = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    piece.sprite.set({ x: p.x + Math.sin(rot / DEG) * TOP, y: p.y - Math.cos(rot / DEG) * TOP, rot });
  }

  function step(dt, t) {
    for (const piece of pieces) {
      if (piece.state === 'held' && !piece.sprite.dragging) letGo(piece);
      if (piece.state === 'held') {
        world.herd.watch(piece);
        if (piece.loose) dangle(piece, dt);
        else stretchRope(piece, dt);
      } else if (piece.state === 'hung') sway(piece, dt, t);
      if (piece.state === 'gone' || piece.squeezed) continue;
      const k = clamp(piece.stretch.step(dt), 0.6, 1.6);
      piece.sprite.find('.cloth').setAttribute('transform', `translate(0 ${TOP}) scale(${(1 / Math.sqrt(k)).toFixed(3)} ${k.toFixed(3)}) translate(0 ${-TOP})`);
    }
  }

  // --- round 3: the colour runs, the pattern stays ---
  function redye(piece, dye) {
    piece.dye = dye;
    const { sprite } = piece;
    if (piece.state === 'gone' || piece.state === 'mouth') return;
    const id = `laundry-goats-dip-${piece.id}`;
    sprite.find('.cloth').insertAdjacentHTML('beforeend', `<clipPath id="${id}"><path/></clipPath><g class="cut" clip-path="url(#${id})">${cloth.garment(piece)}</g>`);
    const window_ = sprite.find(`#${id} path`);
    piece.spin += 3;
    piece.stretch.kick(6);
    kit.tween(320, k => window_.setAttribute('d', paintFront({ edge: lerp(-130, 130, k), lo: -120, hi: 120, axis: 'y', phase: k * 6 }).cover), 'linear')
      .then(() => { sprite.find('.cloth').innerHTML = `<g class="cut">${cloth.garment(piece)}</g>`; });
  }

  return {
    hang, step, flyHome, arm, redye, twang,
    get pieces() { return pieces; },
    get held() { return pieces.find(p => p.state === 'held') || null; },
    // Everything of this pattern that no goat has swallowed yet.
    left: pattern => pieces.filter(p => p.state !== 'gone' && (!pattern || p.pattern === pattern)),
    gone(piece) {
      piece.state = 'gone';
      piece.sprite.remove();
      pieces = pieces.filter(p => p !== piece);
    },
    gust(strength) { pieces.forEach(p => { if (p.state === 'hung') p.spin += kit.rand(0.6, 1.2) * strength; }); },
    layout() {
      for (const piece of pieces) {
        [piece.r, piece.s] = slotOf(piece);
        piece.tug = null;
      }
    },
    distanceTo: (piece, zone) => Math.min(distance(piece.sprite, zone), piece.finger ? distance(piece.finger, zone) : Infinity),
  };
}
