// The finale: everybody finds out, first about the guinea pigs and then about the Mayor.
import { LINES, NOISE } from './lines.js';
import { tiny } from './art-people.js';
import { button } from './art-coat.js';
import { farStreet, quay, waver, roosterWindow, rail, heap } from './art-finale.js';
import { bigCoat, centred, stockFor, MAYOR_HAT } from './wardrobe.js';
import { Rack } from './rack.js';
import { LOST } from './shop.js';

const KEEPERS = ['bear', 'badger', 'giraffe'];
const FAR_WINDOW = 0.6;

export class Finale {
  constructor(game, { coins, extras }) {
    Object.assign(this, { game, coins, extras, step: 'ping', kids: [], arrived: 0, sent: 0, lastTouch: 0, now: 0 });
    game.kit.frame((dt, t) => { this.now = t; });
  }

  async play() {
    const { game: { kit } } = this;
    await this.unmask();
    await this.hatOff;
    await this.reveal();
    await this.climb();
    await this.riseUp();
    await this.rack.dressed;
    kit.progress(5, 5);
    await this.goodMorning();
    await this.lastNose();
    kit.win();
  }

  // Waits, but not for a child who is already ahead of us.
  pause(ms) { return Promise.race([this.game.kit.wait(ms), this.hatOff]); }

  // --- 1. PING, ping, ping! The coat falls open ---
  async unmask() {
    const { game, game: { kit, tower, queue, shop, place, sounds } } = this;
    const { coat } = tower;
    game.peepers = [];
    kit.progress(4, 5);
    kit.instruction('');
    this.hatOff = new Promise(resolve => { this.pulled = resolve; });
    coat.fatness = 1.4;
    tower.giggle({ strength: 1.3 });
    shop.creak.set({ vol: 0.08, pitch: 120 });
    await kit.wait(700);
    shop.silence();
    coat.peepers.forEach(p => coat.pushIn(p));
    await kit.wait(350);

    this.looseHat();
    const { mole } = queue;
    const [lamp, pane] = place('ricochet');
    const hatTop = { x: this.hat.x, y: this.hat.y - 74 * queue.scale };
    const flying = await shop.shootOff(coat.buttons[LOST[3]], [{ ...lamp, hit: 'lantern' }, { ...pane, hit: 'window' }, { ...place('tubaBounce'), hit: () => mole.sprite.squash() }, { ...hatTop, hit: () => {} }], 165);
    coat.flung = true;
    coat.fatness = 1;
    flying.remove();
    this.hat.find('.lucky').setAttribute('visibility', 'visible');
    this.hat.squash();
    kit.sfx('thud', { pitch: 1.6 });
    kit.sfx('rustle');
    this.armHat();
    tower.pigs.pickle.reach(210, -10);
    [mole, queue.frog].forEach(n => n.face('wow', 'oh'));
    Object.values(tower.pigs).forEach(p => { p.feel('startled'); p.face('startled'); });
    await this.pause(600);

    game.tell(LINES.finale.uhOh);
    tower.loseMoustache();
    kit.after(200, () => kit.sfx('slide', { pitch: 0.6, vol: 0.4 }));
    await this.pause(400);
    for (let i = 0; i < 3; i++) {
      tower.pigs.pickle.reach(170, i % 2 ? -110 : -150, 1);
      await this.pause(170);
    }
    await this.laughter();
    this.nagWithHat();
    sounds.little(game.inside);
  }

  // Nutmeg first, then the others, then the whole street.
  async laughter() {
    const { tower, queue, sounds } = this.game;
    const { nutmeg, pickle, crumb } = tower.pigs;
    for (const p of [nutmeg, pickle, crumb]) {
      p.feel('giggle');
      p.face('giggle');
      p.squash.kick(4);
      sounds.giggle(p.size.w < 120 ? 1.4 : p.size.w < 130 ? 1 : 0.75);
      await this.pause(p === nutmeg ? 330 : 150);
    }
    [queue.frog, queue.mole].forEach(n => { n.rest = ['happy', 'open']; n.laugh(4000); });
    await this.pause(450);
  }

  // --- 2. "Quack?" The Mayor's hat ---
  hatHome() {
    const { queue } = this.game;
    const { x, y } = queue.mayor.sprite;
    return { x: x * queue.scale, y: (y - 178 - 68) * queue.scale };
  }

  looseHat() {
    const { kit, queue } = this.game;
    queue.mayor.hat.remove();
    this.hat = kit.stage.add(`${centred(MAYOR_HAT)}<g class="lucky" visibility="hidden" transform="translate(14 -84)">${button(24)}</g>`, { ...this.hatHome(), scale: queue.scale, layer: 'front' });
  }

  armHat() {
    const { kit } = this.game;
    const { hat } = this;
    let taps = 0;
    this.step = 'hat';
    kit.tap(hat, () => {
      this.touched();
      if (this.loose) return;
      this.pop(++taps * 0.2);
      if (taps < 3) hat.react(500, k => ({ y: -34 * taps * Math.sin(k * Math.PI) }));
      else { this.pullOff(); this.tossHat(); }
    });
    this.hatDrag = kit.drag(hat, {
      hit: 95 / hat.scale, home: this.hatHome(), lift: 1.05,
      targets: () => (this.loose ? [{ x: hat.x, y: hat.y, r: 3000 }] : []),
      onMove: () => {
        this.touched();
        if (!this.loose && !kit.near(hat, this.hatDrag.home, 90)) this.pullOff();
      },
      onEnd: () => { if (this.loose) this.tossHat(); },
      onDrop: () => true,
    });
  }

  pop(up = 0) { this.game.sounds.little(this.game.inside, 1.7 + up); }

  // The hat lifts and drops: something under it wants out.
  nagWithHat() {
    const { game, game: { kit } } = this;
    if (this.loose) return;
    game.instruct(LINES.finale.hat(NOISE[game.inside]), () => !this.loose);
    [game.queue.mole, game.queue.frog, ...Object.values(game.tower.pigs)].forEach(n => n.face?.('up', 'oh', 900));
    const stop = kit.every(1400, () => {
      if (this.loose) return stop();
      if (this.hat.dragging) return;
      this.hat.react(520, k => ({ y: -30 * Math.sin(Math.min(1, k * 1.4) * Math.PI) }));
      this.pop();
    });
  }

  pullOff() {
    this.loose = true;
    this.game.kit.sfx('pop', { pitch: 0.7, vol: 1.4 });
    this.game.kit.sparkle(this.hat.x, this.hat.y + 80, { n: 10 });
    this.pulled();
  }

  async tossHat() {
    if (this.tossed) return;
    const { kit, queue, shop } = this.game;
    this.hatDrag.enabled = false;
    this.tossed = true;
    const at = () => ({ x: (queue.mayor.sprite.x - 74) * queue.scale, y: (queue.mayor.sprite.y - 74) * queue.scale });
    await shop.fly(this.hat, at, 520, 150, 1);
    if (this.hat.removed) return;
    this.hat.set({ rot: -14 });
    this.hat.squash();
    kit.sfx('thud', { pitch: 1.5, vol: 0.5 });
    // From here on it lies behind the queue, out of the way of little ones and fingers.
    queue.root.el.before(this.hat.el);
    this.hat.el.setAttribute('pointer-events', 'none');
  }

  // --- 3. The Mayor was DUCKLINGS! ---
  async reveal() {
    const { game, game: { kit, queue, tower, sounds, inside } } = this;
    const { mayor } = queue;
    this.step = 'reveal';
    kit.instruction('');
    const nest = mayor.sprite.find('.inside');
    const kids = this.kids = [0, 1, 2, 3].map(i => ({ i, sprite: kit.stage.add(tiny(inside, 'squashed'), { x: 0, y: -46 - i * 28, scale: 0.9, parent: nest }) }));
    kids.slice().reverse().forEach(k => nest.append(k.sprite.el));
    this.fallOff('.scarf', 120);
    this.fallOff('.glasses', 190);
    mayor.arms.forEach(a => a.to({ rot: a.side * -30, opacity: 0 }, 350));
    mayor.sprite.squash();
    await kit.wait(480);

    mayor.sprite.findAll('.slot').forEach((slot, i) => kit.after(i * 110, () => { sounds.ping(i); slot.innerHTML = ''; this.scatter(i); }));
    mayor.sprite.find('.front').setAttribute('visibility', 'hidden');
    await kit.wait(260);
    kit.tween(320, k => ['l', 'r'].forEach((s, j) => {
      const pivot = j ? 72 : -72;
      mayor.sprite.find(`.flap-${s}`).setAttribute('transform', `translate(${pivot} 0) scale(${(1 - 0.75 * k).toFixed(3)} 1) translate(${-pivot} 0)`);
    }), 'back');
    kit.sfx('slide', { pitch: 1.2 });
    kids.forEach((k, i) => { k.sprite.art(tiny(inside, 'laugh')); k.sprite.to({ y: -46 - i * 76, scale: 1 }, 620, 'elastic'); sounds.little(inside, 1.5 + i * 0.25); });
    game.tellNext(LINES.finale.reveal(`${inside}s`));
    [queue.frog, queue.mole].forEach(n => n.laugh(2500));
    tower.giggle();
    await kit.wait(1100);
    this.tumble();
    await kit.wait(1000);
  }

  fallOff(sel, dy) {
    const el = this.game.queue.mayor.sprite.find(sel);
    this.game.kit.tween(420, k => {
      el.setAttribute('transform', `translate(${(-26 * k).toFixed(1)} ${(dy * k).toFixed(1)}) rotate(${(-24 * k).toFixed(1)} 0 -140)`);
      el.setAttribute('opacity', (1 - k ** 4).toFixed(2));
    }, 'in');
  }

  scatter(i) {
    const { kit, queue, shop } = this.game;
    const { x, y } = queue.mayor.sprite;
    const s = kit.stage.add(button(15), { x: x * queue.scale, y: (y - 100 + i * 24) * queue.scale, layer: 'front' });
    shop.fly(s, { x: x * queue.scale + (i - 1.4) * 60, y: y * queue.scale - 8 }, 480, 120, 2).then(() => s.to({ opacity: 0 }, 1200).then(() => s.remove()));
  }

  // From the heap of clothes to a neat row beside the tower.
  tumble() {
    const { game: { kit, queue, place, sounds, inside } } = this;
    const { mayor } = queue;
    this.kids.forEach((k, i) => {
      const at = k.sprite.center();
      k.sprite.remove();
      k.sprite = kit.stage.add(tiny(inside, 'laugh'), { ...at, scale: queue.scale });
      kit.tap(k.sprite, () => { this.touched(); this.poked(k); }, { hit: 90 });
      k.wait = kit.wait((3 - i) * 160).then(async () => {
        const to = place('littleOnes')[i];
        sounds.little(inside, 1.6 + i * 0.2);
        await k.sprite.hop(to.x, to.y, 420, 130);
        k.landed = true;
        k.sprite.set({ ...place('littleOnes')[i], scale: 1 });
        k.sprite.breathe(0.05, 700 + i * 60);
      });
    });
    mayor.sprite.still();
    mayor.sprite.art(heap());
    mayor.isHeap = true;
    mayor.sprite.squash();
    kit.sfx('rustle');
  }

  // --- 4. Up they go ---
  climb() {
    const { game, game: { kit, inside } } = this;
    this.step = 'climb';
    this.lastTouch = this.now;
    game.instruct(LINES.finale.climb(`${inside}s`), () => this.step === 'climb');
    const stop = kit.every(600, () => { if (this.now - this.lastTouch > 3000 && this.nextKid()) this.send(this.nextKid()); });
    return new Promise(resolve => { this.allUp = () => { stop(); resolve(); }; });
  }

  // The one nearest the tower goes first; the others would only get in the way.
  nextKid() { return this.kids.findLast(k => !k.sent); }

  poked(kid) {
    if (this.step === 'climb' && !kid.sent) return void this.send(kid);
    this.pop(this.game.kit.rand(0, 0.5));
    kid.sprite.squash();
  }

  // Over Crumb, Pickle and Nutmeg, who go "oof, oof, oof".
  async send(kid) {
    const { kit, tower, sounds, inside } = this.game;
    kid.sent = true;
    kid.sprite.el.setAttribute('pointer-events', 'none'); // the next one is right behind it
    const up = this.sent++;
    sounds.little(inside, 1.6 + up * 0.3);
    await kid.wait;
    kid.sprite.still().front();
    const from = { x: kid.sprite.x, y: kid.sprite.y };
    const side = up % 2 ? 1 : -1;
    const steps = () => [[-170, -40], [side * 96, -150], [side * -90, -300], [side * 70, -430], [tower.top.x, tower.top.y - 80]].map(p => tower.toStage(...p));
    const pigs = [null, 'crumb', 'pickle', 'nutmeg'];
    let at = -1;
    await kit.tween(620, k => {
      const pts = [from, ...steps()], s = Math.min(4.999, k * 5), i = Math.floor(s), q = s - i;
      if (i !== at) {
        at = i;
        const pig = tower.pigs[pigs[i]];
        if (pig) { pig.squash.kick(4.5); pig.sway.kick(side * 90); pig.face('mmf', 420); sounds.mmf(); kit.sfx('tap', { pitch: 1 + i * 0.2 }); }
      }
      kid.sprite.set({ x: pts[i].x + (pts[i + 1].x - pts[i].x) * q, y: pts[i].y + (pts[i + 1].y - pts[i].y) * q - Math.sin(q * Math.PI) * 34, rot: Math.sin(s * Math.PI) * 14, scale: 1 - 0.06 * up });
    }, 'linear');
    kid.sprite.remove();
    tower.addLittle(inside);
    this.arrived++;
    tower.stack.forEach((b, i) => { b.squash.kick(2); b.sway.kick(side * 45 * i); });
    kit.sfx('boing', { pitch: 1 + up * 0.15 });
    tower.glide(this.towerSpot(), 350);
    if (this.arrived === 4) kit.after(450, () => this.allUp());
  }

  // The view moves back a little with everybody who climbs up.
  towerSpot() {
    const { place } = this.game;
    if (this.far) return place('bigTower');
    const spot = place('tower');
    return { ...spot, scale: spot.scale * (1 - 0.07 * this.arrived) };
  }

  // --- 5. Taller than the roofs ---
  async riseUp() {
    const { game, game: { kit, tower, queue, street, sounds } } = this;
    this.step = 'tall';
    kit.instruction('');
    this.far = true;
    game.tell(LINES.finale.tallest);
    tower.pigs.nutmeg.feel('open');
    tower.pigs.pickle.feel('giggle');
    tower.pigs.crumb.feel('open');
    this.clothesAway();
    this.buildFar();
    kit.frame((dt, t) => this.wavers.forEach((w, i) => w.find('.waver').setAttribute('transform', `rotate(${(Math.sin(t / 260 + i * 1.3) * 7).toFixed(1)})`)));
    this.view.set({ scale: 1.4, x: -240, y: -290, opacity: 0 });
    this.view.to({ scale: 1, x: 0, y: 0, opacity: 1 }, 900, 'inOut');
    street.shrinkAway();
    this.game.shop.silence();
    [queue.mole, queue.frog].forEach((n, i) => { n.instrument?.remove(); n.instrument = null; n.rest = ['open']; queue.sendTo(n, 'finaleCrowd', i, 700); });
    tower.glide(this.towerSpot(), 900);
    tower.armsOut();
    kit.sfx('slide', { pitch: 0.6 });
    kit.after(500, () => sounds.flourish());
    await kit.wait(850);
    this.rack = new Rack(this, { stock: stockFor(kit, this.coins, this.extras), coat: bigCoat(this.coins) });
    await this.rack.rollIn();
    this.step = 'dress';
    game.instruct(LINES.finale.dress, () => this.step === 'dress');
  }

  // The band's clothes and the heap fly off to the pile behind the rail.
  clothesAway() {
    const { kit, tower, shop, queue, place } = this.game;
    const { x, y } = place('bigCoat');
    const off = s => shop.fly(s, { x: x + 60, y: y + 200 }, 700, 220, 1).then(() => s.remove());
    tower.takeAllOff().forEach(({ piece, ...at }) => { const s = kit.stage.add(centred(piece), { ...at, scale: 0.75, layer: 'front' }); s.to({ scale: 0.3, opacity: 0.4 }, 700, 'in'); off(s); });
    this.hat.to({ scale: 0.4 }, 600);
    off(this.hat);
    queue.mayor.sprite.to({ scale: 0, opacity: 0 }, 350).then(() => { queue.mayor.off = true; queue.mayor.sprite.el.setAttribute('visibility', 'hidden'); });
    kit.sfx('whoosh');
  }

  buildFar() {
    const { kit, place } = this.game;
    const { stage } = kit;
    const windows = place('farWindows'), rooster = place('roosterWindow');
    this.view?.remove();
    const { y, depth } = place('pavement');
    this.view = stage.add(farStreet({ windows, rooster, ground: y, portrait: stage.portrait }) + (stage.portrait ? quay(y + depth + 18, this.shopsOpen) : ''), { layer: 'back' }).back();
    this.wavers = windows.map((p, i) => stage.add(waver(KEEPERS[i]), { ...p, scale: stage.portrait && i < 2 ? 0.5 : FAR_WINDOW, parent: this.view }));
    this.clock = stage.add(roosterWindow(this.roosterMood || 'asleep'), { ...rooster, scale: 0.74, parent: this.view });
    kit.tap(this.clock, () => { this.touched(); this.clock.wiggle(); kit.sfx('snore', { pitch: 1.2 }); });
    this.wavers.forEach((w, i) => kit.tap(w, () => { this.touched(); w.pop(); kit.sfx('giggle', { pitch: 0.7 + i * 0.15 }); }));
  }

  // --- 8. GOOD MORNING! ---
  async goodMorning() {
    const { game: { kit, tower, sounds, inside, street, queue } } = this;
    this.step = 'morning';
    kit.instruction('');
    tower.standTall();
    const spot = this.towerSpot();
    await tower.glide({ ...spot, scale: spot.scale * 1.06 }, 500, 'elastic');
    this.game.tell(LINES.finale.morning);
    sounds.goodMorning();
    sounds.wheeks();
    [0, 1, 2, 3].forEach(i => sounds.little(inside, 1.5 + i * 0.25));
    tower.giggle({ strength: 1.4, sound: false });
    kit.ring(tower.sprite.x, tower.sprite.y - 540);
    await kit.wait(900);

    // One eye open... and out of bed.
    this.setRooster('awake');
    this.clock.squash();
    await kit.wait(280);
    this.setRooster('wow');
    this.clock.shake();
    await kit.wait(260);
    this.setRooster('gone');
    kit.sfx('thud');
    await kit.wait(260);
    this.setRooster('awake');
    this.clock.pop();
    sounds.crow();
    kit.sparkle(this.clock.center().x, this.clock.center().y, { n: 16 });
    street.dawn(4, 900);
    queue.everyone(n => n.laugh(2400));
    this.wavers.forEach((w, i) => kit.after(i * 130, () => w.pop()));
    this.openShops();
    await kit.wait(1300);
  }

  // Held upright there are three more shops in the wall, and now they open too.
  openShops() {
    const { kit } = this.game;
    this.shopsOpen = true;
    this.view.findAll('.door').forEach((door, i) => kit.after(i * 160, () => {
      kit.sfx('click', { pitch: 1 + i * 0.2 });
      kit.tween(420, k => door.setAttribute('transform', `translate(0 ${(-235 * k).toFixed(1)})`), 'inOut');
    }));
  }

  setRooster(mood) { this.roosterMood = mood; this.clock.art(roosterWindow(mood)); }

  // --- 9. One more nose ---
  async lastNose() {
    const { game, game: { kit, tower, sounds } } = this;
    this.step = 'nose';
    const p = tower.coat.peep('nose', 'crumb', 6, { scale: 1.15 });
    p.center = () => tower.toStage(...tower.coat.spotOf(p));
    kit.sfx('pop', { pitch: 1.3 });
    game.instruct(LINES.finale.nose, () => this.step === 'nose');
    this.nose = p;
    await Promise.race([new Promise(resolve => { this.nosePoked = resolve; }), kit.wait(2400)]);
    this.step = 'over';
    this.nose = null;
    sounds.wheek(1.3);
    kit.sfx('squeak');
    await tower.coat.pushIn(p);
    tower.giggle();
    await kit.wait(250);
  }

  // --- touches ---
  touched() { this.lastTouch = this.now; }

  poke(pt) {
    const { kit, tower } = this.game;
    this.touched();
    kit.ring(pt.x, pt.y);
    if (this.step === 'climb' && this.nextKid()) return void this.send(this.nextKid());
    if (this.step === 'nose') return void this.nosePoked();
    if (this.step === 'dress' && this.rack.poke(pt)) return;
    const [x, y] = tower.toLocal(pt);
    tower.poke([x, y]);
    if (tower.coat?.shut) tower.coat.wriggle(1);
  }

  pokeNeighbour(n) {
    if (n !== this.game.queue.mayor) return false;
    n.sprite.wiggle();
    this.pop();
    return true;
  }

  move() {
    if (this.step === 'hat' && !this.loose) return this.hat.dragging ? null : { drag: [this.hat, { x: this.hat.x, y: this.hat.y - 220 }] };
    if (this.step === 'climb') { const k = this.nextKid(); return k?.landed ? { tap: k.sprite } : null; }
    if (this.step === 'dress') return this.rack.move();
    if (this.step === 'nose' && this.nose) return { tap: this.nose };
    return null;
  }

  layout() {
    const { place, queue } = this.game;
    if (this.far) this.buildFar();
    this.rack?.layout();
    this.kids.forEach((k, i) => { if (k.landed && !k.sent && !k.sprite.removed) k.sprite.set(place('littleOnes')[i]); });
    if (this.hat && !this.hat.removed && !this.loose) {
      this.hatDrag && (this.hatDrag.home = this.hatHome());
      if (!this.hat.dragging) this.hat.set({ ...this.hatHome(), scale: queue.scale });
    } else if (this.hat && !this.hat.removed && !this.far) this.hat.set({ x: (queue.mayor.sprite.x - 74) * queue.scale, y: (queue.mayor.sprite.y - 74) * queue.scale });
  }
}
