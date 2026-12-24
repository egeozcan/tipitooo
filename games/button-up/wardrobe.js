// Every piece of clothing there is: how it is drawn, how big it is where, and what is worn in which round.
import { hat, boots, swimRing } from './art-clothes.js';
import { coatPicture, SMALL, BIG, bigCoatStyle, panels, coatOutline, collar, button, sleeve } from './art-coat.js';
import { at, line, color } from './art-base.js';

// Natural box of each drawing: [width, height, middle x, middle y].
const BOXES = {
  baker_hat: [222, 142, 0, -58], driver: [226, 134, 0, -37], straw: [250, 140, 0, -38], band_hat: [220, 184, 12, -62], mayor: [156, 162, 0, -68],
  saucepan: [240, 126, 32, -38], snorkel: [244, 148, 4, -32], ring: [338, 126, 0, 0],
  coat: [338, 300, 0, -186], big: [352, 662, 0, -378],
  baker_boots: [216, 66, 0, -32], driver_boots: [210, 90, 0, -44], wellies: [312, 106, 0, -52], band_boots: [200, 90, 0, -44], skates: [212, 104, 0, -45],
};
const boxOf = ({ slot, kind }) => BOXES[`${kind}_${slot}`] || (kind === 'short' || kind === 'long' ? BOXES.wellies : BOXES[kind]) || BOXES.coat;

// How big a piece is on its peg, in the dream (and in bubbles), and side by side.
const SCALES = {
  hat: { peg: 0.72, dream: 0.85, show: 0.8 }, coat: { peg: 0.47, dream: 0.6, show: 0.6 }, boots: { peg: 0.8, dream: 0.9, show: 0.88 },
  wellies: { peg: 0.53, dream: 0.9, show: 0.61 },
};
const EXTRA_PEG = { ring: 0.5, snorkel: 0.66, saucepan: 0.7, big: 0.6, mayor: 0.86 };

export function scaleOf(piece, where) {
  const extra = EXTRA_PEG[piece.kind];
  if (extra) return where === 'peg' ? extra : Math.min(1, 190 / boxOf(piece)[0]);
  return SCALES[piece.slot === 'boots' && (piece.kind === 'short' || piece.kind === 'long') ? 'wellies' : piece.slot][where];
}

const piece = (slot, kind, options = {}, detail = '') => ({ slot, kind, options, detail });

export function drawing({ slot, kind, options }, { hang = false } = {}) {
  if (kind === 'ring') return swimRing();
  if (kind === 'big') return bigCoatPicture(options);
  if (slot === 'coat') return coatPicture(kind, options, { hang, arms: !hang });
  return slot === 'hat' ? hat(kind, options) : boots(kind, options);
}

// The piece centred on 0,0 at full size, for anything that flies or is held in a finger.
export function centred(p) {
  const [, , x, y] = boxOf(p);
  return at(-x, -y, drawing(p));
}

// The same on its peg, 62 stage units above the middle: coats on a hanger, the rest on a string.
export const HOOK = 62;
export function hanging(p) {
  const size = scaleOf(p, 'peg'), hook = -HOOK / size;
  if (p.slot === 'coat' && p.kind !== 'ring') return at(0, hook + 4 - SMALL.top + 62, drawing(p, { hang: true }));
  const [w, h] = boxOf(p);
  const top = -h * 0.3, reach = p.kind === 'ring' ? w * 0.34 : p.slot === 'boots' ? w * 0.2 : w * 0.16;
  return `<g class="hanger">${line(`M${-reach} ${top}L0 ${hook}L${reach} ${top}`, color.cocoa.light, 5 / size)}</g>${centred(p)}`;
}

function bigCoatPicture(options) {
  const style = bigCoatStyle(options);
  const { shoulder: { x, y }, top } = BIG;
  const arm = s => `M${s * x} ${y}Q${s * 168} ${y + 130} ${s * 150} ${y + 300}`;
  const cuff = s => `transform="translate(${s * 150} ${y + 300})"`;
  return line(`M0 ${top - 4}V${top - 24}C0 ${top - 40} 26 ${top - 38} 26 ${top - 56}C26 ${top - 78}-10 ${top - 80}-13 ${top - 58}`, color.stone.shade, 12) +
    sleeve('l', arm(-1), style, cuff(-1)) + sleeve('r', arm(1), style, cuff(1)) + panels(coatOutline(BIG, { gaps: Array(9).fill(0) }), style) +
    at(0, top + 5, collar(style), 'scale(.72)') + `<g class="buttons" opacity="0">${BIG.buttons.map(b => at(0, b, button(BIG.radius))).join('')}</g>`;
}

// --- outfits ---
const other = (list, v) => list.find(x => x !== v);
const CHOICES = { daisies: [1, 3], pattern: ['spots', 'stripes'], toes: ['short', 'long'], top: ['feather', 'pompom'], motif: ['stars', 'moons'], clasp: ['bow', 'buckle'] };

const OUTFITS = {
  baker: () => [piece('hat', 'baker'), piece('coat', 'baker'), piece('boots', 'baker')],
  driver: () => [piece('hat', 'driver'), piece('coat', 'driver'), piece('boots', 'driver')],
  florist: c => [piece('hat', 'straw', { daisies: c.daisies }, c.daisies), piece('coat', 'florist', { pattern: c.pattern }, c.pattern), piece('boots', c.toes, {}, c.toes)],
  band: c => [piece('hat', 'band', { top: c.top }, c.top), piece('coat', 'band', { motif: c.motif }, c.motif), piece('boots', 'band', { clasp: c.clasp }, c.clasp)],
};
const EXTRAS = [piece('hat', 'snorkel'), piece('hat', 'saucepan'), piece('coat', 'ring'), piece('boots', 'skates')];
export const MAYOR_HAT = piece('hat', 'mayor');

// Today's six coin flips.
export const flipCoins = kit => Object.fromEntries(Object.entries(CHOICES).map(([k, v]) => [k, kit.pick(v)]));
const flipped = coins => Object.fromEntries(Object.entries(CHOICES).map(([k, v]) => [k, other(v, coins[k])]));

export const outfit = (kind, coins) => OUTFITS[kind](coins);
export const bigCoat = coins => piece('coat', 'big', coins);

// What hangs on the pegs in a round, in peg order.
export function pegsFor(kit, round, right, coins, extras) {
  const mark = (p, ok) => ({ ...p, right: ok });
  if (round === 0) return right.map(p => mark(p, true));
  if (round === 1) return kit.shuffle([...right.map(p => mark(p, true)), ...extras.map(p => mark(p, false))]);
  const cousins = outfit(right[1].kind, flipped(coins));
  const pairs = right.map((p, i) => kit.shuffle([mark(p, true), mark(cousins[i], false)]));
  return kit.shuffle(pairs).flat();
}

// What the rail in the finale holds: first a hat, boots, something silly and the Mayor's hat, then everything else from today.
export function stockFor(kit, coins, extras) {
  const seen = kit.shuffle(['baker', 'driver', 'florist', 'band'].flatMap(k => [...outfit(k, coins), ...(k === 'florist' || k === 'band' ? outfit(k, flipped(coins)) : [])]).filter(p => p.slot !== 'coat'));
  const first = [seen.find(p => p.slot === 'hat'), seen.find(p => p.slot === 'boots'), extras[0], MAYOR_HAT];
  return [...first, ...seen.filter(p => !first.includes(p)), extras[1]];
}

// Two silly things for different places on the body.
export function pickExtras(kit) {
  const [first, ...rest] = kit.shuffle(EXTRAS);
  return [first, rest.find(e => e.slot !== first.slot)];
}
