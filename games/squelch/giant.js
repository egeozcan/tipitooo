// The puddle on its feet: taller than the trees, with its flowers round its tummy. Origin: the ground between its boots.
import { bloom, flowerFace, lily, mitt } from './art-mud.js';
import { frog } from './art-guests.js';
import { color as C } from './house.js';
import { clamp, lerp, smooth } from './layout.js';
import { INK, MUD, at, boot, f1, freshId, move, put, show } from './shapes.js';

export const EYES_BELOW_TOP = 66;

export class Giant {
  constructor(world, bootKind) {
    const { kit, layers } = world;
    Object.assign(this, { world, kit, bootKind });
    this.sunk = 9999;              // how much of it is still below its place
    this.x = 0;                    // sideways from the middle
    this.y = 0;                    // height of a jump
    this.vy = 0;
    this.tx = 0;
    this.squash = 0;
    this.lift = [0, 1];            // which boot is up
    this.raised = 1;
    this.sing = 0;
    this.arms = 0;                 // 0 at its sides, 1 up in the air
    this.beltKick = 0;
    this.twirl = 0;                // 1 to 0 while it turns once round itself, like a paper figure
    this.power = 0;                // how wild the party is, 0 to 1
    this.lookAt = null;
    this.standing = false;
    this.alive = true;
    this.hasFrog = world.mud.frogHome;      // sits on the lily; false while it is visiting somebody
    this.clipId = freshId();
    kit.stage.defs(`<clipPath id="${this.clipId}"><rect class="squelch-water" x="-1500" y="-9000" width="4200" height="9000"/></clipPath>`);
    this.water = layers.wood.el.ownerSVGElement.querySelector(`#${this.clipId} rect`);
    layers.giant.el.setAttribute('clip-path', `url(#${this.clipId})`);
    this.waterline = world.L.S + 34;
    this.s = kit.stage.add('', { parent: layers.giant });
    this.build();
  }

  // Drawn for the way the screen is held, so it is built anew whenever that changes.
  build() {
    const { h, w, k } = this.world.L.giant;
    const top = -h, foot = -125 * k, id = freshId();
    this.dim = { h, w, k, top, foot };
    const body = `M${-w * 0.62} ${top + 80}C${-w * 0.5} ${top - 10} ${w * 0.5} ${top - 10} ${w * 0.62} ${top + 80}C${w * 0.84} ${top + h * 0.3} ${w * 1.1} ${top + h * 0.55} ${w * 0.92} ${foot - 50}C${w * 0.8} ${foot + 10} ${-w * 0.8} ${foot + 10} ${-w * 0.92} ${foot - 50}C${-w * 1.1} ${top + h * 0.55} ${-w * 0.84} ${top + h * 0.3} ${-w * 0.62} ${top + 80}Z`;
    const open = this.world.mud.open;
    // the garland as the child has made it, up and down in turn, so that every face can be seen
    const { singers } = this.world.mud, many = open * 2;
    this.places = Array.from({ length: many }, (_, i) => {
      const t = (i + 0.5) / many;
      return { x: (t * 2 - 1) * w * 0.98, y: top + h * 0.6 + Math.sin(t * Math.PI) * 40 + (i % 2 ? 23 : -23) };
    });
    const garland = draw => this.places.map((p, i) => {
      const pair = Math.min(i, many - 1 - i);
      return at(p.x, p.y, draw(pair, singers[pair]), 0.95);
    }).join('');
    const belt = garland((pair, singer) => `<g class="flower">${bloom(pair, singer)}</g>`) + garland((pair, singer) => (singer ? `<g class="flowerFace">${flowerFace()}</g>` : ''));
    const eye = s => at(s * 84 * k, top + EYES_BELOW_TOP, `<circle r="${86 * k}" cy="${2 * k}" fill="${MUD.base}"/><circle r="${59 * k}" fill="#fff"/><g class="pupil"><circle r="${36 * k}" fill="${INK}"/><circle cx="${-11 * k}" cy="${-13 * k}" r="${12 * k}" fill="#fff"/><circle cx="${12 * k}" cy="${12 * k}" r="${6 * k}" fill="#fff"/></g>` +
      `<g class="blink"><circle r="${60 * k}" fill="${MUD.light}"/><path d="M${-40 * k} ${4 * k}Q0 ${-46 * k} ${40 * k} ${4 * k}" stroke="${INK}" stroke-width="${14 * k}" fill="none" stroke-linecap="round"/></g><path d="M${-60 * k} ${-40 * k}Q${-34 * k} ${-76 * k} 0 ${-76 * k}" stroke="${MUD.hi}" stroke-width="${10 * k}" fill="none" stroke-linecap="round"/>`);
    const leg = i => `<g class="leg"><path d="M0 ${foot - 60}V${-110 * k}" class="thighDark" stroke="${MUD.shade}" stroke-width="${96 * k}" fill="none"/><path class="thigh" d="M0 0" stroke="${MUD.base}" stroke-width="${74 * k}" fill="none"/><g class="sole">${boot(200, C[this.bootKind.color], { w: 114, muddy: 0, flip: i ? 1 : -1, kind: this.bootKind.kind })}</g></g>`;
    this.s.art(`<g class="body"><g class="legs">${leg(0)}${leg(1)}</g>` +
      `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${MUD.shade}"/><g clip-path="url(#${id})"><path d="${body}" fill="${MUD.base}" transform="translate(-24 -20)"/></g>` +
      `<path d="M${-w * 0.8} ${top + h * 0.5}Q${-w * 0.8} ${top + h * 0.3} ${-w * 0.62} ${top + h * 0.2}" stroke="${MUD.hi}" stroke-width="17" fill="none" stroke-linecap="round" opacity=".85"/>` +
      `<g class="belt">${belt}</g>${eye(-1)}${eye(1)}` +
      `<g opacity=".7" fill="${C.coral.base}"><ellipse cx="${-150 * k}" cy="${top + h * 0.255}" rx="${34 * k}" ry="${22 * k}"/><ellipse cx="${150 * k}" cy="${top + h * 0.255}" rx="${34 * k}" ry="${22 * k}"/></g>` +
      `<g class="mouth"></g>${[-1, 1].map(() => `<g class="arm"><path class="armDark" fill="none" stroke="${MUD.shade}" stroke-width="${88 * k}" stroke-linecap="round"/><path class="armBase" fill="none" stroke="${MUD.limb}" stroke-width="${82 * k}" stroke-linecap="round"/><g class="hand">${mitt()}</g></g>`).join('')}` +
      `<g class="cap">${at(-4, top + 2, `${lily()}<g class="rider"><g transform="translate(-8 -22) scale(.62)">${frog()}</g></g>`, 1.3 * k, 0)}</g></g>`);
    const all = c => this.s.findAll(`.${c}`);
    this.el = { body: this.s.find('.body'), belt: this.s.find('.belt'), pupils: all('pupil'), blinks: all('blink'), mouth: this.s.find('.mouth'), arms: all('arm').map(g => ({ g, dark: g.querySelector('.armDark'), base: g.querySelector('.armBase'), hand: g.querySelector('.hand') })), legs: all('leg').map(g => ({ g, dark: g.querySelector('.thighDark'), base: g.querySelector('.thigh'), sole: g.querySelector('.sole') })), flowers: all('flower'), faces: all('flowerFace'), hush: all('hush'), song: all('song'), cap: this.s.find('.cap'), rider: this.s.find('.rider') };
    const mw = 92 * k, y = top + h * 0.3, d = h * 0.15;
    this.el.mouth.innerHTML = `<g class="jaw"><path d="M${-mw} ${y}Q0 ${y + d * 0.14} ${mw} ${y}Q${mw * 0.8} ${y + d} 0 ${y + d}T${-mw} ${y}Z" fill="${C.ink.shade}" stroke="${MUD.lip}" stroke-width="${18 * k}" stroke-linejoin="round"/><path d="M${-mw * 0.52} ${y + d * 0.78}Q0 ${y + d * 0.45} ${mw * 0.52} ${y + d * 0.78}Q0 ${y + d * 1.06} ${-mw * 0.52} ${y + d * 0.78}Z" fill="${C.coral.light}"/></g>`;
    this.mouthY = y;
    this.jaw = this.el.mouth.querySelector('.jaw');
  }

  get ground() { return this.world.L.giant.G; }
  top() { return this.ground + this.sunk - this.y + this.dim.top; }
  frogSeat() { return { x: this.world.L.cx + this.x, y: this.top() - 32 * this.dim.k, k: 0.8 * this.dim.k }; }
  // The place of a flower of the belt, on the stage.
  beltAt(i) { const p = this.places[i]; return { x: this.world.L.cx + this.x + p.x, y: this.ground + this.sunk - this.y + p.y }; }
  mittAt(i) { return this.mitts?.[i] || { x: 0, y: 0 }; }

  // BOOM: the raised boot comes down, and it bounces towards the finger, higher the more power is in it.
  stamp(x, power = 0) {
    const side = this.raised;
    this.power = power;
    this.down = { side, t: 0 };
    this.raised = 1 - side;
    this.tx = clamp(x - this.world.L.cx, -this.world.L.giant.reach, this.world.L.giant.reach);
    this.y = 0;                    // however fast they come, every stamp starts on the ground
    this.vy = 560 + this.world.L.giant.wild * power;
    this.squash = 0.08 + 0.05 * power;
    this.sing = 1;
    this.beltKick = 1;
    return { x: this.world.L.cx + this.x + (side ? 1 : -1) * 90 * this.dim.k, y: this.ground };
  }

  tick(dt, now) {
    if (!this.alive) return;
    const { L } = this.world, { h, w, k, foot, top } = this.dim;
    if (!this.flying) {
      this.vy -= 3900 * dt;
      this.y = Math.max(0, this.y + this.vy * dt);
      if (!this.y) this.vy = 0;
    }
    this.tx = clamp(this.tx, -L.giant.reach, L.giant.reach);     // the screen may have turned
    this.x = lerp(this.tx, this.x, Math.exp(-dt * 9));
    this.squash *= Math.exp(-dt * 8);
    this.sing = Math.max(0, this.sing - dt * 2.6);
    this.beltKick = Math.max(0, this.beltKick - dt * 3);
    if (this.down) { this.down.t += dt; if (this.down.t > 0.13) this.down = null; }
    this.twirl = Math.max(0, this.twirl - dt / 0.85);
    const round = Math.cos(2 * Math.PI * smooth(this.twirl)), turn = Math.sign(round || 1) * Math.max(0.05, Math.abs(round));
    const breath = Math.sin(now / 520) * 0.008, sq = this.squash + breath + (this.crouch || 0);
    put(this.s.el, 'transform', `translate(${f1(L.cx + this.x)} ${f1(this.ground + this.sunk - this.y)}) scale(${((1 + sq) * turn).toFixed(3)} ${(1 - sq).toFixed(3)})`);
    show(this.el.belt, this.world.mud.worn === 1);      // until then the flowers are still on their way
    const line = this.waterline;
    put(this.water, 'y', f1(line - 9000));

    [0, 1].forEach(i => {
      const s = i ? 1 : -1, up = this.standing && i === this.raised && !this.down && !this.crouch ? 70 * k : 0;
      this.lift[i] = lerp(up, this.lift[i], Math.exp(-dt * (up ? 14 : 45)));
      const lx = s * 90 * k, ly = 14 - this.lift[i], leg = this.el.legs[i];
      const d = `M${f1(lx * 0.95)} ${f1(foot - 60)}V${f1(ly - 170 * k)}`;
      put(leg.dark, 'd', d);
      put(leg.base, 'd', d);
      put(leg.base, 'transform', `translate(${f1(-9 * k)} 0)`);
      move(leg.sole, lx, ly, s * this.lift[i] * 0.12, k);
    });

    // arms: raised in triumph, bobbing with the song
    this.mitts = [0, 1].map(i => {
      const s = i ? 1 : -1, a = this.arms, bob = Math.sin(now / 300 + i * 2) * 5 + this.beltKick * 16;
      const x0 = s * w * 0.74, y0 = top + h * 0.48;
      const x1 = lerp(s * w * 0.95, s * w * L.giant.mitt, a), y1 = lerp(top + h * 0.66, top + h * L.giant.up, a) - bob * a;
      const d = `M${f1(x0)} ${f1(y0)}C${f1(lerp(s * w * 1.1, s * w * 1.2, a))} ${f1(y0)} ${f1(lerp(s * w * 1.1, s * w * (L.giant.mitt + 0.05), a))} ${f1(y1 + h * 0.08)} ${f1(x1)} ${f1(y1)}`;
      const el = this.el.arms[i];
      put(el.dark, 'd', d);
      put(el.base, 'd', d);
      put(el.dark, 'transform', 'translate(5 8)');
      put(el.hand, 'transform', `translate(${f1(x1)} ${f1(y1 + 6)}) scale(${s * 0.95 * k} ${0.95 * k}) rotate(${f1(lerp(80, -90, a))})`);
      show(el.g, a > 0.02 || this.standing);
      return { x: L.cx + this.x + x1 * (1 + sq) * turn, y: this.ground + this.sunk - this.y + (y1 - 26 * k) * (1 - sq) };
    });

    // face
    const t = this.lookAt, ex = L.cx + this.x, ey = this.top() + EYES_BELOW_TOP;
    let lx = Math.sin(now / 900) * 0.4, ly = 0.35;
    if (t) { const d = Math.hypot(t.x - ex, t.y - ey) || 1, q = Math.min(1, d / 200); lx = ((t.x - ex) / d) * q; ly = ((t.y - ey) / d) * q; }
    this.look = [lerp(lx, this.look?.[0] ?? 0, Math.exp(-dt * 12)), lerp(ly, this.look?.[1] ?? 0, Math.exp(-dt * 12))];
    this.el.pupils.forEach(p => move(p, this.look[0] * 21 * k, this.look[1] * 21 * k));
    const blink = now % 4300 < 130;
    this.el.blinks.forEach(b => show(b, blink));
    this.el.pupils.forEach(p => show(p, !blink));
    const wide = 0.62 + 0.5 * Math.sin(Math.min(1, this.sing) * Math.PI * 0.6) + Math.sin(now / 400) * 0.03;
    put(this.jaw, 'transform', `translate(0 ${f1(this.mouthY * (1 - wide))}) scale(1 ${wide.toFixed(3)})`);
    this.el.flowers.forEach((f, i) => move(f, 0, -this.beltKick * 18 * Math.abs(Math.sin(now / 70 + i)), this.beltKick * 90));
    this.el.faces.forEach((f, i) => move(f, 0, -this.beltKick * 18 * Math.abs(Math.sin(now / 70 + i)), Math.sin(now / 300 + i) * 8));
    const loud = this.sing > 0.15;
    this.el.hush.forEach(e => show(e, !loud));
    this.el.song.forEach(e => show(e, loud));
    move(this.el.cap, 0, -this.beltKick * 14, Math.sin(now / 700) * 2);
    show(this.el.rider, this.hasFrog);
    move(this.el.rider, 0, -Math.sin(Math.PI * this.beltKick) * 26);
  }
  remove() { this.alive = false; this.s.remove(); }
}
