'use strict';
// Draws a scene state: background, props, actors, particles, speech bubbles, caption cards, transitions.
const Render = (() => {
  let cv, c, o, stage, bc, bgName = 'title', parts = [], shakeAmt = 0, shakeT = 0, flashCol = null, flashT = 0, flashDur = 0;
  let iris = null; // {p: 0..1 closed amount}
  let shakeEnabled = true;

  function init(canvas, overlay, stageEl) { cv = canvas; c = cv.getContext('2d'); o = overlay.getContext('2d'); stage = stageEl; bc = c; }
  function setBg(name) { bgName = name; const on = World3D.use(name); stage.classList.toggle('no3d', !on); }
  const bgCanvas = () => BG.get(bgName).flat;

  // ---- particles
  const COLORS = { boom: ['#ffb030', '#ff6a1a', '#ffe070'], spark: ['#ffe070', '#fff'], conf: ['#e44', '#4a4', '#48e', '#ec3', '#c4c'] };
  function fx(type, x, y, o = {}) {
    if (typeof x === 'string') return; // resolved by Game before reaching here
    const R = Math.random, add = p => parts.push(Object.assign({ x, y, vx: 0, vy: 0, g: 0, life: 1, max: 1, size: 6, rot: 0, vr: 0 }, p));
    const n = o.n;
    switch (type) {
      case 'boom':
        for (let i = 0; i < (n || 30); i++) { const a = R() * 6.28, s = 100 + R() * 420; add({ kind: 'dot', vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, g: 300, size: 10 + R() * 22, color: COLORS.boom[i % 3], life: 0.6 + R() * 0.5 }); }
        for (let i = 0; i < 14; i++) add({ kind: 'smoke', vx: (R() - 0.5) * 160, vy: -40 - R() * 90, size: 30 + R() * 30, life: 1.4 + R(), color: '#777' });
        add({ kind: 'word', text: o.text || 'BOOM!', size: 70, life: 0.9, color: '#ffde3a' });
        break;
      case 'smoke': for (let i = 0; i < (n || 10); i++) add({ kind: 'smoke', vx: (R() - 0.5) * 80, vy: -30 - R() * 60, size: 18 + R() * 20, life: 1 + R(), color: o.color || '#888' }); break;
      case 'dust': for (let i = 0; i < (n || 12); i++) add({ kind: 'smoke', vx: (R() - 0.5) * 220, vy: -R() * 80, size: 10 + R() * 16, life: 0.6 + R() * 0.5, color: '#b8a888' }); break;
      case 'spark': for (let i = 0; i < (n || 14); i++) { const a = R() * 6.28, s = 150 + R() * 250; add({ kind: 'line', vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 400, size: 8, color: COLORS.spark[i % 2], life: 0.4 + R() * 0.3 }); } break;
      case 'debris': for (let i = 0; i < (n || 16); i++) add({ kind: 'rect', vx: (R() - 0.3) * 600 * (o.dir || 1), vy: -200 - R() * 300, g: 900, size: 8 + R() * 14, color: o.color || '#8a7a65', vr: (R() - 0.5) * 12, life: 1.4 }); break;
      case 'splash': for (let i = 0; i < (n || 22); i++) add({ kind: 'dot', vx: (R() - 0.5) * 360, vy: -150 - R() * 300, g: 900, size: 5 + R() * 6, color: '#5aa9e6', life: 0.9 }); break;
      case 'stars': for (let i = 0; i < 5; i++) add({ kind: 'orbit', ox: x, oy: y, a: (i / 5) * 6.28, life: o.life || 2.5, size: 16, text: '★', color: '#f2c200' }); break;
      case 'hearts': for (let i = 0; i < (n || 6); i++) add({ kind: 'emoji', text: '❤️', vx: (R() - 0.5) * 80, vy: -60 - R() * 60, size: 22, life: 1.5 }); break;
      case 'sweat': for (let i = 0; i < (n || 3); i++) add({ kind: 'dot', vx: (R() - 0.5) * 120, vy: -120, g: 500, size: 5, color: '#7cc4ff', life: 0.7 }); break;
      case 'confetti': for (let i = 0; i < (n || 60); i++) add({ kind: 'rect', x: x + (R() - 0.5) * 600, y: y - R() * 200, vx: (R() - 0.5) * 100, vy: R() * 60, g: 120, size: 8, color: COLORS.conf[i % 5], vr: (R() - 0.5) * 10, life: 2.5 }); break;
      case 'money': for (let i = 0; i < (n || 26); i++) add({ kind: 'emoji', text: '💵', vx: (R() - 0.5) * 500, vy: -250 - R() * 250, g: 300, size: 26, vr: (R() - 0.5) * 6, life: 2.2 }); break;
      case 'feathers': for (let i = 0; i < (n || 14); i++) add({ kind: 'emoji', text: '🪶', vx: (R() - 0.5) * 300, vy: -100 - R() * 100, g: 60, size: 20, vr: (R() - 0.5) * 4, life: 2 }); break;
      case 'zzz': for (let i = 0; i < 3; i++) add({ kind: 'word', text: 'z', vx: 20, vy: -40, size: 22 + i * 6, life: 1.6, delay: i * 0.4, color: '#333' }); break;
      case 'text': add({ kind: 'word', text: o.text, size: o.size || 56, life: o.life || 1.1, color: o.color || '#fff' }); break;
      case 'crumbs': for (let i = 0; i < 10; i++) add({ kind: 'dot', vx: (R() - 0.5) * 140, vy: -60 - R() * 80, g: 700, size: 3 + R() * 3, color: '#d8a65a', life: 0.8 }); break;
      case 'bees': for (let i = 0; i < (n || 18); i++) add({ kind: 'bee', ox: x, oy: y, a: R() * 6.28, r: 30 + R() * 90, sp: 3 + R() * 4, size: 20, life: o.life || 4 }); break;
      case 'notes': for (let i = 0; i < 6; i++) add({ kind: 'emoji', text: i % 2 ? '🎵' : '🎶', vx: (R() - 0.5) * 120, vy: -60 - R() * 40, size: 24, life: 1.6 }); break;
      case 'twinkle': add({ kind: 'word', text: '✦', size: 40, life: 0.8, color: '#fff' }); break;
      case 'ink': for (let i = 0; i < 24; i++) add({ kind: 'dot', vx: (R() - 0.5) * 500, vy: -100 - R() * 300, g: 800, size: 6 + R() * 10, color: '#1a237e', life: 1 }); break;
      case 'fire': for (let i = 0; i < (n || 12); i++) add({ kind: 'dot', x: x + (R() - 0.5) * 30, vx: (R() - 0.5) * 30, vy: -80 - R() * 80, size: 10 + R() * 10, color: COLORS.boom[i % 3], life: 0.7 }); break;
    }
  }
  function updateParts(dt) {
    for (const p of parts) {
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'orbit') { p.a += dt * 5; p.x = p.ox + Math.cos(p.a) * 30; p.y = p.oy + Math.sin(p.a) * 10; }
      if (p.kind === 'bee') { p.a += dt * p.sp; p.x = p.ox + Math.cos(p.a) * p.r; p.y = p.oy + Math.sin(p.a * 1.7) * p.r * 0.5; }
    }
    parts = parts.filter(p => p.life > 0);
  }
  function drawParts() {
    for (const p of parts) {
      if (p.delay > 0) continue;
      const a = U.clamp(p.life / (p.max || 1) * 1.5);
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot);
      if (p.kind === 'dot') { c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, p.size / 2, 0, 6.28); c.fill(); }
      else if (p.kind === 'smoke') { c.globalAlpha = a * 0.5; c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, p.size * (1.6 - p.life * 0.4), 0, 6.28); c.fill(); }
      else if (p.kind === 'line') { c.strokeStyle = p.color; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(-p.vx * 0.03, -p.vy * 0.03); c.stroke(); }
      else if (p.kind === 'rect') { c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7); c.strokeStyle = '#161616'; c.lineWidth = 1.5; c.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7); }
      else if (p.kind === 'emoji' || p.kind === 'orbit') { if (p.text === '★') U.text(c, '★', 0, 0, { size: p.size, color: p.color, outline: 2 }); else U.emoji(c, p.text, 0, 0, p.size); }
      else if (p.kind === 'bee') U.emoji(c, '🐝', 0, 0, p.size);
      else if (p.kind === 'word') { const k = 1 + U.ease.back(U.clamp((1.1 - p.life) * 4)) * 0.2; c.scale(k, k); c.rotate(-0.08); U.text(c, p.text, 0, 0, { font: `900 ${p.size}px Impact, "Arial Black", ${U.FONT}`, color: p.color || '#fff', outline: 8 }); }
      c.restore();
    }
  }
  const shake = (amt, d) => { if (!shakeEnabled) return; shakeAmt = amt; shakeT = d; };
  const flash = (col, d) => { flashCol = col; flashT = d; flashDur = d; };
  function update(dt) { updateParts(dt); alarmT = Math.max(0, alarmT - dt); shakeT = Math.max(0, shakeT - dt); flashT = Math.max(0, flashT - dt); }
  function clearFx() { parts = []; shakeT = 0; flashT = 0; alarmT = 0; }

  // ---- speech bubble: name tag + typewriter reveal (sized from the full line so it never jumps)
  function bubble(x, y, b, name) {
    const str = typeof b === 'string' ? b : b.text, shown = typeof b === 'string' ? str : str.slice(0, Math.ceil((b.el || 0) * 42));
    bc.font = `bold 21px ${U.FONT}`;
    const lines = U.wrap(c, str, 300), lh = 25;
    const w = Math.max(...lines.map(l => bc.measureText(l).width)) + 30, h = lines.length * lh + 20;
    const bx = U.clamp(x - w / 2, 10, 1270 - w), by = Math.max(name ? 34 : 10, y - h - 30);
    bc.save();
    bc.shadowColor = 'rgba(0,0,0,0.35)'; bc.shadowOffsetY = 5; bc.shadowBlur = 8;
    U.poly(bc, [[bx, by], [bx + w, by], [bx + w, by + h], [U.clamp(x + 12, bx + 20, bx + w - 10), by + h], [x, by + h + 22], [U.clamp(x - 8, bx + 10, bx + w - 30), by + h], [bx, by + h]], { fill: '#fff', lw: 3, amp: 0.6 });
    bc.shadowColor = 'transparent';
    if (name) { bc.font = `900 15px ${U.FONT}`; const nw = bc.measureText(name).width + 18; U.poly(bc, [[bx + 10, by - 20], [bx + 10 + nw, by - 20], [bx + 10 + nw, by + 4], [bx + 10, by + 4]], { fill: '#1d1c22', lw: 2, amp: 0.4 }); bc.fillStyle = '#ffd24a'; bc.textAlign = 'left'; bc.textBaseline = 'middle'; bc.fillText(name, bx + 19, by - 8); }
    bc.font = `bold 21px ${U.FONT}`; bc.fillStyle = '#161616'; bc.textAlign = 'left'; bc.textBaseline = 'top';
    let left = shown.length;
    lines.forEach((l, i) => { if (left <= 0) return; const part = l.slice(0, left); left -= l.length + 1; bc.fillText(part, bx + w / 2 - bc.measureText(l).width / 2, by + 11 + i * lh); });
    bc.restore();
  }
  function headPos(A) { const s = (A.scale ?? 1) * 1.3; return [A.x + Math.sin(A.rot || 0) * 150 * s, A.y - Math.cos(A.rot || 0) * 150 * s]; }

  // ---- 2.5D layers: anything at depth p shifts by (camera offset)·(1-p) so near things slide past far things.
  let camNow = { x: 640, y: 360, z: 1 };
  const par = p => [(camNow.x - 640) * (1 - p), (camNow.y - 360) * (1 - p)];
  function drawLayer(l, M) { const [dx, dy] = par(l.p); c.drawImage(l.cv, -M + dx, -M + dy); }

  // ---- character shadows, projected onto the floor away from the scene's key light
  let shCv = null, shC = null;
  function shadows(actors, skew, lt0, xf) {
    if (!shCv) { shCv = document.createElement('canvas'); shCv.width = 1280; shCv.height = 720; shC = shCv.getContext('2d'); }
    shC.setTransform(1, 0, 0, 1, 0, 0); shC.clearRect(0, 0, 1280, 720); if (!xf) shC.setTransform(c.getTransform());
    let any = false;
    for (const [, A] of actors) {
      if (A.hidden || A.y > GY + 40 || A.noShadow) continue;
      if (xf && !xf(shC, A)) continue;
      const S = (A.scale ?? 1) * 1.3, h = GY - A.y;
      shC.save(); shC.globalAlpha = 1; shC.fillStyle = '#000';
      shC.beginPath(); shC.ellipse(A.x, GY + 2, 26 * S * (1 - U.clamp(h / 500) * 0.6), 6 * S, 0, 0, 6.28); shC.fill(); shC.restore();
      if (h < 25 && Math.abs(A.rot || 0) < 0.3) Stick.draw(shC, Object.assign({}, A, { y: GY, bubble: null }), lt0 - A.animT0, 0, { shadow: true, skew });
      any = true;
    }
    if (!any) return;
    shC.setTransform(1, 0, 0, 1, 0, 0); shC.globalCompositeOperation = 'source-in'; shC.fillStyle = '#000'; shC.fillRect(0, 0, 1280, 720); shC.globalCompositeOperation = 'source-over';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.24; c.drawImage(shCv, 0, 0); c.restore();
  }

  // ---- atmosphere: drifting clouds and birds (just behind the far layer)
  function skyLife(L, t) {
    if (L.rays) { c.save(); c.globalCompositeOperation = 'lighter'; (() => { const [sx, sy] = L.rays; for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.32 + Math.sin(t * 0.2 + i) * 0.05, w = 0.06; c.fillStyle = `rgba(255,235,190,${0.05 + 0.02 * Math.sin(t + i)})`; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - w) * 1600, sy + Math.sin(a - w) * 1600); c.lineTo(sx + Math.cos(a + w) * 1600, sy + Math.sin(a + w) * 1600); c.fill(); } })(); c.restore(); }
    if (L.clouds) { const [dx, dy] = par(0.3); c.save(); c.translate(dx, dy); c.globalAlpha = L.clouds;
      for (let i = 0; i < 6; i++) { const span = 1280 + 700, x = ((i * 377 + t * (L.speed || 8) * (0.6 + (i % 3) * 0.3)) % span) - 350, y = 60 + ((i * 97) % 260), s = 0.5 + (i % 3) * 0.3;
        c.fillStyle = '#fff'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + (j - 2) * 34 * s, y - (j % 2) * 14 * s, (26 + (j % 3) * 9) * s, 0, 6.28); c.fill(); } }
      c.restore(); }
    if (L.birds) { const [dx, dy] = par(0.4); c.save(); c.translate(dx, dy); c.strokeStyle = 'rgba(30,30,40,0.7)'; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const x = ((t * 40 + i * 260) % 1700) - 200, y = 120 + (i % 3) * 40 + Math.sin(t * 2 + i) * 8, f = Math.sin(t * 9 + i) * 5; c.beginPath(); c.moveTo(x - 9, y - f); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 9, y - f); c.stroke(); }
      c.restore(); }
  }
  // ---- lighting in world space, drawn over actors (additive) so it wraps light around them
  function lightPass(L, t) {
    const add = fn => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
    const radial = (x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const sh of L.shafts || []) add(() => { const [dx] = par(0.9); const g = c.createLinearGradient(0, sh[0][1], 0, sh[2][1]); g.addColorStop(0, `rgba(255,246,210,${0.16 + Math.sin(t * 0.7) * 0.02})`); g.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = g; c.beginPath(); sh.forEach((p, i) => (i < 2 ? (i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])) : c.lineTo(p[0], p[1]))); c.closePath(); c.fill(); });
    for (const [x, y, w, h] of L.motes || []) add(() => { for (let i = 0; i < 46; i++) { const px = x + U.hash(i) * w + Math.sin(t * 0.4 + i) * 14, py = y + ((U.hash(i * 3) * h + t * (6 + U.hash(i * 5) * 10)) % h), a = 0.25 + 0.25 * Math.sin(t * 2 + i); c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(px, py, 2.2, 2.2); } });
    if (L.bulb || L.swing) { const [bx, by] = L.bulb || L.swing, warm = L.swing ? '255,190,110' : '255,236,170', ang = Math.sin(t * 1.3) * (L.swing ? 0.22 : 0.08);
      const ex = bx + Math.sin(ang) * by, ey = Math.cos(ang) * by;
      c.save(); c.strokeStyle = '#1d1c22'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, -200); c.lineTo(bx, 0); c.lineTo(ex, ey); c.stroke(); c.fillStyle = '#2a2a2a'; c.fillRect(ex - 6, ey - 4, 12, 9); c.fillStyle = L.swing ? '#ffb86a' : '#fff4c0'; c.beginPath(); c.arc(ex, ey + 12, 9, 0, 6.28); c.fill(); c.restore();
      add(() => { radial(ex, ey + 12, 70, warm, 0.5); radial(ex, ey + 12, 330, warm, 0.12); c.save(); c.translate(ex, 600); c.scale(1, 0.18); radial(0, 0, 260, warm, 0.18); c.restore(); }); }
    for (const [x, y] of L.tubes || []) { const fl = U.hash(Math.floor(t * 14) + x) > 0.965 ? 0.25 : 1; add(() => { radial(x, y, 250, '225,245,255', 0.18 * fl); c.save(); c.translate(x, 600); c.scale(1, 0.15); radial(0, 0, 260, '225,245,255', 0.12 * fl); c.restore(); }); }
    for (const [x, y, r, rgb, a] of L.glows || []) add(() => radial(x, y, r * (1 + Math.sin(t * 2.3 + x) * 0.05), rgb, a * (0.85 + 0.15 * Math.sin(t * 3 + y))));
    for (const [x, y] of L.monitors || []) add(() => radial(x, y, 120, '95,224,176', 0.14 + 0.04 * Math.sin(t * 13)));
    for (const [x, y] of L.blink || []) if ((t * 1.2 + x * 0.001) % 1 < 0.5) add(() => radial(x, y, 26, '255,60,60', 0.8));
    if (L.fog) { const [dx] = par(0.95); c.save(); for (let i = 0; i < 7; i++) { const x = ((i * 260 + t * (10 + i * 3)) % 1900) - 300 + dx, y = 590 + (i % 3) * 30; const g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, `rgba(${L.fog},0.14)`); g.addColorStop(1, `rgba(${L.fog},0)`); c.fillStyle = g; c.fillRect(x - 260, y - 120, 520, 240); } c.restore(); }
    if (L.smoke) { c.save(); for (let i = 0; i < 6; i++) { const k = (t * 0.06 + i / 6) % 1, x = 680 + Math.sin(t * 0.5 + i) * 60 * k, y = 300 - k * 260; c.fillStyle = `rgba(200,200,210,${0.08 * Math.sin(k * Math.PI)})`; c.beginPath(); c.arc(x, y, 40 + k * 70, 0, 6.28); c.fill(); } c.restore(); }
    if (alarmT > 0) for (const [x, y] of L.beacons || [[200, 90], [1080, 90]]) add(() => { c.save(); c.translate(x, y); c.rotate(t * 6); const g = c.createLinearGradient(0, 0, 700, 0); g.addColorStop(0, 'rgba(255,40,30,0.35)'); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(700, -90); c.lineTo(700, 90); c.fill(); c.restore(); radial(x, y, 40, '255,60,40', 0.9); });
  }
  let alarmT = 0;
  const alarm = d => { alarmT = Math.max(alarmT, d || 3); };

  // S = evaluated scene state; clock = seconds since node start (drives idle animation)
  function draw(S, clock, opts = {}) {
    const L = BG.lightOf(bgName);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1280, 720);
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1280, 720);
    stage.style.transform = shakeT > 0 ? `translate(${(Math.random() - 0.5) * shakeAmt * 2}px,${(Math.random() - 0.5) * shakeAmt * 2}px)` : '';
    camNow = S.cam || { x: 640, y: 360, z: 1 };
    if (World3D.active()) draw3D(S, clock, L); else draw25D(S, clock, L);
    overlays(S, clock, opts, L);
  }
  // Painted parallax layers (used when WebGL is unavailable, and for scenes without a 3D set).
  function draw25D(S, clock, L) {
    const B = BG.get(bgName), cam = camNow;
    c.save();
    c.translate(640, 360); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    for (const l of B.layers) { if (l.p >= 1) continue; drawLayer(l, B.M); if (l.name === 'sky') skyLife(L, clock); }
    for (const l of B.layers) if (l.name === 'mid') drawLayer(l, B.M);
    const boil = Math.floor(clock * 7);
    const props = Object.values(S.props), actors = Object.entries(S.actors);
    const drawProp = p => { if (p.depth) { const [dx, dy] = par(p.depth); c.save(); c.translate(dx, dy); Props.draw(c, p, clock); c.restore(); } else Props.draw(c, p, clock); };
    for (const p of props) if (!p.layer) drawProp(p);
    shadows(actors, L.sun || 0, clock);
    for (const [, A] of actors) if (!A.hidden) Stick.draw(c, A, clock - A.animT0, boil);
    for (const p of props) if (p.layer === 1) drawProp(p);
    lightPass(L, clock);
    drawParts();
    for (const p of props) if (p.layer === 2) drawProp(p);
    for (const l of B.layers) if (l.name === 'fg') drawLayer(l, B.M);
    if (S.dark > 0) { c.fillStyle = `rgba(5,8,20,${S.dark})`; c.fillRect(-400, -400, 2080, 1520); }
    bc = c;
    for (const [, A] of actors) if (A.bubble && !A.hidden) { const [hx, hy] = headPos(A); bubble(hx, hy - 10, A.bubble, (Stick.LOOKS[A.look] || {}).name); }
    c.restore();
  }
  // True 3D set: WebGL draws the environment; 2D characters and props are drawn where the perspective camera
  // projects their stage position, scaled by distance, between the back and front 3D layers.
  function draw3D(S, clock, L) {
    World3D.setCamera(camNow); World3D.syncProps(S.props, clock); World3D.render(clock, 0, alarmT > 0);
    const boil = Math.floor(clock * 7), props = Object.values(S.props), actors = Object.entries(S.actors);
    const place = (ctx, x, y, z) => { const p = World3D.project(x, y, z); if (!p) return false; ctx.setTransform(p.s, 0, 0, p.s, p.x - p.s * x, p.y - p.s * y); return true; };
    const zOf = p => p.z ?? (p.depth && p.depth < 1 ? World3D.backZ() + 6 : 0);
    const drawProp = p => {
      if (p.hidden || World3D.is3DProp(p.type)) return;
      if (p.type === 'mask') return drawMask(p);
      if (place(c, p.x ?? 640, p.y ?? GY, zOf(p))) Props.draw(c, p, clock);
    };
    for (const p of props) if (!p.layer) drawProp(p);
    shadows(actors, L.sun || 0, clock, (ctx, A) => place(ctx, A.x, A.y, A.z || 0));
    for (const [, A] of actors) if (!A.hidden && place(c, A.x, A.y, A.z || 0)) Stick.draw(c, A, clock - A.animT0, boil);
    for (const p of props) if (p.layer === 1) drawProp(p);
    if (place(c, 640, 360, 0)) drawParts();
    for (const p of props) if (p.layer === 2) drawProp(p);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (S.dark > 0) { o.fillStyle = `rgba(5,8,20,${S.dark})`; o.fillRect(0, 0, 1280, 720); }
    bc = o;
    for (const [, A] of actors) if (A.bubble && !A.hidden) { const [hx, hy] = headPos(A), p = World3D.project(hx, hy, A.z || 0); if (p) bubble(p.x, p.y - 10, A.bubble, (Stick.LOOKS[A.look] || {}).name); }
  }
  // A mask re-paints part of the environment over the characters, so they appear to go behind it.
  function drawMask(p) {
    const a = World3D.project(p.x - p.w / 2, p.y - p.h, 0), b = World3D.project(p.x + p.w / 2, p.y, 0), gl = World3D.canvas;
    if (!a || !b || !gl) return;
    const x = Math.max(0, a.x), y = Math.max(0, a.y), w = Math.min(1280, b.x) - x, h = Math.min(720, b.y) - y;
    if (w > 0 && h > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(gl, x, y, w, h, x, y, w, h); c.restore(); }
  }
  function overlays(S, clock, opts, L) {
    if (L.grade) { o.fillStyle = L.grade; o.fillRect(0, 0, 1280, 720); }
    const vg = o.createRadialGradient(640, 360, 300, 640, 360, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${L.vignette ?? 0.45})`); o.fillStyle = vg; o.fillRect(0, 0, 1280, 720);
    if (alarmT > 0) { o.fillStyle = `rgba(255,30,20,${0.1 * (0.5 + 0.5 * Math.sin(clock * 12))})`; o.fillRect(0, 0, 1280, 720); }
    if (S.caption) { // "3 HOURS LATER" style card
      const p = S.caption.p, a = p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1;
      o.save(); o.globalAlpha = a; o.fillStyle = '#121117'; o.fillRect(0, 0, 1280, 720);
      U.text(o, S.caption.text, 640, 360, { font: `900 56px ${U.FONT}`, color: '#ffd24a', outline: 6, ocolor: '#000' }); o.restore();
    }
    if (flashT > 0) { o.save(); o.globalAlpha = flashT / flashDur; o.fillStyle = flashCol; o.fillRect(0, 0, 1280, 720); o.restore(); }
    if (opts.letterbox) { o.fillStyle = '#000'; o.fillRect(0, 0, 1280, 40 * opts.letterbox); o.fillRect(0, 720 - 40 * opts.letterbox, 1280, 40 * opts.letterbox); }
    if (iris) drawIris(iris.p);
    drawDissolve();
  }
  function cineOverlay() {
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1280, 720); stage.style.transform = '';
    o.fillStyle = '#000'; o.fillRect(0, 0, 1280, 84); o.fillRect(0, 636, 1280, 84); // 2.39:1 cinema bars
    if (iris) drawIris(iris.p);
    drawDissolve();
  }
  // Cross-dissolve: a still of the previous picture fades out over whatever is now on screen.
  let diss = null;
  function dissolve(img, dur = 0.9) { diss = { img, t0: performance.now(), dur }; }
  function drawDissolve() {
    if (!diss) return;
    const k = (performance.now() - diss.t0) / 1000 / diss.dur;
    if (k >= 1) { diss = null; return; }
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1 - U.ease.inOut(k); o.drawImage(diss.img, 0, 0); o.restore();
  }
  // Everything currently on screen, flattened into one image (used for dissolves).
  function snapshot(extra) {
    const s = document.createElement('canvas'); s.width = 1280; s.height = 720; const x = s.getContext('2d');
    if (World3D.active()) x.drawImage(World3D.canvas, 0, 0);
    x.drawImage(cv, 0, 0); if (World3D.active()) x.drawImage(document.getElementById('glf'), 0, 0);
    if (extra) x.drawImage(extra, 0, 0);
    x.drawImage(o.canvas, 0, 0);
    return s;
  }
  function drawIris(p) {
    if (p <= 0) return;
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.fillStyle = '#0b0b0b'; o.beginPath(); o.rect(0, 0, 1280, 720);
    const r = Math.max(0, (1 - p) * 760); o.arc(640, 360, r, 0, Math.PI * 2, true); o.fill('evenodd'); o.restore();
  }
  return { init, setBg, bgCanvas, draw, dissolve, snapshot, cineOverlay, fx, update, shake, flash, clearFx, headPos, alarm, setIris: v => (iris = v), setShake: v => (shakeEnabled = v) };
})();
