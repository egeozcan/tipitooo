// Everything on the street answers a finger, at once and with a sound of its own. Nothing here changes the game.
import { ATTIC_NOTE, noteOf } from './house.js';

export function createTaps(g) {
  const { kit, view, house, rig, world, sounds, stage } = g;
  const { sfx } = kit;
  const upset = () => (g.phase === 'think' || g.phase === 'lonely') && !g.hands.busy;

  // While it is upset, a touch gets a sniff and a brave little smile. Then the feeling comes back.
  function brave() {
    if (!upset()) return;
    sounds.sniff();
    rig.flash('smile', 520, 0.75);
  }
  const PARTS = {
    eye() { sfx('squeak', { pitch: 1.2 }); rig.squint(); },
    door() {
      kit.note('E5', { vol: 0.5 });
      kit.note('C5', { vol: 0.5, delay: 180 });
      kit.after(380, () => sfx('giggle', { vol: 0.6 }));
      rig.flash('smile', 450, 0.7);
    },
    mat() { sfx('bubble', { pitch: 0.8 }); rig.slurp(); },
    floor(p) { kit.note(noteOf(p.i), { type: 'marimba' }); house.wobble(p.i); },
    gadget(p) { g.drop.trick(p.i); },
    attic() { kit.note(ATTIC_NOTE, { type: 'marimba' }); g.wave(); },
    roof() {
      sfx('pop', { pitch: 0.6 });
      const chimney = view.P(142, house.roofY - 190);
      kit.ring(chimney.x, chimney.y);
      kit.puff(chimney.x, chimney.y, { n: 5 });
      house.hiccup();
    },
    wall() { sfx('tap', { pitch: 0.7 }); rig.squash(); },
  };

  kit.tap(house.sprite, pt => {
    g.touched();
    if (g.atHome) return g.tapWindow(pt);
    if (g.tapsGuest(pt)) return;
    if (g.phase === 'door') return g.knock();
    const p = house.partAt(pt);
    PARTS[p.part](p);
    brave();
    if (g.help.clueOut && upset()) kit.showHint();
  });

  const ground = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
  kit.tap(ground, pt => {
    g.touched();
    if (g.atHome) return g.tapWindow(pt);
    if (g.tapsGuest(pt)) return;
    const side = world.grannyAt(pt);
    if (side) return world.ooh(side);
    sfx('pop', { vol: 0.5, pitch: 0.9 });
    kit.puff(pt.x, pt.y, { n: 5 });
  });
}
