// Everybody who isn't Olga: the six friends, the farmer with the key, and the wish bubble.
import { FRIENDS, farmer as farmerArt, poseFarmer } from './friends.js';
import { LENGTH, THING_ART, THING_OF, signature, transformOf } from './things.js';
import { art } from './paper.js';
import { lerp } from './neck.js';
import { bubble as bubbleArt, tractor } from './scenery.js';
import { spots } from './layout.js';

// Walks a sprite between two places that are looked up on every frame, so the screen may turn on the way.
export function travel(kit, sprite, from, to, ms, { steps = 4, hop = 12, lean = 4, ease = 'linear' } = {}) {
  const mine = (sprite.trip = {});
  return kit.tween(ms, k => {
    if (sprite.trip !== mine || sprite.removed) return;
    const a = from(), b = to(), beat = k * steps * Math.PI;
    sprite.set({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.abs(Math.sin(beat)) * hop, scale: lerp(a.scale ?? 1, b.scale ?? 1, k), rot: k === 1 ? 0 : Math.sin(beat) * lean });
  }, ease);
}

export class Friend {
  constructor(kit, sounds, who) {
    Object.assign(this, { kit, sounds, who, ...FRIENDS[who] });
    this.thing = THING_OF[who];
    this.has = true;       // does it have its own thing right now?
    this.seat = null;      // its place on the cart
    this.sprite = null;
    this.playing = null;
  }

  // The cart, the grass and the ride are different worlds, so the drawing is made anew in each.
  appear(place, { parent, scale = 1, layer = 'main', shadow = true, front = true } = {}) {
    this.sprite?.remove();
    this.sprite = this.kit.stage.add(`${shadow ? art.shadow(this.width, 15) : ''}<g class="figure">${this.art()}</g>`, { ...place, scale, layer, parent });
    if (!front) this.sprite.back();
    const s = this.sprite;
    this.figure = s.find('.figure');
    this.slotEl = s.find('.slot');
    this.wear();
    this.idle();
    return s;
  }
  find(sel) { return this.sprite.find(sel); }
  wear() {
    const [x, y, size] = this.slot;
    this.slotEl.innerHTML = this.has ? `<g class="mine">${THING_ART[this.thing]()}</g>` : '';
    this.slotEl.setAttribute('transform', `translate(${x} ${y}) scale(${size})`);
    this.mood(this.has ? 'glad' : 'plain');
  }
  idle() { this.sprite.breathe(0.02, 2200 + this.width * 6); }
  // Where a thing lands that flies to its owner, and where one is tried on that isn't its own.
  spotOf([x, y]) {
    const c = this.sprite.center(), scale = this.sprite.scale;
    return { x: c.x + x * scale, y: c.y + y * scale };
  }

  mood(name) {
    const joy = name === 'happy';
    this.find('.eyes').setAttribute('display', joy ? 'none' : 'inline');
    this.find('.joy').setAttribute('display', joy ? 'inline' : 'none');
    this.mouth(joy);
  }
  mouth(open) {
    this.sprite.findAll('.shut').forEach(el => el.setAttribute('display', open ? 'none' : 'inline'));
    this.sprite.findAll('.open').forEach(el => el.setAttribute('display', open ? 'inline' : 'none'));
  }

  // The whole body does the dance of a thing: its own, or the one it is trying on.
  dance(thing = this.thing, more = null) {
    const mine = (this.playing = {});
    const ms = LENGTH[thing], figure = this.figure, sprite = this.sprite;
    const beats = Math.max(1, Math.round(ms / 260));
    return this.kit.tween(ms, k => {
      if (this.playing !== mine || sprite.removed) return;
      const move = signature(thing, k === 1 ? -1 : k * ms);
      figure.setAttribute('transform', transformOf(move, 0, -4));
      more?.(move, k, beats);
    }, 'linear');
  }

  // With its own mouth.
  async call() {
    this.mouth(true);
    await this.dance();
    if (!this.sprite.removed) this.mouth(false);
  }
  mimic() {
    this.sounds.touch(() => this.sounds.mimic(this.thing));
    return this.call();
  }
  // With its own thing.
  play() {
    const mine = this.find('.mine');
    return this.dance(this.thing, move => mine?.setAttribute('transform', transformOf(move)));
  }
  touched() {
    if (!this.has) return this.mimic();
    this.sounds.touch(() => this.sounds.thing(this.thing));
    return this.play();
  }

  giggle(pitch = 1) {
    this.mood('happy');
    this.kit.sfx('giggle', { pitch, vol: 0.5 });
    const s = this.sprite;
    this.kit.after(900, () => { if (this.sprite === s && !s.removed) this.mood('plain'); });
    return this.sprite.nod();
  }

  async walkIn(ms = 600) {
    const { kit } = this;
    this.appear(spots(kit).offstage);
    this.kit.sfx('tap', { pitch: this.who === 'cow' ? 0.5 : 0.9, vol: 0.5 });
    await travel(kit, this.sprite, () => spots(kit).offstage, () => spots(kit).ask, ms, { steps: this.who === 'duck' ? 0 : this.who === 'cow' ? 3 : 5, hop: this.who === 'chick' ? 40 : 14 });
    this.sprite.squash();
  }

  // Got it back: 800 ms of joy, each in its own way.
  async rejoice() {
    this.has = true;
    this.wear();
    this.mood('happy');
    this.sprite.squash();
    const { kit, sprite } = this;
    await kit.tween(800, k => { if (!sprite.removed) JOY[this.who]?.(this, k); }, 'linear');
  }
}

const set = (friend, sel, transform) => friend.find(sel)?.setAttribute('transform', transform);
const arc = k => Math.sin(Math.PI * k);
const JOY = {
  // The ball bounces on the nose.
  puppy: (f, k) => {
    const up = k < 0.9 ? Math.abs(Math.sin(k * Math.PI * 3)) : 0;
    set(f, '.slot', k > 0.92 ? `translate(${f.slot[0]} ${f.slot[1]}) scale(${f.slot[2]})` : `translate(-4 ${-168 - 60 * up}) scale(.46)`);
    set(f, '.ear-l', `rotate(${22 * Math.sin(k * 20)} -56 -176)`);
    set(f, '.ear-r', `rotate(${-22 * Math.sin(k * 20)} 56 -176)`);
    set(f, '.tail', `rotate(${24 * Math.sin(k * 36)} 44 -40)`);
  },
  // The cap flies up; wide awake at last.
  rooster: (f, k) => {
    set(f, '.cap', `translate(0 ${-70 * arc(k)}) rotate(${40 * arc(k)} 0 -170)`);
    set(f, '.tail', `rotate(${-12 * arc(k)} 40 -40)`);
  },
  // Pours itself a cup.
  pig: (f, k) => {
    const tip = arc(Math.min(1, k * 1.3));
    set(f, '.slot', `translate(${f.slot[0] + 100 * tip} ${f.slot[1] - 74 * tip}) rotate(${26 * tip}) scale(${f.slot[2]})`);
    set(f, '.cup', `translate(${-8 * tip} ${-14 * arc(Math.max(0, k * 1.6 - 0.6))})`);
  },
  // Rides one little circle.
  duck: (f, k) => {
    f.sprite.fx = { ...f.sprite.fx, x: Math.sin(k * Math.PI * 2) * 60, y: (Math.cos(k * Math.PI * 2) - 1) * 14, sx: Math.cos(k * Math.PI * 2) >= 0 || k > 0.98 ? 1 : -1 };
    f.sprite.findAll('.spokes').forEach(el => el.setAttribute('transform', `rotate(${k * 720})`));
    f.sprite.render();
  },
  // Swings her chin, proud.
  cow: (f, k) => {
    set(f, '.head', `rotate(${9 * Math.sin(k * Math.PI * 4) * (1 - k)} -10 -110)`);
    const [x, y, size] = f.slot;
    set(f, '.slot', `translate(${x} ${y}) rotate(${26 * Math.sin(k * Math.PI * 4 - 0.6) * (1 - k)} 0 -76) scale(${size})`);
  },
  chick: (f, k) => {
    f.sprite.fx = { ...f.sprite.fx, y: -46 * Math.abs(Math.sin(k * Math.PI * 4)) * (1 - k * 0.5) };
    set(f, '.wing-l', `rotate(${36 * Math.sin(k * 40)} -38 -50)`);
    set(f, '.wing-r', `rotate(${-36 * Math.sin(k * 40)} 38 -50)`);
    f.sprite.render();
  },
};

// --- the bubble with the picture of what is missing ---
const PICTURES = { tractor: () => `<g transform="scale(.7)">${tractor()}</g>` };

const PICTURE_SIZE = { tinybell: 1, bikebell: 0.8 };

export class Bubble {
  constructor(kit) {
    this.kit = kit;
    this.sprite = kit.stage.add(bubbleArt(), { scale: 0 });
    this.thing = null;
    this.sprite.float(5, 3000);
  }
  // from: the feet of whoever is thinking. tall: how far above them the dots end.
  place(from, tall = this.tall ?? 220) {
    this.tall = tall;
    const spot = spots(this.kit).bubble;
    this.sprite.set(spot);
    // Three dots lead from the picture down to whoever is thinking of it.
    const top = { x: from.x - spot.x, y: from.y - tall - spot.y };
    this.sprite.find('.tail').innerHTML = [[0, 15], [0.45, 10], [0.85, 6]].map(([k, r]) =>
      `<circle cx="${lerp(top.x * 0.45, top.x, k)}" cy="${lerp(110, Math.max(128, top.y), k)}" r="${r}" fill="#fff"/>`).join('');
  }
  show(thing) {
    this.thing = thing;
    this.kit.sfx('pop', { pitch: 1.2, vol: 0.6 });
    this.sprite.find('.pic').innerHTML = `<g transform="scale(${PICTURE_SIZE[thing] || 0.88})"><g class="mine">${(PICTURES[thing] || THING_ART[thing])()}</g></g>`;
    return this.sprite.to({ scale: 1 }, 260, 'back');
  }
  hide(ms = 160) {
    this.thing = null;
    return this.sprite.to({ scale: 0 }, ms, 'in');
  }
  // The picture dances silently, so the match can be made by eye as well as by ear.
  play() {
    if (!this.thing) return Promise.resolve();
    const thing = this.thing, mine = (this.playing = {});
    const pic = this.sprite.find('.mine'), ms = LENGTH[thing];
    const steam = this.sprite.find('.steam');
    return this.kit.tween(ms, k => {
      if (this.playing !== mine) return;
      pic.setAttribute('transform', transformOf(signature(thing, k === 1 ? -1 : k * ms)));
      steam?.setAttribute('opacity', k === 1 ? 0 : k * 0.9);
    }, 'linear');
  }
}

// --- the farmer ---
const LIFT = { stand: 190, sit: 218 }; // how high above the feet the key is held
const DROP = 60;                         // how far the farmer sinks when sitting down

export class Farmer {
  constructor(kit) {
    this.kit = kit;
    this.sitting = false;
    this.keyUp = false;
    this.sprite = kit.stage.add(`${art.shadow(84, 14)}<rect x="-110" y="-240" width="220" height="240" fill="transparent"/>
      <rect class="big" x="0" y="0" width="0" height="0" fill="transparent"/>${farmerArt()}<g class="key">${THING_ART.key()}</g>`, { scale: 0.6 });
    this.holds(true);
    this.carry();
  }
  find(sel) { return this.sprite.find(sel); }
  get lift() { return this.sitting ? LIFT.sit : LIFT.stand; }
  keyPoint() { return { x: this.sprite.x, y: this.sprite.y - this.lift }; }

  holds(yes) {
    this.has = yes;
    this.find('.key').setAttribute('display', yes ? 'inline' : 'none');
  }
  arms(left, right) {
    const drop = this.sitting ? DROP : 0;
    poseFarmer(sel => this.find(sel), [left[0], left[1] - drop], [right[0], right[1] - drop]);
  }
  sad(yes) {
    this.find('.sad').setAttribute('display', yes ? 'inline' : 'none');
    this.find('.shut').setAttribute('display', yes ? 'none' : 'inline');
  }
  key(x, y, rot, wiggle = 0) {
    this.find('.key').setAttribute('transform', `translate(${x + wiggle} ${y}) rotate(${rot}) scale(${1 / this.sprite.scale})`);
  }
  touchBox(on) {
    const s = this.sprite.scale, box = this.find('.big');
    const [w, h] = on ? [260 / s, (this.lift + 92) / s] : [0, 0];
    Object.entries({ x: -w / 2, y: -h, width: w, height: h }).forEach(([k, v]) => box.setAttribute(k, v));
  }

  // The key at one side, like a broom.
  carry() {
    this.keyUp = false;
    this.arms([-62, -78], [64, -108]);
    this.key(66, -120, -90);
    this.touchBox(false);
  }
  sit(yes) {
    this.sitting = yes;
    this.find('.stand').setAttribute('display', yes ? 'none' : 'inline');
    this.find('.sit').setAttribute('display', yes ? 'inline' : 'none');
    this.find('.top').setAttribute('transform', `translate(0 ${yes ? DROP : 0})`);
    this.sad(yes);
  }
  // Holds it up across, high above the hat: the picture that says "press me".
  raise() {
    this.keyUp = true;
    this.pressed = false;
    this.show(0);
    this.touchBox(true);
    this.sprite.front();
  }
  show(press, wiggle = 0) {
    const s = this.sprite.scale, y = -this.lift / s;
    const grip = 52 / s;
    this.arms([-grip, y + 8 / s + press * 6], [press ? 8 / s : grip, press ? y - 26 / s + press * 14 : y + 8 / s]);
    this.key(0, y + press * 8, 0, wiggle);
  }
  async press() {
    await this.kit.tween(90, k => this.show(k));
    await this.kit.tween(160, k => this.show(1 - k));
    if (this.keyUp) this.show(0);
  }
  jingle() {
    return this.kit.tween(LENGTH.key, k => { if (this.keyUp) this.show(0, signature('key', k === 1 ? -1 : k * LENGTH.key).dx * 1.4); }, 'linear');
  }
  async shrug() {
    if (this.keyUp) return this.sprite.wiggle();
    const top = this.find('.top'), drop = this.sitting ? DROP : 0;
    this.arms([-88, -136], [88, -136]);
    await this.kit.tween(420, k => top.setAttribute('transform', `translate(0 ${drop - 12 * Math.sin(Math.PI * k)})`));
    if (!this.keyUp && !this.busy) this.arms([-62, -78], this.has ? [64, -108] : [62, -78]);
  }
}
