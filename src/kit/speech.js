// Tipi's voice. Many devices have no speech voices, so every line also resolves on its own
// after a believable time and no game ever waits forever.

let muted = false;
let voice = null;
let current = 0;
let talkingUntil = 0;
let last = { done: true };
const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

const PREFERRED = [/samantha/i, /google uk english female/i, /google us english/i, /aria|jenny|libby|sonia/i, /karen|moira|tessa/i, /natural|enhanced|premium/i];

function chooseVoice() {
  const voices = (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang));
  voice = PREFERRED.map(re => voices.find(v => re.test(v.name))).find(Boolean) || voices.find(v => v.localService) || voices[0] || null;
}
if (synth) {
  chooseVoice();
  synth.addEventListener?.('voiceschanged', chooseVoice);
}

export const estimate = text => 420 + text.length * 62;

export function setMuted(v) {
  muted = v;
  if (v) hush();
}

// ms until the line being spoken is probably over
export const remaining = () => Math.max(0, talkingUntil - performance.now());

export function hush() {
  current++;
  talkingUntil = 0;
  try { synth?.cancel(); } catch { /* some browsers throw when idle */ }
}

// Speaks, and calls onEnd when the line is over or onCut when another line took its place.
// patience: ms a queued line waits for the one before it. Some voices never tell that they are done.
export function speak(text, { queue, onEnd, onCut, patience }) {
  if (!synth || muted || !voice) return false;
  if (!queue) hush();
  const mine = current;
  const before = last;
  const me = (last = { done: false });
  talkingUntil = performance.now() + remaining() + estimate(text);
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.95;
  u.pitch = 1.2;
  u.onend = u.onerror = () => { me.done = true; if (mine === current) onEnd(); else onCut?.(); };
  if (patience) setTimeout(() => { if (!before.done && !me.done && mine === current) speak(text, { onEnd, onCut }); }, patience);
  try {
    synth.speak(u);
  } catch {
    return false;
  }
  return true;
}
