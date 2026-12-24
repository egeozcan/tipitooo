// "Pull Mup's yarn!" Until the first star is strung, a pull that starts anywhere on her wool brings the
// pom-pom along. It is an invisible patch over her, because Mup herself must never move with the finger.
import { dist } from './shapes.js';

const TUG = 14; // a finger that moves less than this has only tapped her

export function makeGrip({ kit, slots, mup }, { onTug, onMove }) {
  const patch = kit.stage.add('<circle fill="transparent"/>', { parent: slots.mup });
  const circle = patch.find('circle');
  let from = null;
  let tugging = false;
  let spent = false;

  const stop = kit.frame(() => {
    if (patch.dragging) return;
    tugging = false;
    if (spent) {
      stop();
      patch.remove();
      return;
    }
    patch.set(mup.place());
    circle.setAttribute('r', mup.radius + 16);
  });

  // One thing can be dragged at a time, so a thumb that merely rests on Mup would lock out the finger that
  // pulls. The kit has no way to end a drag that is running, except that it lets go when it loses focus.
  function giveWay() {
    if (patch.dragging) patch.el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  kit.tap(patch, p => {
    giveWay();
    from = p;
    tugging = false;
    mup.poke();
  });
  // A tap without a pull brings the kit's hint hand, which shows how it is done.
  const drag = kit.drag(patch, {
    keep: true,
    quiet: true,
    lift: 1,
    targets: () => [{ x: 0, y: 0, r: 1e9 }],
    onDrop: () => false,
    onMove: p => {
      if (!tugging && dist(p, from) < TUG) return;
      if (!tugging) onTug(p);
      tugging = true;
      onMove(p);
    },
  });

  return {
    giveWay,
    holding: () => tugging && patch.dragging,
    // The yarn hangs from a star now. A finger that is still pulling may carry on.
    letGo() {
      spent = true;
      drag.off();
    },
  };
}
