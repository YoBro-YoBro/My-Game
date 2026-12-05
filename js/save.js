'use strict';
// Persistent progress in localStorage (survives closing the game). Versioned, validated on load.
const Save = (() => {
  const KEY = 'milo-quickstep-save-v1';
  const fresh = () => ({
    v: 1,
    settings: { music: 0.5, sfx: 0.8, amb: 0.35, textSpeed: 1, animSpeed: 1, shake: true, graphics: 'high' },
    current: null,            // {chapter, node}
    unlocked: { 1: true },
    completed: {},            // chapter -> true
    endings: {},              // ending node id -> timestamp
    failures: {},             // fail node id -> count
    choices: {},              // decision node id -> {choiceIndex: 'ok'|'fail'|'end'}
    flags: {},                // cross-chapter story flags
    achievements: {},         // id -> timestamp
    stats: { fails: 0, retries: 0, choices: 0, playTime: 0, endingsSeen: 0, qteWins: 0, spoon: 0, poke: 0, codeTries: 0 },
  });
  let data = fresh(), storageOk = true;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.v === 1) {
          const f = fresh();
          data = Object.assign(f, d, { settings: Object.assign(f.settings, d.settings), stats: Object.assign(f.stats, d.stats) });
        }
      }
    } catch (e) { console.warn('Save data unreadable, starting fresh.', e); data = fresh(); }
    return data;
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); storageOk = true; }
    catch (e) { storageOk = false; console.warn('Could not save progress', e); }
  }
  function reset() { const s = data.settings; data = fresh(); data.settings = s; write(); }
  function exportStr() { return btoa(unescape(encodeURIComponent(JSON.stringify(data)))); }
  function importStr(str) {
    const d = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
    if (!d || d.v !== 1 || typeof d.endings !== 'object') throw new Error('Not a valid save code');
    const f = fresh();
    data = Object.assign(f, d, { settings: Object.assign(f.settings, d.settings), stats: Object.assign(f.stats, d.stats) });
    write();
  }
  return { load, write, reset, exportStr, importStr, get d() { return data; }, get ok() { return storageOk; } };
})();
