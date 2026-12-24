// Round 2: a sock (or a pair of pants) that has no intention of being caught, until it runs out of puff.
import { pillow } from './art-things.js';
import { Member } from './members.js';
import { rollCall } from './rollcall.js';
import { distance, farthest, lerp, nearest } from './rig.js';
import { LINES } from './voice.js';

const STANDS = 66; // how high above its cloud it stands
const LINE_SCARES = 130;
const FLOP = 280; // ms to fall over
const PUFFED = 800; // ms on its back, panting, before it can be signed up: that is the joke
const ESCAPES = {
  sock: [
    { near: 240, ms: 550, height: 190, pitch: 1.3, far: true },
    { near: 215, ms: 750, height: 130, pitch: 1.0 },
    { near: 190, ms: 420, height: 60, pitch: 0.7, stay: true },
  ],
  pants: [
    { near: 240, ms: 900, air: 1.6, zigzags: 5, toot: 0.9, far: true },
    { near: 215, ms: 800, air: 0.9, zigzags: 3, toot: 0.5 },
    { near: 190, ms: 420, air: 0.4, zigzags: 0, toot: 0.12, stay: true },
  ],
};

export async function cheeky(sky, name) {
  const { kit, places, gerda, hand, flock, voice, sounds, air, layers } = sky;
  const perches = kit.shuffle([0, 1, 2, 3, 4]).map((n, i) => {
    const sprite = kit.stage.add(pillow(kit), { scale: 0, parent: layers.back });
    kit.after(i * 90, () => { sprite.to({ scale: 0.8 }, 420, 'back'); kit.sfx('pop', { pitch: 0.8 + i * 0.1, vol: 0.4 }); });
    return { n, sprite, get x() { return places.at.perches[n][0]; }, get y() { return places.at.perches[n][1] + 40; } };
  });
  const setPerches = () => perches.forEach(p => p.sprite.set({ x: p.x, y: p.y }));
  setPerches();

  let perch = farthest(gerda, perches);
  const thing = new Member(sky, name, { x: perch.x, y: perch.y - STANDS, layer: layers.members });
  thing.size = 0;
  thing.waggle = true;
  let tries = 0;
  let flying = true;
  let tiredAt = 0; // 0 = still full of beans
  let panted = 0;
  let told = false;
  let caught = false;
  let landedAt = 0;
  let naming;
  const standing = p => ({ x: p.x, y: p.y - STANDS });

  await kit.wait(300);
  kit.tween(450, k => { thing.size = k; }, 'back').then(() => { flying = false; landedAt = sky.now; blowRaspberry(); });

  function blowRaspberry() {
    sounds.event(() => sounds.raspberry(0.3, 0.7));
    thing.popUp(200);
    air.show(() => thing.beak(), { width: 64, spikes: 0, ms: 420 });
  }

  function dance(dt) {
    const at = standing(perch);
    const beat = sky.now / 150;
    const pep = 1 - tries * 0.28;
    thing.moveTo(at.x + Math.sin(beat / 2) * 10 * pep, at.y - Math.abs(Math.sin(beat)) * 20 * pep, dt);
    thing.tip = Math.sin(beat / 2) * 13 * pep;
    thing.squeeze = -0.1 * Math.max(0, -Math.cos(beat * 2)) * pep;
    thing.facing = gerda.x > thing.x ? 1 : -1;
  }

  // It keels over, and lies there puffing like a steam engine.
  function pant(dt) {
    const at = standing(perch);
    const age = sky.now - tiredAt;
    const down = kit.ease.back(Math.min(1, age / FLOP));
    const breath = Math.sin((age - FLOP) / 62) * (age > FLOP ? 1 : 0);
    thing.squeeze = (name === 'sock' ? -0.1 : -0.4) * down + breath * 0.09;
    thing.tip = name === 'sock' ? 74 * down : 0;
    thing.moveTo(at.x, at.y + (name === 'sock' ? 18 : 24) * down, dt);
    if (age < FLOP + panted * 390) return;
    if (!panted++) {
      perch.sprite.squash();
      fluff();
      sounds.event(() => kit.sfx('thud', { vol: 0.5 }));
    }
    sounds.event(sounds.pant);
    kit.puff(thing.x + thing.facing * 60, thing.y - 85, { n: 2 });
  }

  // To both sides, so that its face stays clear.
  const fluff = () => [-1, 1].forEach(side => kit.puff(perch.x + side * 95, perch.y, { n: 4 }));

  function landOn(next) {
    perch = next;
    perch.sprite.squash();
    fluff();
    thing.sprite.squash();
    flying = false;
    landedAt = sky.now;
  }

  async function trampoline(e, next) {
    const from = { x: thing.x, y: thing.y };
    await kit.tween(120, k => { thing.squeeze = -0.4 * k; });
    perch.sprite.squash();
    sounds.event(() => { kit.sfx('squeak', { pitch: e.pitch }); kit.sfx('boing', { pitch: e.pitch * 1.2, vol: 0.7 }); });
    let before = 0;
    await kit.tween(e.ms, (_, k) => {
      const to = standing(next);
      thing.moveTo(lerp(from.x, to.x, k), lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * e.height, Math.max(1, (k - before) * e.ms));
      before = k;
      thing.squeeze = 0.3 * Math.sin(Math.PI * k);
      thing.tip = e.stay ? 12 * Math.sin(k * 6) : 360 * k * Math.sign(to.x - from.x || 1);
    }, 'linear');
  }

  // Blown up round, then let go.
  async function balloon(e, next) {
    const from = { x: thing.x, y: thing.y };
    await kit.tween(170, k => { thing.air = e.air * k; thing.squeeze = 0; });
    sounds.event(() => sounds.raspberry(e.toot));
    const { w, h } = places.at;
    const corners = [from, ...Array.from({ length: e.zigzags }, (_, i) => ({
      x: lerp(from.x, next.x, (i + 1) / (e.zigzags + 1)) + (i % 2 ? 1 : -1) * w * 0.12,
      y: Math.max(110, lerp(from.y, next.y, (i + 1) / (e.zigzags + 1)) + (i % 2 ? -1 : 1) * h * 0.17),
    })), standing(next)];
    let before = 0;
    let puffAt = 0;
    await kit.tween(e.ms, (_, k) => {
      corners[corners.length - 1] = standing(next);
      const leg = Math.min(corners.length - 2, Math.floor(k * (corners.length - 1)));
      const q = k * (corners.length - 1) - leg;
      const hop = e.stay ? Math.sin(Math.PI * k) * 70 : 0;
      thing.moveTo(lerp(corners[leg].x, corners[leg + 1].x, q), lerp(corners[leg].y, corners[leg + 1].y, q) - hop, Math.max(1, (k - before) * e.ms));
      before = k;
      thing.air = e.air * (1 - k);
      thing.tip = e.stay ? 360 * k : (leg % 2 ? -34 : 34) + Math.sin(k * 40) * 12;
      if (sky.now - puffAt > 70) {
        puffAt = sky.now;
        kit.puff(thing.x, thing.y + 40, { n: 2 });
      }
    }, 'linear');
    thing.air = undefined;
  }

  async function escape() {
    const e = ESCAPES[name][tries];
    tries++;
    flying = true;
    const free = perches.filter(p => p !== perch);
    const next = e.stay ? perch : e.far ? farthest(gerda, free) : nearest(thing, free);
    gerda.lookAt(() => thing, 1200);
    await (name === 'sock' ? trampoline(e, next) : balloon(e, next));
    thing.tip = 0;
    landOn(next);
    if (tries < 3) {
      kit.after(160, blowRaspberry);
      return;
    }
    tiredAt = sky.now;
    thing.waggle = false;
    drowsy(thing, 0.45);
    // In front of Gerda, who is usually right on top of it by now.
    layers.air.artEl.append(thing.sprite.el);
    gerda.lookAt(() => thing, PUFFED + 400);
  }

  // Flat on its back. Whoever is there may pick it up; if nobody comes, Tipi says so.
  function lieThere() {
    if (sky.now - tiredAt < PUFFED) return;
    if (sky.catches(thing)) sign();
    else if (!told && distance(hand.goal, thing) > sky.REACH && !voice.midSentence) {
      told = true;
      voice.say(LINES.tired[name]);
    }
  }

  // Nobody chasing? It comes and dares her.
  async function tease() {
    flying = true;
    const safe = perches.filter(p => p !== perch && distance(standing(p), gerda) > 262);
    const next = nearest(gerda, safe) || perch;
    await trampoline({ ms: 650, height: 150, pitch: 1.4 }, next);
    landOn(next);
    blowRaspberry();
  }

  const stop = kit.frame(dt => {
    if (caught) {
      if (!thing.seat) thing.draw(dt, sky.now);
      return;
    }
    if (!flying) {
      if (tiredAt) pant(dt);
      else dance(dt);
      if (tiredAt) lieThere();
      else if (sky.now - landedAt > 260 && (distance(gerda, thing) < ESCAPES[name][tries].near || sky.lineNear(thing, LINE_SCARES))) escape();
      else if (sky.now - landedAt > 6000) tease();
    }
    thing.draw(dt, sky.now);
  });
  const forgetTurn = places.onTurn(() => {
    setPerches();
    if (!flying && !caught) Object.assign(thing, standing(perch));
  });

  async function sign() {
    caught = true;
    drowsy(thing, 1);
    const lying = { tip: thing.tip, squeeze: thing.squeeze };
    kit.tween(240, k => { thing.tip = lying.tip * (1 - k); thing.squeeze = lying.squeeze * (1 - k); }, 'back');
    naming = voice.name(LINES.short[name]);
    await flock.join(thing);
    layers.members.artEl.append(thing.sprite.el);
  }

  sky.nextMove = () => (flying || caught ? null : { drag: [places.fingerFor(gerda), places.fingerFor(thing)] });
  voice.task(LINES.cheeky[name], () => caught);

  await sky.until(() => caught && thing.seat && !thing.joining);
  sky.nextMove = null;
  stop();
  forgetTurn();
  perches.forEach((p, i) => kit.after(i * 100, async () => {
    kit.puff(p.x, p.y, { n: 7 });
    await p.sprite.to({ scale: 0 }, 220, 'in');
    p.sprite.remove();
  }));
  await rollCall(sky, { round: 1, naming });
}

// Eyelids: the eyes are drawn squashed to a share of their height.
function drowsy(member, open) {
  for (const el of member.parts('tp-eyes')) {
    const place = /translate\([^)]*\)/.exec(el.parentNode.getAttribute('transform'))[0];
    el.parentNode.setAttribute('transform', `${place} scale(1 ${open})`);
  }
}
