// Stickers and settings live only on this device.
const KEY = 'tipitooo.v1';
const data = { won: {}, muted: false, lang: 'tr', games: {} };
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  const isTable = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (isTable(saved.won)) data.won = saved.won;
  if (isTable(saved.games)) data.games = saved.games;
  data.muted = saved.muted === true;
  if (saved.lang === 'en' || saved.lang === 'tr') data.lang = saved.lang;
} catch { /* private mode or damaged data: start fresh */ }

const flush = () => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
};

export const store = {
  get muted() { return data.muted; },
  set muted(v) { data.muted = v; flush(); },
  get lang() { return data.lang; },
  set lang(v) { if (v === 'en' || v === 'tr') { data.lang = v; flush(); } },
  wins: id => Number(data.won[id]) || 0,
  addWin(id) { data.won[id] = store.wins(id) + 1; flush(); },
  clearWins() { data.won = {}; data.games = {}; flush(); },
  loadGame: (id, key, fallback) => data.games[id]?.[key] ?? fallback,
  saveGame(id, key, value) { data.games[id] = { ...data.games[id], [key]: value }; flush(); },
};
