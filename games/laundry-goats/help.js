// Help after two wrong tries in a round: the goat that wants the garment stretches its open mouth right under it and waits
// there, also while the child is holding it. The hint hand shows the same garment and the same mouth.
import { clamp, distance, lerpPoint, toSegment } from './shapes.js';

const LEASH = { far: 205, near: 90 }; // the mouth never gets further than this from the garment in the child's hand
const BECKON = 1600; // ms between two wiggles of the garment
const CROWDED = 110; // a face this close to the stretched neck is drawn in
const REACHABLE = ['hung', 'fly', 'held', 'free'];
const isEaten = piece => piece.state === 'gone' || (piece.state === 'teeth' && piece.holder === piece.goat);

export function createHelp(world, goats, rightGoat) {
  const { kit } = world;
  let misses = 0; // in this round
  let failures = []; // what went wrong, the latest last
  let missed = null; // the latest of these that no goat has taken yet
  let eager = false; // a goat should reach for it
  let tapped = null; // what the child touched just now without pulling it
  let inHand = null;
  let goat = null; // the goat that is helping
  let mouth = null; // where its open mouth waits
  let beckoning = 0;

  function remember(piece) {
    failures = [...failures.filter(p => p !== piece), piece];
    missed = piece;
  }

  // Nobody helps while the child is holding something else.
  function helper() {
    while (missed && isEaten(missed)) {
      failures.pop();
      missed = failures[failures.length - 1] || null;
    }
    if (!eager || !missed || !REACHABLE.includes(missed.state) || (inHand && inHand !== missed)) return null;
    const candidate = rightGoat(missed);
    return candidate && !candidate.busy ? candidate : null;
  }

  // Right under the garment: anywhere else it would seem to want the one that hangs there.
  // An end of the scarf has nothing beside it and hangs lower, so halfway is close enough.
  function waitingPlace() {
    if (!missed.home) return lerpPoint(goat.restingMouth, missed.sprite, 0.5);
    const { x, y } = missed.home();
    return { x, y: y + world.layout.underGarment };
  }

  // It never draws back from the garment in the child's hand, and comes along when that goes somewhere else.
  function followHand() {
    const { zone } = goat.home;
    const leash = distance(missed.sprite, zone) <= zone.r ? LEASH.near : LEASH.far;
    const away = distance(mouth, missed.sprite);
    if (away > leash) mouth = lerpPoint(missed.sprite, mouth, leash / away);
  }

  // The long neck runs in front of the other goats, in an arch if it goes sideways, and they draw their heads in below it.
  function makeRoom() {
    const from = goat.restingMouth;
    goat.pose.arch.goal = 0.6 * clamp(Math.abs(mouth.x - from.x) - Math.abs(mouth.y - from.y), 0, 260);
    for (const other of goats) other.ducked = other !== goat && !other.busy && toSegment(other.restingMouth, from, mouth) < CROWDED;
  }

  // In front of the other goats, but behind the washing, which must stay in reach of a finger.
  function paintInFront(front) {
    const layers = [...goats].sort((a, b) => (a === front) - (b === front)).map(g => g.sprite.el);
    const lowest = layers.reduce((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? b : a));
    lowest.before(...layers);
  }

  function letGoOf(former) {
    goats.forEach(g => { g.ducked = false; });
    former.pose.arch.goal = 0;
    former.pose.sy.goal = 1;
    former.pose.ear.goal = former.eaten * 6;
    if (former.busy) return; // it is already doing something else with its neck
    former.gape(false);
    former.rest();
  }

  function step(dt, t) {
    const next = helper();
    if (goat && goat !== next) letGoOf(goat);
    if (goat !== next) {
      goat = next;
      mouth = null;
      beckoning = 0;
      if (goat) paintInFront(goat);
    }
    if (!goat) return;
    if (inHand && mouth) followHand();
    else mouth = waitingPlace();
    makeRoom();
    goat.yearning = false;
    goat.gape(true);
    goat.reach(() => mouth, { speed: 12 });
    goat.pose.ear.goal = 30;
    goat.pose.sy.goal = 1 + 0.03 * Math.sin(t / 160);
    beckoning -= dt;
    if (beckoning > 0 || missed.state !== 'hung') return;
    beckoning = BECKON;
    missed.spin += 2.4;
  }

  return {
    step,
    get goat() { return goat; },
    // What a goat should look at: the helper at the garment, the others at the helper.
    get focus() { return goat && { own: missed.sprite, others: mouth }; },
    // Where the helping goat waits for this garment, if there is one.
    mouthFor: piece => (goat && piece === missed ? mouth : null),
    forget() {
      misses = 0;
      failures = [];
      missed = null;
      eager = false;
      paintInFront(null);
    },
    // A wrong try. Twice in a round, or twice dropped beside the wrong goat, and somebody helps.
    failed(piece) {
      remember(piece);
      eager = ++misses >= 2;
    },
    strayed(piece) {
      if (++piece.declined < 2) return;
      remember(piece);
      eager = true;
    },
    // It comes out in front of all the washing, right behind the garment in the hand, and goes back behind it afterwards.
    grabbed(piece) {
      inHand = piece;
      if (goat && piece === missed) piece.sprite.el?.before(goat.sprite.el);
    },
    released() {
      if (inHand && inHand === missed) paintInFront(goat);
      inHand = null;
    },
    tapped(piece) {
      tapped = piece;
      kit.after(50, () => { if (tapped === piece) tapped = null; });
    },
    // The hint hand shows what the child has just touched, then what went wrong last, and only then anything else.
    urgency: piece => (piece === tapped ? 2 : piece === missed ? 1 : 0),
  };
}
