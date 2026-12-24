// Who is who: sizes, voices, what their arms can do, their small habits and their tricks in the air.
import { crabArt } from './crab-art.js';
import { octopusArt } from './octopus-art.js';
import { penguinArt } from './penguin-art.js';
import { shrimpArt } from './shrimp-art.js';
import { turtleArt } from './turtle-art.js';

const wave = (k, times) => Math.sin(Math.PI * 2 * times * k);
const smooth = k => k * k * (3 - 2 * k);
const ramp = (k, from, to) => smooth(Math.max(0, Math.min(1, (k - from) / (to - from))));

const show = (friend, name, on) => {
  const el = friend.figure.querySelector(`.${name}`);
  if (on) el.removeAttribute('display');
  else el.setAttribute('display', 'none');
};
const place = (friend, name, transform) => friend.figure.querySelector(`.${name}`).setAttribute('transform', transform);

// Poses are [upper arm, lower arm] in degrees outwards from hanging down. "up" and "open" are the sign for letting go.
export const KINDS = {
  shrimp: {
    name: 'Shrimp', S: 72, note: 'C6', ping: 1.35, throwHeight: 200, art: shrimpArt,
    poses: { rest: [16, -8], up: [166, 4], open: [112, 14], flex: [28, 118], pat: [60, -30], tuck: [6, 60], proud: [104, 82] },
    fidget: f => {
      f.gesture('flex', 1100);
      f.react({ mouth: 'open' }, 900);
      f.game.kit.after(260, () => { f.squash.push(1.6); f.pump = 1; });
    },
    draw(f, dt) {
      f.pump = Math.max(0, (f.pump || 0) - dt / 700);
      const flexed = f.pose === 'flex' || f.pose === 'proud' ? 1 : 0;
      f.bulk = (f.bulk || 0) + (flexed - (f.bulk || 0)) * (1 - Math.exp(-dt / 90));
      const k = 0.7 + f.bulk * (0.75 + 0.35 * Math.sin(f.clock / 90) * f.pump);
      f.figure.querySelectorAll('.biceps').forEach(el => el.setAttribute('transform', `translate(-3 13) scale(${k.toFixed(2)}) translate(3 -13)`));
      f.figure.querySelectorAll('.whip').forEach((el, i) => el.setAttribute('transform', `rotate(${((i ? -1 : 1) * (f.sway.value * -34) + Math.sin(f.clock / 380 + i * 2) * 4).toFixed(1)})`));
    },
    tricks: [
      { // curls up into a wheel
        start: f => f.takePose('tuck'),
        tick: (f, k) => { f.rot = -720 * smooth(k); f.crouch.goal = k < 0.8 ? 0.35 : 0; },
        land: f => { f.crouch.goal = 0; f.gesture('proud', 600); },
      },
      { // flexes upside down
        start: f => { f.takePose('proud'); f.pump = 1; },
        tick: (f, k) => { f.rot = -180 * ramp(k, 0, 0.3) - 180 * ramp(k, 0.68, 0.98); f.pump = 1; },
        land: f => f.gesture('proud', 600),
      },
    ],
  },
  crab: {
    name: 'Crab', S: 88, note: 'G5', ping: 1.15, throwHeight: 185, art: crabArt,
    poses: { rest: [22], up: [162], open: [106], pat: [48], clack: [44], wide: [122] },
    fidget: f => clack(f, 2),
    draw(f, dt) {
      f.clacking = Math.max(0, (f.clacking || 0) - dt);
      const gape = f.clacking ? 26 * Math.abs(Math.sin(f.clock / 55)) : 4 + 3 * Math.sin(f.clock / 500);
      f.figure.querySelectorAll('.jaw').forEach(el => el.setAttribute('transform', `rotate(${(-gape).toFixed(1)} 9 20)`));
    },
    tricks: [
      { // turns round and clacks backwards
        start: f => { f.takePose('wide'); f.clackAt = 0.25; },
        tick: (f, k) => {
          const turned = ramp(k, 0.05, 0.3) - ramp(k, 0.68, 0.92);
          f.flip = Math.cos(Math.PI * turned) || 0.01;
          f.figure.querySelector('.face').setAttribute('opacity', f.flip > 0 ? 1 : 0);
          if (k > f.clackAt && k < 0.75) { clack(f, 1, true); f.clackAt += 0.18; }
        },
        land: f => { f.figure.querySelector('.face').removeAttribute('opacity'); clack(f, 2); },
      },
      { // cartwheels from claw to claw
        start: f => f.takePose('wide'),
        tick: (f, k) => { f.rot = -360 * smooth(k); },
        land: f => clack(f, 2),
      },
    ],
  },
  turtle: {
    name: 'Turtle', S: 116, note: 'E5', ping: 0.95, throwHeight: 172, art: turtleArt,
    poses: { rest: [14], up: [156], open: [102], pat: [46], wide: [88] },
    fidget: f => { f.eyes.blink(); f.chew = 900; f.gesture('pat', 700); },
    draw(f, dt) {
      f.chew = Math.max(0, (f.chew || 0) - dt);
      place(f, 'sprig', `translate(17 -103) rotate(${(f.sway.value * 26 + (f.chew ? Math.sin(f.clock / 60) * 16 : Math.sin(f.clock / 600) * 4)).toFixed(1)})`);
      if (!f.tucked) return;
      f.tuck = (f.tuck || 0) + (f.tucked.goal - (f.tuck || 0)) * (1 - Math.exp(-dt / 45));
      const k = 1 - f.tuck;
      place(f, 'head', `translate(0 ${(f.tuck * 52).toFixed(1)}) scale(${(0.35 + 0.65 * k).toFixed(3)})`);
      place(f, 'feet', `translate(0 ${(-f.tuck * 22).toFixed(1)}) scale(${(0.5 + 0.5 * k).toFixed(3)} ${k.toFixed(3)})`);
      for (const arm of f.arms) arm.upper.el.parentNode.setAttribute('opacity', f.tuck > 0.6 ? 0 : 1);
      if (!f.tucked.goal && f.tuck < 0.01) f.tucked = null;
    },
    tricks: [
      { // pulls everything in and spins like a coin; the "whee" comes late
        start: f => { f.tucked = { goal: 1 }; },
        tick: (f, k) => { f.flip = Math.cos(Math.PI * 6 * smooth(k)) || 0.01; if (k > 0.86) f.tucked = { goal: 0 }; },
        land: f => { f.tucked = { goal: 0 }; f.game.kit.after(650, () => { if (f.gone) return; f.react({ mouth: 'open', eyes: 'beam' }, 800); f.gesture('up', 700); f.game.kit.sfx('squeak', { pitch: 0.8 }); f.play(0.4); }); },
      },
      { // lands first in a stripy vest; her shell plops on a second later
        start: f => { show(f, 'vest', true); show(f, 'chest', false); f.takePose('wide'); f.shellUp = 0; },
        tick: (f, k) => { f.shellUp = 230 * ramp(k, 0.3, 1); placeShell(f); },
        land: f => {
          f.react({ mouth: 'oh', eyes: 'wide' }, 900);
          f.shellFalling = true;
          f.game.kit.after(620, () => f.game.kit.tween(330, k => { f.shellUp = 230 * (1 - k); placeShell(f); }, 'in').then(() => {
            show(f, 'vest', false);
            show(f, 'chest', true);
            f.shellFalling = false;
            f.squash.push(-6);
            f.react({ mouth: 'open', eyes: 'beam' }, 700);
            f.game.kit.sfx('drum', { pitch: 1.1, vol: 0.6 });
          }));
        },
      },
    ],
  },
  penguin: {
    name: 'Penguin', S: 136, note: 'C5', ping: 0.85, throwHeight: 165, art: penguinArt,
    poses: { rest: [6], up: [152], open: [94], pat: [40], wide: [90], perky: [30] },
    fidget: f => { f.hop(20); f.gesture('perky', 500); },
    draw(f) { place(f, 'tuft', `translate(0 -180) rotate(${(f.sway.value * -30 + Math.sin(f.clock / 420) * 3).toFixed(1)}) scale(1 ${(1 + f.sway.value * 0.2).toFixed(2)}) translate(0 180)`); },
    tricks: [
      { // arms wide, belly landing
        start: f => f.takePose('wide'),
        tick: (f, k) => { f.rot = -88 * ramp(k, 0.2, 0.75); },
        land: f => { f.rot = -88; f.squash.push(3); f.react({ mouth: 'open', eyes: 'beam' }, 900); f.game.kit.tween(420, k => { f.rot = -88 * (1 - k); }, 'back'); f.hop(50); },
      },
      { // flaps like mad and hangs in the air a little longer
        longer: 300,
        bend: k => 0.5 + 0.5 * Math.sign(k - 0.5) * Math.abs(2 * k - 1) ** 1.9,
        start: f => { f.takePose('wide'); f.flapping = true; },
        tick: (f, k) => { f.rot = wave(k, 3) * 7; },
        land: f => { f.flapping = false; f.gesture('open', 700); f.react({ mouth: 'open', eyes: 'beam' }, 900); },
      },
    ],
  },
  octopus: {
    name: 'Octopus', S: 168, note: 'G4', ping: 0.75, throwHeight: 150, art: octopusArt,
    poses: { rest: [18, 14], up: [150, 14], open: [98, 20], pat: [56, -20], peek: [166, 104], wide: [80, 30] },
    fidget: f => f.gesture('pat', 600),
    draw(f) {
      const spread = 1 + Math.max(0, f.sway.value) * 0.16 + (f.spread || 0);
      const whirl = f.whirl || 0;
      f.figure.querySelectorAll('.skirt').forEach((el, i) => {
        const turn = whirl ? Math.cos(whirl + i * 1.1) : 1 + Math.sin(f.clock / 460 + i) * 0.012;
        el.setAttribute('transform', `translate(0 -50) scale(${(spread * turn).toFixed(3)} ${(1 - (spread - 1) * 0.7).toFixed(3)}) translate(0 50)`);
      });
    },
    tricks: [
      { // becomes a parachute
        longer: 250,
        bend: k => (k < 0.35 ? k * 1.43 : 0.5 + 0.5 * ((k - 0.35) / 0.65) ** 1.5),
        start: f => f.takePose('peek'),
        tick: (f, k) => { f.spread = 0.42 * ramp(k, 0.25, 0.5) * (1 - ramp(k, 0.9, 1)); f.rot = wave(k, 1.5) * 9 * ramp(k, 0.3, 0.6); },
        land: f => { f.spread = 0; },
      },
      { // arms whirl like a propeller, and still she peeks
        start: f => f.takePose('peek'),
        tick: (f, k) => { f.whirl = 0.001 + Math.PI * 8 * smooth(k); f.rot = wave(k, 2) * 5; },
        land: f => { f.whirl = 0; },
      },
    ],
  },
  whale: {
    name: 'Whale', S: 280, note: 'C3', voice: 'brass', ping: 0.5,
    poses: { rest: [10], up: [128], open: [84], pat: [30], wide: [84], cover: [-118] },
    tricks: [],
  },
};

function placeShell(f) { place(f, 'shell', `translate(0 ${(-f.shellUp).toFixed(1)}) rotate(${(f.shellUp * 0.12).toFixed(1)} 0 -70)`); }

function clack(f, times, high = false) {
  f.clacking = times * 170;
  if (!high && f.pose === 'rest') f.gesture('clack', times * 170 + 120);
  for (let i = 0; i < times; i++) f.game.kit.after(40 + i * 170, () => f.game.kit.sfx('click', { pitch: 1.1 + (i % 2) * 0.25, vol: 0.8 }));
}
