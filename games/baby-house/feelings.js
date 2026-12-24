// The four feelings between breakfast and evening: how each one looks, what helps, and what does not.
// Points are in house units. `h` is the pair of hands, holding the thing that was given.

const BUMP = { x: 0, y: -290 };
const lerp = (a, b, k) => a + (b - a) * k;

export function createFeelings(g) {
  const { kit, view, house, rig, hands: h, cart, sounds, world, neighbours, moods } = g;
  const { sfx, wait } = kit;
  const { art } = house;
  const place = (el, x, y, { scale = 1, sx = scale, sy = scale, rot = 0 } = {}) => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  const grow = (el, x, y, { from = 0.2, to = 1, ms = 450, easing = 'elastic', rot = 0 } = {}) => kit.tween(ms, k => place(el, x, y, { scale: lerp(from, to, k), rot }), easing);
  const feel = (name, strength = 1) => rig.face(name, { live: moods[name], strength });
  const childsFace = () => [0, 0.12];

  // The gift stops being a thing on the cart and becomes part of the house.
  function wear(markup, where = '.worn') {
    const thing = h.letGo();
    thing.where = 'worn';
    cart.things = cart.things.filter(t => t !== thing);
    thing.sprite.remove();
    return house.add(where, `<g>${markup}</g>`);
  }

  // --- cold ---
  let snowCap = null;
  let moustache = null;
  let iceBlock = null;
  function thaw() {
    house.chill(0);
    dropIcicles();
    if (!iceBlock) return;
    const block = iceBlock;
    iceBlock = null;
    kit.tween(500, k => block.setAttribute('transform', `translate(${(90 * k).toFixed(1)} ${(-60 * Math.sin(Math.PI * k * 0.9) + 240 * k * k).toFixed(1)}) rotate(${(200 * k).toFixed(0)})`), 'linear').then(() => { kit.note('C6', { ms: 160, vol: 0.4 }); block.remove(); });
  }
  function dropIcicles() {
    if (!moustache) return;
    const ice = [...moustache.querySelectorAll('.icicle')];
    ice.forEach((el, i) => kit.after(i * 110, () => {
      kit.tween(330, k => el.setAttribute('transform', `translate(0 ${(k * k * 112).toFixed(1)}) rotate(${(k * 30).toFixed(0)})`), 'linear').then(() => { kit.note(['E6', 'G6', 'C7'][i], { ms: 160, vol: 0.4 }); el.remove(); });
    }));
    const cap = moustache;
    moustache = null;
    kit.tween(700, k => { cap.setAttribute('opacity', 1 - k); }, 'in').then(() => cap.remove());
  }
  async function slideSnow() {
    const cap = snowCap;
    if (!cap) return;
    snowCap = null;
    await kit.tween(520, k => cap.setAttribute('transform', `translate(${(-70 * k).toFixed(1)} ${(k * k * 300).toFixed(1)}) rotate(${(-14 * k).toFixed(1)})`), 'linear');
    const p = view.P(-90, house.roofY + 270);
    kit.puff(p.x, p.y, { n: 10 });
    sfx('thud', { pitch: 0.7, vol: 0.6 });
    cap.remove();
  }
  const cold = {
    look: childsFace,
    body() {
      house.chill(0.42);
      if (!g.hatOn) iceBlock ||= house.add('.hair', `<g>${art.marks.iceBlock()}</g>`);
      feel('cold');
    },
    world() {
      world.sky('snow');
      world.snow();
      snowCap = house.add('.roofWorn', `<g>${art.marks.snowCap()}</g>`);
      kit.tween(420, k => snowCap?.setAttribute('transform', `translate(0 ${(-90 * (1 - k)).toFixed(1)})`), 'bounce').then(() => sfx('thud', { vol: 0.4, pitch: 0.9 }));
      moustache = house.add('.marks', art.marks.moustache());
    },
    help: {
      async scarf() {
        await h.go(() => ({ x: 0, y: -330 }), 240);
        const el = wear(cart.art.scarfWorn());
        sfx('slide', { pitch: 0.8 });
        kit.tween(560, k => place(el, 0, -330, { sx: lerp(0.25, 1, k), sy: lerp(1.5, 1, k) }), 'elastic');
        // Round the neck and tied: the hands cross over.
        await h.go(() => ({ x: 60, y: -326 }), 180, 'back', { spread: 30 });
        thaw();
        feel('bliss');
        sounds.aaah();
        h.free();
        await wait(620);
      },
      async hat() {
        const top = () => ({ x: 141, y: house.roofY - 186 });
        kit.tween(460, k => { view.hatOn = k; }, 'inOut');
        await h.go(top, 260);
        const el = wear(cart.art.hat(), '.roofWorn');
        g.hatOn = el;
        h.free();
        let size = 0.75;
        await grow(el, 141, -178, { from: 0.5, to: size, ms: 200, easing: 'back' });
        feel('astonished');
        for (const next of [0.9, 1.08, 1.32]) {
          sfx('bubble', { pitch: 0.5 + next * 0.5 });
          const was = size;
          await kit.tween(170, k => place(el, 141, -178, { sx: lerp(was, next, k) * 1.08, sy: lerp(was, next, k) }), 'back');
          size = next;
        }
        sfx('whoosh', { pitch: 1.4 });
        const p = view.P(141, house.roofY - 178);
        kit.puff(p.x, p.y, { n: 12 });
        kit.tween(420, k => place(el, 141, -178, { scale: lerp(1.32, 0.75, k) }), 'elastic');
        thaw();
        slideSnow();
        feel('bliss');
        sounds.aaah();
        await wait(560);
      },
    },
    misfit: {
      async lolly(thing) {
        await h.go(() => ({ x: 0, y: -92 }), 220);
        kit.note('E6', { vol: 0.5 });
        if (moustache) moustache.insertAdjacentHTML('beforeend', `<g transform="translate(54 4)">${art.marks.icicleOnly()}</g>`);
        thing.sprite.shake();
        feel('cold', 1.9);
        await wait(480);
      },
      plaster: thing => cold.shiverAlong(thing),
      async cloth(thing) {
        await h.go(() => ({ x: 0, y: -200 }), 220);
        kit.tween(200, k => thing.spin.setAttribute('transform', `scale(${1 + 0.1 * k} ${1 - 0.25 * k})`));
        kit.note('G6', { vol: 0.4 });
        await wait(220);
        await h.go(() => ({ x: 0, y: -270 }), 130, 'in');
        kit.note(330, { type: 'marimba', vol: 0.8, ms: 80 });
        rig.squint();
        await wait(200);
      },
    },
    async shiverAlong(thing) {
      await h.go(() => ({ x: 0, y: -170 }), 220);
      thing.sprite.shake();
      for (let i = 0; i < 5; i++) { sfx('click', { pitch: 0.8 + (i % 2) * 0.3 }); await wait(80); }
    },
    async hugged(duck) {
      feel('cold', 1.25);
      duck.sprite.shake();
      for (let i = 0; i < 3; i++) { sfx('squeak', { pitch: 1 + i * 0.1, vol: 0.7 }); await wait(110); }
      duck.spin.insertAdjacentHTML('beforeend', `<g class="frost" transform="translate(20 -56) scale(.42)">${art.marks.snowBlob()}</g>`);
      kit.after(3500, () => duck.spin.querySelectorAll('.frost').forEach(el => el.remove()));
    },
    end() { thaw(); slideSnow(); world.clear(); },
  };

  // --- sore ---
  let bump = null;
  const bumpSize = { now: 0 };
  function swell(to = 1, ms = 420) {
    bump ||= house.add('.marks', `<g><g class="lump">${art.marks.bump()}</g><g class="dizzy">${[0, 1, 2].map(() => `<g>${kit.art.star(11)}</g>`).join('')}</g></g>`);
    const from = bumpSize.now;
    return kit.tween(ms, k => { bumpSize.now = lerp(from, to, k); }, 'elastic');
  }
  g.onFrame((dt, t) => {
    if (!bump) return;
    const throb = 1 + Math.sin(t / 130) * 0.05 + (bump.extra || 0);
    bump.setAttribute('transform', `translate(${BUMP.x} ${BUMP.y})`);
    bump.querySelector('.lump').setAttribute('transform', `scale(${(bumpSize.now * throb).toFixed(3)})`);
    const awake = bump.awake ?? 1;
    [...bump.querySelector('.dizzy').children].forEach((el, i) => {
      const a = t / 420 + (i / 3) * Math.PI * 2;
      place(el, Math.cos(a) * 52, -26 + Math.sin(a) * 15, { scale: bumpSize.now * awake * (0.85 + 0.25 * Math.sin(a)), rot: t / 14 });
    });
  });
  async function soothe() {
    const old = bump;
    await kit.tween(520, k => { old.awake = 1 - k; bumpSize.now = 1 - k; }, 'inOut');
    old.remove();
    bump = null;
  }
  const throb = async (much = 0.5, ms = 380) => { const b = bump; if (b) await kit.tween(ms, k => { b.extra = Math.sin(Math.PI * k) * much; }, 'linear'); };
  function ballHits(onHit) {
    world.sky('noon');
    neighbours.ball(() => {
      rig.squash();
      rig.look(sore.look);
      onHit();
    });
  }
  const sore = {
    look: () => [0, -1],
    body() { if (!bump) { swell(); sfx('boing', { pitch: 0.7, vol: 0.6 }); } feel('sore'); },
    // The whole story: a ball comes hopping down the street, and the house follows it with delighted eyes.
    // The face is up when the ball has hit, not when it has rolled away.
    onset: () => new Promise(resolve => {
      feel('happy');
      ballHits(() => {
        sore.body();
        sounds.voice([[620, 40], [380, 260]], 800, 1300, 0.18);
        resolve(wait(150));
      });
    }),
    world: () => ballHits(() => throb()),
    help: {
      async plaster() {
        await h.go(() => BUMP, 260);
        const el = wear(cart.art.plasterWorn());
        grow(el, BUMP.x, BUMP.y + 2, { from: 0.4 });
        for (const pitch of [1, 1.2]) {
          sfx('tap', { pitch });
          await h.go(() => ({ x: 0, y: BUMP.y - 26 }), 90, 'out', { spread: 34 });
          await h.go(() => ({ x: 0, y: BUMP.y }), 90, 'in', { spread: 34 });
        }
        soothe();
        h.free();
        feel('bliss');
        await world.kiss();
        sounds.aaah();
        await wait(260);
      },
      async cloth() {
        await h.go(() => ({ x: 0, y: -312 }), 260);
        const el = wear(cart.art.clothWorn());
        grow(el, 0, -306, { from: 0.6 });
        h.free();
        soothe();
        sounds.kettle();
        feel('astonished');
        for (let i = 0; i < 5; i++) {
          const p = view.P(142, house.roofY - 200 - i * 14);
          kit.puff(p.x, p.y, { n: 4 });
          await wait(110);
        }
        feel('bliss');
        // The last drop runs down onto the tongue.
        const drip = house.add('.marks', `<path d="M0 -16C5 -7 9 -2 9 4A9 9 0 0 1 -9 4C-9 -2 -5 -7 0 -16Z" fill="${kit.color.ocean.light}"/>`);
        await kit.tween(420, k => drip.setAttribute('transform', `translate(0 ${(-280 + 285 * k * k).toFixed(1)})`), 'linear');
        drip.remove();
        sfx('bubble', { pitch: 0.7 });
        sounds.aaah();
        await wait(260);
      },
    },
    misfit: {
      async drum(thing) {
        await h.go(() => ({ x: 0, y: -250 }), 220);
        sfx('drum', { pitch: 0.8 });
        thing.sprite.squash();
        await throb(0.7);
        sfx('drum', { pitch: 0.7, vol: 0.6 });
        await throb(0.5, 260);
      },
      async lantern(thing) {
        await h.go(() => ({ x: -70, y: -320 }), 220);
        throb(1.1, 620);
        await wait(160);
        await h.go(() => ({ x: -34, y: -304 }), 130, 'in');
        sfx('ding', { pitch: 0.6 });
        sfx('boing', { pitch: 1.2, vol: 0.6 });
        thing.sprite.shake();
        await wait(230);
      },
    },
    async hugged() {
      h.go(() => ({ x: 0, y: -318 }), 220);
      await wait(200);
      feel('sore', 1.25);
      sfx('squeak', { pitch: 0.7, vol: 0.6 });
      await throb(0.8);
    },
    end() {},
  };

  // --- sleepy ---
  const bubble = async () => {
    const drop = house.add('.marks', `<g><circle r="40" fill="${kit.color.ocean.light}" opacity=".45"/><path d="M-26 -10A28 28 0 0 1 -8 -27" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`);
    await kit.tween(640, k => place(drop, 14 + 16 * k, -66 + 10 * k, { scale: k * 1.05 + 0.02 }), 'inOut');
    drop.remove();
    const p = view.P(30, -60);
    kit.ring(p.x, p.y);
    sfx('pop', { pitch: 1.4 });
  };
  const wakeUp = () => { feel('astonished'); kit.after(260, () => feel('happy')); };
  const sleepy = {
    look: () => [0, 0.8],
    body() { feel('sleepy'); },
    world() { world.sky('sunset'); world.leaves(); },
    help: {
      async pillow() {
        await h.go(() => ({ x: 214, y: -250 }), 280);
        const el = wear(cart.art.pillowWorn());
        grow(el, 236, -250, { from: 0.6 });
        sfx('whoosh', { vol: 0.5 });
        h.free();
        feel('bliss');
        rig.to({ lean: 5 }, 300);
        sfx('snore');
        await wait(260);
        await bubble();
        rig.to({ lean: 0 }, 160);
        wakeUp();
        await wait(420);
      },
      async blanket() {
        await h.go(() => ({ x: 0, y: -100 }), 280);
        const el = wear(cart.art.blanketWorn());
        const [x, y] = [0, -92];
        await kit.tween(220, k => place(el, x, y + 60 * (1 - k), { sx: 1, sy: lerp(0.4, 1, k) }), 'back');
        h.free();
        feel('bliss');
        sfx('snore');
        await kit.tween(620, k => place(el, x, y - 22 * Math.sin(Math.PI * k), { sx: 1, sy: 1 + 0.3 * Math.sin(Math.PI * k) }), 'inOut');
        wakeUp();
        sfx('whoosh', { pitch: 1.3 });
        const roofAt = () => ({ x: -118, y: house.roofY - 58 });
        await kit.tween(520, k => {
          const to = roofAt();
          place(el, lerp(x, to.x, k), lerp(y, to.y, k) - Math.sin(Math.PI * k) * 130, { scale: lerp(1, 0.6, k), rot: -33 * k - 360 * k });
        }, 'inOut');
        house.one('.roofWorn').append(el);
        place(el, -118, -58, { scale: 0.6, rot: -33 });
        sfx('rustle');
        await wait(120);
      },
    },
    misfit: {
      async drum(thing) {
        await h.go(() => ({ x: 0, y: -110 }), 220);
        sfx('drum', { pitch: 0.8 });
        thing.sprite.squash();
        rig.face('astonished', { ms: 60 });
        rig.glance(() => [-1, 0], 180);
        await wait(200);
        rig.glance(() => [1, 0], 200);
        await wait(220);
      },
      async plaster(thing) {
        await h.go(() => ({ x: -104, y: -250 }), 220);
        sfx('tap', { pitch: 1.2 });
        rig.face('sleepy', { ms: 80 });
        rig.to({ lidL: 1, lidR: 0.4 }, 120);
        await wait(230);
        rig.to({ lidR: 1 }, 260);
        thing.sprite.wiggle();
        await wait(260);
      },
      async cloth(thing) {
        await h.go(() => ({ x: 0, y: -262 }), 220);
        rig.face('bliss', { ms: 120 });
        sfx('snore', { vol: 0.7 });
        await h.go(() => ({ x: 0, y: -216 }), 420, 'in');
        thing.sprite.squash();
      },
    },
    async hugged() {
      rig.face('yawn', { ms: 220 });
      sounds.yawn();
      await h.go(() => ({ x: -30, y: -40 }), 420, 'in');
      const { held } = h;
      if (held) await kit.tween(260, k => { held.tilt = 180 * k; }, 'back');
      sfx('squeak', { pitch: 0.6, vol: 0.5 });
    },
    end() { world.clear(); },
  };

  // --- scared ---
  let nextGrumble = null;
  const scared = {
    look: () => g.drop.lookAt(view.spot('corner'))(),
    body() { feel('scared'); },
    world() {
      world.sky('storm');
      world.storm(true);
      neighbours.spook(true);
      nextGrumble?.();
      nextGrumble = kit.every(3600, () => { if (g.talk.quiet()) world.grumble(); });
      kit.after(500, world.grumble);
    },
    help: {
      async lantern() {
        await h.go(() => ({ x: -160, y: -78 }), 280);
        const el = wear(`${cart.art.lantern(true)}`);
        grow(el, -160, -62, { from: 0.5, to: 0.74 });
        sfx('ding', { pitch: 0.9 });
        h.free();
        scared.light(-160, -62);
        await wait(280);
        neighbours.reveal();
        feel('astonished');
        await wait(420);
        feel('smile');
        sounds.sigh();
        await wait(420);
      },
      async teddy(thing) {
        // Hides its face in it, peeps out, and then sees who else needs a cuddle.
        await h.go(() => ({ x: 0, y: -170 }), 260);
        thing.sprite.to({ scale: view.now.S * 1.7 }, 200);
        rig.face('bliss', { ms: 120 });
        await wait(330);
        await h.go(() => ({ x: 20, y: -110 }), 200);
        feel('curious');
        rig.look(scared.look);
        scared.light(190, -30);
        neighbours.reveal({ creep: true });
        const there = () => { const p = view.local(view.spot('corner')); return { x: Math.min(p.x - 60, 190), y: -80 }; };
        await h.go(there, 320, 'back');
        feel('smile');
        sounds.sigh();
        await wait(360);
        const el = wear(cart.art.teddy());
        h.free();
        const from = there();
        sfx('whoosh', { vol: 0.5 });
        await kit.tween(380, k => place(el, lerp(from.x, -150, k), lerp(from.y, -56, k) - Math.sin(Math.PI * k) * 90, { scale: lerp(1.5, 0.82, k) }), 'linear');
        sfx('thud', { vol: 0.4, pitch: 1.4 });
      },
    },
    light(x, y) {
      const glow = house.add('.behindFace', `<circle r="300" fill="url(#baby-house-warm)"/>`);
      grow(glow, x, y, { from: 0.05, to: 1, ms: 600, easing: 'out' });
      scared.glow = glow;
      world.sky('dusk', 700);
      world.storm(false);
      nextGrumble?.();
      nextGrumble = null;
    },
    misfit: {
      async drum(thing) {
        await h.go(() => ({ x: 0, y: -110 }), 220);
        sfx('drum', { pitch: 0.7 });
        thing.sprite.squash();
        rig.face('astonished', { ms: 50 });
        house.jump(46);
        await wait(330);
        rig.face('scared', { ms: 120 });
        await wait(130);
      },
      async plaster() { await scared.throwUp(); },
      async cloth() { await scared.throwUp(); },
      hat: () => scared.pullOver(),
      scarf: () => scared.pullOver(),
    },
    async throwUp() {
      await h.go(() => ({ x: 0, y: -160 }), 220);
      world.grumble();
      await wait(200);
      rig.to({ lidL: 1, lidR: 1 }, 100);
      await h.go(() => ({ x: 0, y: house.attic - 30 }), 200, 'back');
    },
    async pullOver() {
      await h.go(() => ({ x: 0, y: -240 }), 220);
      rig.to({ lidL: 1, lidR: 1 }, 100);
      await wait(260);
      rig.to({ lidR: 0.2 }, 120);
      await wait(200);
      sounds.sniff();
    },
    async hugged(duck) {
      h.go(() => ({ x: 104, y: -210 }), 200);
      await wait(260);
      world.grumble();
      feel('scared', 1.8);
      duck.sprite.shake();
      sfx('squeak', { pitch: 0.8, vol: 0.5 });
      await wait(420);
    },
    end() {
      nextGrumble?.();
      nextGrumble = null;
      world.storm(false);
      neighbours.spook(false);
      neighbours.leave();
      const { glow } = scared;
      scared.glow = null;
      if (glow) kit.tween(700, k => glow.setAttribute('opacity', 1 - k), 'linear').then(() => glow.remove());
    },
  };

  const feelings = { cold, sore, sleepy, scared };
  for (const name in feelings) feelings[name].name = name;
  feelings.feel = feel;
  // Faces and world together, unless the face is to be read by itself first.
  feelings.onset = async (f, { faceOnly }) => {
    rig.look(f.look);
    world.bend = 1;
    if (faceOnly) { f.body(); await wait(320); return; }
    if (f.onset) { await f.onset(); return; }
    f.world();
    await wait(260);
    f.body();
    await wait(320);
  };
  return feelings;
}
