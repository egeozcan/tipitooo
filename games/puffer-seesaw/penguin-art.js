import { eyesArt } from './eyes.js';
import { cheeks, EYE_LINE, limb } from './friend-parts.js';
import { lit, oval, line, part, path } from './paint.js';

const BODY = 'M-58-142C-54-172-30-187 0-187S54-172 58-142C62-122 82-96 82-56C82-22 52-4 0-4S-82-22-82-56C-82-96-62-122-58-142Z';
const FRONT = 'M0-150C10-166 44-164 46-136C48-116 40-106 46-94C60-72 64-54 60-38C54-14 30-3 0-3S-54-14-60-38C-64-54-60-72-46-94C-40-106-48-116-46-136C-44-164-10-166 0-150Z';

const wing = c => path('M-12-6C-20 22-16 58 2 76C10 82 18 74 18 62C20 36 18 8 10-6C4-16-8-16-12-6Z', c.ink.base) + path('M-12-6C-20 22-16 58 2 76C2 50-4 20 0-12Q-8-14-12-6Z', c.ink.light);
const foot = (k, c) => path(`M${k * 10} 0Q${k * 6} -16 ${k * 22} -18Q${k * 30} -24 ${k * 40} -19Q${k * 52} -20 ${k * 56} -10Q${k * 62} 0 ${k * 52} 0Z`, c.tangerine.base) + line(`M${k * 26} -2L${k * 28} -9M${k * 40} -2L${k * 41} -9`, c.tangerine.shade, 4);

export const penguinArt = c => `
  ${part('tuft', path('M-14-180C-22-198-22-214-34-220C-20-226-8-214-6-202C-6-216 2-230 14-232C6-220 12-210 10-200C16-208 26-212 34-208C22-202 20-190 14-180Z', c.ink.light))}
  ${lit(BODY, { base: c.ink.light, shade: c.ink.base, light: '#7A70A8' }, {
    shade: 'M34-190C70-150 60-120 84-90V10H-40C60-20 60-120 34-190Z',
    light: 'M-52-142C-48-164-30-178-8-181C-26-168-34-154-38-138C-42-122-55-126-52-142Z',
  })}
  ${lit(FRONT, { base: '#fff', shade: c.snow.shade, light: '#fff' }, { shade: 'M60-84C56-46 24-20-46-16V0H80V-84Z' })}
  ${foot(-1, c)}${foot(1, c)}
  ${part('face', cheeks(c, { y: -102, gap: 74, r: 11 }) + eyesArt({ y: EYE_LINE - 6, gap: 48, r: 13.5 }) + part('beak',
    `${part('smile', path('M-19-112Q0-126 19-112Q12-92 0-90Q-12-92-19-112Z', c.tangerine.base) + path('M19-112Q12-92 0-90Q-12-92-19-112Q0-100 19-112Z', c.tangerine.shade))}
     ${part('open', path('M-17-104Q0-76 17-104Q14-82 0-80T-17-104Z', c.tangerine.shade) + path('M-15-106H15Q10-88 0-87T-15-106Z', c.ink.shade) + path('M-20-108Q0-130 20-108Q0-98-20-108Z', c.tangerine.base), 'display="none"')}
     ${part('oh', path('M-14-104Q0-86 14-104Q10-90 0-89T-14-104Z', c.tangerine.shade) + path('M-17-107Q0-124 17-107Q0-97-17-107Z', c.tangerine.base), 'display="none"')}
     ${part('snug', oval(0, -106, 18, 12, c.tangerine.base) + line('M-16-104Q0-96 16-104', c.tangerine.shade, 4), 'display="none"')}`))}
  ${limb(66, -106, wing(c))}`;
