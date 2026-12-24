// Twirl the seahorse: a long snout, a fan on her back, a tail like a curl of ribbon. Very elegant.
import { path, line, oval, at, tube, spline, beside, dizzyEyes } from './shapes.js';
import { staring } from './faces.js';

// Down her back to the tip of the tail: x, y, width.
const BODY = spline([[22, -72, 66], [32, -38, 54], [14, 0, 82], [16, 34, 66], [26, 66, 38], [8, 94, 27], [-20, 101, 22], [-39, 82, 19], [-28, 63, 16], [-13, 73, 13], [-19, 84, 9]], 8);
const BELLY = beside(BODY.slice(9, 41), i => BODY[i + 9].w * 0.2);
const RIBS = [14, 19, 24, 29, 34, 38].map(i => BODY[i]);

const HEAD = 'M-32-82C-30-108-4-118 22-112C50-105 60-80 50-60C40-38 6-34-14-46C-28-54-34-66-32-82Z';
const FAN = 'M0 4C14-38 46-48 66-32C60-25 60-18 67-11C60-6 58 3 63 12C54 15 49 22 50 33C32 38 10 26 0 4Z';
const CROWN = 'M-24 2C-34-14-30-30-20-31C-13-31-9-22-8-15C-9-32-2-42 7-41C15-40 17-26 15-14C19-22 26-27 32-22C39-15 32 0 24 8Z';
const FINS = {
  down: 'M2-4C18 6 24 28 14 46C-2 44-16 28-14 6Z',
  up: 'M10 8C-12 6-40-12-52-38C-30-46-2-32 12-8Z',
};

function snout(C, open) {
  const tip = open ? 34 : 25;
  return path(tube([{ x: 0, y: -66, w: 46 }, { x: -34, y: -64, w: 30 }, { x: -60, y: -60, w: 23 }, { x: -80, y: -57, w: tip }]), C.sun.shade) +
    path(tube([{ x: 0, y: -70, w: 42 }, { x: -34, y: -67, w: 25 }, { x: -60, y: -63, w: 18 }, { x: -78, y: -60, w: tip - 6 }]), C.sun.base) +
    (open ? oval(-90, -58, 7, 12, C.ink.shade) : line('M-91-59q4 6 11 4', C.sun.shade, 4.5));
}

function eye({ art, color: C }, pose) {
  const x = -2, y = -84, r = 14.5;
  switch (pose) {
    case 'giggle': return art.eyes(x, y, 0, r, { happy: true });
    case 'hic': return line(`M${x - 13} ${y - 9}L${x + 8} ${y}L${x - 13} ${y + 9}`, C.ink.base, 6);
    case 'dizzy': return dizzyEyes(x, y, 0, r * 1.15, C.ink.base);
    case 'wow': return staring(art.eyes(x, y, 0, r * 1.35, {}));
    case 'listen': return art.eyes(x, y, 0, r * 1.35, { look: [-0.7, 0] });
    // A heavy lid and two lashes: she has seen better oceans.
    default: return art.eyes(x, y, 0, r, { look: [-0.6, 0.2] }) + line(`M${x - 17} ${y - 6}Q${x - 2} ${y - 21} ${x + 15} ${y - 8}L${x + 23} ${y - 14}M${x + 13} ${y - 11}L${x + 17} ${y - 22}`, C.ink.base, 5.5);
  }
}

export function twirl(kit, pose) {
  const { color: C, mix, art } = kit;
  const pale = mix(C.sun.light, '#ffffff', 0.4);
  const open = ['call', 'wow', 'giggle', 'hic'].includes(pose);
  const raised = pose === 'call' || pose === 'wow';
  const fin = (cls, x, y, tone, up) => at(x, y, `<g class="${cls}">${path(FINS[up ? 'up' : 'down'], tone.shade)}${path(FINS[up ? 'up' : 'down'], tone.base, 'transform="translate(-2 -2) scale(.86)"')}</g>`);
  return at(44, -14, `<g class="fan">${path(FAN, C.tangerine.shade)}${path(FAN, C.tangerine.base, 'transform="translate(-1 -3) scale(.95)"')}${line('M14 2L50-24M16 8L52-3M16 14L44 20', C.tangerine.light, 5)}</g>`) +
    path(tube(BODY), C.sun.shade) +
    path(tube(BODY.map(p => ({ x: p.x - p.w * 0.07, y: p.y - 2, w: p.w * 0.84 }))), C.sun.base) +
    path(tube(BELLY, k => 7 + 34 * Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.08)) ** 0.8), C.tangerine.light) +
    RIBS.map(p => line(`M${(p.x - p.w * 0.42).toFixed(1)} ${(p.y + 2).toFixed(1)}q${(p.w * 0.2).toFixed(1)} 8 ${(p.w * 0.42).toFixed(1)} 3`, C.tangerine.base, 4.5)).join('') +
    at(26, -104, path(CROWN, C.tangerine.shade) + path(CROWN, C.tangerine.base, 'transform="translate(-2 -2) scale(.92)"') + path('M-19-6C-25-16-23-24-18-24C-14-22-12-13-10-7ZM0-16C-1-28 3-34 7-34C10-32 10-24 8-14Z', C.tangerine.light), 'rotate(10)') +
    path(HEAD, C.sun.shade) + path(HEAD, C.sun.base, 'transform="translate(-2.5 -6) scale(.92)"') +
    path('M-18-96C-8-106 8-110 22-106C8-104-4-98-12-90C-18-86-24-90-18-96Z', pale) +
    snout(C, open) + eye(kit, pose) +
    art.cheeks(16, -60, 0, pose === 'listen' ? 18 : 12) +
    fin('armL', 12, -6, C.tangerine, raised || pose === 'listen');
}

export function rigTwirl(sprite, t) {
  const flutter = 1 + Math.sin(t / 90) * 0.12;
  sprite.find('.fan')?.setAttribute('transform', `scale(${flutter.toFixed(3)} 1) rotate(${(Math.sin(t / 700) * 5).toFixed(1)})`);
}
