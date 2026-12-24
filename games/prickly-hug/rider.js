// Something loose that rides on a moving hero (skewered on a hook, or clinging to a tummy)
// until a finger picks it up, and glides back there when it is let go.

export const GLIDE_MS = 430; // the kit's own glide home

export class Rider {
  // seat() returns where it sits right now: { x, y, scale, rot }.
  constructor(kit, sprite, seat) {
    Object.assign(this, { kit, sprite, seat, state: 'away', now: 0 });
    this.touchable(false);
    this.stop = kit.frame((dt, t) => this.tick(dt, t));
  }

  touchable(on) { this.sprite.el.setAttribute('pointer-events', on ? 'all' : 'none'); }

  // opts as for kit.drag; onReturn runs when it is back in its seat.
  makeDraggable({ onReturn, ...opts }) {
    this.onReturn = onReturn;
    this.touchable(true);
    this.ctl = this.kit.drag(this.sprite, {
      ...opts,
      onGrab: () => {
        this.state = 'held';
        this.sprite.set({ rot: 0 });
        opts.onGrab?.();
      },
    });
  }

  glideHome() {
    this.state = 'gliding';
    this.homeAt = this.now + GLIDE_MS;
  }

  sit() {
    this.state = 'riding';
    this.tick(0, this.now);
  }

  remove() {
    this.stop();
    this.sprite.remove();
  }

  tick(dt, t) {
    this.now = t;
    if (this.ctl) this.ctl.home = this.seat();
    if (this.state === 'riding') this.sprite.set(this.seat());
    if (this.state === 'held' && !this.sprite.dragging) this.glideHome();
    if (this.state === 'gliding' && t >= this.homeAt) {
      this.sit();
      this.onReturn?.();
    }
    this.onTick?.(dt, t);
  }
}
