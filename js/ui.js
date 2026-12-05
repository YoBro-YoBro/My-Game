'use strict';
// DOM interface: menus, choice cards, failure/ending cards, interactive challenges, toasts.
const UI = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let screenStack = [], act = null, typeTimer = null;

  function show(el, html) { el.innerHTML = html; el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); el.innerHTML = ''; }
  function bind(root) {
    root.querySelectorAll('[data-act]').forEach(b => {
      b.addEventListener('mouseenter', () => Sound.play('hover'));
      b.addEventListener('click', e => { e.stopPropagation(); Sound.resume(); const fn = ACTIONS[b.dataset.act]; if (fn) fn(b.dataset.arg, b); });
    });
  }
  const btn = (label, a, arg = '', cls = '') => `<button class="btn ${cls}" data-act="${a}" data-arg="${esc(arg)}">${label}</button>`;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  const thumbs = {};
  const thumb = name => thumbs[name] || (thumbs[name] = BG.thumb(name || 'title'));
  function chapterProgress(n) {
    const d = Save.d, fails = Story.inCh(n, 'fail'), ends = Story.inCh(n, 'ending');
    const f = fails.filter(x => d.failures[x.id]).length, e = ends.filter(x => d.endings[x.id]).length;
    return { f, e, ft: fails.length, et: ends.length, pct: pct(f + e, fails.length + ends.length) };
  }
  function totals() {
    const all = Story.all(), d = Save.d;
    const fails = all.filter(n => n.kind === 'fail'), ends = all.filter(n => n.kind === 'ending');
    return { f: fails.filter(n => d.failures[n.id]).length, ft: fails.length, e: ends.filter(n => d.endings[n.id]).length, et: ends.length };
  }

  // ---------- screens
  function openScreen(fn, arg) { screenStack.push([fn, arg]); render(); }
  function render() { const top = screenStack[screenStack.length - 1]; if (!top) return hide($('#screen')); SCREENS[top[0]](top[1]); bind($('#screen')); }
  function back() { Sound.play('back'); screenStack.pop(); if (!screenStack.length && Game.paused) Game.pause(false); else render(); }
  function closeScreens() { screenStack = []; hide($('#screen')); }

  const SCREENS = {
    main() {
      const cur = Save.d.current, t = totals();
      show($('#screen'), `<div class="menu-main">
        <div class="logo"><div class="logo-top">MILO QUICKSTEP</div><div class="logo-sub">The Getaway Collection</div></div>
        <div class="menu-buttons">
          ${cur ? btn(`▶ Continue <small>Ch.${cur.chapter}: ${esc(Story.chapters[cur.chapter].title)}</small>`, 'continue', '', 'big') : btn('▶ Play', 'play', '', 'big')}
          ${btn('📚 Chapter Select', 'open', 'chapters')}
          ${btn('🏅 Achievements', 'open', 'achievements')}
          ${btn('📊 Statistics', 'open', 'stats')}
          ${btn('⚙️ Settings', 'open', 'settings')}
          ${btn('🚪 Exit Game', 'exit')}
        </div>
        <div class="menu-foot">Endings ${t.e}/${t.et} · Failures ${t.f}/${t.ft} · ${Save.ok ? 'Progress saves automatically' : '⚠ Saving unavailable in this browser'}</div>
      </div>`);
    },
    chapters() {
      const d = Save.d;
      const cards = [1, 2, 3, 4, 5, 6].map(n => {
        const ch = Story.chapters[n], un = !!d.unlocked[n], p = chapterProgress(n);
        const ends = Story.inCh(n, 'ending').map(e => `<li class="${d.endings[e.id] ? 'got' : ''}">${d.endings[e.id] ? '★ ' + esc(e.ending.title) : '☆ ???'}</li>`).join('');
        return `<div class="ch-card ${un ? '' : 'locked'} ${d.completed[n] ? 'done' : ''}" ${un ? `data-act="chapter" data-arg="${n}"` : ''} tabindex="${un ? 0 : -1}">
          <div class="ch-thumb" style="background-image:url(${thumb(ch.thumb)})">${d.completed[n] ? '<b>✔ COMPLETE</b>' : ''}</div>
          <div class="ch-num">${un ? n : '🔒'}</div>
          <div class="ch-title">${un ? esc(ch.title) : 'Locked'}</div>
          <div class="ch-blurb">${un ? esc(ch.blurb) : `Finish Chapter ${n - 1} to unlock.`}</div>
          <div class="bar"><i style="width:${p.pct}%"></i></div>
          <div class="ch-meta">${p.pct}% · Endings ${p.e}/${p.et} · Failures ${p.f}/${p.ft}</div>
          ${un ? `<ul class="ch-ends">${ends}</ul>` : ''}
        </div>`;
      }).join('');
      show($('#screen'), `<div class="panel wide"><h2>Chapter Select</h2><div class="ch-grid">${cards}</div><div class="row">${btn('← Back', 'back')}</div></div>`);
    },
    achievements() {
      const d = Save.d, got = Achievements.LIST.filter(a => d.achievements[a.id]).length;
      const items = Achievements.LIST.map(a => { const u = !!d.achievements[a.id], hidden = a.secret && !u;
        return `<div class="ach ${u ? 'got' : ''}"><div class="ach-ic">${hidden ? '❓' : a.icon}</div><div><b>${hidden ? 'Secret Achievement' : esc(a.name)}</b><span>${hidden ? 'Keep experimenting...' : esc(a.desc)}</span></div>${u ? '<em>✔</em>' : ''}</div>`; }).join('');
      show($('#screen'), `<div class="panel wide"><h2>Achievements <small>${got}/${Achievements.LIST.length}</small></h2><div class="ach-grid">${items}</div><div class="row">${btn('← Back', 'back')}</div></div>`);
    },
    stats(tab = 'stats') {
      const d = Save.d, s = d.stats, t = totals();
      const tabs = `<div class="tabs">${btn('Statistics', 'tab', 'stats', tab === 'stats' ? 'on' : '')}${btn('Failure Collection', 'tab', 'fails', tab === 'fails' ? 'on' : '')}${btn('Endings', 'tab', 'ends', tab === 'ends' ? 'on' : '')}</div>`;
      let body = '';
      if (tab === 'stats') {
        const mins = Math.floor(s.playTime / 60), rows = [
          ['Total failures', s.fails], ['Unique failures found', `${t.f} / ${t.ft}`], ['Endings discovered', `${t.e} / ${t.et}`],
          ['Chapters completed', `${Object.keys(d.completed).length} / 6`], ['Choices made', s.choices], ['Retries', s.retries],
          ['Reaction challenges won', s.qteWins], ['Achievements', `${Object.keys(d.achievements).length} / ${Achievements.LIST.length}`],
          ['Time played', `${Math.floor(mins / 60)}h ${mins % 60}m`], ['Spoons chosen', s.spoon]];
        body = `<table class="stats">${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
          <h3>Per chapter</h3><table class="stats">${[1, 2, 3, 4, 5, 6].map(n => { const p = chapterProgress(n); return `<tr><td>${n}. ${esc(Story.chapters[n].title)}</td><td>${p.pct}%</td></tr>`; }).join('')}</table>`;
      } else {
        const kind = tab === 'fails' ? 'fail' : 'ending';
        body = [1, 2, 3, 4, 5, 6].map(n => {
          const list = Story.inCh(n, kind).map(x => { const got = kind === 'fail' ? d.failures[x.id] : d.endings[x.id];
            const title = kind === 'fail' ? x.title : x.ending.title;
            return got ? `<div class="coll got"><b>${esc(title)}</b>${kind === 'fail' ? `<span>×${got}</span>` : ''}${btn('▶ Watch', 'watch', x.id, 'small')}</div>` : `<div class="coll"><b>???</b></div>`; }).join('');
          return `<h3>${n}. ${esc(Story.chapters[n].title)}</h3><div class="coll-grid">${list}</div>`;
        }).join('');
      }
      show($('#screen'), `<div class="panel wide"><h2>Statistics</h2>${tabs}<div class="scroll">${body}</div><div class="row">${btn('← Back', 'back')}</div></div>`);
    },
    settings() {
      const s = Save.d.settings;
      const slider = (k, label) => `<label class="set"><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${s[k]}" data-set="${k}"><output>${Math.round(s[k] * 100)}%</output></label>`;
      const sel = (k, label, opts) => `<label class="set"><span>${label}</span><select data-set="${k}">${opts.map(o => `<option value="${o[0]}" ${String(s[k]) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
      show($('#screen'), `<div class="panel"><h2>Settings</h2>
        ${slider('music', '🎵 Music volume')}${slider('sfx', '🔊 Sound effects')}${slider('amb', '🌬️ Ambience')}
        ${sel('animSpeed', '🎬 Animation speed', [[1, 'Normal'], [1.5, 'Fast'], [2, 'Very fast']])}
        ${sel('textSpeed', '💬 Narration text', [[1, 'Typewriter'], [0, 'Instant']])}
        ${sel('shake', '📳 Screen shake', [['true', 'On'], ['false', 'Off']])}
        ${sel('graphics', '🖥️ 3D graphics', [['high', 'High (real-time shadows)'], ['low', 'Low (faster)']])}
        <div class="row">${btn('⛶ Toggle Fullscreen', 'fullscreen')}</div>
        <h3>Save data</h3>
        <div class="row">${btn('📤 Export Save', 'export')}${btn('📥 Import Save', 'import')}${btn('🗑️ Reset Progress', 'reset', '', 'danger')}</div>
        <textarea id="savebox" class="hidden" spellcheck="false" placeholder="Paste a save code here"></textarea>
        <div class="row">${btn('← Back', 'back')}</div></div>`);
      $('#screen').querySelectorAll('[data-set]').forEach(el => el.addEventListener('input', () => {
        const k = el.dataset.set; let v = el.value;
        if (el.type === 'range') { v = +v; el.nextElementSibling.textContent = Math.round(v * 100) + '%'; }
        else if (k === 'shake') v = v === 'true'; else if (k !== 'graphics') v = +v;
        s[k] = v; applySettings(); Save.write();
      }));
    },
    pause() {
      show($('#screen'), `<div class="panel small"><h2>Paused</h2><div class="menu-buttons">
        ${btn('▶ Resume', 'resume', '', 'big')}${btn('↺ Restart Checkpoint', 'restart')}${btn('⚙️ Settings', 'open', 'settings')}
        ${btn('📚 Chapter Select', 'open', 'chapters')}${btn('🏠 Main Menu', 'menu')}</div></div>`);
    },
    confirm(o) {
      show($('#screen'), `<div class="panel small"><h2>${esc(o.title)}</h2><p>${esc(o.text)}</p><div class="row">${btn('Cancel', 'back')}${btn(o.ok, 'confirmOk', '', 'danger')}</div></div>`);
      ACTIONS.confirmOk = () => { screenStack.pop(); o.fn(); };
    },
    goodbye() {
      show($('#screen'), `<div class="panel small"><h2>Thanks for playing!</h2><p>Your progress is saved. You can close this window now — Milo will be right here when you get back.</p><div class="row">${btn('← Back to Menu', 'back')}</div></div>`);
    },
  };

  function applySettings() {
    const s = Save.d.settings;
    Sound.setVolumes({ music: s.music, sfx: s.sfx, amb: s.amb }); Render.setShake(s.shake);
    World3D.setQuality(s.graphics || 'high'); Cinema.setQuality(s.graphics || 'high');
  }

  const ACTIONS = {
    play: () => Game.startChapter(Game.nextChapter()),
    continue: () => Game.continueGame(),
    open: a => { Sound.play('click'); openScreen(a); },
    back: () => back(),
    tab: a => { screenStack[screenStack.length - 1][1] = a; Sound.play('click'); render(); },
    chapter: n => { Sound.play('click'); Game.startChapter(+n); },
    watch: id => { const tab = screenStack[screenStack.length - 1][1]; Game.playGallery(id, () => { openScreen('stats', tab); }); },
    exit: () => { Sound.play('back'); try { window.close(); } catch (e) { /* browsers block this for normal tabs */ } setTimeout(() => openScreen('goodbye'), 150); },
    resume: () => Game.pause(false),
    restart: () => Game.restartCheckpoint(),
    menu: () => { closeScreens(); Game.toMenu(); },
    fullscreen: () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { toast('⚠️', 'Fullscreen', 'Not available here.'); } },
    export: () => { const box = $('#savebox'); box.classList.remove('hidden'); box.value = Save.exportStr(); box.select(); try { navigator.clipboard.writeText(box.value); toast('📋', 'Save exported', 'Copied to clipboard.'); } catch (e) { toast('📋', 'Save exported', 'Copy the code from the box.'); } },
    import: () => { const box = $('#savebox'); if (box.classList.contains('hidden') || !box.value.trim()) { box.classList.remove('hidden'); box.value = ''; box.focus(); return toast('📥', 'Import', 'Paste your save code, then press Import again.'); }
      try { Save.importStr(box.value); applySettings(); toast('✅', 'Save imported', 'Your progress has been restored.'); render(); } catch (e) { toast('⚠️', 'Import failed', 'That save code is not valid.'); } },
    reset: () => openScreen('confirm', { title: 'Reset all progress?', text: 'Endings, failures, achievements and statistics will be erased. Settings are kept.', ok: 'Erase everything', fn: () => { Save.reset(); toast('🗑️', 'Progress reset', 'A fresh start.'); closeScreens(); Game.toMenu(); } }),
    choose: (i, el) => pick(+i, el),
    retry: () => { hideCards(); Game.retry(); },
    choices: () => { hideCards(); Game.backToChoices(); },
    again: () => { hideCards(); Game.watchAgain(); },
    gallery: () => { hideCards(); Game.leaveGallery(); },
    nextch: n => { hideCards(); Game.startChapter(+n); },
    replay: n => { hideCards(); Game.startChapter(+n); },
    chsel: () => { hideCards(); Game.toMenu(); setTimeout(() => openScreen('chapters'), 400); },
    skip: () => Game.skip(),
    pause: () => Game.pause(true),
  };

  // Selection animation: the chosen icon pops and flies forward while the others fall away, then the action plays.
  let picking = false;
  function pick(i, el) {
    if (picking || Game.phase !== 'choices') return;
    const btns = [...document.querySelectorAll('#choices .choice')], b = el || btns[i];
    if (!b || b.classList.contains('locked')) return Game.choose(i);
    picking = true; Sound.play('whoosh');
    btns.forEach(x => x.classList.add(x === b ? 'picked' : 'dropped')); $('#narr').classList.add('leaving');
    setTimeout(() => { picking = false; $('#narr').classList.remove('leaving'); Game.choose(i); }, 420);
  }

  // ---------- in-game HUD
  function hud(on, ch, node) {
    const h = $('#hud');
    if (!on) return h.classList.add('hidden');
    h.classList.remove('hidden');
    $('#hud-chapter').textContent = `Chapter ${ch.n}: ${ch.title}`;
    const step = node.step || (node.from ? Story.get(node.from).step : 1) || 1;
    $('#hud-progress').innerHTML = Array.from({ length: ch.steps }, (_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('') + `<span>Checkpoint ${step}/${ch.steps}</span>`;
  }
  function tickHud() { const cine = Game.phase === 'cine' || Game.phase === 'precine'; $('#hud').classList.toggle('cine', cine); $('#btn-skip').classList.toggle('hidden', !((Game.phase === 'anim' || cine) && Game.mode !== 'menu')); }

  // ---------- choices
  function showChoices(node, c, rec) {
    const text = Story.resolve(node.text, c) || '';
    const narr = $('#narr'); narr.classList.remove('hidden'); narr.textContent = '';
    clearInterval(typeTimer);
    if (Save.d.settings.textSpeed) { let i = 0; typeTimer = setInterval(() => { narr.textContent = text.slice(0, ++i * 2); if (i * 2 >= text.length) clearInterval(typeTimer); }, 16); }
    else narr.textContent = text;
    const html = node.choices.map((ch, i) => {
      const locked = ch.req && !Game.has(ch.req), r = rec[i];
      const badge = r === 'fail' ? '<em class="b-fail">✗</em>' : r === 'ok' ? '<em class="b-ok">✓</em>' : r === 'end' ? '<em class="b-end">★</em>' : '';
      return `<button class="choice ${locked ? 'locked' : ''}" data-act="choose" data-arg="${i}" style="animation-delay:${i * 0.07}s;--tilt:${((i * 53) % 7) - 3}deg;--bob:${(i % 3) * 0.4}s" title="${locked ? esc(ch.reqText || '') : ''}">
        <span class="k">${i + 1}</span>${badge}<span class="ic">${locked ? '🔒' : ch.icon}</span><span class="lb">${esc(ch.label)}</span>
        ${locked ? `<span class="req">${esc(ch.reqText || 'Locked')}</span>` : ch.tag ? `<span class="tag">${esc(ch.tag)}</span>` : ch.act ? '<span class="tag">⚡ Challenge</span>' : ''}</button>`;
    }).join('');
    const box = $('#choices'); show(box, `<div class="choice-row ${node.choices.length > 5 ? 'many' : ''}">${html}</div>`); bind(box);
  }
  function hideChoices() { hide($('#choices')); $('#narr').classList.add('hidden'); clearInterval(typeTimer); }

  // ---------- result cards
  const letters = (word, cls) => `<div class="bigword ${cls}">${[...word].map((ch, i) => `<span style="--r:${((i * 37) % 11) - 5}deg;--d:${0.08 * i}s">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</div>`;
  function mood(m) { document.getElementById('app').classList.remove('failmode', 'endmode'); if (m) document.getElementById('app').classList.add(m); }
  function failCard(n, gallery) {
    const t = totals(), d = Save.d, el = $('#cards');
    mood('failmode');
    show(el, `<div class="result fail">${letters('FAIL', 'red')}
      <h2>${esc(n.title)}</h2><p class="quote">${esc(n.text)}</p>
      <div class="result-btns">${gallery ? btn('↺ Watch Again', 'again') + btn('← Back to Collection', 'gallery', '', 'big') : btn('↺ Retry <kbd>R</kbd>', 'retry', '', 'big') + btn('☰ Back to Choices <kbd>C</kbd>', 'choices') + btn('▶ Watch Again <kbd>W</kbd>', 'again')}</div>
      <div class="counter"><span>Total fails: <b>${d.stats.fails}</b></span><span>Unique: <b>${t.f}</b>/${t.ft}</span></div></div>`);
    bind(el);
  }
  function endCard(n, first, gallery) {
    const p = chapterProgress(n.ch), ch = n.ch, el = $('#cards');
    mood('endmode');
    const finale = ch === 6 ? `<p class="credits">THE END — thanks for playing Milo Quickstep: The Getaway Collection. Every choice changes the story; go find the other endings!</p>` : '';
    show(el, `<div class="result end">${letters(gallery ? 'ENDING' : 'SUCCESS!', 'gold')}${first ? '<div class="new">NEW ENDING!</div>' : ''}
      <h2>${esc(n.ending.title)}</h2><p class="quote">${esc(n.ending.text)}</p>${finale}
      <div class="result-btns">${gallery ? btn('← Back to Collection', 'gallery', '', 'big') :
        (ch < 6 ? btn(`▶ Chapter ${ch + 1}`, 'nextch', ch + 1, 'big') : '') + btn('↺ Replay Chapter', 'replay', ch) + btn('📚 Chapter Select', 'chsel') + btn('🏠 Menu', 'menu')}</div>
      <div class="counter"><span>Chapter ${ch} endings: <b>${p.e}</b>/${p.et}</span></div></div>`);
    bind(el);
  }
  function hideCards() { hide($('#cards')); mood(null); }

  // ---------- interactive challenges: qte (key sequence), mash, timing, keypad
  const KEYLBL = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'SPACE' };
  function startAct(a, cb) {
    const el = $('#interact');
    act = { a, cb, t: 0, done: false, i: 0, n: 0, round: 0, pos: 0, dir: 1, zone: 0.5, code: '', tries: a.tries || 3 };
    const finish = ok => { if (act.done) return; act.done = true; Sound.play(ok ? 'success' : 'error'); el.classList.add(ok ? 'win' : 'lose'); setTimeout(() => { closeInteract(); cb(ok); }, 450); };
    act.finish = finish;
    let body = '';
    if (a.type === 'qte') body = `<div class="keys">${a.keys.map((k, i) => `<button class="key" data-k="${k}" data-i="${i}">${KEYLBL[k]}</button>`).join('')}</div>`;
    if (a.type === 'mash') body = `<button class="mash" data-k="Space">MASH!</button><div class="bar big"><i id="mashbar"></i></div>`;
    if (a.type === 'timing') { newZone(); body = `<div class="meter" id="meter"><b id="zone"></b><i id="mark"></i></div><div class="rounds" id="rounds"></div><button class="mash" data-k="Space">NOW!</button>`; }
    if (a.type === 'keypad') body = `<div class="pad"><div class="screen" id="padscreen">____</div>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⏎'].map(k => `<button data-pad="${k}">${k}</button>`).join('')}</div><div class="rounds" id="tries">Attempts left: ${act.tries}</div><div class="row"><button class="btn small" data-pad="cancel">← Back to choices</button></div>`;
    show(el, `<div class="act act-${a.type}"><div class="prompt">${esc(a.prompt || '')}</div>${a.time ? '<div class="bar timer"><i id="timer"></i></div>' : ''}${body}</div>`);
    el.classList.remove('win', 'lose');
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); actKey(b.dataset.k); }));
    el.querySelectorAll('[data-pad]').forEach(b => b.addEventListener('click', () => padKey(b.dataset.pad)));
    updateAct(0);
  }
  function newZone() { act.zone = 0.2 + Math.random() * 0.6; }
  function actKey(k) {
    if (!act || act.done) return false;
    const a = act.a;
    if (a.type === 'qte') {
      if (k !== a.keys[act.i]) { Sound.play('error'); act.finish(false); return true; }
      document.querySelector(`#interact .key[data-i="${act.i}"]`).classList.add('hit'); Sound.play('punch'); act.i++;
      if (act.i >= a.keys.length) act.finish(true); return true;
    }
    if (a.type === 'mash' && k === 'Space') { act.n++; Sound.play('tick'); const b = document.getElementById('mashbar'); if (b) b.style.width = Math.min(100, (act.n / a.n) * 100) + '%'; if (act.n >= a.n) act.finish(true); return true; }
    if (a.type === 'timing' && k === 'Space') {
      const ok = Math.abs(act.pos - act.zone) <= a.zone / 2;
      if (!ok) { act.finish(false); return true; }
      Sound.play('unlock'); act.round++; document.getElementById('rounds').textContent = '✔ '.repeat(act.round);
      if (act.round >= a.rounds) act.finish(true); else { newZone(); act.pos = 0; act.dir = 1; }
      return true;
    }
    if (a.type === 'keypad') { if (/^\d$/.test(k)) padKey(k); else if (k === 'Enter') padKey('⏎'); else if (k === 'Backspace') padKey('C'); else if (k === 'Escape') padKey('cancel'); return true; }
    return false;
  }
  function padKey(k) {
    if (!act || act.done) return;
    const scr = document.getElementById('padscreen');
    if (k === 'cancel') { Sound.play('back'); closeInteract(); return Game.backToChoices(); }
    if (k === 'C') { act.code = ''; Sound.play('beep'); }
    else if (k === '⏎') {
      if (act.code.length < 4) { Sound.play('error'); return; }
      if (act.code === act.a.code) { act.a.firstTry = act.tries === (act.a.tries || 3); scr.classList.add('ok'); return act.finish(true); }
      act.tries--; act.code = ''; Sound.play('error'); scr.classList.add('bad'); setTimeout(() => scr && scr.classList.remove('bad'), 300);
      document.getElementById('tries').textContent = `Attempts left: ${act.tries}`;
      if (act.tries <= 0) return act.finish(false);
    } else if (act.code.length < 4) { act.code += k; Sound.play('beep'); }
    scr.textContent = (act.code + '____').slice(0, 4);
  }
  function updateAct(dt) {
    if (!act || act.done) return;
    act.t += dt;
    const a = act.a;
    if (a.time) { const left = 1 - act.t / a.time; const tb = document.getElementById('timer'); if (tb) tb.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) act.finish(false); }
    if (a.type === 'timing') {
      act.pos += act.dir * dt * a.speed; if (act.pos > 1) { act.pos = 1; act.dir = -1; } if (act.pos < 0) { act.pos = 0; act.dir = 1; }
      const m = document.getElementById('mark'), z = document.getElementById('zone');
      if (m) m.style.left = act.pos * 100 + '%'; if (z) { z.style.left = (act.zone - a.zone / 2) * 100 + '%'; z.style.width = a.zone * 100 + '%'; }
    }
  }
  function closeInteract() { act = null; hide($('#interact')); }

  function toast(icon, title, text) {
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `<span class="ic">${icon}</span><div><b>${esc(title)}</b><span>${esc(text)}</span></div>`;
    $('#toasts').appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
  }

  return {
    mainMenu: () => { screenStack = [['main']]; render(); }, pauseMenu: () => { screenStack = [['pause']]; render(); }, openScreen, back, closeScreens,
    pick, hud, tickHud, showChoices, hideChoices, failCard, endCard, hideCards, startAct, actKey, updateAct, closeInteract, toast, applySettings, bind, ACTIONS,
    get screenOpen() { return screenStack.length > 0; }, get actActive() { return !!act; }, get topScreen() { return screenStack.length ? screenStack[screenStack.length - 1][0] : null; },
  };
})();
