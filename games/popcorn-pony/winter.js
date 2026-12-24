// The farm turns white, and the chicks finally get to ride their sledge.
import { lerp } from './art-base.js';
import { fenceSnowSvg, roofSnowSvg, slopeSvg, yardSnowSvg } from './art-farm.js';
import { LINES } from './lines.js';
import { until } from './motion.js';

const SEATS = [[-26, -14], [2, -16], [28, -14], [-12, -44], [16, -44]]; // on the sledge
const SLEDGE = 1.25;
const STEP_POPS = 3, STEP_MS = 1500; // the next layer of snow comes after this many pops, or this long

export function createWinter(kit, farm, tints) {
  const { stage } = kit;
  const { layout, chicks, popcorn, audience, sounds, talk, sledge, pony, settled } = farm;
  const LAYERS = [
    () => yardSnowSvg(kit, layout.place()),
    () => roofSnowSvg(kit, layout.place()),
    () => fenceSnowSvg(kit, layout.place()),
    () => slopeSvg(kit, layout),
  ];
  const sheets = [];
  let pops = 0;
  let over = false;
  let racing = false;

  async function whiten() {
    kit.onLayout(() => sheets.forEach((sheet, i) => sheet.art(LAYERS[i]())));
    for (const [i, art] of LAYERS.entries()) {
      let waited = 0;
      pops = 0;
      const clock = kit.frame(dt => { waited += dt; });
      await until(kit, () => pops >= STEP_POPS || waited > STEP_MS);
      clock();
      const sheet = stage.add(art(), { opacity: 0, y: 50 });
      settled.el.parentNode.insertBefore(sheet.el, settled.el);
      sheets.push(sheet);
      sheet.to({ opacity: 1, y: 0 }, 900);
      if (i === 2) audience.cap(tints[0]);
      if (i === 3) popcorn.clearBales();
      kit.note(['C4', 'E4', 'G4', 'C5'][i], { type: 'choir', ms: 700, vol: 0.4 });
    }
  }

  async function races() {
    await whiten();
    await kit.wait(400);
    talk.after(LINES.gotSnow);
    do {
      racing = true;
      await race();
      racing = false;
    } while (!over);
  }

  // All five hop up the bales in notes and whizz down on the sledge.
  async function race() {
    await Promise.all(chicks.all.map(hopUp));
    let k = 0;
    const at = () => layout.slope(k);
    sledge.follow(() => {
      const p = at();
      return { x: p.x, y: p.y, rot: p.turn, scale: SLEDGE };
    });
    await Promise.all(chicks.all.map((c, i) => chicks.leap(c, () => seat(at(), i), 240, 40)));
    chicks.wings(chicks.all, chicks.WING.up);
    sounds.wheee();
    chicks.all.forEach((c, i) => kit.after(i * 90, () => chicks.peep(c, { pitch: 1 + i * 0.08, vol: 0.35 })));
    const spray = kit.every(90, () => kit.puff(at().x + 30, at().y, { n: 2 }));
    await kit.tween(1300, q => { k = q; }, q => q * q * (1.6 - 0.6 * q));
    spray();
    chicks.wings(chicks.all, 0);
    await kit.wait(250);
  }

  function seat(sled, i) {
    const a = ((sled.turn || 0) * Math.PI) / 180, [x, y] = SEATS[i];
    return { x: sled.x + x * Math.cos(a) - y * Math.sin(a), y: sled.y + x * Math.sin(a) + y * Math.cos(a), s: 0.8 };
  }

  async function hopUp(c, i) {
    await kit.wait(i * 130);
    for (let b = 1; b <= layout.bales; b++) {
      if (i === 0) sounds.bale(b, 0.25);
      await chicks.leap(c, () => ({ x: layout.spot(b).x + (i - 2) * 9, y: layout.spot(b).y - 6, s: 1 }), 150, 34);
    }
  }

  return {
    begin() { races(); },
    popped(point) {
      pops++;
      audience.snap(point, 130);
      if (racing) return;
      for (const c of chicks.all) if (c.state === 'free' && kit.near(c.sprite, point, 130)) chicks.jump(c, 70);
    },
    async end() {
      over = true;
      await until(kit, () => sheets.length === LAYERS.length && !racing);
    },
    // The sledge races through the picture and the chicks fly up onto Dumpling's back.
    async pyramid() {
      let k = 0;
      const from = { x: sledge.sprite.x, y: sledge.sprite.y }; // where it came to rest
      const at = () => ({ x: lerp(from.x, stage.view.x + stage.view.w + 260, k), y: lerp(from.y, layout.place().finish.y + 8, Math.min(1, k * 3)) });
      sledge.follow(() => ({ ...at(), rot: 0, scale: SLEDGE }));
      sounds.wheee();
      const jobs = chicks.all.map(async (c, i) => {
        c.where = () => seat(at(), i);
        await until(kit, () => at().x > pony.at.x - 200 + i * 34);
        await chicks.rescue(c);
      });
      kit.tween(1100, q => { k = q; }, 'linear').then(() => sledge.off());
      await Promise.all(jobs);
    },
  };
}
