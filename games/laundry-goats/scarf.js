// Round 4: one very long scarf with a pattern at each end and a pompom in the middle.
// First each end goes to its goat; then the pompom is pulled like a slingshot, with two goats for elastic.
import { Ribbon, ribbonSvg } from './ribbon.js';
import { clamp, distance, lerp, lerpPoint, softPoints } from './shapes.js';
import { Spring } from './spring.js';
import { LINES } from './talk.js';
import { TUG } from './washing.js';

const WIDTH = 84;
const FAR_ENOUGH = 110; // a pull that lets the goats fly
const MIH_BITES = 200; // this close Mih opens her mouth for the pompom, and takes it
const DEG = 180 / Math.PI;

export function createScarf(world, { dyes }) {
  const { kit, cloth, rope, herd, flock, sound, talk } = world;
  const [meh, muh, mih] = ['meh', 'muh', 'mih'].map(herd.get);
  const owners = kit.shuffle([meh, muh]);
  const place = () => world.layout.scarf;
  let phase = 'hanging'; // hanging | tight | flying | done
  herd.help.forget();
  let ride = 0;
  let tugs = 0;
  let finish;
  const finished = new Promise(resolve => { finish = resolve; });

  const art = kit.stage.add(`<g pointer-events="none">${ribbonSvg('half-0')}${ribbonSvg('half-1')}
    <g class="fringe-0">${fringe(dyes[0])}</g><g class="fringe-1">${fringe(dyes[1])}</g>
    <g class="pegs"><g class="peg">${cloth.peg()}</g><g class="peg">${cloth.peg()}</g></g><g class="pompom">${pompomArt()}</g></g>`);

  const ends = owners.map((goat, i) => {
    const end = {
      i, goat, pattern: goat.pattern, dye: dyes[i], state: 'free', misses: 0, declined: 0, creaked: 0,
      sprite: { x: 0, y: 0 }, // where the end is drawn; its handle is what the finger holds
      swing: new Spring(0, 9, 0.88), tug: null, finger: null, toHand: 0,
      ribbon: new Ribbon(cloth, art.find(`.half-${i}`), { count: 22 }).wear(goat.pattern, dyes[i]),
      fringe: art.find(`.fringe-${i}`), peg: art.findAll('.peg')[i],
    };
    end.handle = makeHandle(90, {
      targets: () => (pulled(end) ? herd.zones(end) : []),
      onGrab: () => grabEnd(end),
      onMove: p => {
        end.finger = p;
        if (end.state === 'held') pullEnd(end, 0); // a quick flick can fit between two frames
      },
      onEnd: () => {
        if (pulled(end)) return;
        letEndGo(end);
        herd.help.tapped(end);
      },
      onDrop: zone => { giveEnd(end, zone.goat); return true; },
      onMiss: () => {
        const far = pulled(end);
        letEndGo(end);
        if (far) herd.decline(end);
      },
    });
    return end;
  });

  const pompom = { sprite: { x: 0, y: 0 }, state: 'free', x: new Spring(0, 20, 0.7), y: new Spring(0, 20, 0.7), tug: null, finger: null, toHand: 0, creaked: 0, size: 1 };
  pompom.handle = makeHandle(95, {
    targets: () => [{ ...pompom.sprite, r: 9000 }],
    onGrab: grabPompom,
    onMove: p => {
      pompom.finger = p;
      if (pompom.state === 'held') pullPompom(0);
    },
    onEnd: () => letPompomGo(),
    onDrop: () => true,
  });

  // An invisible sprite that carries the touches: a circle at the thing itself and a wide stroke along its cloth.
  // No pointer-events on the stroke: it has to take them from the sprite, or arm() could not switch it off.
  function makeHandle(hit, options) {
    const sprite = kit.stage.add('<path class="grip" fill="none" stroke="transparent" stroke-width="110" stroke-linecap="round"/>');
    const ctl = kit.drag(sprite, { hit, keep: true, lift: 1, ...options });
    return { sprite, ctl, grip: sprite.find('.grip') };
  }

  function arm(thing, on) {
    thing.handle.ctl.enabled = on;
    thing.handle.sprite.el.setAttribute('pointer-events', on ? 'auto' : 'none');
  }

  function fringe(dye) {
    const strands = [-32, -16, 0, 16, 32].map((x, i) => `M${x} -4Q${x + (i % 2 ? 5 : -5)} 14 ${x + (i % 2 ? -2 : 2)} ${30 + (i % 2) * 6}`).join('');
    return `<path d="${strands}" fill="none" stroke="${cloth.deep(dye)}" stroke-width="11" stroke-linecap="round"/>`;
  }

  function pompomArt() {
    const { art: draw, stage } = kit;
    const fluff = draw.leafy(66, 13);
    stage.defs(`<clipPath id="laundry-goats-pompom"><path d="${fluff}"/></clipPath>`);
    // Spots are smaller here: one big one would look like a flower.
    const { x, y, scale } = { stripy: { x: 0, y: -14 }, spotty: { x: -23, y: -19, scale: 0.6 }, starry: { x: -44, y: -38 }, checky: { x: -36, y: -36 } }[mih.pattern];
    return `<path d="${fluff}" fill="${cloth.fabric(mih.pattern, dyes[2], { x, y, scale })}" stroke="${cloth.deep(dyes[2])}" stroke-width="7" stroke-linejoin="round"/>
      <g clip-path="url(#laundry-goats-pompom)"><circle cx="16" cy="18" r="78" fill="none" stroke="${kit.color.ink.base}" stroke-width="36" opacity=".14" transform="translate(-18 -20)"/><ellipse cx="-26" cy="-32" rx="22" ry="14" fill="#fff" opacity=".6" transform="rotate(-38 -26 -32)"/></g>`;
  }

  // --- where things hang ---
  const overAt = i => lerp(0.02 + i * 0.05, place().over[i], ride);
  const over = i => rope.at(place().rope, overAt(i));
  const restOver = i => rope.resting(place().rope, overAt(i));
  const hangFrom = i => ({ x: place().ends[i].x - rope.resting(place().rope, place().over[i]).x, y: place().ends[i].y - rope.resting(place().rope, place().over[i]).y });
  const middle = points => ({ x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 });
  const pompomDrop = () => place().pompom.y - middle([restOver(0), restOver(1)]).y;
  const pompomHome = () => {
    if (phase === 'tight') return world.layout.tight.pompom;
    const m = middle([over(0), over(1)]);
    return { x: m.x, y: m.y + pompomDrop() };
  };
  const pulled = end => end.tug && Math.hypot(end.tug.x, end.tug.y) >= TUG;

  function creak(thing, L) {
    if (Math.floor(L / 45) > thing.creaked) sound.creak(L);
    thing.creaked = Math.floor(L / 45);
  }

  // The thing itself flies into the hand if it was grabbed by its cloth.
  function follow(thing, dt) {
    thing.toHand = Math.min(1, thing.toHand + dt / 150);
    const { sprite } = thing.handle;
    Object.assign(thing.sprite, lerpPoint(sprite, thing.finger || sprite, thing.toHand));
  }

  // --- the ends ---
  function grabEnd(end) {
    ride = 1;
    Object.assign(end, { state: 'held', finger: null, toHand: 0, creaked: 0 });
    kit.sfx('rustle');
    talk.lightest(LINES.word(end.pattern));
    world.holding = end.sprite;
    herd.lookUp(end);
  }

  function pullEnd(end, dt) {
    follow(end, dt);
    end.tug ||= rope.pull(place().rope, place().over[end.i], { held: true, half: 30 });
    end.tug.held = true;
    const home = place().ends[end.i];
    end.tug.x = end.sprite.x - home.x;
    end.tug.y = end.sprite.y - home.y;
    creak(end, Math.hypot(end.tug.x, end.tug.y));
    herd.watch(end);
  }

  function twang(thing, L, s) {
    if (thing.tug) rope.release(thing.tug, 'free', 170);
    thing.tug = null;
    sound.twang(L);
    flock.launch(L, s, 65);
    herd.duck();
  }

  function letEndGo(end) {
    if (end.state !== 'held') return;
    end.state = 'free';
    world.holding = null;
    herd.relax();
    const { tug } = end;
    if (!tug) return;
    const L = Math.hypot(tug.x, tug.y);
    rope.release(tug, 'laden');
    end.tug = null;
    end.swing.kick(260);
    if (L < TUG) return;
    sound.twang(L);
    flock.launch(L, place().over[end.i], 105);
  }

  function giveEnd(end, goat) {
    if (end.state !== 'held') return;
    talk.understood();
    herd.relax();
    world.holding = null;
    if (goat.busy) {
      // Its mouth is full already.
      herd.refuse(goat, end, false, () => letEndGo(end));
      return;
    }
    const L = end.tug ? Math.hypot(end.tug.x, end.tug.y) : 0;
    end.state = 'teeth';
    end.holder = goat;
    arm(end, false);
    twang(end, L, place().over[end.i]);
    goat.busy = 'holding';
    goat.gape(true);
    goat.shoot(() => end.sprite, 90).then(() => holdTight(end, goat));
  }

  async function holdTight(end, goat) {
    end.gripped = true;
    goat.gape(false);
    goat.pose.mouth.goal = 0.12;
    goat.chewing = false;
    kit.sfx('chomp');
    if (goat !== end.goat) return spitOut(end, goat);
    talk.light(LINES.word(end.pattern));
    goat.shimmer();
    goat.pose.sx.kick(3);
    goat.reach(() => holdPoint(goat), { speed: 12 });
    kit.after(260, () => goat.call({ long: 0.6 }));
    if (ends.every(e => e.state === 'teeth' && e.holder === e.goat)) pullTight();
  }

  const holdPoint = goat => (phase === 'tight'
    ? world.layout.tight.mouths[goat === meh ? 0 : 1]
    : { x: world.zoneOf(goat.kind).x, y: world.zoneOf(goat.kind).y - 60 });

  async function spitOut(end, goat) {
    goat.rest();
    await herd.upset(goat, end, async () => {
      end.state = 'free';
      end.gripped = false;
      end.holder = null;
      end.flying = { ...end.sprite, k: 0 };
      arm(end, true);
      kit.sfx('whoosh', { vol: 0.5 });
    });
    goat.busy = null;
    goat.rest();
  }

  // Free ends beg: they swing out and wobble while the pompom hangs still.
  function beg(strength = 420) {
    for (const end of ends) if (end.state === 'free') end.swing.kick((end.i ? 1 : -1) * strength);
  }

  function stretchForEnds() {
    beg(700);
    for (const end of ends) {
      const { goat } = end;
      if (end.state !== 'free' || goat.busy || goat === herd.help.goat) continue;
      goat.reach(() => ({ x: end.sprite.x, y: end.sprite.y + 60 }), { part: 0.6, speed: 10 });
      goat.gape(true);
      kit.after(1000, () => {
        if (goat.busy || goat === herd.help.goat) return;
        goat.gape(false);
        goat.rest();
      });
    }
  }

  // --- the pompom ---
  function grabPompom() {
    ride = 1;
    Object.assign(pompom, { state: 'held', finger: null, toHand: 0, creaked: 0 });
    kit.sfx('squeak', { pitch: 0.8 });
    world.holding = pompom.sprite;
  }

  function pullPompom(dt) {
    follow(pompom, dt);
    pompom.x.jump(pompom.sprite.x);
    pompom.y.jump(pompom.sprite.y);
    if (phase === 'tight') return slingshot();
    const { over: [a, b], rope: r } = place();
    pompom.tug ||= rope.pull(r, (a + b) / 2, { held: true, half: ((b - a) / 2) * rope.length(r) });
    pompom.tug.held = true;
    const rest = middle([restOver(0), restOver(1)]);
    pompom.tug.x = pompom.sprite.x - rest.x;
    pompom.tug.y = pompom.sprite.y - rest.y - pompomDrop();
    creak(pompom, Math.hypot(pompom.tug.x, pompom.tug.y));
    const wants = !mih.busy && distance(pompom.sprite, world.zoneOf('mih')) < MIH_BITES;
    mih.gape(wants);
    if (wants) mih.reach(() => pompom.sprite, { part: 0.6 });
    else if (!mih.busy) mih.rest();
  }

  function letPompomGo() {
    if (pompom.state !== 'held') return;
    pompom.state = 'free';
    world.holding = null;
    if (phase === 'tight') return letFly();
    const { tug } = pompom;
    pompom.tug = null;
    if (!tug) return;
    const L = Math.hypot(tug.x, tug.y);
    mih.gape(false);
    if (L >= TUG && !mih.busy && distance(pompom.sprite, world.zoneOf('mih')) < MIH_BITES) return chewingGum(tug, L);
    rope.release(tug, 'laden');
    if (!mih.busy) mih.rest();
    if (L < TUG) return;
    sound.twang(L);
    flock.launch(L, 0.5, 105);
    stretchForEnds();
  }

  // Mih bites, up it goes, and her neck goes with it until it pings out of her teeth.
  async function chewingGum(tug, L) {
    mih.busy = 'holding';
    arm(pompom, false);
    await mih.shoot(() => pompom.sprite, 80);
    kit.sfx('chomp');
    mih.pose.wide.goal = 1.3;
    const bite = { x: tug.x, y: tug.y };
    kit.sfx('slide', { pitch: 1.3 });
    await kit.tween(620, k => {
      tug.x = bite.x * (1 - 0.8 * k);
      tug.y = bite.y * (1 - 0.8 * k);
    }, 'inOut');
    rope.release(tug, 'free');
    sound.twang(L);
    flock.launch(Math.max(L, 170), 0.5, 65);
    kit.sfx('pop');
    mih.rest(24);
    mih.pose.wide.goal = 1;
    mih.call();
    arm(pompom, true);
    talk.light(LINES.tooEarly);
    stretchForEnds();
    await kit.wait(500);
    mih.busy = null;
  }

  // --- both ends are held ---
  function pullTight() {
    phase = 'tight';
    kit.sfx('click');
    kit.after(80, () => kit.sfx('click', { pitch: 1.2 }));
    for (const end of ends) flyingPeg(over(end.i));
    art.find('.pegs').setAttribute('display', 'none');
    rope.pluck(place().rope, 0.5, 90);
    sound.twang(200);
    flock.launch(170, 0.5, 65);
    pompom.y.kick(-500);
    mih.reach(() => ({ x: pompom.sprite.x, y: pompom.sprite.y + 190 }), { part: 0.5, speed: 8 });
    talk.instruct(LINES.pompom, { after: 500, stillToDo: () => phase === 'tight' });
  }

  function flyingPeg(at) {
    const peg = kit.stage.add(cloth.peg(), { ...at, layer: 'front' });
    peg.el.setAttribute('pointer-events', 'none');
    const dx = kit.rand(-160, 160);
    kit.tween(800, k => peg.set({ x: at.x + dx * k, y: at.y - 420 * k + 900 * k * k, rot: 800 * k, opacity: Math.min(1, 4 - 4 * k) }), 'linear').then(() => peg.remove());
  }

  // The goats are dragged along on braced hooves.
  function slingshot() {
    const home = world.layout.tight.pompom;
    const L = distance(pompom.sprite, home);
    creak(pompom, L);
    for (const goat of [meh, muh]) {
      goat.off.x = goat.home.facing * Math.min(90, L / 4);
      goat.pose.tilt.goal = -goat.home.facing * Math.min(9, L / 22);
      goat.pose.wide.goal = 1 + Math.min(0.35, L / 600);
      goat.pose.lid.goal = Math.max(0, goat.baseLid - L / 500);
    }
    for (const goat of [meh, muh]) goat.gait = { amp: L > 60 ? 4 : 0, hz: 11, phase: goat.gait.phase };
  }

  function letFly() {
    const L = distance(pompom.sprite, world.layout.tight.pompom);
    tugs++;
    if (L >= FAR_ENOUGH || tugs >= 3) return catapult();
    kit.sfx('boing');
    for (const goat of [meh, muh]) {
      kit.tween(260, k => { goat.off.x *= 1 - k; }, 'out');
      goat.pose.tilt.goal = 0;
      goat.pose.wide.goal = 1;
      goat.pose.lid.goal = goat.baseLid;
      goat.gait.amp = 0;
    }
  }

  async function catapult() {
    phase = 'flying';
    talk.understood();
    arm(pompom, false);
    sound.twang(420);
    kit.sfx('whoosh');
    kit.sfx('slide', { pitch: 1.2 });
    flock.shootAll(60);
    flingPompom();
    await Promise.all([hurl(meh), hurl(muh)]);
    bonk();
    await kit.wait(880);
    const apart = part();
    await kit.wait(260);
    await Promise.all([dropPompom(), apart]);
    finish();
  }

  // One goat flies nose first to the bonk point, swallowing its half on the way.
  function hurl(goat) {
    const { bonk: goal } = world.layout;
    const dir = goat.home.facing;
    const { head, big } = goat.build;
    const from = { x: goat.off.x, lift: goat.pose.lift.value };
    const x = goal.x - dir * (head.x + 7 + 44 * big) * goat.size - goat.home.x;
    const lift = (goat.home.y - goal.y) / goat.size + head.y + 36 * big;
    goat.rest(30);
    goat.gait.amp = 0;
    goat.pose.tilt.goal = 12 * dir;
    goat.splay = 0.7;
    return kit.tween(350, k => {
      goat.off.x = lerp(from.x, x, k);
      goat.pose.lift.jump(lerp(from.lift, Math.max(0, lift), Math.min(1, k * 1.4)));
    }, 'in');
  }

  // It hangs in the air for as long as the two goats are dizzy.
  async function flingPompom() {
    const start = { ...pompom.sprite };
    pompom.state = 'thrown';
    mih.rest();
    mih.pose.sy.goal = 0.86;
    await kit.tween(420, k => Object.assign(pompom.sprite, lerpPoint(start, hoverPoint(), k)), 'out');
  }

  const hoverPoint = () => {
    const { x, y } = world.layout.tight.pompom;
    return { x, y: y - 300 };
  };

  async function dropPompom() {
    const high = { ...pompom.sprite };
    mih.pose.sy.goal = 1;
    mih.gape(true);
    mih.reach(() => ({ x: pompom.sprite.x, y: Math.max(pompom.sprite.y, mih.y - 260) }), { speed: 14 });
    await kit.tween(420, k => Object.assign(pompom.sprite, lerpPoint(high, { x: mih.mouth.x, y: mih.mouth.y - 10 }, k)), 'in');
    await swallowPompom();
  }

  async function swallowPompom() {
    kit.sfx('chomp');
    kit.sfx('bubble', { pitch: 0.6 });
    mih.gape(false);
    mih.pose.cheek.goal = 2.4;
    mih.pose.sy.kick(-6);
    await kit.tween(140, k => { pompom.size = 1 - k; });
    mih.rest();
    kit.after(420, () => { mih.pose.cheek.goal = 1; });
    wearHalf(mih, dyes[2], 'pompom');
  }

  async function wearHalf(goat, dye, kind) {
    goat.dye = dye;
    goat.meals.push(kind);
    goat.pose.belly.goal = 1 + 0.025 * goat.eaten;
    goat.keepLayer(await goat.wash(goat.pattern, dye));
    goat.call();
  }

  function bonk() {
    phase = 'done';
    const at = world.layout.bonk;
    kit.sfx('thud');
    kit.sfx('ding');
    kit.ring(at.x, at.y);
    circlingStars(at);
    for (const end of ends) end.ribbon.show(false);
    for (const goat of [meh, muh]) {
      goat.face('squeezed');
      goat.pose.sx.kick(-9);
      goat.pose.sy.kick(6);
      goat.pose.lift.goal = 0;
      goat.pose.tilt.goal = 0;
      goat.pose.wide.goal = 1;
      goat.splay = 0;
      goat.reach(() => ({ x: at.x - goat.home.facing * 40, y: at.y }), { speed: 26 });
      wearHalf(goat, ends.find(e => e.goat === goat).dye, 'scarf');
    }
    world.washing.gust(3);
    kit.after(250, () => talk.strong(LINES.bonk));
  }

  function circlingStars(at) {
    const stars = Array.from({ length: 6 }, () => {
      const s = kit.stage.add(kit.art.star(19), { ...at, layer: 'front' });
      s.el.setAttribute('pointer-events', 'none');
      return s;
    });
    kit.tween(1500, k => stars.forEach((s, i) => {
      const a = (i / 6) * Math.PI * 2 + k * 9;
      s.set({ x: at.x + Math.cos(a) * 130, y: at.y - 90 + Math.sin(a) * 34, rot: k * 300, scale: Math.min(1, k * 8, (1 - k) * 6) });
    }), 'linear').then(() => stars.forEach(s => s.remove()));
  }

  // They come apart with a pop and have swapped noses.
  async function part() {
    kit.sfx('pop', { pitch: 0.7 });
    const [a, b] = [meh, muh].map(g => ({ pattern: g.pattern, dye: g.dye }));
    meh.wearNose(b.pattern, b.dye);
    muh.wearNose(a.pattern, a.dye);
    for (const goat of [meh, muh]) {
      goat.face('open');
      goat.pose.cross.goal = 1;
      goat.pose.lid.goal = 0;
      goat.pose.sx.kick(5);
      goat.rest(20);
      goat.walkTo(world.homeOf(goat.kind), 620);
    }
    await kit.wait(800);
    kit.sfx('squeak', { vol: 0.6 });
    meh.call();
    muh.call();
    await kit.wait(320);
    for (const goat of [meh, muh]) {
      goat.pose.cross.goal = 0;
      goat.pose.lid.goal = goat.baseLid;
      goat.chewing = true;
      goat.busy = null;
      goat.rest();
    }
  }

  // --- every frame ---
  let begging = 1400;
  function step(dt) {
    if ((begging -= dt) < 0) {
      begging = phase === 'tight' ? 1500 : 2500;
      if (phase === 'hanging' && !world.holding) beg();
      if (phase === 'tight' && pompom.state === 'free') pompom.y.kick(-620);
    }
    for (const end of ends) placeEnd(end, dt);
    placePompom(dt);
    draw();
  }

  function placeEnd(end, dt) {
    if (end.state === 'held' && !end.handle.sprite.dragging) letEndGo(end);
    if (end.state === 'held') return pullEnd(end, dt);
    if (end.state === 'teeth') {
      if (end.gripped) Object.assign(end.sprite, end.holder.mouth);
      return;
    }
    const swing = end.swing.step(dt);
    const o = over(end.i), hang = hangFrom(end.i);
    const goal = { x: o.x + hang.x + swing, y: o.y + hang.y - Math.abs(swing) * 0.25 };
    if (end.flying) {
      end.flying.k = Math.min(1, end.flying.k + dt / 380);
      Object.assign(end.sprite, lerpPoint(end.flying, goal, 1 - (1 - end.flying.k) ** 3));
      if (end.flying.k === 1) end.flying = null;
    } else Object.assign(end.sprite, goal);
    end.handle.sprite.set(end.sprite);
  }

  function placePompom(dt) {
    if (pompom.state === 'held' && !pompom.handle.sprite.dragging) letPompomGo();
    if (pompom.state === 'held') return pullPompom(dt);
    if (pompom.state !== 'free') return;
    const home = pompomHome();
    pompom.x.goal = home.x;
    pompom.y.goal = home.y;
    pompom.sprite.x = pompom.x.step(dt);
    pompom.sprite.y = pompom.y.step(dt);
    pompom.handle.sprite.set(pompom.sprite);
  }

  function halfPoints(end) {
    const e = end.sprite;
    if (phase === 'tight') {
      const p = pompom.sprite;
      return softPoints([e, { x: lerp(e.x, p.x, 0.5), y: lerp(e.y, p.y, 0.5) + 14 }, p], 9);
    }
    if (phase === 'flying') {
      const m = middle([meh.mouth, muh.mouth]);
      return softPoints([e, lerpPoint(e, m, 0.5), m], 9);
    }
    const o = over(end.i), p = pompom.sprite;
    const out = end.i ? 1 : -1;
    return softPoints([e, { x: lerp(e.x, o.x + out * 34, 0.4), y: lerp(e.y, o.y, 0.45) }, { x: o.x + out * 26, y: o.y + 6 }, { x: o.x, y: o.y - 12 }, { x: o.x - out * 30, y: o.y + 16 },
      { x: lerp(o.x, p.x, 0.6), y: Math.max(o.y, p.y) - 6 }, p], 4);
  }

  const inside = ({ x, y }, points) => `M${points.map(q => `${(q.x - x).toFixed(0)} ${(q.y - y).toFixed(0)}`).join('L')}`;

  function draw() {
    const seen = phase !== 'done';
    let pompomGrip = '';
    for (const end of ends) {
      end.fringe.setAttribute('display', seen ? 'inline' : 'none');
      if (!seen) continue;
      const points = halfPoints(end);
      const length = points.reduce((sum, q, i) => (i ? sum + distance(q, points[i - 1]) : 0), 0);
      const stretch = clamp(length / 380, 1, 1.7);
      end.ribbon.draw(points, { width: WIDTH / Math.sqrt(stretch), stretch });
      const turn = Math.atan2(points[0].y - points[1].y, points[0].x - points[1].x) * DEG - 90;
      end.fringe.setAttribute('transform', `translate(${end.sprite.x.toFixed(1)} ${end.sprite.y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${(1 / Math.sqrt(stretch)).toFixed(2)})`);
      const o = over(end.i);
      end.peg.setAttribute('transform', `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`);
      // The cloth can be grabbed too: a free half brings its end, a held half the pompom.
      const patch = points.filter(q => distance(q, pompom.sprite) > 95);
      if (end.state === 'free' && patch.length > 1) end.handle.grip.setAttribute('d', inside(end.sprite, patch));
      if (end.state === 'teeth') pompomGrip += inside(pompom.sprite, points.slice(3));
    }
    if (pompom.state === 'free') pompom.handle.grip.setAttribute('d', pompomGrip);
    art.find('.pompom').setAttribute('transform', `translate(${pompom.sprite.x.toFixed(1)} ${pompom.sprite.y.toFixed(1)}) rotate(${((pompom.x.velocity || 0) * 0.02).toFixed(1)}) scale(${Math.max(0, pompom.size).toFixed(3)})`);
  }

  // --- the robot's and the hint hand's view ---
  function nextMove() {
    if (phase === 'tight') {
      if (pompom.state !== 'free' || Math.abs(pompom.y.velocity) > 260) return null;
      return { drag: [{ ...pompom.sprite }, { x: pompom.sprite.x, y: pompom.sprite.y - 210 }] };
    }
    if (phase !== 'hanging' || ride < 1) return null;
    const { urgency, mouthFor } = herd.help;
    const free = ends.filter(e => e.state === 'free' && !e.flying && !e.goat.busy).sort((a, b) => urgency(b) - urgency(a))[0];
    return free ? { drag: [{ ...free.sprite }, mouthFor(free) || world.zoneOf(free.goat.kind)] } : null;
  }

  function layout() {
    for (const end of ends) {
      end.tug = null;
      if (end.goat.busy === 'holding') end.goat.off = { x: 0, y: 0 };
    }
    pompom.tug = null;
    if (pompom.state === 'free') {
      const home = pompomHome();
      pompom.x.jump(home.x);
      pompom.y.jump(home.y);
    }
    step(0);
  }

  kit.sfx('whoosh');
  kit.tween(650, k => { if (ride < 1) ride = k; }, 'back').then(() => { ride = 1; kit.sfx('click'); });
  layout();
  return { step, layout, nextMove, finished, get hanging() { return phase === 'hanging'; }, remove() { art.remove(); [...ends, pompom].forEach(t => t.handle.sprite.remove()); } };
}
