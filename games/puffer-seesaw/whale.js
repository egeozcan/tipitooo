// The whale: so big that nobody could ever seesaw with her. Shy, careful, and with the tiniest voice in the sea.
import { bodyOf } from './layout.js';
import { Friend } from './friend.js';
import { ease, spring } from './spring.js';
import { WHALE_LOOKS, whaleArt } from './whale-art.js';

export class Whale extends Friend {
  constructor(game, layer) {
    super(game, 'whale', layer);
    this.reach = spring({ stiffness: 120, damping: 14 }); // 1: the flippers reach her mouth
    this.puffing = 0;
    this.jet = 1; // how high her fountain goes
    this.parts = Object.fromEntries(['body', 'face', 'blow', 'flukes', 'spout'].map(k => [k, this.figure.querySelector(`.${k}`)]));
    this.cheeks = [...this.figure.querySelectorAll('.cheek')];
    this.shoulders = [...this.figure.querySelectorAll('.arm')];
  }

  drawing() {
    const { kit } = this.game;
    const last = kit.load('whale', null);
    const look = kit.pick(WHALE_LOOKS.filter(l => l !== last));
    kit.save('whale', look);
    return `<rect class="area" fill="transparent" pointer-events="all"/><g class="figure">${whaleArt(kit, look)}</g>`;
  }
  chooseTricks() {}

  get scale() { return 1; }
  get shape() { return bodyOf(this.S, this.game.room, this.game.head); }
  get rx() { return this.shape.rx; }
  get ry() { return this.shape.ry; }
  get height() { return this.shape.ry * 2; }
  get top() { return this.y - this.height * this.stretch; }
  get eyePoint() { return { x: this.x, y: this.y - this.height * 0.64 }; }
  get middle() { return { x: this.x, y: this.y - this.ry }; }

  resizeTouchArea() {
    const { rx, ry } = this.shape;
    for (const [k, v] of Object.entries({ x: -rx, y: -2 * ry, width: 2 * rx, height: 2 * ry })) this.area.setAttribute(k, v.toFixed(1));
  }

  takePose(name, now) {
    super.takePose(name, now);
    if (this.reach) this.reach.goal = name === 'cover' ? 1 : 0;
  }

  // The tiniest voice in the sea.
  eep(pitch = 1.9, vol = 0.12) { this.game.kit.sfx('squeak', { pitch, vol }); }
  play(vol = 0.4) {
    this.eep();
    this.game.kit.note('C3', { type: 'brass', vol: vol * 0.6 });
  }
  spout(ms = 1400) { this.puffing = ms; }

  // Nobody holds her: she leaves the picture, and only her shadow stays.
  async ping() {
    this.react({ mouth: 'oh', eyes: 'wide' }, 1000);
    this.takePose('wide');
    this.game.shadow.show(this, 900);
    await this.fly({ height: 1250, ms: 900 });
    this.takePose('rest');
    this.game.quake();
    this.game.kit.after(500, () => this.eep(2));
  }

  step(ms) {
    this.squash.stiffness = 90;
    this.squash.damping = 7;
    super.step(ms);
    this.reach?.step(ms);
  }

  draw(dt) {
    this.clock += dt;
    this.drawFace(dt);
    const { rx, ry } = this.shape;
    const breath = Math.sin(this.clock / 700) * 0.008;
    const tall = ry * (this.stretch + breath);
    const wide = rx * (1 - this.squash.value * 0.8 - breath);
    const put = (el, x, y, more = '') => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${more}`);
    put(this.parts.body, 0, 0, `scale(${(wide / 100).toFixed(4)} ${(tall / 100).toFixed(4)})`);
    put(this.parts.face, -0.05 * rx, -0.28 * tall);
    put(this.parts.blow, 0, -tall + 3);
    put(this.parts.flukes, wide * 0.7, tall * 0.8, `rotate(${(Math.sin(this.clock / 800) * 5 + this.sway.value * 16).toFixed(1)})`);
    this.cheeks.forEach((el, i) => put(el, (i ? 1 : -1) * Math.min(152, rx * 0.66), 46));
    this.puffing = Math.max(0, this.puffing - dt);
    this.spouting = ease(this.spouting || 0, this.puffing ? 1 : 0, dt, 90);
    const high = this.spouting * (0.9 + 0.2 * Math.sin(this.clock / 60));
    this.parts.spout.setAttribute('transform', `scale(${(0.4 + 1.1 * high * this.jet ** 0.6).toFixed(3)} ${(high * this.jet).toFixed(3)})`);
    const reach = this.reach.value;
    const wave = this.waving || this.flapping ? Math.sin(this.clock / 170) * 14 : Math.sin(this.clock / 620) * 2;
    this.arms.forEach(({ upper, side }, i) => {
      put(this.shoulders[i], side * wide * (0.88 - 0.36 * reach), tall * (0.1 + 0.16 * reach));
      upper.el.setAttribute('transform', `rotate(${(-upper.at.value - wave).toFixed(1)})`);
    });
    this.figure.setAttribute('transform', `translate(0 ${(-tall).toFixed(1)}) rotate(${(this.rot + this.lean.value).toFixed(2)})`);
    this.sprite.set({ x: this.x, y: this.y });
  }
}

// Her shadow on the sand arrives before she does.
export class Shadow {
  constructor(game, layer) {
    this.game = game;
    this.sprite = game.kit.stage.add(`<ellipse rx="310" ry="34" fill="${game.kit.color.ink.base}"/>`, { parent: layer, opacity: 0 });
    this.place = () => ({ x: 0, y: 0 });
    game.kit.frame(() => {
      const { x, y } = this.place();
      this.sprite.set({ x, y });
    });
  }
  glideTo(where, ms) {
    const { L, kit } = this.game;
    let k = 0;
    this.place = () => {
      const to = where();
      return { x: this.game.L.offstage + 500 + (to.x - this.game.L.offstage - 500) * k, y: this.game.L.ground + 18 };
    };
    this.sprite.set({ opacity: 0.16, scale: L.portrait ? 0.72 : 1 });
    return kit.tween(ms, v => { k = v; }, 'out');
  }
  async show(whale, ms) {
    const { kit } = this.game;
    this.place = () => ({ x: whale.x, y: this.game.L.ground + 18 });
    await kit.tween(ms, (e, k) => this.sprite.set({ opacity: 0.22, scale: 1.25 - 0.9 * 4 * k * (1 - k) * 0.6 }), 'linear');
    this.hide();
  }
  hide() { this.sprite.to({ opacity: 0 }, 300); }
}
