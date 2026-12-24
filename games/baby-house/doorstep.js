// What both lodgers go through at the front door: too wide for it, so they make themselves narrow, stick, and pop in.
// Their suitcase stays outside on the step.
export const STEP = 112; // where the suitcase stands, in house units right of the middle of the door
const SIZE = 1.25;
const NUDGE_EVERY = 1500;
const PATIENCE = 13000;

export function createDoorstep(g) {
  const { kit, view, house, rig, lodger, friends, sounds } = g;
  const { sfx, wait } = kit;
  const step = { suitcase: null, size: SIZE, waiting: false };
  const guest = lodger.sprite;

  // --- in through the door ---
  const slide = (x, ms, easing) => g.follow.to(guest, () => { const p = view.P(x, 0); return { x: p.x, y: p.y - 95 * SIZE, scale: SIZE }; }, ms, { easing });
  const narrow = (to, ms) => kit.tween(ms, k => { const s = 1 + (to - 1) * k; guest.find('.slug').setAttribute('transform', `scale(${s.toFixed(3)} ${((2 - s) ** 0.35).toFixed(3)})`); }, 'back');
  step.squeezeIn = async () => {
    guest.find('.lap').remove();
    putDownSuitcase();
    await slide(46, 260, 'in');
    sfx('thud', { pitch: 1.4, vol: 0.6 });
    rig.squash();
    await slide(66, 170, 'back');
    sounds.voice([[420, 40], [820, 240]], 800, 1500, 0.12);
    await narrow(0.62, 260);
    sfx('slide', { pitch: 0.7 });
    slide(4, 300, 'inOut');
    rig.to({ w: 46 }, 200);
    await wait(300);
    // Stuck, eyes popping.
    sfx('squeak', { pitch: 0.6 });
    guest.shake();
    await wait(260);
    sfx('pop', { pitch: 0.8 });
    kit.ring(guest.x, guest.y);
    rig.to({ w: 40 }, 260);
    rig.squash();
    // Removed, not hidden: an invisible sprite would still swallow every touch on the door.
    guest.remove();
  };

  function putDownSuitcase() {
    const sprite = step.suitcase = g.stage.add(friends.suitcase(), { scale: SIZE });
    // Its art stands on 0,0; the touch circle belongs round its middle.
    sprite.hit(72);
    sprite.hitEl.setAttribute('cy', -28);
    kit.tap(sprite, () => {
      g.touched();
      step.touchSuitcase();
    }, { hit: 72 });
  }
  step.touchSuitcase = () => {
    sfx('giggle', { pitch: 1.9 });
    step.suitcase.wiggle();
    step.onSuitcase?.();
  };
  // Its middle; the sprite itself stands on its feet.
  step.suitcaseAt = () => ({ x: step.suitcase.x, y: step.suitcase.y - 36 * step.suitcase.scale });
  step.openSuitcase = () => {
    sfx('click', { pitch: 1.2 });
    const lid = step.suitcase.find('.caseLid');
    step.suitcase.find('.peep').setAttribute('display', 'none');
    return kit.tween(260, k => lid.setAttribute('transform', `translate(${(16 * k).toFixed(1)} ${(-34 * k).toFixed(1)}) rotate(${(58 * k).toFixed(1)})`), 'back');
  };
  step.clearAway = () => {
    const { suitcase } = step;
    suitcase.to({ opacity: 0 }, 300).then(() => suitcase.remove());
  };

  // --- waiting for the one tap of this scene; `nudge` asks for it again and again ---
  let nudge = () => {};
  let nudgedAt = 0;
  let since = 0;
  let resolveTap = () => {};
  const tapped = new Promise(resolve => { resolveTap = resolve; });
  step.waitForTap = ask => {
    nudge = ask;
    since = nudgedAt = g.now;
    step.waiting = true;
    kit.thaw();
  };
  step.tapped = () => tapped;
  step.tap = () => {
    if (!step.waiting) return;
    step.waiting = false;
    resolveTap();
  };

  step.frame = (dt, t) => {
    if (step.suitcase && !step.suitcase.removed) {
      const p = view.P(STEP, 0);
      const zoom = view.now.S / view.layout().door.S;
      step.suitcase.set({ x: p.x, y: p.y + 6 * zoom, scale: step.size * zoom });
    }
    if (!step.waiting) return;
    if (t - nudgedAt > NUDGE_EVERY) { nudgedAt = t; nudge(); }
    if (t - since > PATIENCE) step.tap();
  };
  return step;
}
