// The way up: past the fish, through the surface, into the sky. Then pop, and everybody falls back into the sea.
import { fishArt, frontWater, waveArt } from './scenery.js';
import { SURFACE } from './layout.js';
import { LINES } from './lines.js';
import { lerp } from './spring.js';

const DENTS = 3;
const POPS_BY_ITSELF = 6000;
const LAST_WORDS = 1000; // Tipi finishes his sentence before the party starts
const SPLASHES = [[1.8, 'C6'], [1.4, 'G5'], [1, 'E5'], [0.7, 'C5'], [0.4, 'C3']];

export class Sky {
  constructor(game, finale) {
    Object.assign(this, { game, finale, bubble: finale.bubble });
    this.bySize = [...finale.tower].reverse().concat(finale.whale); // small to big
  }

  async rise() {
    const { game, bubble } = this;
    const { kit, poff, layers } = game;
    game.interlude();
    game.hands.area.el.setAttribute('pointer-events', 'none');
    poff.ribbon = 2;
    poff.react({ mouth: 'smile', eyes: 'beam' }, 2600);
    // A soft light behind him, so he stands out against every sky.
    const halo = kit.stage.add('<circle r="170" fill="url(#puffer-seesaw-halo)"/>', { parent: layers.air, opacity: 0 });
    halo.to({ opacity: 1 }, 500);
    poff.moveTo(layers.air);
    this.followPoff = kit.frame(() => halo.set(poff.middle));
    this.halo = halo;

    const fish = this.surprisedFish();
    for (const f of this.bySize) f.lookAt(() => poff.eyePoint);
    kit.sfx('slide', { pitch: 0.6 });
    Promise.all([kit.wait(900), game.spoken]).then(() => game.say(LINES.highest));
    const from = { x: bubble.x, y: bubble.y };
    let wet = true;
    await kit.tween(2600, e => {
      const { x, y } = game.L.sky.bubble;
      bubble.x = lerp(from.x, x, e);
      bubble.y = lerp(from.y, y, e);
      for (const f of fish) f.meet(bubble);
      if (wet && bubble.y - bubble.ry < SURFACE) {
        wet = false;
        this.splash(bubble.x, 1, 14);
      }
    }, 'inOut');
    fish.forEach(f => f.sprite.remove());

    const water = kit.stage.add(frontWater(kit), { parent: layers.front, opacity: 0 });
    water.to({ opacity: 1 }, 500);
    this.stay = kit.frame(() => {
      bubble.x = game.L.sky.bubble.x;
      bubble.y = game.L.sky.bubble.y + Math.sin(game.time / 800) * 8;
    });
    for (const f of this.bySize) f.lookAt(null);
    await game.look(() => game.L.sky.cam, 750);
  }

  // They hang about on the way, and dart aside with their mouths open.
  surprisedFish() {
    const { game, bubble } = this;
    const { kit } = game;
    return [[-1, -640, 0], [1, -760, 1], [-1, -930, 2], [1, -520, 2]].map(([side, y, look]) => {
      const x = lerp(bubble.x, game.L.sky.bubble.x, 0.5) + side * kit.rand(230, 330);
      const sprite = kit.stage.add(fishArt(kit.color, look), { parent: game.layers.back, x, y });
      sprite.el.firstChild.setAttribute('transform', `scale(${-side} 1)`);
      let met = false;
      return {
        sprite,
        meet(b) {
          if (met || b.y - b.ry > y + 330) return;
          met = true;
          sprite.pop();
          kit.sfx('bubble', { pitch: 1.4, vol: 0.5 });
          sprite.to({ x: x + side * 330, y: y - 60 }, 900);
        },
      };
    });
  }

  splash(x, size, n = 8) {
    const { game } = this;
    const { kit } = game;
    const at = game.toStage({ x, y: SURFACE + 10 });
    kit.sfx('splash', { pitch: 1 / size });
    kit.sparkle(at.x, at.y, { n, color: '#ffffff' });
    kit.puff(at.x, at.y, { n: Math.min(16, n), color: kit.color.lagoon.light });
  }

  async pop() {
    const { game, bubble } = this;
    const { kit, poff } = game;
    const popping = new Popping(this);
    bubble.tappable(() => popping.poke());
    game.instructWhen(game.spoken, LINES.pop, popping.done);
    await game.play(popping);

    kit.sfx('pop', { pitch: 0.5, vol: 1 });
    kit.sfx('splash', { pitch: 1.5, vol: 0.4 });
    const at = game.toStage(bubble);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      kit.sparkle(at.x + Math.cos(a) * bubble.rx * game.cam.z, at.y + Math.sin(a) * bubble.rx * game.cam.z, { n: 6, color: '#ffffff' });
    }
    this.stay();
    this.followPoff();
    this.halo.remove();
    // For a moment everyone hangs in the air and looks at the child.
    const spot = { x: poff.x, y: poff.y };
    poff.sit(() => spot, { glued: true });
    poff.lookAt(null);
    poff.setFace('O', 'wide');
    for (const f of this.bySize) {
      const here = { x: f.x, y: f.y };
      f.sit(() => here, { glued: true });
      f.lookAt(null);
      f.takePose('wide');
      f.react({ mouth: 'oh', eyes: 'wide' }, 1600);
      f.squash.push(1.5);
    }
    bubble.remove();
    await kit.wait(350);
    await this.everybodyFalls();
  }

  async everybodyFalls() {
    const { game, bySize } = this;
    const { kit } = game;
    const falls = bySize.map(async (f, i) => {
      await kit.wait(i * 210);
      const deep = SURFACE + f.height + 90;
      const x = f.x;
      f.flapping = true;
      kit.sfx('slide', { pitch: 1.4 - i * 0.2, vol: 0.3 });
      await f.fly({ to: () => ({ x, y: deep }), ms: 430 + i * 25, height: 0, bend: k => k * k, tick: k => { if (i < 4) f.rot = (i % 2 ? 50 : -50) * k; } });
      f.rot = 0;
      f.flapping = false;
      const [pitch, note] = SPLASHES[Math.min(i + 5 - bySize.length, 4)];
      kit.sfx('splash', { pitch, vol: 0.7 + i * 0.1 });
      kit.note(note, { type: i === bySize.length - 1 ? 'brass' : 'marimba', vol: 0.5, ms: 260 });
      this.splash(x, 0.6 + i * 0.3, 5 + i * 3);
    });
    await Promise.all(falls);
    await this.bigWave();
  }

  // The whale's wave covers the picture; behind it everybody gets into line.
  async bigWave() {
    const { game } = this;
    const { kit } = game;
    const wave = kit.stage.add(waveArt(kit), { layer: 'front' });
    const { view } = kit.stage;
    const low = view.y + view.h + 160;
    const high = view.y - 120;
    game.tremble = 4;
    kit.sfx('thud', { pitch: 0.4 });
    kit.sfx('whoosh', { pitch: 0.6, vol: 1 });
    wave.set({ x: view.x + view.w / 2, y: low });
    await wave.to({ y: high }, 220);
    this.lineUp();
    await kit.wait(130);
    this.dropsOnTheGlass();
    kit.sfx('splash', { pitch: 0.6, vol: 0.6 });
    wave.to({ y: low + 200 }, 750, 'in').then(() => wave.remove());
    await kit.wait(60);
  }

  lineUp() {
    const { game, bySize } = this;
    const { poff } = game;
    game.shotBefore = game.shot = () => game.L.last.cam;
    bySize.forEach((f, i) => {
      const place = i + 5 - bySize.length;
      f.rot = 0;
      f.takePose('rest');
      f.mood = { mouth: 'smile', eyes: 'open' };
      f.lookAt(null);
      f.sit(() => ({ x: game.L.last.heads[place], y: SURFACE + 34 + f.height * (f === this.finale.whale ? 0.36 : 0.22) + Math.sin(game.time / 620 + i * 0.9) * 9 }), { glued: true });
    });
    poff.sit(() => ({ x: game.L.last.heads[4], y: SURFACE - 2400 }), { glued: true });
  }

  dropsOnTheGlass() {
    const { kit } = this.game;
    const { view } = kit.stage;
    for (let i = 0; i < 9; i++) {
      const x = view.x + view.w * ((i + 0.5) / 9) + kit.rand(-30, 30);
      const y = view.y + view.h * kit.rand(0.08, 0.5);
      const drop = kit.stage.add('<path d="M0-26C10-10 18 0 18 10A18 18 0 0 1-18 10C-18 0-10-10 0-26Z" fill="#fff" opacity=".55"/><ellipse cx="-6" cy="8" rx="4" ry="6" fill="#fff"/>', { layer: 'front', x, y, scale: kit.rand(0.6, 1.2) });
      kit.after(kit.rand(100, 700), () => drop.to({ y: y + view.h, opacity: 0.2 }, kit.rand(1400, 2400), 'in').then(() => drop.remove()));
    }
  }

  // Five heads in a row, small to big, and on her fountain sits the smallest of all. For now.
  async fountain() {
    const { game } = this;
    const { kit, poff, sounds } = game;
    const { whale } = this.finale;
    whale.spout(60000);
    whale.jet = 2.3;
    whale.mood = { mouth: 'open', eyes: 'beam' };
    whale.eep(1.7, 0.5);
    kit.sfx('splash', { pitch: 0.8 });
    poff.moveTo(game.layers.front);
    poff.setFace('smile', 'open');
    await poff.fly({ to: () => ({ x: whale.x, y: whale.top - 128 + Math.sin(game.time / 160) * 6 }), ms: 560, height: 0, bend: k => k * k });
    poff.glued = true;
    poff.squash.push(-3);
    kit.sfx('boing', { pitch: 1.4 });
    for (const f of this.bySize) f.lookAt(() => poff.eyePoint);
    await kit.wait(100);
    // One breath, all by himself, and this time he keeps it.
    game.say(LINES.byHimself);
    poff.setFace('O', 'wide');
    for (let i = 0; i < 4; i++) {
      const from = poff.S;
      const to = [73, 82, 91, 100][i];
      poff.gulp();
      sounds.glug(poff.S);
      await kit.tween(140, k => { poff.S = lerp(from, to, k); });
    }
    poff.setFace('smile', 'beam');
    poff.wobble();
    sounds.pip(100);
    kit.sfx('yay');
    this.bySize.forEach((f, i) => kit.after(i * 110, () => { f.waving = true; f.takePose('up'); f.mood = { mouth: 'open', eyes: 'beam' }; f.play(0.35); }));
    const at = game.toStage(poff.middle);
    kit.sparkle(at.x, at.y, { n: 20 });
    await kit.wait(LAST_WORDS);
  }
}

// A poke dents the bubble. After the third dent, or after a while, it pops.
class Popping {
  constructor(sky) {
    this.sky = sky;
    this.dents = 0;
    this.dentLeft = 0;
    this.time = 0;
    this.done = new Promise(resolve => { this.resolve = resolve; });
  }

  poke() {
    const { game, bubble, bySize } = this.sky;
    const { kit, poff, sounds } = game;
    sounds.skreek(2.4);
    if (this.dentLeft > 0) {
      bubble.squash.push(0.5);
      return;
    }
    this.dents++;
    this.dentLeft = 600;
    const deep = this.dents === DENTS ? 0.2 : 0.1;
    bubble.squash.goal = -deep;
    kit.after(260, () => { bubble.squash.goal = 0; });
    kit.sfx('boing', { pitch: 0.6 + this.dents * 0.12, vol: 0.6 });
    kit.sfx('giggle', { pitch: 0.8 + this.dents * 0.15, vol: 0.7 });
    for (const f of bySize) {
      f.react({ mouth: 'open', eyes: 'beam' }, 600);
      f.squash.push(-2);
    }
    poff.squash.push(5);
    poff.react({ mouth: 'O', eyes: 'wide' }, 500);
    kit.sfx('squeak', { pitch: 1.4 });
  }

  step(dt) {
    this.time += dt;
    this.dentLeft -= dt;
    if (this.dentLeft > 0) return;
    if (this.dents >= DENTS || this.time > POPS_BY_ITSELF) this.resolve();
  }

  move() { return this.dentLeft > 0 ? null : { tap: this.sky.bubble }; }
}
