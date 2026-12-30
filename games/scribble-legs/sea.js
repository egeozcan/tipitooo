// The sea and everybody in it: six places, filled in the order of arrival.
import { layout } from './layout.js';

export function makeSea(w) {
  const crowd = []; // in the order of arrival
  let aside = false;
  const seats = () => layout(w.kit)[aside ? 'aside' : 'sea'];
  const sea = {
    crowd,
    seatFor(actor) {
      if (!crowd.includes(actor)) crowd.push(actor);
      const i = () => Math.min(5, Math.max(0, crowd.indexOf(actor)));
      return () => seats()[i()];
    },
    arrived(actor) {
      w.slots.sea.append(actor.el);
      actor.el.removeAttribute('data-z');
    },
    // Straight in the water, for somebody who was there before.
    settle(actor) {
      actor.seat = sea.seatFor(actor);
      actor.mode = 'swim';
      actor.under(true);
      sea.arrived(actor);
    },
    moveAside() { aside = true; },
    relay() { crowd.forEach(a => { if (a.mode === 'swim') a.under(true); }); },
    // Whoever is under the finger.
    at: p => crowd.find(a => a.mode === 'swim' && Math.abs(p.x - a.x) < Math.max(65, a.spec.w * a.scale * 0.5) && p.y < a.seat().y + 20 && p.y > a.seat().y - a.seat().size - 20),
  };
  return sea;
}
