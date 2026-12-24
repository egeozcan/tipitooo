// The scenery that answers when it is touched: sky, grass, rope, barn, tree and, in the finale, the hens' house.
import { appleSvg, backdrop, barnSvg, houseSvg, sceneryDefs, treeSvg } from './scenery.js';
import { distance, lerp } from './shapes.js';

const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
const DAISIES = 12;

export function createFarm(world) {
  const { kit, sound } = world;
  const { stage, color } = kit;
  stage.defs(sceneryDefs(kit));
  const catcher = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
  const quiet = sprite => {
    sprite.el.setAttribute('pointer-events', 'none');
    return sprite;
  };
  const barn = quiet(stage.add('', { layer: 'back' }));
  const tree = quiet(stage.add('', { layer: 'back' }));
  const house = quiet(stage.add('', { layer: 'back', x: 4000 }));
  const daisies = [];
  let housed = false;
  let apples = 6;

  function lay({ barn: b, tree: t, house: h }) {
    stage.background(backdrop(kit));
    barn.art(barnSvg(kit, b)).set({ x: b.x, y: b.y, rot: 0 });
    tree.art(treeSvg(kit, t)).set({ x: t.x, y: t.y, rot: 0 });
    tree.findAll('.apple').slice(apples).forEach(a => a.remove());
    house.art(houseSvg(kit, h));
    if (housed) house.set({ x: h.x, y: h.y });
    daisies.splice(0).forEach(d => d.remove());
  }

  // --- answers ---
  function touched(p) {
    world.glance(p);
    if (world.hush) return sound.tick();
    const rope = world.rope.nearest(p);
    if (rope.d < 42) return pluck(rope);
    if (housed && inHouse(p)) return knock();
    if (inBarn(p)) return openDoor();
    if (inTree(p)) return shiver();
    const { layout } = world;
    if (p.y < layout.barn.y - 30) return gust();
    daisy(p);
  }

  const inBarn = p => p.x < world.layout.barn.x + 14 && p.y > world.layout.barn.y - world.layout.barn.h - 60 && p.y < world.layout.barn.y + 20;
  const inTree = p => {
    const { x, y, crown, h } = world.layout.tree;
    return distance(p, { x: x + crown[0], y: y + crown[1] }) < 185 || (p.x > x - 16 && p.x < x + 110 && p.y > y - h && p.y < y + 20);
  };
  const inHouse = p => {
    const { x, y, w, h } = world.layout.house;
    return Math.abs(p.x - x) < w / 2 && p.y > y - h - 90 && p.y < y;
  };

  function pluck({ r, s }) {
    world.rope.pluck(r, s);
    kit.note(SCALE[Math.round(s * (SCALE.length - 1))], { type: 'pluck', vol: 0.5 });
    world.washing.gust(1.6);
  }

  function gust() {
    kit.sfx('whoosh', { vol: 0.3 });
    world.washing.gust(3.4);
    world.flock.hens.forEach(h => { if (h.mode === 'line') h.squash = 0.85; });
  }

  function openDoor() {
    kit.sfx('click');
    sound.creak(60);
    const door = barn.find('.top-door');
    const { doorAt, x, y } = world.layout.barn;
    for (let i = 0; i < 5; i++) strawBit(x + doorAt + kit.rand(-20, 20), y - 170);
    kit.tween(900, k => {
      const open = k < 0.2 ? k / 0.2 : k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
      door.setAttribute('transform', `skewY(${(-14 * open).toFixed(1)}) scale(${(1 - 0.72 * open).toFixed(3)} 1)`);
    }, 'linear').then(() => kit.sfx('click', { pitch: 0.7 }));
  }

  function strawBit(x, y) {
    const bit = quiet(stage.add(`<path d="M-16 2Q0-5 16 0" stroke="${color.sun.shade}" stroke-width="6" fill="none" stroke-linecap="round"/>`, { x, y, rot: kit.rand(0, 180) }));
    const vx = kit.rand(40, 240), vy = -kit.rand(120, 420);
    kit.tween(1000, k => bit.set({ x: x + vx * k, y: y + vy * k + 620 * k * k, rot: bit.rot + 6, opacity: Math.min(1, 3 - 3 * k) }), 'linear').then(() => bit.remove());
  }

  function shiver() {
    kit.sfx('rustle');
    const crown = tree.find('.crown');
    kit.tween(520, k => crown.setAttribute('transform', `rotate(${(4 * Math.sin(k * 26) * (1 - k)).toFixed(2)})`), 'linear');
    const { x, y, crown: c } = world.layout.tree;
    for (let i = 0; i < 4; i++) leaf(x + c[0] + kit.rand(-140, 60), y + c[1] + kit.rand(40, 130), i);
  }

  function leaf(x, y, i) {
    const l = quiet(stage.add(`<path d="M-14 8C-14-10 4-18 16-14C16 2 4 14-14 8Z" fill="${[color.leaf.base, color.lime.shade][i % 2]}"/>`, { x, y, layer: 'back' }));
    l.sway(40, 900 + i * 130);
    l.to({ x: x - kit.rand(20, 120), y: y + kit.rand(330, 460) }, 2200 + i * 150, 'linear').then(() => l.to({ opacity: 0 }, 300)).then(() => l.remove());
  }

  function daisy(p) {
    kit.sfx('pop', { pitch: kit.rand(0.9, 1.3) });
    const petals = Array.from({ length: 7 }, (_, i) => `<ellipse cy="-14" rx="7" ry="12" transform="rotate(${i * 51.4})"/>`).join('');
    const d = quiet(stage.add(`<path d="M0 0Q4-20 0-36" stroke="${color.leaf.shade}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M2-12Q18-22 24-12Q14-4 2-12Z" fill="${color.leaf.shade}"/>
      <g transform="translate(0 -40)"><g fill="#fff">${petals}</g><circle r="9" fill="${color.sun.base}"/></g>`, { x: p.x, y: p.y, scale: 0, layer: 'back' }));
    d.to({ scale: 1 }, 420, 'elastic').then(() => d.sway(6, 2400));
    daisies.push(d);
    if (daisies.length > DAISIES) {
      const old = daisies.shift();
      old.to({ scale: 0 }, 200).then(() => old.remove());
    }
  }

  function knock() {
    sound.bok({ pitch: 0.9, times: 2 });
    const roof = house.find('.roof');
    const { x, y, w, h } = world.layout.house;
    for (let i = 0; i < 5; i++) strawBit(x + kit.rand(-w / 2, w / 2), y - h);
    kit.tween(420, k => roof.setAttribute('transform', `translate(0 ${(-22 * Math.sin(Math.PI * k)).toFixed(1)})`), 'linear');
  }

  async function rollInHouse(ms = 900) {
    housed = true;
    const { x, y, from } = world.layout.house;
    const rattle = kit.every(110, () => kit.sfx('drum', { vol: 0.35, pitch: kit.rand(0.8, 1.2) }));
    await kit.tween(ms, k => {
      const place = world.layout.house;
      house.set({ x: lerp(from, place.x, k), y: place.y - 6 * Math.abs(Math.sin(k * 22)) });
      house.findAll('.wheel').forEach(wheel => wheel.setAttribute('transform', `rotate(${((x - from) * k * 1.2).toFixed(0)})`));
    }, 'out');
    rattle();
    house.set({ x: world.layout.house.x, y: world.layout.house.y || y });
    kit.sfx('thud', { vol: 0.5 });
  }

  function dropApples(n = 5) {
    const { x, y, crown, apples: floorAt } = world.layout.tree;
    tree.findAll('.apple').slice(0, n).forEach((a, i) => {
      apples--;
      const m = /translate\((-?\d+) (-?\d+)\)/.exec(a.getAttribute('transform'));
      const start = { x: x + crown[0] + Number(m[1]), y: y + crown[1] + Number(m[2]) };
      const [column, row] = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1]][i % 5];
      const floor = { x: floorAt.x + column * floorAt.step, y: floorAt.y - row * floorAt.step * 0.8 };
      a.remove();
      const apple = quiet(stage.add(appleSvg(kit), { ...start, layer: 'front' }));
      kit.after(i * 130, () => {
        apple.to({ y: floor.y }, 760, 'bounce');
        apple.to({ x: floor.x, rot: -260 }, 900);
        kit.after(280, () => kit.sfx('drum', { vol: 0.25, pitch: 1.3 }));
      });
    });
  }

  // The posts lean in when the rope is pulled.
  function step() {
    const { rope } = world;
    let pull = 0;
    for (let r = 0; r < rope.count; r++) {
      const tug = rope.held(r);
      if (tug) pull = Math.hypot(tug.x, tug.y);
    }
    const lean = Math.min(5, pull / 90) * 0.35;
    barn.set({ rot: lerp(barn.rot, lean * 0.3, 0.2) });
    tree.set({ rot: lerp(tree.rot, -lean, 0.2) });
  }

  kit.tap(catcher, p => { touched(p); });
  return { lay, step, rollInHouse, dropApples, openDoor, barn, house };
}
