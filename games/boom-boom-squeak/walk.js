// The only thing that ever moves Hugo along the street. He hops on the beat; when the next puddle
// is empty the music waits with him, and the child's hand starts the next beat.
import { LEAVE } from './shapes.js';
import { LINES } from './lines.js';

const WALK = 640, TROT = 410;
const HOP = 280 / 640; // the part of a beat that is spent in the air
const LATE = 120;

export class Walk {
  constructor(g) {
    this.g = g;
    this.steps = 0;
    this.walking = false;
    this.fixedBeat = null;
    this.shaker = false;
    this.backs = 0;
    this.trotting = false;
  }

  fits(s) { return s.free || s.kind === s.want; }
  until(t) { return this.g.kit.wait(Math.max(0, t - this.g.now)); }
  get crew() { return [this.g.hugo, ...this.g.line]; }

  async to(target) {
    const { g } = this;
    this.walking = true;
    g.beatAt = Math.max(g.beatAt, g.now - g.beat);
    while (g.hugo.at < target) {
      const s = g.path.get(g.hugo.at + 1);
      if (!s.kind) await this.waitAt(s);
      g.beat = this.tempo(s, target);
      await this.stepOn(s);
    }
    this.walking = false;
    g.beat = WALK;
  }

  // Three of the child's own steps ahead, or nothing but steps all the way: he breaks into a trot.
  tempo(s, target) {
    const { g } = this;
    if (this.fixedBeat) return this.fixedBeat;
    let laid = 0;
    for (let i = s.i, n; (n = g.path.get(i)) && n.kind && this.fits(n); i++) if (n.laid) laid++;
    const homeStretch = !g.path.gap() && (this.trotting || target - s.i >= 4);
    this.trotting = laid >= 3 || homeStretch || (this.trotting && (s.laid || g.path.get(s.i - 1)?.laid));
    return this.trotting ? TROT : WALK;
  }

  async stepOn(s) {
    const { g } = this;
    const { hugo } = g;
    const together = this.fits(s);
    await this.hop(together ? this.crew : [hugo], s.i);
    // Asked again: the child may have put it right while he was in the air.
    const ok = this.fits(s);
    hugo.play(s.kind, ok || !s.misses ? 1 : 0.5);
    s.step.hit(ok || !s.misses ? 1 : 0.6);
    g.sound.trick(s.kind, { vol: ok || !s.misses ? 1 : 0.6 });
    if (!ok) return this.backwards(s);
    hugo.at = s.i;
    if (!together) this.closeUp();
    if (s.laid) this.allTogether(s);
    else this.softly();
    this.keepTime(s);
    g.world.tidy(hugo.at);
    g.path.tidy(hugo.at);
    g.landed?.(s);
    if (s.kind !== 'mat') await this.until(g.beatAt + 360 * (g.beat / WALK));
    return null;
  }

  // Everybody named takes off for one place on, and lands exactly on the beat.
  async hop(who, slot) {
    const { g } = this;
    const air = g.beat * HOP;
    g.beatAt = Math.max(g.beatAt + g.beat, g.now + air);
    await this.until(g.beatAt - air);
    who.forEach((w, j) => w.hopTo(slot - j, g.beatAt, w.leaving()));
    await this.until(g.beatAt);
  }

  closeUp() {
    const { g } = this;
    g.line.forEach((w, j) => w.hopTo(g.hugo.at - 1 - j, g.now + LATE, { height: 14 }));
  }

  keepTime(s) {
    const { g } = this;
    this.steps++;
    g.sound.bass(this.steps);
    g.kerb.beat();
    if (this.shaker) g.kit.after(g.beat / 2, () => this.walking && g.sound.shaker());
    if (s.laid) g.sound.resolve();
  }

  // A step the child laid: the whole street does what Hugo does.
  allTogether(s) {
    const { g } = this;
    if (s.kind === 'mat') return;
    const { x, y } = g.world.point(s.i, 20);
    g.talk.hush();
    g.line.forEach((w, j) => g.kit.after(18 * (j + 1), () => {
      if (w.scene || w.sprite.removed) return;
      w.play(s.kind);
      w.fling();
      g.path.get(w.on)?.step?.hit(0.7);
      g.sound.trick(s.kind, { who: w.kind });
      if (w.kind === 'mouse') g.sound.mip();
    }));
    g.world.flash(g.beat * 0.8);
    g.kit.ring(x, y, { color: g.kit.color.sun.light });
    g.kit.sparkle(x, y - 30, { n: 9 });
    g.path.ripple(s.i);
  }

  // A step that was already there: each sleeper makes the shape of the thing it stands on, quietly.
  softly() {
    const { g } = this;
    for (const w of g.line) {
      const step = g.path.get(w.on)?.step;
      if (!step || step.kind === 'mat') continue;
      w.play(step.kind, 0.6);
      step.hit(0.4);
    }
    if (g.line.length) g.sound.footstep();
  }

  async waitAt(s) {
    const { g } = this;
    this.trotting = false;
    g.hugo.wantsToWait = true;
    g.help.stoppedAt(s);
    const stopToes = this.dipToes();
    await new Promise(wake => { s.wake = wake; });
    s.wake = null;
    stopToes();
    g.hugo.wantsToWait = false;
    g.help.goOn();
  }

  // Every now and then the big toe tries the water. Brrr.
  dipToes() {
    const { g } = this;
    const { hugo, kit } = g;
    let next = g.now + 1200;
    const started = g.now;
    let beats = 0;
    const stop = kit.frame((dt, t) => {
      const since = t - next;
      if (hugo.half.on) next = Math.max(next, t + 700);
      if (since < 0) hugo.dip = 0;
      else if (since < 760) {
        const was = hugo.dip;
        hugo.dip = since < 180 ? since / 180 : since < 300 ? 1 : Math.max(0, 1 - (since - 300) / 160);
        if (was < 0.9 && hugo.dip >= 0.9) {
          g.sound.toe();
          g.path.ripple(hugo.at + 1);
          g.sound.brrr();
        }
        hugo.shiver = since > 200 && since < 700;
      } else next = t + 2400;
      if ((t - started) / (WALK * 2) > beats + 1) {
        beats++;
        if (!g.help.asking) g.sound.waiting();
        g.kerb.beat();
      }
    });
    return () => {
      stop();
      hugo.dip = 0;
      hugo.shiver = false;
    };
  }

  // Wrong goes backwards: the same trick, then the way back, and nobody minds.
  async backwards(s) {
    const { g } = this;
    const { hugo } = g;
    const again = s.misses++ > 0;
    const { kind, step } = s;
    if (s.holds === kind) s.holds = null;
    s.kind = null;
    g.help.missed(s);
    await this.until(g.beatAt + (again ? 200 : 360));
    if (!again) {
      g.sound.whistle();
      g.talk.small(LINES.back[this.backs++ % 2]);
    }
    const landAt = g.now + (again ? 300 : 440);
    hugo.hopTo(hugo.at, landAt, { ...LEAVE[kind], height: again ? 46 : 80 + LEAVE[kind].height * 0.5, spin: kind === 'mattress' ? -1 : 0 });
    await this.until(landAt);
    if (s.step === step) g.path.sendHome(step);
    this.bump();
    g.beatAt = g.now;
    if (again) {
      if (!s.holds && !s.ghost) {
        g.path.throwGhost(s);
        if (s.misses === 2) g.talk.help(LINES.same);
      } else g.path.pulseGhost(s);
    } else g.kit.after(260, () => g.sound.mumble(1.25));
  }

  // He bumps into the line like the last wagon of a train.
  bump() {
    const { g } = this;
    g.kit.sfx('thud', { vol: 0.7 });
    g.line.forEach((w, j) => g.kit.after(70 * (j + 1), () => {
      w.sprite.squash();
      if (w.kind === 'mouse') g.sound.mip();
      else g.kit.sfx('thud', { vol: 0.2, pitch: 1.5 });
    }));
  }
}
