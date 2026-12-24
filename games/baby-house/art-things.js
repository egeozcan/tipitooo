// Everything the child can hand to the house. Each is drawn centred, about 120 units across.
import { at, box, cut, each, fill, line } from './shapes.js';

export function thingArt({ color, mix, art }) {
  const { sun, tangerine, coral, berry, grape, ocean, lagoon, leaf, lime, cocoa, sand, stone, snow, ink } = color;
  const glint = (d, opacity = 0.7) => fill(d, '#fff', `opacity="${opacity}"`);

  // --- hungry ---
  function bottle(milk = 1) {
    const glass = 'M-22 -28C-36 -22 -38 -10 -38 0V44Q-38 62 -20 62H20Q38 62 38 44V0C38 -10 36 -22 22 -28Z';
    const top = 50 - 66 * milk;
    const wave = `M-50 ${top}Q-25 ${top - 7} 0 ${top}T50 ${top}V80H-50Z`;
    return cut(glass, { base: mix(lagoon.light, '#ffffff', 0.55), shade: lagoon.light }, { inner:
      (milk > 0 ? `<g class="milk">${fill(wave, '#ffffff')}${fill('M24 -40C30 0 26 40 6 62H50V-40Z', snow.shade)}</g>` : '') +
      each(3, i => line(`M14 ${2 + i * 17}H30`, lagoon.shade, 4, 'opacity=".55"')) +
      glint('M-28 -2C-30 -12 -24 -18 -19 -20C-22 -8 -22 20 -20 40C-28 40 -29 20 -28 -2Z', 0.9) }) +
      cut('M-9 -56C-9 -66 -13 -68 -11 -78C-8 -88 8 -88 11 -78C13 -68 9 -66 10 -60C22 -58 26 -50 26 -44H-26C-26 -50 -22 -58 -9 -56Z', tangerine, { dx: 5, dy: 3 }) +
      cut(box(-31, -46, 62, 21, 8), coral, { dx: 4, dy: 5, inner: each(6, i => line(`M${-22 + i * 10} -42V-30`, coral.shade, 2.5, 'opacity=".5"')) });
  }

  // --- the one toy that is always there ---
  function duck() {
    const body = 'M-60 4C-64 -10 -56 -20 -44 -10C-34 -2 -22 -2 -10 -8C-22 -26 -12 -60 20 -60C50 -60 58 -28 42 -10C60 4 62 28 50 42C38 56 -22 58 -40 46C-56 36 -60 20 -60 4Z';
    return cut('M44 -40C54 -50 72 -46 74 -38C76 -32 68 -30 70 -26C70 -18 54 -16 42 -22Z', tangerine, { dx: 3, dy: 6 }) +
      cut(body, sun, { dx: 7, dy: 9, inner: fill('M-6 -44C0 -54 12 -57 22 -55C10 -50 2 -42 0 -32C-6 -34 -8 -40 -6 -44Z', sun.light) }) +
      cut('M-34 12C-24 -2 0 -2 14 8C16 26 2 38 -16 36C-28 34 -36 24 -34 12Z', { base: mix(sun.base, sun.light, 0.5), shade: sun.shade }, { dx: 4, dy: 6 }) +
      line('M-20 20C-14 26 -6 27 2 24', sun.shade, 4) +
      art.eyes(24, -36, 0, 7.5, { look: [0.6, 0] }) + `<ellipse cx="14" cy="-22" rx="8" ry="5.5" fill="${coral.base}" opacity=".45"/>`;
  }

  // --- cold ---
  function scarf() {
    const tail = (x, y, rot) => at(x, y,
      each(5, i => line(`M${-17 + i * 8.5} 40V58`, i % 2 ? snow.shade : coral.base, 6)) +
      cut(box(-22, -34, 44, 78, 7), coral, { dx: 5, dy: 0, inner: each(3, i => fill(`M-30 ${-22 + i * 24}H30V${-11 + i * 24}H-30Z`, snow.base)) + fill('M12 -40H30V60H12Z', coral.shade, 'opacity=".35"') }), { rot });
    const ring = 'M-62 -26C-62 -54 -30 -62 2 -62C38 -62 62 -52 62 -28C62 -4 34 6 0 6C-36 6 -62 0 -62 -26Z';
    return tail(24, 16, -12) + tail(-12, 18, 10) +
      cut(ring, coral, { dx: 5, dy: 10, inner:
        each(7, i => fill(`M${-70 + i * 22} -70L${-58 + i * 22} -70L${-64 + i * 24} 10L${-78 + i * 24} 10Z`, snow.base)) }) +
      fill('M-36 -34C-34 -48 -14 -50 4 -50C24 -50 38 -46 38 -34C34 -24 20 -22 0 -22C-20 -22 -34 -24 -36 -34Z', coral.shade) +
      fill('M-36 -34C-34 -48 -14 -50 4 -50C24 -50 38 -46 38 -34C22 -42 -16 -44 -36 -34Z', mix(coral.shade, ink.base, 0.35));
  }
  function hat() {
    const dome = 'M-48 26C-54 -30 -26 -46 0 -46C28 -46 54 -30 48 26Z';
    return `<g class="bobble">${cut(art.leafy(21, 9), snow, { dx: 5, dy: 6 }).replace(/^/, '<g transform="translate(0 -52)">')}</g></g>` +
      cut(dome, lagoon, { inner:
        fill('M-70 -8L-52 -22L-35 -8L-17 -22L0 -8L17 -22L35 -8L52 -22L70 -8V8L52 -6L35 8L17 -6L0 8L-17 -6L-35 8L-52 -6L-70 8Z', sun.base) +
        fill('M-38 -8C-38 -28 -24 -38 -12 -40C-22 -28 -26 -18 -26 -8Z', lagoon.light, 'opacity=".7"') }) +
      cut(box(-58, 20, 116, 34, 16), lagoon, { dx: 5, dy: 7, inner: each(9, i => line(`M${-48 + i * 12} 26V48`, lagoon.shade, 4, 'opacity=".55"')) });
  }

  // --- sore ---
  const plasterStrip = cut(box(-62, -22, 124, 44, 22), { base: tangerine.light, shade: mix(tangerine.light, tangerine.shade, 0.45) }, { dx: 5, dy: 6, inner:
    each(3, i => `<circle cx="-46" cy="${-10 + i * 10}" r="2.6" fill="${tangerine.shade}" opacity=".6"/><circle cx="-36" cy="${-5 + i * 10}" r="2.6" fill="${tangerine.shade}" opacity=".6"/><circle cx="46" cy="${-10 + i * 10}" r="2.6" fill="${tangerine.shade}" opacity=".6"/><circle cx="36" cy="${-15 + i * 10}" r="2.6" fill="${tangerine.shade}" opacity=".6"/>`) }) +
    cut(box(-26, -20, 52, 40, 9), { base: sand.light, shade: sand.base }, { dx: 3, dy: 4 });
  const plaster = () => at(0, 0, plasterStrip, { rot: 38 }) + at(0, 0, plasterStrip, { rot: -38 }) + art.star(17, berry.base, berry.shade);

  function cloth() {
    const fold = 'M-58 -18C-60 -34 -46 -36 -34 -34C-10 -30 20 -38 44 -34C58 -32 62 -22 58 -10C54 8 62 26 56 36C46 44 -40 46 -52 38C-62 30 -54 6 -58 -18Z';
    const drip = (x, y, r) => fill(`M${x} ${y - r * 1.9}C${x + r * 0.4} ${y - r} ${x + r} ${y - r * 0.5} ${x + r} ${y + r * 0.1}A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.1}C${x - r} ${y - r * 0.5} ${x - r * 0.4} ${y - r} ${x} ${y - r * 1.9}Z`, ocean.light);
    return cut(fold, { base: lagoon.light, shade: lagoon.base }, { inner:
        fill('M-70 8C-30 0 30 16 70 6V18C30 28 -30 12 -70 20Z', '#fff', 'opacity=".85"') +
        fill('M-70 27C-30 19 30 35 70 25V33C30 43 -30 27 -70 35Z', '#fff', 'opacity=".85"') +
        line('M-54 -8C-20 -16 24 -8 56 -14', lagoon.shade, 4, 'opacity=".5"') }) +
      drip(-30, 58, 8) + drip(6, 64, 10) + drip(38, 56, 7) +
      at(-2, -34, cut(box(-25, -25, 50, 48, 12), { base: mix(ocean.light, '#ffffff', 0.62), shade: ocean.light }, { dx: 6, dy: 7, inner:
        glint('M-18 -16C-14 -21 -4 -21 2 -20L-14 2C-20 -2 -20 -10 -18 -16Z', 0.95) }) + line('M6 6L14 -4', '#ffffff', 4), { rot: -14 });
  }

  // --- sleepy ---
  function pillow() {
    const d = 'M-58 -34C-68 -50 -52 -54 -44 -46C-16 -40 18 -40 44 -46C54 -54 68 -48 58 -34C50 -12 50 14 58 34C68 48 54 54 44 46C18 40 -16 40 -44 46C-54 54 -68 48 -58 34C-50 14 -50 -12 -58 -34Z';
    return cut(d, { base: mix(grape.light, '#ffffff', 0.45), shade: grape.light }, { dx: 8, dy: 9, inner:
        [[-26, -20], [18, -24], [-4, 2], [32, 6], [-32, 20], [10, 26]].map(([x, y], i) => at(x, y, art.star(6.5, '#ffffff', '#ffffff'), { rot: i * 17 })).join('') }) +
      line('M-46 -36C-36 -30 -30 -28 -24 -28M46 36C38 30 32 28 26 28M44 -36C38 -30 34 -28 30 -27', grape.base, 4, 'opacity=".45"') +
      fill('M-44 -32C-30 -34 -14 -33 -2 -33C-20 -28 -36 -24 -42 -12C-46 -18 -46 -26 -44 -32Z', '#fff', 'opacity=".75"');
  }
  const PATCHES = [coral, sun, leaf, ocean, tangerine, berry, lagoon, lime, grape];
  function quilt(cols, rows, size) {
    return each(rows, r => each(cols, c => {
      const patch = PATCHES[(r * 4 + c * 2 + (r % 2)) % PATCHES.length];
      const [x, y] = [(c - cols / 2) * size, (r - rows / 2) * size];
      const mark = (r + c) % 3;
      return fill(`M${x} ${y}h${size + 0.6}v${size + 0.6}h${-size - 0.6}Z`, patch.base) +
        (mark === 0 ? `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size * 0.2}" fill="${patch.light}"/>`
          : mark === 1 ? fill(`M${x} ${y}h${size}L${x} ${y + size}Z`, patch.light, 'opacity=".6"') : '');
    })) + each(cols - 1, c => line(`M${(c + 1 - cols / 2) * size} ${-rows * size / 2}V${rows * size / 2}`, '#ffffff', 2.5, 'stroke-dasharray="5 6" opacity=".8"')) +
      each(rows - 1, r => line(`M${-cols * size / 2} ${(r + 1 - rows / 2) * size}H${cols * size / 2}`, '#ffffff', 2.5, 'stroke-dasharray="5 6" opacity=".8"'));
  }
  function blanket() {
    const pile = 'M-58 -26C-60 -42 -46 -46 -30 -44C0 -40 28 -46 48 -42C62 -40 62 -28 58 -14C56 6 60 24 56 40C40 52 -38 52 -54 42C-62 26 -56 0 -58 -26Z';
    return cut(pile, { base: snow.base, shade: grape.shade }, { dx: 5, dy: 8, inner: at(0, 2, quilt(3, 3, 42)) +
        fill('M36 -60C44 -20 40 20 30 60H80V-60Z', ink.base, 'opacity=".16"') + fill('M-70 40C-20 50 30 50 70 36V60H-70Z', ink.base, 'opacity=".2"') }) +
      cut('M-58 -26C-60 -42 -46 -46 -30 -44C0 -40 28 -46 48 -42C62 -40 62 -28 58 -20C24 -10 -20 -24 -58 -14Z', { base: berry.light, shade: berry.base }, { dx: 3, dy: 5 });
  }

  // --- scared ---
  function lantern(lit = false) {
    const glass = lit ? { base: sun.light, shade: sun.base } : { base: mix(ink.light, ocean.light, 0.45), shade: ink.light };
    return line('M-22 -36C-24 -74 24 -74 22 -36', ink.light, 7) +
      cut(box(-34, -30, 68, 76, 18), glass, { dx: 7, dy: 6, inner:
        (lit ? fill('M0 -22C18 0 20 14 14 26C8 36 -8 36 -14 26C-20 14 -8 6 0 -22Z', tangerine.base) + fill('M0 2C8 12 9 20 5 26C2 30 -4 29 -6 25C-9 18 -3 12 0 2Z', '#fff') : fill('M-3 14H3V34H-3Z', ink.base) + fill('M-12 34H12V44H-12Z', snow.shade)) }) +
      glint('M-26 -16C-22 -22 -16 -22 -14 -20C-20 -4 -20 14 -18 34C-26 34 -28 4 -26 -16Z', lit ? 0.9 : 0.35) +
      cut('M-40 -26C-40 -42 -22 -50 0 -50C22 -50 40 -42 40 -26Z', coral, { dx: 5, dy: 5 }) +
      cut(box(-42, 40, 84, 20, 8), coral, { dx: 5, dy: 6 }) +
      line('M-34 -26V42M34 -26V42', coral.shade, 5);
  }
  function teddy() {
    const fur = { base: cocoa.light, shade: cocoa.base };
    const pale = { base: sand.light, shade: sand.base };
    const ear = x => cut(`M${x - 17} -56a17 17 0 1 0 34 0a17 17 0 1 0 -34 0Z`, fur, { dx: 3, dy: 4 }) + `<circle cx="${x}" cy="-55" r="8" fill="${berry.light}"/>`;
    const foot = x => cut(`M${x - 22} 58a22 20 0 1 0 44 0a22 20 0 1 0 -44 0Z`, fur, { dx: 4, dy: 4 }) + `<ellipse cx="${x}" cy="60" rx="11" ry="10" fill="${sand.light}"/>`;
    return cut('M-44 2C-62 6 -70 28 -58 36C-46 42 -34 26 -30 12Z', fur, { dx: 3, dy: 4 }) + cut('M44 2C62 6 70 28 58 36C46 42 34 26 30 12Z', fur, { dx: 5, dy: 4 }) +
      cut('M-42 28C-44 0 -24 -10 0 -10C24 -10 44 0 42 28C42 58 22 72 0 72C-22 72 -42 58 -42 28Z', fur, { inner: fill('M-24 32C-24 14 -14 6 -2 6C12 6 22 16 22 32C22 50 12 60 -2 60C-14 60 -24 50 -24 32Z', sand.light) }) +
      foot(-28) + foot(28) + ear(-32) + ear(32) +
      cut('M-44 -34C-44 -60 -24 -70 0 -70C24 -70 44 -60 44 -34C44 -12 24 -2 0 -2C-24 -2 -44 -12 -44 -34Z', fur, { inner: fill('M-34 -44C-30 -56 -18 -62 -6 -62C-18 -56 -26 -48 -28 -38C-34 -36 -35 -40 -34 -44Z', mix(cocoa.light, '#ffffff', 0.35)) }) +
      cut('M-20 -20C-20 -32 -10 -36 0 -36C10 -36 20 -32 20 -20C20 -10 10 -5 0 -5C-10 -5 -20 -10 -20 -20Z', pale, { dx: 3, dy: 3 }) +
      fill('M-8 -30C-8 -34 8 -34 8 -30C8 -25 3 -23 0 -23C-3 -23 -8 -25 -8 -30Z', ink.base) + line('M0 -23V-18M-6 -15C-4 -12 4 -12 6 -15', ink.base, 3) +
      art.eyes(0, -40, 44, 5.5) +
      cut('M-4 4C-20 -8 -30 -4 -28 8C-28 18 -16 16 -4 8ZM4 4C20 -8 30 -4 28 8C28 18 16 16 4 8Z', berry, { dx: 2, dy: 3 }) + `<circle cx="0" cy="5" r="6.5" fill="${berry.shade}"/>`;
  }

  // --- silly things ---
  function lolly() {
    const d = 'M-32 -30C-32 -54 -18 -66 0 -66C18 -66 32 -54 32 -30V14Q32 26 20 26H-20Q-32 26 -32 14Z';
    return cut(box(-9, 18, 18, 48, 8), sand, { dx: 4, dy: 3 }) +
      cut(d, coral, { dx: 0, dy: 0, inner:
        fill('M-40 -80H40V-28Q28 -20 14 -28T-14 -28T-40 -28Z', berry.base) + fill('M-40 -28Q-28 -36 -14 -28T14 -28T40 -28V0Q28 8 14 0T-14 0T-40 0Z', sun.base) + fill('M-40 0Q-28 -8 -14 0T14 0T40 0V40H-40Z', lagoon.base) +
        fill('M18 -70C24 -30 22 0 14 30H40V-70Z', ink.base, 'opacity=".18"') +
        line('M-10 -46V6M10 -46V6', '#fff', 6, 'opacity=".28"') }) +
      glint('M-24 -34C-24 -48 -16 -56 -9 -57C-16 -46 -17 -30 -17 -18C-23 -18 -25 -26 -24 -34Z', 0.75);
  }
  function drum() {
    const zig = `M-52 -14${each(6, i => `L${-43 + i * 17.4} ${i % 2 ? -10 : 34}`)}L52 -14`;
    const stick = (x, y, rot) => at(x, y, line('M0 0V-52', cocoa.light, 8) + cut('M-10 -56a10 11 0 1 0 20 0a10 11 0 1 0 -20 0Z', sand, { dx: 3, dy: 3 }), { rot });
    return cut('M-54 -20V32C-54 48 -28 58 0 58C28 58 54 48 54 32V-20Z', coral, { dx: 9, dy: 0, inner: line(zig, sun.light, 6) }) +
      cut('M-58 30C-40 48 40 48 58 30V42C40 62 -40 62 -58 42Z', ocean, { dx: 6, dy: 2 }) +
      cut('M-58 -26V-12C-40 6 40 6 58 -12V-26Z', ocean, { dx: 6, dy: 2 }) +
      `<ellipse cx="0" cy="-26" rx="58" ry="20" fill="${ocean.light}"/><ellipse cx="0" cy="-27" rx="49" ry="15" fill="${sand.light}"/>` + fill('M-46 -26C-36 -38 10 -42 34 -38C0 -36 -30 -32 -42 -20Z', '#ffffff', 'opacity=".8"') +
      stick(-14, -24, 48) + stick(10, -22, -40);
  }

  // --- what the baby has hidden in the attic ---
  const boot = () => cut('M-22 -42H14V-2C24 4 42 6 44 22V36H-24C-22 10 -20 -16 -22 -42Z', lime, { inner: fill('M-30 -44H20V-30H-30Z', leaf.base) }) + fill('M-26 32H46V38Q46 44 40 44H-20Q-26 44 -26 38Z', leaf.shade);
  const saucepan = () => line('M24 -4H54', ink.light, 11) + cut('M-40 -18H26V14C26 32 14 36 -7 36C-28 36 -40 32 -40 14Z', stone, { dx: 8, dy: 6 }) + fill('M-44 -24H30Q34 -24 34 -19T30 -14H-44Q-48 -14 -48 -19T-44 -24Z', stone.light) + glint('M-32 -8H-24V12C-24 18 -30 18 -32 12Z');
  const sock = () => cut('M-14 -42H16V2C16 10 30 12 34 20C38 34 26 40 10 38C-10 36 -16 24 -14 6Z', berry, { inner: each(3, i => fill(`M-30 ${-30 + i * 18}H40V${-22 + i * 18}H-30Z`, snow.base)) + fill('M14 16C20 14 40 18 40 40H8C6 30 8 20 14 16Z', sun.base) });
  const cup = () => line('M20 -14C44 -20 44 18 18 14', ocean.base, 9) + cut('M-32 -26H24L20 22Q18 34 6 34H-14Q-26 34 -28 22Z', ocean, { inner: `<circle cx="-16" cy="-4" r="6" fill="#fff"/><circle cx="6" cy="8" r="6" fill="#fff"/><circle cx="-12" cy="20" r="5" fill="#fff"/>` });
  const teaspoon = () => line('M0 -4V40', stone.base, 7) + cut('M-13 -24C-13 -40 13 -40 13 -24C13 -10 6 -4 0 -4C-6 -4 -13 -10 -13 -24Z', { base: stone.light, shade: stone.base }, { dx: 3, dy: 3 });

  // --- gifts as the house wears them ---
  function scarfWorn() {
    const band = 'M-222 -18C-110 -30 110 -30 222 -18Q230 0 222 20C110 34 -110 34 -222 20Q-230 0 -222 -18Z';
    // Knotted at the corner of the wall, so that the end never hangs in front of an eye.
    const tail = 'M184 8C196 2 226 2 234 10L250 110C234 119 206 119 194 112Z';
    return each(6, i => line(`M${200 + i * 9} 110L${203 + i * 9.4} 133`, i % 2 ? snow.shade : coral.base, 7)) +
      cut(tail, coral, { dx: 6, dy: 0, inner: each(4, i => fill(`M170 ${24 + i * 26}L270 ${20 + i * 26}V${33 + i * 26}L170 ${37 + i * 26}Z`, snow.base)) + fill('M230 0H270V130H242Z', coral.shade, 'opacity=".4"') }) +
      cut(band, coral, { dx: 4, dy: 9, inner: each(13, i => fill(`M${-226 + i * 36} -40H${-208 + i * 36}L${-214 + i * 36} 44H${-232 + i * 36}Z`, snow.base)) + fill('M-240 16C-110 28 110 28 240 16V40H-240Z', ink.base, 'opacity=".14"') }) +
      cut('M178 -22C194 -30 230 -30 242 -20C249 -2 247 18 238 29C222 36 196 36 182 28C174 12 174 -6 178 -22Z', coral, { dx: 5, dy: 6 });
  }
  const plasterWorn = () => at(0, 0, plaster(), { scale: 0.86 });
  function clothWorn() {
    const d = 'M-54 -20C-30 -30 30 -30 54 -20C60 -4 52 12 56 26C46 34 34 22 22 28C8 36 -8 26 -20 30C-34 36 -48 32 -56 24C-50 10 -60 -4 -54 -20Z';
    return cut(d, { base: lagoon.light, shade: lagoon.base }, { inner: fill('M-70 -8C-30 -18 30 -18 70 -8V2C30 -8 -30 -8 -70 2Z', '#fff', 'opacity=".85"') + fill('M-70 14C-30 4 30 4 70 14V22C30 12 -30 12 -70 22Z', '#fff', 'opacity=".85"') });
  }
  const pillowWorn = () => at(0, 0, pillow(), { rot: 90, sx: 1.15, sy: 0.9 });
  const blanketWorn = () => cut('M-124 -84C-60 -92 40 -92 118 -84C130 -50 122 30 128 78C100 92 60 74 30 86C0 96 -40 78 -70 88C-96 94 -118 88 -130 78C-122 30 -132 -40 -124 -84Z', { base: snow.base, shade: grape.shade }, { dx: 4, dy: 8, inner: at(0, 0, quilt(6, 4, 46)) + fill('M80 -100C92 -40 86 40 76 110H150V-100Z', ink.base, 'opacity=".14"') });
  const daisy = (r = 13) => each(7, i => `<ellipse cx="0" cy="${-r}" rx="${r * 0.44}" ry="${r * 0.7}" fill="#fff" transform="rotate(${i * 51.4})"/>`) + `<circle r="${r * 0.52}" fill="${sun.base}"/>`;
  const vase = () => line('M0 -44C-2 -62 4 -74 2 -84', leaf.base, 5) + fill('M1 -62C12 -74 20 -70 20 -66C18 -56 8 -56 1 -58Z', leaf.base) + at(2, -90, daisy(12)) + at(0, 0, bottleBody(), { scale: 0.62 });
  function bottleBody() {
    return cut('M-14 -66C-14 -50 -38 -40 -38 -18V-8Q-38 4 -26 4H26Q38 4 38 -8V-18C38 -40 14 -50 14 -66Z', { base: mix(lagoon.light, '#ffffff', 0.55), shade: lagoon.light }, { inner: fill('M-50 -22H50V20H-50Z', lagoon.light) + glint('M-28 -14C-30 -30 -18 -36 -14 -40C-18 -24 -20 -14 -19 -4C-27 -2 -28 -8 -28 -14Z') });
  }

  return {
    bottle, duck, scarf, hat, plaster, cloth, pillow, blanket, lantern, teddy, lolly, drum,
    boot, saucepan, sock, cup, teaspoon,
    scarfWorn, plasterWorn, clothWorn, pillowWorn, blanketWorn, vase, daisy,
  };
}
