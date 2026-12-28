import { Clock, ease } from './clock.js';
import { Stage } from './stage.js';
import { Input, near, samplePath } from './input.js';
import { Fx } from './fx.js';
import { art, color, mix } from './art.js';
import * as audio from './audio.js';
import * as speech from './speech.js';
import { store } from '../store.js';
import { UI, translateSpeech } from '../i18n.js';

const IDLE_MS = 7000;
const THINK_MS = 3500; // the least time a child gets with a new task before the hint hand shows up

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One kit per play. ui: { progress(done, total), won() }
export function createKit({ root, id, ui, speed = 1, test, seed = (Math.random() * 2 ** 32) >>> 0 }) {
  audio.openBus();
  const clock = new Clock(speed, test);
  const stage = new Stage(root, clock);
  const fx = new Fx(stage, clock);
  const random = rng(seed);
  const said = [];
  let alive = true;
  let won = false;
  let progress = [0, 0];
  let instruction = '';
  let nextMove = () => null;
  let misses = 0;
  let lastTouch = 0;
  let lastPraise = '';
  let sayUntil = 0;
  let hint = null;

  // --- the hint hand ---
  const spot = thing => {
    if (!thing || thing.removed) return null;
    const p = thing.center ? thing.center() : thing;
    return Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null;
  };

  // Turns whatever nextMove returned into { kind, points, ms }, or null.
  function currentMove() {
    if (!alive || won || input.frozen) return null;
    let m;
    try {
      m = nextMove();
    } catch (err) {
      reportError(err);
      return null;
    }
    if (!m) return null;
    const kind = m.tap ? 'tap' : m.hold ? 'hold' : 'drag';
    const points = (m.tap || m.hold ? [m.tap || m.hold] : m.drag || m.path || []).map(spot);
    if (!points.length || points.includes(null)) return null;
    return { kind, points, ms: m.ms || 0 };
  }

  function hideHint() {
    if (!hint) return;
    const h = hint;
    hint = null;
    h.sprite.to({ opacity: 0 }, 160).then(() => h.sprite.remove());
  }

  async function showHint() {
    if (hint || !alive) return;
    const move = currentMove();
    if (!move) return;
    misses = 0;
    const first = move.points[0];
    const sprite = stage.add(art.hand(), { x: first.x + 60, y: first.y + 90, opacity: 0, layer: 'fx' });
    const mine = (hint = { sprite });
    const gone = () => hint !== mine;
    // The hand never points at yesterday's news: it follows a moving target and leaves when the task is over.
    let landed = false, missing = 0;
    const stopWatching = clock.frame(dt => {
      if (gone()) return stopWatching();
      const live = currentMove();
      const same = live?.kind === move.kind && (move.kind !== 'drag' || near(live.points[0], first, 90));
      missing = same ? 0 : missing + dt;
      if (missing > 300) {
        lastTouch = Math.max(lastTouch, clock.t - IDLE_MS + THINK_MS);
        return hideHint();
      }
      if (missing || move.kind === 'drag') return;
      Object.assign(first, live.points[0]);
      if (landed) sprite.set(first);
    });
    await sprite.to({ x: first.x, y: first.y, opacity: 1 }, 420);
    landed = true;
    for (let i = 0; i < 2 && !gone(); i++) {
      sprite.set({ x: first.x, y: first.y, scale: 1 });
      await sprite.to({ scale: 0.86 }, 200);
      if (gone()) return;
      fx.ring(first.x, first.y);
      if (move.kind === 'drag') {
        const pts = move.points;
        const legs = pts.slice(1).map((p, j) => Math.hypot(p.x - pts[j].x, p.y - pts[j].y));
        const total = legs.reduce((a, b) => a + b, 0) || 1;
        await clock.tween(Math.max(900, Math.min(3200, total * 1.7)), k => {
          if (gone()) return;
          let s = k * total, j = 0;
          while (j < legs.length - 1 && s > legs[j]) s -= legs[j++];
          const q = legs[j] ? Math.min(1, s / legs[j]) : 1;
          sprite.set({ x: pts[j].x + (pts[j + 1].x - pts[j].x) * q, y: pts[j].y + (pts[j + 1].y - pts[j].y) * q });
        }, 'inOut');
      } else {
        await clock.wait(move.kind === 'hold' ? 900 : 120);
      }
      if (gone()) return;
      await sprite.to({ scale: 1 }, 180);
      await clock.wait(320);
    }
    if (!gone()) {
      lastTouch = clock.t;
      hideHint();
    }
  }

  const input = new Input(stage, clock, {
    sfx: audio.sfx,
    showHint: () => { hideHint(); showHint(); },
    touched: lifted => { lastTouch = clock.t; if (!lifted) hideHint(); },
  });
  clock.every(400, () => {
    if (won || hint) return;
    // A resting finger is not an idle child, and nobody can be idle while there is nothing to do.
    if (input.active) lastTouch = clock.t;
    else if (!currentMove()) lastTouch = Math.max(lastTouch, clock.t - IDLE_MS + THINK_MS);
    else if (clock.t - lastTouch > IDLE_MS) showHint();
  });

  const pick = arr => arr[Math.floor(random() * arr.length)];

  function say(text, { queue = false } = {}) {
    return new Promise(resolve => {
      if (!alive || !text) return resolve();
      const localized = translateSpeech(text, store.lang);
      const display = Array.isArray(localized) ? localized.join(' ') : localized;
      // The game's first line lets the menu finish the game's name.
      let patience;
      if (!said.length && speed === 1 && !clock.manual) {
        queue = true;
        sayUntil = clock.t + speech.remaining();
        patience = speech.remaining() + 1500;
      }
      said.push(display);
      const start = queue ? Math.max(clock.t, sayUntil) : clock.t;
      const due = (sayUntil = start + speech.estimate(localized));
      let cut = false;
      const spoken = speed === 1 && !clock.manual && speech.speak(localized, {
        queue,
        patience,
        onEnd: resolve,
        onCut: () => { cut = true; if (alive && clock.t >= due) resolve(); },
      });
      // Without a voice, or when another line cut this one off, the estimate decides. With one it is only the safety net.
      clock.after(due - clock.t, () => { if (!spoken || cut) resolve(); });
      if (spoken) clock.after(due - clock.t + 4000, resolve);
    });
  }

  const kit = {
    id, stage, art, color, mix, ease, samplePath, near,
    get muted() { return store.muted; },

    // layout
    pos: (landscape, portrait) => (stage.portrait ? portrait : landscape),
    onLayout: fn => stage.onLayout(fn),

    // input
    tap: (s, fn, o) => input.tap(s, fn, o),
    hold: (s, o, p) => input.hold(s, o, p),
    drag: (s, o) => input.drag(s, o),
    trace: o => input.trace(o),
    pointer: o => input.pointer(o),
    freeze: () => input.freeze(),
    thaw: () => { lastTouch = clock.t; input.thaw(); },
    nextMove: fn => { nextMove = fn; },
    showHint: () => { hideHint(); showHint(); },
    get hinting() { return !!hint; },

    // time and chance
    now: () => clock.t,
    wait: ms => clock.wait(ms),
    after: (ms, fn) => clock.after(ms, fn),
    every: (ms, fn) => clock.every(ms, fn),
    frame: fn => clock.frame(fn),
    tween: (ms, fn, e) => clock.tween(ms, fn, e),
    rand: (a = 0, b = 1) => a + random() * (b - a),
    int: (a, b) => a + Math.floor(random() * (b - a + 1)),
    pick,
    chance: p => random() < p,
    shuffle: arr => {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    save: (key, value) => store.saveGame(id, key, value),
    load: (key, fallback) => store.loadGame(id, key, fallback),

    // sound
    say,
    get talking() { return clock.t < sayUntil; },
    instruction: (text, o) => { instruction = text; return o?.silent ? Promise.resolve() : say(text, o); },
    sfx: audio.sfx,
    note: audio.note,
    synth: audio.synth,
    steady: audio.steady,

    // effects
    sparkle: (x, y, o) => fx.sparkle(x, y, o),
    confetti: () => fx.confetti(),
    ring: (x, y, o) => fx.ring(x, y, o),
    puff: (x, y, o) => fx.puff(x, y, o),

    // flow
    progress: (done, total) => {
      if (!alive) return;
      progress = [done, total];
      ui.progress(done, total);
    },
    cheer: async text => {
      misses = 0;
      const praise = UI[store.lang].praise;
      const line = text || pick(praise.filter(p => p !== lastPraise));
      lastPraise = line;
      audio.sfx('yay');
      for (let i = 0; i < 3; i++) {
        clock.after(i * 140, () => fx.sparkle(stage.w * (0.25 + 0.25 * i), stage.h * (0.3 + 0.1 * (i % 2)), { n: 14 }));
      }
      say(line);
      await clock.wait(1200);
    },
    miss: sprite => {
      audio.sfx('boing', { vol: 0.5, pitch: 0.85 });
      sprite?.shake?.();
      if (++misses >= 2) clock.after(700, () => showHint());
    },
    win: () => {
      if (won || !alive) return;
      won = true;
      hideHint();
      fx.confetti();
      ui.won();
    },
  };

  return {
    kit,
    repeat: () => {
      if (instruction) say(instruction);
      kit.showHint();
    },
    destroy: () => {
      alive = false;
      clock.stop();
      input.destroy();
      speech.hush();
      audio.closeBus();
      stage.destroy();
    },
    // For the test robot.
    advance: ms => clock.advance(ms),
    probe: () => ({ won, progress, said: [...said], t: clock.t, frozen: !!input.frozen }),
    move: () => {
      const m = currentMove();
      return m && { ...m, points: m.points.map(p => stage.toClient(p.x, p.y)), raw: m.points };
    },
  };
}
