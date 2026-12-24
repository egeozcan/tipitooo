// The one thing a child holds on to: Wilf's nose. Two invisible sprites lie on top of everything.
// The catcher answers every touch anywhere; the handle sits on the nose and can be dragged.
// (kit.pointer would follow the first finger only, and a palm on the glass would switch the nose off.)

const GRAB = 140;
const FAR_AWAY = { x: -5000, y: -5000 };

export function createReins(kit, space, { nose, canPull, onTouch, onGrab, onRelease, onRub }) {
  const catcher = kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' });
  const handle = kit.stage.add('', { ...FAR_AWAY, layer: 'front' });
  const reins = { pulling: false, finger: null, push: () => {} };

  const touch = pt => { onTouch(space.toPuddle(pt), pt); }; // no return value: after a promise the kit ignores taps
  kit.tap(catcher, touch);

  const drag = kit.drag(handle, {
    hit: GRAB, keep: true, lift: 1,
    targets: () => [{ ...space.toStage(nose()), r: 9999 }],
    onGrab: () => {
      reins.pulling = true;
      reins.finger = null;
      onGrab();
    },
    onMove: pt => {
      reins.finger = pt;
      const p = space.toPuddle(pt);
      if (reins.pulling) reins.push(p);
      else onRub(p, pt);
    },
    onDrop: () => true,
  });
  // A second finger near the nose lands on the handle; the first one goes on to grab it.
  kit.tap(handle, pt => { if (handle.dragging) touch(pt); });

  // The game lets go: the finger may stay on the glass, but it no longer holds the nose.
  reins.drop = () => { reins.pulling = false; };

  reins.update = () => {
    if (handle.dragging) return;
    if (reins.pulling) {
      reins.pulling = false;
      onRelease(reins.finger);
    }
    reins.finger = null;
    // Kept on the nose every frame, or the kit would glide it back to where it was grabbed.
    drag.home = canPull() ? space.toStage(nose()) : FAR_AWAY;
    handle.set(drag.home);
  };

  let portrait = kit.stage.portrait;
  kit.onLayout(() => {
    if (portrait === kit.stage.portrait) return;
    portrait = kit.stage.portrait;
    reins.pulling = false;
    reins.finger = null;
  });
  return reins;
}
