// What giant Pip does today, once: he sneezes the snow off the street, he laughs until everybody slides into a heap, or he yawns.
export function makeTricks(world, stagehand) {
  const { kit, sound } = world, { stage } = kit;

  // Puffs run from his mouth over the roofs and out at the far side, growing.
  const ACROSS = [[452, 480, 12], [485, 478, 15], [528, 462, 18], [580, 440, 20], [640, 424, 20], [705, 410, 20], [780, 405, 22], [860, 415, 24], [950, 430, 27], [1040, 465, 30], [1130, 520, 34], [1220, 580, 38]];
  const DOWN = [[418, 650, 12], [395, 690, 15], [345, 725, 18], [470, 695, 15], [285, 770, 22], [530, 730, 18], [215, 800, 26], [600, 775, 22], [130, 835, 30], [680, 815, 26], [755, 860, 28], [40, 870, 32]];

  // Something is coming, any moment now: ah... aah... / hihi... / he nods off, starts up, nods off.
  // His top rises with it, or dips where it hangs right under the progress row.
  function brew(trick, i) {
    const { giant } = stagehand, a = i + 1, up = (stage.portrait ? 6 : -6) * a;
    if (trick === 'sneeze') {
      stagehand.face({ mouth: i ? 'open' : 'o', eyes: { asleep: true } });
      kit.sfx('hum', { pitch: 0.7 + 0.15 * i, vol: 0.6 + 0.1 * i });
      giant.kick('brew', 700, k => ({ lift: up * Math.sin(Math.PI * k) }));
    } else if (trick === 'laugh') {
      stagehand.face({ mouth: 'shut', puff: true, eyes: { happy: true } });
      kit.sfx('giggle', { pitch: 0.8 - 0.05 * i, vol: 0.3 + 0.15 * i });
      giant.kick('brew', 700, k => ({ tilt: a * 0.7 * Math.sin(k * Math.PI * 8) * (1 - k), lift: up * Math.abs(Math.sin(k * Math.PI * 4)) }));
    } else {
      stagehand.face(i === 1 ? { mouth: 'shut' } : { mouth: 'shut', eyes: { asleep: true } });
      kit.note(['E4', 'F4', 'G4'][i], { type: 'choir', ms: 420, vol: 0.35 + 0.1 * i });
      giant.kick('brew', 700, k => ({ lift: up * Math.sin(Math.PI * k) }));
    }
  }

  async function sneeze() {
    const { giant } = stagehand;
    kit.sfx('sneeze', { pitch: 0.62, vol: 1 });
    await kit.wait(60);
    stagehand.face({ mouth: 'o', eyes: { happy: true } });
    giant.squashDown(0.05, 500);
    kit.sfx('whoosh', { vol: 0.8 });
    const path = stage.portrait ? DOWN : ACROSS;
    path.forEach(([x, y, r], i) => kit.after(i * 38, () => {
      const s = stage.add(`<g fill="#fff"><circle r="${r}"/><circle cx="${r * 1.1}" cy="${r * 0.4}" r="${r * 0.75}"/><circle cx="${-r}" cy="${r * 0.45}" r="${r * 0.6}"/></g>`, { x: path[0][0], y: path[0][1], scale: 0.4 });
      s.el.setAttribute('pointer-events', 'none');
      s.to({ x, y, scale: 1.25 }, 260);
      kit.after(620, () => s.to({ opacity: 0, x: x + (x - path[0][0]) * 0.25, scale: 1.7 }, 420).then(() => s.remove()));
    }));
    stagehand.everybody.forEach((d, i) => kit.after(120 + i * 40, () => { d.jump(90, 520); d.wobble(16, 700); }));
    const white = stagehand.streetEl.querySelector('.white');
    await kit.tween(620, k => white.setAttribute('opacity', (1 - k).toFixed(2)), 'linear');
    white.remove();
    stagehand.face({ mouth: 'open' });
    sound.chord(['G', 'S', 'B'], { muffled: false, vol: 0.6 });
    await kit.wait(260);
  }

  // It tickles! He rocks like a roly-poly.
  async function laugh() {
    const { giant } = stagehand;
    stagehand.face({ mouth: 'open', eyes: { happy: true } });
    [0, 420, 840].forEach((ms, i) => kit.after(ms, () => kit.sfx('giggle', { pitch: 0.62 + i * 0.06, vol: 1 })));
    kit.after(300, () => { stagehand.small({ mouth: 'open', eyes: { happy: true } }); });
    kit.after(500, () => kit.sfx('giggle', { pitch: 1.4, vol: 0.5 }));
    await kit.tween(1500, k => {
      giant.set({ tilt: Math.sin(k * Math.PI * 3) * 7 });
      stagehand.heap(Math.min(1, k * 2.4) * (0.85 + 0.15 * Math.cos(k * Math.PI * 6)));
    }, 'linear');
    giant.set({ tilt: 0 });
    stagehand.heap(1);
    sound.flump();
  }

  // And it is catching: one after the other, everybody yawns.
  async function yawn() {
    const { giant } = stagehand, big = { mouth: 'o', eyes: { asleep: true } };
    stagehand.face(big);
    giant.kick('top', 1300, k => ({ lift: Math.sin(Math.PI * k) * 16 }));
    ['G4', 'C4'].forEach((n, i) => kit.note(n, { type: 'choir', ms: 700, vol: 0.6, delay: i * 420 }));
    stagehand.everybody.forEach((d, i) => kit.after(320 + i * 170, () => {
      d.own = big;
      d.hopTop(26, 700);
      kit.note(['E5', 'G5', 'C5', 'A5', 'E5'][i], { type: 'flute', ms: 260, vol: 0.3 });
      kit.note(['C5', 'E5', 'G4', 'F5', 'C5'][i], { type: 'flute', ms: 320, vol: 0.3, delay: 240 });
    }));
    await kit.wait(1500);
    kit.after(700, () => stagehand.everybody.forEach(d => { d.own = null; }));
  }
  return { brew, sneeze, laugh, yawn };
}
