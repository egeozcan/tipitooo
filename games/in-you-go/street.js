// The street behind the dolls: sky and rim, houses, lamp, falling snow. All of it answers to a touch.
import { SKIES, flake } from './art-parts.js';
import { gapSvg, glowSvg, housePlan, noteSvg, paintChip, pipPrint, skyTop, sliverSvg, streetBack, woodRim } from './art-street.js';

const FLAKES = 24;
const ASLEEP = 0.55; // sky and rim stay quiet until somebody bumps into them

export function makeStreet(world) {
  const { kit, layout, sound, day } = world, { stage } = kit;
  const colours = SKIES[day.sky];
  const gap = stage.add('', { layer: 'back', opacity: 0 });
  const sky = stage.add('', { layer: 'back', opacity: ASLEEP });
  const glow = stage.add('', { layer: 'back', opacity: 0 });
  const snow = stage.add('', { layer: 'back' });
  const drops = Array.from({ length: FLAKES }, () => ({ u: kit.rand(), v: kit.rand(), r: kit.rand(5, 12), fall: kit.rand(0.045, 0.08), sway: kit.rand(0, 6) }));
  const lit = new Set(), bare = new Set();
  let tenant = null; // who is behind the front of the guests' house right now
  let lampOff = false, marked = false, lift = 0, hop = 0, gone = false, awake = false, back = null, prints = [];

  function build() {
    if (gone) return;
    back = stage.background(streetBack(kit, layout, day.sky));
    const rim = layout.rim(), mark = layout.mark();
    sky.art(`<g class="top">${skyTop(kit, rim, colours, stage.portrait, 'sky', stage.view.y + 95, mark)}${woodRim(kit, rim)}<g class="mark" transform="translate(${mark.x} ${mark.y}) scale(${mark.scale.toFixed(3)})">${marked ? pipPrint(kit, colours) : ''}</g></g>`);
    gap.art(lift ? gapSvg(kit, rim) : '');
    glow.art(lift ? glowSvg(rim, kit.pos(760, 900)) : '');
    snow.art(drops.map(d => `<circle r="${d.r.toFixed(1)}" fill="#fff" opacity=".9"/>`).join(''));
    snow.dots = snow.findAll('circle');
    lampOff = !lampOff; toggleLamp();
    housePlan(stage.portrait).forEach(h => window_(h.id)); bare.forEach(i => cap(i)?.setAttribute('opacity', 0));
    drawPrints();
    if (tenant) showTenant();
  }
  const houseAt = id => back.querySelector(`.house[data-id="${id}"]`);
  const planOf = id => housePlan(stage.portrait).find(h => h.id === id);
  // The tenant stands in a frame of his own, measured from the eaves, so he moves along when the screen turns.
  const guests = () => planOf(kit.pos(3, 2));
  function showTenant() {
    const h = guests();
    houseAt(h.id).insertAdjacentHTML('beforebegin', `<g transform="translate(${h.x} ${h.y - h.h})"></g>`);
    houseAt(h.id).previousElementSibling.append(tenant.el);
  }
  const cap = i => houseAt(i)?.querySelector('.cap');
  // The guests' house is another one when the screen is turned, and its light goes with the guests.
  const key = i => (i === guests().id ? 'guests' : i);
  const window_ = i => houseAt(i)?.querySelectorAll('.win').forEach(w => w.setAttribute('fill', lit.has(key(i)) ? '#FFC83D' : '#FCE3A6'));
  const drawPrints = () => { back.querySelector('.prints').innerHTML = prints.map(p => `<g transform="translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})"><ellipse cx="-9" rx="9" ry="6" fill="#CBD9EE"/><ellipse cx="11" cy="-12" rx="9" ry="6" fill="#CBD9EE"/></g>`).join(''); };
  function toggleLamp() {
    lampOff = !lampOff;
    back.querySelector('.glow').setAttribute('opacity', lampOff ? 0 : 0.45);
    back.querySelector('.lamp').setAttribute('fill', lampOff ? '#C9CDE4' : '#FCE3A6');
  }

  // Everybody's flakes: loose ones that fall off the rim, off a roof, out of a top.
  function loose(x, y, n = 3, spread = 90, make = () => flake(kit.rand(12, 20))) {
    for (let i = 0; i < n; i++) {
      const s = stage.add(make(), { x: x + kit.rand(-spread, spread), y: y + kit.rand(-12, 12), scale: 0.4, rot: kit.rand(0, 60) });
      s.el.setAttribute('pointer-events', 'none');
      s.to({ scale: 1 }, 160);
      s.to({ x: s.x + kit.rand(-60, 60), rot: s.rot + kit.rand(-90, 90) }, 1300, 'linear');
      s.to({ y: s.y + kit.rand(150, 260) }, 1300, 'in');
      kit.after(850, () => s.to({ opacity: 0 }, 420).then(() => s.remove()));
    }
  }

  const street = {
    // The rim hops down and up; *tok*. The sky answers every knock like this, from the first one on.
    // The more there is inside Auntie Pom, the more it lifts: with two in her, a line of light shows under it.
    tok(x = layout.rim().mid, light = 0) {
      sound.skyTok();
      if (light && !lift) {
        gap.art(sliverSvg(layout.rim()));
        gap.to({ opacity: 1 }, 60);
        kit.after(560, () => { if (!lift) gap.to({ opacity: 0 }, 60); });
        sky.to({ opacity: 0.8 }, 120).then(() => { if (!awake) sky.to({ opacity: ASLEEP }, 600); });
      }
      kit.tween(light ? 620 : 240, k => { hop = Math.sin(Math.PI * k) * (light ? -light : 12); }, light ? 'out' : 'linear');
      loose(x, layout.rimY(x) + 34, 3, 130);
    },
    wake(ms = 200) { awake = true; sky.to({ opacity: 1 }, ms); },
    mark() {
      marked = true;
      const m = layout.mark();
      sky.find('.mark').innerHTML = pipPrint(kit, colours);
      loose(m.x, m.y + 30, 8, 70, () => paintChip(colours));
    },
    // Look, there! The print jumps out once and glitters.
    glint() {
      const m = layout.mark(), s = m.scale;
      kit.sparkle(m.x, m.y - 75 * s, { color: kit.color.sun.light, n: 12 });
      kit.sfx('sparkle', { vol: 0.35 });
      kit.tween(520, k => { const at = layout.mark(); sky.find('.mark')?.setAttribute('transform', `translate(${at.x} ${at.y}) scale(${(at.scale * (1 + 0.16 * Math.sin(Math.PI * k))).toFixed(3)})`); }, 'linear');
    },
    // The sky stays open a crack, and warm light falls on the whole street.
    async open(ms = 500) {
      lift = 0.01;
      const rim = layout.rim();
      gap.art(gapSvg(kit, rim));
      glow.art(glowSvg(rim, kit.pos(760, 900)));
      gap.to({ opacity: 1 }, 160);
      glow.to({ opacity: 1 }, ms);
      await kit.tween(ms, k => { lift = Math.max(0.01, k); }, 'back');
    },
    loose,
    // The guests' house is a doll, too: somebody comes out from under its roof, and somebody can go in.
    house: {
      get id() { return guests().id; },
      // The middle of the eaves. Whoever is inside has his x and y measured from there.
      eaves() { const h = guests(); return { x: h.x, y: h.y - h.h }; },
      get floor() { return guests().h; },
      enter(d, y) { tenant = d; d.indoors = true; d.set({ x: 0, y }); showTenant(); },
      leave(d) {
        const at = street.house.eaves();
        tenant = null;
        d.indoors = false;
        d.set({ x: at.x + d.p.x, y: at.y + d.p.y });
        world.streetEl.append(d.el);
      },
      empty() { tenant.el.remove(); tenant = null; },
      roof(height, ms = 520) {
        kit.tween(ms, k => houseAt(guests().id).querySelector('.roof').setAttribute('transform', `translate(0 ${(-Math.sqrt(Math.sin(Math.PI * k)) * height).toFixed(1)}) rotate(${(Math.sin(Math.PI * k) * 5).toFixed(1)} 0 ${-guests().h})`), 'linear');
      },
      light() { lit.add('guests'); window_(guests().id); },
    },
    note(x, y, c, size = 1.4) {
      const s = stage.add(noteSvg(c), { x, y, scale: 0, rot: kit.rand(-14, 14) });
      s.el.setAttribute('pointer-events', 'none');
      s.to({ scale: size }, 260, 'back');
      s.to({ y: y - 130, x: x + kit.rand(-30, 30) }, 1500, 'out');
      kit.after(900, () => s.to({ opacity: 0 }, 500).then(() => s.remove()));
    },
    // Whatever is touched behind the dolls does something.
    touch(p) {
      const lamp = layout.lamp();
      if (p.y < layout.rimY(p.x) + 24) return street.tok(p.x);
      if (Math.hypot(p.x - lamp.x, p.y - lamp.y + 350) < 85) { kit.sfx('click'); return toggleLamp(); }
      const man = layout.snowman();
      if (man && Math.hypot(p.x - man.x, p.y - man.y + 85) < 95) return popHead();
      const plan = housePlan(stage.portrait);
      for (const h of plan.reverse()) {
        const i = h.id, u = p.x - h.x, v = h.y - p.y;
        if (Math.abs(u) > h.w * 0.6 || v < 40 || v > h.h + h.w * 0.5) continue;
        if (v > h.h - 12 && !bare.has(i)) return dump(i, h);
        lit.has(key(i)) ? lit.delete(key(i)) : lit.add(key(i));
        window_(i);
        return kit.note(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][i % 6], { type: 'marimba', ms: 220, vol: 0.4 });
      }
      if (p.y > layout.horizon()) {
        prints = [...prints, p].slice(-14);
        drawPrints();
        kit.puff(p.x, p.y, { n: 4 });
        return sound.crunch();
      }
      kit.puff(p.x, p.y, { n: 4 });
      sound.tok(1.2, 0.5);
    },
    // Snow off a roof; it is back after a while. Used by touches and by whoever falls off a roof.
    dump,
    close() { gone = true; [gap, sky, glow, snow].forEach(s => s.remove()); },
  };
  // The snowman in front is one of them, too: off comes his head.
  let popping = false;
  function popHead() {
    if (popping) return sound.tok(1.2, 0.5);
    popping = true;
    sound.pop(0.95, 0.7);
    sound.squeak(0.8, 0.5, 160);
    kit.tween(620, k => back.querySelector('.snowhead')?.setAttribute('transform', `translate(0 ${(-Math.sin(Math.PI * k) * 54).toFixed(1)}) rotate(${(Math.sin(Math.PI * 2 * k) * 14).toFixed(1)} 0 -120)`), 'linear')
      .then(() => { popping = false; sound.flump(); const m = layout.snowman(); if (m) kit.puff(m.x, m.y - 98, { n: 5 }); });
  }
  function dump(i, h = planOf(i)) {
    sound.flump();
    const c = cap(i);
    if (!c || bare.has(i)) return;
    bare.add(i);
    c.setAttribute('opacity', 0);
    for (let n = 0; n < 5; n++) {
      const x = h.x + (n - 2) * h.w * 0.22;
      const s = stage.add(kit.art.cloud(90 + (n % 2) * 40, '#fff', '#E1EAF7'), { layer: 'back', x, y: h.y - h.h - 20 });
      s.to({ y: h.y + 6, scale: 0.7 }, 420 + n * 40, 'in').then(() => { kit.puff(x, h.y, { n: 4 }); s.to({ opacity: 0 }, 260).then(() => s.remove()); });
    }
    kit.after(9000, () => { bare.delete(i); if (!gone) kit.tween(900, k => cap(i)?.setAttribute('opacity', k), 'linear'); });
  }

  kit.onLayout(build);
  kit.frame((dt, t) => {
    if (gone) return;
    const up = lift * layout.crack(), mid = layout.rim().mid;
    sky.find('.top').setAttribute('transform', `translate(0 ${(hop - up).toFixed(1)}) rotate(${(-2 * lift).toFixed(2)} ${mid} 0)`);
    const { x, w } = stage.view, low = kit.pos(860, 1240);
    drops.forEach((d, i) => {
      d.v += (d.fall * dt) / 1000;
      const px = x + d.u * w + Math.sin(t / 900 + d.sway) * 14, top = layout.rimY(px) + 30;
      if (d.v > 1) { d.v = 0; d.u = kit.rand(); }
      snow.dots[i].setAttribute('cx', px.toFixed(1));
      snow.dots[i].setAttribute('cy', (top + d.v * (low - top)).toFixed(1));
    });
  });
  return street;
}
