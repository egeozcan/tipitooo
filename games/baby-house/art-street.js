// The street around the baby house. Everything in `street` is quiet paper: mixed with the morning sky.
import { at, box, clipped, cut, each, fill, line } from './shapes.js';

export function streetArt({ color, mix, art }) {
  const { sun, tangerine, coral, berry, grape, ocean, lagoon, leaf, cocoa, sand, stone, snow, ink } = color;
  const HAZE = '#D9EEF3';
  const quiet = (c, k = 0.5) => ({ base: mix(c.base, HAZE, k), shade: mix(c.shade, HAZE, k), light: mix(c.light, HAZE, k * 0.8) });

  // --- sky, in stage units; cross-faded by weather.js ---
  const SKIES = {
    morning: [sun.light, mix(lagoon.light, '#ffffff', 0.35)],
    snow: [stone.light, snow.shade],
    noon: [ocean.light, mix(ocean.light, '#ffffff', 0.85)],
    sunset: [mix(berry.light, grape.light, 0.35), tangerine.light],
    storm: [grape.shade, ink.light],
    evening: [mix(ocean.shade, ink.base, 0.45), grape.light],
  };
  const skyDefs = () => Object.entries(SKIES).map(([name, [top, bottom]]) =>
    `<linearGradient id="baby-house-sky-${name}" x2="0" y2="1"><stop offset=".33" stop-color="${name === 'morning' ? bottom : top}"/><stop offset=".62" stop-color="${name === 'morning' ? top : bottom}"/></linearGradient>`).join('') +
    `<pattern id="baby-house-cobbles" width="132" height="84" patternUnits="userSpaceOnUse">${fill('M0 0H132V84H0Z', '#B9B6CC')}` +
    [[4, 4, 56], [68, 4, 60], [-28, 46, 58], [38, 46, 54], [100, 46, 60]].map(([x, y, w]) => fill(box(x, y, w, 34, 15), '#A7A4BE', 'transform="translate(2 4)"') + fill(box(x, y, w, 33, 15), '#CBC9DB') + fill(box(x + 8, y + 5, w - 26, 7, 3.5), '#DAD8E7')).join('') + '</pattern>' +
    `<radialGradient id="baby-house-warm"><stop stop-color="${sun.light}" stop-opacity=".85"/><stop offset=".45" stop-color="${sun.base}" stop-opacity=".35"/><stop offset="1" stop-color="${sun.base}" stop-opacity="0"/></radialGradient>`;
  const skies = () => Object.keys(SKIES).map(name => `<rect class="sky sky-${name}" x="-1500" y="-1500" width="4200" height="4200" fill="url(#baby-house-sky-${name})" opacity="${name === 'morning' ? 1 : 0}"/>`).join('');
  const stars = () => each(16, i => {
    const [x, y] = [(-420 + i * 137) % 2000 - 60, -40 + ((i * 97) % 330)];
    return `<circle cx="${x}" cy="${y}" r="${4 + (i % 3) * 2}" fill="#fff" opacity="${0.6 + (i % 2) * 0.4}"/>`;
  });
  const sunDisc = () => `<circle r="86" fill="${sun.light}" opacity=".45"/><circle r="62" fill="${sun.base}"/><circle cx="-6" cy="-7" r="55" fill="${mix(sun.base, sun.light, 0.6)}"/>`;
  const moon = () => cut('M18 -60A62 62 0 1 0 58 28A50 50 0 0 1 18 -60Z', { base: sand.light, shade: sand.base }, { dx: 6, dy: 5 });

  // --- a grandmother: ground at y 0, 340 wide, 760 to the eaves, her face at y -580 ---
  function granny(side) {
    const c = side < 0 ? quiet(grape, 0.68) : quiet(leaf, 0.66);
    const roof = side < 0 ? quiet(ocean, 0.5) : quiet(cocoa, 0.45);
    const trim = quiet(snow, 0.3);
    const dark = mix(ink.light, HAZE, 0.42);
    const eye = x => `<circle cx="${x}" cy="-592" r="47" fill="#F6FBFD"/><circle class="grannyPupil" cx="${x}" cy="-586" r="17" fill="${mix(ink.base, HAZE, 0.25)}"/><circle cx="${x - 6}" cy="-593" r="5.5" fill="#fff"/>` +
      `<clipPath id="baby-house-granny${side}${x}"><circle cx="${x}" cy="-592" r="47"/></clipPath><g clip-path="url(#baby-house-granny${side}${x})"><path class="grannyLid" d="M${x - 50} -680H${x + 50}V-606H${x - 50}Z" fill="${roof.base}"/></g>`;
    const windowPane = (x, y) => fill(box(x - 52, y - 46, 104, 92, 12), c.shade) + fill(box(x - 44, y - 38, 88, 76, 8), mix(ocean.light, HAZE, 0.55)) + line(`M${x} ${y - 38}V${y + 38}M${x - 44} ${y}H${x + 44}`, trim.base, 5);
    return `<g class="granny ${side < 0 ? 'grannyL' : 'grannyR'}">` +
      // Her bun and her chimney
      cut('M-34 -900A34 34 0 1 1 34 -900A34 34 0 1 1 -34 -900Z', roof, { dx: 7, dy: 8 }) +
      cut('M-168 0L-172 -768H172L168 0Z', { base: c.base, shade: c.shade }, { dx: 26, dy: 0, inner: fill('M-160 -750C-90 -760 -20 -752 0 -744C-90 -730 -146 -690 -152 -600C-168 -650 -172 -720 -160 -750Z', c.light, 'opacity=".7"') +
        fill([[-140, -660], [104, -500], [-150, -210], [96, -170], [-20, -430]].map(([x, y]) => box(x, y, 38, 15, 6)).join(''), c.shade, 'opacity=".45"') }) +
      cut('M-198 -742C-208 -770 -190 -782 -170 -796C-120 -850 -60 -884 0 -884C60 -884 120 -850 170 -796C190 -782 208 -770 198 -742C120 -756 -120 -756 -198 -742Z', roof, { dx: 10, dy: 12, inner: line(each(3, r => each(9, i => `M${-210 + i * 50 + (r % 2) * 25} ${-850 + r * 34}q2 18 25 18t25 -18`)), roof.shade, 5, 'opacity=".45"') }) +
      eye(-68) + eye(68) +
      `<g class="specs">${line('M-20 -592Q0 -606 20 -592', dark, 9)}<circle cx="-68" cy="-592" r="52" fill="none" stroke="${dark}" stroke-width="9"/><circle cx="68" cy="-592" r="52" fill="none" stroke="${dark}" stroke-width="9"/></g>` +
      `<ellipse cx="-104" cy="-522" rx="26" ry="16" fill="${mix(coral.light, HAZE, 0.3)}" opacity=".7"/><ellipse cx="104" cy="-522" rx="26" ry="16" fill="${mix(coral.light, HAZE, 0.3)}" opacity=".7"/>` +
      `<g class="grannyMouth">${line('M-34 -512Q0 -486 34 -512', dark, 9)}</g><ellipse class="grannyOoh" cx="0" cy="-496" rx="17" ry="21" fill="${dark}" display="none"/>` +
      windowPane(-78, -372) + windowPane(78, -372) +
      fill(box(-172, -20, 344, 24, 6), c.shade) + '</g>';
  }
  // Somebody at home, as flat quiet shapes in a warm window.
  function roomGlow(x, y, who) {
    const shade = mix(tangerine.shade, cocoa.base, 0.4);
    const people = {
      knit: `<circle cx="6" cy="-6" r="13"/><circle cx="8" cy="-22" r="7"/><path d="M-18 40C-20 14 -8 8 6 8C22 8 30 18 30 40Z"/><path d="M-30 16L-4 26M-28 30L0 18" stroke="${shade}" stroke-width="4"/><circle cx="-26" cy="32" r="8"/>`,
      cat: '<path d="M-14 40C-20 14 -8 4 0 2C-4 -4 -4 -12 -4 -22L4 -14H14L22 -22C24 -8 20 0 16 4C28 14 26 32 24 40Z"/><path d="M-14 38C-34 38 -34 16 -26 10" fill="none" stroke-width="6" stroke="' + shade + '"/>',
      dance: '<circle cx="-18" cy="-8" r="10"/><circle cx="18" cy="-4" r="9"/><path d="M-30 40L-22 4H-14L-8 40ZM8 40L14 8H22L30 40Z"/><path d="M-16 10L0 -4L16 12M-20 10L-34 -4M22 14L36 0" fill="none" stroke-width="6" stroke="' + shade + '"/>',
      supper: '<circle cx="0" cy="-6" r="12"/><path d="M-20 40C-20 16 -10 10 0 10C10 10 20 16 20 40Z"/><path d="M-40 28H40V34H-40Z"/>',
    };
    return at(x, y, fill(box(-44, -38, 88, 76, 8), sun.light) + clipped(box(-44, -38, 88, 76, 8), `<g class="homebody" fill="${shade}" stroke-linecap="round">${people[who]}</g>`));
  }

  // Drawn on top of the evening haze, in the same place as her window panes, so that they really shine.
  const eveningWindows = side => [-78, 78].map((x, i) => `<rect x="${x - 58}" y="-424" width="116" height="104" rx="22" fill="${sun.base}" opacity=".28"/>` +
    roomGlow(x, -372, (side < 0 ? ['knit', 'cat'] : ['dance', 'supper'])[i])).join('');

  const roofline = (y, tone, seed) => {
    let d = 'M-3000 0';
    for (let x = -3000, i = seed; x < 3000; i++) {
      const w = 190 + ((i * 67) % 120), h = y + ((i * 53) % 170);
      d += (i % 3 === 0) ? `V${-h}H${x + w}` : `V${-h}L${x + w / 2} ${-h - 90}L${x + w} ${-h}`;
      x += w;
    }
    return fill(`${d}V0Z`, tone);
  };
  // Local house units, the ground at y 0.
  const street = () => roofline(430, mix(HAZE, '#ffffff', 0.35), 1) + roofline(250, mix(HAZE, stone.light, 0.45), 5) +
    `<g class="grannies"><g class="spotL">${granny(-1)}</g><g class="spotR">${granny(1)}</g></g>` +
    fill('M-3000 -16H3000V3000H-3000Z', '#E3DFE9') + fill('M-3000 -16H3000V-6H-3000Z', '#CFC9DB') +
    each(44, i => line(`M${-3000 + i * 140 + 20} -4L${-3000 + i * 140 - 8} 60`, '#CFC9DB', 4)) +
    fill('M-3000 60H3000V74H-3000Z', '#F2EFF5') + fill('M-3000 74H3000V92H-3000Z', '#AFAAC4') +
    fill('M-3000 92H3000V3000H-3000Z', 'url(#baby-house-cobbles)') +
    fill('M-3000 92H3000V112C1000 122 -1000 122 -3000 112Z', ink.base, 'opacity=".08"');

  // --- the cart: its bed is 400 x 90 around 0,0. The things stand between back and front, so they can sink into it ---
  const wood = { base: cocoa.light, shade: cocoa.base };
  function wheel(x) {
    return `<g class="wheel" transform="translate(${x} 46)"><circle r="42" fill="${cocoa.shade}"/><circle r="33" fill="${tangerine.light}"/>${each(4, i => `<path d="M0 -36V36" stroke="${cocoa.shade}" stroke-width="7" transform="rotate(${i * 45})"/>`)}<circle r="13" fill="${cocoa.shade}"/><circle cx="-3" cy="-3" r="6" fill="${sun.base}"/></g>`;
  }
  const cartBack = () => art.shadow(215, 18, 84) + line('M196 -8C224 -14 236 -44 262 -52', cocoa.base, 13) + `<circle cx="264" cy="-53" r="10" fill="${coral.base}"/>` +
    fill(box(-196, -56, 392, 40, 10), cocoa.shade);
  const cartFront = () => cut('M-202 -44H202L190 34Q188 45 176 45H-176Q-188 45 -190 34Z', wood, { dx: 8, dy: 10, inner: line('M-210 -14H210M-210 16H210', cocoa.base, 4, 'opacity=".6"') + [-150, 0, 150].map(x => fill(`M${x - 9} -50H${x + 9}V50H${x - 9}Z`, cocoa.base, 'opacity=".35"')).join('') + fill('M-196 -40H120V-33H-196Z', mix(cocoa.light, '#ffffff', 0.4), 'opacity=".8"') }) +
    at(0, 6, art.heart(17, coral.base)) + wheel(-118) + wheel(118) +
    `<g class="bell" transform="translate(-206 -52)">${cut('M-15 14C-15 -14 -9 -20 0 -20C9 -20 15 -14 15 14Z', sun, { dx: 4, dy: 3 })}<circle cx="0" cy="17" r="5.5" fill="${sun.shade}"/></g>`;
  // --- the bench with its street lamp; the seat is at y -8, the ground at y 62 ---
  const plank = { base: leaf.base, shade: leaf.shade };
  const bench = () => art.shadow(135, 15, 64) +
    line('M112 62V-262', ink.light, 13) + line('M109 62V-262', mix(ink.light, stone.base, 0.5), 5) + fill(box(92, 48, 40, 16, 6), ink.light) +
    cut('M88 -262H136L128 -316H96Z', { base: mix(ink.light, stone.light, 0.45), shade: ink.light }, { dx: 7, dy: 0 }) + `<path class="lampGlass" d="M94 -266H130L124 -310H100Z" fill="${mix(ocean.light, '#ffffff', 0.55)}"/>` +
    cut('M84 -312H140L124 -334Q112 -342 100 -334Z', { base: ink.light, shade: ink.base }, { dx: 4, dy: 4 }) + `<circle cx="112" cy="-343" r="7" fill="${ink.light}"/>` +
    line('M-84 -58V62M80 -58V62', ink.light, 11) +
    cut(box(-106, -72, 212, 22, 9), plank, { dx: 4, dy: 7 }) + cut(box(-106, -43, 212, 22, 9), plank, { dx: 4, dy: 7 });
  const benchSeat = () => cut(box(-112, -12, 224, 24, 9), plank, { dx: 4, dy: 8 }) + line('M-92 14V62M88 14V62', ink.light, 11);

  // --- what grows out of the left wall. 0,0 is where things touch it, the wall is at x 58 ---
  const gadgets = {
    awning: () => `<g class="trick">${line('M58 36L-44 20', ink.light, 7)}<g class="cloth">` +
      clipped('M60 -34C20 -26 -30 -10 -58 6V24Q-46 36 -34 22Q-22 34 -10 18Q2 30 14 12Q26 26 38 8Q50 20 60 4Z', each(7, i => fill(`M${-66 + i * 19} -50h19.5v100h-19.5Z`, i % 2 ? snow.base : coral.base)) + fill('M-70 14C-20 6 20 -8 70 -16V60H-70Z', ink.base, 'opacity=".14"')) + '</g></g>',
    laundry: () => line('M58 -26H-56M58 -44V-8', cocoa.base, 8) + `<circle cx="-56" cy="-26" r="8" fill="${sun.base}"/>` + `<g class="trick" style="transform-origin:0 -24px"><g class="bloomers">` +
      cut('M-44 -22H40C44 -8 46 16 42 30C38 40 14 40 10 32C6 22 2 6 -2 2C-6 6 -10 22 -14 32C-18 40 -42 40 -46 30C-50 16 -48 -8 -44 -22Z', { base: '#ffffff', shade: snow.shade }, { dx: 6, dy: 5, inner: [[-32, -4], [-18, 12], [-36, 20], [14, 0], [30, 14], [18, 24], [4, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${berry.light}"/>`).join('') }) +
      line('M-46 32Q-38 40 -30 33T-14 32M10 32Q18 40 26 33T42 30', berry.base, 5) + fill(box(-38, -34, 8, 18, 3), tangerine.base) + fill(box(26, -34, 8, 18, 3), tangerine.base) + '</g></g>',
    trumpets: () => `<g class="trick">${[[-34, -10, -26], [22, -12, 20], [-6, -4, -4]].map(([x, y, r], i) => at(x, y, line('M0 34V8', leaf.base, 7) + cut('M-6 12C-6 -4 -12 -16 -26 -24C-14 -32 14 -32 26 -24C12 -16 6 -4 6 12Z', [sun, tangerine, berry][i], { dx: 4, dy: 3 }) + `<ellipse cx="0" cy="-25" rx="20" ry="7" fill="${[sun, tangerine, berry][i].shade}"/>`, { rot: r })).join('')}</g>` +
      each(4, i => at(-44 + i * 26, 22, fill('M0 6C-14 -2 -12 -16 0 -22C12 -16 14 -2 0 6Z', i % 2 ? leaf.light : leaf.base), { rot: -24 + i * 16 })) + cut('M-56 16H58V44Q58 50 50 50H-44Q-52 50 -53 42Z', { base: lagoon.base, shade: lagoon.shade }, { dx: 4, dy: 8 }),
    pigeon: () => cut(box(-60, 26, 120, 14, 6), { base: cocoa.light, shade: cocoa.base }, { dx: 3, dy: 5 }) + line('M56 60L20 40', cocoa.base, 8) + `<g class="trick" style="transform-origin:0px 26px">` +
      fill('M40 20L62 6L60 26Z', stone.shade) + cut('M-40 0C-44 -26 -18 -34 -8 -22C0 -14 20 -18 38 0C48 12 36 28 14 28H-16C-34 28 -40 16 -40 0Z', { base: stone.base, shade: stone.shade }, { dx: 5, dy: 6, inner: fill('M-50 2C-40 14 -24 14 -14 4L-14 -6L-50 -6Z', lagoon.base, 'opacity=".75"') }) +
      cut('M-6 6C8 -6 32 2 42 16C24 26 0 24 -6 6Z', { base: stone.light, shade: stone.base }, { dx: 3, dy: 4 }) + fill('M-40 -12L-56 -6L-39 -3Z', tangerine.base) +
      `<g class="napping">${line('M-32 -15Q-26 -9 -20 -15', ink.base, 4)}</g><g class="peeking" display="none"><circle cx="-26" cy="-15" r="8.5" fill="#fff"/><circle cx="-28" cy="-15" r="5" fill="${ink.base}"/></g></g>`,
  };

  // --- weather ---
  const flake = i => `<g class="bit">${i % 3 ? `<circle r="${7 + (i % 4) * 2.5}" fill="#fff"/>` : line('M0 -13V13M-11 -6.5L11 6.5M-11 6.5L11 -6.5', '#ffffff', 5)}</g>`;
  const blownLeaf = i => `<g class="bit">${cut('M-20 0C-12 -16 10 -16 22 0C10 14 -12 14 -20 0Z', [tangerine, coral, sun][i % 3], { dx: 2, dy: 4 })}${line('M-26 0H10', cocoa.base, 3)}</g>`;
  const grumble = () => { const d = 'M-150 40C-196 40 -196 -20 -146 -26C-150 -80 -80 -100 -46 -66C-20 -112 70 -104 82 -46C140 -60 170 0 136 30C120 46 -120 48 -150 40Z'; return `<g class="grumble">${cut(d, { base: mix(ink.light, grape.light, 0.45), shade: ink.light }, { dx: 8, dy: 14 })}<path class="cloudGlow" d="${d}" fill="${sun.light}" opacity="0"/>${line('M-62 -2Q-46 -12 -30 0M58 -2Q42 -12 26 0', ink.base, 7)}${line('M-58 10Q-46 20 -34 10M54 10Q42 20 30 10', ink.base, 7)}${line('M-18 26Q-11 19 -4 26T10 26T18 25', ink.base, 7)}</g>`; };
  const ball = () => cut('M-34 0A34 34 0 1 1 34 0A34 34 0 1 1 -34 0Z', coral, { dx: 6, dy: 7, inner: fill('M-40 -9C-20 -18 20 -18 40 -9V9C20 0 -20 0 -40 9Z', sun.base) + `<circle cx="0" cy="-28" r="9" fill="#fff"/>` });
  const heart = () => art.heart(20, berry.base);

  return { eveningWindows, skyDefs, skies, stars, sunDisc, moon, street, cartBack, cartFront, bench, benchSeat, gadgets, flake, blownLeaf, grumble, ball, heart };
}
