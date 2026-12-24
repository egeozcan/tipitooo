// The town behind the doorsteps, the smoothie cart in front, and the wire the pigeons sit on.
import { line, show } from './shapes.js';

const PERIOD = 1400; // the street slides on by exactly this much, so the picture repeats unseen

const haze = ({ color, mix }) => mix(color.lagoon.light, color.snow.base, 0.62);

const windows = (spots, fill, frame) => spots.map(([x, y, w = 44, h = 56]) =>
  `<rect x="${x - w / 2 - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="10" fill="${frame}"/><rect class="lamp-window" x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}"/>`).join('');

function houseFronts(kit) {
  const { color, mix, art } = kit;
  const sky = haze(kit);
  const wash = (tone, k = 0.62) => mix(tone, sky, k);
  const glass = mix(color.lagoon.light, sky, 0.25);
  const house = (x, w, h, tone, roof, spots) => {
    const wall = wash(tone), dim = mix(wall, tone, 0.18), frame = mix(wall, '#ffffff', 0.55);
    return `<g transform="translate(${x} 0)"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${w / 2 - 34}" y="${-h}" width="34" height="${h}" fill="${dim}"/>
      ${roof(w, h, wash(tone, 0.4))}${windows(spots, glass, frame)}</g>`;
  };
  const gable = (w, h, c) => `<path d="M${-w / 2 - 16} ${-h + 6}L0 ${-h - 92}L${w / 2 + 16} ${-h + 6}Z" fill="${c}" stroke="${c}" stroke-width="16" stroke-linejoin="round"/>`;
  const flat = (w, h, c) => `<rect x="${-w / 2 - 12}" y="${-h - 16}" width="${w + 24}" height="28" rx="14" fill="${c}"/><rect x="${-w / 4}" y="${-h - 66}" width="34" height="56" rx="6" fill="${c}"/>`;
  const dome = (w, h, c) => `<path d="M${-w / 2 - 10} ${-h + 8}C${-w / 2} ${-h - 90} ${w / 2} ${-h - 90} ${w / 2 + 10} ${-h + 8}Z" fill="${c}"/>`;
  const door = (x, tone) => `<path d="M${x - 30} 0V-66Q${x - 30} -98 ${x} -98Q${x + 30} -98 ${x + 30} -66V0Z" fill="${wash(tone, 0.45)}"/><circle cx="${x + 16}" cy="-44" r="5" fill="${wash(color.sun.base, 0.2)}"/>`;
  const greenery = { base: wash(color.leaf.base, 0.5), shade: wash(color.leaf.shade, 0.5), light: wash(color.leaf.light, 0.4) };
  return `
    ${house(110, 236, 340, color.sun.base, gable, [[-50, -290], [46, -290], [-50, -180]])}${door(156, color.lagoon.base)}
    ${house(346, 220, 440, color.lagoon.base, flat, [[-52, -390], [48, -390], [-52, -280], [48, -280], [-52, -170]])}${door(394, color.coral.base)}
    ${house(596, 264, 300, color.coral.light, dome, [[-66, -250], [10, -250], [84, -250], [-66, -140]])}${door(640, color.grape.base)}
    ${house(840, 212, 400, color.leaf.light, gable, [[-46, -350], [48, -350], [-46, -230], [48, -230]])}${door(792, color.berry.base)}
    ${house(1070, 236, 320, color.grape.light, flat, [[-56, -270], [48, -270], [48, -150]])}${door(1014, color.sun.base)}
    ${house(1296, 204, 420, color.tangerine.light, dome, [[-44, -370], [44, -370], [-44, -250], [44, -250]])}${door(1340, color.leaf.base)}
    ${[470, 1186].map(x => `<g transform="translate(${x} -104)">${art.tree({ w: 150, h: 216, color: greenery, trunk: { base: wash(color.cocoa.base, 0.5), shade: wash(color.cocoa.shade, 0.5) } })}</g>`).join('')}
    ${[232, 716, 950].map(x => `<ellipse cx="${x}" cy="-14" rx="52" ry="30" fill="${greenery.base}"/><ellipse cx="${x - 12}" cy="-24" rx="28" ry="17" fill="${greenery.light}"/>`).join('')}`;
}

const farRoofs = kit => {
  const tone = kit.mix(kit.color.lagoon.base, haze(kit), 0.8);
  return `<path d="M0 0V-430L60-480L120-430V-380H170V-540H200V-580H214V-540H250V-440L310-500L372-440V-360H440V-470Q490-530 540-470V-400L620-460L700-400V0Z" fill="${tone}"/>`;
};

const repeat = (id, period, from, to) => {
  const copies = [];
  for (let x = from; x < to; x += period) copies.push(`<use href="#${id}" x="${x}"/>`);
  return copies.join('');
};

export class Scenery {
  constructor(kit, layout) {
    const { stage, color, mix, art } = kit;
    Object.assign(this, { kit, layout, slid: 0, dusk: 0 });
    stage.defs(`
      <linearGradient id="gulp-day" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="700"><stop stop-color="${mix(color.lagoon.light, color.ocean.light, 0.35)}"/><stop offset="1" stop-color="${color.snow.base}"/></linearGradient>
      <linearGradient id="gulp-dusk" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-120" y2="780"><stop stop-color="${mix(color.grape.light, color.berry.light, 0.6)}"/><stop offset=".5" stop-color="${mix(color.berry.light, color.tangerine.light, 0.72)}"/><stop offset="1" stop-color="${color.sun.light}"/></linearGradient>
      <g id="gulp-fronts">${houseFronts(kit)}</g><g id="gulp-far">${farRoofs(kit)}</g>`);
    this.bg = stage.background(`
      <rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#gulp-day)"/>
      <rect class="dusk" x="-1500" y="-1500" width="4200" height="4200" fill="url(#gulp-dusk)" opacity="0"/>
      <g class="clouds" opacity=".9">${[[-420, 120, 300], [160, 210, 200], [560, 90, 260], [980, 230, 190], [1500, 130, 300]].map(([x, y, w]) => `<g transform="translate(${x} ${y})">${art.cloud(w)}</g>`).join('')}</g>
      <g class="ground"><g class="far">${repeat('gulp-far', 700, -2100, 3500)}</g><g class="fronts">${repeat('gulp-fronts', PERIOD, -2800, 4200)}</g>
        <rect x="-1500" y="-3" width="4200" height="3000" fill="${mix(color.sand.base, color.snow.base, 0.25)}"/>
        <rect x="-1500" y="-3" width="4200" height="9" fill="${mix(color.sand.shade, color.stone.base, 0.25)}" opacity=".55"/>
        <g class="slabs">${Array.from({ length: 40 }, (_, i) => `<path d="M${-2800 + i * 175} 6L${-2830 + i * 175} 62" stroke="${mix(color.sand.shade, color.sand.base, 0.5)}" stroke-width="5"/>`).join('')}</g>
        <rect x="-1500" y="48" width="4200" height="26" fill="${color.stone.light}"/><rect x="-1500" y="66" width="4200" height="3000" fill="${mix(color.stone.base, color.grape.light, 0.2)}"/></g>
      <rect class="glow" x="-1500" y="-1500" width="4200" height="4200" fill="${color.tangerine.light}" opacity="0" style="mix-blend-mode:multiply"/>`);
    this.find = cls => this.bg.querySelector(`.${cls}`);
    // Catches every touch that nothing else wants.
    this.floor = stage.add('<rect x="-1500" y="-1500" width="4200" height="4200" fill="transparent"/>', { layer: 'back' });
    this.wire = stage.add('', { layer: 'back' });
    this.cart = stage.add('', { layer: 'front' });
    this.wire.el.setAttribute('pointer-events', 'none');
    this.cart.el.setAttribute('pointer-events', 'none');
    kit.onLayout(() => this.place());
    let drift = 0;
    kit.frame(dt => {
      drift = (drift + dt * 0.008) % 1920;
      this.find('clouds').setAttribute('transform', `translate(${(-drift * 0.25).toFixed(1)} 0)`);
    });
  }

  place() {
    const { layout } = this;
    this.find('ground').setAttribute('transform', `translate(0 ${layout.ground})`);
    this.wire.art(this.wireArt());
    this.cart.art(this.cartArt());
    this.slide(this.slid);
    this.setDusk(this.dusk);
  }

  // How far the street has moved, 0 to 1 street lengths.
  slide(k) {
    this.slid = k;
    this.find('fronts').setAttribute('transform', `translate(${(-k * PERIOD).toFixed(1)} 0)`);
    this.find('slabs').setAttribute('transform', `translate(${(-k * PERIOD).toFixed(1)} 0)`);
    this.find('far').setAttribute('transform', `translate(${(-k * 700).toFixed(1)} 0)`);
  }

  setDusk(k) {
    this.dusk = k;
    this.find('dusk').setAttribute('opacity', k);
    this.find('glow').setAttribute('opacity', k * 0.2);
    this.lamps(k > 0.5);
  }

  duskTo(k, ms) {
    const from = this.dusk;
    return this.kit.tween(ms, q => this.setDusk(from + (k - from) * q), 'inOut');
  }

  lamps(on) {
    this.lit = on;
    this.wire.findAll('.lamp-glow').forEach(el => show(el, on));
  }

  // The wire sags through the spots where the pigeons sit and leaves by the top of the picture.
  wireY(x) {
    const { wire } = this.layout;
    const u = (x - wire.x - wire.gap) / 520;
    return wire.y - u * u * 62;
  }

  wireArt() {
    const { color, mix } = this.kit;
    const { wire } = this.layout;
    const mid = wire.x + wire.gap;
    const pts = Array.from({ length: 41 }, (_, i) => mid - 2000 + i * 100).map(x => `${x} ${this.wireY(x).toFixed(1)}`);
    const lantern = x => `<g transform="translate(${x} ${this.wireY(x).toFixed(1)})">${line('M0 0V16', color.ink.light, 4)}
      <g class="lamp-glow" display="none"><circle cy="38" r="52" fill="${color.sun.light}" opacity=".4"/></g>
      <path d="M-13 16H13L20 50Q0 60-20 50Z" fill="${color.sun.base}"/><path d="M13 16L20 50Q10 55 0 55Q8 34 4 16Z" fill="${color.sun.shade}"/><rect x="-16" y="10" width="32" height="10" rx="5" fill="${color.coral.base}"/></g>`;
    return `<path d="M${pts.join('L')}" fill="none" stroke="${mix(color.ink.light, haze(this.kit), 0.35)}" stroke-width="5"/>${[mid - 200, mid + 210].map(lantern).join('')}`;
  }

  // A cool tiled corner for the glass, so whatever is in it glows.
  niche(right, y, height = 3000) {
    const { color, mix } = this.kit;
    const tone = mix(color.lagoon.shade, color.ink.base, 0.22), seam = mix(tone, color.lagoon.base, 0.35);
    const lines = Array.from({ length: 8 }, (_, i) => `M${right - 62 - i * 62} ${y}V${y + Math.min(height, 420)}`).join('') + Array.from({ length: 7 }, (_, i) => `M-1500 ${y + 40 + i * 62}H${right}`).join('');
    return `<clipPath id="gulp-niche${height}"><rect x="-1500" y="${y}" width="${1500 + right}" height="${height}" rx="26"/></clipPath><g clip-path="url(#gulp-niche${height})"><rect x="-1500" y="${y}" width="${1500 + right}" height="${height}" fill="${tone}"/><path d="${lines}" stroke="${seam}" stroke-width="4" opacity=".55"/><rect x="${right - 16}" y="${y}" width="16" height="${height}" fill="${color.ink.base}" opacity=".18"/></g>`;
  }

  // Tall phones see the front of the cart too: carved panels, each with a fruit on it.
  frontArt(y) {
    const { color, mix } = this.kit;
    const wood = color.cocoa.base, edge = mix(color.cocoa.base, color.cocoa.shade, 0.75), carved = mix(color.cocoa.base, color.cocoa.light, 0.45);
    const berry = `<circle r="34" fill="${carved}"/><path d="M-15-30L-8-16L0-28L8-16L15-30L11-8Q0 0-11-8Z" fill="${edge}"/>`;
    const carrot = `<path d="M-24-14Q0-34 24-14Q18 26 0 44Q-18 26-24-14Z" fill="${carved}"/><path d="M0-22Q-22-32-18-50Q-6-44 0-34Q6-44 18-50Q22-32 0-22Z" fill="${edge}"/>`;
    return Array.from({ length: 16 }, (_, i) => `<g transform="translate(${-1340 + i * 268} ${y + 124})">
      <rect x="-120" y="-84" width="240" height="172" rx="30" fill="${edge}"/><rect x="-120" y="-76" width="240" height="164" rx="28" fill="${wood}"/>${i % 2 ? berry : carrot}</g>`).join('');
  }

  // The counter of the smoothie cart: striped trim on top, a dark shelf that makes every snack shine.
  cartArt() {
    const { kit } = this;
    const { color, mix } = kit;
    const { counter: y, boards, glass } = this.layout;
    const inside = mix(color.cocoa.shade, color.ink.base, 0.3), board = color.cocoa.light;
    const stripes = Array.from({ length: 48 }, (_, i) => {
      const x = -1510 + i * 88;
      return `<path d="M${x} ${y + 14}H${x + 88}V${y + 44}A44 26 0 0 1 ${x} ${y + 44}Z" fill="${i % 2 ? color.snow.base : color.coral.base}"/>`;
    }).join('');
    const plank = (at, i) => `<rect x="-1500" y="${at}" width="4200" height="24" fill="${board}"/><rect x="-1500" y="${at + 16}" width="4200" height="10" fill="${color.cocoa.base}"/>
      <rect x="-1500" y="${at + 26}" width="4200" height="${i === boards.length - 1 ? 3000 : 14}" fill="${i === boards.length - 1 ? mix(color.cocoa.base, color.cocoa.shade, 0.5) : color.ink.base}" opacity="${i === boards.length - 1 ? 1 : 0.25}"/>`;
    return `<rect x="-1500" y="${y}" width="4200" height="3000" fill="${inside}"/>
      <rect x="-1500" y="${y + 52}" width="4200" height="26" fill="${color.ink.base}" opacity=".22"/>
      ${this.niche(glass.x + kit.pos(142, 140), y)}
      ${stripes}${boards.map(plank).join('')}${this.frontArt(boards.at(-1) + 26)}${boards.length > 1 ? this.niche(glass.x + 140, y + 100, boards[1] - y - 98) : ''}
      <rect x="-1500" y="${y - 12}" width="4200" height="30" rx="8" fill="${color.cocoa.light}"/><rect x="-1500" y="${y + 6}" width="4200" height="13" fill="${color.cocoa.base}"/>
      <rect x="-1500" y="${y - 9}" width="4200" height="7" fill="${color.sand.shade}" opacity=".6"/>`;
  }
}

