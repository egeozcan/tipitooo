// The longest burp in the world, the tractor, and the key once more.
import { BEAK, blend, lerp, reach, up } from './neck.js';
import { farmer as farmerArt, poseFarmer } from './friends.js';
import { LINES } from './lines.js';
import * as scenery from './scenery.js';
import { THING_ART } from './things.js';
import { spots } from './layout.js';
import { bowMarkup } from './olga-art.js';

// The farmer, small, in the cab. Standing up, the hat comes out through the roof.
export class Driver {
  constructor(tractorSprite) {
    this.host = tractorSprite.find('.driver');
    this.host.innerHTML = `<g class="seat">${farmerArt()}</g>`;
    this.find = sel => this.host.querySelector(sel);
    this.sit();
  }
  place(x, y) { this.find('.seat').setAttribute('transform', `translate(${x} ${y}) scale(.4)`); }
  sit() { this.place(-38, 38); poseFarmer(this.find, [40, -96], [74, -100]); }
  // k: 0 sitting, 1 standing with both hands up
  stand(k) {
    this.place(-38, lerp(38, -14, k));
    poseFarmer(this.find, [lerp(40, -62, k), lerp(-96, -270, k)], [lerp(74, 62, k), lerp(-100, -270, k)]);
  }
}

export async function bigBurp(yard) {
  const { kit, acting, olga, sounds, air, farmer } = yard;
  const s = () => spots(kit);
  // The bow tie: ping!
  olga.look.bow.shown = false;
  olga.look.bow.scale = 1;
  const bow = kit.stage.add(`<g>${bowMarkup()}</g>`, { ...acting.world(olga.knot), scale: 1.7, layer: 'front' });
  kit.sfx('ding', { pitch: 1.6 });
  kit.sfx('boing', { pitch: 1.8 });
  kit.sparkle(bow.x, bow.y);
  bow.to({ x: bow.x + 240, y: kit.stage.view.y - 120, rot: 1800, scale: 0.8 }, 1100, 'out');

  // She breathes in. Not a sound.
  yard.scene = { down: () => grip(yard), shush: () => grip(yard) };
  acting.show({ x: 0, y: 0, lid: 0, size: 1.9 }, 700);
  acting.wish.cheeks = 1;
  acting.wish.headTilt = -14;
  olga.look.thick = 1.35;
  yard.riders.forEach(f => f.sprite.squash());
  await kit.wait(700);

  // The longest burp in the world.
  sounds.burp('tractor');
  kit.sfx('drum');
  kit.after(1900, () => kit.sfx('drum', { pitch: 0.8 }));
  Object.assign(acting.wish, { beak: 1, headTilt: 10, cheeks: 0.4, sweat: 0 });
  acting.show({ mood: 'shut' }, 2000);
  yard.scene = { down: p => bip(yard, p), shush: p => bip(yard, p) };
  const leaning = [yard.barn, yard.patch, ...yard.riders.map(f => f.sprite)];
  leaning.forEach(sprite => sprite.to({ rot: sprite === yard.patch ? 0 : 12 }, 500));
  yard.clouds.forEach((c, i) => c.to({ x: 2100 + i * 200 }, 1500, 'in'));
  for (let i = 0; i < 10; i++) kit.after(i * 170, () => air.feathers(acting.world({ x: 90, y: -120 }), 3, 2));
  for (let i = 0; i < 9; i++) kit.after(i * 210, () => { acting.jiggle(2.5); blow(yard); });
  if (!yard.barnGone) for (let i = 0; i < 4; i++) kit.after(i * 450, () => yard.barn.find('.door').setAttribute('transform', i % 2 ? '' : 'translate(-46 0) scale(.3 1) translate(46 0)'));
  capToCow(yard);
  yard.farmer.carry();
  farmer.holds(false);
  farmer.sprite.back();
  slide(yard);
  await kit.wait(1100);

  // Out it comes.
  const head = olga.look.pose[3];
  const tractor = (yard.tractor = kit.stage.add(scenery.tractor(), { ...acting.world({ x: head.x + BEAK.x, y: head.y }), scale: 0.25, layer: 'front' }));
  yard.tractorInside = false;
  olga.look.tractor = null;
  acting.build = { w: 0.82, h: 0.82 };
  kit.sfx('whoosh', { pitch: 0.6, vol: 1.4 });
  await air.throwTo(tractor, () => ({ ...s().patch, scale: 1 }), 1200, { height: 190, spin: 360 });
  tractor.set({ rot: 0 });
  yard.scene = {};
  yard.landed = true;
  kit.sfx('thud');
  kit.after(140, () => kit.sfx('thud', { pitch: 1.3, vol: 0.7 }));
  for (const dx of [-90, 0, 90]) kit.puff(s().patch.x + dx, s().patch.y + 70, { color: kit.color.sand.light, n: 7 });
  tractor.squash();
  yard.patch.set({ opacity: 0 });
  leaning.forEach(sprite => sprite.to({ rot: 0 }, 500, 'elastic'));
  yard.clouds.forEach((c, i) => { c.set({ x: -500 - 200 * i }); c.to({ x: s().clouds[i].x }, 5000); });
  Object.assign(acting.wish, { beak: 0, headTilt: 0, cheeks: 0 });
  olga.look.thick = 0.82;
  kit.say(LINES.tractor);
  kit.sfx('rustle', { pitch: 0.5 });
  yard.riders.forEach((f, i) => kit.after(i * 60, () => { f.mood('happy'); f.sprite.nod(); }));
  comeDown(yard, bow);

  await kit.wait(400);
  await farmer.sprite.hop(tractor.x - 40, tractor.y + 40, 260, 90);
  farmer.sprite.set({ opacity: 0, x: -3000 });
  yard.farmerAt = 'cab';
  yard.driver = new Driver(tractor);
  tractor.squash();
  acting.excuseMe();
  await kit.wait(260);
}

// The bow tie falls on her head; she puts it straight.
async function comeDown(yard, bow) {
  const { kit, acting, olga } = yard;
  const head = () => { const p = olga.look.pose[3]; return acting.world({ x: p.x + 4, y: p.y - 66 }); };
  bow.set({ rot: 0, x: head().x, y: -200 });
  await kit.tween(420, k => bow.set({ x: head().x, y: lerp(-200, head().y, k), rot: 200 * (1 - k) }), 'in');
  kit.sfx('pop', { pitch: 1.3 });
  acting.nod.kick(0.04);
  await kit.wait(260);
  const knot = () => acting.world(olga.knot), from = head();
  await kit.tween(240, k => bow.set({ x: lerp(from.x, knot().x, k), y: lerp(from.y, knot().y, k), scale: lerp(0.8, 1, k) }), 'inOut');
  bow.remove();
  olga.look.bow.shown = true;
  yard.belly.whirl(1);
}

function grip(yard) {
  yard.kit.sfx('rustle', { vol: 0.3 });
  yard.kit.pick(yard.riders)?.sprite.squash();
}
// The burp itself, as something to see: rings of air that roll out of her beak.
function blow({ kit, acting, olga }) {
  const head = olga.look.pose[3], at = acting.world({ x: head.x + BEAK.x + 20, y: head.y + 12 });
  const wave = kit.stage.add(`<path d="M-14-46Q30 0-14 46" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`, { ...at, scale: 0.6, rot: 8, layer: 'front', opacity: 0.95 });
  wave.to({ x: at.x + 420, y: at.y + 60, scale: 3.4, opacity: 0 }, 900).then(() => wave.remove());
}
function bip(yard, p) {
  yard.sounds.burp('tinybell');
  yard.kit.puff(p.x, p.y, { n: 4 });
}
function capToCow(yard) {
  const { kit } = yard, { rooster, cow } = yard.friends;
  if (!rooster.sprite || rooster.sprite.removed || cow.sprite.removed) return;
  const cap = rooster.find('.cap'), at = rooster.spotOf([0, -170]);
  cap.setAttribute('display', 'none');
  const flying = kit.stage.add(`<g transform="translate(0 170)">${cap.innerHTML}</g>`, { ...at, scale: 0.5, layer: 'front' });
  const top = () => cow.spotOf([-14, -214]);
  kit.tween(1500, k => flying.set({ x: lerp(at.x, top().x, k), y: lerp(at.y, top().y, k) - 240 * Math.sin(Math.PI * k), rot: 720 * k }), 'inOut').then(() => {
    flying.remove();
    cow.find('.head')?.insertAdjacentHTML('beforeend', `<g transform="translate(-10 -46)">${cap.innerHTML}</g>`);
    cow.capped = cap.innerHTML;
    cow.sprite.squash();
  });
}
async function slide(yard) {
  const { kit, farmer } = yard;
  farmer.busy = true;
  yard.farmerAt = 'waiting';
  const a = () => yard.farmerSpot('front'), b = () => yard.farmerSpot('waiting');
  kit.sfx('slide', { pitch: 0.6 });
  await kit.tween(1900, k => farmer.sprite.set({ x: lerp(a().x, b().x, k), y: lerp(a().y, b().y, k), scale: lerp(1, 0.6, k), rot: 6 }), 'inOut');
  farmer.sit(false);
  farmer.carry();
  farmer.busy = false;
  yard.placeFarmer();
}

// One more time the key goes up. Olga is good for four whole seconds.
export async function lastKey(yard) {
  const { kit, acting, driver, sounds } = yard;
  const spot = () => spots(kit).finaleKey;
  kit.tween(300, k => driver.stand(k), 'back');
  const key = kit.stage.add(THING_ART.key(), { ...spot(), scale: 0, layer: 'front' });
  await key.to({ scale: 1 }, 260, 'back');
  kit.sfx('ding');
  kit.sparkle(spot().x, spot().y);
  acting.lookAt(acting.local(spot()), 900, { size: 1.25 });

  let steps = 0, touched = false;
  const from = yard.t;
  await new Promise(resolve => {
    const grab = () => {
      if (touched) return;
      touched = true;
      sounds.touch(() => sounds.thing('jingle'));
      key.wiggle();
      kit.after(Math.max(0, 500 - (yard.t - from)), resolve);
    };
    yard.tap(key, () => grab(), { hit: 130 });
    kit.after(500, () => { if (!touched) kit.instruction(LINES.keyQuick); });
    yard.scene = {
      key: grab,
      arrange: () => key.set(spot()),
      next: () => (touched ? null : { tap: spot() }),
      step: () => {
        const age = yard.t - from;
        if (!touched && steps < 4 && age > 1000 + steps * 1000) creep(yard, spot(), ++steps);
        if (!touched && !yard.hinted && age > 3000 && yard.t - yard.lastTouch > 3000) { yard.hinted = true; kit.showHint(); }
        if (!touched && age > 5000) { touched = true; resolve(); }
      },
    };
  });
  await snatch(yard, key, spot);
}
// A small guilty step nearer, then she freezes and studies the sky.
async function creep(yard, target, step) {
  const { kit, acting, olga } = yard, tall = kit.stage.portrait;
  acting.pose = 'reach';
  await olga.poseTo(blend(up(tall), reach(tall, acting.local(target)), step * 0.15), 260, 'back');
  kit.sfx('squeak', { pitch: 0.7, vol: 0.3 });
  acting.show({ x: step % 2 ? -0.4 : 0.4, y: -1, lid: 0.2 }, 520);
}

async function snatch(yard, key, spot) {
  const { kit, acting, belly, sounds } = yard;
  const quiet = () => kit.sfx('rustle', { vol: 0.4 });
  yard.scene = { down: quiet, shush: quiet };
  acting.wish.beak = 1;
  acting.lookAt(acting.local(spot()), 400, { size: 1.4 });
  await acting.stretchTo({ x: spot().x - 50, y: spot().y }, 230);
  key.remove();
  acting.wish.beak = 0;
  kit.sfx('pop', { pitch: 0.7 });
  acting.pulse('cheeks', 1, 400);
  await acting.snapUp(250);
  yard.driver.sit();
  yard.friendsLook?.();
  const lump = belly.newLump('key', 1);
  sounds.thing('jingle', { clear: 0.4, vol: 0.6 });
  acting.build = { w: 1, h: 1 };
  yard.olga.look.thick = 1;
  await belly.swallow(lump, 600);
  await kit.wait(500);
  acting.whistle();
}

// Where is the key? One poke tells everybody.
export async function pokeForKey(yard) {
  const { kit, acting, belly, sounds } = yard;
  const since = yard.t;
  let asked = false;
  kit.instruction(LINES.whereKey);
  kit.say(' ');
  await new Promise(resolve => {
    const found = () => { belly.lumps.forEach(l => { l.soundAt = yard.t; l.press.kick(-0.008); }); resolve(); };
    yard.scene = {
      down: found,
      next: () => ({ tap: acting.world({ x: 0, y: 60 }) }),
      step: () => { if (!asked && yard.t - Math.max(since, yard.lastTouch) > 1500) { asked = true; kit.say(LINES.whereKey); } },
    };
  });
  sounds.touch(() => sounds.thing('key', { clear: 0.5 }));
  acting.hop(0.6);
}

// The tractor starts all by itself, rolls down to the cart and hitches on.
export async function hitchUp(yard) {
  const { kit, tractor } = yard, s = spots(kit);
  const hop = p => { const f = yard.nearestRider(p || { x: 0, y: 0 }); kit.sfx('squeak', { vol: 0.5 }); f?.sprite.squash(); };
  yard.scene = { down: hop, shush: hop };
  kit.say(LINES.gulpedKey);
  const wheels = tractor.findAll('.spin');
  const to = { x: s.cart.x + s.cartWidth / 2 + (kit.stage.portrait ? -40 : 60), y: s.cart.y - 20 };
  yard.sounds.thing('tractor', { vol: 0.7 });
  await kit.tween(900, k => {
    tractor.set({ x: lerp(s.patch.x, to.x, k), y: lerp(s.patch.y, to.y, k * k), scale: lerp(1, 1.35, k), rot: 8 * Math.sin(Math.PI * k) });
    wheels.forEach(w => w.setAttribute('transform', `rotate(${k * 360})`));
  }, 'inOut');
  kit.sfx('thud', { pitch: 1.8 });
  kit.sfx('click');
  yard.cart.wiggle();
  yard.riders.forEach((f, i) => kit.after(i * 40, () => { f.mood('happy'); f.sprite.squash(); }));
}
