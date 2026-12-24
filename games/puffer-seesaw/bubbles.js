// All bubbles: the ones he drinks, the dotted one that shows how big, and the big ones friends float away in.
import { schoolArt } from './scenery.js';
import { spring } from './spring.js';
import { line, oval, part } from './paint.js';
import { bodyOf } from './layout.js';

const small = c => `<circle r="10" fill="#fff" opacity=".35"/><circle r="9" fill="none" stroke="#fff" stroke-width="2.4" opacity=".9"/><ellipse cx="-3" cy="-4" rx="3" ry="2" fill="#fff"/><circle r="9" fill="none" stroke="${c.lagoon.light}" stroke-width="1"/>`;

const skin = c => `
  ${part('film', '<ellipse class="fill" fill="#fff" opacity=".16"/><ellipse class="rim" fill="none" stroke="url(#puffer-seesaw-rim)" stroke-width="6"/><ellipse class="edge" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>')}
  ${part('shine', line('M-72-22C-68-46-50-64-28-71', '#fff', 11, 'opacity=".85"') + oval(-74, 4, 5.5, 7.5, '#fff', 'opacity=".85"') + line('M58 54Q70 42 75 26', '#fff', 6, 'opacity=".55"'))}`;

export const bubbleDefs = c => `<linearGradient id="puffer-seesaw-rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c.lagoon.light}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${c.berry.light}"/></linearGradient>`;

// A big bubble. It wobbles, carries somebody, and can be popped.
class Bubble {
  constructor(game, layer) {
    this.game = game;
    this.sprite = game.kit.stage.add(`<ellipse class="area" fill="transparent" pointer-events="none"/>${skin(game.kit.color)}`, { parent: layer });
    this.film = this.sprite.findAll('.film ellipse');
    this.area = this.sprite.find('.area');
    this.shine = this.sprite.find('.shine');
    this.rx = this.ry = 8;
    this.x = this.y = 0;
    this.squash = spring({ stiffness: 90, damping: 3.2 });
    this.time = 0;
  }

  resize(rx, ry = rx) {
    this.rx = rx;
    this.ry = ry;
  }
  center() { return this.sprite.center(); }
  get removed() { return this.sprite.removed; }
  get top() { return this.y - this.ry * (1 + this.squash.value); }

  // Lets a finger touch the whole bubble.
  tappable(fn) {
    this.area.setAttribute('pointer-events', 'all');
    this.game.kit.tap(this.sprite, fn);
  }

  draw(dt) {
    this.time += dt;
    this.squash.step(dt);
    const w = this.squash.value + Math.sin(this.time / 330) * 0.012;
    const rx = this.rx * (1 - w);
    const ry = this.ry * (1 + w);
    for (const el of [...this.film, this.area]) {
      el.setAttribute('rx', Math.max(1, rx).toFixed(1));
      el.setAttribute('ry', Math.max(1, ry).toFixed(1));
    }
    const k = Math.max(0.5, Math.min(1, 60 / this.ry)); // the highlight keeps its weight on big bubbles
    this.shine.setAttribute('transform', `scale(${(rx / 100).toFixed(3)} ${(ry / 100).toFixed(3)})`);
    this.shine.setAttribute('opacity', 0.7 + 0.3 * k);
    this.sprite.set({ x: this.x, y: this.y });
  }

  remove() {
    this.game.bubbles.big.delete(this);
    this.sprite.remove();
  }
}

export class Bubbles {
  constructor(game, layers) {
    this.game = game;
    this.layers = layers;
    this.big = new Set();
    this.sips = [];
    this.school = game.kit.stage.add(schoolArt(game.kit), { parent: layers.back, x: 150, opacity: 0.8 });
    this.drifters = Array.from({ length: 7 }, (_, i) => this.drifter(i));
  }

  blow(layer = this.layers.air) {
    const b = new Bubble(this.game, layer);
    this.big.add(b);
    return b;
  }

  // From the open water on the left straight into his mouth.
  sip() {
    const { kit, poff, sounds } = this.game;
    const { color } = kit;
    const r = 8 + 0.07 * poff.S;
    const from = { x: poff.x - poff.shape.rx - kit.rand(60, 130), y: poff.lips.y + kit.rand(-70, 60) };
    const sprite = kit.stage.add(small(color), { parent: this.layers.front, ...from, scale: r / 10 });
    const bend = kit.rand(-40, 40);
    poff.gulp();
    sounds.glug(poff.S);
    kit.tween(200, (e, k) => {
      const to = poff.lips;
      sprite.set({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e + Math.sin(Math.PI * k) * bend, scale: (r / 10) * (1 - 0.6 * k ** 3) });
    }, k => k * k * (3 - 2 * k)).then(() => sprite.remove());
  }

  // One bubble escapes him, and floats up.
  hic(n = 1, at = this.game.poff.lips) {
    const { kit } = this.game;
    for (let i = 0; i < n; i++) {
      const s = kit.stage.add(small(kit.color), { parent: this.layers.front, x: at.x + kit.rand(-14, 14), y: at.y, scale: kit.rand(0.7, 1.7) });
      const x = s.x;
      kit.after(i * 70, () => kit.tween(kit.rand(900, 1400), (e, k) => s.set({ x: x + Math.sin(k * 9 + i) * 14, y: at.y - e * 230, opacity: 1 - k ** 4 }), 'linear').then(() => s.remove()));
    }
  }

  // Shows how big he should become: a dotted bubble round him, exactly the friend's size.
  dotted(friend) {
    const { game } = this;
    const sprite = game.kit.stage.add('<ellipse fill="#fff" opacity=".18"/><ellipse class="dots" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 19"/>', { parent: this.layers.air, opacity: 0 });
    sprite.to({ opacity: 1 }, 300);
    const cancel = game.kit.frame((dt, t) => {
      const { rx, ry } = bodyOf(friend.S, game.room, game.head);
      const { x, y } = game.poff.ground();
      for (const el of sprite.findAll('ellipse')) {
        el.setAttribute('rx', (rx + 7).toFixed(1));
        el.setAttribute('ry', (ry + 7).toFixed(1));
      }
      sprite.find('.dots').setAttribute('stroke-dashoffset', (-t / 45).toFixed(1));
      sprite.set({ x: Math.min(x, game.L.pivot.x - rx), y: y - ry, scale: 1 + 0.012 * Math.sin(t / 240) });
    });
    return { remove() { cancel(); sprite.to({ opacity: 0 }, 200).then(() => sprite.remove()); } };
  }

  swimSchool(dt) {
    const { school, game } = this;
    school.x += dt * 0.034;
    if (school.x > 2300) school.x = -700;
    school.set({ x: school.x, y: game.L.ground * 0.3 + Math.sin(game.time / 2600) * 40 });
  }

  // Small ones that rise quietly behind everything.
  drifter(i) {
    const { kit } = this.game;
    const sprite = kit.stage.add(small(kit.color), { parent: this.layers.back, opacity: 0.55, scale: kit.rand(0.4, 1) });
    return { sprite, t: i * 2100, x: kit.rand(-200, 1400), drift: kit.rand(0.045, 0.08) };
  }

  draw(dt) {
    this.swimSchool(dt);
    for (const d of this.drifters) {
      d.t += dt;
      const y = this.game.L.ground - 40 - (d.t * d.drift) % 1700;
      d.sprite.set({ x: d.x + Math.sin(d.t / 700) * 12, y });
    }
    for (const b of this.big) b.draw(dt);
  }
}
