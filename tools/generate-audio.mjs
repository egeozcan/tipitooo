// Pregenerates studio-quality SFX and Turkish speech clips via fal.ai ElevenLabs models,
// trims silence with ffmpeg, measures exact durations, and writes src/kit/speech-manifest.js.
// Usage: FAL_KEY=... node tools/generate-audio.mjs [--sfx] [--speech] [--concurrency 12]
// Or:    FAL_KEY_FILE=/path/to/key node tools/generate-audio.mjs --sfx --speech
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { getAllTurkishLines } from './extract-tr-lines.mjs';

const root = resolve(new URL('..', import.meta.url).pathname);
const sfxDir = join(root, 'assets/audio/sfx');
const speechDir = join(root, 'assets/audio/speech/tr');
const manifestPath = join(root, 'src/kit/speech-manifest.js');

mkdirSync(sfxDir, { recursive: true });
mkdirSync(speechDir, { recursive: true });

const key = (process.env.FAL_KEY || (process.env.FAL_KEY_FILE && readFileSync(process.env.FAL_KEY_FILE, 'utf8')) || '').trim();
if (!key) {
  console.error('Set FAL_KEY or FAL_KEY_FILE');
  process.exit(2);
}

const args = process.argv.slice(2);
const wantSfx = args.includes('--sfx') || (!args.includes('--sfx') && !args.includes('--speech'));
const wantSpeech = args.includes('--speech') || (!args.includes('--sfx') && !args.includes('--speech'));
const force = args.includes('--force');
const concIdx = args.indexOf('--concurrency');
const CONCURRENCY = concIdx >= 0 ? Number(args[concIdx + 1]) || 10 : 12;

export const hashLine = text => createHash('sha1').update(text).digest('hex').slice(0, 12);

const SFX_SPECS = {
  pop: [0.5, 'Cute bright cartoon bubble pop sound effect, playful children game UI tap, clean studio audio, single short pop'],
  tap: [0.5, 'Soft warm wooden marimba tap click, cute children game button press, single short crisp clean sound effect'],
  grab: [0.5, 'Playful soft upward cartoon bloop pickup sound effect, light wooden xylophone chirp, single short clean studio audio'],
  drop: [0.5, 'Gentle playful downward cartoon plop landing sound effect, soft cushioned bounce, single short clean studio audio'],
  boing: [0.8, 'Cute bouncy cartoon spring boing sound effect, playful rubbery wobble, lighthearted children game, clean studio audio'],
  whoosh: [0.6, 'Light airy whimsical cartoon whoosh swoosh sound effect, gentle breeze swish, single clean studio audio'],
  ding: [0.9, 'Bright magical glockenspiel bell ding chime, warm sparkling children game success tone, single clean studio audio'],
  sparkle: [1.0, 'Magical fairy dust harp glissando sparkle shimmer sound effect, bright cute twinkling chimes, clean studio audio'],
  splash: [0.9, 'Playful cartoon water splash plop with tiny bubbles, cheerful bathtub splash, clean studio sound effect'],
  chomp: [0.7, 'Cute playful cartoon chomp munch two crunchy bites sound effect, funny children game eating, clean studio audio'],
  giggle: [0.9, 'Cute playful lighthearted cartoon tiny creature giggle chuckle sound effect, cheerful storybook joy, clean studio audio'],
  snore: [1.6, 'Funny gentle cartoon sleeping snore inhale and soft whistle exhale, cute cozy storybook character snoring, clean studio audio'],
  sneeze: [1.0, 'Funny cute cartoon character achoo sneeze sound effect, playful lighthearted comic sneeze, clean studio audio'],
  squeak: [0.5, 'Cute bright rubber duck toy squeak sound effect, single short playful squeak, clean studio audio'],
  thud: [0.5, 'Soft comical cartoon padded thud thump landing sound effect, gentle bouncy low drum thump, single clean studio audio'],
  slide: [0.8, 'Playful upward cartoon slide whistle glissando sound effect, cheerful whimsical comedy whistle, clean studio audio'],
  click: [0.5, 'Crisp tiny wooden toy switch click snap sound effect, single clean tactile button click, studio audio'],
  bubble: [0.5, 'Cute single underwater water bubble bloop pop sound effect, bright cheerful cartoon bubble, clean studio audio'],
  yay: [1.2, 'Cheerful bright children game celebration fanfare, happy rising marimba and glockenspiel arpeggio chime, clean studio audio'],
  toot: [1.1, 'Playful funny cartoon brass party horn toot-toot-tooot fanfare, cheeky cheerful toy trumpet three-note flourish, clean studio audio'],
  munch: [0.7, 'Cute quick crispy cartoon nibbling crunch munch sound effect, happy little animal snacking, clean studio audio'],
  pluck: [0.6, 'Warm playful pizzicato string ukulele pluck note, cheerful cute children game string pluck, single clean studio audio'],
  shaker: [0.5, 'Crisp light wooden maraca shaker shake sound effect, single gentle rhythmic rattle, clean studio audio'],
  drum: [0.6, 'Warm bouncy cartoon bongo tom drum hit boom sound effect, single playful soft percussion thump, clean studio audio'],
  hum: [0.9, 'Gentle warm whimsical musical kazoo hum glide sound effect, cheerful cozy cartoon tone, clean studio audio'],
  rustle: [0.6, 'Crisp gentle rustling forest leaves bush sound effect, playful hiding rustle, clean studio audio'],
};

async function callFal(endpoint, body, retries = 4) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`https://fal.run/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 429 || res.status >= 500) {
        const wait = Math.min(15000, 1000 * 2 ** attempt + Math.random() * 500);
        await new Promise(r => setTimeout(r, wait));
        continue;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(`${endpoint} HTTP ${res.status}: ${JSON.stringify(data).slice(0, 240)}`);
      const audioUrl = data?.audio?.url;
      if (!audioUrl) throw new Error(`No audio URL from ${endpoint}`);
      const audioRes = await fetch(audioUrl);
      if (!audioRes.ok) throw new Error(`Download failed HTTP ${audioRes.status}`);
      return Buffer.from(await audioRes.arrayBuffer());
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1000 * attempt));
    }
  }
}

function processAudio(rawBuf, outPath, { isSfx }) {
  const tmp = `${outPath}.raw.mp3`;
  writeFileSync(tmp, rawBuf);
  try {
    // Trim dead leading/trailing silence; normalize loudness for consistent volume across all clips.
    const filter = isSfx
      ? 'silenceremove=start_periods=1:start_silence=0:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-46dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11'
      : 'silenceremove=start_periods=1:start_silence=0.01:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-48dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11';
    execFileSync('ffmpeg', [
      '-y', '-v', 'error', '-i', tmp,
      '-af', filter,
      '-ac', '1', '-ar', '44100', '-b:a', isSfx ? '64k' : '48k',
      outPath,
    ]);
    // Safety: if overly aggressive trim emptied a very soft clip, fall back to simple transcode.
    if (!existsSync(outPath) || statSync(outPath).size < 400) {
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-ac', '1', '-ar', '44100', '-b:a', isSfx ? '64k' : '48k', outPath]);
    }
  } finally {
    if (existsSync(tmp)) unlinkSync(tmp);
  }
}

function probeMs(filePath) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath], { encoding: 'utf8' }).trim();
  const sec = Number(out);
  return Number.isFinite(sec) && sec > 0 ? Math.round(sec * 1000) : 1000;
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  let done = 0;
  const errors = [];
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      try {
        await worker(items[i], i);
      } catch (err) {
        errors.push({ item: items[i], error: err.message });
        console.error(`FAIL [${i + 1}/${items.length}]: ${err.message}`);
      }
      done++;
      if (done % 50 === 0 || done === items.length) {
        console.log(`Progress: ${done}/${items.length} (${errors.length} errors)`);
      }
    }
  }));
  return errors;
}

if (wantSfx) {
  const entries = Object.entries(SFX_SPECS);
  console.log(`Generating ${entries.length} SFX with fal-ai/elevenlabs/sound-effects/v3...`);
  const errs = await runPool(entries, Math.min(8, CONCURRENCY), async ([name, [dur, prompt]]) => {
    const outPath = join(sfxDir, `${name}.mp3`);
    if (!force && existsSync(outPath) && statSync(outPath).size > 500) return;
    const raw = await callFal('fal-ai/elevenlabs/sound-effects/v3', {
      text: prompt,
      duration_seconds: dur,
      prompt_influence: 0.6,
      output_format: 'mp3_44100_64',
    });
    processAudio(raw, outPath, { isSfx: true });
    console.log(`  sfx/${name}.mp3 (${probeMs(outPath)} ms, ${statSync(outPath).size} B)`);
  });
  if (errs.length) {
    console.error('SFX errors:', errs);
    process.exit(1);
  }
}

if (wantSpeech) {
  const lines = getAllTurkishLines();
  console.log(`Generating ${lines.length} Turkish speech clips with fal-ai/elevenlabs/tts/eleven-v3 (voice: Laura)...`);
  const errs = await runPool(lines, CONCURRENCY, async text => {
    const id = hashLine(text);
    const outPath = join(speechDir, `${id}.mp3`);
    if (!force && existsSync(outPath) && statSync(outPath).size > 500) return;
    let raw;
    try {
      raw = await callFal('fal-ai/elevenlabs/tts/eleven-v3', {
        text,
        voice: 'Laura',
        language_code: 'tr',
        stability: 0.45,
        output_format: 'mp3_44100_64',
      }, 2);
    } catch (e) {
      if (!String(e.message).includes('422')) throw e;
      raw = await callFal('fal-ai/elevenlabs/tts/multilingual-v2', {
        text,
        voice: 'Laura',
        language_code: 'tr',
        stability: 0.45,
      });
    }
    processAudio(raw, outPath, { isSfx: false });
  });
  if (errs.length) {
    console.error(`${errs.length} speech errors (re-run to retry failed clips):`, errs.slice(0, 10));
    process.exit(1);
  }

  // Remove stale orphaned mp3 files and build src/kit/speech-manifest.js
  const keep = new Set(lines.map(t => `${hashLine(t)}.mp3`));
  const { readdirSync } = await import('node:fs');
  for (const f of readdirSync(speechDir)) {
    if (f.endsWith('.mp3') && !keep.has(f)) unlinkSync(join(speechDir, f));
  }
  const trMap = {};
  let totalBytes = 0;
  for (const text of lines) {
    const id = hashLine(text);
    const file = join(speechDir, `${id}.mp3`);
    if (!existsSync(file)) continue;
    totalBytes += statSync(file).size;
    trMap[text] = [id, probeMs(file)];
  }
  const js = `// Generated by tools/generate-audio.mjs. Maps spoken text to [fileHash, durationMs].\nexport const SPEECH_MANIFEST = {\n  tr: ${JSON.stringify(trMap, null, 2)},\n};\n`;
  writeFileSync(manifestPath, js);
  console.log(`Wrote ${manifestPath}: ${Object.keys(trMap).length} clips, ${(totalBytes / 1024 / 1024).toFixed(2)} MB total`);
}
