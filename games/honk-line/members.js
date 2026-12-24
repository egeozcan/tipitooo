// Everybody who can hang on the line: how each one looks alive, feels on the string and honks.
import { goose, GOOSE, neckPath } from './art-birds.js';
import { kiteTail, RECRUITS, streamers, towelWave } from './art-recruits.js';
import { beatWings } from './gerda.js';
import { clamp, ease, pose, show } from './rig.js';

// `fast` runs from 0 to 1 with speed; `t` is in ms.
const RECRUIT_KINDS = {
  umbrella: {
    line: 0.68,
    build(m) {
      const canopy = m.part('canopy');
      let open = 1;
      return ({ dt, t, speed, sky }) => {
        const banged = m.banged;
        if (speed > 480) m.banged = true;
        if (speed < 250) m.banged = false;
        if (m.banged && !banged && m.seat) sky.sounds.event(() => sky.sounds.flap(0.3));
        m.drag = m.seat && m.banged ? 0.975 : 0;
        const goal = m.banged ? 1.16 : (m.seat ? 0.9 : 1) + Math.sin(t / 170) * 0.07;
        open = ease(open, goal, m.banged ? 22 : 7, dt);
        pose(canopy, { sx: open, sy: 1.9 - open * 0.9 });
      };
    },
  },
  towel: {
    line: 0.68,
    build(m) {
      const [stripes, hem, fringe, face] = [m.parts('stripe'), m.part('hem'), m.part('fringe'), m.part('face')];
      let phase = 0;
      return ({ dt, fast }) => {
        phase += (dt / 1000) * (7 + 9 * fast);
        const wave = towelWave(phase, 7 + 6 * fast);
        stripes.forEach((s, i) => s.setAttribute('d', wave.stripes[i]));
        hem.setAttribute('d', wave.hem);
        fringe.setAttribute('d', wave.fringe);
        pose(face, { y: wave.face, rot: Math.cos(phase) * 5 });
      };
    },
  },
  book: {
    line: 0.7,
    build(m) {
      const [left, right] = [m.part('page-left'), m.part('page-right')];
      let phase = 0;
      return ({ dt, fast, sky }) => {
        const before = Math.sin(phase);
        phase += (dt / 1000) * (13 + 16 * fast);
        if (before < 0 && Math.sin(phase) >= 0 && fast > 0.25) sky.sounds.flap();
        const fold = Math.sin(phase) * 26 - 6;
        const sx = Math.cos((fold * Math.PI) / 180);
        left.setAttribute('transform', `skewY(${fold.toFixed(1)}) scale(${sx.toFixed(3)} 1)`);
        right.setAttribute('transform', `skewY(${(-fold).toFixed(1)}) scale(${sx.toFixed(3)} 1)`);
      };
    },
  },
  sock: {
    line: 0.7,
    stretchy: true,
    build(m) {
      const [foot, body] = [m.part('foot'), m.part('body')];
      let long = 1;
      return ({ dt, t, fast }) => {
        long = ease(long, 1 + 0.35 * fast + m.squeeze, 14, dt);
        pose(body, { sx: 1 / Math.sqrt(long), sy: long });
        const kick = m.waggle ? Math.sin(t / 65) * 22 : Math.sin(t / 190) * 9;
        foot.setAttribute('transform', `rotate(${(kick - 14 * fast).toFixed(1)} -8 22)`);
      };
    },
  },
  pants: {
    line: 0.68,
    build(m) {
      const [left, right, body] = [m.part('leg-left'), m.part('leg-right'), m.part('body')];
      let air = 0;
      return ({ dt, t, fast }) => {
        air = ease(air, m.air ?? fast, 10, dt);
        const swing = Math.sin(t / (150 - 60 * fast)) * (9 + 9 * fast);
        left.setAttribute('transform', `translate(-22 -40) rotate(${(swing + 5).toFixed(1)}) skewX(${(-swing * 0.6).toFixed(1)}) translate(22 40)`);
        right.setAttribute('transform', `translate(22 -40) rotate(${(swing - 5).toFixed(1)}) skewX(${(-swing * 0.6).toFixed(1)}) translate(-22 40)`);
        pose(body, { sx: 1 + 0.3 * air - 0.08 * m.squeeze, sy: 1 + 0.16 * air + m.squeeze });
      };
    },
  },
  kite: {
    line: 0.72,
    weight: -250,
    build(m) {
      const [string, bows, body] = [m.part('kite-string'), m.parts('kite-bow'), m.part('body')];
      let phase = 0;
      return ({ dt, t, fast }) => {
        phase += (dt / 1000) * (6 + 9 * fast);
        const tail = kiteTail(phase, 2.4 + 2 * fast);
        string.setAttribute('d', tail.d);
        bows.forEach((b, i) => pose(b, { ...tail.bows[i], rot: Math.sin(phase - i) * 24 }));
        pose(body, { rot: Math.sin(t / 310) * 6, sx: 1 + Math.sin(phase * 2) * 0.03 });
      };
    },
  },
  fish: {
    line: 0.7,
    build(m) {
      const [ribbons, tube, mouth] = [m.parts('streamer'), m.part('tube'), m.part('mouth')];
      let full = 0;
      let phase = 0;
      return ({ dt, t, fast }) => {
        phase += (dt / 1000) * (7 + 10 * fast);
        full = ease(full, fast, 8, dt);
        streamers(phase, 2.5 + 2 * fast).forEach((d, i) => ribbons[i].setAttribute('d', d));
        const breath = Math.sin(t / 260) * 0.03;
        pose(tube, { sy: 0.92 + 0.22 * full + breath, sx: 1 + 0.05 * full });
        mouth.setAttribute('transform', `translate(56 0) scale(${(0.75 + 0.5 * full + m.gape * 0.6).toFixed(3)} 1)`);
      };
    },
  },
};

const gooseKind = kind => ({
  line: { tall: 0.5, round: 0.47, tiny: 0.52 }[kind],
  full: 0.72,
  build(m) {
    const wings = { near: m.part('wing-near'), far: m.part('wing-far') };
    const [head, scarf, legs, top, low] = ['head', 'scarf-tail', 'legs', 'beak-top', 'beak-low'].map(n => m.part(n));
    const necks = m.parts('neck');
    const rest = GOOSE[kind].head;
    let phase = m.sky.kit.rand(0, 6);
    let lag = 0;
    return ({ dt, t, fast, vy }) => {
      phase += (dt / 1000) * Math.PI * 2 * ((kind === 'tiny' ? 2.6 : 1.8) + 3 * fast);
      beatWings(wings, phase);
      lag = ease(lag, clamp(-vy * 0.02, -10, 10), 9, dt);
      const y = rest.y + lag + Math.sin(phase) * 2;
      necks.forEach(n => n.setAttribute('d', neckPath(rest.x, y)));
      pose(head, { x: rest.x, y, rot: lag * 0.6 - m.gape * 14 });
      pose(top, { rot: -20 * m.gape });
      pose(low, { rot: 26 * m.gape });
      pose(scarf, { x: -10, y: 4, rot: Math.sin(t / 130) * 12 - 10 * fast });
      pose(legs, { rot: Math.sin(phase + 1) * 5 });
    };
  },
});

export const KINDS = { ...RECRUIT_KINDS, tall: gooseKind('tall'), round: gooseKind('round'), tiny: gooseKind('tiny') };
const isGoose = name => name in GOOSE;

export class Member {
  constructor(sky, name, { x, y, layer, markup, kind = KINDS[name] }) {
    this.sky = sky;
    this.name = name;
    this.sprite = sky.kit.stage.add(markup || (isGoose(name) ? goose(sky.kit, name) : RECRUITS[name](sky.kit)), { x, y, parent: layer });
    Object.assign(this, { x, y, vx: 0, vy: 0, facing: 1, rot: 0, seat: null });
    this.lineSize = kind.line;
    this.full = kind.full || 1;
    this.weight = kind.weight || 0;
    this.stretchy = !!kind.stretchy;
    this.heavy = !!kind.heavy;
    this.drag = 0;
    this.mostLean = 50; // degrees, when turning towards somebody
    this.size = 1; // current drawing size
    this.swell = 0; // 1 = popped up to full size, while honking
    this.spin = 0; // degrees, for somersaults
    this.tip = 0; // extra lean, for acting
    this.gape = 0; // how far the mouth is open
    this.squeeze = 0; // stretched (+) or squashed (-), for acting
    this.flipNow = 1;
    this.twirl = 1; // cosine of a pirouette
    this.flip = this.part('flip');
    this.beakEl = this.part('beak');
    this.animate = kind.build(this);
  }

  part(name) { return this.sprite.find(`.${name}`); }
  parts(name) { return this.sprite.findAll(`.${name}`); }

  // Puts it somewhere and lets everything about it react to that movement.
  moveTo(x, y, dt) {
    const s = Math.max(dt, 1) / 1000;
    this.vx = ease(this.vx, (x - this.x) / s, 14, dt);
    this.vy = ease(this.vy, (y - this.y) / s, 14, dt);
    this.x = x;
    this.y = y;
  }

  // Turned towards whoever is ahead of it on the line.
  faceTowards(p, dt) {
    const dx = p.x - this.x;
    const dy = p.y - this.y;
    if (Math.abs(dx) > 34) this.facing = Math.sign(dx);
    const lean = clamp((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI, -this.mostLean, this.mostLean);
    this.rot = ease(this.rot, lean * this.facing, 9, dt);
  }

  draw(dt, t) {
    const speed = Math.hypot(this.vx, this.vy);
    this.flipNow = ease(this.flipNow, this.facing, 14, dt);
    this.animate({ dt, t, speed, fast: clamp(speed / 900, 0, 1), vy: this.vy, sky: this.sky });
    pose(this.flip, { sx: this.flipNow * this.twirl || 0.01 });
    this.sprite.set({
      x: this.x, y: this.y,
      rot: this.rot + this.spin * this.facing + this.tip,
      scale: Math.max(0.01, this.size + (Math.max(this.full, this.size) - this.size) * this.swell),
    });
  }

  // Where its calls come out.
  beak() {
    const reach = (this.size + (1 - this.size) * this.swell) * (isGoose(this.name) ? 96 : 74);
    return { x: this.x + this.facing * reach, y: this.y - 0.62 * reach, facing: this.facing };
  }

  popUp(ms = 300) {
    const id = (this.popping = {});
    this.sky.kit.tween(ms + 160, (_, k) => {
      if (this.popping !== id) return;
      this.swell = k < 0.25 ? 1 - (1 - k * 4) ** 2 : k < 0.65 ? 1 : 1 - ((k - 0.65) / 0.35) ** 2;
      this.gape = this.swell;
    }, 'linear');
  }

  // Its own idea of a honk. `call` replaces picture and sound, as in "everybody moos".
  honk({ sound = () => this.sky.sounds.event(() => this.sky.sounds.honkOf(this.name)), width = 84, spikes = 12, picture = true } = {}) {
    this.popUp();
    sound();
    if (picture) this.sky.air.show(() => this.beak(), { width, spikes });
  }

  somersault(ms = 620) {
    if (this.spinning) return;
    this.spinning = true;
    this.sky.kit.tween(ms, k => { this.spin = 360 * k; }, 'inOut').then(() => {
      this.spin = 0;
      this.spinning = false;
    });
  }

  // The orange paper beak on its elastic, and the bow that says: one of us.
  dressUp() {
    show(this.part('bow'), true);
    if (!this.beakEl) return;
    show(this.beakEl, true);
    this.sky.kit.tween(380, k => pose(this.beakEl, { sx: Math.max(0.01, k), sy: Math.max(0.01, k), rot: (1 - k) * -70 }), 'elastic');
  }

  loseBeak() {
    show(this.beakEl, false);
  }

  remove() { this.sprite.remove(); }
}
