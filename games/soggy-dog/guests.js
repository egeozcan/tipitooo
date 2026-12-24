// The six guests: how each shows its problem, what it does when it is touched, and how the plant saves it.
import { GUESTS, mouseHead, beeArt } from './guest-art.js';
import { FLOWERS } from './bits-art.js';
import { quack, oink, baa } from './sounds.js';
import { clamp, left, lerp } from './spring.js';

const f = v => v.toFixed(2);
const LEAD = 80; // a guest stands this far to the right of its plant

export const GUEST_PLANT = { snail: 'daisy', piglet: 'blossom', ducklings: 'pumpkin', sheep: 'cotton', frog: 'trumpet', mouse: 'tulip' };

export function createGuests(kit, layout, farm, dog) {
  const { stage, color } = kit;
  stage.defs('<clipPath id="soggy-dog-behind"><path d="M-200-400H200V-6H-200Z"/></clipPath>');
  const all = [];

  function create(kind, slot) {
    const sprite = stage.add(GUESTS[kind](kit), { parent: slot.row, x: -400, y: slot.at().y + 14 });
    const g = (slot.guest = { kind, slot, sprite, saved: false, away: true, show: 0, t: kit.rand(0, 4000), note: 0 });
    g.spot = () => {
      const p = slot.at();
      return { x: p.x + (g.dx ?? LEAD), y: p.y + 14 + (g.dy ?? 0) };
    };
    g.set = (sel, on) => sprite.find(sel)?.setAttribute('display', on ? 'inline' : 'none');
    g.part = (sel, transform) => sprite.find(sel)?.setAttribute('transform', transform);
    g.place = () => { if (!g.away) sprite.set(g.spot()); ACTS[kind].place?.(g); };
    farm.addHit(sprite, -56, 72);
    kit.tap(sprite, pt => { g.touch(); farm.onTouch?.(pt); });
    g.touch = () => {
      if (g.saved) return ACTS[kind].after(g);
      g.show = 700;
      return ACTS[kind].problem(g);
    };
    g.splat = () => { if (!g.away) { sprite.squash(); kit.sfx('squeak', { pitch: 1.2, vol: 0.35 }); } };
    farm.props.push({ sprite, spot: () => ({ x: sprite.x, y: sprite.y - 60 }), splat: g.splat, guest: g });
    ACTS[kind].start?.(g);
    ACTS[kind].place?.(g);
    all.push(g);
    return g;
  }

  // Hops in from the side of the screen, over whatever is in the way.
  async function arrive(g) {
    const from = kit.pos({ x: stage.view.x + stage.view.w + 120, y: 0 }, { x: g.spot().x < 400 ? stage.view.x - 120 : stage.view.x + stage.view.w + 120, y: 0 });
    g.sprite.set({ x: from.x, y: g.spot().y });
    for (let i = 1; i <= 3; i++) {
      const goal = g.spot();
      kit.sfx('tap', { pitch: 0.9 + i * 0.1, vol: 0.6 });
      await g.sprite.hop(lerp(from.x, goal.x, i / 3), goal.y, 250, 60);
    }
    g.away = false;
    g.place();
  }

  async function rescue(g) {
    g.saved = true;
    g.show = 0;
    await ACTS[g.kind].rescue(g);
    g.sprite.breathe(0.025);
  }

  const ACTS = {
    snail: {
      step(g, dt) {
        const quick = g.show > 0 ? 3 : 1;
        if (g.saved) return;
        g.fan = (g.fan || 0) + dt * quick;
        g.part('.fan', `translate(-88 -44) rotate(${f(Math.sin(g.fan / 110) * 22)} 10 34)`);
        const steam = g.sprite.findAll('.steam circle');
        steam.forEach((c, i) => { const k = (g.t / 1500 + i / 3) % 1; c.setAttribute('transform', `translate(${f(Math.sin(k * 6 + i) * 7)} ${f(20 - k * 46)})`); c.setAttribute('opacity', f(Math.sin(k * Math.PI))); });
        const k = (g.t / 1300) % 1;
        g.part('.sweat', `translate(0 ${f(k * 34)}) scale(${f(Math.min(1, k * 4))})`);
      },
      problem(g) { kit.sfx('whoosh', { pitch: 1.6 }); kit.puff(g.sprite.x + 26, g.sprite.y - 120, { n: 8 }); g.sprite.squash(); },
      async rescue(g) {
        g.dx = 34;
        g.shade = stage.add(`<ellipse rx="86" ry="17" fill="${color.ink.base}" opacity=".2"/>`, { parent: g.slot.row, ...g.spot(), scale: 0 });
        g.shade.el.setAttribute('pointer-events', 'none');
        g.sprite.front();
        g.shade.to({ scale: 1 }, 260);
        await g.sprite.to(g.spot(), 300);
        g.set('.steam', false); g.set('.hot', false); g.set('.glad', true);
        g.part('.fan', 'translate(-88 -30) rotate(-70 10 34) scale(.8)');
        kit.sfx('hum', { pitch: 0.75, vol: 1 });
        await g.sprite.squash();
      },
      after(g) { twirl(g); kit.sfx('whoosh'); g.sprite.nod(); },
      place(g) { g.shade?.set(g.spot()); },
    },

    piglet: {
      start(g) {
        g.friend = stage.add(`<g clip-path="url(#soggy-dog-behind)"><g class="up" transform="translate(0 60)"><g transform="scale(-.92 .92)">${GUESTS.piglet(kit)}</g></g></g>`, { parent: farm.layers.behind });
        g.friend.el.setAttribute('pointer-events', 'none');
        g.lift = 0;
      },
      step(g) {
        if (g.saved) { g.friend.find('.up').setAttribute('transform', `translate(0 ${f(g.lift + Math.sin(g.t / 420) * 3)})`); return; }
        // They take turns, so they never see each other.
        const beat = g.t / (g.show > 0 ? 330 : 520);
        const me = Math.max(0, Math.sin(beat * Math.PI)), other = Math.max(0, -Math.sin(beat * Math.PI));
        g.part('.head', `translate(0 ${f(-me * 6)})`);
        if (!g.away) g.sprite.set({ y: g.spot().y - me * (g.show > 0 ? 92 : 46) });
        g.friend.find('.up').setAttribute('transform', `translate(0 ${f(48 - other * 44)})`);
        if (me > 0.02 && !g.hopped) { g.hopped = true; if (g.show > 0) kit.sfx('boing', { pitch: 1.5, vol: 0.7 }); }
        if (me === 0) g.hopped = false;
      },
      problem() { kit.sfx('boing', { pitch: 1.5 }); },
      // The top leaf lifts it, jerk by jerk; see onJerk.
      jerk(g, i, tall) {
        g.lifted = true;
        g.dx = 50; g.dy = -14 - 250 * Math.min(1, tall);
        g.sprite.to({ ...g.spot(), scale: 0.86 }, 200, 'back');
        oink(kit, 1 + i * 0.2);
      },
      async rescue(g) {
        g.dy = -14 - 250;
        g.sprite.to({ ...g.spot(), scale: 0.86 }, 200);
        await kit.tween(300, k => { g.lift = lerp(48, friendLift(g), k); }, 'back');
        g.sprite.front();
        g.set('.eyes', false); g.set('.happy', true);
        oink(kit, 1.5);
        kit.after(160, () => oink(kit, 1.9));
        const side = Math.sign(g.friend.x - g.sprite.x);
        const lean = way => k => ({ x: Math.sin(k * Math.PI) * 11 * way, rot: Math.sin(k * Math.PI) * 5 * way });
        for (let i = 0; i < 3; i++) { g.sprite.react(160, lean(side)); g.friend.react(160, lean(-side)); await kit.wait(170); }
        kit.sfx('giggle', { pitch: 1.3 });
        kit.sparkle(g.sprite.x + 42 * side, g.sprite.y - 66, { n: 6, color: color.berry.light });
      },
      after(g) { kit.sfx('boing'); g.slot.thing.squash(); g.sprite.react(420, k => ({ y: -Math.sin(k * Math.PI) * 46 }), 'settle'); kit.after(150, () => oink(kit, 1.4)); },
      place(g) {
        g.friend.set(layout.friend(g.slot.i));
        if (g.saved) g.lift = friendLift(g);
      },
    },

    ducklings: {
      step(g) {
        g.sprite.findAll('.hopper').forEach((d, i) => d.setAttribute('transform', `translate(0 ${f(-Math.abs(Math.sin(g.t / 260 + i * 1.1)) * (g.saved ? 0 : 7))})`));
        if (g.saved) return;
        // Open the door, walk through, still no house. Sigh.
        const k = (g.t / 3400) % 1;
        const open = clamp(Math.sin(k * Math.PI * 2) * 2, 0, 1);
        g.part('.leafDoor', `translate(${f(-23 * open * 0.75)} 0) scale(${f(1 - open * 0.75)} 1)`);
        const walk = clamp((k - 0.12) / 0.3, 0, 1);
        g.sprite.findAll('.duck')[2]?.setAttribute('transform', `translate(${f(12 + (k < 0.5 ? walk * 30 - 12 : 18 * (1 - (k - 0.5) * 2)))} 0)`);
      },
      problem(g) { [0, 130, 260].forEach(d => kit.after(d, () => kit.sfx('tap', { vol: 0.9 }))); kit.after(480, () => quack(kit, 1.1)); g.part('.redDoor', 'translate(6 0) scale(1.3) rotate(4)'); kit.after(300, () => !g.saved && g.part('.redDoor', 'translate(6 0) scale(1.3)')); },
      async rescue(g) {
        const wall = -LEAD + 16;
        g.part('.leafDoor', '');
        await kit.tween(300, k => g.part('.redDoor', `translate(${f(lerp(6, wall, k))} ${f(-Math.sin(k * Math.PI) * 50 - 6 * k)}) scale(${f(lerp(1.3, 1.05, k))})`));
        kit.sfx('click', { vol: 1.6 });
        g.slot.thing.squash();
        [0, 100].forEach(d => kit.after(d, () => kit.sfx('tap', { pitch: 1.2 })));
        await kit.wait(240);
        ducksInside(g);
        await kit.wait(420);
        g.slot.thing.findAll('.glass').forEach(w => w.setAttribute('fill', color.sun.light));
        kit.sfx('ding', { pitch: 0.8, vol: 0.6 });
      },
      async after(g) {
        // Knocked again while one is looking out: they all have something to say.
        if (g.peeking) { quack(kit, kit.rand(1.3, 1.7)); g.slot.thing.squash(); return; }
        g.peeking = true;
        kit.sfx('click');
        const duck = g.sprite.findAll('.duck')[2];
        duck.setAttribute('display', 'inline');
        await kit.tween(220, k => { g.part('.leafDoor', `translate(${f(-23 * k * 0.75)} 0) scale(${f(1 - k * 0.75)} 1)`); duck.setAttribute('transform', `translate(${f(-LEAD + 16)} ${f(-6)}) scale(${f(k)})`); });
        quack(kit, 1.2);
        await kit.wait(700);
        await kit.tween(200, k => { g.part('.leafDoor', `translate(${f(-23 * (1 - k) * 0.75)} 0) scale(${f(0.25 + k * 0.75)} 1)`); duck.setAttribute('transform', `translate(${f(-LEAD + 16)} ${f(-6)}) scale(${f(1 - k)})`); });
        duck.setAttribute('display', 'none');
        kit.sfx('thud', { pitch: 1.8, vol: 0.3 });
        g.peeking = false;
      },
    },

    sheep: {
      step(g) {
        if (g.saved) return;
        const hard = g.show > 0 ? 2.4 : 1;
        const on = Math.sin(g.t / 900) > -0.4 || hard > 1 ? 1 : 0.15;
        g.part('.head', `translate(${f(-34 + Math.sin(g.t / 21) * 1.8 * hard * on)} -78)`);
        g.sprite.findAll('.leg').forEach((l, i) => l.setAttribute('transform', `rotate(${f(Math.sin(g.t / 34 + i * 3.1) * 5 * hard * on)} ${[-26, -10, 14, 30][i]} -26)`));
        g.part('.teeth', `translate(0 ${f(Math.sin(g.t / 26) * 2 * hard * on)})`);
        if (g.show > 0 && !g.away) g.sprite.set({ x: g.spot().x + Math.sin((g.show / 700) * Math.PI) * 26 });
      },
      problem() { kit.sfx('shaker'); kit.after(120, () => kit.sfx('shaker', { pitch: 1.2 })); kit.after(260, () => baa(kit, 1.1)); },
      async rescue(g) {
        const from = g.slot.thing.findAll('.puff');
        g.part('.head', 'translate(-34 -78)');
        for (let i = 0; i < from.length; i++) {
          if (i % 2) from[i].setAttribute('display', 'none');
          kit.sfx('pop', { pitch: 0.8 + i * 0.12 });
          throwPuff(g, i);
          await kit.wait(90);
        }
        g.set('.wool', true); g.set('.eyes', false); g.set('.happy', true); g.set('.teeth', false);
        g.sprite.squash();
        baa(kit);
      },
      async after(g) { throwPuff(g, 3, true); kit.sfx('pop'); g.sprite.squash(); kit.after(240, () => baa(kit, 1.15)); },
    },

    frog: {
      step(g) {
        if (g.saved) return;
        const k = (g.t / 2600) % 1;
        const puff = g.show > 0 ? Math.sin((g.show / 700) * Math.PI) * 1.5 : k < 0.5 ? Math.sin(k * 2 * Math.PI) * 0.55 : 0;
        cheeks(g, puff);
        const blowing = puff > 0.2;
        g.set('.blow', blowing); g.set('.wide', !blowing);
        g.part('.head', `translate(0 ${f(k > 0.55 && !g.show ? Math.sin((k - 0.55) / 0.45 * Math.PI) * 9 : 0)})`);
      },
      problem() { kit.sfx('whoosh', { pitch: 0.6 }); },
      async rescue(g) {
        g.dx = 72;
        await g.sprite.to(g.spot(), 180);
        await blow(g, true);
        g.set('.eyes', false); g.set('.happy', true);
      },
      // Touched while he is still blowing, he hurries on to the next note: tap by tap a little fanfare.
      after(g) {
        if (!g.blowing) return void blow(g, false);
        toot(g, 200);
        g.sprite.squash();
      },
    },

    mouse: {
      step(g, dt) {
        if (g.saved) { ACTS.mouse.snooze(g, dt); return; }
        const k = (g.t / 4200) % 1;
        g.set('.yawn', k < 0.24);
        const lie = g.show > 0 ? Math.sin((g.show / 700) * Math.PI) : k > 0.36 && k < 0.8 ? clamp(Math.min((k - 0.36) / 0.08, (0.8 - k) / 0.05), 0, 1) : 0;
        const turnOver = k > 0.56 && k < 0.8 ? Math.sin((k - 0.56) * 60) * 5 * lie : 0;
        g.sprite.set({ rot: lie * -74 + turnOver });
      },
      problem(g) { kit.sfx('thud', { vol: 0.3, pitch: 1.6 }); g.part('.pillow', 'translate(-34 -26) scale(1.3 .5)'); kit.after(260, () => g.part('.pillow', 'translate(-34 -26)')); kit.after(500, () => kit.sfx('squeak', { pitch: 1.1, vol: 0.6 })); },
      async rescue(g) {
        g.sprite.set({ rot: 0 });
        const p = g.slot.at();
        await g.sprite.hop(p.x + 10, p.y - 190, 360, 90);
        g.sprite.set({ opacity: 0 });
        g.hidden = true;
        g.slot.thing.find('.sleeper').innerHTML = `<g class="nap" transform="translate(0 20) scale(.92)">${mouseHead(kit)}</g>`;
        sleepFace(g, true);
        kit.sfx('hum', { pitch: 1.4 });
        g.slot.thing.squash();
        await kit.wait(200);
        kit.sfx('snore', { pitch: 1.6, vol: 0.7 });
      },
      snooze(g, dt) {
        if (!g.hidden) return;
        const puff = Math.sin(g.t / 620);
        if (g.peek > 0 && (g.peek -= dt) <= 0) { sleepFace(g, true); kit.sfx('snore', { pitch: 1.6, vol: 0.5 }); }
        g.up = lerp(g.peek > 0 ? 1 : 0, g.up || 0, left(0.7, dt));
        const cup = g.slot.thing.find('.cup');
        cup?.setAttribute('transform', `translate(10 -158) scale(${f(1 + puff * 0.045)} ${f(1 - puff * 0.03)})`);
        g.slot.thing.find('.nap')?.setAttribute('transform', `translate(0 ${f(34 - g.up * 26 + puff * 3)}) scale(.92)`);
      },
      after(g) { if (g.hidden) { g.peek = 900; sleepFace(g, false); } kit.sfx('squeak', { pitch: 0.9, vol: 0.7 }); },
      place(g) { if (g.hidden) { const p = g.slot.at(); g.sprite.set({ x: p.x + 10, y: p.y - 100 }); } },
    },
  };

  const twirl = g => kit.tween(700, k => g.slot.thing.find('.twirl')?.setAttribute('transform', `scale(${f(1 + Math.sin(k * Math.PI) * 0.12)} 1) skewX(${f(Math.sin(k * Math.PI * 4) * 12 * (1 - k))})`), 'linear');
  // As high as Piglet, and always high enough to look over the top board.
  const friendLift = g => clamp(g.spot().y - layout.fence() + 4, -150, -24);
  function ducksInside(g) {
    g.sprite.findAll('.duck').forEach((d, i) => kit.after(i * 130, () => {
      const from = [-44, 58, 12][i];
      quack(kit, 1 + i * 0.12);
      kit.tween(260, k => d.setAttribute('transform', `translate(${f(lerp(from, -LEAD + 16, k))} ${f(-Math.sin(k * Math.PI) * 24)}) scale(${f(1 - k * 0.95)})`)).then(() => d.setAttribute('display', 'none'));
    }));
  }
  function throwPuff(g, i, back = false) {
    const p = g.slot.at();
    const s = stage.add(`<g transform="scale(.7)">${FLOWERS.cotton(kit)}</g>`, { parent: g.slot.row, x: p.x + (i % 3 - 1) * 40, y: p.y - 110 - i * 14 });
    s.el.setAttribute('pointer-events', 'none');
    const to = { x: g.sprite.x + (i % 3 - 1) * 26, y: g.sprite.y - 46 };
    if (!back) { s.hop(to.x, to.y, 260, 60).then(() => s.remove()); return; }
    s.set(to);
    // It flies off, thinks better of it, and comes back.
    s.to({ x: to.x + 60, y: to.y - 130 }, 500).then(() => kit.wait(300)).then(() => s.to({ ...to, scale: 0.6 }, 320, 'in')).then(() => { s.remove(); g.sprite.squash(); });
  }
  const cheeks = (g, k) => {
    g.part('.cheeksL', `translate(-34 -66) scale(${f(1 + k)}) translate(34 66)`);
    g.part('.cheeksR', `translate(34 -66) scale(${f(1 + k)}) translate(-34 66)`);
  };
  const TOOTS = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5'];
  const ringBell = g => kit.ring(g.slot.at().x + 78, g.slot.at().y - 130, { color: color.grape.light });
  function toot(g, ms = 420) {
    kit.note(TOOTS[g.note++ % TOOTS.length], { type: 'brass', ms, vol: 0.8 });
    ringBell(g);
  }
  async function blow(g, first) {
    if (g.blowing) return;
    g.blowing = true;
    g.set('.blow', true); g.set('.wide', false);
    kit.sfx('whoosh', { pitch: 1.5, vol: 0.4 }); // a big breath first
    const bell = g.slot.thing.find('.bell');
    await kit.tween(260, k => { cheeks(g, k * 1.3); bell?.setAttribute('transform', `translate(72 -206) rotate(${f(-14 + k * 10)}) scale(${f(1 - k * 0.12)})`); });
    if (first) { kit.sfx('toot'); ringBell(g); dog.gust?.(g.sprite); } else toot(g);
    await kit.tween(520, k => { cheeks(g, 1.3 * (1 - k)); bell?.setAttribute('transform', `translate(72 -206) rotate(${f(-4 - k * 10 + Math.sin(k * 30) * 5 * (1 - k))}) scale(${f(1 + Math.sin(k * Math.PI) * 0.22)})`); }, 'linear');
    g.set('.blow', false); g.set('.wide', true);
    g.blowing = false;
  }
  function sleepFace(g, asleep) {
    const nap = g.slot.thing.find('.nap');
    for (const [k, on] of [['eyes', false], ['sleeping', asleep], ['awake', !asleep]]) nap?.querySelector(`.${k}`).setAttribute('display', on ? 'inline' : 'none');
  }

  return {
    all, create, arrive, rescue,
    onJerk: (g, i, tall) => ACTS[g.kind].jerk?.(g, i, tall),
    step(dt) {
      for (const g of all) { g.t += dt; g.show = Math.max(0, g.show - dt); ACTS[g.kind].step(g, dt); }
    },
    place: () => all.forEach(g => g.place()),
    // Everybody nearby feels a POOF.
    gust(p, power = 1) {
      for (const g of all) if (!g.away && !g.hidden && kit.near(p, g.sprite, 420)) g.sprite.react(520, k => ({ rot: Math.sign(g.sprite.x - p.x || 1) * Math.sin(k * Math.PI * 3) * 12 * power * (1 - k) }), 'settle');
    },
  };
}

// Three baby bees with empty buckets.
export function createBees(kit, layout, farm, dog) {
  const { stage, color } = kit;
  const bees = Array.from({ length: 3 }, (_, i) => {
    const sprite = stage.add(beeArt(kit), { layer: 'front', x: -500, y: 200, scale: 0.95 });
    const bee = { i, sprite, x: 0, y: 0, goal: null, away: true, full: false, t: i * 900 };
    kit.tap(sprite, () => shakePail(bee), { hit: 65 });
    farm.props.push({ sprite, spot: () => ({ x: sprite.x, y: sprite.y }), splat: () => shakePail(bee) });
    return bee;
  });
  // One waits to the left of Wim and two to his right: what he holds up is all the help there is.
  const hover = i => ({ x: kit.pos([655, 1052, 1142], [190, 604, 728])[i], y: kit.pos([572, 582, 568], [584, 590, 582])[i] });
  // And when a bee does fly past him, a touch there is still meant for him.
  function overWim(b) {
    const p = layout.wim(3);
    return Math.abs(b.sprite.x - p.x - 44) < 155 && Math.abs(b.sprite.y - p.y + 45) < 125;
  }
  // Waffle is under them: up they go, nobody hovers in front of his face.
  function overHim(p) {
    const { sprite, rig } = dog;
    const half = rig.isBall ? 250 : 175 * rig.size.value;
    return Math.abs(p.x - sprite.x) < half + 40 ? { x: p.x, y: Math.min(p.y, sprite.y - half) } : p;
  }
  const nose = () => { const c = layout.scarecrow(); return { x: c.x + 30, y: c.y - 184 }; };

  function shakePail(bee) {
    const pail = bee.sprite.find('.pail');
    if (bee.full) { kit.sfx('munch', { vol: 0.6 }); bee.sprite.pop(); return; }
    kit.sfx('ding', { pitch: 1.8, vol: 0.7 });
    kit.tween(620, k => pail.setAttribute('transform', `translate(-2 24) rotate(${f(180 * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) * (k < 0.75 ? 1 : (1 - k) * 4) + Math.sin(k * 50) * 10 * (1 - k))} 0 14)`), 'linear');
  }

  return {
    bees, shakePail,
    async arrive() {
      const v = stage.view;
      bees.forEach((b, i) => { b.sprite.set({ x: v.x + v.w + 90 + i * 70, y: 330 + i * 50 }); b.away = false; b.goal = hover(i); });
      kit.sfx('hum', { pitch: 2.1 });
      await kit.wait(1500);
      bees.forEach((b, i) => kit.after(i * 160, () => shakePail(b)));
      await kit.wait(900);
      if (bees[0].goal) bees[0].goal = nose();                    // a carrot is not a flower
      await kit.wait(900);
      bees[0].sprite.wiggle();
      if (!bees[1].busy) bees[1].goal = { x: dog.sprite.x + 30, y: dog.sprite.y - 60 }; // neither is that
      await kit.wait(1000);
      if (dog.mode === 'sit') { dog.rig.squish.v = -3; kit.sfx('sneeze', { pitch: 1.4, vol: 0.4 }); }
      bees.forEach((b, i) => { if (!b.busy) b.goal = hover(i); });
    },
    async drink(bee, at) {
      bee.busy = true;
      bee.goal = at;
      await kit.wait(700);
      kit.sfx('bubble', { pitch: 1.4 });
      bee.full = true;
      bee.sprite.find('.honey').setAttribute('opacity', 1);
      bee.sprite.pop();
      await kit.wait(500);
      bee.goal = bee.wait;
    },
    // While he sleeps they hang about over his head, out of the way of small fingers.
    gather(place) { bees.forEach((b, i) => { b.goal = () => { const p = place(); return { x: p.x + (i - 1) * 165, y: p.y - (i === 1 ? 262 : 205) }; }; b.wait = b.goal; b.busy = b.shy = true; }); },
    rest(places) { bees.forEach((b, i) => { b.goal = places[i]; b.busy = true; b.shy = false; }); },
    step(dt) {
      for (const b of bees) {
        b.t += dt;
        if (b.away) continue;
        const goal = b.busy ? b.goal() : overHim(typeof b.goal === 'function' ? b.goal() : b.goal);
        const x = b.sprite.x - (b.wx || 0), y = b.sprite.y - (b.wy || 0);
        b.wx = Math.sin(b.t / 310) * 12; b.wy = Math.sin(b.t / 190) * 9;
        const near = 1 - Math.exp(-dt / (goal.y < y - 60 ? 170 : 420)); // quick to get out of the way
        b.sprite.set({ x: x + (goal.x - x) * near + b.wx, y: y + (goal.y - y) * near + b.wy });
        const reachable = !b.shy && !overWim(b);
        if (b.reachable !== reachable) b.sprite.el.setAttribute('pointer-events', (b.reachable = reachable) ? 'auto' : 'none');
        b.sprite.findAll('.wing').forEach((w, i) => w.setAttribute('ry', f((i ? 19 : 22) * (0.35 + 0.65 * Math.abs(Math.sin(b.t / 24))))));
      }
    },
    place() { bees.forEach((b, i) => { if (!b.away && !b.busy) b.goal = hover(i); }); },
  };
}
