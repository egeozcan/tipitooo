// Everybody at the tea party, and who reacts to which poke. The rounds, wishes and finale take turns being `party.turn`.
import { nubDefs } from './art-chipmunks.js';
import { sceneryDefs } from './art-scenery.js';
import { Bubble } from './bubble.js';
import { Crumpet } from './crumpet.js';
import { spots } from './layout.js';
import { LINES } from './lines.js';
import { Nub } from './nub.js';
import { Scene } from './scene.js';
import { Sibling } from './sibling.js';
import { createSounds } from './sounds.js';
import { THING_IDS, Thing, thingDefs } from './things.js';
import { Weather } from './weather.js';

const FLASH = [0.1, 0.15, 0.2, 0.28];

export class Party {
  constructor(kit, plays) {
    const { stage } = kit;
    Object.assign(this, { kit, plays, now: 0, round: 0, misses: 0, turn: null });
    stage.defs(sceneryDefs(kit) + nubDefs(kit) + thingDefs());
    this.sounds = createSounds(kit);
    this.loud = () => this.crumpet.hear();

    this.scene = new Scene(kit);
    this.weather = new Weather({ kit, targets: () => this.onTable });
    this.crumpet = new Crumpet(this);
    this.things = Object.fromEntries(THING_IDS.map(id => [id, new Thing(kit, this.sounds, id)]));
    this.burrow = stage.add('<clipPath id="cheeky-chipmunks-burrow"><rect x="-1500" y="-1500" width="4200" height="1500"/></clipPath><g class="hole" clip-path="url(#cheeky-chipmunks-burrow)"></g>');
    stage.layers.main.insertBefore(this.burrow.el, this.scene.log.el);
    this.siblings = kit.shuffle(['twig', 'biscuit', 'zig']).map((who, seat) => Object.assign(new Sibling(this, who), { seat }));
    this.nub = new Nub(this);
    this.bubble = new Bubble(kit);

    kit.onLayout(() => this.place());
    kit.frame((dt, t) => { this.now = t; this.turn?.tick?.(dt); });
    this.listen();
  }

  place() {
    const { log } = spots(this.kit);
    this.burrow.find('rect').setAttribute('height', 1500 + log.y + 30);
    [this.scene, this.weather, this.crumpet, this.nub, this.bubble, ...Object.values(this.things), ...this.siblings].forEach(x => x.place());
    this.turn?.place?.();
  }

  // --- who is where ---
  get row() { return [...this.siblings].sort((a, b) => a.seat - b.seat); }
  get onTable() { return Object.values(this.things).filter(t => t.at === 'table'); }
  get fullCheeks() {
    return this.row.flatMap(sib => ['L', 'R'].map(side => ({ sib, cheek: sib.cheeks[side] }))).filter(c => c.cheek.full);
  }

  where(thing) { return this.fullCheeks.find(c => c.cheek.thing === thing); }

  // Whoever sits further right is drawn on top; Nub's cheek is above them all.
  sortRow() {
    this.row.filter(s => !s.hidden).forEach(s => s.sprite.front());
    this.nub.sprite.front();
  }

  hideInBurrow(sib) {
    sib.hidden = true;
    this.burrow.find('.hole').append(sib.sprite.el);
    sib.place();
  }

  async comeOut(sib) {
    sib.hidden = false;
    this.kit.after(260, () => { this.kit.stage.layers.main.append(sib.sprite.el); this.sortRow(); });
    await sib.travel({ ms: 500, height: 190 });
  }

  // --- pokes ---
  listen() {
    const { kit } = this;
    // Handlers return nothing: the kit would swallow fast pokes while a promise is pending.
    const on = (sprite, fn, hit) => kit.tap(sprite, pt => { fn(pt); }, { hit });
    Object.values(this.things).forEach(t => on(t.sprite, () => this.pokeThing(t), 80));
    this.siblings.forEach(s => on(s.sprite, pt => this.pokeSibling(s, pt), 102));
    on(this.nub.sprite, () => this.pokeNub(), 75);
    on(this.crumpet.body, () => this.pokeCrumpet());
    on(this.bubble.sprite, () => this.turn?.pokeBubble?.(), 80);
    on(this.weather.cloud, () => this.pokeCloud(), 65);
    this.scene.listen(() => this.stray());
    kit.pointer({ down: pt => this.pokeAnywhere(pt) });
  }

  // A poke that is no use to the task right now. Enough of them and the game helps.
  stray() { this.turn?.stray?.(); }

  pokeThing(thing) {
    if (this.turn?.pokeThing?.(thing)) return;
    if (thing.at === 'crumpet') return this.pokeCrumpet();
    thing.hop();
    thing.noise();
    this.loud();
    this.stray();
  }

  // Which of two cheeks did the finger mean?
  cheekAt(sib, pt) {
    const { L, R } = sib.cheeks;
    if (L.full !== R.full && !this.turn?.keepsSide?.(sib)) return L.full ? L : R;
    if (!L.full && !R.full && !L.thing) return R;
    const dx = pt.x - sib.sprite.x;
    const wanted = [L, R].filter(c => c.full && this.turn?.wants?.(c.thing));
    if (wanted.length === 1) return wanted[0].side * dx > -40 ? wanted[0] : wanted[0] === L ? R : L;
    return dx < 0 ? L : R;
  }

  pokeSibling(sib, pt) {
    if (sib.hidden) {
      this.kit.sfx('giggle', { pitch: sib.pitch });
      sib.hop(16);
      return this.stray();
    }
    if (this.turn?.pokeSibling?.(sib)) return;
    const cheek = this.cheekAt(sib, pt);
    if (!cheek.full) {
      sib.raspberry();
      return this.stray();
    }
    if (!this.turn?.pokeCheek?.(sib, cheek)) sib.peek(cheek);
  }

  pokeNub() {
    if (this.turn?.pokeNub?.()) return;
    this.nub.refuse();
    this.stray();
  }

  pokeCrumpet() {
    if (this.turn?.pokeCrumpet?.()) return;
    this.crumpet.duck();
    this.stray();
  }

  pokeCloud() {
    const { cloud } = this.weather;
    this.kit.sfx('drum', { pitch: 0.5 });
    cloud.wiggle();
    this.weather.burst();
    this.stray();
  }

  pokeAnywhere(pt) {
    const { kit } = this;
    if (this.weather.want > 0) {
      kit.ring(pt.x, pt.y, { color: kit.color.ocean.light });
      kit.sfx('bubble');
    } else {
      const { leaf, stone, lime } = kit.color;
      const green = pt.y < spots(kit).horizon ? kit.mix(leaf.base, stone.base, 0.3) : lime.base;
      kit.puff(pt.x, pt.y, { color: green, n: 6 });
      kit.sfx('rustle');
    }
    this.stray();
  }

  // --- shared reactions ---
  // Light leaking out of Nub's cheek.
  warmLight(p) {
    this.scene.lighten(FLASH[Math.min(this.round, 3)]);
    this.weather.steam(p);
  }

  everyoneLook(at, ms = 800) {
    this.siblings.forEach(s => s.lookAt(at));
    if (ms) this.kit.after(ms, () => this.siblings.forEach(s => s.look(0, s.hungry ? -1 : 0)));
  }

  nubLine() {
    this.kit.say(this.plays ? LINES.nubKnowing : LINES.nubFirst, { queue: true });
  }
}
