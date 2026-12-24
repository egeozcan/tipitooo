// The snail postman, the frightened eyes in the dark corner, the bouncing ball and the bench.

export function createNeighbours(g) {
  const { kit, view, stage, friends, streetArt, sounds } = g;
  const { sfx } = kit;
  const n = {};
  const corner = () => view.spot('corner');
  const swayStalks = (sprite, t, lift = 0) => sprite.findAll('.stalk').forEach((el, i) =>
    el.setAttribute('transform', `rotate(${(Number(el.dataset.rot) * (1 - lift * 0.6) + Math.sin(t / 420 + i * 1.3) * 5).toFixed(1)})`));
  n.swayStalks = swayStalks;

  // --- the postman ---
  let postman = null;
  let sitting = null; // { out }: he is in the corner, and 0 … 1 of the way out of it
  const HIS_SCALE = 0.92;
  function hirePostman(x, y) {
    const sprite = stage.add(friends.postman(), { x, y, scale: HIS_SCALE });
    sprite.breathe(0.03, 1800);
    kit.tap(sprite, () => {
      g.touched();
      sfx('toot', { pitch: 1.2, vol: 0.7 });
      liftCap(sprite);
    }, { hit: 90 });
    postman = sprite;
    return sprite;
  }
  const liftCap = sprite => {
    const cap = sprite.find('.slugHat');
    kit.tween(700, k => cap.setAttribute('transform', `translate(${(-8 * Math.sin(Math.PI * k)).toFixed(1)} ${(-34 * Math.sin(Math.PI * k)).toFixed(1)}) rotate(${(-16 * Math.sin(Math.PI * k)).toFixed(1)})`), 'linear');
  };
  const curb = () => { const p = view.spot('lodger'); return { x: p.x - kit.pos(120, 190), y: p.y + kit.pos(62, 72) }; };
  const offRight = () => stage.view.x + stage.view.w + 160;
  // `to` is read every frame, there and afterwards, so he finds his way when the screen turns.
  async function glide(sprite, to, ms) {
    const steps = kit.every(240, () => { if (!sprite.removed) sprite.squash(); });
    await g.follow.to(sprite, to, ms, { easing: 'inOut' });
    steps();
  }
  // He brings the duck: in from the right, a toss, and off again.
  n.deliver = async toss => {
    const him = hirePostman(offRight(), curb().y);
    sfx('toot', { vol: 0.6 });
    await glide(him, curb, 900);
    him.nod();
    liftCap(him);
    toss({ x: him.x - 30, y: him.y - 70 });
    await kit.wait(500);
    n.leave();
  };
  n.leave = async () => {
    const him = postman;
    if (!him) return;
    const street = sitting ? () => view.layout().postman.y : () => curb().y;
    postman = sitting = null;
    await glide(him, () => ({ x: offRight() + 60, y: street() }), 1300);
    him.remove();
  };
  // In the evening he goes home, and a light goes on in his shell.
  n.goHome = async () => {
    const him = hirePostman(curb().x, curb().y);
    him.set({ opacity: 0 });
    await him.to({ opacity: 1 }, 250);
    him.find('.tinyWindow').setAttribute('fill', kit.color.sun.light);
    sfx('hum', { pitch: 1.1, vol: 0.5 });
    n.leave();
  };

  // --- two eyes in the dark ---
  let eyes = null;
  let eyesLid = 0;
  n.spook = on => {
    if (on && !eyes) {
      eyes = stage.add(friends.worriedEyes(), { ...corner(), scale: 0 });
      eyes.to({ scale: 1 }, 400, 'back');
      kit.tap(eyes, () => {
        g.touched();
        kit.tween(900, k => { eyesLid = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; }, 'linear');
        sfx('toot', { pitch: 1.9, vol: 0.35 });
        eyes?.shake();
      }, { hit: 80 });
    } else if (!on && eyes) {
      const gone = eyes;
      eyes = null;
      gone.to({ scale: 0 }, 160).then(() => gone.remove());
    }
  };
  // It was only the postman, under a very small umbrella.
  n.reveal = ({ creep = false } = {}) => {
    n.spook(false);
    const him = hirePostman();
    const mine = (sitting = { out: 0 });
    sit();
    him.artEl.insertAdjacentHTML('afterbegin', `<g class="umbrella" transform="translate(-68 -74)">${friends.umbrella()}</g>`);
    him.set({ scale: 0 });
    him.to({ scale: HIS_SCALE * 0.95 }, 320, 'back');
    if (creep) kit.tween(700, k => { mine.out = k; }, 'inOut');
    liftCap(him);
    sfx('toot', { pitch: 1.3, vol: 0.7 });
  };
  function sit() {
    const { x, y, creepsTo } = view.layout().postman;
    postman.set({ x: x + (creepsTo - x) * sitting.out, y });
  }
  let nextToot = 0;
  let nextBlink = 0;
  function trembleEyes(dt, t) {
    if (!eyes) return;
    eyes.set(corner());
    const [l, r] = [eyes.find('.spookL'), eyes.find('.spookR')];
    if (t > nextBlink) nextBlink = t + 1700;
    const since = 1700 - (nextBlink - t);
    [l, r].forEach((el, i) => {
      const blink = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (since - i * 260) / 240))));
      const lid = Math.max(blink, i === 0 ? eyesLid : Math.min(1, eyesLid * 1.4), 0.12);
      const bottom = -24 + 44 * lid;
      el.querySelector('.spookLid').setAttribute('d', `M-22 -24H22V${(bottom + 3).toFixed(1)}Q0 ${(bottom + 7 * (1 - lid)).toFixed(1)} -22 ${(bottom - 1).toFixed(1)}Z`);
      el.setAttribute('transform', `translate(${(i ? 23 : -23) + Math.sin(t / 34) * 1.6} ${Math.sin(t / 27 + i) * 1.2})`);
    });
    if (t > nextToot) {
      if (nextToot && g.talk.quiet()) sfx('toot', { pitch: 1.9, vol: 0.3 });
      nextToot = t + 3000;
    }
  }

  // --- the ball that bumps its forehead: hop, hop, boink ---
  n.ball = async onBoink => {
    const v = stage.view;
    const ball = g.prop(streetArt.ball(), { layer: 'front', x: v.x - 60, y: view.P(0, -40).y, scale: view.now.S * 1.1 });
    g.rig.look(g.drop.lookAt(ball));
    const hop = async (to, height, ms) => {
      const from = { x: ball.x, y: ball.y };
      const rot = ball.rot;
      await kit.tween(ms, k => {
        const p = to();
        ball.set({ x: from.x + (p.x - from.x) * k, y: from.y + (p.y - from.y) * k - Math.sin(Math.PI * k) * height * view.now.S, rot: rot + 160 * k });
      }, 'linear');
      ball.squash();
    };
    const run = view.P(-330, -30);
    await hop(() => ({ x: (v.x + run.x) / 2, y: run.y }), 180, 330);
    sfx('boing', { vol: 0.5, pitch: 1.3 });
    await hop(() => view.P(-330, -30), 210, 330);
    sfx('boing', { vol: 0.6, pitch: 1.5 });
    if (g.phase === 'help') {
      // The right gift was quicker than the ball. A bump now would look as if the help had hurt.
      await hop(() => view.P(0, -20), 60, 330);
      sfx('boing', { vol: 0.3, pitch: 1.4 });
      await hop(() => view.P(360, -30), 70, 330);
    } else {
      await hop(() => view.P(0, -300), 190, 330);
      sfx('drum', { pitch: 1.7, vol: 0.8 });
      kit.sfx('boing', { pitch: 0.8 });
      onBoink();
      await hop(() => view.P(360, -30), 170, 430);
    }
    sfx('boing', { vol: 0.4, pitch: 1.2 });
    await hop(() => ({ x: v.x + v.w + 80, y: view.P(0, -30).y }), 200, 520);
    ball.remove();
  };

  // --- the bench and its lamp ---
  const bench = stage.add(streetArt.bench() + streetArt.benchSeat());
  const glow = g.prop(`<circle r="190" fill="url(#baby-house-warm)"/>`, { layer: 'back', scale: 0 });
  kit.tap(bench, pt => {
    g.touched();
    const p = view.spot('bench');
    if (pt.y < p.y - 90 * p.zoom) {
      sfx('ding', { pitch: 0.7 });
      bench.nod();
      return;
    }
    sounds.creak();
    bench.squash();
    g.lodger?.sprite.wiggle();
  });
  n.lampOn = () => {
    bench.find('.lampGlass').setAttribute('fill', kit.color.sun.light);
    sfx('ding', { pitch: 0.8 });
    glow.to({ scale: 1 }, 700, 'back');
  };

  n.frame = (dt, t) => {
    const b = view.spot('bench');
    bench.set({ x: b.x, y: b.y, scale: b.zoom });
    glow.set({ x: b.x + 112 * b.zoom, y: b.y - 288 * b.zoom });
    trembleEyes(dt, t);
    if (postman) swayStalks(postman, t);
    if (sitting) sit();
  };
  return n;
}
