// Round 5: one shadow is left over, and it follows the child's finger, because it is the child's hand.
import { createFinale } from './finale.js';
import { Hand } from './hand.js';
import { Spring, clamp, dist, lerp } from './motion.js';
import { LINES } from './talk.js';

const NEAR = 200; // of the waiting shadow
const TICKLE = 110;
const JUMP_GAP = 450;
const PERCHES = [2, 1, 3, 0, 4]; // the order in which fingertips fill up
const RIDING = 0.5;
const OPENING = ['C5', 'D5', 'E5', 'G5', 'A5'];
const FULL_HOUSE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E6'];

export function createLastRound(forest, { answer, puppet, sit }) {
  const { kit, layout, magnus, talk } = forest;
  let phase = 'before'; // coming, waiting, opening, tickling, finale
  let hand = null;
  let finale = null;
  let startFinale = () => {};

  // The first finger down is the only one the kit follows. Later ones are only heard as they land.
  const finger = { down: false, pt: null, steers: false, from: null, joined: false };
  let landings = [];
  let landing = 0, landedAt = 0;
  let flat = false; // a whole hand lies on the glass

  let openedAt = 0, foldAt = 0, liftedOnce = false;
  const riders = [];
  const queue = [];
  let firstTickle = 0, lastJump = 0, nextBeckon = 0, beckoned = 0, nextWave = 0;

  const inBox = pt => {
    const b = layout.handBox();
    return { x: clamp(pt.x, b.x1, b.x2), y: clamp(pt.y, b.y1, b.y2) };
  };
  const untickled = () => forest.sitters().filter(c => !queue.includes(c));
  const byDistance = (list, pt) => [...list].sort((a, b) => dist(a.sprite, pt) - dist(b.sprite, pt));

  // --- it hops out ---
  async function arrive() {
    phase = 'coming';
    const from = { x: magnus.sprite.x + 60, y: magnus.sprite.y + 40 };
    hand = new Hand(forest, puppet, from);
    hand.sprite.set({ scale: 0.3 });
    hand.sprite.to({ scale: 1 }, 600, 'back');
    hand.appear();
    hand.glide(layout.lastShadow());
    kit.sfx('boing', { pitch: 1.4, vol: 0.5 });
    hand.hop(120).then(() => hand.hop(70));
    talk.instruct(LINES.whose, () => phase === 'coming' || phase === 'waiting');
    // Is it mine? Everybody checks, and shrugs.
    forest.sitters().forEach((c, i) => kit.after(300 + i * 140, () => {
      c.bounce(16);
      c.wriggleUntil = forest.now + 500;
      c.lean.kick(i % 2 ? 90 : -90);
      kit.sfx('squeak', { pitch: c.pitch, vol: 0.25 });
    }));
    await kit.wait(700);
    phase = 'waiting';
    while (phase === 'waiting') {
      hand.act();
      await kit.wait(2000);
    }
  }

  // --- it opens ---
  function wake() {
    phase = 'opening';
    forest.sounds.shlup();
    hand.gape(900);
    hand.squish.kick(-6);
    hand.take('open');
    // take() moves all five at once; the fingers should pop out one by one.
    hand.fingers.forEach((f, i) => {
      const to = f.map(s => s.to);
      f.forEach(s => { s.to = s.x; });
      kit.after(i * 140 + 60, () => {
        f.forEach((s, j) => { s.to = to[j]; });
        hand.squish.kick(-2);
        kit.sfx('pop', { pitch: 1 + i * 0.12, vol: 0.6 });
        kit.note(OPENING[i], { type: 'marimba' });
      });
    });
    kit.ring(hand.point.x, hand.point.y, { color: kit.color.grape.light });
    talk.next(LINES.yours);
    kit.after(760, () => {
      phase = 'tickling';
      openedAt = forest.now;
      if (!finger.down && !flat) lifted();
      talk.instruct(LINES.tickle, () => phase === 'tickling' && untickled().length > 0);
    });
  }

  function unfold() {
    foldAt = 0;
    if (hand.form !== puppet) return;
    hand.take('open');
    hand.squish.kick(-6);
    kit.sfx('pop');
  }

  // --- where it goes ---
  function sendHand(pt, later) {
    hand.follow(pt);
    landing++;
    finger.steers = !later;
    if (!later) return;
    finger.from = finger.pt;
    const mine = landing;
    kit.after(600, () => { if (mine === landing && !finger.steers && !flat) lifted(); });
  }

  // Only a hand that follows the finger settles when the finger goes. Before that the shadow is hopping about
  // on its own, and in the finale it has a place to be: a tap must not stop it on the way there.
  function lifted() {
    if (phase !== 'opening' && phase !== 'tickling') return;
    // Its goal, not where it has got to: a quick tap is over before the hand has arrived.
    hand.glide(inBox(hand.goal));
    if (phase === 'opening') return;
    hand.wave();
    for (const c of riders) {
      c.squish.kick(3);
      c.lean.kick(80);
    }
    if (riders.length) kit.sfx('giggle', { pitch: riders[riders.length - 1].pitch, vol: 0.5 });
    if (riders.length || queue.length) return;
    foldAt = forest.now + 250;
    // The very first time, everybody gets a good look at the open hand.
    if (!liftedOnce) foldAt = Math.max(foldAt, openedAt + 1000);
    liftedOnce = true;
  }

  function wholeHand(middle) {
    flat = true;
    landing++;
    hand.glide(inBox(middle));
    hand.take('spread');
    kit.sfx('pop', { pitch: 0.8 });
    nextWave = forest.now + 2000;
    kit.after(400, () => { if (hand.form === 'spread') hand.take(riders.length ? 'spread' : 'open'); });
  }

  // --- one landing of one finger, whichever it is ---
  function touchAt(pt, later) {
    const now = (landedAt = forest.now);
    landings = [...landings.filter(l => now - l.at < 250), { ...pt, at: now }];
    const middle = { x: landings.reduce((s, l) => s + l.x, 0) / landings.length, y: landings.reduce((s, l) => s + l.y, 0) / landings.length };
    const whole = landings.length >= 3;
    flat = false;
    if (later) finger.joined = true;

    if (phase === 'coming' || phase === 'before') return answer(pt);
    if (phase === 'waiting') {
      const close = [pt, ...(whole ? [...landings, middle] : [])].some(p => dist(p, hand.point) < NEAR);
      if (!close) return comeCloser(pt);
      sendHand(pt, later);
      if (whole) flat = true;
      return wake();
    }
    if (phase === 'finale') return finale.press(pt, later);
    unfold();
    if (whole) wholeHand(middle);
    else sendHand(pt, later);
    if (phase === 'tickling') tickleAt(pt, later && !whole);
    else kit.sfx('tap');
  }

  function comeCloser(pt) {
    answer(pt);
    const d = dist(pt, hand.point) || 1;
    const step = Math.min(120, d);
    const { x, y } = hand.point;
    hand.glide(inBox({ x: x + ((pt.x - x) / d) * step, y: Math.max(layout.horizon() + 120, y + ((pt.y - y) / d) * step) }));
    hand.act();
  }

  // --- tickling ---
  function tickleAt(pt, mayBeSliding) {
    const c = byDistance(untickled(), pt)[0];
    if (c && dist(c.sprite, pt) < TICKLE) return tickle(c);
    if (dist(magnus.sprite, pt) < 170) return magnus.giggle();
    answer(pt);
    if (!mayBeSliding) return;
    // The kit can't see a later finger slide, so the nearest animal comes to it.
    kit.after(250, () => {
      const nearest = byDistance(untickled(), hand.point)[0];
      if (phase === 'tickling' && !finger.steers && nearest) tickle(nearest);
    });
  }

  function tickle(c) {
    firstTickle ||= forest.now;
    foldAt = 0;
    unfold();
    queue.push(c);
    c.lean.to = 0;
    c.wriggleUntil = forest.now + 1200;
    c.gape(500);
    c.squish.kick(7);
    c.lean.kick(200);
    kit.sfx('giggle', { pitch: c.pitch });
  }

  function jumpOn(c) {
    const n = riders.length;
    lastJump = forest.now;
    riders.push(c);
    const from = { x: c.sprite.x, y: c.sprite.y, scale: c.sprite.scale };
    const seat = { k: 0, x: new Spring(320, 17, from.x), y: new Spring(320, 17, from.y) };
    c.rider = seat;
    c.show = c.pose = null;
    c.status = 'riding';
    c.dangling = true;
    c.castShows = 0;
    // More room between the fingertips as they fill up.
    hand.take('spread');
    c.carry = () => {
      const i = PERCHES[n % 5];
      const p = hand.tip(i, 50 + (n >= 5 ? 72 : 0));
      return { x: p.x, y: p.y, scale: RIDING, rot: hand.lean(i) * 0.75 };
    };
    forest.restack();
    kit.sfx('boing', { pitch: c.pitch });
    kit.tween(380, k => { seat.k = k; }, 'linear').then(() => {
      c.squish.kick(8);
      hand.squish.kick(2);
      hand.gape(300);
      kit.sfx('pop', { pitch: 1 + n * 0.08 });
      kit.note(FULL_HOUSE[n], { type: 'bell' });
    });
  }

  // They cling to the fingertips and swing along a little behind.
  function carryRiders(dt) {
    for (const c of riders) {
      const seat = c.rider;
      if (!seat) continue;
      const p = c.carry();
      seat.x.to = p.x;
      seat.y.to = p.y;
      seat.x.step(dt);
      seat.y.step(dt);
      const arc = Math.sin(Math.PI * seat.k) * 90;
      const drag = clamp((p.x - seat.x.x) * 0.4, -35, 35);
      c.sprite.set({ x: seat.x.x, y: seat.y.x - arc, scale: lerp(c.sprite.scale, RIDING, seat.k), rot: lerp(0, p.rot, seat.k) - drag });
    }
  }

  // Three of those who are still waiting stretch towards the hand, taking turns.
  function beckon() {
    if (forest.now < nextBeckon) return;
    nextBeckon = forest.now + 560;
    const three = byDistance(untickled(), hand.point).slice(0, 3);
    const c = three[beckoned++ % (three.length || 1)];
    if (!c || c.show) return;
    c.lean.to = hand.point.x < c.sprite.x ? -15 : 15;
    c.wriggleUntil = forest.now + 500;
    c.squish.kick(-3);
    kit.sfx('giggle', { pitch: c.pitch * 1.1, vol: 0.22 });
    kit.after(480, () => { c.lean.to = 0; });
  }

  function tickleTime(dt) {
    const now = forest.now;
    const free = now - lastJump >= JUMP_GAP;
    if (queue.length && free) jumpOn(queue.shift());
    if (finger.down && finger.steers && !queue.length && free) {
      const c = byDistance(untickled(), finger.pt)[0];
      if (c && dist(c.sprite, finger.pt) < TICKLE) tickle(c);
    }
    carryRiders(dt);
    beckon();
    if (flat && now > nextWave) { nextWave = now + 2000; hand.wave(); }
    if (foldAt && now > foldAt && !finger.down && !flat) {
      foldAt = 0;
      hand.take(puppet);
      hand.act();
    }
    const close = byDistance(untickled(), hand.point)[0];
    hand.wiggling = !!close && dist(close.sprite, hand.point) < 250 && hand.form !== puppet;
    hand.seeThrough(hand.form !== puppet && layout.overSitters(hand.point.y));

    if (!firstTickle && now > openedAt + 14000) byDistance(untickled(), hand.point).slice(0, 3).forEach(tickle);
    if (queue.length || !riders.length) return;
    const since = now - lastJump;
    if ((!untickled().length && since > 1000) || (riders.length >= 3 && since > 3500) || now - firstTickle > 20000) startFinale();
  }

  // Everybody gets an elbow's room, so that each can be tickled on its own.
  function makeRoom() {
    forest.roomy = true;
    for (const c of forest.critters) if (c.status === 'grass') sit(c);
    forest.restack();
    // Whoever came last is still on the way to the old seat.
    for (const c of forest.sitters()) kit.after(650 + 60 * c.seat, () => {
      if (c.status === 'log' && dist(c.sprite, c.home()) > 5) c.leap(c.home(), 480, c.seat % 2 ? 90 : 40);
    });
  }

  // --- wiring ---
  function listen() {
    forest.hush();
    const extra = kit.tap(kit.stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'front' }), pt => { touchAt(pt, true); });
    extra.enabled = false;
    kit.pointer({
      down(pt) {
        Object.assign(finger, { down: true, pt, steers: true, from: pt, joined: false });
        touchAt(pt, false);
        extra.enabled = true; // from now on the glass hears every other finger
      },
      move(pt) {
        finger.pt = pt;
        if (phase === 'waiting' && dist(pt, hand.point) < NEAR) { sendHand(pt, false); wake(); }
        if (phase !== 'opening' && phase !== 'tickling') return;
        // A trembling thumb must not pull the hand away from another finger.
        if (!finger.steers && dist(finger.from, pt) > 40 && !flat) { finger.steers = true; landing++; }
        if (finger.steers) hand.follow(pt);
      },
      up() {
        extra.enabled = false;
        finger.down = false;
        if (finger.steers && !flat && hand) lifted();
        finger.steers = false;
      },
    });
  }

  return {
    async play() {
      makeRoom();
      forest.setHour(4);
      listen();
      kit.frame((dt, t) => {
        if (!hand) return;
        hand.tick(dt, t);
        if (phase === 'tickling') tickleTime(dt);
        else finale?.tick(dt, t);
      });
      kit.onLayout(() => {
        if (!hand || phase === 'before') return;
        if (phase === 'coming' || phase === 'waiting') hand.glide(layout.lastShadow());
        else if (phase !== 'finale') hand.glide(inBox(hand.goal));
        else finale.place();
      });
      arrive();
      await new Promise(resolve => { startFinale = resolve; });
      startFinale = () => {};
      phase = 'finale';
      hand.wiggling = false;
      hand.seeThrough(false);
      finale = createFinale(forest, { hand, finger, puppet, riders });
      const played = finale.play();
      // Nobody is touching anything: show the press at once, and take away a hint that still points at the log.
      if (!finger.down && forest.now - landedAt > 3000) kit.showHint();
      await played;
    },

    suggest() {
      if (phase === 'waiting') return { drag: [hand.point, byDistance(forest.sitters(), hand.point)[0].sprite] };
      if (phase === 'tickling') {
        const next = byDistance(untickled(), hand.point).slice(0, 3);
        return next.length ? { drag: [hand.point, ...next.map(c => c.sprite)] } : null;
      }
      return phase === 'finale' ? finale.suggest() : null;
    },
  };
}
