// The three looks of the wood. Everything else about the place stays the same.
import { toneOf } from './paint.js';

export function seasonOf(kit, visit) {
  const { color: c, mix } = kit;
  const spring = {
    name: 'green',
    pine: c.leaf,
    glasses: c.sun.shade,
    hill: toneOf(kit, mix(c.leaf.base, c.lime.base, 0.45), 0.14, 0.22),
    meadow: toneOf(kit, mix(c.lime.light, c.leaf.light, 0.4), 0.1, 0.35),
    bush: { base: mix(c.leaf.base, c.leaf.shade, 0.35), shade: mix(c.leaf.shade, c.ink.base, 0.2), light: c.leaf.base },
    sky: [mix(c.ocean.light, c.snow.base, 0.35), mix(c.lagoon.light, c.snow.base, 0.6)],
    ridges: [mix(c.leaf.light, c.snow.base, 0.55), mix(c.leaf.light, c.lagoon.light, 0.3)],
    leaves: [c.leaf.base, c.lime.base, c.leaf.light, c.sun.base],
    snow: false,
  };
  if (visit % 3 === 0) return spring;
  if (visit % 3 === 1) {
    return {
      ...spring,
      name: 'autumn',
      pine: c.tangerine,
      glasses: c.lagoon.shade, // gold would be lost among the orange trees
      hill: toneOf(kit, mix(c.sun.shade, c.leaf.base, 0.4), 0.14, 0.22),
      meadow: toneOf(kit, mix(c.sun.light, c.lime.light, 0.5), 0.1, 0.35),
      bush: { base: mix(c.coral.shade, c.tangerine.shade, 0.6), shade: mix(c.coral.shade, c.ink.base, 0.3), light: c.tangerine.base },
      ridges: [mix(c.tangerine.light, c.snow.base, 0.55), mix(c.sun.light, c.tangerine.light, 0.35)],
      leaves: [c.tangerine.base, c.sun.base, c.coral.base, c.cocoa.light],
    };
  }
  return {
    ...spring,
    name: 'winter',
    pine: { base: mix(c.leaf.shade, c.lagoon.shade, 0.2), shade: mix(c.leaf.shade, c.ink.base, 0.35), light: c.leaf.base },
    hill: toneOf(kit, mix(c.snow.shade, c.leaf.light, 0.3), 0.14, 0.5),
    meadow: toneOf(kit, mix(c.snow.base, c.lagoon.light, 0.15), 0.08, 0.6),
    bush: { base: mix(c.leaf.shade, c.lagoon.shade, 0.35), shade: mix(c.leaf.shade, c.ink.base, 0.4), light: c.leaf.base },
    sky: [mix(c.ocean.light, c.snow.base, 0.55), mix(c.lagoon.light, c.snow.base, 0.78)],
    ridges: [mix(c.lagoon.light, c.snow.base, 0.72), mix(c.lagoon.light, c.snow.base, 0.5)],
    leaves: [c.snow.base, c.snow.shade, c.lagoon.light, c.leaf.base],
    snow: true,
  };
}
