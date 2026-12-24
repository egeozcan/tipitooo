// Looking for somebody: what a hider does while it is tickled, what happens when it bursts out laughing,
// and how the wood helps when the child is stuck.
import { Tank, shove } from './tickle.js';
import { LINES } from './lines.js';
import { clamp } from './paint.js';

const HIDER_MS = 2000;
const TELL_MS = 3500;
const NO_TOUCH_MS = 6000;
const NO_LUCK_MS = 10000;
const SEAT_AT = 1400; // after the burst: the hop up the hill
const HOP_MS = 700;

export class Search {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    this.seated = [];
    this.finds = [];
    this.lastBurst = -1e4;
    this.resetHelp();
    world.onTrick = thing => this.tried(thing);
  }

  get wanted() { return this.world.friends.filter(f => f.wanted); }

  // --- hiding ---
  hide(friend, { ms = HIDER_MS, onFull = () => this.found(friend) } = {}) {
    friend.wanted = true;
    friend.tank = new Tank(ms, { onGrow: g => this.grow(friend, g), onFull });
    friend.tickle = touch => {
      shove(friend.jelly, touch);
      friend.tank.touch(touch);
      if (friend.chuckle.due(touch)) this.squirm(friend);
    };
  }

  grow(friend, g) {
    this.sinceLuck = 0;
    const { dials: d } = friend;
    const { zest } = this.world.hand;
    if (g >= 0.25 && !friend.peeking) {
      friend.peeking = true;
      friend.dial('eyes', 1, 260, 'back');
      this.kit.sfx('pop', { pitch: 1.5, vol: 0.6 });
    }
    const near = clamp((g - 0.6) / 0.4, 0, 1);
    d.swell = 0.15 * near;
    d.glow = near;
    d.shiver = near > 0 ? 1 : 0.35 * zest;
    d.wriggle = 1;
    d.zest = zest;
    if (zest > 0.8 && this.kit.chance(0.12)) {
      const { x, y } = friend.at();
      this.world.debris.leaves(x, y, 1, { power: 0.9 });
    }
  }

  // One syllable of held-in laughter: a snort, then a squeak of its own laugh, then "mmff".
  squirm(friend) {
    const { laughs, hand } = this.world;
    const { g } = friend.tank;
    const leaks = g > 0.6 && hand.zest > 0.55 && this.kit.chance(0.5);
    laughs.syllable(friend.kind, { g, zest: hand.zest, kind: g < 0.25 ? 'snort' : g > 0.6 && !leaks ? 'mmff' : 'ha', vol: 0.75 + g * 0.4 });
    friend.bob.push(0.9 + hand.zest * 1.1);
    friend.dials.squint = 1;
    this.kit.after(95, () => { friend.dials.squint = 0; });
  }

  // --- found! ---
  found(friend) {
    const { world, kit } = this;
    const job = this.reveal(friend, this.seated.length);
    this.finds.push(job);
    friend.wanted = false;
    this.seated.push(friend);
    this.resetHelp();
    this.lastBurst = world.now;
    kit.sfx('pop', { pitch: 0.7 });
    return job;
  }

  pop(friend) {
    const { world, kit } = this;
    const { x, y } = friend.at();
    world.stack(friend);
    friend.burstOut();
    world.laughs.burst(friend.kind, () => friend.bob.push(2.4));
    world.debris.leaves(x, y - 10, 12, { floor: y + 90 });
    kit.sfx('whoosh', { pitch: 1.2 });
    friend.sprite.squash();
  }

  async reveal(friend, order) {
    const { world, kit } = this;
    const { acts, talk } = world;
    const early = world.now - this.lastBurst < 1000;
    world.sit(friend);
    friend.r = 85;
    friend.giggling = true;
    this.pop(friend);
    acts.compare();
    kit.after(200, () => talk.bramble(LINES.B.found[friend.kind], { queue: early }));
    await kit.wait(SEAT_AT);
    await this.climb(friend, order);
    await (order === 0 ? this.firstToKnow(friend) : this.getsIt(friend));
  }

  async climb(friend, order) {
    const { world, kit } = this;
    friend.setMood('open');
    friend.pose = 'up';
    friend.shrinkHat(HOP_MS);
    friend.dial('shade', 0, 300);
    kit.sfx('whoosh', { pitch: 0.9, vol: 0.6 });
    await friend.mover.fly(world.seat(order), { ms: HOP_MS, height: 130 });
    friend.seated = true;
    friend.r = 65;
    friend.sprite.squash();
    friend.pose = 'rest';
    kit.sfx('drop', { pitch: 1.1 });
    world.front.jelly.push(order % 2 ? 40 : -40);
  }

  // It sits down on a hill that breathes.
  async getsIt(friend) {
    const { kit, world } = this;
    friend.dial('gazeY', 1.2, 160);
    friend.setMood('wide');
    await kit.wait(260);
    friend.pose = 'mouth';
    friend.dial('shiver', 0.7, 100);
    world.laughs.syllable(friend.kind, { kind: 'mmff', vol: 0.7 });
    await kit.wait(340);
    friend.giggling = false;
    friend.setMood('held');
    kit.after(900, () => { friend.dial('shiver', 0, 300); friend.dial('gazeY', 0, 300); });
  }

  async firstToKnow(friend) {
    const { kit, world } = this;
    world.front.dial('puff', 0.028, 380).then(() => world.front.dial('puff', 0, 700, 'inOut'));
    if (world.swapped) kit.sfx('snore', { vol: 0.8 });
    friend.setMood('wide');
    friend.dial('gazeY', 1.3, 160);
    await kit.wait(450);
    friend.dial('gazeY', -0.4, 140);
    await kit.wait(350);
    world.wink();
    if (world.swapped) friend.dial('tilt', 14, 200);
    friend.dial('gazeY', world.swapped ? -1 : 1.3, 140);
    if (world.swapped) friend.dial('gazeX', 1.4, 200);
    await kit.wait(500);
    friend.pose = 'mouth';
    world.laughs.syllable(friend.kind, { kind: 'mmff', vol: 0.9 });
    friend.dial('shiver', 0.8, 120);
    await kit.wait(500);
    friend.giggling = false;
    friend.setMood('held');
    kit.after(700, () => ['shiver', 'gazeX', 'gazeY', 'tilt'].forEach(n => friend.dial(n, 0, 300)));
  }

  // Resolves when everybody is found and all the hopping and talking is over.
  async allFound(count) {
    while (this.seated.length < count) await this.kit.wait(60);
    await Promise.all(this.finds);
    while (this.world.talk.speaking && this.world.now - this.lastBurst < 5000) await this.kit.wait(60);
  }

  // --- help ---
  resetHelp() {
    this.hush = 0;
    this.sinceTouch = 0;
    this.sinceLuck = 0;
    this.tellIn = TELL_MS;
    this.showIn = 0;
    this.lastTouches = this.world.hand.touches;
    this.triedThings = new Set();
  }

  // Tickling something ordinary helps: a hider close by can't hold it in.
  tried(thing) {
    const near = this.nearestHider(thing.at());
    if (!near) return;
    near.tell(true);
    this.world.laughs.syllable(near.kind, { kind: 'snort', vol: 1 });
    if (this.triedThings.has(thing)) return;
    this.triedThings.add(thing);
    this.moreHelp();
  }
  nearestHider(pt) {
    const far = f => { const p = f.at(); return Math.hypot(p.x - pt.x, p.y - pt.y); };
    return this.wanted.sort((a, b) => far(a) - far(b))[0];
  }

  update(dt) {
    const hider = this.wanted.find(f => !f.walking);
    for (const f of this.world.friends) if (f.wanted && !f.tank.fuel) this.calm(f, dt);
    if (!hider) return;
    if (this.world.hand.touches !== this.lastTouches || this.world.hand.finger) {
      this.lastTouches = this.world.hand.touches;
      this.sinceTouch = 0;
      this.everTouched = true;
    }
    this.sinceTouch += dt;
    this.sinceLuck += dt;
    if (this.sinceTouch > NO_TOUCH_MS || this.sinceLuck > NO_LUCK_MS) this.moreHelp();
    this.tellIn -= dt;
    if (this.tellIn < 0) this.tellAll();
    if (this.hush >= 2) hider.dials.shiver = Math.max(hider.dials.shiver, 0.45);
    if (this.hush >= 3) this.showFace(hider, dt);
  }
  calm(friend, dt) {
    const { dials: d } = friend;
    const k = Math.min(1, dt / 220);
    d.shiver -= d.shiver * k;
    d.zest -= d.zest * k; // its eyes stop rolling
    if (!friend.telling) d.wriggle -= d.wriggle * k;
  }

  tellAll() {
    this.tellIn = this.hush ? 2500 : TELL_MS;
    this.wanted.filter(f => !f.walking && !f.tank.fuel).forEach((f, i) => this.kit.after(i * 420, () => {
      if (!f.wanted || f.walking) return;
      f.tell(this.hush > 0);
      if (this.hush) this.world.laughs.syllable(f.kind, { kind: 'snort', vol: 0.8 });
    }));
  }

  moreHelp() {
    this.sinceTouch = 0;
    this.sinceLuck = 0;
    this.hush++;
    const hider = this.wanted.find(f => !f.walking);
    if (!hider) return;
    if (this.hush === 1) {
      hider.tell(true);
      this.world.laughs.syllable(hider.kind, { kind: 'snort', vol: 1.2 });
    }
    if (this.hush === 2) this.giveAway(hider);
    if (this.hush >= 2 && this.everTouched) this.kit.miss();
  }

  // Everybody except Bramble knows where it is.
  giveAway(hider) {
    const { world } = this;
    const target = hider.at();
    world.butterfly.outing([target], () => this.tickledByButterfly(hider));
    this.seated.filter(f => f.seated && !f.giggling).forEach(f => {
      f.setMood('open');
      f.point(target);
      this.kit.after(2600, () => { if (f.pose === 'point') world.hush(f); });
    });
    world.acts.searchHat(2200);
  }
  async tickledByButterfly(hider) {
    if (!hider.wanted) return;
    hider.tell(true);
    hider.jelly.push(150);
    this.world.laughs.syllable(hider.kind, { g: 0.4, vol: 0.9 });
    await this.kit.wait(130);
    this.world.laughs.syllable(hider.kind, { g: 0.55, vol: 0.9 });
    await this.kit.wait(500);
  }
  showFace(hider, dt) {
    this.showIn -= dt;
    if (this.showIn > 0 || hider.tank.fuel) return;
    this.showIn = 2000;
    hider.peep(1, 700);
    this.kit.sfx('pop', { pitch: 1.2, vol: 0.5 });
  }
}

