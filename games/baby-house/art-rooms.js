// Who lives behind the windows in the end. A floor's window is x -145…145, y -92…-18.
import { at, box, clipped, cut, dots, each, fill, line } from './shapes.js';

export function roomArt(kit, friends) {
  const { color, mix, art } = kit;
  const { sun, tangerine, coral, berry, grape, ocean, lagoon, leaf, lime, cocoa, sand, stone, snow, ink } = color;
  const { mrsSlug, babySlug, hat, jumper } = friends;
  const PASTELS = [berry.light, leaf.light, ocean.light];

  const wallpaper = i => { const row = Math.floor(i / 12); return [-140 + (i % 12) * 26 + (row % 2) * 13, -86 + row * 24]; };
  const papered = (tone, dot) => fill('M-150 -96H150V-10H-150Z', tone) + dots(36, wallpaper, dot, 6.4);
  const boards = tone => fill('M-150 -26H150V-10H-150Z', tone);
  const resident = (cls, x, y, markup, more = {}) => at(x, y, `<g class="who ${cls}">${markup}</g>`, more);

  const table = () => fill('M-34 -4H34V4H-34Z', sand.base) + fill('M-34 0H34V4H-34Z', sand.shade) + line('M-22 4V28M22 4V28', sand.shade, 6);
  const teapot = () => line('M12 -10C22 -14 24 -20 30 -20M-12 -16C-24 -18 -24 -4 -12 -6', coral.shade, 4.5) + cut('M-14 0C-18 -14 -10 -20 0 -20C10 -20 18 -14 14 0Z', coral, { dx: 3, dy: 3 }) + `<circle cy="-22" r="3.5" fill="${sun.base}"/>`;
  const teacup = tone => cut('M-7 -10H7L5 0H-5Z', tone, { dx: 2, dy: 1 }) + line('M7 -8C13 -8 12 -2 6 -3', tone.shade, 2.5);

  function armchair(slug = true) {
    const chair = { base: grape.light, shade: grape.base };
    return papered(mix(coral.light, '#ffffff', 0.55), coral.light) + boards(cocoa.light) +
      // hat stand, lamp, picture
      line('M-112 -26V-66', cocoa.shade, 5) + at(-105, -34, slug ? hat() : '', { scale: 0.56 }) +
      line('M104 -26V-64', cocoa.shade, 5) + fill('M88 -60H120L112 -84H96Z', sun.base) + `<circle cx="104" cy="-58" r="26" fill="${sun.light}" opacity=".5"/>` +
      fill(box(44, -84, 30, 24, 4), sand.shade) + fill(box(47, -81, 24, 18, 2), '#ffffff') + at(59, -72, art.heart(6, berry.base)) +
      cut('M-46 -20V-60C-46 -82 32 -82 32 -60V-20Z', chair, { dx: 5, dy: 5 }) +
      (slug ? resident('sitter', 0, -24, at(-2, -34, mrsSlug({ withCase: false, hatOn: false }), { scale: 0.32, rot: -10 })) : '') +
      cut(box(-56, -46, 22, 30, 9), chair, { dx: 4, dy: 5 }) + cut(box(24, -46, 22, 30, 9), chair, { dx: 4, dy: 5 }) + cut(box(-40, -32, 70, 16, 6), chair, { dx: 3, dy: 5 }) +
      cut(box(54, -34, 28, 18, 7), berry, { dx: 3, dy: 5 });
  }

  function bath(slugs = true) {
    const foam = (x, y, r) => `<circle cx="${x + 2}" cy="${y + 2}" r="${r}" fill="${snow.shade}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
    return fill('M-150 -96H150V-10H-150Z', mix(lagoon.light, '#ffffff', 0.35)) + line(each(12, i => `M${-140 + i * 26} -96V-26`) + each(3, i => `M-150 ${-84 + i * 22}H150`), '#ffffff', 2.5, 'opacity=".7"') + boards(ocean.light) +
      line('M108 -26V-74C108 -86 88 -86 88 -76', stone.shade, 6) + line('M-128 -78H-88', cocoa.light, 5) + cut('M-124 -78H-92V-38H-124Z', coral, { dx: 5, dy: 0, inner: fill('M-130 -54H-88V-46H-130Z', '#ffffff') }) +
      (slugs ? resident('soak', -30, -49, babySlug(PASTELS[0]), { scale: 0.86 }) + resident('soak', 30, -47, babySlug(PASTELS[1], { hat: true }), { scale: 0.8 }) : '') +
      cut('M-78 -54H78C78 -30 68 -20 48 -20H-48C-68 -20 -78 -30 -78 -54Z', { base: '#ffffff', shade: snow.shade }, { dx: 6, dy: 5 }) + fill(box(-84, -58, 168, 9, 4.5), berry.light) +
      `<g class="foam">${foam(-58, -60, 11) + foam(-42, -64, 9) + foam(-6, -61, 12) + foam(10, -66, 9) + foam(54, -61, 12) + foam(66, -58, 8)}</g>` + fill(box(-58, -22, 12, 8, 3), sun.shade) + fill(box(46, -22, 12, 8, 3), sun.shade);
  }

  function bed(slugs = true) {
    return papered(mix(ocean.light, '#ffffff', 0.45), '#ffffff') + boards(cocoa.light) +
      cut('M-104 -16V-58Q-104 -66 -96 -66H-90V-16ZM104 -16V-48Q104 -56 96 -56H90V-16Z', cocoa, { dx: 3, dy: 2 }) +
      (slugs ? resident('jumper1', -32, -36, babySlug(PASTELS[2]), { scale: 0.8 }) + resident('jumper2', 40, -36, babySlug(PASTELS[0], { hat: true }), { scale: 0.76 }) : '') +
      fill(box(-90, -34, 180, 16, 5), snow.shade) + cut(box(-86, -46, 36, 16, 7), { base: '#ffffff', shade: snow.shade }, { dx: 3, dy: 3 }) +
      clipped(box(-42, -40, 134, 24, 6), each(6, i => fill(`M${-42 + i * 23} -42h23v13h-23Z`, [sun, coral, leaf, tangerine, lagoon, berry][i].base) + fill(`M${-42 + i * 23} -29h23v14h-23Z`, [leaf, tangerine, berry, ocean, sun, grape][i].base)) + fill('M-50 -22H100V-10H-50Z', ink.base, 'opacity=".12"'));
  }

  // The party sits on the ceiling. y grows towards the floor, so everything here is turned round.
  function teaParty(slugs = true) {
    return papered(mix(lime.light, '#ffffff', 0.35), lime.base) + boards(cocoa.light) + fill('M-150 -96H150V-88H-150Z', mix(lime.base, leaf.base, 0.4)) +
      `<g class="party" transform="translate(0 -90) scale(1 -1)">${at(0, -30, table())}${at(-2, -34, teapot())}${at(-24, -34, teacup(ocean))}${at(24, -34, teacup(berry))}` +
      (slugs ? resident('guest1', -62, 0, babySlug(PASTELS[1]), { scale: 0.8 }) + resident('guest2', 62, 0, babySlug(PASTELS[2], { hat: true }), { scale: 0.76 }) : '') + '</g>' +
      line('M-116 -40C-118 -56 -128 -58 -132 -64M-116 -40C-116 -58 -114 -62 -114 -72M-116 -40C-114 -56 -106 -56 -100 -64', leaf.base, 6) + cut('M-130 -42H-102L-106 -20H-126Z', tangerine, { dx: 4, dy: 3 });
  }

  const attic = (slug = true) => fill('M-60 -100H60V0H-60Z', mix(sun.light, '#ffffff', 0.3)) + fill(each(5, i => `M${-60 + i * 26} -100h13v100h-13Z`), sun.light) +
    (slug ? resident('tiny', 0, -12, babySlug(lime.light), { scale: 0.92 }) : '');

  // For the long dog, his jumper passes through every room on its way up.
  const passage = i => `<g class="who knit">${jumper(-62, -112, 124, 116, 7)}</g>` + (i % 2 ? at(-70, -46, `<ellipse rx="16" ry="10" fill="${tangerine.light}"/>`) : '');
  const ROOMS = [armchair, bath, bed, teaParty];
  const room = (i, dog) => (dog ? ROOMS[i - 1](false) + passage(i) : ROOMS[i - 1](true));

  // Behind the front door, 150 x 140 around (0, -70).
  const hall = () => fill('M-90 -150H90V10H-90Z', mix(sun.light, '#ffffff', 0.25)) + fill(each(7, i => `M${-86 + i * 26} -150h13V10h-13Z`), sun.light) +
    fill('M-90 -16H90V10H-90Z', tangerine.light) + each(4, i => fill(`M${-4 + i * 16} ${-16 - i * 17}H90V${2 - i * 17}H${-4 + i * 16}Z`, cocoa.light) + fill(`M${-4 + i * 16} ${-16 - i * 17}H90V${-11 - i * 17}H${-4 + i * 16}Z`, coral.base)) +
    line('M0 -150V-122', cocoa.base, 3) + `<circle cy="-114" r="24" fill="#ffffff" opacity=".45"/>` + cut('M-14 -110C-14 -126 14 -126 14 -110Z', coral, { dx: 3, dy: 3 }) + `<circle cy="-109" r="6" fill="#fff"/>`;

  return { room, attic, hall };
}
