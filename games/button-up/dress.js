// First beat of a round: the child finds the clothes from the dream and puts them on the tower.
import { LINES, missLine } from './lines.js';
import { hanging, scaleOf } from './wardrobe.js';
import { Bubbles } from './dream.js';

const ORDER = ['hat', 'boots', 'coat'];

export class Dressing {
  // right: the three pieces of the dream; pegged: everything that will hang on the pegs.
  constructor(game, { round, right, pegged, buttons }) {
    Object.assign(this, { game, round, pegged, buttons, misses: 0, on: {}, wrong: null, wish: null, idle: false });
    this.right = Object.fromEntries(right.map(p => [p.slot, p]));
    this.inBubbles = round === 3;
  }

  // Resolves when all three right pieces are on.
  async play() {
    const { game: { kit, pegs, dream, tower }, round } = this;
    Object.values(tower.pigs).forEach(p => p.feel('open'));
    const done = new Promise(resolve => { this.finish = resolve; });
    pegs.hooks = this.hooks();
    if (this.inBubbles) {
      dream.hide();
      this.bubbles = new Bubbles(kit, this.game.place, { missing: () => this.missing(), held: () => this.idle || this.misses >= 2, onTap: () => this.bubbles.next() });
      this.bubbles.blow(this.right.hat);
    }
    await pegs.hang(this.pegged, 30);
    this.beat = kit.every(round === 0 ? 1400 : 1500, () => this.point());
    this.help = kit.every(1200, () => { if (this.misses >= 2 && !this.busy()) this.beckon(this.nextItem()); });
    await done;
    this.beat();
    this.help();
    this.bubbles?.end();
  }

  missing() { return ORDER.filter(slot => !this.on[slot]).map(slot => this.right[slot]); }

  // The one piece everything points at: the pulse in the dream, the hop on the peg, the hint hand.
  get next() {
    if (this.inBubbles) return this.bubbles?.piece && !this.on[this.bubbles.piece.slot] ? this.bubbles.piece.slot : this.missing()[0]?.slot;
    return this.wish && !this.on[this.wish] ? this.wish : ORDER.find(slot => !this.on[slot]);
  }
  nextItem() { const { next } = this; return this.game.pegs.items.find(i => i.piece.right && i.piece.slot === next); }
  busy() { return !!this.comparing || this.game.pegs.items.some(i => i.state === 'held'); }

  // For the hint hand and the robot.
  move() {
    const { game: { place } } = this;
    const item = this.nextItem();
    return item?.state === 'peg' ? { drag: [item.sprite, place('body')] } : null;
  }

  point() {
    if (this.busy()) return;
    if (this.inBubbles) return this.bubbles.pulse();
    this.game.dream.pulse(this.next);
    if (this.round === 0) this.game.pegs.hop(this.nextItem());
  }

  hooks() {
    const { game: { place, tower, kit } } = this;
    const slotPig = { hat: 'nutmeg', coat: 'pickle', boots: 'crumb' };
    return {
      targets: () => {
        const list = [{ ...place('body'), to: 'tower' }, { ...place('head'), to: 'tower' }, { ...place('window'), to: 'sleeper' }];
        const b = this.bubbles?.sprite;
        if (b) list.push({ x: b.x, y: b.y, r: 140, to: 'dream' });
        else if (!this.inBubbles) list.push({ ...place('dream'), to: 'dream' });
        return list;
      },
      onGrab: () => { this.endCompare(); tower.quiet(); },
      onMove: (item, pt, over) => {
        const pig = tower.pigs[slotPig[item.piece.slot]];
        if (over?.to === 'tower') this.welcome(pig, item.sprite);
        else if (this.welcoming) this.unwelcome();
      },
      onRelease: () => this.unwelcome(),
      onDrop: (item, target) => {
        this.unwelcome();
        this.dropped(item, target);
        kit.ring(item.sprite.x, item.sprite.y);
      },
    };
  }

  // Everything is on, and nothing may come undone again. What still hangs there can be tried, but three pigs in a coat
  // are full: it bounces off and hops back to its peg.
  leftovers() {
    const { game: { place, tower } } = this;
    this.unwelcome();
    return {
      targets: () => [place('body'), place('head')],
      onGrab: () => tower.quiet(),
      onMove: () => {},
      onDrop: ({ sprite, piece }) => {
        tower.bounceOff(piece, sprite);
        sprite.react(420, k => ({ y: -130 * Math.sin(k * Math.PI), rot: 24 * Math.sin(k * Math.PI * 2) }));
        return false;
      },
    };
  }

  // The pig it belongs to stretches towards the piece with open paws.
  welcome(pig, sprite) {
    if (!this.welcoming) { pig.face('startled'); pig.squash.kick(-2.4); this.game.kit.sfx('squeak', { pitch: pig.size.w < 120 ? 1.3 : 0.9, vol: 0.5 }); }
    this.welcoming = pig;
    const [x, y] = this.game.tower.toLocal(sprite);
    pig.squash.target = -0.09;
    pig.sway.kick(Math.max(-60, Math.min(60, (x - pig.x) * 0.25)));
    pig.arms.forEach(a => {
      a.x.target = Math.max(-150, Math.min(150, x - pig.x + a.side * 60));
      a.y.target = Math.max(-130, Math.min(70, y - pig.y));
    });
  }

  unwelcome() {
    const pig = this.welcoming;
    if (!pig) return;
    this.welcoming = null;
    pig.squash.target = 0;
    pig.rest();
    pig.face(pig.mood);
  }

  async dropped(item, target) {
    const { game: { kit, dream, street, place, pegs, tell } } = this;
    this.endCompare();
    if (target.to !== 'tower') {
      // A kind thought, but the guinea pigs need it more.
      if (target.to === 'sleeper') street.snort();
      else if (this.bubbles) this.bubbles.pulse();
      else {
        dream.jelly();
        dream.pulse(item.piece.slot);
        kit.after(450, () => dream.pulse(item.piece.slot));
      }
      kit.sfx('boing');
      tell(LINES.passedOn);
      Object.values(this.game.tower.pigs).forEach(p => p.reach(90, -70));
      const to = place('body');
      await item.sprite.hop(to.x, to.y - 120, 500, 170);
      Object.values(this.game.tower.pigs).forEach(p => p.rest());
    }
    const from = { x: item.sprite.x, y: item.sprite.y };
    pegs.hide(item);
    if (item.piece.right) return this.wearRight(item, from);
    return this.wearWrong(item, from);
  }

  async wearRight(item, from) {
    const { game: { kit, tower, dream, tell } } = this;
    const { slot } = item.piece;
    this.endCompare(); // something else may have been put on while this one was on its way
    item.state = 'gone';
    this.on[slot] = true;
    this.wish = null;
    dream.mark(slot);
    const last = !this.missing().length;
    if (last) this.game.pegs.hooks = this.leftovers();
    else tell(kit.pick(LINES.found[slot]));
    kit.sfx('ding');
    const landing = tower.wear(item.piece, { from, buttons: this.buttons });
    if (!last) return;
    await landing;
    this.finish();
  }

  async wearWrong(item, from) {
    const { game: { tower, tell, pegs }, buttons } = this;
    const { slot } = item.piece;
    this.endCompare();
    if (!this.missing().length) return pegs.sendHome(item); // too late: the last right piece was quicker
    this.wrong = item;
    this.misses++;
    if (!this.on[slot]) {
      this.wish = slot;
      this.bubbles?.show(this.right[slot]);
    }
    if (this.misses === 2) this.offerHelp();
    tell(missLine(item.piece));
    await tower.wear(item.piece, { from, buttons });
    if (this.wrong !== item) return;
    await this.sideBySide(item);
  }

  // From the second miss on, the pieces that don't match step back a little.
  offerHelp() {
    const { game: { kit, pegs, tellNext } } = this;
    pegs.items.filter(i => !i.piece.right).forEach(i => {
      i.shy = true;
      if (i.state === 'peg') i.sprite.to({ scale: i.size * 0.85 }, 300);
    });
    kit.after(2600, () => tellNext(LINES.help, () => this.missing().length));
  }

  // The piece from the dream and the piece just tried, next to each other and big.
  async sideBySide(item) {
    const { game: { kit, tower, dream, place, pegs } } = this;
    const { piece } = item, { slot } = piece, wanted = this.right[slot];
    const mine = (this.comparing = { item });
    const over = () => this.comparing !== mine;
    tower.pigs.nutmeg.face('up', 1600);
    tower.pigs.nutmeg.tilt.kick(-60);
    const spot = tower.takeOff(piece);
    if (this.inBubbles) dream.blank(); else dream.fade(0.2);
    const bubble = this.bubbles?.piece?.slot === slot && this.bubbles.sprite;
    const start = bubble ? { x: bubble.x, y: bubble.y } : dream.spotOf(slot);
    const a = (mine.sprite = kit.stage.add(hanging(wanted), { ...start, scale: scaleOf(wanted, 'dream') * 0.8, layer: 'front' }));
    a.el.setAttribute('pointer-events', 'none');
    a.find('.hanger').setAttribute('visibility', 'hidden');
    this.bubbles?.hide(true);
    pegs.reveal(item, spot);
    const b = item.sprite.front();
    kit.sfx('whoosh', { vol: 0.5 });
    await Promise.all([a.to({ ...place('showDream'), scale: scaleOf(wanted, 'show') }, 300), b.to({ ...place('showTried'), scale: scaleOf(piece, 'show') }, 300)]);
    if (over()) return;
    a.pop();
    kit.sfx('tap', { pitch: 1.2 });
    await kit.wait(500);
    if (over()) return;
    b.pop();
    kit.sfx('tap', { pitch: 0.9 });
    await kit.wait(450);
    if (over()) return;
    this.wiggleDetails([a, b]);
    tower.pigs.nutmeg.face('giggle', 700);
    this.game.sounds.giggle(1.3);
    await kit.wait(800);
    if (!over()) this.endCompare();
  }

  wiggleDetails(sprites) {
    const spots = sprites.flatMap(s => s.findAll('.detail'));
    this.game.kit.tween(650, k => spots.forEach(d => d.setAttribute('transform', `rotate(${(Math.sin(k * Math.PI * 5) * 16 * (1 - k)).toFixed(1)}) scale(${(1 + Math.sin(k * Math.PI) * 0.22).toFixed(3)})`)), 'linear');
  }

  // Ends the wrong try, wherever it is: still on the tower, or side by side.
  endCompare() {
    const { game: { dream, kit }, comparing, wrong } = this;
    this.comparing = null;
    this.wrong = null;
    if (!wrong) return;
    if (comparing) {
      const { sprite } = comparing;
      sprite?.to({ scale: 0, opacity: 0 }, 200, 'in').then(() => sprite.remove());
      if (this.inBubbles) dream.hide(); else dream.fade(1);
    }
    this.sendBack(wrong);
    this.bubbles?.hide(false);
    if (this.bubbles?.sprite) this.bubbles.sticky = 3000;
    kit.miss();
  }

  sendBack(item) {
    const { tower, pegs } = this.game;
    if (tower.worn[item.piece.slot].includes(item.piece)) pegs.reveal(item, tower.takeOff(item.piece));
    pegs.sendHome(item);
  }

  // "Take me!"
  beckon(item) {
    if (item?.state !== 'peg') return;
    this.game.pegs.hop(item);
    this.game.kit.sparkle(item.sprite.x, item.sprite.y, { n: 5 });
  }
}
