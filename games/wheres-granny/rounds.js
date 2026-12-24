// The four rounds of looking for Granny.
import { shove } from './tickle.js';
import { LINES } from './lines.js';
import { flowerHead, path } from './paint.js';

const PLINKS = ['C5', 'D5', 'E5', 'F5', 'G5', 'F5', 'G5', 'C6'];
const SAY_AFTER_CHEER = 700;
const SAY_AFTER_FIND = 2600;
const CHASE_MS = 1300; // of tickling at each hiding place

// A rubbing move over p, as the hint hand shows it.
export const rub = p => ({ path: Array.from({ length: 8 }, (_, i) => ({ x: p.x + (i % 2 ? 65 : -65), y: p.y - 20 + (i * 40) / 7 })) });

export class Rounds {
  constructor(world, search) {
    Object.assign(this, { world, search, kit: world.kit });
    this.plains = [];
    world.stage = dt => search.update(dt);
    this.move = () => this.searchMove();
  }

  searchMove() {
    const hider = this.search.wanted.find(f => !f.walking && f.dials.grown === 1);
    if (hider) return rub(hider.at());
    const last = this.search.seated.at(-1);
    return last?.seated ? { tap: last } : null;
  }

  // --- coming and going ---
  async clear() {
    const old = this.plains;
    this.plains = [];
    old.forEach((thing, i) => this.kit.after(i * 60, () => thing.sink()));
  }
  // Springs up look-alikes in the four places, one of them alive.
  grow(name, kind) {
    const { world, kit, search } = this;
    const places = kit.shuffle([0, 1, 2, 3]);
    const friend = world.addFriend(kind, world.spotIn(places[0]));
    friend.set({ grown: 0 });
    const ghosts = places.slice(1).map((place, i) => world.addPlain(name, this.sized(world.spotIn(place), name, i), { variant: i, grown: 0 }));
    this.plains.push(...ghosts);
    world.sortByDepth();
    kit.shuffle([friend, ...ghosts]).forEach((thing, i) => kit.after(i * 70, () => {
      if (thing !== friend) return thing.rise();
      kit.sfx('pop', { pitch: 1 + i * 0.13 });
      friend.dial('grown', 1, 350, 'back').then(() => { friend.dials.grown = 1; });
      return null;
    }));
    return friend;
  }
  sized(spot, name, i) {
    if (name !== 'mushroom') return spot;
    const scale = [0.86, 1.12, 0.98][i];
    return () => ({ ...spot(), scale });
  }

  // From one round to the next: the light turns, the old things sink, Bramble looks into her hat.
  async change(round) {
    const { world, kit } = this;
    world.warmTo(round / 3);
    [world.front, ...(world.swapped ? [world.behind] : [])].forEach(hill => hill.dial('moss', [1, 0.75, 0.5, 0.25][round], 1400));
    this.clear();
    await kit.wait(SAY_AFTER_CHEER);
  }

  // --- round 1: hopeless hiders ---
  async hopelessHiders() {
    const { world, kit, search } = this;
    const kinds = kit.shuffle(['stag', 'rabbit', 'fox', 'pangolin']).slice(0, 3);
    const places = kit.shuffle([0, 1, 2, 3]);
    const hiders = kinds.map((kind, i) => world.addFriend(kind, world.spotIn(places[i])));
    hiders.forEach(f => search.hide(f));
    this.plains.push(world.addPlain('rock', world.spotIn(places[3])));
    world.sortByDepth();
    world.talk.instruct(LINES.round1);
    world.picture.shown = 1;
    world.bramble.pose = 'picture';
    world.update(1, 0); // the very first picture is complete
    kit.after(1200, () => this.showHow(hiders[1]));
    kit.after(3600, () => { if (!world.acts.busy) world.acts.reset(); world.acts.gagging = true; });
    await search.allFound(3);
  }
  // Nobody has touched anything yet: a butterfly shows who, and how.
  showHow(hider) {
    if (this.world.hand.touches || !hider.wanted) return;
    this.world.butterfly.outing([hider.at()], () => this.search.tickledByButterfly(hider));
  }

  // --- round 2: pretenders ---
  async pretenders() {
    const { world, kit, search } = this;
    const tortoise = this.grow('rock', 'tortoise');
    search.hide(tortoise);
    world.talk.instruct(LINES.round2);
    while (tortoise.wanted) await kit.wait(40);
    this.clear();
    await kit.wait(1400);
    const mole = this.grow('mushroom', 'mole');
    search.hide(mole);
    kit.after(SAY_AFTER_FIND - 1400, () => { if (mole.wanted) world.talk.instruct(LINES.round2b); });
    await search.allFound(5);
  }

  // --- round 3: the one with toes ---
  async theOneWithToes(kind) {
    const { world, search } = this;
    const runner = this.grow(kind === 'bear' ? 'bush' : 'sapling', kind);
    this.runner = runner;
    world.talk.instruct(LINES.round3[kind]);
    await this.tickledFull(runner);
    world.talk.tipi(LINES.ranAway);
    await this.runTo(runner, () => world.place('inFlowers'), { arrive: () => this.wearFlower(runner) });
    await this.tickledFull(runner);
    await this.runTo(runner, () => world.place('besideLog'), { hide: false });
    await this.behindTheLog(runner);
    await this.tickledFull(runner);
    runner.lendToes(null);
    this.hooks.remove();
    await this.runTo(runner, world.seat(5, runner.art.thin), { ms: 1800, arrive: () => this.besideBramble(runner) });
    await this.tickledFull(runner);
    await this.topple(runner);
    await search.allFound(6);
  }

  tickledFull(friend) {
    return new Promise(done => this.search.hide(friend, { ms: CHASE_MS, onFull: () => { friend.wanted = false; done(); } }));
  }

  async runTo(friend, spot, { ms = 1600, hide = true, arrive } = {}) {
    const { world, kit, search } = this;
    search.resetHelp();
    friend.set({ swell: 0, glow: 0, shiver: 0 });
    friend.walking = true;
    this.skittish(friend);
    kit.sfx('squeak', { pitch: 1.2 });
    kit.after(110, () => kit.sfx('squeak', { pitch: 0.8 }));
    friend.dial('eyes', 1, 100);
    friend.jelly.push(120);
    await friend.dial('legs', 1, 260, 'back');
    world.stack(friend);
    await friend.walk(spot, { ms, onStep: i => kit.note(PLINKS[i], { type: 'marimba', ms: 90, vol: 0.45 }) });
    if (!hide) return;
    await this.settle(friend);
    arrive?.();
  }
  async settle(friend) {
    friend.walking = false;
    friend.seated = false;
    this.world.sortByDepth();
    friend.dials.tilt = 0;
    friend.peeking = false;
    friend.dial('eyes', 0, 160);
    await friend.dial('legs', 0, 180, 'in');
    friend.sprite.squash();
    this.kit.sfx('drop', { pitch: 0.8 });
  }
  // Touched on the run it only squeaks and hops.
  skittish(friend) {
    const { kit } = this;
    let ready = true;
    friend.tickle = touch => {
      shove(friend.jelly, touch, 0.5);
      if (!ready) return;
      ready = false;
      kit.after(400, () => { ready = true; });
      kit.sfx('squeak', { pitch: kit.rand(1, 1.4) });
      friend.mover.jump(330);
    };
  }

  wearFlower(friend) {
    const { color: c } = this.kit;
    const hat = friend.sprite.find('.hat');
    hat.insertAdjacentHTML('beforeend', `<g class="posy" transform="translate(${friend.art.posyAt.join(' ')})">${path('M-4 26Q-2 10 0 0H4Q4 14 6 28Z', c.leaf.shade)}${flowerHead(c.berry.light, c.sun.base, 26, 7)}</g>`);
  }

  async behindTheLog(friend) {
    const { world, kit } = this;
    friend.sprite.find('.posy')?.remove();
    const spot = () => world.place('behindLog');
    friend.mover.spot = spot;
    world.sortByDepth();
    kit.sfx('whoosh', { pitch: 1.4, vol: 0.5 });
    friend.mover.pos = { ...friend.mover.pos, ...world.place('besideLog') };
    await friend.mover.fly(spot, { ms: 380, height: 90 });
    // All its toes hold on to the top of the log, and the rest of it sinks down behind.
    const settled = this.settle(friend); // sorts everybody by depth first, so the toes can go on top
    const { foot, thin } = friend.art;
    const feet = [-1, 1].map(k => `<g transform="translate(${k * (thin ? 24 : 34)} 0) scale(.9)">${foot}</g>`).join('');
    this.hooks = kit.stage.add(feet, { ...this.logTop() });
    friend.lendToes(this.hooks);
    this.hooks.pop();
    kit.onLayout(() => { if (!this.hooks.removed) this.hooks.set(this.logTop()); });
    await settled;
  }
  logTop() {
    const { x, y } = this.world.place('log');
    return { x: x + 6, y: y - 82 };
  }

  // It stands right next to her. She leans on it.
  besideBramble(friend) {
    const { world, kit, search } = this;
    const { acts, bramble, talk } = world;
    const { thin } = friend.art;
    friend.seated = true;
    friend.r = 65;
    world.sortByDepth();
    if (thin) { // a twig among the pines is hard to see, two round eyes are not
      friend.peeking = true;
      friend.dial('eyes', 1, 320, 'back');
    }
    search.seated.forEach(f => { world.hush(f); f.dial('shiver', 0.7, 200); kit.after(2600, () => f.dial('shiver', 0, 400)); });
    acts.play(async beat => {
      acts.reset();
      await acts.walkTo(thin ? 34 : 58, beat);
      bramble.facing = 1;
      bramble.pose = thin ? 'armLength' : 'elbow';
      bramble.lean = 9;
      await beat(250);
      if (friend.wanted) talk.bramble(LINES.B.idle.look);
      await beat(1700);
      if (friend.wanted && !friend.tank.g) talk.instruct(LINES.nextToBramble);
      await beat(60000);
    });
  }

  // The end of the chase: it collapses laughing on the spot, and her leaning post is gone.
  async topple(friend) {
    const { world, kit, search } = this;
    const { acts, bramble, talk, picture, laughs } = world;
    search.seated.push(friend);
    search.resetHelp();
    search.lastBurst = world.now;
    world.sit(friend);
    friend.giggling = true;
    search.pop(friend);
    friend.dial('shade', 0, 100);
    bramble.setMood('gasp');
    acts.lie(0);
    kit.after(420, () => kit.sfx('thud', { pitch: 1.3 }));
    await kit.wait(520);
    // Held up on her tummy, clear of her face, which is all nose and hat now.
    picture.mover.spot = () => { const { x, y } = bramble.mover.pos; return { x: x + 65, y: y - 104, scale: 0.65, rot: 7 }; };
    picture.show(true);
    bramble.pose = 'pictureUp';
    bramble.setMood('sure');
    talk.bramble(LINES.B.found[friend.kind]);
    await kit.wait(700);
    friend.shrinkHat(400);
    friend.jelly.push(90);
    laughs.syllable(friend.kind, { g: 0.5 });
    await kit.wait(1500);
    picture.show(false);
    friend.giggling = false;
    world.hush(friend);
    await acts.getUp();
  }

  // --- round 4: where can Granny be? ---
  async whereCanGrannyBe() {
    const { world, kit, search } = this;
    const { acts, bramble, talk, picture, front } = world;
    world.secretOver = true;
    acts.gagging = false;
    front.tank.open = false;
    world.behind.tank.open = !world.swapped;
    acts.play(async beat => {
      acts.reset();
      await acts.walkTo(0, beat);
      bramble.facing = -1;
      bramble.setMood('puzzled');
      await beat(300);
      bramble.facing = 1;
      await beat(60000);
    });
    search.seated.forEach(f => world.hush(f));
    await kit.wait(700);
    talk.bramble(LINES.B.everywhere);
    await kit.wait(250);
    await acts.lie(0);
    kit.sfx('thud', { pitch: 1.2, vol: 0.6 });
    acts.coverFace();
    picture.hold();
    picture.mover.spot = () => { const { x, y } = bramble.mover.pos; return { x: x - 30, y: y - 40, scale: 0.4 }; };
    await kit.wait(60);
    picture.show(true, 200);
    picture.hung = true;
    kit.sfx('slide', { pitch: 1.2, vol: 0.5 });
    picture.mover.fly(() => world.place('bigPicture'), { ms: 1250, height: 60, ease: 'inOut' }).then(() => { kit.sfx('ding'); picture.sprite.pop(); });
    await kit.wait(1250);
  }
}
