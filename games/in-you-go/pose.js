// How a doll opens and shuts, with everybody who is in her. An open doll is a cake: whoever is open inside her rises
// out of her as the next layer, and the seat is always on the very top.
import { SIZE } from './cast.js';

const STEP = 50; // each layer is this much higher than the one round it
const full = d => d.art.h * d.scale + 46;

// How far somebody leans out over the rim, towards `dir`, so that his face shows beside the one who is held over it.
function ledge(host, owner, dir, view) {
  // Where the edge of the picture is near he leans less, so that all of him stays in it.
  const at = host.base().x, room = (dir < 0 ? at - view.x : view.x + view.w - at) - owner.half[0];
  const far = host.half[0] * 0.95, lean = room - 105 < far ? 12 : 27;
  return { x: dir * Math.max(0, Math.min(far, room - lean * 4)), depth: -18, tilt: dir * lean };
}

export function makePose(world) {
  const { kit, sound } = world;
  const inner = host => { const out = []; for (let d = host.guest; d; d = d.guest) out.push(d); return out; };
  const fresh = host => (host.pose = {});

  // path: the dolls that are open, from the outside in. owner: who stands in the seat, ready to fly or to say cuckoo.
  // perch: -1 or 1 when he has to lean out to that side, because a bigger one is held in front of him.
  function open(path, owner, { ms = 230, side = -1, notes = true, stagger = 110, perch = 0 } = {}) {
    const [host, ...layers] = path, n = layers.length;
    fresh(host);
    host.isOpen = 'full';
    host.setTopInFront(false);
    host.setRings(layers);
    const lift = STEP * n + (owner ? (n > 1 ? 136 : owner.who === 'B' ? 124 : 112) : 62);
    host.to({ lift, back: 1, rot: 8 * side, dx: (owner ? 26 : 16) * side }, ms, 'back');
    host.to({ stick: 0 }, 70);
    layers.forEach((d, i) => {
      if (!d.layer) d.set({ depth: -d.jy + 24 });
      d.setTopInFront(false);
      d.setLayer(true);
      d.tuck(false);
      d.standing = false;
      d.to({ depth: -d.jy - STEP }, 170, 'back', i * stagger);
      if (notes) kit.after(i * stagger, () => kit.note(['E5', 'G5', 'C6'][i], { type: 'pluck', ms: 160, vol: 0.3 }));
    });
    if (owner) {
      if (owner.p.depth > full(owner)) owner.set({ depth: full(owner) });
      if (!owner.standing || owner.peeping || perch) perchOn(host, owner, perch, n * stagger);
      owner.standing = true;
      owner.peeping = false;
    }
    return n * stagger;
  }

  function perchOn(host, owner, perch, delay = 0) {
    if (owner.perch === perch && perch) return;
    owner.perch = perch;
    owner.to(perch ? ledge(host, owner, perch, kit.stage.view) : { x: 0, depth: SIZE[owner.who].stand, tilt: 0 }, 190, 'back', delay);
  }

  // Her top goes up a little, and there are the eyes of the one inside.
  function peep(host, height = 40) {
    fresh(host);
    host.isOpen = 'peep';
    host.setTopInFront(true);
    settle(host);
    const g = host.guest, dip = host.art.jw * host.scale * 0.2;
    if (g) {
      if (g.p.depth > full(g)) g.set({ depth: full(g) });
      g.standing = g.peeping = true;
      g.perch = 0;
      g.to({ x: 0, tilt: 0, depth: (g.art.eyes || SIZE[g.who].eyes) + dip - height * 0.55 }, 150);
    }
    host.to({ lift: height, back: 0, rot: 0, dx: 0, stick: 0 }, 160, 'back');
  }

  // Everybody inside is whole again.
  function settle(host) {
    host.setRings([]);
    for (const d of inner(host)) {
      if (d.layer) { d.setLayer(false); d.set({ depth: full(d) }); }
      if (d !== host.guest) d.standing = false;
      d.setTopInFront(false);
      d.set({ x: 0, tilt: 0, lift: 0, back: 0, rot: 0, dx: 0 });
    }
  }

  function shut(host, { ms = 140, clack = 0.5, crooked = false } = {}) {
    if (!host.isOpen) return;
    const mine = fresh(host);
    host.isOpen = null;
    for (const d of inner(host)) {
      d.standing = false;
      d.perch = 0;
      if (d.layer) d.tuck(true);
      d.to({ x: 0, tilt: 0, depth: d.layer ? -d.jy + 40 : full(d) }, ms * 0.7, 'in');
    }
    host.to({ lift: 0, back: 0, dx: 0, rot: crooked ? 5 : 0 }, ms, 'in');
    kit.after(ms, () => {
      if (host.pose !== mine) return;
      settle(host);
      if (clack) sound.clack(host.who === 'G' ? 0.8 : 1.1, clack);
      if (host.who === 'G' && host.guest?.who === 'T') {
        host.setStick(host.guest.art.stick);
        host.to({ stick: 1 }, 260, 'back');
      }
    });
  }

  return { open, perchOn, peep, shut, settle, inner, STEP };
}
