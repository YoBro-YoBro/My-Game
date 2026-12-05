'use strict';
// Boot, input routing, scaling and the main loop.
(() => {
  const app = document.getElementById('app'), cv = document.getElementById('cv');
  Save.load();
  World3D.init(document.getElementById('gl'), document.getElementById('glf'));
  World3D.setQuality(Save.d.settings.graphics || 'high');
  Render.init(cv, document.getElementById('ov'), document.getElementById('stage'));
  Sound.init();
  UI.applySettings();

  function fit() { app.style.setProperty('--s', Math.min(innerWidth / 1280, innerHeight / 720)); }
  addEventListener('resize', fit); fit();

  // Browsers only allow audio after a user gesture.
  const unlockAudio = () => Sound.resume();
  addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);

  document.getElementById('btn-skip').addEventListener('click', e => { e.stopPropagation(); Game.skip(); });
  document.getElementById('btn-pause').addEventListener('click', e => { e.stopPropagation(); Game.pause(true); });
  document.getElementById('ov').addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect();
    Game.poke((e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720);
  });

  const cardBtn = a => { const b = document.querySelector(`#cards [data-act="${a}"]`); if (b) { b.click(); return true; } return false; };
  addEventListener('keydown', e => {
    const k = e.code === 'Space' ? 'Space' : e.key;
    if (UI.actActive) { if (UI.actKey(k)) e.preventDefault(); return; }
    if (e.key === 'Escape') {
      if (UI.screenOpen && UI.topScreen !== 'main') UI.back();
      else if (Game.mode !== 'menu') Game.pause(true);
      return;
    }
    if (UI.screenOpen) return;
    if (!document.getElementById('cards').classList.contains('hidden')) {
      const map = { r: 'retry', c: 'choices', w: 'again' };
      if (map[e.key.toLowerCase()] && cardBtn(map[e.key.toLowerCase()])) return;
      if (e.key === 'Enter') { const b = document.querySelector('#cards .btn.big'); if (b) b.click(); }
      return;
    }
    if (Game.phase === 'choices' && /^[1-9]$/.test(e.key)) { UI.pick(+e.key - 1); return; }
    if ((k === 'Space' || e.key === 'Enter') && ['anim', 'cine', 'precine'].includes(Game.phase)) { e.preventDefault(); Game.skip(); }
  });

  let last = performance.now(), saveTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; window.__fps = Math.round(0.9 * (window.__fps || 60) + 0.1 / Math.max(dt, 0.001));
    try {
      Game.update(dt); UI.updateAct(dt); UI.tickHud(); Game.draw();
      if (Game.mode === 'play' && !Game.paused) { Save.d.stats.playTime += dt; saveTimer += dt; if (saveTimer > 15) { saveTimer = 0; Save.write(); } }
    } catch (err) { console.error('LOOP', err && err.stack); }
    requestAnimationFrame(frame);
  }
  Game.toMenu();
  requestAnimationFrame(frame);
  addEventListener('beforeunload', () => Save.write());
})();
