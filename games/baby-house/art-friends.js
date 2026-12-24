// The neighbours: Mrs Slug and her babies, the snail postman, and the long dog.
// They all face left, towards the baby house. Moving parts carry a class.
import { at, box, cut, each, fill, line } from './shapes.js';

export function friendArt({ color, mix, art }) {
  const { sun, tangerine, coral, berry, grape, ocean, lagoon, cocoa, sand, snow, ink } = color;

  // One eye that blinks. The kit draws them in pairs.
  const eyeball = (r, [x, y] = [0, 0]) => `<g class="tp-eyes"><circle r="${r}" fill="#fff"/><g transform="translate(${x * r * 0.32} ${y * r * 0.32}) scale(${r / 10})"><circle r="6.6" fill="${ink.base}"/><circle cx="-2" cy="-2.4" r="2.2" fill="#fff"/></g></g>`;

  // An eye on a stalk, standing at x, y and looking up the stalk.
  const stalk = (cls, x, y, tone, { r = 13, length = 40, rot = 0, look = [-0.4, 0.1] } = {}) =>
    `<g transform="translate(${x} ${y})"><g class="stalk ${cls}" data-rot="${rot}" transform="rotate(${rot})">` +
    line(`M0 6V${-length}`, tone.shade, 12) + line(`M-1.5 6V${-length}`, tone.base, 9) +
    `<circle cy="${-length - r * 0.6}" r="${r + 2.5}" fill="${tone.shade}"/><g class="eyeball" transform="translate(0 ${-length - r * 0.6}) rotate(${-rot})">${eyeball(r, look)}</g></g></g>`;

  const SLUG = 'M74 88C66 78 48 74 38 50C28 24 36 -8 20 -34C8 -56 -38 -58 -48 -32C-56 -8 -42 2 -44 22C-48 46 -74 56 -76 80C-77 92 -68 95 -56 95H62C76 95 80 94 74 88Z';
  const FOOT = 'M-80 78C-66 74 -60 84 -48 78S-26 74 -14 79S8 84 20 78S46 74 56 80S70 82 80 84V100H-80Z';
  const suit = { base: cocoa.light, shade: cocoa.base };

  // Bottom middle at 0,0. The lid hinges at its right end.
  function suitcase() {
    return `<g class="case">${fill('M-33 -34H33V-4H-33Z', ink.base)}` +
      `<g class="peep" transform="translate(0 0)">${at(-9, -34, `<circle r="7.5" fill="#fff"/><circle cx="-1" r="4.4" fill="${ink.base}"/>`)}${at(10, -34, `<circle r="7.5" fill="#fff"/><circle cx="-1" r="4.4" fill="${ink.base}"/>`)}</g>` +
      cut(box(-36, -32, 72, 32, 8), suit, { dx: 5, dy: 6, inner: fill('M-36 -34H-18L-36 -14Z', sand.shade) + fill('M36 -2H16L36 -20Z', sand.shade) + art.heart(8, berry.base) .replace('<path ', '<path class="sticker" ').replace('scale(', 'translate(2 -14) scale(') }) +
      `<g class="caseLid">${line('M-12 -50C-12 -62 12 -62 12 -50', cocoa.shade, 6)}${cut(box(-37, -51, 74, 21, 8), suit, { dx: 5, dy: 5, inner: fill('M-40 -36H40V-28H-40Z', cocoa.shade, 'opacity=".45"') })}` +
      `${fill(box(-24, -36, 11, 12, 3), sun.base)}${fill(box(13, -36, 11, 12, 3), sun.base)}</g></g>`;
  }

  const hat = () => `<g class="slugHat"><g transform="translate(-14 -52) rotate(-4)">` +
    cut('M-22 0C-24 -22 -14 -30 0 -30C14 -30 24 -22 22 0Z', berry, { dx: 4, dy: 4 }) + fill('M-23 -10C-10 -5 10 -5 23 -10V0H-23Z', berry.shade) +
    cut('M-36 0C-36 -8 -16 -9 0 -9C16 -9 36 -8 36 0C36 8 16 9 0 9C-16 9 -36 8 -36 0Z', berry, { dx: 2, dy: 5 }) +
    at(14, -12, each(6, i => `<ellipse cy="-8" rx="4.4" ry="6" fill="#fff" transform="rotate(${i * 60})"/>`) + `<circle r="4.6" fill="${sun.base}"/>`) + '</g></g>';

  function slugBody(tone, foot) {
    return cut(SLUG, tone, { dx: 9, dy: 2, inner: fill(FOOT, foot.base) + fill('M-80 90H90V100H-80Z', foot.shade) +
      fill('M-40 -26C-40 -40 -26 -46 -12 -46C-24 -38 -28 -28 -28 -14C-36 -12 -40 -18 -40 -26Z', mix(tone.base, '#ffffff', 0.5)) +
      each(3, i => `<ellipse cx="${6 + i * 11}" cy="${6 + i * 22}" rx="${6 - i}" ry="${8 - i}" fill="${tone.shade}" opacity=".5"/>`) });
  }
  const faceBits = (mouth = 'M-46 -10C-40 -2 -30 -2 -25 -9') =>
    `<g class="slugMouth">${line(mouth, ink.base, 4)}</g><ellipse cx="-14" cy="-12" rx="8" ry="6" fill="${coral.base}" opacity=".4"/>`;

  // 150 x 190, the ground at y 95.
  function mrsSlug({ withCase = true, hatOn = true } = {}) {
    const tone = { base: sand.base, shade: sand.shade };
    return `<g class="slug">${stalk('stalkL', -38, -40, tone, { rot: -16, length: 36 })}${stalk('stalkR', 10, -42, tone, { rot: 14, length: 38 })}` +
      slugBody(tone, tangerine) + faceBits() + (hatOn ? hat() : '') + '</g>' + (withCase ? `<g class="lap" transform="translate(-34 82)">${suitcase()}</g>` : '');
  }

  // Seen from the front, the ground at y 0, 60 tall.
  function babySlug(tone = berry.light, { hat: hatted = false } = {}) {
    const c = { base: tone, shade: mix(tone, ink.light, 0.28) };
    const eye = x => `<circle cx="${x}" cy="-53" r="9.5" fill="${c.shade}"/><g transform="translate(${x} -53)">${eyeball(8.4)}</g>`;
    return `<g class="baby"><g class="babyStalks">${line('M-7 -34L-11 -50M7 -34L11 -50', c.base, 5.5)}${eye(-11)}${eye(11)}</g>` +
      cut('M-20 0C-28 -1 -28 -10 -20 -13C-19 -30 -14 -39 0 -39C14 -39 19 -30 20 -13C28 -10 28 -1 20 0Z', c, { dx: 4, dy: 3, inner: fill('M-14 -24C-12 -32 -6 -35 0 -35C-6 -30 -8 -24 -8 -18C-13 -17 -15 -20 -14 -24Z', '#fff', 'opacity=".6"') }) +
      `<ellipse cx="-12" cy="-17" rx="4.4" ry="3.2" fill="${coral.base}" opacity=".5"/><ellipse cx="12" cy="-17" rx="4.4" ry="3.2" fill="${coral.base}" opacity=".5"/>` +
      `<g class="shut">${line('M-5 -21Q0 -15 5 -21', ink.base, 2.8)}</g><g class="oh" display="none"><ellipse cx="0" cy="-17" rx="6" ry="7.5" fill="${ink.base}"/><ellipse cx="0" cy="-13" rx="3.6" ry="2.6" fill="${coral.base}"/></g>` +
      (hatted ? at(0, -40, cut('M-13 0C-13 -12 13 -12 13 0Z', sun, { dx: 2, dy: 2 }) + `<circle cy="-11" r="4" fill="${coral.base}"/>`) : '') + '</g>';
  }

  // The snail postman wears his own house. The ground at y 95.
  function postman() {
    const tone = { base: lagoon.base, shade: lagoon.shade };
    const shell = 'M-40 74C-62 40 -48 -26 16 -30C76 -32 98 26 78 72C74 82 -34 84 -40 74Z';
    return `<g class="slug">${stalk('stalkL', -46, -18, tone, { rot: -14, length: 34 })}${stalk('stalkR', -8, -22, tone, { rot: 10, length: 36 })}` +
      at(-12, 22, cut('M100 70C88 64 40 60 24 40C10 20 14 -4 2 -22C-8 -40 -40 -40 -48 -20C-54 -4 -44 6 -46 22C-50 40 -70 48 -72 62C-73 70 -66 73 -56 73H88C100 73 106 73 100 70Z', tone, { dx: 7, dy: 3, inner: fill('M-80 58C-66 54 -60 63 -48 58S-26 54 -14 59S8 63 20 58S46 54 56 60S90 60 110 64V80H-80Z', sun.base) +
        fill('M-40 -14C-40 -26 -28 -32 -16 -32C-26 -24 -28 -14 -28 -4C-36 -2 -40 -8 -40 -14Z', lagoon.light) })) +
      at(24, 0, `<g class="chimneyTiny">${cut('M34 -52H50V-20H34Z', cocoa, { dx: 5, dy: 0 })}</g>` +
        cut(shell, tangerine, { dx: 10, dy: 8, inner: line('M22 74C-28 74 -34 4 18 0C58 -2 64 50 28 52C6 52 4 26 20 24', tangerine.light, 9, 'opacity=".8"') }) +
        cut('M-46 -6C-36 -34 -8 -56 18 -56C44 -56 76 -30 84 -2C50 -16 -10 -18 -46 -6Z', coral, { dx: 4, dy: 6 }) +
        `<circle cx="54" cy="24" r="17" fill="${cocoa.base}"/><circle class="tinyWindow" cx="54" cy="24" r="12.5" fill="${ink.light}"/>${line('M54 12V36M42 24H66', cocoa.base, 3.5)}` +
        cut(box(-14, 34, 42, 26, 6), ocean, { dx: 4, dy: 4 }) + fill(box(-7, 40, 28, 6, 3), ink.base) + fill('M0 42L4 30H22L18 42Z', '#fff')) +
      `<g transform="translate(-10 28)">${faceBits('M-47 0C-41 7 -31 7 -27 0')}</g>` +
      `<g class="slugHat"><g transform="translate(-29 -12) rotate(-7)">${cut('M-26 -2C-32 -20 -20 -28 0 -28C20 -28 32 -20 26 -2Z', ocean, { dx: 4, dy: 4 })}${fill('M-26 -8C-10 -3 10 -3 26 -8V1H-26Z', ocean.shade)}${fill('M-30 6C-38 4 -38 -4 -26 -4H4C-4 6 -18 9 -30 6Z', ink.base)}${fill(box(-9, -22, 18, 12, 2), '#fff')}${line('M-8 -21L0 -15L8 -21', coral.base, 2.5)}</g></g></g>`;
  }
  const umbrella = () => line('M0 6V54C0 64 12 64 12 55', cocoa.base, 5) + cut('M-40 6C-38 -26 -18 -38 0 -38C18 -38 38 -26 40 6C34 -2 24 -2 19 5C13 -3 6 -3 0 5C-6 -3 -13 -3 -19 5C-24 -2 -34 -2 -40 6Z', berry, { dx: 5, dy: 4, inner: fill('M-14 -40C-22 -20 -20 0 -18 10L0 8C-2 -10 -4 -30 0 -40Z', berry.light, 'opacity=".7"') });

  // Two frightened eyes in the dark.
  const worriedEyes = () => [-1, 1].map(s => `<g class="spook ${s < 0 ? 'spookL' : 'spookR'}" transform="translate(${s * 23} 0)"><circle r="19" fill="${sun.shade}"/><circle r="17" fill="${sun.light}"/><circle class="spookPupil" cx="-3" cy="2" r="8" fill="${ink.base}"/><circle cx="-6" cy="-2" r="2.8" fill="#fff"/>` +
    `<path class="spookLid" d="M-22 -24H22V-24H-22Z" fill="${mix(ink.base, grape.shade, 0.3)}"/>${line(`M${-15} ${s < 0 ? -20 : -29}L15 ${s < 0 ? -29 : -20}`, sun.base, 5)}</g>`).join('');

  // --- the long dog ---
  const fur = { base: tangerine.light, shade: mix(tangerine.base, cocoa.light, 0.35) };
  const dogHead = () => `<g class="dogHead">` +
    `<g class="earL">${cut('M-28 -26C-52 -30 -60 0 -50 22C-42 32 -30 22 -26 4Z', { base: cocoa.light, shade: cocoa.base }, { dx: 4, dy: 4 })}</g><g class="earR">${cut('M28 -26C52 -30 60 0 50 22C42 32 30 22 26 4Z', { base: cocoa.light, shade: cocoa.base }, { dx: 4, dy: 4 })}</g>` +
    cut('M-32 -8C-32 -34 -16 -42 0 -42C16 -42 32 -34 32 -8C34 20 18 34 0 34C-18 34 -34 20 -32 -8Z', fur, { inner: fill('M-24 -16C-22 -30 -12 -35 -4 -36C-12 -28 -15 -20 -15 -10C-22 -8 -25 -10 -24 -16Z', '#fff', 'opacity=".5"') }) +
    cut('M-24 14C-24 0 -12 -4 0 -4C12 -4 24 0 24 14C24 28 12 34 0 34C-12 34 -24 28 -24 14Z', { base: snow.base, shade: snow.shade }, { dx: 3, dy: 4 }) +
    fill('M-11 2C-11 -5 11 -5 11 2C11 10 4 13 0 13C-4 13 -11 10 -11 2Z', ink.base) + `<ellipse cx="-4" cy="0" rx="3.4" ry="2" fill="#fff" opacity=".7"/>` + line('M0 13V19M-9 20C-6 26 0 24 0 19C0 24 6 26 9 20', ink.base, 3.2) +
    art.eyes(0, -14, 30, 6.5) + art.cheeks(0, 6, 54, 6) + '</g>';
  const KENNEL = { base: coral.base, shade: coral.shade };
  const kennel = () => `<g class="kennel">` +
    cut('M-50 44V-34L0 -66L50 -34V44Z', { base: sand.base, shade: sand.shade }, { dx: 10, dy: -2, inner: line('M-60 -8H60M-60 18H60', sand.shade, 3.5) }) +
    fill('M-39 45V-2C-39 -30 -20 -40 0 -40C20 -40 39 -30 39 -2V45Z', ink.base) +
    cut('M-66 -22C-74 -26 -72 -36 -66 -40L-6 -86Q0 -90 6 -86L66 -40C72 -36 74 -26 66 -22L58 -22L0 -62L-58 -22Z', KENNEL, { dx: 4, dy: 8 }) + '</g>';
  const jumper = (x, y, w, h, n) => cut(box(x, y, w, h, 10), ocean, { dx: 9, dy: 0, inner: fill(each(n, i => `M${x - 5} ${y + (i + 0.5) * (h / n)}h${w + 10}v${h / n / 2}h${-w - 10}Z`), sun.base) + fill(`M${x + w - 14} ${y}h20v${h}h-20Z`, ink.base, 'opacity=".12"') });

  // When he greets, kennel and head go up together on a neck that is as long as the rest of him. Folded away,
  // it is hidden behind his front.
  const ON_NECK = 'translate(-20 -20) scale(.94)';
  function dogLodger() {
    return `<g class="slug">` +
      `<g class="slugHat"><g transform="${ON_NECK}">${kennel()}</g>${jumper(-46, -8, 52, 90, 5)}</g>` +
      // His back half is packed.
      `<g class="lap" transform="translate(52 95)">${at(0, 0, suitcase(), { scale: 0.92 })}</g>` +
      cut('M-10 34C20 26 52 26 60 52L44 62C34 54 14 60 -6 74Z', ocean, { dx: 4, dy: 5, inner: line(each(5, i => `M${4 + i * 13} 20L${-4 + i * 13} 80`), sun.base, 7) }) +
      cut('M-54 20C-54 8 14 8 16 22L22 92H-58Z', ocean, { dx: 9, dy: 0, inner: fill(each(4, i => `M-70 ${26 + i * 18}H40V${35 + i * 18}H-70Z`), sun.base) }) +
      cut('M-54 76H-28V88C-28 95 -34 95 -40 95H-56C-68 95 -66 82 -54 82Z', fur, { dx: 4, dy: 4 }) + cut('M-12 76H16V95H-16C-28 95 -26 82 -12 82Z', fur, { dx: 5, dy: 4 }) +
      `<g class="slugHat"><g transform="${ON_NECK}">${at(0, 6, dogHead())}</g></g></g>`;
  }
  // Stuck in the door, seen from behind: 150 wide, the ground at y 95.
  const dogTail = () => line('M0 0C-6 -26 10 -44 26 -50', fur.shade, 21) + line('M-2 -1C-8 -27 8 -46 24 -52', fur.base, 16);
  const dogBottom = () => `<g class="tail" transform="translate(6 -30)">${dogTail()}</g>` +
    cut('M-58 52C-82 56 -84 95 -62 95H-26C-12 95 -12 66 -24 56ZM58 52C82 56 84 95 62 95H26C12 95 12 66 24 56Z', fur, { dx: 4, dy: 5 }) +
    cut('M-70 30C-74 -20 -40 -48 0 -48C40 -48 74 -20 70 30C68 66 40 78 0 78C-40 78 -68 66 -70 30Z', fur, { dx: 10, dy: 11, inner: fill('M-54 6C-50 -20 -28 -34 -8 -36C-26 -24 -38 -6 -40 18C-50 20 -55 14 -54 6Z', '#fff', 'opacity=".45"') }) +
    cut('M-70 -4C-60 -40 -30 -52 0 -52C30 -52 60 -40 70 -4C44 -22 -44 -22 -70 -4Z', ocean, { dx: 6, dy: 0, inner: line('M-70 -18C-40 -40 40 -40 70 -18', sun.base, 8) }) +
    line('M0 34C-4 48 -4 60 0 72', fur.shade, 5) + fill('M-20 14C-24 4 -10 0 -6 8C-2 0 12 4 8 14C6 22 -4 28 -6 30C-10 28 -18 22 -20 14Z', cocoa.light, 'opacity=".55" transform="translate(-30 14)"');

  return { hat, mrsSlug, babySlug, postman, umbrella, worriedEyes, suitcase, dogLodger, dogHead, dogTail, dogBottom, kennel, jumper, fur };
}
