// The house as one sprite: its walls, its floors, what it wears, and which part a finger is on.
import { FACE_TOP, FLOOR, EYE_X, floorMid, houseArt } from './art-house.js';
import { line } from './shapes.js';
import { createPuppet, createRig } from './rig.js';

const FLOOR_NOTES = ['C4', 'E4', 'G4', 'C5'];
export const ATTIC_NOTE = 'E5';
export const noteOf = i => FLOOR_NOTES[i - 1] || ATTIC_NOTE;

export function createHouse(g, set, gadgetOrder) {
  const { kit, view } = g;
  const { color } = kit;
  const art = houseArt(kit, set);
  const curl = `<g class="hair" transform="translate(142 -166)">${line(null, color.stone.light, 17, 'class="smoke" transform="translate(3 4)"')}${line(null, '#ffffff', 15, 'class="smoke"')}</g>`;

  const sprite = g.stage.add(
    '<g class="body"><g class="floors"></g><g class="walls"></g><g class="roof"></g>' +
    '<g class="behindFace"></g><g class="face"></g><g class="worn"></g><g class="marks"></g></g><g class="mats"></g>');
  const one = sel => sprite.find(sel);
  one('.walls').innerHTML = art.base();
  one('.roof').innerHTML = curl + art.roof();
  one('.face').innerHTML = art.eye(-1) + art.eye(1) + art.cheek(-1) + art.cheek(1) + art.mouth();
  one('.mats').innerHTML = art.mat();

  const rig = createRig(kit, createPuppet(sprite.el));
  const floors = [];
  const house = { sprite, rig, art, set, n: 0, roofLift: 0, hiccupLift: 0, roofTilt: 0, floors };

  const height = () => floors.reduce((sum, f) => sum + f.open * FLOOR, 0);
  Object.defineProperty(house, 'roofY', { get: () => FACE_TOP - height() - house.roofLift });
  Object.defineProperty(house, 'attic', { get: () => house.roofY - 52 });

  // Adds markup to one of the groups and returns its element.
  house.add = (where, markup) => {
    const parent = one(where);
    parent.insertAdjacentHTML('beforeend', markup);
    return parent.lastElementChild;
  };
  house.one = one;

  function stack() {
    let y = FACE_TOP;
    for (const f of floors) {
      const { x, y: sag } = f.fx;
      f.el.setAttribute('transform', `translate(0 ${y.toFixed(1)}) scale(${(1 + x).toFixed(4)} ${Math.max(0.001, f.open * (1 + sag)).toFixed(4)})`);
      y -= FLOOR * f.open;
    }
    one('.roof').setAttribute('transform', `translate(0 ${(y - house.roofLift - house.hiccupLift).toFixed(1)}) rotate(${house.roofTilt.toFixed(2)})`);
  }
  stack();

  // One more floor, folded up like a paper concertina. unfold() opens it.
  house.addFloor = () => {
    const i = ++house.n;
    const kind = gadgetOrder[i - 1];
    const el = house.add('.floors', `<g>${art.floor(i)}<g class="gadget" transform="translate(-262 -55) scale(0)">${g.streetArt.gadgets[kind]()}</g></g>`);
    const f = { i, kind, el, open: 0, fx: { x: 0, y: 0 }, gadget: el.querySelector('.gadget'), spring: 0 };
    floors.push(f);
    return f;
  };
  house.unfold = async f => {
    house.roofLift = 60;
    kit.tween(650, k => { f.open = Math.max(0, k); }, 'elastic');
    await kit.wait(380);
    await kit.tween(190, k => { house.roofLift = 60 * (1 - k); }, 'in');
    kit.sfx('click', { vol: 0.8, pitch: 0.6 });
    kit.sfx('thud', { vol: 0.35, pitch: 1.5 });
    kit.tween(420, k => { house.roofTilt = Math.sin(k * 14) * 2.4 * (1 - k); }, 'linear');
    kit.tween(420, k => f.gadget.setAttribute('transform', `translate(-262 -55) scale(${Math.max(0, k)})`), 'elastic');
    kit.sfx('pop', { pitch: 1.2 });
  };
  house.wobble = i => {
    const f = floors[i - 1];
    if (!f) return;
    kit.tween(420, k => { const a = Math.sin(k * 15) * (1 - k) * 0.06; f.fx.x = a; f.fx.y = -a; }, 'linear');
  };

  house.hiccup = () => kit.tween(420, k => {
    house.hiccupLift = Math.abs(Math.sin(2 * Math.PI * k)) * 26 * (1 - k);
    house.roofTilt = Math.sin(k * 14) * 1.6 * (1 - k);
  }, 'linear');
  house.jump = height => {
    kit.tween(360, k => { rig.hop = Math.sin(Math.PI * k) * height; }, 'linear').then(() => { kit.sfx('thud', { vol: 0.5 }); rig.squash(); });
  };

  // --- glass: by day a reflection, at night the dark room behind it ---
  house.glass = (i, { shine, dark }, ms = 500) => {
    const box = i > house.n ? one('.roof') : floors[i - 1].el;
    const glide = (el, to) => {
      if (!el || to === undefined) return;
      const from = Number(el.getAttribute('opacity') ?? 1);
      kit.tween(ms, k => el.setAttribute('opacity', (from + (to - from) * k).toFixed(3)), 'linear');
    };
    glide(box.querySelector('.glass'), shine);
    glide(box.querySelector('.dark'), dark);
  };
  house.flashWindow = i => {
    if (!floors[i - 1]) return;
    const glow = floors[i - 1].el.querySelector('.glass');
    glow.insertAdjacentHTML('beforeend', `<rect x="-150" y="-96" width="300" height="90" fill="${color.sun.light}"/>`);
    const lit = glow.lastElementChild;
    kit.after(200, () => lit.remove());
  };

  // --- somebody at home ---
  house.furnish = (rooms, dog) => {
    floors.forEach((f, i) => { f.el.querySelector('.room').innerHTML = rooms.room(i + 1, dog); });
    one('.room.attic').innerHTML = rooms.attic(!dog);
    one('.hall').innerHTML = rooms.hall();
    sprite.findAll('.who').forEach(el => { el.style.display = 'none'; });
  };
  const roomBox = i => (i > house.n ? one('.room.attic') : floors[i - 1].el);
  house.residents = i => [...roomBox(i).querySelectorAll('.who')];
  house.windowMid = i => (i > house.n ? house.attic : floorMid(i));

  // --- cold ---
  house.chill = (to, ms = 500) => {
    const all = sprite.findAll('.chill');
    const from = Number(all[0].getAttribute('opacity') || 0);
    kit.tween(ms, k => all.forEach(el => el.setAttribute('opacity', (from + (to - from) * k).toFixed(3))), 'linear');
  };

  // --- which part is under the finger? ---
  house.partAt = pt => {
    const p = view.local(pt);
    if (p.y > -2) return { part: 'mat' };
    if (p.y < house.roofY + 8) return { part: Math.hypot(p.x, p.y - house.attic) < 62 ? 'attic' : 'roof' };
    if (p.y < FACE_TOP) {
      const i = Math.max(1, Math.min(house.n, Math.ceil((FACE_TOP - p.y) / FLOOR)));
      return { part: p.x < -204 ? 'gadget' : 'floor', i };
    }
    if (Math.hypot(Math.abs(p.x) - EYE_X, p.y + 218) < 76) return { part: 'eye', side: Math.sign(p.x) };
    if (Math.abs(p.x) < 80 && p.y > -150) return { part: 'door' };
    return { part: 'wall' };
  };

  // Where a point of the house is while its body leans, squats, squashes or shivers.
  house.onBody = (x, y) => {
    const { lean, wide, tall, shake, hop } = rig.now;
    const a = lean * Math.PI / 180;
    const [px, py] = [x * wide, y * tall];
    return { x: px * Math.cos(a) - py * Math.sin(a) + shake, y: px * Math.sin(a) + py * Math.cos(a) - hop };
  };
  house.gadgetPoint = i => view.P(-262, floorMid(i));
  house.frame = (dt, t) => {
    const { x, y, S } = view.now;
    sprite.set({ x, y, scale: S });
    stack();
    rig.frame(dt, t);
  };
  return house;
}
