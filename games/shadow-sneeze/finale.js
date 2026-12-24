// Hold on tight! Everybody clings to the child's hand, and the biggest sneeze of all blows. Nobody's shadow comes off.
import { FEET, HEAD_TOP, drawSilhouette } from './critters.js';
import { shadowColour } from './goo-art.js';
import { drawBottle, ribbon } from './magnus-art.js';
import { attr, laid, lerp } from './motion.js';
import { LINES } from './talk.js';

const NEEDED = 3000;
const LANDING = 300; // what one tap is worth
const HEAP = [[-165, 40], [-55, 44], [55, 38], [165, 42], [-110, -35], [0, -42], [110, -33]];
const HEAP_SCALE = 0.8;
const TOP = 5; // who sits on top of it
const BLANKET = 62;
const { sin } = Math;

export function createFinale(forest, { hand, finger, puppet, riders }) {
  const { kit, layout, magnus, talk, sounds, leaves } = forest;
  const { stage } = kit;
  let phase = 'gather'; // hold, hush, wind, heap, pat, over
  let held = 0, notes = 0, nextNote = 0, runsOn = false, inLine = false;
  let grown = () => {};
  let aloft = 0; // 0 on the grass … 1 streaming in the wind
  let pats = 0, patDone = () => {};
  let anchors = [];

  const crowd = [...riders, ...forest.critters.filter(c => !riders.includes(c))];

  // --- the two strings ---
  const linkOf = i => (i < 4 ? { row: 'first', k: i } : { row: 'second', k: i - 4 });
  function standing(i) {
    const { row, k } = linkOf(i);
    const s = layout.strings(), p = layout.plant();
    return { x: p.x + s[row].x + s.gap * k, y: p.y + s[row].y, scale: s.scale, rot: 0 };
  }
  function streaming(i) {
    const { row, k } = linkOf(i);
    const s = layout.strings(), ground = standing(i), t = forest.now;
    return {
      x: ground.x + 10 * sin(t / 130 - k),
      y: lerp(ground.y, layout.plant().y + s[row].up + 26 * sin(t / 90 - 0.9 * k), aloft),
      scale: s.scale,
      rot: (-80 + 10 * sin(t / 110 - k)) * aloft,
    };
  }
  function heaped(i) {
    const c = layout.heap(), [dx, dy] = HEAP[i];
    return { x: c.x + dx, y: c.y + dy, scale: HEAP_SCALE, rot: crowd[i].tumble };
  }

  function gather() {
    crowd.forEach((c, i) => {
      Object.assign(c, { rider: null, show: null, pose: null, status: 'string', dangling: false, carry: () => standing(i) });
      kit.after(120 + i * 90, async () => {
        c.sprite.to({ rot: 0, scale: standing(i).scale }, 500);
        await c.leap(standing(i), 560, 100);
        c.castShows = 1;
        c.sprite.set(standing(i));
        kit.sfx('tap', { pitch: c.pitch });
      });
    });
    forest.restack();
  }

  // --- pressing makes the sneeze grow ---
  function press(pt, later) {
    if (phase === 'gather' || phase === 'hold') {
      held += LANDING;
      if (later) runsOn = true; // the others may still be pushing
      hand.squish.kick(5);
      kit.ring(hand.point.x, hand.point.y, { color: kit.color.grape.light });
      note();
      return;
    }
    if (phase === 'hush' || phase === 'wind') {
      leaves.burst(4, pt);
      const c = forest.nearest(crowd, pt);
      c.gape(500);
      kit.sfx('squeak', { pitch: c.pitch * 1.2 });
      return;
    }
    if (phase === 'pat') return pat();
    const c = forest.nearest(crowd, pt);
    c.squish.kick(6);
    kit.sfx('giggle', { pitch: c.pitch });
  }

  function note() {
    kit.sfx('hum', { pitch: 2 ** (notes++ / 12) });
    nextNote = forest.now + 500;
  }

  function grow(dt) {
    const pressing = finger.down || runsOn;
    if (finger.joined && finger.down) runsOn = true;
    if (pressing) {
      held += dt;
      if (forest.now > nextNote) note();
      hand.squish.to = 0.1;
    } else hand.squish.to = 0;
    const k = Math.min(1, held / NEEDED);
    magnus.strain(k, !pressing && held > 0);
    crowd.forEach(c => { if (inLine) c.lean.to = -6 * k; });
    if (held >= NEEDED && inLine) grown();
  }

  // --- the wind ---
  function plantShadows() {
    const { flip, slant } = forest.castOf(crowd[0]);
    anchors = crowd.map((c, i) => {
      c.castShows = 0;
      return {
        i, trail: forest.strands.add(),
        shade: stage.add(`<g opacity=".35" transform="${attr(laid(FEET, -flip, slant))}">${drawSilhouette(kit, c.kind, shadowColour(kit))}</g>`, { parent: forest.strands.host, ...standing(i) }),
      };
    });
  }

  function blowEverybody() {
    crowd.forEach((c, i) => {
      c.carry = () => streaming(i);
      c.dangling = true;
      c.gape(1800);
      kit.after(i * 60, () => kit.sfx('squeak', { pitch: c.pitch * 1.3, vol: 0.7 }));
    });
    forest.restack();
    return kit.tween(200, k => { aloft = k; });
  }

  function flyScarfAndBottle() {
    const v = stage.view;
    const from = magnus.nose();
    magnus.undress();
    const bottle = stage.add(drawBottle(kit), { x: from.x, y: from.y - 120, layer: 'front' });
    bottle.el.setAttribute('pointer-events', 'none');
    bottle.to({ y: v.y - 260, rot: 540 }, 620, 'out');
    kit.sfx('slide', { pitch: 1.6 });

    const scarf = stage.add('', { x: from.x, y: from.y + 60, layer: 'front' });
    scarf.el.setAttribute('pointer-events', 'none');
    scarf.calm = 0;
    kit.frame((dt, now) => {
      if (scarf.settled) return;
      scarf.art(ribbon(kit, u => {
        const x = (u - 0.5) * 430;
        const flutter = 26 * sin(now / 80 - u * 7), drape = 46 * (2 * u - 1) ** 2 - 22 + 6 * sin(u * 16);
        return { x, y: lerp(flutter, drape, scarf.calm) };
      }));
      scarf.settled = scarf.calm >= 1;
    });
    scarf.to({ x: v.x + v.w + 300, y: from.y - 260 }, 900, 'linear');
    return { bottle, scarf };
  }

  async function dropInAHeap({ bottle, scarf }) {
    phase = 'heap';
    const spin = [-22, 14, -10, 20, 16, -8, -19];
    const top = layout.heap();
    crowd.forEach((c, i) => {
      c.tumble = spin[i];
      kit.after(i * 90, async () => {
        c.carry = () => heaped(i);
        await c.sprite.to(heaped(i), 260, 'in');
        c.dangling = false;
        c.squish.kick(8);
        kit.sfx('thud', { pitch: 0.8 + 0.08 * i, vol: 0.8 });
        kit.puff(c.sprite.x, c.sprite.y + 60, { n: 5, color: kit.mix(kit.color.lime.light, '#ffffff', 0.5) });
        anchors[i].trail.remove();
        anchors[i].shade.remove();
        anchors[i].gone = true;
      });
    });
    magnus.springs.wind.to = 0;
    magnus.setMood('wide');
    await kit.wait(250);
    scarf.set({ x: top.x + 380, y: stage.view.y - 80 });
    scarf.to({ x: top.x, y: top.y + BLANKET }, 700, 'inOut');
    kit.tween(700, k => { scarf.calm = k * k; }, 'linear');
    await kit.wait(720);
    crowd.forEach(c => c.squish.kick(2));
    kit.sfx('slide', { pitch: 0.6, vol: 0.5 });
    await kit.tween(380, k => {
      const head = topOfTheHeap();
      bottle.set({ x: head.x, y: lerp(stage.view.y - 260, head.y, k), rot: 0 });
    }, 'in');
    // From now on it is somebody's hat.
    kit.frame(() => {
      const head = topOfTheHeap();
      bottle.set({ x: head.x, y: head.y, rot: 9 + 60 * crowd[TOP].squish.x });
      const heap = layout.heap();
      scarf.set({ x: heap.x, y: heap.y + BLANKET });
    });
  }

  const topOfTheHeap = () => crowd[TOP].point(HEAD_TOP[crowd[TOP].kind]);

  function laughTogether() {
    crowd.forEach((c, i) => {
      for (let n = 0; n < 3; n++) {
        kit.after(i * 110 + n * (330 + i * 23), () => {
          c.squish.kick(5);
          c.bounce(14);
          if (n === 0 || i % 3 === n) kit.sfx('giggle', { pitch: c.pitch, vol: 0.55 });
        });
      }
    });
  }

  // --- a pat for the bear ---
  // The hand lies down on its side on top of his head, so his face stays free.
  function overHisHead() {
    const head = magnus.point({ x: 0, y: -158 });
    return { x: head.x + 95, y: head.y - 30 };
  }

  function pat() {
    if (++pats === 1) {
      kit.after(4500, patDone);
      kit.after(500, () => talk.next(LINES.stayed));
      kit.after(1900, farewell);
    }
    if (phase === 'over') return;
    hand.follow(overHisHead());
    hand.take('pat');
    hand.turn.to = -82;
    kit.after(130, () => {
      hand.dip.kick(900);
      kit.after(90, () => {
        magnus.patted();
        const n = magnus.nose();
        kit.sparkle(n.x, n.y - 90, { n: 6 });
      });
    });
  }

  function farewell() {
    phase = 'over';
    hand.turn.to = 0;
    hand.glide(layout.goodbye());
    hand.take(puppet);
    kit.sfx('pop', { pitch: 1.2 });
    talk.next(LINES.bye(puppet));
    for (let i = 0; i < 4; i++) kit.after(500 + i * 640, () => hand.act());
  }

  return {
    press,

    async play() {
      talk.order(LINES.hold);
      sounds.aah(1);
      hand.take('open');
      hand.glide(layout.plant());
      gather();
      await kit.wait(1600);
      inLine = true;
      phase = 'hold';
      hand.take('hug');
      await new Promise(resolve => { grown = resolve; });
      grown = () => {};

      phase = 'hush';
      hand.squish.to = 0;
      crowd.forEach(c => c.gape(800));
      await kit.wait(450);

      phase = 'wind';
      kit.progress(5, 5);
      plantShadows();
      magnus.hugeSneeze();
      sounds.wind();
      hand.take('wind');
      hand.gape(1800);
      blowEverybody();
      for (let i = 0; i < 7; i++) kit.after(i * 220, () => leaves.blow(6, { ...magnus.nose(), spread: 220, force: 1.2 }));
      const flying = flyScarfAndBottle();
      await kit.wait(1600);

      hand.take('open');
      hand.glide(layout.aside());
      await dropInAHeap(flying);
      kit.sfx('splash', { pitch: 0.8 });
      crowd[TOP].squish.kick(9);
      crowd[TOP].gape(600);
      forest.thump(null, 8);
      laughTogether();
      await kit.wait(800);

      kit.sfx('sneeze', { pitch: 2, vol: 0.4 });
      await kit.wait(400);
      magnus.tinyChoo();
      crowd.forEach(c => { c.gape(500); c.squish.kick(-5); });
      await kit.wait(200);
      talk.now(LINES.smallSorry);
      sounds.sorry();
      magnus.bow();
      talk.instruct(LINES.pat, () => !pats);
      phase = 'pat';
      kit.after(3000, () => { if (!pats) pat(); });
      await new Promise(resolve => { patDone = resolve; });
    },

    tick(dt, now) {
      if (phase === 'gather' || phase === 'hold') grow(dt);
      if (phase === 'wind') {
        crowd.forEach((c, i) => c.sprite.set(streaming(i)));
        if (now % 300 < dt) kit.sfx('squeak', { pitch: 0.7 + (now % 7) * 0.1, vol: 0.2 });
      }
      for (const { i, trail, shade, gone } of anchors) {
        if (gone) continue;
        const s = standing(i);
        shade.set(s);
        trail.link(dt, { x: s.x, y: s.y + FEET * s.scale }, crowd[i].anchor(), { puddle: 0.55, arm: 0.6 });
      }
      if (phase === 'hold' && now % 900 < dt) kit.ring(hand.point.x, hand.point.y, { color: kit.color.grape.light });
    },

    // After a turn of the screen: the animals follow their carry(), the hand has to be told.
    place() {
      if (phase === 'over') hand.glide(layout.goodbye());
      else if (phase === 'pat' && pats) hand.glide(overHisHead());
      else if (phase === 'heap' || phase === 'pat') hand.glide(layout.aside());
      else hand.glide(layout.plant());
    },

    suggest() {
      if (phase === 'gather' || phase === 'hold') return held < NEEDED ? { hold: layout.plant(), ms: NEEDED - held + 300 } : null;
      if (phase === 'pat' && !pats) return { tap: magnus.sprite };
      return null;
    },
  };
}
