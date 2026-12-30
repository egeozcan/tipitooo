// Oskar, a white wading bird on two matchsticks. Feet at 0,0, 250 tall, facing right.
// Every pose is a handful of numbers, so he can slip from any pose into any other.
import { r1 } from './geometry.js';
import { line } from './noodle.js';

const STAND = {
  rot: 0, ox: 0, oy: 0, by: 0, bend: 0, head: 0,
  // hip, knee and foot of both legs
  ax: -12, ay: -92, akx: -15, aky: -50, afx: -14, afy: -6,
  bx: 12, by2: -92, bkx: 16, bky: -50, bfx: 16, bfy: -6,
  wing: 0, wing2: 0, fan: 0, // 0 folded, 1 flung wide: the near one, the far one
  crest: 0, spikes: 0, eye: 1, lid: 1, toes: 0,
};
const pose = o => ({ ...STAND, ...o });

export const POSES = {
  stand: pose({}),
  sneak: pose({ by: 26, bend: 42, head: -4, ax: -16, ay: -76, akx: -56, aky: -48, afx: -34, bx: 12, by2: -74, bkx: 60, bky: -58, bfx: 62, bfy: -8, crest: -92 }),
  // beak at work: bent double
  draw: pose({ by: 12, bend: 58, ay: -86, by2: -86, akx: -30, bkx: 34, crest: -30 }),
  ask: pose({ by: 14, bend: 50, head: -16, ay: -86, by2: -86, akx: -30, bkx: 34, crest: -44, eye: 1.12 }),
  watch: pose({ bend: 12, head: 6 }),
  proud: pose({ bend: -14, head: 4, wing: 1, fan: 14, crest: 6 }),
  bow: pose({ bend: 74, wing: 0.9, wing2: 0.7, by: 6, crest: 0 }),
  bliss: pose({ by: 8, bend: -6, head: -6, crest: -8 }),
  statue: pose({ bend: -34, ax: -4, akx: -2, afx: 0, bx: 14, by2: -94, bkx: 70, bky: -74, bfx: 52, bfy: -22, wing: 1, wing2: 1, spikes: 1, eye: 1.5 }),
  onHead: pose({ rot: 180, oy: -262, bend: -34, ax: -4, akx: -6, afx: -2, bx: 14, by2: -94, bkx: 66, bky: -72, bfx: 50, bfy: -20, wing: 1, wing2: 1, spikes: 1, eye: 1.5 }),
  felled: pose({ rot: 270, ox: 130, oy: -46, bend: -34, ax: -6, akx: -6, afx: -6, bx: 14, by2: -92, bkx: 18, bky: -50, bfx: 22, wing: 0, wing2: 1, spikes: 1, eye: 1.6 }),
  // on the big bird: legs hang down, and shoot straight out when he is caught
  rideStatue: pose({ bend: -8, ax: 6, ay: -96, akx: 58, aky: -100, afx: 112, afy: -104, bx: 8, by2: -88, bkx: 58, bky: -80, bfx: 112, bfy: -70, toes: -80, wing: 0.95, wing2: 0.8, spikes: 1, eye: 1.5 }),
  oneFoot: pose({ bend: 14, bkx: 50, bky: -110, bfx: 62, bfy: -66 }),
  otherFoot: pose({ bend: 14, akx: 26, aky: -112, afx: 40, afy: -62 }),
  bothFeet: pose({ bend: -10, akx: 30, aky: -118, afx: 50, afy: -78, bkx: 56, bky: -108, bfx: 80, bfy: -62, wing: 0.8, wing2: 0.6, eye: 1.3 }),
};

export function oskarSvg({ color }) {
  const O = color.ocean, B = color.tangerine, W = color.snow;
  const FAN = 'M8-108C-30-96-92-112-136-160C-150-178-132-190-118-176C-140-206-124-224-104-202C-112-232-88-240-76-212C-58-172-30-146 14-140Z';
  const fan = `<path d="${FAN}" transform="translate(4 7)" fill="${O.shade}"/><path d="${FAN}" fill="${O.base}"/><path d="M-116-172Q-84-140-42-126M-100-196Q-76-158-38-138" fill="none" stroke="${O.light}" stroke-width="6" stroke-linecap="round" opacity=".6"/>`;
  const leg = n => `<g class="leg${n}">${line('', B.shade, 9)}${line('', B.shade, 9)}</g>`;
  const spike = n => `<g class="spike${n}"><path d="M19-203L25-264Q34-277 43-264L49-203Z" fill="${O.base}"/><path d="M24-248L25-264Q34-282 43-264L44-248Q34-240 24-248Z" fill="${B.base}"/></g>`;
  return `<g class="far">${fan}</g>${leg('A')}${leg('B')}
  <g class="body"><g class="tailSlot"></g><path d="M-36-118C-62-128-80-124-98-108C-80-100-60-94-38-98Z" fill="${O.shade}"/>
    <ellipse cy="-122" rx="52" ry="40" fill="${W.shade}"/><ellipse cx="-3" cy="-126" rx="48" ry="35" fill="#fff"/>
    <path d="M8-126C14-150 12-176 24-196L62-172C54-156 52-140 46-118Z" fill="#fff"/><path d="M46-118C52-140 54-156 62-172L50-170C44-150 40-130 34-112Z" fill="${W.shade}"/>
    <g class="head"><g class="beardSlot"></g>
      <path d="M58-186C100-190 142-170 158-128C160-120 153-118 149-125C130-154 98-168 62-164Z" fill="${B.shade}"/><path d="M58-186C98-190 136-172 153-138C130-164 98-176 60-174Z" fill="${B.base}"/>
      <g class="crest"><g class="brush"><path d="M22-204C12-224 14-238 20-248L46-248C52-236 52-222 48-206C40-214 30-212 22-204Z" fill="${O.base}"/><path d="M17-238C16-254 14-262 22-274C26-264 30-264 33-276C38-266 42-266 46-274C52-262 50-252 49-238C40-232 26-232 17-238Z" fill="${B.base}"/><path d="M20-244C19-254 19-260 23-266" fill="none" stroke="${B.light}" stroke-width="5" stroke-linecap="round"/></g>
      <g class="spikes">${spike(1)}${spike(3)}${spike(2)}</g></g>
      <circle cx="40" cy="-180" r="31" fill="${W.shade}"/><circle cx="38" cy="-183" r="28" fill="#fff"/><ellipse cx="33" cy="-163" rx="10" ry="6" fill="${color.coral.base}" opacity=".45"/>
      <g class="eye"><circle class="rim" r="17" fill="${W.shade}"/><circle class="white" r="16.5" fill="#fff"/><g class="ball"><circle r="14" fill="${color.ink.base}"/><circle cx="-4.2" cy="-5" r="4.7" fill="#fff"/><circle cx="4.8" cy="4.8" r="2.1" fill="#fff" opacity=".8"/></g></g>
      <g class="wigSlot"></g><g class="tuft" display="none"><path d="M18-262C14-278 12-292 19-304C24-292 28-292 32-306C37-294 42-294 47-304C54-292 52-278 47-264Z" fill="${B.base}"/></g>
    </g>
    <g class="fold"><path d="M16-144C-18-160-54-142-78-110C-50-94-2-96 16-118Z" fill="${O.shade}"/><path d="M10-143C-18-154-48-140-68-114C-42-106-8-108 10-122Z" fill="${O.base}"/></g>
  </g><g class="near">${fan}</g>`;
}

export function makeRig(g) {
  const f = s => g.querySelector(s);
  const el = { far: f('.far'), a: f('.legA'), b: f('.legB'), body: f('.body'), head: f('.head'), crest: f('.crest'), brush: f('.brush'), spikes: f('.spikes'), eye: f('.eye'), ball: f('.ball'), fold: f('.fold'), near: f('.near'), rim: f('.rim'), white: f('.white') };
  const spikes = [f('.spike1'), f('.spike2'), f('.spike3')];
  const slots = { wig: f('.wigSlot'), beard: f('.beardSlot'), tail: f('.tailSlot'), tuft: f('.tuft') };
  const drawLeg = (host, hx, hy, kx, ky, x, y, toes) => {
    host.children[0].setAttribute('d', `M${r1(hx)} ${r1(hy)}L${r1(kx)} ${r1(ky)}L${r1(x)} ${r1(y)}`);
    host.children[1].setAttribute('d', `M${r1(x)} ${r1(y)}l25 6M${r1(x)} ${r1(y)}l-14 6`);
    host.children[1].setAttribute('transform', toes ? `rotate(${r1(toes)} ${r1(x)} ${r1(y)})` : '');
  };
  return {
    slots,
    show(p, look) {
      drawLeg(el.a, p.ax, p.ay, p.akx, p.aky, p.afx, p.afy, p.toes);
      drawLeg(el.b, p.bx, p.by2, p.bkx, p.bky, p.bfx, p.bfy, p.toes);
      el.body.setAttribute('transform', `translate(0 ${r1(p.by)}) rotate(${r1(p.bend)} 0 -100)`);
      el.head.setAttribute('transform', `rotate(${r1(p.head)} 26 -172)`);
      el.crest.setAttribute('transform', `rotate(${r1(p.crest)} 30 -200)`);
      const spiky = p.spikes > 0.3;
      el.brush.setAttribute('display', spiky ? 'none' : 'inline');
      el.spikes.setAttribute('display', spiky ? 'inline' : 'none');
      if (spiky) spikes.forEach((s, i) => s.setAttribute('transform', `rotate(${r1((i - 1) * 36 * p.spikes + 22 * p.spikes)} 34 -204) translate(34 -204) scale(1 ${r1((0.75 + 0.35 * p.spikes) * (i === 1 ? 1.15 : 1) * 100) / 100}) translate(-34 204)`));
      const near = p.wing, far = p.wing2;
      el.fold.setAttribute('display', near > 0.25 ? 'none' : 'inline');
      el.near.setAttribute('display', near > 0.25 ? 'inline' : 'none');
      if (near > 0.25) el.near.setAttribute('transform', `translate(0 ${r1(p.by)}) rotate(${r1(p.fan)} 0 -110) translate(8 -124) scale(${near.toFixed(3)}) translate(-8 124)`);
      el.far.setAttribute('display', far > 0.2 ? 'inline' : 'none');
      if (far > 0.2) el.far.setAttribute('transform', `translate(0 ${r1(8 + p.by)}) scale(-.9 .9) rotate(-34 0 -120) translate(8 -124) scale(${far.toFixed(3)}) translate(-8 124)`);
      // The look is meant in screen directions, however the head is turned.
      const [lx, ly] = look, big = p.eye;
      el.eye.setAttribute('transform', `translate(46 -184) rotate(${r1(-p.bend - p.head - p.rot)}) translate(${r1(lx * 4)} ${r1(ly * 4)}) scale(${big.toFixed(3)} ${Math.max(0.07, big * p.lid).toFixed(3)})`);
      el.ball.setAttribute('transform', `translate(${r1(lx * 3)} ${r1(ly * 3)}) scale(${big > 1.3 ? 0.82 : 1})`);
      el.rim.setAttribute('visibility', big > 1.2 ? 'visible' : 'hidden');
      el.white.setAttribute('visibility', big > 1.2 ? 'visible' : 'hidden');
    },
  };
}

// Where the tip of the beak is, from the feet, for a bend and a drop of the body.
export function tipOf(p) {
  const turn = (x, y, cx, cy, deg) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  };
  const [x, y] = turn(...turn(155, -123, 26, -172, p.head), 0, -100, p.bend);
  return { x, y: y + p.by };
}
