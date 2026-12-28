// Tipi's voice. Plays pregenerated audio clips when available for the active language,
// falling back to browser SpeechSynthesis, and always resolves on its own so no game ever waits forever.
import { getAudio, unlock } from './audio.js';
import { SPEECH_MANIFEST } from './speech-manifest.js';

let muted = false;
let lang = 'tr';
let voice = null;
let current = 0;
let talkingUntil = 0;
let last = { done: true };
let activeSource = null;
let activeHtmlAudio = null;
const bufferCache = new Map();
const pendingFetches = new Map();
const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

const PREFERRED = {
  en: [/samantha/i, /google uk english female/i, /google us english/i, /aria|jenny|libby|sonia/i, /karen|moira|tessa/i, /natural|enhanced|premium/i],
  tr: [/yelda/i, /google türkçe/i, /emel|ahmet/i, /filiz/i, /natural|enhanced|premium/i],
};

function chooseVoice() {
  const re = lang === 'tr' ? /^tr/i : /^en/i;
  const voices = (synth?.getVoices() || []).filter(v => re.test(v.lang));
  const prefs = PREFERRED[lang] || PREFERRED.en;
  voice = prefs.map(p => voices.find(v => p.test(v.name))).find(Boolean) || voices.find(v => v.localService) || voices[0] || null;
}
if (synth) {
  chooseVoice();
  synth.addEventListener?.('voiceschanged', chooseVoice);
}

export function setLang(next) {
  if (next !== 'en' && next !== 'tr') return;
  lang = next;
  hush();
  if (synth) chooseVoice();
}

const toParts = text => (Array.isArray(text) ? text : [text]).map(s => String(s || '').trim()).filter(Boolean);

function manifestEntries(parts, activeLang) {
  const table = SPEECH_MANIFEST[activeLang];
  if (!table || !parts.length) return null;
  const entries = parts.map(p => table[p]);
  return entries.every(Boolean) ? entries : null;
}

export function estimate(text, activeLang = lang) {
  const parts = toParts(text);
  if (!parts.length) return 0;
  const entries = manifestEntries(parts, activeLang);
  if (entries) return entries.reduce((sum, [, d]) => sum + d, 0) + Math.max(0, entries.length - 1) * 70;
  const joined = parts.join(' ');
  return 420 + joined.length * 62;
}

export function setMuted(v) {
  muted = v;
  if (v) hush();
}

// ms until the line being spoken is probably over
export const remaining = () => Math.max(0, talkingUntil - performance.now());

function stopAudioPlayback() {
  if (activeSource) {
    const src = activeSource;
    activeSource = null;
    try { src.onended = null; src.stop(); } catch { /* already stopped */ }
  }
  if (activeHtmlAudio) {
    const a = activeHtmlAudio;
    activeHtmlAudio = null;
    try { a.onended = a.onerror = null; a.pause(); a.src = ''; } catch { /* ignore */ }
  }
}

export function hush() {
  current++;
  talkingUntil = 0;
  stopAudioPlayback();
  try { synth?.cancel(); } catch { /* some browsers throw when idle */ }
}

function clipUrl(activeLang, hash) {
  return new URL(`../../assets/audio/speech/${activeLang}/${hash}.mp3`, import.meta.url).href;
}

function loadBuffer(ctx, activeLang, hash) {
  const key = `${activeLang}/${hash}`;
  if (bufferCache.has(key)) return Promise.resolve(bufferCache.get(key));
  if (pendingFetches.has(key)) return pendingFetches.get(key);
  const p = fetch(clipUrl(activeLang, hash))
    .then(r => (r.ok ? r.arrayBuffer() : null))
    .then(ab => (ab ? ctx.decodeAudioData(ab) : null))
    .then(decoded => {
      pendingFetches.delete(key);
      if (decoded) bufferCache.set(key, decoded);
      return decoded;
    })
    .catch(() => {
      pendingFetches.delete(key);
      return null;
    });
  pendingFetches.set(key, p);
  return p;
}

// Warm up a set of lines so the very first menu tap plays immediately.
export function preloadLines(texts, activeLang = lang) {
  const audio = getAudio();
  if (!audio) return;
  for (const t of texts) {
    const entries = manifestEntries(toParts(t), activeLang);
    if (!entries) continue;
    for (const [hash] of entries) loadBuffer(audio.ctx, activeLang, hash);
  }
}

let queueTail = Promise.resolve();

function playOneClip(activeLang, hash, mine) {
  return new Promise(resolve => {
    if (mine !== current || muted) return resolve('cut');
    unlock();
    const audio = getAudio();
    if (audio && audio.ctx.state === 'running') {
      loadBuffer(audio.ctx, activeLang, hash).then(buf => {
        if (mine !== current || muted) return resolve('cut');
        if (!buf) return resolve('err');
        try {
          stopAudioPlayback();
          const src = audio.ctx.createBufferSource();
          src.buffer = buf;
          const gain = audio.ctx.createGain();
          gain.gain.value = 1.05;
          src.connect(gain).connect(audio.master);
          activeSource = src;
          src.onended = () => {
            if (activeSource === src) activeSource = null;
            resolve(mine === current ? 'end' : 'cut');
          };
          src.start();
        } catch {
          resolve('err');
        }
      });
      return;
    }
    // Fallback when AudioContext is not yet running (e.g. before unlock completes)
    try {
      stopAudioPlayback();
      const el = new Audio(clipUrl(activeLang, hash));
      activeHtmlAudio = el;
      const done = why => {
        if (activeHtmlAudio === el) activeHtmlAudio = null;
        el.onended = el.onerror = null;
        resolve(why);
      };
      el.onended = () => done(mine === current ? 'end' : 'cut');
      el.onerror = () => done('err');
      el.play().catch(() => done('err'));
    } catch {
      resolve('err');
    }
  });
}

// Speaks, and calls onEnd when the line is over or onCut when another line took its place.
// patience: ms a queued line waits for the one before it. Some voices never tell that they are done.
export function speak(text, { queue, onEnd, onCut, patience, lang: activeLang = lang } = {}) {
  if (muted) return false;
  const parts = toParts(text);
  if (!parts.length) return false;

  const entries = manifestEntries(parts, activeLang);
  if (entries) {
    if (!queue) {
      hush();
      queueTail = Promise.resolve();
    }
    const mine = current;
    const dur = entries.reduce((sum, [, d]) => sum + d, 0) + Math.max(0, entries.length - 1) * 70;
    const base = queue ? Math.max(performance.now(), talkingUntil) : performance.now();
    talkingUntil = base + dur;

    // Start downloading all clips right away even while queued behind a previous line.
    const audio = getAudio();
    if (audio) entries.forEach(([hash]) => loadBuffer(audio.ctx, activeLang, hash));

    const prev = queue ? queueTail : Promise.resolve();
    const waitPrev = patience
      ? Promise.race([prev, new Promise(r => setTimeout(r, patience))])
      : prev;

    const run = waitPrev.then(async () => {
      if (mine !== current || muted) {
        onCut?.();
        return;
      }
      for (let i = 0; i < entries.length; i++) {
        const res = await playOneClip(activeLang, entries[i][0], mine);
        if (res !== 'end' || mine !== current) {
          onCut?.();
          return;
        }
        if (i < entries.length - 1) await new Promise(r => setTimeout(r, 65));
      }
      if (mine === current) onEnd?.();
      else onCut?.();
    });
    queueTail = run.catch(() => {});
    return true;
  }

  // Fallback: browser Web Speech API (used for English and any uncached line)
  if (!synth || !voice) return false;
  if (!queue) hush();
  const mine = current;
  const before = last;
  const me = (last = { done: false });
  const joined = parts.join(' ');
  talkingUntil = performance.now() + remaining() + estimate(joined, activeLang);
  const u = new SpeechSynthesisUtterance(joined);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.95;
  u.pitch = 1.2;
  u.onend = u.onerror = () => { me.done = true; if (mine === current) onEnd?.(); else onCut?.(); };
  if (patience) setTimeout(() => { if (!before.done && !me.done && mine === current) speak(joined, { onEnd, onCut, lang: activeLang }); }, patience);
  try {
    synth.speak(u);
  } catch {
    return false;
  }
  return true;
}
