// Automated browser playtest: node tools/playtest.js [--shots]
// Plays every chapter, tries every choice it can reach (failures included), solves the
// interactive challenges, and fails on any page error or console error.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, '..', 'index.html');
const shots = process.argv.includes('--shots');
const outDir = process.env.SHOTS || path.join(__dirname, '..', 'screenshots');

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.text().includes('startChapter')) errors.push('console: ' + m.text()); });
  await page.goto(url);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('milo-quickstep-save-v1', JSON.stringify({ v: 1, settings: { graphics: 'low', music: 0, sfx: 0, amb: 0 } })); });
  await page.reload();
  if (!await page.evaluate(() => World3D.ok)) errors.push('WebGL 3D renderer did not start');
  await page.waitForTimeout(1500);
  const shot = async name => { if (shots) await page.screenshot({ path: path.join(outDir, name + '.png') }); };
  await shot('01-menu');
  const ev = (f, a) => page.evaluate(f, a);
  const phase = () => ev(() => Game.phase);
  const tried = {};
  let endings = new Set(), fails = new Set(), steps = 0;

  async function settle() { // advance until choices / card / act
    for (let i = 0; i < 400; i++) {
      const p = await phase();
      const cards = await ev(() => !document.getElementById('cards').classList.contains('hidden'));
      if (cards || p === 'choices' || p === 'act') return { p, cards };
      if (p === 'anim' || p === 'cine' || p === 'precine') await page.keyboard.press('Space');
      await page.waitForTimeout(60);
    }
    throw new Error('Stuck in phase ' + await phase() + ' at ' + await ev(() => Game.node && Game.node.id) + ' mode ' + await ev(() => Game.mode) + '\n' + errors.join('\n'));
  }
  async function solveAct(a, win) {
    await page.waitForTimeout(200);
    if (a.type === 'qte') for (const k of (win ? a.keys : ['Escape'])) { await page.keyboard.press(k === 'Space' ? 'Space' : k); await page.waitForTimeout(60); }
    if (a.type === 'mash') { if (win) for (let i = 0; i < a.n + 2; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(30); } else await page.waitForTimeout(a.time * 1000 + 300); }
    if (a.type === 'keypad') { await page.keyboard.type(win ? a.code : '0000'); await page.keyboard.press('Enter'); if (!win) for (let i = 0; i < 2; i++) { await page.keyboard.type('0000'); await page.keyboard.press('Enter'); } }
    if (a.type === 'timing') {
      for (let r = 0; r < a.rounds; r++) {
        if (!win) { await page.keyboard.press('Space'); break; }
        // watch the marker inside the page and press on the frame it is centred in the zone
        await page.evaluate(() => new Promise(res => { const t0 = performance.now(); (function f() { const m = document.getElementById('mark'), z = document.getElementById('zone');
          if (m && z) { const ml = parseFloat(m.style.left), zl = parseFloat(z.style.left), zw = parseFloat(z.style.width); if (ml > zl + zw * 0.3 && ml < zl + zw * 0.7) { dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space' })); return res(); } }
          if (performance.now() - t0 > 8000) return res(); requestAnimationFrame(f); })(); }));
        await page.waitForTimeout(120);
      }
    }
    await page.waitForTimeout(700);
  }

  async function playChapter(n, label) {
    await ev(n => { UI.closeScreens(); UI.hideCards(); Game.startChapter(n); }, n);
    // wait until the new chapter has really loaded (slow software rendering can stretch the transition)
    for (let w = 0; w < 200; w++) { const st = await ev(() => [Game.phase, Game.node && Game.node.ch]); if ((st[0] === 'cine' || st[1] === n) && st[0] !== 'card') break; await page.waitForTimeout(100); }
    for (let guard = 0; guard < 300; guard++) {
      const { p, cards } = await settle(); steps++;
      const id = await ev(() => Game.node.id);
      if (cards) {
        const kind = await ev(() => Game.node.kind);
        if (kind === 'fail') { fails.add(id); await page.keyboard.press('c'); await page.waitForTimeout(700); continue; }
        endings.add(id); console.log(`  ch${n} [${label}] -> ${id}`);
        return id;
      }
      if (p === 'choices') {
        const choices = await ev(() => { const r = Save.d.choices[Game.node.id] || {}; return Game.node.choices.map((c, i) => ({ req: c.req, act: c.act || null, ok: !c.req || Game.has(c.req), rec: r[i] })); });
        tried[id] = tried[id] || new Set();
        let idx = choices.findIndex((c, i) => c.ok && !tried[id].has(i));
        if (idx < 0) idx = choices.findIndex(c => c.ok && c.rec === 'end');
        if (idx < 0) idx = choices.findIndex(c => c.ok && c.rec === 'ok');
        tried[id].add(idx);
        if (!tried[id + ':shot'] && shots) { tried[id + ':shot'] = 1; await shot(`${label}-${id}`); }
        if (idx < 0) throw new Error('No playable choice at ' + id);
        await page.keyboard.press(String(idx + 1));
        for (let w = 0; w < 40 && await phase() === 'choices'; w++) await page.waitForTimeout(50); // selection animation
        const a = choices[idx].act;
        if (a) {
          // first attempt fails on purpose (to see the failure), later attempts win
          const k = id + ':act' + idx; const win = !!tried[k] || choices[idx].rec === 'ok' || choices[idx].rec === 'end'; tried[k] = 1;
          if (!win) tried[id].delete(idx);
          if (shots && !win) await shot(`${label}-${id}-act`);
          await solveAct(a, win);
          if (win) { const r = await ev(([id, i]) => (Save.d.choices[id] || {})[i], [id, idx]); if (r !== 'ok' && r !== 'end') tried[id].delete(idx); }
        }
      }
    }
    throw new Error('Chapter ' + n + ' did not finish');
  }

  // Pass 1: no flags. Replay each chapter until every reachable choice has been tried.
  const triedCount = () => Object.values(tried).reduce((a, v) => a + (v instanceof Set ? v.size : 1), 0);
  for (let n = 1; n <= 6; n++) for (let rep = 0; rep < 16; rep++) {
    const before = triedCount();
    await playChapter(n, 'p1');
    console.log(`ch${n} rep ${rep}: tried ${before} -> ${triedCount()}`);
    if (triedCount() === before) break; // nothing new reachable in this chapter
  }
  // Pass 2: every flag on, so the flag-gated paths are exercised too.
  await ev(() => { Object.assign(Save.d.flags, { rita: true, syndicate: true, airship: true, hero: true, decoy: true, style_gadget: true, style_stealth: true, space: true }); Save.write(); });
  for (const k of Object.keys(tried)) delete tried[k];
  for (let n = 1; n <= 6; n++) for (let rep = 0; rep < 16; rep++) { const before = triedCount(); await playChapter(n, 'p2'); if (triedCount() === before) break; }

  const d = await ev(() => ({ endings: Object.keys(Save.d.endings).length, fails: Object.keys(Save.d.failures).length, ach: Object.keys(Save.d.achievements).length, unlocked: Object.keys(Save.d.unlocked).length }));
  await ev(() => Game.toMenu()); await page.waitForTimeout(900);
  // menus render without errors
  for (const s of ['chapters', 'achievements', 'stats', 'settings']) { await ev(s => UI.openScreen(s), s); await page.waitForTimeout(250); await shot('menu-' + s); await ev(() => UI.back()); }
  await ev(() => UI.openScreen('stats', 'fails')); await page.waitForTimeout(200); await shot('menu-fails');
  // persistence: reload and check data survived
  await page.reload(); await page.waitForTimeout(800);
  const after = await ev(() => Object.keys(Save.d.endings).length);
  console.log(`Steps ${steps}. Saved: ${JSON.stringify(d)}. Endings after reload: ${after}. Unique endings seen in test: ${endings.size}, failures: ${fails.size}`);
  if (after !== d.endings) errors.push('save did not persist across reload');
  await browser.close();
  if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
  console.log('Playtest OK');
})().catch(e => { console.error(e); process.exit(1); });
