// Mr. Crumpet, a very old tortoise. Origin: the centre of his shell. The parts that move are separate drawings.

const tones = ({ color: c, mix }) => {
  const shell = mix(c.leaf.shade, c.cocoa.base, 0.35);
  const skin = mix(c.lime.base, c.sand.base, 0.45);
  return {
    shell, shellShade: mix(shell, c.ink.base, 0.22), shellLight: mix(shell, c.lime.light, 0.32), shellRim: mix(shell, c.lime.light, 0.14),
    skin, skinShade: mix(skin, c.leaf.shade, 0.34), skinDeep: mix(skin, c.leaf.shade, 0.55), skinLight: mix(skin, c.sand.light, 0.5),
  };
};

export const HEAD = { x: 425, y: -130 };
export const LEG = { x: 190, y: 160 };
export const LEG_UP = { x: 398, y: 52, rot: -72 };

const LEG_SHAPE = 'M-40 8C-40-30-46-80 0-84C46-80 40-30 40 8Q42 26 26 26H-26Q-42 26-40 8Z';
const nails = c => [-24, 0, 24].map(x => `<path d="M${x - 10} 26C${x - 11} 8 ${x + 11} 8 ${x + 10} 26Z" fill="${c.sand.light}"/>`).join('');

export function leg(kit, far = false) {
  const t = tones(kit);
  return `<path d="${LEG_SHAPE}" fill="${far ? t.skinDeep : t.skin}"/>
    ${far ? '' : `<path d="M0-84C46-80 40-30 40 8Q42 26 26 26H4C24 10 26-40 0-84Z" fill="${t.skinShade}"/><path d="M-26-46Q-28-22-26-6" fill="none" stroke="${t.skinLight}" stroke-width="7" stroke-linecap="round"/>`}
    ${nails(kit.color)}`;
}

// A lifted leg reaches from under the shell to the foot, wherever that is, and throws a shadow on the neck.
export function thigh(kit, foot) {
  const t = tones(kit);
  const d = `M222 112Q${(222 + foot.x) / 2} ${foot.y + 44} ${foot.x} ${foot.y}`;
  const limb = (color, width, dy = 0) => `<path transform="translate(0 ${dy})" d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  return `<g opacity=".18">${limb(kit.color.ink.base, 78, -3)}</g>${limb(t.skinShade, 74)}${limb(t.skin, 50, -9)}`;
}

const scute = (x, y, w, h, t) => `<g transform="translate(${x} ${y})"><path d="M${-w * 0.5} ${-h * 0.1}Q${-w * 0.42} ${-h * 0.5} ${-w * 0.2} ${-h * 0.5}H${w * 0.2}Q${w * 0.42} ${-h * 0.5} ${w * 0.5} ${-h * 0.1}Q${w * 0.52} ${h * 0.4} ${w * 0.24} ${h * 0.5}H${-w * 0.24}Q${-w * 0.52} ${h * 0.4} ${-w * 0.5} ${-h * 0.1}Z" fill="${t.shellLight}"/>
  <path d="M${-w * 0.3} ${-h * 0.05}Q${-w * 0.26} ${-h * 0.3} ${-w * 0.12} ${-h * 0.3}" fill="none" stroke="${t.skinLight}" stroke-width="6" stroke-linecap="round" opacity=".6"/></g>`;

export function shell(kit) {
  const { color: c } = kit;
  const t = tones(kit);
  return `<path d="M-290 100C-288 14-236-74-150-110Q-120-120-90-120H90Q120-120 150-110C236-74 288 14 290 100Q0 134-290 100Z" fill="${t.shell}"/>
    <path d="M90-120Q120-120 150-110C236-74 288 14 290 100Q150 118 20 118C150 90 220 10 150-108Q120-120 90-120Z" fill="${t.shellShade}"/>
    ${scute(-128, -58, 92, 70, t)}${scute(-26, -66, 96, 74, t)}${scute(78, -62, 92, 72, t)}
    ${scute(-206, 38, 84, 84, t)}${scute(-104, 40, 96, 92, t)}${scute(2, 42, 98, 94, t)}${scute(108, 40, 96, 92, t)}${scute(208, 38, 82, 84, t)}
    <path d="M-288 88Q0 124 288 88Q300 104 280 116Q0 150-280 116Q-300 104-288 88Z" fill="${c.sand.shade}"/>
    <path d="M-286 90Q0 126 200 100Q60 128-120 124T-284 104Z" fill="${c.sand.base}"/>`;
}

export function cloth(kit) {
  const { color: c } = kit;
  const hem = 'a26 17 0 0 1-52 0'.repeat(9);
  const shape = `M196-106Q222-80 234-44${hem}Q-220-80-196-106Z`;
  const stripe = x => `<path d="M${x - 12}-100L${x + 12}-100L${(x + 12) * 1.2}-31Q${x * 1.2}-24 ${(x - 12) * 1.2}-31Z" fill="${c.lagoon.light}"/>`;
  return `<path d="${shape}" fill="${c.snow.shade}" transform="translate(3 7)"/>
    <path d="${shape}" fill="${c.snow.base}"/>
    ${[-130, -43.4, 43.4, 130].map(stripe).join('')}
    <path d="M196-106Q222-80 234-44a26 17 0 0 1-52 0a26 17 0 0 1-26 13C168-60 160-84 144-100Z" fill="${c.ink.base}" opacity=".08"/>
    <ellipse cx="0" cy="-108" rx="198" ry="19" fill="${c.snow.shade}"/><ellipse cx="0" cy="-111" rx="194" ry="16" fill="${c.snow.base}"/>
    <path d="M-150-113Q0-122 150-113" fill="none" stroke="${c.lagoon.light}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
}

export const tail = kit => {
  const t = tones(kit);
  return `<path d="M20-22C-14-24-44-4-54 20C-30 28 0 26 20 20Z" fill="${t.skinShade}"/><path d="M20-22C-14-24-40-8-50 14C-28 10-4 8 20 4Z" fill="${t.skin}"/>`;
};

// The neck reaches from inside the shell to wherever the head is.
export function neck(kit, x, y) {
  const t = tones(kit);
  const from = { x: 236, y: 62 };
  const to = { x: x - 26, y: y + 26 };
  const bend = { x: Math.max(from.x + 40, to.x - 4), y: from.y + 4 };
  const at = k => ({
    x: (1 - k) ** 2 * from.x + 2 * k * (1 - k) * bend.x + k * k * to.x,
    y: (1 - k) ** 2 * from.y + 2 * k * (1 - k) * bend.y + k * k * to.y,
  });
  const d = `M${from.x} ${from.y}Q${bend.x} ${bend.y} ${to.x} ${to.y}`;
  const wrinkle = k => {
    const p = at(k), q = at(k + 0.02);
    const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    return `<path transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})" d="M0-22Q9 0 0 20" fill="none" stroke="${t.skinShade}" stroke-width="5" stroke-linecap="round"/>`;
  };
  return `<path d="${d}" fill="none" stroke="${t.skinShade}" stroke-width="64" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${t.skin}" stroke-width="48" stroke-linecap="round" transform="translate(-7 -5)"/>${wrinkle(0.35)}${wrinkle(0.52)}${wrinkle(0.69)}`;
}

// --- the head, 176 x 148, snout to the right ---
export const foxglove = ({ color: c }) => `
  <path d="M-8 2C-12-20-27-34-30-54Q-38-70-23-72Q-16-64-8-74Q0-66 8-74Q16-64 23-72Q38-70 30-54C27-34 12-20 8 2Z" fill="${c.berry.light}"/>
  <path d="M8 2C12-20 27-34 30-54Q38-70 23-72Q16-64 8-74C16-46 8-24-2 2Z" fill="${c.berry.base}"/>
  <path d="M-23-64Q-10-56 0-60Q10-56 23-64Q12-44 0-44Q-12-44-23-64Z" fill="${c.berry.shade}"/>
  <g fill="${c.snow.base}"><circle cx="-9" cy="-34" r="4"/><circle cx="4" cy="-26" r="3.4"/><circle cx="8" cy="-39" r="3"/></g>
  <path d="M-11 6Q-15-10-6-10Q0-16 6-10Q15-10 11 6Z" fill="${c.leaf.base}"/>`;

export function skull(kit) {
  const { color: c } = kit;
  const t = tones(kit);
  return `<path d="M-84 2C-88-46-50-75-4-75C32-75 54-58 66-36C86-30 94-8 88 16C80 46 48 64 12 71C-34 78-80 54-84 2Z" fill="${t.skin}"/>
    <path d="M66-36C86-30 94-8 88 16C80 46 48 64 12 71C-26 77-60 62-76 34C-20 62 62 44 66-36Z" fill="${t.skinShade}"/>
    <path d="M-66-14Q-60-48-30-60" fill="none" stroke="${t.skinLight}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-34-74C-46-92-26-108-14-98C-4-88-16-78-23-86" fill="none" stroke="${c.snow.base}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-10-75C-14-92 6-98 12-90" fill="none" stroke="${c.snow.base}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="72" cy="-8" rx="4.5" ry="3.5" fill="${t.skinDeep}"/><ellipse cx="84" cy="-4" rx="3.5" ry="3" fill="${t.skinDeep}"/>
    <ellipse cx="-22" cy="26" rx="17" ry="12" fill="${c.coral.base}" opacity=".34"/>
    <path d="M-38-2L-46-6M-38 6L-47 6" stroke="${t.skinShade}" stroke-width="5" stroke-linecap="round"/>`;
}

export const jaw = (kit, pose = 'smile') => {
  const { color: c } = kit;
  const t = tones(kit);
  const line = d => `<path d="${d}" fill="none" stroke="${t.skinDeep}" stroke-width="7" stroke-linecap="round"/>`;
  return {
    smile: line('M8 38Q42 52 80 20'),
    oh: `<ellipse cx="54" cy="38" rx="13" ry="14" fill="${c.ink.shade}"/><ellipse cx="54" cy="46" rx="7" ry="5" fill="${c.coral.base}"/>`,
    sip: `<path d="M56 24Q74 16 80 26Q78 38 62 38Q52 34 56 24Z" fill="${c.ink.shade}"/>${line('M22 42Q36 46 48 40')}`,
    laugh: `<path d="M12 34Q46 44 80 16Q82 50 52 56Q22 58 12 34Z" fill="${c.ink.shade}"/><path d="M28 47Q48 34 64 50Q46 60 28 47Z" fill="${c.coral.base}"/>`,
  }[pose];
};

export const brows = ({ color: c }) => {
  const brow = 'M-20 6C-28-4-16-12-9-8C-5-16 7-16 10-9C18-12 26-2 18 6C10 2-10 2-20 6Z';
  return `<path d="${brow}" transform="translate(4 -44) rotate(-8)" fill="${c.snow.base}"/><path d="${brow}" transform="translate(50 -42) rotate(12) scale(.92)" fill="${c.snow.base}"/>`;
};

export const eyes = ({ art }, mood = 'old') => {
  const looks = { old: { lid: 0.2, look: [0.4, 0.3] }, open: {}, happy: { happy: true }, asleep: { asleep: true }, down: { lid: 0.2, look: [0.8, 1.8] } };
  return mood === 'wide' ? art.eyes(27, -21, 46, 14, { look: [0.3, 0] }) : art.eyes(27, -21, 46, 12.5, looks[mood]);
};

export const spectacles = ({ color: c }) => {
  const lens = x => `<path d="M${x - 20} 0H${x + 20}A20 21 0 0 1 ${x - 20} 0Z" fill="${c.snow.base}" fill-opacity=".45" stroke="${c.sun.shade}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M${x - 10} 6Q${x - 8} 12 ${x - 2} 14" fill="none" stroke="${c.snow.base}" stroke-width="4" stroke-linecap="round"/>`;
  return `<path d="M-22 0Q-46-8-62-4" fill="none" stroke="${c.sun.shade}" stroke-width="5" stroke-linecap="round"/>${lens(0)}${lens(47)}<path d="M20 1Q24-5 27 1" fill="none" stroke="${c.sun.shade}" stroke-width="5.5"/>`;
};
export const FLOWER_AT = { x: -66, y: -16, rot: -46 };
export const SPECS_AT = { x: 4, y: 0 };
