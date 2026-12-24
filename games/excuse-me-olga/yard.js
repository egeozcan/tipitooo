// Builds the farm and everybody on it, keeps them in place when the screen turns, and makes
// every bit of scenery answer a touch. The story itself is told in index.js.
import { Acting } from './acting.js';
import { Air } from './air.js';
import { Belly } from './belly.js';
import { Bubble, Farmer, Friend, travel } from './cast.js';
import { FRIENDS } from './friends.js';
import { lerp, up } from './neck.js';
import { Olga } from './olga.js';
import * as scenery from './scenery.js';
import { Sounds } from './sounds.js';
import { spots } from './layout.js';

const SEAT_SCALE = 0.5;

export class Yard {
  constructor(kit, { barnGone = false } = {}) {
    this.kit = kit;
    this.t = 0;
    this.lastTouch = 0;
    this.onAnyTouch = null;
    this.scene = {};             // { down, move, up, next }: who gets the finger, and what a hint would show
    this.tractorInside = true;
    this.tractor = null;         // once it has landed, and the last key: the finale brings them along
    this.hitched = 0;            // how far the tractor has rolled from its patch to the cart
    this.key = null;
    this.prop = null;            // what the farmer looks under
    kit.stage.defs(scenery.sceneryDefs());
    this.sounds = new Sounds(kit);
    this.air = new Air(kit);
    this.buildScenery(barnGone);
    this.farmer = new Farmer(kit);
    this.farmerAt = 'away';
    this.buildCart();
    this.olga = new Olga(kit);
    this.acting = new Acting(kit, this.olga, this.sounds);
    this.belly = new Belly(kit, this.olga, this.acting, this.sounds, {
      open: () => !!this.scene.open?.(), poked: l => this.scene.poked?.(l), pushed: l => this.scene.pushed?.(l), slipped: l => this.scene.slipped?.(l), left: l => this.scene.left?.(l), touched: where => this.tickle(where),
    });
    this.bubble = new Bubble(kit);
    this.friends = Object.fromEntries(Object.keys(FRIENDS).map(who => [who, new Friend(kit, this.sounds, who)]));
    this.asking = null;
    this.wireTouches();
    this.stopArranging = kit.onLayout(() => this.arrange());
    this.stopFrame = kit.frame((dt, t) => this.step(dt, t));
  }

  step(dt, t) {
    this.t = t;
    this.belly.step(dt, t);
    this.scene.step?.(dt, t);
    this.acting.step(dt, t);
    this.olga.draw();
  }

  // Clears the stage for the ride. The friends are drawn anew over there.
  close() {
    this.stopFrame();
    this.stopArranging();
    this.pointer.off();
    const { stage } = this.kit;
    stage.background(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${this.kit.color.sun.light}"/>`);
    [this.ground, this.sun, ...this.clouds, this.barn, this.patch, this.farmer.sprite, ...this.riders.map(f => f.sprite), this.cart, this.olga.sprite, this.bubble.sprite, this.tractor, this.key, this.prop].forEach(s => s?.remove());
    this.scene = {};
  }

  // --- building ---
  buildScenery(barnGone) {
    const { stage } = this.kit;
    this.ground = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
    this.sun = stage.add(scenery.sun(), { layer: 'back', scale: 0.68 });
    this.clouds = [210, 170].map((w, i) => stage.add(scenery.cloudPuff(w), { layer: 'back' }).float(6, 5200 + i * 900));
    this.barn = stage.add(barnGone ? scenery.barnPatch() : scenery.barn(), { layer: 'back' });
    this.barnGone = barnGone;
    this.patch = stage.add(scenery.patch(), { layer: 'back' });
  }

  buildCart() {
    this.cart = this.kit.stage.add('<rect class="box" fill="transparent"/><g class="hay"></g><g class="riders"></g><g class="planks"></g>');
    this.riders = [];
  }

  arrange() {
    const { kit } = this, { stage } = kit, s = spots(kit);
    stage.background(scenery.yard(stage.portrait));
    this.sun.set(s.sun);
    this.clouds.forEach((c, i) => c.set(s.clouds[i]));
    this.barn.set(s.barn);
    this.patch.set(s.patch);
    this.arrangeCart(s);
    this.placeFarmer();
    this.olga.sprite.set(s.olga);
    if (this.olga.look.pose.length) this.olga.setPose(up(stage.portrait));
    this.acting?.settle();
    if (this.asking?.sprite && !this.asking.away) {
      this.asking.sprite.set({ ...s.ask, rot: 0 });
    }
    this.bubble.place(s.ask);
    this.prop?.set({ x: s.lookUnder.x, y: s.lookUnder.y });
    this.key?.set(s.finaleKey);
    this.placeTractor();
    this.scene.arrange?.(s);
    if (stage.portrait) this.cart.front(); else { this.cart.back(); this.farmer.sprite.back(); }
    if (this.farmer.keyUp) this.farmer.sprite.front();
  }

  arrangeCart(s) {
    const { cart } = this, art = scenery.cart(s.cartWidth, s.haystack);
    cart.set(s.cart);
    cart.find('.hay').innerHTML = art.back;
    cart.find('.planks').innerHTML = art.front;
    const [x, y, width, height] = s.cartBox;
    Object.entries({ x, y, width, height }).forEach(([k, v]) => cart.find('.box').setAttribute(k, v));
    this.riders.forEach(f => f.sprite.set(this.seatOf(f)));
  }
  seatOf(friend) {
    const s = spots(this.kit), seat = s.seats[friend.seat];
    return { x: seat.x - s.cart.x, y: seat.y - s.cart.y };
  }

  placeTractor() {
    if (!this.tractor) return;
    const s = spots(this.kit), k = this.hitched;
    const to = { x: s.cart.x + s.cartWidth / 2 + (this.kit.stage.portrait ? -40 : 60), y: s.cart.y - 20 };
    this.tractor.set({ x: lerp(s.patch.x, to.x, k), y: lerp(s.patch.y, to.y, k * k), scale: lerp(1, 1.35, k), rot: 8 * Math.sin(Math.PI * k) });
  }

  // --- friends on and off the cart ---
  // Hops onto the cart, 600 ms, and stays there.
  async board(friend) {
    const { kit } = this;
    friend.seat ??= this.riders.length;
    friend.away = true;
    const ask = () => spots(kit).ask, seat = () => ({ ...spots(kit).seats[friend.seat], scale: SEAT_SCALE });
    kit.sfx('whoosh', { vol: 0.35, pitch: 1.4 });
    await travel(kit, friend.sprite, ask, seat, 600, { steps: 1, hop: 170, lean: 0 });
    this.sit(friend);
    kit.sfx('thud', { vol: 0.35, pitch: 1.6 });
    this.cart.squash();
  }
  sit(friend) {
    friend.away = false;
    if (this.asking === friend) this.asking = null;
    friend.appear(this.seatOf(friend), { parent: this.cart.find('.riders'), scale: SEAT_SCALE, shadow: false, front: friend.seat < 3 });
    if (!this.riders.includes(friend)) this.riders.push(friend);
  }
  // Empty-handed again: hops down from the cart to ask for its thing.
  async hopDown(friend) {
    const { kit } = this;
    const seat = () => ({ ...spots(kit).seats[friend.seat], scale: SEAT_SCALE }), ask = () => spots(kit).ask;
    this.riders = this.riders.filter(f => f !== friend);
    friend.away = true;
    friend.appear(seat(), { scale: SEAT_SCALE });
    this.asking = friend;
    this.listen(friend);
    await travel(kit, friend.sprite, seat, ask, 600, { steps: 1, hop: 170, lean: 0 });
    friend.away = false;
    friend.sprite.set({ ...ask(), scale: 1 });
    friend.sprite.squash();
  }
  async walkIn(friend) {
    this.asking = friend;
    friend.away = true;
    const walk = friend.walkIn();
    this.listen(friend);
    await walk;
    friend.away = false;
  }
  listen(friend) { this.tap(friend.sprite, () => { friend.touched(); }, { hit: friend.width }); }

  // --- the farmer ---
  farmerSpot(at) {
    const s = spots(this.kit);
    return {
      away: { x: s.stroll.from, y: s.stroll.y, scale: 0.6 }, turn: { x: s.stroll.turn, y: s.stroll.y, scale: 0.6 }, waiting: { ...s.waiting, scale: 0.6 }, front: { ...s.ask, scale: 1 },
    }[at];
  }
  placeFarmer() {
    if (!this.farmer.busy && this.farmerAt !== 'cab') this.farmer.sprite.set({ ...this.farmerSpot(this.farmerAt), rot: 0 });
  }
  async farmerGoes(at, ms) {
    const from = this.farmerAt;
    this.farmer.busy = true;
    this.farmerAt = at;
    await travel(this.kit, this.farmer.sprite, () => this.farmerSpot(from), () => this.farmerSpot(at), ms, { steps: Math.max(3, Math.round(ms / 320)), hop: 7, lean: 3 });
    this.farmer.busy = false;
    this.placeFarmer();
  }
  // Strolls right past the tractor-shaped hole, looks under something small, and finds nothing.
  async stroll(under) {
    const { kit } = this, s = spots(kit);
    const thing = (this.prop = kit.stage.add(scenery[under](), { ...s.lookUnder, scale: 0 }));
    thing.to({ scale: 1 }, 300, 'back');
    await this.farmerGoes('turn', this.farmerAt === 'away' ? 2200 : 1100);
    await this.farmer.sprite.nod();
    const lift = kit.tween(300, k => thing.set({ y: spots(kit).lookUnder.y - 34 * k, rot: 22 * k }), 'back');
    await lift;
    await this.farmer.shrug();
    await kit.tween(200, k => thing.set({ y: spots(kit).lookUnder.y - 34 * (1 - k), rot: 22 * (1 - k) }));
    await this.farmerGoes('waiting', 1300);
    thing.to({ scale: 0 }, 300).then(() => thing.remove());
  }

  // --- touches ---
  touched() {
    this.lastTouch = this.t;
    this.onAnyTouch?.();
  }
  tap(sprite, fn, opts) {
    return this.kit.tap(sprite, pt => { this.touched(); return this.scene.shush ? this.scene.shush(pt) : fn(pt); }, opts);
  }

  wireTouches() {
    const { kit } = this;
    this.pointer = kit.pointer({
      down: p => { this.touched(); (this.scene.down || (q => this.belly.down(q)))(p); },
      move: p => { this.lastTouch = this.t; (this.scene.move || (q => this.belly.move(q)))(p); },
      up: () => { this.lastTouch = this.t; (this.scene.up || (() => this.belly.up()))(); },
    });
    this.tap(this.ground, p => this.touchGround(p));
    this.tap(this.sun, () => { kit.sfx('sparkle', { vol: 0.6 }); return this.spin(this.sun); }, { hit: 90 });
    this.clouds.forEach(c => this.tap(c, () => { kit.sfx('bubble', { pitch: 0.8 }); return c.squash(); }, { hit: 80 }));
    this.tap(this.barn, () => this.touchBarn());
    this.tap(this.patch, () => {
      kit.puff(this.patch.x, this.patch.y + 30, { color: kit.color.sand.light });
      if (this.tractorInside) this.putt(1);
      this.acting.whistle();
    });
    this.tap(this.cart, p => this.touchCart(p));
    this.tap(this.bubble.sprite, () => {
      if (!this.bubble.thing) return;
      this.sounds.touch(() => this.sounds.thing(this.bubble.thing));
      return this.bubble.play();
    });
    this.tap(this.farmer.sprite, () => this.touchFarmer());
  }

  async spin(sprite) {
    const from = sprite.rot;
    await this.kit.tween(700, k => sprite.set({ rot: from + 90 * k }), 'back');
  }
  touchGround({ x, y }) {
    const { kit } = this;
    if (y < spots(kit).horizon) { kit.sfx('bubble', { pitch: 1.3, vol: 0.4 }); kit.puff(x, y, { n: 5 }); return; }
    kit.sfx('pop', { pitch: kit.rand(0.9, 1.3), vol: 0.6 });
    const flower = kit.stage.add(scenery.oneDaisy(), { x, y, scale: 0, layer: 'back' });
    flower.to({ scale: 1 }, 300, 'elastic').then(() => kit.wait(2400)).then(() => flower.to({ scale: 0 }, 260)).then(() => flower.remove());
  }
  touchBarn() {
    const { kit, barn } = this;
    if (this.barnGone) { kit.puff(barn.x, barn.y + 60, { color: kit.color.sand.light }); kit.sfx('rustle'); return; }
    kit.sfx('thud', { vol: 0.6 });
    const door = barn.find('.door');
    const bucket = kit.stage.add(scenery.bucket(), { x: barn.x, y: barn.y + 70, scale: 0.3, layer: 'back' });
    bucket.hop(barn.x + 100, barn.y + 120, 500, 70).then(() => { kit.sfx('ding', { vol: 0.5, pitch: 0.7 }); return kit.wait(900); }).then(() => bucket.to({ opacity: 0 }, 300)).then(() => bucket.remove());
    bucket.to({ scale: 0.8 }, 300);
    return kit.tween(700, k => door.setAttribute('transform', `translate(-46 0) scale(${(1 - 0.75 * Math.sin(Math.PI * k)).toFixed(3)} 1) translate(46 0)`), 'linear');
  }
  nearestRider({ x, y }) {
    const s = spots(this.kit);
    return [...this.riders].sort((a, b) => Math.hypot(s.seats[a.seat].x - x, s.seats[a.seat].y - 50 - y) - Math.hypot(s.seats[b.seat].x - x, s.seats[b.seat].y - 50 - y))[0];
  }
  touchCart(p) {
    const friend = this.nearestRider(p);
    if (friend) { friend.touched(); return; }
    this.kit.sfx('rustle');
    this.cart.wiggle();
  }
  touchFarmer() {
    if (this.scene.key) return this.scene.key();
    this.farmer.press();
    this.farmer.shrug();
    this.beep();
  }

  // The tractor answers its key, from wherever it is.
  beep() {
    if (!this.tractorInside) return this.kit.sfx('ding', { vol: 0.5 });
    this.sounds.touch(() => this.sounds.thing('beep', { clear: 0.35 }));
    this.acting.headlights();
  }
  putt(times = 2) {
    this.sounds.aside(() => this.sounds.thing('tractor', { clear: 0, vol: times > 1 ? 1.3 : 0.9 }));
    this.acting.jiggle(2);
  }

  tickle(where) {
    const { kit, acting, belly } = this;
    const answers = {
      belly: () => { kit.sfx('rustle'); acting.jiggle(1.6); belly.inside.forEach(l => { l.nudge = { x: kit.rand(-6, 6), y: kit.rand(-6, 6) }; }); },
      neck: () => { kit.sfx('giggle', { pitch: 1.4, vol: 0.6 }); belly.sendRipple(); acting.show({ mood: 'happy' }, 500); },
      bow: () => { belly.whirl(1.6); for (let i = 0; i < 6; i++) kit.after(i * 55 + i * i * 6, () => kit.sfx('click', { pitch: 1 - i * 0.05 })); },
      head: () => { kit.sfx('squeak'); acting.batLashes(); },
      tail: () => { kit.sfx('rustle', { pitch: 1.2 }); acting.shiverAt = this.t + 5000; this.air.feathers(acting.world({ x: -260, y: -60 }), 1); },
      leg: () => { kit.sfx('boing', { vol: 0.6 }); acting.footTap(); acting.hop(0.5); },
    };
    answers[where]?.();
  }
}
