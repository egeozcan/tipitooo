// A strand of wool between two places. It redraws itself when an end moves or while it is trembling.
import { line } from './creatures.js';
import { twang } from './sounds.js';

const TOUCH = 90; // a finger can pluck a strand from this far across

// from, to: functions returning points; both may be replaced later. note: which step of the scale it plays.
export function makeStrand(kit, slot, { colour, from, to, note = 0, playable = true, onPluck }) {
  const c = kit.color[colour];
  const sprite = kit.stage.add(
    `${playable ? line('', 'transparent', TOUCH, 'class="touch-area"') : ''}<g pointer-events="none">${line('', c.shade, 16)}${line('', c.base, 11)}${line('', c.light, 6, 'opacity=".75"')}</g>`,
    { parent: slot },
  );
  const area = sprite.find('.touch-area');
  const wool = sprite.findAll('g path');
  // via: a function for a point the strand is bent round, as long as somebody is holding it there.
  const strand = { sprite, note, from, to, via: null, sag: 0, width: 16, shiver: 0, removed: false };
  let swing = 0;
  let clock = 0;
  let shown = '';

  const point = p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

  function shape(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    if (strand.via) return `M${point(a)}L${point(strand.via())}L${point(b)}`;
    const push = swing * Math.sin(clock * 0.0754) * 2 + strand.shiver * Math.sin(clock * 0.16) * 2;
    // Slack yarn hangs down; where it leads upwards it bows to the side.
    const bow = strand.sag * Math.max(0, (a.y - b.y) / d);
    const mid = {
      x: (a.x + b.x) / 2 - ((b.y - a.y) / d) * push + bow,
      y: (a.y + b.y) / 2 + ((b.x - a.x) / d) * push + strand.sag,
    };
    return `M${point(a)}Q${point(mid)} ${point(b)}`;
  }

  function draw() {
    const d = shape(strand.from(), strand.to());
    const key = d + strand.width;
    if (key === shown) return;
    shown = key;
    area?.setAttribute('d', d);
    wool.forEach((el, i) => {
      el.setAttribute('d', d);
      el.setAttribute('stroke-width', strand.width * [1, 0.66, 0.3][i]);
    });
    // Little dashes along the middle make it look twisted.
    wool[2].setAttribute('stroke-dasharray', '1 15');
    wool[1].setAttribute('transform', 'translate(-1.2 -1.6)');
    wool[2].setAttribute('transform', 'translate(-2 -2.6)');
  }

  const stop = kit.frame(dt => {
    clock += dt;
    swing = swing < 0.4 ? 0 : swing * 0.9945 ** dt;
    draw();
  });

  // Shakes without a sound of its own.
  strand.shake = (amount = 30) => {
    swing = amount;
    clock = kit.pick([0, 41.7]); // starts to either side
  };
  strand.pluck = (vol = 0.45) => {
    strand.shake();
    twang(kit, note, vol);
  };
  strand.remove = () => {
    strand.removed = true;
    stop();
    sprite.remove();
  };
  strand.trembling = () => swing > 14;
  strand.ends = () => [strand.from(), strand.to()];

  if (playable) {
    area.setAttribute('pointer-events', 'stroke');
    kit.tap(sprite, () => {
      onPluck?.();
      strand.pluck();
    });
  } else {
    sprite.el.setAttribute('pointer-events', 'none');
  }
  draw();
  return strand;
}

// Did the way from a to b cross the strand c-d?
export function crosses(a, b, [c, d]) {
  const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}
