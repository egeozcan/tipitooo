// The cart and everything on it. A thing is always in exactly one place:
//   'cart'  lying ready    'tongue'  waiting its turn   'hands'  held by the house
//   'air'   falling        'worn'    a gift that stays
import { thingArt } from './art-things.js';

// width: how far apart the mittens hold it. trick: what a poke makes it do.
const KINDS = {
  bottle: { width: 70, trick: (g, s) => { g.kit.sfx('bubble', { pitch: 0.8 }); g.kit.sfx('bubble', { pitch: 1.1, vol: 0.6 }); s.wiggle(); } },
  duck: { width: 112, trick: (g, s) => { g.kit.sfx('squeak', { pitch: 1.1 }); s.squash(); } },
  scarf: { width: 104, trick: (g, s) => { g.kit.sfx('rustle'); s.wiggle(); } },
  hat: { width: 104, trick: (g, s) => { g.kit.sfx('rustle', { pitch: 0.8 }); s.squash(); } },
  plaster: { width: 110, trick: (g, s) => { g.kit.sfx('rustle', { pitch: 1.3 }); g.kit.sfx('pop', { vol: 0.6 }); s.wiggle(); } },
  cloth: { width: 108, trick: (g, s) => { g.kit.sfx('bubble', { pitch: 1.3 }); g.kit.puff(s.x, s.y + 60, { color: g.kit.color.ocean.light, n: 4 }); s.squash(); } },
  pillow: { width: 116, trick: (g, s) => { g.kit.sfx('whoosh', { vol: 0.6 }); g.kit.puff(s.x, s.y - 30, { n: 5 }); s.squash(); } },
  blanket: { width: 110, trick: (g, s) => { g.kit.sfx('rustle', { pitch: 0.7 }); s.squash(); } },
  lantern: { width: 78, trick: (g, s) => { g.kit.sfx('ding', { pitch: 0.9 }); g.kit.sparkle(s.x, s.y, { n: 5, color: g.kit.color.sun.base }); s.wiggle(); } },
  teddy: { width: 118, trick: (g, s) => { g.kit.sfx('hum', { pitch: 0.6 }); s.squash(); } },
  lolly: { width: 66, trick: (g, s) => { g.kit.sfx('ding', { pitch: 1.5 }); s.wiggle(); } },
  drum: { width: 112, trick: (g, s) => { g.kit.sfx('drum'); s.squash(); } },
};

export function createCart(g) {
  const { kit, view, follow } = g;
  const art = thingArt(kit);
  const back = g.prop(g.streetArt.cartBack());
  const front = g.stage.add(g.streetArt.cartFront(), { layer: 'front' });
  const cart = { art, things: [], count: 1, front, back, inHand: null };

  kit.tap(front, () => {
    g.touched();
    kit.sfx('ding', { pitch: 1.1 });
    front.nod();
    cart.things.filter(t => t.where === 'cart').forEach((t, i) => kit.after(i * 60, () => t.sprite.nod()));
  });

  cart.find = kind => cart.things.find(t => t.kind === kind);
  cart.lying = () => cart.things.filter(t => t.where === 'cart' && t.slot >= 0 && !t.napping);
  // Where a thing belongs, read afresh whenever it is needed, so nothing breaks when the screen turns.
  cart.place = thing => {
    if (thing.slot >= 0) return view.place(thing.slot, cart.count);
    const c = view.spot('cart');
    return { x: c.x, y: c.y - 20, scale: 0.5 };
  };

  // Which layer a thing is in decides whether it passes behind the cart's front board.
  cart.lift = thing => {
    const { mitts } = g.hands;
    mitts.el.parentNode.insertBefore(thing.sprite.el, mitts.el);
  };
  cart.lower = thing => back.el.parentNode.append(thing.sprite.el);

  // Glides a thing to `where()` and keeps it there until something else takes it.
  cart.track = (thing, where, ms, opts) => follow.to(thing.sprite, where, ms, opts);

  function create(kind, slot) {
    const sprite = g.stage.add(`<g class="spin">${art[kind]()}</g>`, { scale: 0 });
    const thing = { kind, slot, sprite, width: KINDS[kind].width, where: 'cart', poked: false, napping: false, fair: false, pickedAt: null };
    thing.spin = sprite.find('.spin');
    thing.ctl = kit.drag(sprite, {
      hit: 68,
      keep: true,
      targets: () => g.dropZone(thing),
      onGrab: () => grabbed(thing),
      onMove: pt => moved(thing, pt),
      onDrop: () => { g.given(thing); return true; },
    });
    kit.tap(sprite, () => {
      g.touched();
      if (thing.napping) {
        kit.sfx('snore', { vol: 0.7, pitch: 1.4 });
        sprite.squash();
        if (g.help.clueOut) kit.showHint();
        return;
      }
      KINDS[kind].trick(g, sprite);
    }, { hit: 68 });
    return thing;
  }

  function grabbed(thing) {
    g.touched();
    cart.inHand = thing;
    follow.stop(thing.sprite);
    thing.where = 'cart';
    thing.poked = true;
    thing.pickedAt = { x: thing.sprite.x, y: thing.sprite.y };
    thing.fair = g.phase === 'think' && g.faceIsUp;
    // The kit takes the present scale for the normal one, which would let quick pokes blow a thing up.
    thing.sprite.to({ scale: cart.place(thing).scale * 1.12 }, 120);
    thing.sprite.to({ rot: 0 }, 120);
  }
  function moved(thing) {
    g.touched();
    if (Math.hypot(thing.sprite.x - thing.pickedAt.x, thing.sprite.y - thing.pickedAt.y) >= 14) thing.poked = false;
  }
  function letGo(thing) {
    cart.inHand = null;
    g.touched();
    if (thing.poked) {
      kit.after(2000, () => { if (cart.inHand !== thing) thing.poked = false; });
      if (g.showsGesture() && thing.where === 'cart' && !thing.napping) bound(thing);
    }
    kit.after(150, () => {
      if (thing.where === 'cart' && !thing.sprite.dragging && !follow.has(thing.sprite) && !thing.bounding) thing.sprite.to({ scale: cart.place(thing).scale }, 100);
    });
  }

  // "Bring it to me!": the thing itself shows the gesture, which gives nothing away.
  async function bound(thing) {
    const home = cart.place(thing);
    const house = view.P(0, -165);
    const far = Math.hypot(house.x - home.x, house.y - home.y);
    thing.bounding = true;
    g.beckon(thing);
    kit.sfx('pop', { pitch: 1.3, vol: 0.6 });
    await thing.sprite.to({ x: home.x + (house.x - home.x) / far * 44, y: home.y + (house.y - home.y) / far * 44 - 26, scale: home.scale * 1.08 }, 190);
    thing.bounding = false;
    if (!thing.sprite.dragging && thing.where === 'cart' && !follow.has(thing.sprite)) thing.sprite.to(cart.place(thing), 420, 'bounce');
  }
  cart.wave = bound;

  // Puts exactly these kinds on the cart. What was there before and is not wanted sinks into it.
  cart.set = kinds => {
    cart.count = kinds.length;
    for (const t of [...cart.things]) if (!kinds.includes(t.kind)) dismiss(t);
    kinds.forEach((kind, slot) => {
      const old = cart.find(kind);
      if (old) {
        old.slot = slot;
        cart.wake(old);
        if (old.where === 'cart' && !old.sprite.dragging) old.sprite.to(cart.place(old), 400, 'back');
      } else {
        const thing = create(kind, slot);
        cart.things.push(thing);
        thing.sprite.set({ ...cart.place(thing), scale: 0 });
        kit.after(slot * 120, () => {
          if (thing.where !== 'cart' || thing.sprite.dragging) return;
          kit.sfx('pop', { pitch: 0.9 + slot * 0.15, vol: 0.8 });
          thing.sprite.to({ scale: cart.place(thing).scale }, 420, 'back');
        });
      }
    });
    rehome();
  };
  function dismiss(thing) {
    thing.slot = -1;
    cart.things = cart.things.filter(t => t !== thing);
    thing.ctl.enabled = false;
    if (thing.where !== 'air') sink(thing); // what is still falling lands first: see cart.land
  }
  async function sink(thing) {
    thing.where = 'gone';
    cart.lower(thing);
    follow.stop(thing.sprite);
    const { x, y, scale } = thing.sprite;
    await thing.sprite.to({ x, y: y + 130 * scale, scale: scale * 0.55 }, 260, 'in');
    thing.sprite.remove();
  }

  // Thrown onto the cart from somewhere on the street.
  cart.toss = (kind, from) => {
    cart.count = 1;
    const thing = create(kind, 0);
    cart.things = [thing];
    thing.where = 'air';
    thing.ctl.enabled = false;
    cart.lift(thing);
    thing.sprite.set({ ...from, scale: 0.8 });
    kit.sfx('whoosh');
    thing.sprite.to({ rot: -360 }, 640, 'linear');
    cart.track(thing, () => cart.place(thing), 640, { easing: 'linear', height: 190 }).then(() => {
      thing.sprite.set({ rot: 0 });
      KINDS[kind].trick(g, thing.sprite);
      cart.land(thing);
      rehome();
    });
  };
  // A fall ends here.
  cart.land = thing => {
    kit.sfx('thud', { vol: 0.4, pitch: 1.5 });
    front.nod();
    if (thing.slot < 0) {
      sink(thing);
      return;
    }
    cart.lower(thing);
    thing.where = 'cart';
    follow.stop(thing.sprite);
    thing.sprite.set({ ...cart.place(thing), rot: 0 });
    thing.sprite.squash();
    thing.ctl.enabled = !thing.napping;
    if (thing.napping) lieDown(thing);
  };
  cart.nap = thing => {
    if (thing.napping) return;
    thing.napping = true;
    thing.ctl.enabled = false;
    if (thing.where === 'cart') lieDown(thing);
  };
  function lieDown(thing) {
    const p = cart.place(thing);
    thing.sprite.to({ x: p.x, y: p.y + 16 * p.scale, scale: p.scale * 0.8, rot: -14 }, 400);
    thing.sprite.breathe(0.05, 2200);
  }
  cart.wake = thing => {
    if (!thing.napping) return;
    thing.napping = false;
    thing.sprite.still();
    if (thing.where === 'cart') {
      thing.ctl.enabled = true;
      thing.sprite.to({ ...cart.place(thing), rot: 0 }, 300, 'back');
    }
  };
  // For the close-up at the door the toys go into the cart.
  cart.hide = () => cart.things.forEach(dismiss);

  const rehome = () => cart.things.forEach(t => { t.ctl.home = cart.place(t); });
  cart.layout = () => {
    rehome();
    for (const t of cart.things) {
      if (t.where !== 'cart' || t.sprite.dragging || follow.has(t.sprite)) continue;
      const p = cart.place(t);
      t.sprite.set(t.napping ? { x: p.x, y: p.y + 16 * p.scale, scale: p.scale * 0.8 } : p);
    }
  };
  cart.frame = () => {
    const c = view.spot('cart');
    for (const s of [front, back]) s.set({ x: c.x, y: c.y, scale: c.zoom });
    const { inHand } = cart;
    if (inHand && !inHand.sprite.dragging) letGo(inHand);
  };
  return cart;
}
