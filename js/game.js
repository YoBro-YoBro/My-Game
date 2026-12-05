'use strict';
// Scene manager: plays nodes, routes choices, records progress.
const Game = (() => {
  let node = null, tl = null, clock = 0, lastT = -1, phase = 'idle', paused = false;
  let mode = 'menu';            // 'menu' | 'play' | 'gallery'
  let run = {};                 // per-chapter run flags (e.g. how you approached the finale)
  let chapterStart = 0, skippedAny = false, pendingChoice = null, galleryBack = null;
  let trans = null, precine = null;             // {t, dur, mid: fn, fired}
  let state = null;

  const ctx = () => ({ flags: Object.assign({}, Save.d.flags), run: Object.assign({}, run) });
  const has = f => !!(Save.d.flags[f] || run[f]);
  const speed = () => Save.d.settings.animSpeed || 1;

  // ---- transitions (iris wipe)
  function transition(mid, dur = 0.7) { trans = { t: 0, dur, mid, fired: false }; Sound.play('whoosh'); }

  function load(id, opts = {}) {
    node = Story.get(id);
    if (!(node.cine && Cinema.ok)) Cinema.release();
    const c = ctx();
    let ops;
    try {
      ops = (node.kind === 'decision' ? Story.resolve(node.intro, c) : Story.resolve(Cinema.ok && node.anim3d ? node.anim3d : node.anim, c)) || [];
      tl = TL.compile(Story.initFor(id, c), ops);
    } catch (e) {
      console.error('Scene failed to build: ' + id, e);
      UI.toast('⚠️', 'Scene error', 'This scene could not load; returning to the menu.');
      return toMenu();
    }
    Render.setBg(Story.bgOf(id)); Render.clearFx();
    Sound.setMusic(Story.musicOf(id)); Sound.setAmbient(Story.ambOf(id));
    clock = 0; lastT = -1; phase = 'anim'; paused = false;
    UI.hideChoices(); UI.hideCards();
    UI.hud(true, Story.chapters[node.ch], node);
    if (node.kind === 'decision' && mode === 'play') {
      Save.d.current = { chapter: node.ch, node: id, run: Object.assign({}, run) };
      Save.write();
    }
    if (node.cine && Cinema.ok && Cinema.has(node.cine)) { // a fully 3D cutscene stands in for this node's 2D animation
      phase = 'cine';
      Cinema.play(node.cine, c, () => { clock = tl.dur; lastT = tl.dur; phase = 'anim'; }, { hold: node.kind === 'ending' });
      return;
    }
    if (opts.skipIntro) { clock = tl.dur; lastT = tl.dur; }
    else if (node.kind === 'decision' || opts.establish) { cam.z = 1.32; cam.x = 640 + (U.hash(id.length) - 0.5) * 300; cam.y = 330; cam.yaw = (U.hash(id.length + 1) > 0.5 ? 1 : -1) * 0.2; } // establishing dolly-out
  }

  function startChapter(n) {
    n = +n; if (!Story.chapters[n]) { console.warn('startChapter: bad chapter', n, new Error().stack); return; }
    mode = 'play'; run = {}; chapterStart = performance.now(); skippedAny = false;
    UI.closeScreens();
    const ch = Story.chapters[n];
    if (ch.introCine && Cinema.ok && Cinema.has(ch.introCine)) { // opening 3D cinematic, then dissolve into the first scene
      transition(() => { run.cine_intro = true; phase = 'cine'; UI.hideChoices(); UI.hideCards(); UI.hud(true, ch, { step: 1 }); Cinema.play(ch.introCine, ctx(), () => load(ch.start)); });
      return;
    }
    transition(() => load(ch.start));
  }
  function continueGame() {
    const cur = Save.d.current;
    if (!cur) return startChapter(nextChapter());
    mode = 'play'; run = Object.assign({}, cur.run || {}); chapterStart = performance.now(); skippedAny = true;
    UI.closeScreens();
    transition(() => load(cur.node));
  }
  function nextChapter() { for (let n = 1; n <= 6; n++) if (!Save.d.completed[n]) return Save.d.unlocked[n] ? n : 1; return 1; }

  function update(dt) {
    if (trans) {
      trans.t += dt;
      const p = trans.t / trans.dur;
      if (p >= 0.5 && !trans.fired) { trans.fired = true; trans.mid(); }
      Render.setIris({ p: 1 - Math.abs(p - 0.5) * 2 });
      if (p >= 1) { trans = null; Render.setIris(null); }
    }
    if (paused) return;
    Render.update(dt);
    if (phase === 'cine') { Cinema.update(dt); return; }
    if (phase === 'precine' && (precine.t -= dt) <= 0) { phase = 'cine'; Cinema.play(precine.name, ctx(), precine.then, { hold: true }); }
    clock += dt * (phase === 'anim' ? speed() : 1);
    if (!tl) return;
    const t = Math.min(clock, tl.dur);
    if (phase === 'anim' && t > lastT) { TL.fire(tl, lastT, t, api); lastT = t; }
    state = TL.evaluate(tl, t);
    directCamera(dt);
    if (phase === 'anim' && clock >= tl.dur && !(trans && !trans.fired)) animEnded();
    if (mode === 'menu' && clock > tl.dur + 2.5) { clock = 0; lastT = -1; } // loop the title scene
  }
  // Cinematic camera: follows Milo and pushes in during cutscenes, eases back out for choices.
  const cam = { x: 640, y: 360, z: 1, yaw: 0 };
  function directCamera(dt) {
    const sc = state.cam;
    if (sc && (sc.z !== 1 || sc.x !== 640 || sc.y !== 360)) return; // a timeline is steering the camera itself
    let tz = 1.04, tx = 640, ty = 360, tyaw = 0, k = Math.min(1, dt * 2.0);
    const m = state.actors.milo;
    if (mode === 'menu') { tz = 1.1; tx = 640 + Math.sin(clock * 0.12) * 70; ty = 350 + Math.sin(clock * 0.09) * 14; tyaw = Math.sin(clock * 0.07) * 0.16; k = Math.min(1, dt * 0.8); }
    else if (phase === 'precine') { tz = 1.5; tyaw = 0.22; if (m && !m.hidden) { tx = m.x; ty = m.y - 120; } k = Math.min(1, dt * 3); }
    else if (phase === 'anim' && node) {
      tz = node.kind === 'decision' ? 1.08 : 1.17;
      tyaw = (node.kind === 'decision' ? 0.03 : 0.07) * Math.sin(clock * 0.21); // slow cinematic orbit
      if (m && !m.hidden && m.x > -50 && m.x < 1330 && m.y > 0 && m.y < 760) { tx = m.x; ty = m.y - 120; }
      // cut toward whoever else is talking, framing both
      const sp = Object.entries(state.actors).find(([id, a]) => id !== 'milo' && a.bubble && !a.hidden);
      if (sp) { const a = sp[1]; tx = m && !m.hidden ? (tx + a.x) / 2 : a.x; ty = Math.min(ty, a.y - 130); tz = Math.min(tz, 1.12); }
    }
    cam.z += (tz - cam.z) * k; cam.yaw += (tyaw + (tx - 640) * 0.00018 - cam.yaw) * k;
    const hw = 640 / cam.z, hh = 360 / cam.z;
    cam.x += (U.clamp(tx, hw, 1280 - hw) - cam.x) * k; cam.y += (U.clamp(ty, hh, 720 - hh) - cam.y) * k;
    cam.x = U.clamp(cam.x, hw, 1280 - hw); cam.y = U.clamp(cam.y, hh, 720 - hh);
    state.cam = { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw };
  }
  function draw() { if (phase === 'cine') return Render.cineOverlay(); if (state) Render.draw(state, clock, { letterbox: phase === 'anim' && mode !== 'menu' && node && node.kind !== 'decision' ? 1 : 0 }); }

  function animEnded() {
    const n = node, d = Save.d;
    if (mode === 'menu' || !n) return;
    if (n.kind === 'decision') { phase = 'choices'; UI.showChoices(n, ctx(), Save.d.choices[n.id] || {}); return; }
    if (n.kind === 'success') {
      phase = 'wait';
      (n.flags || []).forEach(f => (d.flags[f] = true)); (n.run || []).forEach(f => (run[f] = true));
      Save.write(); Achievements.check();
      Sound.play('success');
      if (n.cineAfter && Cinema.ok && Cinema.has(n.cineAfter)) { // the camera pushes in on the action, then the moment plays out in full 3D
        phase = 'precine'; precine = { t: 0.9, name: n.cineAfter, then: () => load(n.next, { establish: true }) };
        return;
      }
      return transition(() => load(n.next, { establish: true }));
    }
    if (n.kind === 'fail') {
      phase = 'card';
      if (mode === 'play') { d.stats.fails++; d.failures[n.id] = (d.failures[n.id] || 0) + 1; Save.write(); Achievements.check(); }
      Sound.play('fail');
      return UI.failCard(n, mode === 'gallery');
    }
    if (n.kind === 'ending') {
      phase = 'card';
      if (mode === 'play') {
        const first = !d.endings[n.id];
        d.endings[n.id] = d.endings[n.id] || Date.now();
        (n.flags || []).forEach(f => (d.flags[f] = true));
        d.completed[n.ch] = true; if (n.ch < 6) d.unlocked[n.ch + 1] = true;
        d.current = null; d.stats.endingsSeen++;
        Save.write();
        if (!skippedAny && performance.now() - chapterStart < 45000) Achievements.unlock('speed');
        Achievements.check();
        Sound.play('fanfare');
        return UI.endCard(n, first);
      }
      Sound.play('fanfare');
      return UI.endCard(n, false, true);
    }
  }

  // ---- choices
  function choose(i) {
    if (phase !== 'choices' || !node || node.kind !== 'decision') return;
    const c = node.choices[i]; if (!c) return;
    if (c.req && !has(c.req)) { Sound.play('error'); return UI.toast('🔒', 'Locked', c.reqText || 'Not available yet.'); }
    Sound.play('click');
    Save.d.stats.choices++;
    if (c.to === 'c1_f_spoon') Save.d.stats.spoon++;
    const target = c.cond ? (has(c.cond.flag) ? c.cond.to : c.cond.else) : c.to;
    UI.hideChoices();
    if (c.act) {
      phase = 'act'; pendingChoice = { i, c };
      return UI.startAct(c.act, ok => actResult(ok));
    }
    go(i, target);
  }
  function actResult(ok) {
    const { i, c } = pendingChoice || {}; pendingChoice = null;
    if (c === undefined) return;
    if (ok) { Save.d.stats.qteWins++; if (c.act.type === 'keypad' && c.act.firstTry) Achievements.unlock('code_first'); }
    go(i, ok ? c.to : c.fail);
  }
  function go(i, target) {
    const kind = Story.get(target).kind;
    const rec = Save.d.choices[node.id] = Save.d.choices[node.id] || {};
    rec[i] = kind === 'fail' ? (rec[i] === 'ok' || rec[i] === 'end' ? rec[i] : 'fail') : kind === 'ending' ? 'end' : 'ok';
    Save.write(); Achievements.check();
    load(target);
  }

  // ---- fail card actions
  function retry() { Save.d.stats.retries++; Save.write(); Achievements.check(); const from = node.from; transition(() => load(from)); }
  function backToChoices() { Save.d.stats.retries++; Save.write(); Achievements.check(); const from = node.from; transition(() => load(from, { skipIntro: true }), 0.5); }
  function watchAgain() { const id = node.id; transition(() => load(id), 0.5); }
  function skip() {
    if (phase === 'cine') return Cinema.skip();
    if (phase === 'precine') { precine.t = 0; return; }
    if (phase !== 'anim' || !tl || mode === 'menu' || trans) return; skippedAny = true; clock = tl.dur; lastT = tl.dur; Render.clearFx(); }
  function restartCheckpoint() {
    let id = node.id; while (Story.get(id).kind !== 'decision') id = Story.get(id).from;
    paused = false; UI.closeScreens(); transition(() => load(id));
  }

  // ---- collection replay
  function playGallery(id, back) { mode = 'gallery'; galleryBack = back; run = {}; UI.closeScreens(); transition(() => load(id)); }
  function leaveGallery() { const b = galleryBack; toMenu(); if (b) b(); }

  // ---- title screen
  function toMenu() {
    mode = 'menu'; paused = false; phase = 'idle';
    UI.hud(false); UI.hideChoices(); UI.hideCards(); UI.closeInteract();
    transition(() => {
      Cinema.release();
      Render.setBg('title'); Render.clearFx(); Sound.setMusic('menu'); Sound.setAmbient('none');
      node = null;
      tl = TL.compile(TL.makeInit({ cast: { milo: { look: 'milo', x: 900 } }, props: { gem: { type: 'gem', x: 1030, y: 590, size: 22 } } }), [
        ['t', 1.2], ['a', 'milo', 'wave'], ['t', 1.4], ['a', 'milo', 'idle'], ['w', 'milo', 1010], ['a', 'milo', 'holdup'], ['p', 'gem', { hidden: true }], ['hold', 'milo', '💎'],
        ['snd', 'chime'], ['e', 'milo', 'grin'], ['t', 1], ['a', 'milo', 'dance'], ['t', 2], ['a', 'milo', 'idle'], ['w', 'milo', 900], ['hold', 'milo', null], ['p', 'gem', { hidden: false }],
        ['a', 'milo', 'think'], ['t', 2], ['a', 'milo', 'idle'], ['t', 1]]);
      clock = 0; lastT = 0; phase = 'anim';
      UI.mainMenu();
    }, 0.5);
  }
  function poke(x, y) { // clicking Milo on the title screen
    if (mode !== 'menu' || !state) return;
    const m = state.actors.milo; if (!m) return;
    if (Math.abs(x - m.x) < 50 && y > m.y - 190 && y < m.y) {
      Save.d.stats.poke++; Save.write(); Sound.play('boing'); Render.fx('stars', m.x, m.y - 170, { life: 1 });
      Achievements.check();
    }
  }

  function pause(v) {
    if (mode === 'menu' || trans) return;
    paused = v ?? !paused;
    if (paused) { UI.pauseMenu(); Sound.play('click'); } else UI.closeScreens();
  }

  // side-effect API used by timelines
  const api = {
    fx: (type, x, y, o) => { if (typeof x === 'string' && state) { const a = state.actors[x]; if (a) { [x, y] = Render.headPos(a); } } Render.fx(type, x, y, o); },
    shake: (a, d) => Render.shake(a, d),
    flash: (c, d) => Render.flash(c, d),
    alarm: d => Render.alarm(d),
    voice: (look, text, dur) => Sound.voice(look, text, dur),
  };

  return {
    update, draw, choose, retry, backToChoices, watchAgain, skip, startChapter, continueGame, toMenu, pause, poke, playGallery, leaveGallery,
    restartCheckpoint, nextChapter, has, _debugLoad: id => { mode = 'play'; load(id); }, _debugCine: (name, r) => { mode = 'play'; run = r || {}; phase = 'cine'; Cinema.play(name, ctx(), () => { phase = 'idle'; }); },
    get mode() { return mode; }, get phase() { return phase; }, get node() { return node; }, get paused() { return paused; },
  };
})();
