// Touch handling tuned for small hands: big invisible targets, one drag at a time,
// and nothing is lost when a finger lifts.

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const live = s => !!s && !s.removed && !!s.handlers && Object.values(s.handlers).some(h => h.enabled);
export const near = (a, b, r) => dist(a, b) <= r;

export class Input {
  constructor(stage, clock, hooks) {
    this.stage = stage;
    this.clock = clock;
    this.hooks = hooks; // sfx, showHint, touched
    this.frozen = 0;
    this.active = null; // the one drag, hold or trace in progress
    this.taps = new Map();
    this.raw = new Set();
    this.traces = new Set();
    this.abort = new AbortController();
    const opts = { signal: this.abort.signal, passive: false };
    stage.root.addEventListener('pointerdown', e => this.down(e), opts);
    window.addEventListener('pointermove', e => this.move(e), opts);
    window.addEventListener('pointerup', e => this.up(e), opts);
    window.addEventListener('pointercancel', e => this.up(e), opts);
    // Losing focus mid-drag would otherwise leave a sprite stuck to a finger that is gone.
    window.addEventListener('blur', () => this.release(), { signal: this.abort.signal });
  }

  destroy() {
    this.abort.abort();
    this.active = null;
  }

  point(e) { return this.stage.fromClient(e.clientX, e.clientY); }

  freeze() { this.frozen = 1; }
  thaw() { this.frozen = 0; }

  register(sprite, kind, handler, hit) {
    sprite.hit(hit);
    sprite.el.classList.add('touch');
    sprite.handlers ||= {};
    sprite.handlers[kind] = handler;
    sprite.el.__sprite = sprite;
  }

  spriteAt(e) {
    const owner = el => {
      for (; el && el !== this.stage.root; el = el.parentNode) if (live(el.__sprite)) return el.__sprite;
      return null;
    };
    // The invisible circle around a sprite that takes no touches any more must not cover what lies behind it.
    const leftover = el => { const s = el.parentNode?.__sprite; return !!s && s.hitEl === el && !live(s); };
    const found = owner(e.target);
    if (found || !leftover(e.target)) return found;
    return owner(document.elementsFromPoint(e.clientX, e.clientY).find(el => !leftover(el)));
  }

  down(e) {
    if (e.target.closest?.('button')) return;
    e.preventDefault();
    this.hooks.touched();
    if (this.frozen) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // A touch pointer is captured by whatever it lands on, which would retarget later events.
    try { e.target.releasePointerCapture?.(e.pointerId); } catch { /* not captured */ }

    const pt = this.point(e);
    const sprite = this.spriteAt(e);
    // A palm resting on the glass must not lock out the finger that pulls, paints or steers.
    // A new touch that can't do anything by itself takes nothing over.
    const useful = sprite || this.raw.size || [...this.traces].some(tr => tr.enabled && tr.canStart(pt));
    if (useful && this.active?.idleSince !== undefined && this.clock.t - this.active.idleSince > 700) this.release();

    if (sprite) {
      const h = sprite.handlers;
      if (h.tap?.enabled) this.runTap(sprite, h.tap, pt);
      if (this.active) return;
      if (h.drag?.enabled) return this.startDrag(sprite, h.drag, e, pt);
      if (h.hold?.enabled) return this.startHold(sprite, h.hold, e);
      if (h.tap?.enabled) return;
    }
    if (this.active) return;
    for (const tr of this.traces) {
      if (tr.enabled && tr.canStart(pt)) {
        const action = {
          id: e.pointerId, last: pt, idleSince: this.clock.t,
          move: p => {
            const before = tr.t;
            tr.follow(p);
            if (tr.t !== before) action.idleSince = this.clock.t;
          },
          up: () => {},
        };
        this.active = action;
        tr.begin(pt);
        return;
      }
    }
    this.startRaw(e, pt);
  }

  startRaw(e, pt) {
    for (const r of this.raw) {
      if (!r.enabled) continue;
      const action = {
        id: e.pointerId, last: pt, idleSince: this.clock.t, from: pt,
        move: p => {
          if (dist(p, action.from) > 8) { action.from = p; action.idleSince = this.clock.t; }
          if (r.enabled) r.move?.(p);
        },
        up: p => r.up?.(p),
      };
      this.active = action;
      r.down?.(pt);
      return;
    }
  }

  move(e) {
    if (!this.active || e.pointerId !== this.active.id) return;
    e.preventDefault();
    this.hooks.touched();
    // Fast swipes arrive as several points in one event.
    const events = e.getCoalescedEvents?.() || [];
    for (const ev of events.length ? events : [e]) {
      if (!this.active) return;
      this.active.last = this.point(ev);
      this.active.move(this.active.last);
    }
  }

  up(e) {
    if (!this.active || e.pointerId !== this.active.id) return;
    this.hooks.touched(true);
    const a = this.active;
    this.active = null;
    a.up(this.point(e), e.type === 'pointercancel');
  }

  release() {
    const a = this.active;
    this.active = null;
    a?.up(a.last, true);
  }

  // --- tap ---
  tap(sprite, fn, { hit } = {}) {
    const h = { enabled: true, busy: false, fn, off: () => { h.enabled = false; } };
    this.register(sprite, 'tap', h, hit);
    return h;
  }

  runTap(sprite, h, pt) {
    if (h.busy) {
      sprite.wiggle();
      return;
    }
    const result = h.fn(pt);
    if (result?.then) {
      h.busy = true;
      result.finally(() => { h.busy = false; });
    }
  }

  // --- hold ---
  hold(sprite, opts, { hit } = {}) {
    const h = { enabled: true, opts, off: () => { h.enabled = false; } };
    this.register(sprite, 'hold', h, hit);
    return h;
  }

  startHold(sprite, h, e) {
    let held = 0;
    const stop = this.clock.frame(dt => {
      if (!h.enabled || sprite.removed) return end();
      held += dt;
      this.hooks.touched();
      h.opts.tick?.(dt, held);
    });
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      stop();
      if (this.active === action) this.active = null;
      h.opts.end?.(held);
    };
    const action = { id: e.pointerId, move: () => {}, up: end };
    this.active = action;
    h.opts.start?.();
  }

  // --- drag ---
  drag(sprite, opts) {
    const h = {
      enabled: true,
      home: opts.home || null,
      opts,
      off: () => { h.enabled = false; },
    };
    this.register(sprite, 'drag', h, opts.hit);
    return h;
  }

  startDrag(sprite, h, e, pt) {
    const { opts } = h;
    if (!h.home) h.home = { x: sprite.x, y: sprite.y };
    const offset = { x: sprite.x - pt.x, y: sprite.y - pt.y };
    const start = pt;
    // Grabbed while still growing or shrinking: use the size it was heading for.
    const baseScale = sprite.owner.scale ? sprite.goal.scale : sprite.scale;
    let moved = 0;
    sprite.dragging = true;
    sprite.set({ x: sprite.x, y: sprite.y }); // cancels a glide home that is still running
    sprite.front();
    sprite.to({ scale: baseScale * (opts.lift ?? 1.12) }, 120);
    this.hooks.sfx('grab');
    opts.onGrab?.();

    const target = finger => {
      let best = null, bestD = Infinity;
      for (const t of opts.targets?.() || []) {
        const d = Math.min(dist(finger, t), dist(sprite, t));
        if (d <= (t.r ?? 120) && d < bestD) { best = t; bestD = d; }
      }
      return best;
    };
    const action = {
      id: e.pointerId,
      last: pt,
      idleSince: this.clock.t, // only until it really moves: a piece in the hand stays in the hand
      move: p => {
        moved = Math.max(moved, dist(p, start));
        if (moved >= 14) action.idleSince = undefined;
        sprite.set({ x: p.x + offset.x, y: p.y + offset.y });
        if (opts.onMove) opts.onMove(p, target(p));
      },
      up: async (p, cancelled) => {
        sprite.dragging = false;
        const t = cancelled ? null : target(p);
        sprite.to({ scale: baseScale }, 140);
        opts.onEnd?.();
        if (moved < 14 && !cancelled) {
          sprite.wiggle();
          this.hooks.showHint();
        }
        if (t && moved >= 14) {
          const result = opts.onDrop?.(t);
          if ((result?.then ? await result : result) === true) {
            if (!opts.quiet) this.hooks.sfx('drop');
            if (!opts.keep) h.enabled = false;
            return;
          }
        } else if (moved >= 14) {
          if (!opts.quiet) this.hooks.sfx('boing', { vol: 0.4 });
          opts.onMiss?.();
        }
        if (sprite.removed || sprite.dragging) return;
        sprite.to(h.home, 420, 'back');
      },
    };
    this.active = action;
  }

  // --- trace ---
  trace({ points, d, tolerance = 70, onStart, onProgress, onDone }) {
    const pts = points ? points.map(p => ({ x: p.x, y: p.y })) : samplePath(d);
    const at = [0];
    for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + dist(pts[i], pts[i - 1]));
    const length = at[at.length - 1] || 1;
    const pointAt = t => {
      const s = Math.max(0, Math.min(1, t)) * length;
      let i = 1;
      while (i < at.length - 1 && at[i] < s) i++;
      const k = (s - at[i - 1]) / (at[i] - at[i - 1] || 1);
      const a = pts[i - 1], b = pts[i] || a;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    };
    const tr = {
      enabled: true,
      t: 0,
      length,
      pointAt,
      off: () => { tr.enabled = false; this.traces.delete(tr); },
      move: () => {
        const n = Math.max(2, Math.ceil(((1 - tr.t) * length) / 40));
        return { path: Array.from({ length: n + 1 }, (_, i) => pointAt(tr.t + ((1 - tr.t) * i) / n)) };
      },
      canStart: p => dist(p, pointAt(tr.t)) <= tolerance * 1.7,
      begin: p => { onStart?.(); tr.follow(p); },
      follow: p => {
        if (!tr.enabled) return;
        // Only look a short way ahead, so crossing lines and loops can't be skipped.
        const step = 12 / length;
        const reach = Math.min(1, tr.t + (tolerance * 2.2) / length);
        let best = tr.t, bestD = tolerance;
        for (let t = tr.t; t <= reach + 1e-9; t += step) {
          const dd = dist(p, pointAt(t));
          if (dd < bestD || (dd === bestD && t > best)) { bestD = dd; best = t; }
        }
        if (dist(p, pointAt(1)) < tolerance * 0.6 && 1 - best < (tolerance * 1.2) / length) best = 1;
        if (best <= tr.t) return;
        tr.t = best;
        onProgress?.(tr.t, pointAt(tr.t));
        if (tr.t >= 1) {
          tr.off();
          onDone?.();
        }
      },
    };
    this.traces.add(tr);
    return tr;
  }

  pointer(handlers) {
    const r = { enabled: true, ...handlers, off: () => { r.enabled = false; this.raw.delete(r); } };
    this.raw.add(r);
    return r;
  }
}

export function samplePath(d, step = 10) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const len = path.getTotalLength();
  const n = Math.max(2, Math.ceil(len / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = path.getPointAtLength((len * i) / n);
    return { x: p.x, y: p.y };
  });
}
