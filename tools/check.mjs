// Static rules every game must follow. Usage: node tools/check.mjs <id>... | --all
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const sfxNames = new Set([...readFileSync(new URL('src/kit/audio.js', root), 'utf8').split('const SFX = {')[1].split('\nfunction horn')[0].matchAll(/^ {2}(\w+): \(t/gm)].map(m => m[1]));

const FORBIDDEN = [
  [/\b(setTimeout|setInterval|requestAnimationFrame)\b/, 'use kit.after / kit.every / kit.frame'],
  [/\bMath\.random\b/, 'use kit.rand / kit.int / kit.pick / kit.chance'],
  [/\b(Date\.now|new Date|performance\.now)\b/, 'use kit.frame time'],
  [/(?<![.\w])(window|globalThis|localStorage|speechSynthesis)\s*\.|(?<![.\w])(fetch|AudioContext)\s*\(/, 'games only talk to the kit'],
  [/\bdocument\./, 'games only talk to the kit'],
  [/\baddEventListener\b/, 'use kit.tap / drag / hold / trace / pointer'],
  [/https?:\/\/(?!www\.w3\.org)/, 'no external resources'],
  [/<(image|foreignObject|script|style)\b/, 'plain SVG shapes only'],
];
const EMOJI = /\p{Extended_Pictographic}/u;

export function checkGame(id) {
  const problems = [];
  const warnings = [];
  const dir = new URL(`games/${id}/`, root);
  const read = name => readFileSync(new URL(name, dir), 'utf8');
  for (const f of ['game.json', 'icon.svg', 'index.js']) if (!existsSync(new URL(f, dir))) problems.push(`missing ${f}`);
  if (problems.length) return { problems, warnings };

  let meta = {};
  try { meta = JSON.parse(read('game.json')); } catch (e) { problems.push(`game.json: ${e.message}`); }
  for (const k of ['id', 'title', 'land', 'lane', 'say', 'skill']) if (typeof meta[k] !== 'string' || !meta[k]) problems.push(`game.json: "${k}" is missing`);
  if (meta.id !== id) problems.push(`game.json: id "${meta.id}" should be "${id}"`);
  if ((meta.title || '').length > 20) problems.push('game.json: title is too long for the menu (20 characters)');

  const icon = read('icon.svg');
  if (!/viewBox="0 0 240 240"/.test(icon)) problems.push('icon.svg: needs viewBox="0 0 240 240"');
  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(icon)) problems.push('icon.svg: needs xmlns');
  if (/<text|<script|<image|<foreignObject/.test(icon)) problems.push('icon.svg: no text, script or images');
  if (icon.length > 40000) problems.push('icon.svg: over 40 KB');

  const files = readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.js'));
  let all = '';
  for (const f of files) {
    const src = read(f);
    all += src;
    try {
      execFileSync(process.execPath, ['--check', fileURLToPath(new URL(f, dir))], { stdio: 'pipe' });
    } catch (e) {
      problems.push(`${f}: ${String(e.stderr).split('\n').slice(0, 5).join(' ')}`);
    }
    src.split('\n').forEach((line, i) => {
      const code = line.replace(/^\s*(\/\/|\*).*$/, '');
      for (const [re, why] of FORBIDDEN) if (re.test(code)) problems.push(`${f}:${i + 1}: ${re.exec(code)[0]} is not allowed, ${why}`);
      if (EMOJI.test(code)) problems.push(`${f}:${i + 1}: no emoji or pictographs`);
      for (const m of code.matchAll(/\bid="([^"]*)"/g)) {
        if (!m[1].startsWith(id) && !m[1].startsWith('${')) problems.push(`${f}:${i + 1}: svg id "${m[1]}" must start with "${id}"`);
      }
      for (const m of code.matchAll(/\bsfx\('([^']+)'/g)) if (!sfxNames.has(m[1])) problems.push(`${f}:${i + 1}: unknown sound "${m[1]}"`);
      if (/<text\b/.test(code)) warnings.push(`${f}:${i + 1}: <text>, make sure it is only a digit or letter used as a picture`);
    });
    for (const m of src.matchAll(/from\s+'([^']+)'/g)) if (!m[1].startsWith('./')) problems.push(`${f}: import "${m[1]}" leaves the game folder`);
  }
  for (const need of ['kit.nextMove(', 'kit.onLayout(', 'kit.progress(', 'kit.win(', 'kit.instruction(']) {
    if (!all.includes(need)) problems.push(`never calls ${need})`);
  }
  if (!/export default (async )?function/.test(read('index.js'))) problems.push('index.js: export default async function start(kit)');
  return { problems, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let ids = process.argv.slice(2).filter(a => !a.startsWith('--'));
  if (process.argv.includes('--all')) ids = readdirSync(new URL('games/', root)).filter(d => existsSync(new URL(`games/${d}/index.js`, root)));
  if (!ids.length) { console.error('Usage: node tools/check.mjs <id>... | --all'); process.exit(2); }
  let bad = 0;
  for (const id of ids) {
    const { problems, warnings } = checkGame(id);
    bad += problems.length;
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${id}`);
    problems.forEach(p => console.log(`     ${p}`));
    warnings.forEach(w => console.log(`     warning: ${w}`));
  }
  process.exit(bad ? 1 : 0);
}
