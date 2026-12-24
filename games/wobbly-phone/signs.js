// Round 4: no bubbles. Three friends hold up signs, and the child draws a line of her own.
import { Call } from './call.js';
import { Trail, handPath } from './trail.js';
import { LANES } from './layout.js';
import { ROUND_TONES } from './world.js';
import { cordHome, phoneBack, wrongGuess } from './between.js';
import { asWave, foldOnce, nameStroke, readStroke } from './stroke.js';
import { strokeInto } from './guides.js';
import { friendOf } from './friends-art.js';
import { SignCard } from './sign-card.js';
import { cordMarkup } from './art-cord.js';
import { hello } from './art-things.js';
import { LINES, cheerFor } from './lines.js';
import { comment } from './rounds.js';

const ORDER = ['wave', 'zigzag', 'loop']; // whose turn it is to ask
const LEAN_FROM = 700, HAND_OVER = 940;
const STROKE_OF = { jelly: 'wave', snip: 'zigzag', twirl: 'loop' };

export async function playSigns(world, lastGuess) {
  const { kit } = world;
  kit.progress(3, 5);
  const round = new Signs(world);
  round.open();
  const live = { grabbed: false };
  round.startLine(() => { live.grabbed = true; });
  wrongGuess(world, lastGuess, () => live.grabbed).then(() => kit.after(150, () => {
    if (!round.calls) kit.instruction(LINES.own);
    world.phone.quiet = false;
    world.phone.ringAt = world.phone.t;
  }));
  world.phone.quiet = true;
  await round.play();
  kit.say(LINES.three);
  round.close();
  await cordHome(world, ROUND_TONES[3]);
}

class Signs {
  constructor(world) {
    this.world = world;
    this.kit = world.kit;
    const [top, bottom] = this.kit.shuffle(['jelly', 'snip']);
    this.lanes = { [top]: LANES[0], twirl: LANES[1], [bottom]: LANES[2] };
    this.waiting = new Set(ORDER);
    this.asked = [];   // friends named by Tipi since the last call
    this.calls = 0;
    this.clock = () => world.phone.t;
    this.quietUntil = 0;
  }

  get friends() { return Object.keys(this.lanes).map(id => this.world.friends[id]); }
  laneOf(v) { return Object.keys(this.lanes).find(id => this.lanes[id] === (v < 270 ? LANES[0] : v < 530 ? LANES[1] : LANES[2])); }

  open() {
    const { kit, world: { space } } = this;
    this.cards = {};
    this.slots = [];
    this.friends.forEach((f, i) => {
      const lane = this.lanes[f.id];
      f.tap.enabled = false;
      f.sprite.el.style.pointerEvents = 'none';
      f.hop(() => ({ ...space.toStage({ u: 970, v: lane }), scale: 0.6 }), 460, 150).then(() => f.face('idle'));
      const card = (this.cards[f.stroke] = new SignCard(kit, space, f.stroke, lane));
      kit.after(300 + i * 130, () => { card.unfold(); kit.sfx('pop', { pitch: 1 + i * 0.15 }); });
      this.slots.push(this.slot(f, lane));
    });
    this.stopShow = kit.every(1700, () => this.showOff());
  }

  // Friend and sign are one big thing to touch.
  slot(friend, lane) {
    const { kit, world: { space } } = this;
    const s = kit.stage.add('<rect fill="transparent"/>');
    const rect = s.find('rect');
    s.stopLayout = kit.onLayout(() => {
      const [w, h] = space.of([[300, 240], [240, 300]]);
      s.set(space.toStage({ u: 1045, v: lane }));
      for (const [k, v] of Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h })) rect.setAttribute(k, v);
    });
    kit.tap(s, () => {
      friend.sprite.squash();
      if (this.calling) return void this.call.tickle(friend);
      this.show(friend.stroke, true);
    });
    return s;
  }

  // Everybody does their own move over and over, in turn, while the child looks.
  showOff() {
    if (this.calling || this.world.phone.dragging) return;
    this.turn = ((this.turn ?? -1) + 1) % 3;
    const stroke = ORDER[this.turn];
    const f = this.world.friends[friendOf(stroke)];
    if (!f.busy && !f.bending) f.trick(800, 'idle');
    this.cards[stroke].draw(800, true);
  }

  // Draws one sign, with the friend moving along. named: Tipi says who wants what.
  show(stroke, named) {
    const { kit } = this;
    const card = this.cards[stroke], f = this.world.friends[friendOf(stroke)];
    card.draw(700);
    if (!f.busy && !f.bending) f.trick(700, 'idle');
    if (!this.waiting.has(stroke)) return f.giggle();
    if (!named) return;
    this.asked = [...this.asked.filter(id => id !== f.id), f.id];
    kit.say(LINES.wants[stroke]);
  }

  // --- the child's line ---

  startLine(onGrab) {
    const { kit, world } = this;
    const { phone } = world;
    const cord = world.newCord(ROUND_TONES[3]);
    cord.sprite.back();
    const next = ORDER.find(s => this.waiting.has(s));
    const lane = this.lanes[friendOf(next)];
    if (this.calls >= 2) this.guide(next, lane);
    this.arrived = null;
    phone.on = {
      grab: onGrab,
      point: tip => this.track(tip),
      event: e => comment(kit, this, e),
      isCorner: e => this.wantsZigzag || e.sharp < 0.36,
    };
    phone.setLive(true);
    phone.touched = true;
    world.move = () => {
      if (!phone.live) return null;
      if (this.trail) return { path: this.trail.rest(phone.tip) };
      const { tip } = phone;
      if (tip.u > 560) return { path: [tip, { u: 960, v: lane }].map(world.space.toStage) };
      return { path: handPath(world.space, tip, strokeInto(next, tip, lane)) };
    };
  }

  guide(stroke, lane) {
    const { kit, world } = this;
    this.trail = new Trail(kit, world.space, strokeInto(stroke, { u: 340, v: 400 }, lane), {
      onPoke: pt => world.phone.live && world.phone.beckon(pt),
    });
    for (const b of this.trail.bubbles) b.sprite.back();
    this.trail.touch.back();
    kit.tween(900, k => this.trail?.showUpTo(this.trail.guide.length * k), 'linear');
  }

  get wantsZigzag() { return this.asked.includes('snip'); }

  // Whoever's lane the tip is in leans out with open arms: that is who will take the phone.
  track(tip) {
    this.trail?.pass(tip);
    const near = tip.u > LEAN_FROM ? this.laneOf(tip.v) : null;
    if (near !== this.near) {
      if (this.near) this.lean(this.near, false);
      if (near) this.lean(near, true);
      this.near = near;
    }
    if (tip.u > HAND_OVER) this.take(near);
  }

  lean(id, out) {
    const f = this.world.friends[id];
    const [x, y] = out ? this.world.space.of([[-30, 0], [0, 30]]) : [0, 0];
    f.lean({ x, y }, 150);
    f.face(out ? 'call' : 'idle');
    if (out) this.kit.sfx('bubble', { pitch: 1.3, vol: 0.4 });
  }

  take(id) {
    const { phone, cord } = this.world;
    phone.setLive(false);
    phone.jumpTo(phone.tip);
    phone.on = {};
    this.world.move = () => null;
    this.trail?.remove();
    this.trail = null;
    cord.finish(() => phone.body.center());
    this.near = null;
    this.lean(id, false);
    this.arrive(id);
  }

  async play() {
    for (;;) {
      const holder = await new Promise(go => { this.arrive = go; });
      const { shape, pleased } = this.read(holder);
      this.calls++;
      this.calling = true;
      await this.listen(holder, shape, pleased);
      this.calling = false;
      this.world.lines[3] = shape;
      if (!this.waiting.size) return;
      await this.askAgain();
    }
  }

  // Who decides what a bumpy line was meant to be, and which signs it answers.
  read(holder) {
    const reading = readStroke(this.world.phone.stroke);
    const named = this.asked.filter(id => id !== 'twirl');
    const judge = { snip: 'zigzag', jelly: 'jelly' }[named.length === 1 ? named[0] : holder] || null;
    let shape = nameStroke(reading, judge);
    // One bump is a fair try for whoever asked by name last.
    const asker = named.filter(id => this.waiting.has(STROKE_OF[id])).pop();
    if (shape.bumps === 'one' && asker) shape = asker === 'snip' ? foldOnce(shape) : asWave(shape);
    this.asked = [];
    let pleased = [shape.loops.length && 'loop', shape.bumps].filter(s => this.waiting.has(s));
    if (this.calls >= 2) pleased = [...this.waiting];
    return { shape, pleased };
  }

  async listen(holder, shape, pleased) {
    const { kit, world } = this;
    const others = this.friends.filter(f => f.id !== holder);
    const party = this.partyLines(holder, others);
    const cheer = async () => {
      pleased.forEach((s, i) => kit.after(i * 220, () => this.please(s, shape)));
      await (pleased.length || !this.waiting.size ? kit.cheer(cheerFor(kit, shape, holder)) : this.praise(cheerFor(kit, shape, holder)));
    };
    this.call = new Call(world, { shape, friends: [world.friends[holder], ...others], cheer, afterRun: () => party.run() });
    kit.after(200, () => party.pop());
    await this.call.run();
    party.remove();
  }

  async praise(line) {
    this.kit.sfx('ding');
    this.kit.say(line);
    await this.kit.wait(1200);
  }

  please(stroke, shape) {
    this.waiting.delete(stroke);
    this.cards[stroke].answer(shape.reading.points);
    this.kit.sfx('sparkle');
    this.world.friends[friendOf(stroke)].bounce(40);
  }

  // Two short cords from the one with the phone to the other two, so that all can listen.
  partyLines(holder, others) {
    const { kit, world: { space } } = this;
    const from = this.lanes[holder];
    const ends = others.map(f => ({ friend: f, v: this.lanes[f.id] }));
    const point = (end, k) => {
      const bulge = Math.abs(end.v - from) > 300 ? 120 : 62;
      return space.toStage({ u: 925 - Math.sin(Math.PI * k) * bulge, v: from + (end.v - from) * k });
    };
    const d = end => `M${Array.from({ length: 13 }, (_, i) => { const p = point(end, i / 12); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join('L')}`;
    const sprite = kit.stage.add('');
    sprite.el.style.pointerEvents = 'none';
    let shown = 0;
    const draw = () => sprite.art(ends.slice(0, shown).map(e => cordMarkup(d(e), kit.color.leaf, 0.6)).join(''));
    const stop = kit.onLayout(draw);
    return {
      pop: () => [0, 1].forEach(i => kit.after(i * 130, () => {
        shown = i + 1;
        draw();
        kit.sfx('pop', { pitch: 1.2 + i * 0.3 });
        ends[i].friend.face('listen');
      })),
      // The Hello splits: one for each.
      run: async () => {
        await Promise.all(ends.map(async e => {
          const s = kit.stage.add(hello(kit, 'round'), { ...point(e, 0), scale: 0.45, layer: 'front' });
          s.el.style.pointerEvents = 'none';
          await kit.tween(260, k => s.set(point(e, k)), 'linear');
          s.remove();
        }));
        kit.sfx('pop', { pitch: 1.5 });
      },
      remove: () => { stop(); sprite.remove(); },
    };
  }

  // A sign is still waiting: its friend shows the move, and asks for it by name as the phone lands.
  async askAgain() {
    const { kit, world } = this;
    const next = ORDER.find(s => this.waiting.has(s));
    this.friends.forEach(f => f.face('idle'));
    this.show(next, false);
    await phoneBack(world);
    this.startLine();
    this.asked = [friendOf(next)];
    kit.instruction(LINES.wants[next]);
    if (this.calls >= 2) kit.after(1000, () => kit.showHint());
  }

  close() {
    this.stopShow();
    this.slots.forEach(s => { s.stopLayout(); s.remove(); });
    this.friends.forEach(f => {
      f.tap.enabled = true;
      f.sprite.el.style.pointerEvents = '';
    });
    this.world.foldSigns = () => Object.values(this.cards).forEach(c => c.fold());
  }
}
