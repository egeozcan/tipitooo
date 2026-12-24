// Whoever sits on the bench with no house of their own: Mrs Slug, or the long dog.
export function createLodger(g, kind) {
  const { kit, view, stage, friends, sounds, rig } = g;
  const { sfx } = kit;
  const art = kind === 'dog' ? friends.dogLodger() : friends.mrsSlug();
  const sprite = stage.add(art, { ...view.spot('lodger') });
  sprite.breathe(0.02, 2600);
  const one = sel => sprite.find(sel);
  const lodger = { kind, sprite, home: () => view.spot('lodger'), standing: false, away: false, poked: false };
  let act = 0; // what the next poke makes her do

  // Mrs Slug lifts her hat. The dog's hat is a kennel with his head in it, so he stretches his long neck instead.
  const hats = sprite.findAll('.slugHat');
  const reach = kind === 'dog' ? 1.5 : 1;
  const hatUp = (ms = 700, height = 30) => kit.tween(ms, k => {
    const a = Math.sin(Math.PI * k);
    for (const el of hats) el.setAttribute('transform', `translate(${(6 * a).toFixed(1)} ${(-height * reach * a).toFixed(1)}) rotate(${(10 * a).toFixed(1)})`);
  }, 'linear');
  // The suitcase giggles, and somebody looks out of it for a moment.
  const giggle = (swell = 1, ms = 620) => {
    sfx('giggle', { pitch: 1.8, vol: 0.8 });
    const box = one('.case');
    return kit.tween(ms, k => {
      const a = Math.sin(Math.PI * k);
      const jig = Math.sin(k * 34) * 5 * (1 - k);
      box.setAttribute('transform', `scale(${(1 + (swell - 1) * a + 0.04 * Math.sin(k * 30) * a).toFixed(3)}) rotate(${jig.toFixed(1)})`);
      one('.caseLid').setAttribute('transform', `translate(0 ${(-17 * a).toFixed(1)}) rotate(${(5 * a).toFixed(1)})`);
      one('.peep').setAttribute('transform', `translate(0 ${(-13 * a).toFixed(1)})`);
    }, 'linear');
  };
  lodger.giggle = giggle;
  lodger.hatUp = hatUp;

  // Looks at a house that has room in it, then at her own bare back.
  function wistful() {
    lodger.gazeAt = { x: -1, y: -0.7, until: g.now + 700 };
    kit.after(700, () => { lodger.gazeAt = { x: 1, y: 0.5, until: g.now + 800 }; sounds.voice([[360, 60], [220, 420]], 600, 1300, 0.09); });
    sprite.nod();
  }
  const acts = [() => { sfx('hum'); hatUp(); }, () => giggle(), wistful];
  const squeal = () => {
    if (kind === 'slug') sounds.voice([[500, 40], [760, 120]], 900, 1700, 0.09);
    else sfx('hum', { pitch: 1.5 });
  };
  // On the doorstep she has her hands full, so she only lifts her hat to the child.
  function hello() {
    squeal();
    hatUp(420, 26);
    lodger.gazeAt = { x: 0, y: 0.5, until: g.now + 500 };
  }

  lodger.tap = kit.tap(sprite, () => {
    g.touched();
    if (g.phase === 'door') hello();
    else acts[act++ % acts.length]();
  }, { hit: 95 });

  lodger.ctl = kit.drag(sprite, {
    hit: 95,
    keep: true,
    targets: () => g.lodgerZone(),
    onGrab: () => {
      g.touched();
      Object.assign(lodger, { poked: true, inHand: true, from: { x: sprite.x, y: sprite.y } });
      squeal();
    },
    onMove: () => {
      g.touched();
      if (Math.hypot(sprite.x - lodger.from.x, sprite.y - lodger.from.y) >= 14) lodger.poked = false;
    },
    onDrop: () => {
      lodger.away = true;
      if (g.phase === 'lonely') g.moveIn();
      else showSuitcase();
      return true;
    },
  });

  // Glides to a place that is read afresh every frame, so a turn of the screen takes her along.
  const glide = (where, ms, easing) => g.follow.to(sprite, () => ({ ...where(), scale: 1 }), ms, { easing });
  const besideDoor = lx => () => { const p = view.P(lx, 0); return { x: p.x, y: p.y - 76 }; };

  // In rounds 1 to 4 the picture itself says: not yet, too small.
  async function showSuitcase() {
    lodger.ctl.enabled = false;
    sfx('slide', { vol: 0.5, pitch: 0.8 });
    rig.glance(g.drop.lookAt(sprite), 700);
    await glide(besideDoor(150), 260);
    sprite.squash();
    kit.after(300, () => rig.glance(() => [0, -1], 600));
    if (kind === 'slug') await giggle(1.9, 640);
    else {
      sfx('thud', { pitch: 1.6 });
      await glide(besideDoor(116), 130, 'in');
      sfx('tap', { pitch: 0.6 });
      sprite.shake();
      hatUp(420, 20);
      await glide(besideDoor(150), 240, 'back');
    }
    await sprite.wiggle();
    await glide(lodger.home, 420, 'inOut');
    g.follow.stop(sprite);
    lodger.away = false;
    lodger.layout();
    lodger.ctl.enabled = true;
  }

  // Once the toys have not helped, she stands up and bobs, like the things on the cart did.
  lodger.standUp = () => {
    if (lodger.standing) return;
    lodger.standing = true;
    sfx('hum', { pitch: 1.2 });
    hatUp(500, 16);
  };
  let bobbed = 0;
  lodger.stop = () => { lodger.ctl.off(); lodger.settled = true; };

  // Stalks lean back when she flies, and look where she looks.
  let vx = 0;
  let lastX = sprite.x;
  function moveStalks(dt, t) {
    vx += ((sprite.x - lastX) / Math.max(dt, 1) - vx) * 0.25;
    lastX = sprite.x;
    const gaze = lodger.gazeAt && t < lodger.gazeAt.until ? lodger.gazeAt : sprite.dragging ? { x: -0.7, y: -0.6 } : { x: -0.35, y: 0.05 };
    sprite.findAll('.stalk').forEach((el, i) => {
      const rest = Number(el.dataset.rot);
      el.setAttribute('transform', `rotate(${(rest * (sprite.dragging ? 1.6 : 1) + Math.max(-34, Math.min(34, -vx * 22)) + Math.sin(t / 460 + i * 1.4) * 5).toFixed(1)})`);
      el.querySelector('.eyeball').style.translate = `${(gaze.x + 0.35) * 5}px ${gaze.y * 5}px`;
    });
  }
  lodger.frame = (dt, t) => {
    if (sprite.removed) return;
    moveStalks(dt, t);
    if (lodger.settled) return;
    if (lodger.inHand && !sprite.dragging) {
      lodger.inHand = false;
      g.touched();
      if (lodger.poked) kit.after(2000, () => { if (!lodger.inHand) lodger.poked = false; });
    }
    lodger.ctl.home = lodger.home();
    if (lodger.standing && !sprite.dragging && !lodger.away && t - bobbed > 1500) {
      bobbed = t;
      const home = lodger.home();
      sprite.to({ x: home.x - 26, y: home.y - 30 }, 190).then(() => { if (!sprite.dragging && !lodger.away && !lodger.settled) sprite.to(lodger.home(), 380, 'bounce'); });
      sfx('pop', { pitch: 1.4, vol: 0.4 });
    }
  };
  lodger.layout = () => { if (!sprite.dragging && !lodger.away && !lodger.settled) sprite.set(lodger.home()); };
  return lodger;
}
