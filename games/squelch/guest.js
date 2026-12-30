// A guest: a body with moods, two legs in long socks, and boots that may stay behind.
// x, y is the middle of the body, feet the place of the soles; draw() connects the two.
import { GUESTS, bareFoot } from './art-guests.js';
import { THINGS, ON_HEAD, TOP } from './art-things.js';
import { color as C } from './house.js';
import { clamp, lerp } from './layout.js';
import { boot, f1, move, put, show } from './shapes.js';

export const BOOTS = {
  tall: { h: 150, w: 80, color: 'sun', apart: 36, gap: 100 },
  huge: { h: 210, w: 118, color: 'ocean', apart: 70, gap: 70 },
  bear: { h: 210, w: 112, color: 'coral', apart: 68, gap: 80 },
};
export const AWAY = 3000;          // a new guest waits far below the picture until somebody puts him in place
const TUCKED = { x: 92, y: 172, rot: -16, size: 0.58 };

export class Guest {
  constructor(world, who, boots, { tucked = false } = {}) {
    Object.assign(this, { world, who, kit: world.kit });
    this.spec = GUESTS[who];
    this.boots = { ...BOOTS[boots.type], ...boots };
    this.x = 0;
    this.y = AWAY;
    this.rot = 0;
    this.k = 1;
    this.feet = { x: 0, y: AWAY, rot: 0 };
    this.tuck = tucked ? 1 : 0;       // 1: one foot is held up
    this.ears = 0.5;                  // 0 folded, 1 upright
    this.wave = 0;                    // arms or wings, -1 down to 1 up
    this.mood = 'happy';
    this.barefoot = 0;                // 0 in his boots, 1 flying without them
    this.kick = 0;
    this.loose = 0;                   // how far the feet have slid out of the boots
    this.squash = 0;
    this.bootless = false;            // the boots are gone for good
    const { hips, leg } = this.spec, { h } = this.boots;
    this.LEG = hips[0][1] + this.boots.gap + h;
    this.SIT = hips[0][1] + h + 18;

    const layer = world.layers;
    this.low = this.kit.stage.add('', { parent: layer.well, y: AWAY });
    this.top = this.kit.stage.add('', { parent: layer.air, y: AWAY });
    const B = C[this.boots.color], sock = C[this.spec.sock];
    const sw = Math.max(leg.w * 1.45, 34);
    this.low.art([1, 0].map(() => `<g class="limb"><path class="legDark" fill="none" stroke="${leg.shade(C)}" stroke-width="${leg.w}" stroke-linecap="round"/><path class="legBase" fill="none" stroke="${leg.base(C)}" stroke-width="${leg.w * 0.7}" stroke-linecap="round"/>` +
      `<path class="sockWhite" fill="none" stroke="#fff" stroke-width="${sw}"/><path class="sockStripes" fill="none" stroke="${sock.base}" stroke-width="${sw}" stroke-dasharray="15 15"/><path class="cuff" fill="none" stroke="${sock.shade}" stroke-width="${sw + 7}"/><circle class="toe" r="${sw * 0.62}" fill="${sock.base}"/></g>`).join('') +
      [0, 1].map(i => `<g class="boot">${boot(h, B, { w: this.boots.w, flip: i ? 1 : -1, muddy: 0.1, kind: this.boots.kind })}</g>`).join('') + '<g class="rider"></g>');
    this.bootArt = flip => boot(h, B, { w: this.boots.w, flip, muddy: 0.1, kind: this.boots.kind });
    if (tucked) this.low.findAll('.boot')[0].innerHTML = this.bootArt(1);
    this.top.art(`<g class="bare"></g>${this.spec.art()}<g class="onHead"></g>`);
    this.limbs = this.low.findAll('.limb').map(g => Object.fromEntries(['legDark', 'legBase', 'sockWhite', 'sockStripes', 'cuff', 'toe'].map(c => [c, g.querySelector(`.${c}`)]).concat([['g', g]])));
    this.limbs.reverse();
    this.bootEls = this.low.findAll('.boot');
    this.moods = [...this.top.findAll('.mood')];
    this.parts = Object.fromEntries(['ears', 'earL', 'earR', 'wingL', 'wingR', 'head', 'bare', 'onHead'].map(c => [c, this.top.find(`.${c}`)]));
    this.parts.bare.innerHTML = [-1, 1].map(s => `<g class="kicker"><path d="M0-20V${who === 'bear' ? 66 : 74}" stroke="${s < 0 ? leg.base(C) : leg.shade(C)}" stroke-width="${leg.w}" stroke-linecap="round"/><g transform="translate(0 ${who === 'bear' ? 64 : 88}) scale(${s} 1)">${bareFoot(who)}</g></g>`).join('');
    this.kickers = [...this.parts.bare.querySelectorAll('.kicker')];
    this.seed = this.kit.rand(0, 9);
  }

  // Both halves go to another layer: 'well' and 'air' in the mud, or one group on the grass.
  live(low, top = low) {
    const { layers } = this.world;
    layers[low].artEl.append(this.low.el);
    layers[top].artEl.append(this.top.el);
    return this;
  }

  size(L) { return L.size[this.who]; }

  // Standing at ease with the soles at x, y.
  stand({ x, y, k }, lift = 0) {
    this.k = k;
    if (this.tuck) { this.bootEls[0].innerHTML = this.bootArt(-1); this.tuck = 0; }
    this.feet = { x, y: y - lift, rot: 0 };
    this.x = x;
    this.y = y - lift - (this.bootless ? this.spec.hips[0][1] + 125 : this.SIT) * k;
  }

  wear(thing) {
    this.thing = thing;
    const { x, y } = { x: this.spec.head[0], y: this.spec.head[1] };
    this.parts.onHead.innerHTML = thing ? `<g transform="translate(${x} ${y + ON_HEAD[thing]}) rotate(${this.who === 'hare' ? 8 : -7})">${THINGS[thing]()}</g>` : '';
  }
  // From the middle of the body to the top of whatever is on the head.
  tall() { return 30 - this.spec.head[1] + (this.thing ? TOP[this.thing] - ON_HEAD[this.thing] - 30 : 0); }
  headTop() { return { x: this.x, y: this.y + (this.spec.head[1] - 30) * this.k }; }

  draw(now) {
    const { k, spec, feet } = this;
    const breath = Math.sin(now / 420 + this.seed) * 0.012;
    const sq = this.squash + breath;
    this.low.set({ x: feet.x, y: feet.y, scale: k });
    put(this.top.el, 'transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) rotate(${this.rot.toFixed(1)}) scale(${(k * (1 + sq)).toFixed(3)} ${(k * (1 - sq)).toFixed(3)})`);
    for (const m of this.moods) show(m, m.classList.contains(this.mood));

    // legs, in units of the feet
    const a = (this.rot * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const body = ([px, py]) => [(this.x - feet.x) / k + px * cos - py * sin, (this.y - feet.y) / k + px * sin + py * cos];
    const { h, apart } = this.boots;
    this.bootEls.forEach((el, i) => {
      const side = i ? 1 : -1;
      let bx = side * lerp(apart, 0, this.tuck), by = 0, rot = feet.rot, size = 1;
      const limb = this.limbs[i];
      if (i === 0 && this.tuck) bx = lerp(-apart, -10, this.tuck);
      if (i === 1 && this.tuck) {
        const [tx, ty] = body([TUCKED.x, TUCKED.y - (this.boots.h - 150) * 0.1]);
        bx = lerp(apart, tx, this.tuck);
        by = lerp(0, ty, this.tuck);
        rot = lerp(feet.rot, TUCKED.rot + this.rot + Math.sin(now / 300) * 4, this.tuck);
        size = lerp(1, TUCKED.size, this.tuck);
      } else if (this.tuck < 1) {
        // spread boots turn round the point between them
        const r = (feet.rot * Math.PI) / 180;
        by = bx * Math.sin(r);
        bx *= Math.cos(r);
      }
      move(el, bx, by, rot + side * this.loose * 15 + Math.sin(now / 28 + i) * 5 * this.loose, size);
      show(el, !this.bootless);
      const flying = this.barefoot > 0;
      show(limb.g, !flying && !this.bootless);
      if (flying || this.bootless) return;
      const r = (rot * Math.PI) / 180, up = (h - 8 + 60 * this.loose) * size;
      const ankle = [bx + Math.sin(r) * up, by - Math.cos(r) * up];
      move(limb.toe, ankle[0], ankle[1]);
      const hip = body(spec.hips[i]);
      const dx = hip[0] - ankle[0], dy = hip[1] - ankle[1], len = Math.hypot(dx, dy) || 1;
      const knee = i === 1 && this.tuck ? [(hip[0] + ankle[0]) / 2 + 26 * this.tuck, (hip[1] + ankle[1]) / 2 - 16 * this.tuck] : [(hip[0] + ankle[0]) / 2, (hip[1] + ankle[1]) / 2];
      const d = `M${f1(hip[0])} ${f1(hip[1])}Q${f1(knee[0])} ${f1(knee[1])} ${f1(ankle[0])} ${f1(ankle[1])}`;
      put(limb.legDark, 'd', d);
      put(limb.legBase, 'd', d);
      put(limb.legBase, 'transform', `translate(${-spec.leg.w * 0.12} 0)`);
      const long = clamp(50 * size + Math.max(0, len - this.boots.gap), 12, len * 0.94);
      const ux = dx / len, uy = dy / len, ex = ankle[0] + ux * long, ey = ankle[1] + uy * long;
      const s = `M${f1(ankle[0])} ${f1(ankle[1])}L${f1(ex)} ${f1(ey)}`;
      put(limb.sockWhite, 'd', s);
      put(limb.sockStripes, 'd', s);
      put(limb.cuff, 'd', `M${f1(ex - ux * 5)} ${f1(ey - uy * 5)}L${f1(ex + ux * 5)} ${f1(ey + uy * 5)}`);
    });

    // bare feet: kicking in the air, or just standing on them
    const bare = this.barefoot > 0 || this.bootless;
    show(this.parts.bare, bare);
    if (bare) this.kickers.forEach((el, i) => {
      const side = i ? 1 : -1, [hx, hy] = spec.hips[i];
      const swing = this.kick * Math.sin(now / 55 + i * Math.PI);
      const splay = this.bootless ? 0 : 24;
      move(el, (this.who === 'stork' ? side * 26 : hx) , hy - (this.bootless ? 16 : 4), -side * splay + swing * 34, 1, 1 - 0.15 * Math.abs(swing));
    });

    const { ears, earL, earR, wingL, wingR, head } = this.parts;
    const e = clamp(this.ears, 0, 1.15);
    if (ears) move(ears, 0, 0, 0, 1, 0.3 + 0.95 * e);
    if (earL) { move(earL, 0, 0, lerp(-116, -9, e) + Math.sin(now / 900) * 3); move(earR, 0, 0, lerp(116, 13, e) - Math.sin(now / 800) * 3); }
    const w = this.wave * 26 + Math.sin(now / 700 + this.seed) * 3;
    // on the grass the stork folds her wings, or she would need the room of two
    const fold = this.who === 'stork' ? clamp(-this.wave * 5) : 0, wide = 1 - 0.38 * fold;
    move(wingL, 0, 0, this.who === 'stork' ? 74 * fold - w : w, wide);
    move(wingR, 0, 0, 74 * fold - w, wide);
    move(head, 0, 0, Math.sin(now / 1100 + this.seed) * 1.6);
  }

  contains(pt) {
    const top = this.y - 230 * this.k;
    return Math.abs(pt.x - this.x) < Math.max(70, 120 * this.k) && pt.y > top - 20 && pt.y < Math.max(this.feet.y, this.y) + 20;
  }
}
