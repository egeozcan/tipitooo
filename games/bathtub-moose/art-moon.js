// The Moon, drawn at radius 85 around 0,0, and the ghost ring that shows where he should go.
import { art, color as c, cut, fill, group, line, oval } from './paper.js';

export const MOON_R = 85;
const DISC = 'M-85 0A85 85 0 0 1 85 0A85 85 0 0 1-85 0Z';
const PALE = '#FFF6DC';

const crater = (x, y, r) => oval(x, y, r, c.sun.base) + oval(x + r * 0.16, y + r * 0.18, r * 0.8, '#FFD35E');

const eyes = () =>
  group('eyes sleepy', art.eyes(0, -8, 66, 12, { lid: 0.42 }) + line('M-46-9H-20M20-9H46', c.sun.shade, 4)) +
  group('eyes open', art.eyes(0, -8, 66, 13)) +
  group('eyes happy', art.eyes(0, -6, 68, 14, { happy: true })) +
  group('eyes tight', line('M-44-16L-24-8L-44 0M44-16L24-8L44 0', c.ink.base, 6)) +
  group('eyes shut', art.eyes(0, -8, 66, 12, { asleep: true }));

const mouths = () =>
  group('mouth smile', art.smile(0, 18, 34)) +
  group('mouth laugh', art.smile(0, 14, 56, { open: true })) +
  group('mouth oh', oval(0, 28, 9, c.ink.shade, 11)) +
  group('mouth tight', line('M-13 27Q0 20 13 27', c.ink.base, 6)) +
  group('mouth whistle', oval(12, 26, 6, c.ink.shade, 7));

// Puffed cheeks bulge over the edge of the disc when he pulls hard.
const puffs = () => group('puff', [-1, 1].map(m => oval(66 * m, 20, 30, c.sun.shade, 26) + oval(66 * m - 3, 17, 27, c.sun.light, 23) + oval(64 * m, 20, 17, c.coral.light, 13)).join(''));

// His light lies behind everything else in the bay.
export const glow = () => '<circle class="glow" r="150" fill="url(#bathtub-moose-glow)"/>';

export const moon = () =>
  group('body', cut('moon', DISC, c.sun.shade,
    oval(-5, -5, 81, c.sun.light) + crater(44, -44, 13) + crater(-44, 48, 15) + crater(54, 34, 10) + crater(-6, -62, 7) +
    fill('M-70-34A78 78 0 0 1-10-78A92 92 0 0 0-58-18Z', PALE)) +
    group('face', puffs() + group('cheeks', art.cheeks(0, 16, 104, 14)) + eyes() +
      group('brows', line('M-46-32Q-33-40-20-33M46-32Q33-40 20-33', c.sun.shade, 6)) + mouths() +
      group('tear', fill('M0-14C10 2 12 8 12 14A12 12 0 0 1-12 14C-12 8-10 2 0-14Z', c.lagoon.light) + oval(-4, 13, 3.5, '#fff', 5), 'translate(-52 20)'))) +
  group('hush', art.cloud(74));

export const ghostMoon = r => {
  const gap = (2 * Math.PI * r) / 20;
  return `<circle r="${r}" fill="${c.sun.light}" opacity=".14"/><circle class="dashes" r="${r}" fill="none" stroke="#FFF6DC" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(gap * 0.8).toFixed(1)} ${(gap * 1.2).toFixed(1)}" opacity=".8"/>`;
};
