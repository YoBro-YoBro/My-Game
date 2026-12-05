'use strict';
// 2.5D environments. Every scene is painted into depth layers that the renderer moves with parallax:
//   sky (0.15) · far (0.45) · back (0.9, back walls) · mid (1.0, floor/side walls) · fg (1.3, blurred, in front of actors)
// Layers are painted once and cached. BG.light holds each scene's lighting/atmosphere recipe.
const BG = (() => {
  const { circle, poly, text, emoji } = U;
  const W = 1280, H = 720, M = 140, INK = '#1d1c22';
  const DEPTH = { sky: 0.15, far: 0.45, back: 0.9, mid: 1, fg: 1.3 };
  const cache = {};
  let noiseCv = null;

  // ---------- painting helpers (all take the target layer context)
  function noise() {
    if (noiseCv) return noiseCv;
    noiseCv = document.createElement('canvas'); noiseCv.width = noiseCv.height = 256;
    const c = noiseCv.getContext('2d'), img = c.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 110 + U.hash(i * 0.37) * 145; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    c.putImageData(img, 0, 0);
    for (let i = 0; i < 40; i++) { c.globalAlpha = 0.08; c.fillStyle = U.hash(i) > 0.5 ? '#000' : '#fff'; c.beginPath(); c.arc(U.hash(i * 2.1) * 256, U.hash(i * 3.3) * 256, 6 + U.hash(i * 5) * 26, 0, 6.28); c.fill(); }
    return noiseCv;
  }
  const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  function tex(c, pts, alpha = 0.16) { c.save(); path(c, pts); c.clip(); c.globalAlpha = alpha; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(noise(), 'repeat'); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.restore(); }
  function fillPoly(c, pts, top, bot, y0, y1, outline = true) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
    path(c, pts); c.fillStyle = g; c.fill(); tex(c, pts);
    if (outline) { path(c, pts); c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); }
  }
  function sky(c, stops) { const g = c.createLinearGradient(0, -M, 0, H + M); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(-M, -M, W + 2 * M, H + 2 * M); }
  function glow(c, x, y, r, col, a = 0.5) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function cracks(c, x, y, seed, len = 60) { c.save(); c.strokeStyle = 'rgba(30,28,34,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); let px = x, py = y; c.moveTo(px, py); for (let i = 0; i < 6; i++) { px += (U.hash(seed + i) - 0.5) * len * 0.7; py += U.hash(seed + i * 3) * len * 0.35; c.lineTo(px, py); if (i === 2) { c.moveTo(px, py); c.lineTo(px + len * 0.4, py + len * 0.1); c.moveTo(px, py); } } c.stroke(); c.restore(); }
  function grime(c, x, y, w, h, seed, a = 0.22) { c.save(); for (let i = 0; i < 7; i++) { const gx = x + U.hash(seed + i) * w; const g = c.createLinearGradient(0, y, 0, y + h * (0.4 + U.hash(seed * 2 + i) * 0.6)); g.addColorStop(0, `rgba(40,36,30,${a})`); g.addColorStop(1, 'rgba(40,36,30,0)'); c.fillStyle = g; c.fillRect(gx, y, 6 + U.hash(seed + i * 7) * 22, h); } c.restore(); }
  function shade(c, x, y, w, h, a = 0.25, dir = 'down') { const g = dir === 'down' ? c.createLinearGradient(0, y, 0, y + h) : dir === 'up' ? c.createLinearGradient(0, y + h, 0, y) : dir === 'right' ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(x + w, 0, x, 0); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
  function box(c, x, y, w, h, fill, lw = 3) { c.fillStyle = fill; c.fillRect(x, y, w, h); c.strokeStyle = INK; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
  function bevelBox(c, x, y, w, h, fill) { box(c, x, y, w, h, fill); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 2, y + 2, w - 4, 4); shade(c, x, y + h - 14, w, 14, 0.25, 'up'); }
  function blocks(c, x0, y0, x1, y1, bw, bh, col) { c.save(); c.strokeStyle = col; c.lineWidth = 1.3; for (let y = y0, r = 0; y < y1; y += bh, r++) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); for (let x = x0 + (r % 2) * bw / 2; x < x1; x += bw) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(y + bh, y1)); c.stroke(); } } c.restore(); }
  function stars(c, n, yMax) { for (let i = 0; i < n; i++) { c.globalAlpha = 0.35 + U.hash(i * 9) * 0.65; c.fillStyle = '#fff'; const s = 1 + U.hash(i * 4) * 2; c.fillRect(-M + U.hash(i * 1.3) * (W + 2 * M), -M + U.hash(i * 2.9) * (yMax + M), s, s); } c.globalAlpha = 1; }
  function clouds(c, n, yMax, a = 0.9, tint = '#ffffff', seed = 0) { c.save(); for (let i = 0; i < n; i++) { const k = i + seed * 31, x = -M + U.hash(k * 4.4) * (W + 2 * M), y = 30 + U.hash(k * 8.1) * yMax, s = 0.6 + U.hash(k * 3) * 0.8; cloud(c, x, y, s, a, tint); } c.restore(); }
  function cloud(c, x, y, s, a, tint) {
    c.globalAlpha = a * 0.35; c.fillStyle = '#7f95a8'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + (j - 2) * 34 * s, y + 12 * s, 30 * s, 0, 6.28); c.fill(); }
    c.globalAlpha = a; c.fillStyle = tint; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + (j - 2) * 34 * s, y - (j % 2) * 14 * s, (26 + (j % 3) * 9) * s, 0, 6.28); c.fill(); } c.globalAlpha = 1;
  }
  function city(c, y, col, light, seed, hMin = 80, hMax = 300) { let x = -M; while (x < W + M) { const w = 60 + U.hash(x + seed) * 100, h = hMin + U.hash(x * 3 + seed) * (hMax - hMin); c.fillStyle = col; c.fillRect(x, y - h, w, h + M); if (U.hash(x + seed * 2) > 0.6) c.fillRect(x + w * 0.4, y - h - 30, 6, 30);
      c.fillStyle = light; for (let wy = y - h + 14; wy < y - 14; wy += 24) for (let wx = x + 9; wx < x + w - 12; wx += 18) if (U.hash(wx * 0.7 + wy * 1.3 + seed) > 0.58) c.fillRect(wx, wy, 7, 11); x += w + 4; } }
  function hills(c, y, col, amp, seed) { c.fillStyle = col; c.beginPath(); c.moveTo(-M, H + M); for (let x = -M; x <= W + M; x += 20) c.lineTo(x, y - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.25); c.lineTo(W + M, H + M); c.fill(); }
  function trees(c, y, col, seed, n = 40) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = -M + U.hash(i + seed) * (W + 2 * M), h = 40 + U.hash(i * 3 + seed) * 50; c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x, y - h); c.lineTo(x + 16, y); c.fill(); } }
  // Perspective room: back wall goes on the `back` layer (with a margin so parallax never shows a gap),
  // ceiling, side walls and floor go on `mid`.
  function room(L, o) {
    const [bx0, by0, bx1, by1] = o.back || [200, 80, 1080, 450];
    const e = 70;
    fillPoly(L.back, [[bx0 - e, by0 - e], [bx1 + e, by0 - e], [bx1 + e, by1 + e], [bx0 - e, by1 + e]], o.wall[0], o.wall[1], by0 - e, by1 + e, false);
    const m = L.mid;
    fillPoly(m, [[-M, -M], [W + M, -M], [W + M, 0], [bx1, by0], [bx0, by0], [-M, 0]], o.ceil[0], o.ceil[1], -M, by0);
    fillPoly(m, [[-M, 0], [bx0, by0], [bx0, by1], [-M, H + M]], o.side[0], o.side[1], 0, H);
    fillPoly(m, [[W + M, 0], [bx1, by0], [bx1, by1], [W + M, H + M]], o.side[0], o.side[1], 0, H);
    fillPoly(m, [[bx0, by1], [bx1, by1], [W + M, H + M], [-M, H + M]], o.floor[0], o.floor[1], by1, H);
    shade(m, -M, by1, W + 2 * M, 60, 0.18); // contact shadow where floor meets wall
    shade(L.back, bx0, by0, bx1 - bx0, 50, 0.28);
    shade(L.back, bx0, by1 - 40, bx1 - bx0, 40, 0.22, 'up');
    shade(m, -M, 0, 260, H, 0.25, 'right'); shade(m, W - 120, 0, 260, H, 0.25, 'left');
    return { bx0, by0, bx1, by1 };
  }
  function floorLines(c, by1, n, col, bx0 = 200, bx1 = 1080) { c.save(); c.strokeStyle = col; c.lineWidth = 1.4; for (let i = 0; i <= n; i++) { const t = i / n; c.beginPath(); c.moveTo(bx0 + (bx1 - bx0) * t, by1); c.lineTo(-300 + 1880 * t, H + 40); c.stroke(); } for (let y = by1 + 26, k = 1; y < H + 40; k *= 1.33, y += 20 * k) { c.beginPath(); c.moveTo(-M, y); c.lineTo(W + M, y); c.stroke(); } c.restore(); }
  function barredWindow(c, x, y, w, h, skyTop, skyBot) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, skyTop); g.addColorStop(1, skyBot);
    box(c, x - 8, y - 8, w + 16, h + 16, '#5d6668'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.globalAlpha = 0.5; cloud(c, x + w * 0.4, y + h * 0.35, 0.35, 0.8, '#fff'); c.globalAlpha = 1;
    for (let i = 1; i < 4; i++) { const bx = x + (i * w) / 4 - 4; c.fillStyle = '#3b3a40'; c.fillRect(bx, y, 8, h); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(bx + 1, y, 2, h); }
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h); shade(c, x, y + h, w, 18, 0.3);
  }
  function frame(c, x, y, w, h, paint) { bevelBox(c, x - 10, y - 10, w + 20, h + 20, '#b4832f'); box(c, x, y, w, h, paint, 2.5); shade(c, x, y, w, h * 0.5, 0.12); }
  function pipe(c, x0, y0, x1, y1, r = 9, col = '#6d7579') { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = r * 2 + 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = r * 2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 - r * 0.45); c.lineTo(x1, y1 - r * 0.45); c.stroke(); c.restore(); }
  // Foreground silhouettes (blurred to read as close to the camera).
  function blurred(c, px, fn) { c.save(); c.filter = `blur(${px}px)`; fn(c); c.restore(); }
  function fgPillar(c, x, w, col = '#1b1a20') { blurred(c, 3, c => { c.fillStyle = col; c.fillRect(x, -M, w, H + 2 * M); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + w * 0.7, -M, w * 0.12, H + 2 * M); }); }
  function fgFloorClutter(c, x, y, col = '#17161b') { blurred(c, 4, c => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 130, 50, 0, 0, 6.28); c.fill(); }); }

  // ---------- scenes
  const DRAW = {
    title: L => {
      sky(L.sky, ['#1b1640', '#5b3b74', '#e07a5f', '#f4b97a']); stars(L.sky, 70, 260); glow(L.sky, 980, 520, 380, 'rgba(255,190,120,A)', 0.5); circle(L.sky, 980, 520, 70, { fill: '#ffd98a', stroke: false });
      city(L.far, 610, '#4a3560', 'rgba(255,214,140,0.55)', 4, 140, 380); city(L.back, 640, '#2c2140', 'rgba(255,214,140,0.7)', 9, 60, 240);
      fillPoly(L.mid, [[-M, 618], [W + M, 600], [W + M, H + M], [-M, H + M]], '#3a3348', '#1e1a27', 600, H);
      box(L.mid, 1060, 470, 120, 140, '#2b2536'); for (let i = 0; i < 3; i++) box(L.mid, 1075 + i * 36, 490, 24, 30, i === 1 ? '#ffd98a' : '#4a405c', 2);
      blurred(L.fg, 4, c => { c.fillStyle = '#120f18'; c.fillRect(-M, 640, 420, 200); c.fillRect(1180, 120, 14, 600); c.fillRect(1120, 180, 130, 8); });
    },
    cell: L => {
      const r = room(L, { back: [190, 120, 1090, 470], ceil: ['#3d474b', '#5d696c'], wall: ['#a3b0ab', '#7f8b86'], side: ['#76837e', '#58635e'], floor: ['#79817b', '#4f5651'] });
      const b = L.back, m = L.mid;
      blocks(b, r.bx0 - 70, r.by0 - 70, r.bx1 + 70, r.by1 + 70, 110, 46, 'rgba(40,50,48,0.28)');
      grime(b, r.bx0, r.by0, r.bx1 - r.bx0, 320, 3); cracks(b, 300, 200, 4, 70); cracks(b, 860, 160, 8, 50);
      barredWindow(b, 560, 170, 120, 72, '#8ec9ec', '#d8f0ff');
      pipe(b, r.bx0 - 70, 150, r.bx1 + 70, 150, 7);
      for (const [x, y] of [[300, 300], [312, 300], [324, 300], [336, 300]]) { b.strokeStyle = INK; b.lineWidth = 2; b.beginPath(); b.moveTo(x, y - 12); b.lineTo(x, y + 12); b.stroke(); } b.beginPath(); b.moveTo(294, 310); b.lineTo(344, 292); b.stroke();
      text(b, 'Day', 262, 300, { size: 15, color: '#2f3432' });
      b.save(); b.translate(390, 210); b.rotate(-0.06); box(b, 0, 0, 90, 64, '#f2ecdb', 2); circle(b, 26, 44, 12, { fill: 'none', lw: 2 }); circle(b, 64, 44, 12, { fill: 'none', lw: 2 }); b.strokeStyle = INK; b.lineWidth = 2; b.beginPath(); b.moveTo(26, 44); b.lineTo(44, 24); b.lineTo(64, 44); b.moveTo(44, 24); b.lineTo(36, 18); b.stroke(); b.restore(); // doodle of a bicycle
      box(b, 220, 360, 110, 10, '#8a6a45', 2); box(b, 230, 330, 22, 30, '#a4472f', 2); box(b, 254, 336, 18, 24, '#3f6e8a', 2); box(b, 274, 326, 20, 34, '#c9a227', 2); // shelf + books
      bevelBox(b, 350, 392, 80, 24, '#d9dfe0'); box(b, 385, 416, 10, 54, '#c4cacb', 2); pipe(b, 390, 378, 390, 392, 3, '#999'); // sink
      // corridor seen through the bars: recessed, darker, lit by its own lamp
      box(b, 905, 120, 185, 350, '#58625e'); blocks(b, 905, 120, 1090, 470, 90, 46, 'rgba(20,25,24,0.35)'); shade(b, 905, 120, 185, 350, 0.35, 'right');
      glow(b, 1000, 150, 160, 'rgba(255,236,180,A)', 0.35);
      floorLines(m, r.by1, 6, 'rgba(30,35,33,0.2)', r.bx0, r.bx1); cracks(m, 420, 560, 12, 90); cracks(m, 980, 640, 19, 70);
      m.save(); m.translate(420, 660); m.scale(1, 0.35); circle(m, 0, 0, 30, { fill: '#3a3f3c', lw: 2.5 }); m.strokeStyle = '#222'; m.lineWidth = 3; for (let i = -2; i <= 2; i++) { m.beginPath(); m.moveTo(i * 9, -26); m.lineTo(i * 9, 26); m.stroke(); } m.restore();
      m.save(); m.globalAlpha = 0.25; m.fillStyle = '#2d3a30'; m.beginPath(); m.ellipse(760, 640, 90, 16, 0, 0, 6.28); m.fill(); m.restore(); // puddle stain
      fgPillar(L.fg, -M, M + 34, '#15171a'); fgFloorClutter(L.fg, 120, 735); blurred(L.fg, 3, c => { c.fillStyle = '#16181b'; c.fillRect(1180, -M, 160, 100 + M); });
    },
    yard: L => {
      sky(L.sky, ['#070d22', '#16244a', '#33467a']); stars(L.sky, 140, 300); glow(L.sky, 1100, 110, 220, 'rgba(255,248,210,A)', 0.3); circle(L.sky, 1100, 110, 38, { fill: '#fff6d6', lw: 2.5, stroke: INK });
      hills(L.far, 250, '#1a2440', 40, 1); trees(L.far, 252, '#131b33', 3, 50); glow(L.far, 300, 240, 240, 'rgba(255,200,120,A)', 0.12);
      const b = L.back;
      fillPoly(b, [[-M, 225], [W + M, 225], [W + M, 620], [-M, 620]], '#8a8274', '#5f574b', 225, 620);
      blocks(b, -M, 225, W + M, 620, 120, 42, 'rgba(25,22,18,0.35)'); grime(b, 0, 225, W, 380, 7, 0.3); cracks(b, 500, 300, 9, 80); cracks(b, 980, 420, 13, 60);
      b.strokeStyle = '#b9bcc4'; b.lineWidth = 2; for (let x = -M; x < W + M; x += 26) { b.beginPath(); b.arc(x, 214, 10, 0, 6.28); b.stroke(); }
      for (let x = -M; x < W + M; x += 200) box(b, x, 200, 10, 30, '#5b5f66', 2);
      bevelBox(b, 40, 50, 115, 178, '#6d6458'); box(b, 22, 30, 150, 28, '#3f3932'); box(b, 62, 86, 72, 40, '#ffe58a'); glow(b, 98, 106, 120, 'rgba(255,230,140,A)', 0.45);
      text(b, 'STONEMOOR PENITENTIARY', 640, 300, { size: 26, color: 'rgba(30,26,22,0.55)' });
      const m = L.mid; fillPoly(m, [[-M, 602], [W + M, 602], [W + M, H + M], [-M, H + M]], '#4e5e3b', '#2a3420', 602, H);
      shade(m, -M, 602, W + 2 * M, 50, 0.4);
      for (let i = 0; i < 80; i++) { m.strokeStyle = 'rgba(120,150,80,0.55)'; m.lineWidth = 1.5; const x = -M + U.hash(i * 7) * (W + 2 * M), y = 612 + U.hash(i * 9) * 110; m.beginPath(); m.moveTo(x, y); m.lineTo(x - 3, y - 8); m.moveTo(x, y); m.lineTo(x + 3, y - 9); m.stroke(); }
      blurred(L.fg, 4, c => { c.strokeStyle = '#0d1117'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(-M + i * 18, 380); c.lineTo(-M + i * 18 + 80, H + M); c.moveTo(-M + i * 18 + 80, 380); c.lineTo(-M + i * 18, H + M); c.stroke(); } c.fillStyle = '#0d1117'; c.fillRect(70, 360, 12, 500); c.fillRect(1210, 300, 16, 600); });
    },
    hall: L => {
      const r = room(L, { back: [220, 90, 1060, 470], ceil: ['#5d6973', '#7b8792'], wall: ['#c3ccd0', '#a2afb4'], side: ['#8b9aa2', '#6c7b83'], floor: ['#a39c88', '#77705d'] });
      const b = L.back, m = L.mid;
      fillPoly(b, [[r.bx0 - 70, 330], [r.bx1 + 70, 330], [r.bx1 + 70, r.by1 + 70], [r.bx0 - 70, r.by1 + 70]], '#7a96a8', '#647f92', 330, r.by1, false);
      b.fillStyle = INK; b.fillRect(r.bx0 - 70, 328, r.bx1 - r.bx0 + 140, 4);
      for (const x of [280, 470]) { bevelBox(b, x, 270, 120, 200, '#76838c'); box(b, x + 32, 300, 56, 30, '#2c2f33'); for (let i = 0; i < 4; i++) { b.fillStyle = '#555'; b.fillRect(x + 36 + i * 13, 300, 4, 30); } box(b, x + 50, 360, 20, 10, '#555', 2); }
      for (const x of [380, 760]) box(b, x - 50, 92, 100, 10, '#fffbe8', 2);
      text(b, 'BLOCK C', 820, 230, { size: 34, color: '#46545d' }); bevelBox(b, 700, 300, 150, 40, '#fff'); text(b, 'NO RUNNING', 775, 320, { size: 18, color: '#c0392b' });
      circle(b, 950, 200, 26, { fill: '#fff', lw: 3 }); b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(950, 200); b.lineTo(950, 184); b.moveTo(950, 200); b.lineTo(962, 206); b.stroke();
      bevelBox(b, 620, 160, 120, 80, '#b8925a'); for (let i = 0; i < 4; i++) box(b, 630 + (i % 2) * 52, 170 + Math.floor(i / 2) * 34, 44, 28, ['#fff', '#ffe98a', '#cde', '#fff'][i], 1.5);
      grime(b, r.bx0, 330, r.bx1 - r.bx0, 140, 5);
      floorLines(m, r.by1, 8, 'rgba(50,45,35,0.22)', r.bx0, r.bx1);
      m.save(); m.globalAlpha = 0.12; m.fillStyle = '#fff'; for (const x of [380, 760]) { m.beginPath(); m.ellipse(x, 600, 210, 40, 0, 0, 6.28); m.fill(); } m.restore();
      fgPillar(L.fg, -M, M + 40, '#1a1e22'); blurred(L.fg, 3, c => { c.fillStyle = '#1a1e22'; c.fillRect(1010, -M, 300, 70 + M); c.fillStyle = '#c9b25a'; c.fillRect(1040, 30, 180, 30); });
    },
    prison_road: L => {
      sky(L.sky, ['#2a3b6e', '#7a6aa0', '#f0a070', '#ffd59a']); glow(L.sky, 320, 470, 420, 'rgba(255,220,150,A)', 0.6); circle(L.sky, 320, 470, 60, { fill: '#ffe9a8', stroke: false });
      clouds(L.sky, 5, 220, 0.55, '#ffd8c0', 2);
      hills(L.far, 470, '#6a5a86', 60, 4);
      const f = L.far; // the prison, small on the hill
      box(f, 860, 380, 260, 70, '#4a4260', 2); for (let x = 860; x < 1120; x += 18) f.fillRect(x, 372, 8, 8); box(f, 900, 330, 30, 60, '#4a4260', 2); box(f, 1060, 330, 30, 60, '#4a4260', 2); glow(f, 915, 340, 50, 'rgba(255,240,180,A)', 0.4);
      hills(L.back, 540, '#7b8a58', 30, 9); trees(L.back, 545, '#4f6a3c', 7, 26);
      const m = L.mid;
      fillPoly(m, [[-M, 560], [W + M, 560], [W + M, H + M], [-M, H + M]], '#8fa660', '#5e7a3a', 560, H, false);
      fillPoly(m, [[560, 560], [720, 560], [W + M, H + M], [-M, H + M]], '#6b6660', '#4a4642', 560, H);
      m.strokeStyle = '#f4e9a0'; m.lineWidth = 5; m.setLineDash([26, 22]); m.beginPath(); m.moveTo(640, 562); m.lineTo(640, H + M); m.stroke(); m.setLineDash([]);
      box(m, 1000, 470, 8, 100, '#6b4a2a', 2); bevelBox(m, 940, 440, 200, 46, '#2e7d4f'); text(m, '← STONEMOOR PEN. 3 mi', 1040, 463, { size: 16, color: '#fff' });
      blurred(L.fg, 4, c => { c.fillStyle = '#26331c'; for (let i = 0; i < 30; i++) { const x = -M + i * 14, h = 80 + U.hash(i) * 80; c.beginPath(); c.moveTo(x, H + M); c.lineTo(x + 6, H - h); c.lineTo(x + 12, H + M); c.fill(); } for (let i = 0; i < 20; i++) { const x = 1150 + i * 12, h = 60 + U.hash(i * 3) * 90; c.beginPath(); c.moveTo(x, H + M); c.lineTo(x + 6, H - h); c.lineTo(x + 12, H + M); c.fill(); } });
    },
    museum_ext: L => {
      sky(L.sky, ['#070e28', '#1d2856', '#45477a']); stars(L.sky, 90, 300); glow(L.sky, 1150, 90, 160, 'rgba(230,235,255,A)', 0.3);
      city(L.far, 480, '#1a2042', 'rgba(255,220,130,0.55)', 3, 100, 320);
      const b = L.back;
      fillPoly(b, [[250, 210], [640, 92], [1030, 210]], '#e8e1cc', '#cfc6ae', 92, 210);
      fillPoly(b, [[270, 210], [1010, 210], [1010, 610], [270, 610]], '#ddd5bf', '#b7ad94', 210, 610);
      for (let i = 0; i < 6; i++) { const x = 312 + i * 128; fillPoly(b, [[x, 236], [x + 44, 236], [x + 44, 610], [x, 610]], '#f4efe2', '#c9c0a8', 236, 610); b.fillStyle = 'rgba(0,0,0,0.18)'; b.fillRect(x + 30, 236, 14, 374); }
      box(b, 270, 210, 740, 26, '#cfc6ae'); box(b, 560, 470, 160, 140, '#4b3426'); glow(b, 640, 540, 160, 'rgba(255,200,120,A)', 0.25);
      text(b, 'PEMBERTON MUSEUM', 640, 172, { size: 26, color: '#4a3d27' }); box(b, 600, 80, 80, 16, '#9fd3ff');
      glow(b, 640, 400, 420, 'rgba(255,230,180,A)', 0.12);
      const m = L.mid; fillPoly(m, [[-M, 602], [W + M, 602], [W + M, H + M], [-M, H + M]], '#4a4f5c', '#262a33', 602, H); shade(m, -M, 602, W + 2 * M, 40, 0.35);
      for (const x of [140, 1140]) { box(m, x - 5, 470, 10, 132, '#2a2d33', 2); circle(m, x, 462, 14, { fill: '#ffeaa0', lw: 2 }); }
      blurred(L.fg, 4, c => { c.fillStyle = '#0e1018'; c.fillRect(-M, 540, 260, 300); c.beginPath(); c.arc(60, 520, 90, 0, 6.28); c.fill(); c.fillRect(1220, 200, 18, 600); });
    },
    gallery: L => {
      const r = room(L, { back: [170, 70, 1110, 500], ceil: ['#6a5a44', '#8a7a5c'], wall: ['#efe4cd', '#d3c3a2'], side: ['#c2b28f', '#9d8e6c'], floor: ['#b98b58', '#7d5631'] });
      const b = L.back, m = L.mid;
      fillPoly(b, [[r.bx0 - 70, 440], [r.bx1 + 70, 440], [r.bx1 + 70, r.by1 + 70], [r.bx0 - 70, r.by1 + 70]], '#7c3b3b', '#5e2a2a', 440, r.by1, false);
      frame(b, 240, 190, 150, 120, '#8fb8de'); circle(b, 315, 250, 26, { fill: '#f1d48a', stroke: INK, lw: 2 });
      frame(b, 470, 170, 110, 150, '#e3a06a'); poly(b, [[480, 300], [525, 220], [570, 300]], { fill: '#6a8f4a', lw: 2 });
      frame(b, 930, 190, 130, 120, '#9ad08f'); circle(b, 995, 245, 22, { fill: '#fff', lw: 2.5 }); text(b, '"Self Portrait With Regrets"', 995, 340, { size: 12, color: '#6a5a40' });
      for (const x of [315, 525, 995]) { box(b, x - 30, 150, 60, 8, '#333', 2); glow(b, x, 200, 120, 'rgba(255,235,180,A)', 0.3); }
      box(b, 560, 0, 160, 32, '#a9dcff');
      floorLines(m, r.by1, 10, 'rgba(70,40,15,0.25)', r.bx0, r.bx1);
      m.save(); m.globalAlpha = 0.14; m.fillStyle = '#fff'; m.beginPath(); m.ellipse(640, 640, 260, 46, 0, 0, 6.28); m.fill(); m.restore(); // polished-floor reflection
      blurred(L.fg, 4, c => { c.fillStyle = '#3a2a1a'; c.fillRect(-M, 560, 240, 300); c.fillStyle = '#c9a227'; c.beginPath(); c.arc(40, 560, 18, 0, 6.28); c.fill(); c.fillStyle = '#8a1c1c'; c.fillRect(-M, 590, 300, 14); c.fillStyle = '#2a1e12'; c.fillRect(1200, -M, 200, H + 2 * M); });
    },
    roof: L => {
      sky(L.sky, ['#0b1230', '#2a3066', '#5a4f86']); stars(L.sky, 140, 380); glow(L.sky, 200, 100, 200, 'rgba(230,230,255,A)', 0.25);
      clouds(L.far, 4, 200, 0.2); city(L.far, 600, '#262b4f', 'rgba(255,214,120,0.5)', 7, 120, 380);
      city(L.back, 612, '#181c38', 'rgba(255,214,120,0.65)', 2, 60, 200);
      const m = L.mid; fillPoly(m, [[-M, 600], [W + M, 600], [W + M, H + M], [-M, H + M]], '#4a4d5a', '#25272f', 600, H);
      box(m, -M, 586, W + 2 * M, 16, '#5e6170'); bevelBox(m, 900, 470, 140, 118, '#575b69'); box(m, 930, 500, 80, 40, '#3c3f4b'); bevelBox(m, 120, 520, 92, 68, '#666a77'); text(m, 'A/C', 166, 554, { size: 16, color: '#ddd' });
      pipe(m, 210, 560, 420, 560, 6, '#777b88');
      blurred(L.fg, 4, c => { c.fillStyle = '#0c0d16'; c.fillRect(1180, 40, 12, 700); c.fillRect(1110, 120, 150, 8); c.fillRect(1130, 180, 110, 6); c.fillRect(-M, 650, 380, 200); });
    },
    deck: L => {
      sky(L.sky, ['#4b98d6', '#9fd1f2', '#e8f6ff']); clouds(L.sky, 5, 300, 0.6, '#fff', 1);
      clouds(L.far, 6, 500, 0.85, '#fff', 3);
      const m = L.mid;
      fillPoly(m, [[-M, 600], [W + M, 600], [W + M, H + M], [-M, H + M]], '#a56f3c', '#6a3f1a', 600, H);
      m.strokeStyle = 'rgba(60,30,10,0.5)'; m.lineWidth = 2; for (let x = -M; x < W + M; x += 64) { m.beginPath(); m.moveTo(x, 600); m.lineTo(x - 30, H + M); m.stroke(); }
      const b = L.back;
      fillPoly(b, [[632, -M], [648, -M], [648, 600], [632, 600]], '#7a4f26', '#5a3816', 0, 600);
      poly(b, [[652, 40], [910, 130], [652, 300]], { fill: '#f6efdc', lw: 3, stroke: INK }); b.fillStyle = 'rgba(0,0,0,0.1)'; b.beginPath(); b.moveTo(652, 170); b.lineTo(910, 130); b.lineTo(652, 300); b.fill();
      emoji(b, '👑', 750, 165, 52); for (const y of [60, 200, 340]) { b.strokeStyle = '#5a3816'; b.lineWidth = 2; b.beginPath(); b.moveTo(640, y); b.lineTo(-M, y + 260); b.stroke(); }
      for (let x = 20; x < W; x += 90) box(m, x - 5, 528, 10, 72, '#6b4420', 2); box(m, -M, 520, W + 2 * M, 12, '#7a4f26', 2.5);
      blurred(L.fg, 4, c => { c.strokeStyle = '#3a220c'; c.lineWidth = 6; c.beginPath(); c.moveTo(-M, 40); c.lineTo(360, -M); c.moveTo(-M, 140); c.lineTo(460, -M); c.stroke(); c.fillStyle = '#3a220c'; c.beginPath(); c.ellipse(1180, 700, 140, 70, 0, 0, 6.28); c.fill(); });
    },
    cargo: L => {
      const r = room(L, { back: [180, 90, 1100, 480], ceil: ['#3a2716', '#4f3720'], wall: ['#8a6844', '#664a2d'], side: ['#634729', '#45301a'], floor: ['#6b4a2a', '#3f2b16'] });
      const b = L.back, m = L.mid;
      b.strokeStyle = 'rgba(30,18,8,0.45)'; b.lineWidth = 2; for (let y = r.by0 - 40; y < r.by1 + 60; y += 40) { b.beginPath(); b.moveTo(r.bx0 - 70, y); b.lineTo(r.bx1 + 70, y); b.stroke(); }
      for (const x of [300, 1000]) { circle(b, x, 200, 42, { fill: '#cfe8ff', stroke: '#3a2614', lw: 7 }); for (let i = 0; i < 8; i++) circle(b, x + Math.cos(i * 0.785) * 50, 200 + Math.sin(i * 0.785) * 50, 3, { fill: '#c9a227', lw: 1 }); }
      box(b, 900, 300, 130, 180, '#3a2614'); text(b, 'CREW ONLY', 965, 284, { size: 18, color: '#ffe9b0' });
      for (let i = 0; i < 3; i++) box(b, 420 + i * 70, 400 + (i % 2) * 20, 60, 80 - (i % 2) * 20, '#a0784a', 2);
      floorLines(m, r.by1, 8, 'rgba(25,15,5,0.35)', r.bx0, r.bx1);
      pipe(m, -M, 60, 420, 120, 10, '#7a6a50');
      fgPillar(L.fg, 1190, 200, '#1d130a'); blurred(L.fg, 4, c => { c.fillStyle = '#24170b'; c.fillRect(-M, 590, 300, 300); c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeRect(-60, 600, 200, 140); });
    },
    bridge: L => {
      const r = room(L, { back: [150, 70, 1130, 470], ceil: ['#33220f', '#4d3722'], wall: ['#7a5838', '#5a3f26'], side: ['#55391f', '#3c2a17'], floor: ['#5a3d22', '#33220f'] });
      const b = L.back, m = L.mid;
      const g = b.createLinearGradient(0, 100, 0, 380); g.addColorStop(0, '#6cb6ee'); g.addColorStop(1, '#d7efff'); b.fillStyle = g; b.fillRect(200, 100, 880, 280);
      b.save(); b.beginPath(); b.rect(200, 100, 880, 280); b.clip(); clouds(b, 5, 160, 0.9, '#fff', 5); b.globalAlpha = 0.18; b.fillStyle = '#fff'; b.beginPath(); b.moveTo(260, 100); b.lineTo(360, 100); b.lineTo(250, 380); b.lineTo(200, 380); b.fill(); b.restore();
      for (let i = 0; i <= 5; i++) box(b, 194 + i * 176, 96, 12, 288, '#3e2a19', 2); box(b, 194, 96, 892, 12, '#3e2a19', 2); box(b, 194, 380, 892, 14, '#3e2a19', 2);
      bevelBox(b, r.bx0, 394, r.bx1 - r.bx0, 76, '#6a4a2c'); for (let x = 260; x < 1040; x += 120) circle(b, x, 430, 10, { fill: ['#e44', '#4c4', '#fc3'][(x / 120) % 3 | 0], lw: 2 });
      emoji(b, '👑', 640, 50, 40);
      floorLines(m, r.by1, 8, 'rgba(20,10,0,0.35)', r.bx0, r.bx1);
      m.save(); m.globalAlpha = 0.15; m.fillStyle = '#bfe3ff'; m.beginPath(); m.moveTo(200, 470); m.lineTo(1080, 470); m.lineTo(1280, 720); m.lineTo(0, 720); m.fill(); m.restore();
      fgPillar(L.fg, -M, M + 50, '#21160a'); fgPillar(L.fg, 1220, 200, '#21160a');
    },
    bank_ext: L => {
      sky(L.sky, ['#6fb3ea', '#bfe0fa', '#eef8ff']); clouds(L.sky, 4, 160, 0.8, '#fff', 4); city(L.far, 520, '#a6b4c8', 'rgba(255,255,255,0.5)', 5, 120, 360);
      const b = L.back;
      fillPoly(b, [[220, 232], [640, 108], [1060, 232]], '#f2eee4', '#d9d2c2', 108, 232);
      fillPoly(b, [[240, 232], [1040, 232], [1040, 610], [240, 610]], '#e6e1d2', '#c4bca8', 232, 610);
      for (let i = 0; i < 7; i++) { const x = 280 + i * 112; fillPoly(b, [[x, 258], [x + 38, 258], [x + 38, 610], [x, 610]], '#faf8f2', '#d6cfbc', 258, 610); b.fillStyle = 'rgba(0,0,0,0.14)'; b.fillRect(x + 26, 258, 12, 352); }
      box(b, 240, 232, 800, 26, '#d9d2c2'); text(b, 'IRONCLAD SAVINGS & LOAN', 640, 205, { size: 26, color: '#25365a' }); box(b, 580, 466, 120, 144, '#34465a'); glow(b, 640, 530, 90, 'rgba(255,230,160,A)', 0.2);
      const m = L.mid; fillPoly(m, [[-M, 602], [W + M, 602], [W + M, H + M], [-M, H + M]], '#a7a9ad', '#6f7277', 602, H); shade(m, -M, 602, W + 2 * M, 34, 0.3);
      m.strokeStyle = '#f4f4f4'; m.lineWidth = 4; m.setLineDash([40, 30]); m.beginPath(); m.moveTo(-M, 662); m.lineTo(W + M, 662); m.stroke(); m.setLineDash([]);
      blurred(L.fg, 4, c => { c.fillStyle = '#2a3a2a'; c.beginPath(); c.arc(-20, 560, 150, 0, 6.28); c.fill(); c.fillStyle = '#3a2a1a'; c.fillRect(-30, 600, 30, 200); c.fillStyle = '#20252b'; c.fillRect(1200, 380, 14, 400); c.fillRect(1160, 370, 100, 20); });
    },
    vault_room: L => {
      const r = room(L, { back: [180, 70, 1100, 480], ceil: ['#5a6068', '#767d86'], wall: ['#b7bdc3', '#8f969e'], side: ['#858c94', '#646b73'], floor: ['#7d838a', '#4d535a'] });
      const b = L.back, m = L.mid;
      blocks(b, r.bx0 - 70, r.by0 - 70, r.bx1 + 70, r.by1 + 70, 140, 70, 'rgba(40,45,50,0.25)');
      for (let i = 0; i < 4; i++) bevelBox(b, 220 + i * 44, 300, 32, 180, '#9aa3ab');
      text(b, 'VAULT 1 — DO NOT EVEN THINK ABOUT IT', 640, 110, { size: 22, color: '#5a1a1a' });
      for (const x of [420, 1030]) { box(b, x - 20, 140, 40, 20, '#444', 2); circle(b, x, 170, 12, { fill: '#a33', lw: 2 }); }
      floorLines(m, r.by1, 8, 'rgba(20,25,30,0.25)', r.bx0, r.bx1);
      m.save(); m.globalAlpha = 0.15; m.fillStyle = '#fff'; m.beginPath(); m.ellipse(820, 630, 260, 40, 0, 0, 6.28); m.fill(); m.restore();
      fgPillar(L.fg, -M, M + 40, '#22262b'); blurred(L.fg, 4, c => { c.fillStyle = '#22262b'; c.fillRect(1100, 560, 300, 300); c.fillStyle = '#c9a227'; c.fillRect(1120, 560, 200, 8); });
    },
    interrogation: L => {
      const r = room(L, { back: [170, 80, 1110, 480], ceil: ['#1e2026', '#2e3138'], wall: ['#555a63', '#3d4148'], side: ['#3a3e45', '#272a30'], floor: ['#3a3d43', '#1d1f23'] });
      const b = L.back;
      box(b, 820, 170, 270, 190, '#141820', 4); b.save(); b.globalAlpha = 0.15; b.fillStyle = '#fff'; b.beginPath(); b.moveTo(840, 180); b.lineTo(900, 180); b.lineTo(840, 280); b.fill(); b.restore();
      bevelBox(b, 200, 270, 110, 210, '#30343b'); circle(b, 290, 380, 5, { fill: '#aaa', lw: 1.5 }); text(b, 'B.V.S.B.', 955, 140, { size: 22, color: '#8a8f99' });
      box(b, 420, 200, 120, 80, '#d8d4c6', 2); text(b, 'RULE 1:', 480, 225, { size: 14, color: '#333' }); text(b, 'NO JOKES', 480, 250, { size: 16, color: '#a22' });
      floorLines(L.mid, r.by1, 6, 'rgba(0,0,0,0.3)', r.bx0, r.bx1);
      blurred(L.fg, 4, c => { c.fillStyle = '#0c0d10'; c.fillRect(-M, -M, W + 2 * M, 60 + M); c.fillRect(-M, 600, 260, 300); });
    },
    lab_hall: L => {
      const r = room(L, { back: [180, 80, 1100, 470], ceil: ['#9aa5ad', '#bcc6cd'], wall: ['#e6ecef', '#c4cdd2'], side: ['#b9c4ca', '#98a4ab'], floor: ['#b2bcc2', '#7e8990'] });
      const b = L.back, m = L.mid;
      b.fillStyle = '#e0b020'; b.fillRect(r.bx0 - 70, 400, r.bx1 - r.bx0 + 140, 14); b.fillStyle = '#222'; for (let x = r.bx0 - 70; x < r.bx1 + 70; x += 40) { b.beginPath(); b.moveTo(x, 400); b.lineTo(x + 14, 400); b.lineTo(x + 28, 414); b.lineTo(x + 14, 414); b.fill(); }
      bevelBox(b, 900, 150, 220, 320, '#8a949c'); b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(1010, 150); b.lineTo(1010, 470); b.stroke(); text(b, 'BLAST DOOR 7', 1010, 132, { size: 18, color: '#333' });
      for (const x of [400, 800]) box(b, x - 70, 86, 140, 10, '#ffffff', 2);
      box(b, 220, 200, 90, 60, '#0f2a2a', 3); for (let i = 0; i < 4; i++) { b.fillStyle = '#5fe0b0'; b.fillRect(230, 212 + i * 11, 30 + U.hash(i) * 40, 4); }
      floorLines(m, r.by1, 10, 'rgba(40,50,60,0.18)', r.bx0, r.bx1);
      m.save(); m.globalAlpha = 0.18; m.fillStyle = '#fff'; m.beginPath(); m.ellipse(600, 630, 320, 50, 0, 0, 6.28); m.fill(); m.restore();
      fgPillar(L.fg, -M, M + 30, '#2a3036'); blurred(L.fg, 3, c => { c.fillStyle = '#2a3036'; c.fillRect(-M, -M, W + 2 * M, 40 + M); c.fillStyle = '#e8f2ff'; c.fillRect(300, 20, 240, 12); c.fillRect(800, 20, 240, 12); });
    },
    hangar: L => {
      sky(L.sky, ['#5aa3e6', '#d6ecff']); clouds(L.sky, 6, 300, 0.85, '#fff', 6);
      const r = room(L, { back: [140, 60, 1140, 480], ceil: ['#6a7178', '#8a9198'], wall: ['#c4c9ce', '#9ca1a6'], side: ['#959ba0', '#73797e'], floor: ['#8f949b', '#5c6167'] });
      const b = L.back, m = L.mid;
      b.save(); b.globalCompositeOperation = 'destination-out'; b.fillRect(720, 120, 420, 360); b.restore(); // the open hangar door shows the sky layer
      b.strokeStyle = INK; b.lineWidth = 5; b.strokeRect(720, 120, 420, 360); box(b, 712, 100, 436, 22, '#e0b020', 3);
      b.strokeStyle = '#6a7076'; b.lineWidth = 4; for (let x = 140; x < 700; x += 70) { b.beginPath(); b.moveTo(x, 60); b.lineTo(x + 35, 120); b.lineTo(x + 70, 60); b.stroke(); }
      text(b, 'HANGAR B — AUTHORIZED SHENANIGANS ONLY', 420, 150, { size: 15, color: '#333' });
      m.strokeStyle = '#e0b020'; m.lineWidth = 6; m.beginPath(); m.moveTo(-M, 660); m.lineTo(W + M, 660); m.stroke(); floorLines(m, r.by1, 10, 'rgba(20,25,30,0.2)', r.bx0, r.bx1);
      blurred(L.fg, 4, c => { c.fillStyle = '#1d2126'; c.fillRect(-M, -M, W + 2 * M, 30 + M); for (let x = -M; x < W + M; x += 160) c.fillRect(x, 0, 14, 70); c.fillStyle = '#c33'; c.fillRect(-M, 610, 220, 200); });
    },
    final_deck: L => {
      sky(L.sky, ['#3a2a6a', '#ff7f5a', '#ffae6e', '#ffd9a0']); glow(L.sky, 200, 460, 300, 'rgba(255,240,150,A)', 0.6); circle(L.sky, 200, 470, 90, { fill: '#ffe27a', stroke: false });
      clouds(L.sky, 5, 300, 0.5, '#ffe0c8', 8); clouds(L.far, 4, 380, 0.6, '#ffe8d0', 9); city(L.far, 720, '#b86a5e', 'rgba(255,240,180,0.45)', 11, 100, 260);
      const m = L.mid;
      fillPoly(m, [[-M, 600], [W + M, 600], [W + M, H + M], [-M, H + M]], '#62666f', '#33363c', 600, H);
      m.strokeStyle = 'rgba(20,20,25,0.4)'; m.lineWidth = 2; for (let x = -M; x < W + M; x += 100) { m.beginPath(); m.moveTo(x, 600); m.lineTo(x - 40, H + M); m.stroke(); }
      for (let x = 20; x < W; x += 80) box(m, x - 4, 540, 8, 60, '#3d4148', 2); box(m, -M, 534, W + 2 * M, 10, '#4a4e56', 2.5);
      blurred(L.fg, 4, c => { c.fillStyle = '#1b1d22'; c.fillRect(-M, 620, 340, 300); c.fillRect(1180, -M, 30, H + 2 * M); c.strokeStyle = '#1b1d22'; c.lineWidth = 6; c.beginPath(); c.moveTo(1195, 100); c.lineTo(W + M, 300); c.stroke(); });
    },
  };

  // Lighting & atmosphere recipes, used by Render each frame.
  const LIGHT = {
    title: { grade: 'rgba(120,60,140,0.10)', vignette: 0.55, sun: -0.5, motes: [[700, 200, 600, 400]], glows: [[1111, 505, 40, '255,217,138', 0.08]] },
    cell: { grade: 'rgba(60,95,140,0.14)', vignette: 0.6, sun: 0.35, shafts: [[[560, 242], [680, 242], [790, 600], [450, 600]]], motes: [[460, 250, 320, 340]], bulb: [330, 120], glows: [[1000, 150, 120, '255,236,180', 0.1]] },
    yard: { grade: 'rgba(30,60,130,0.18)', vignette: 0.6, sun: -0.6, fog: '190,205,235', glows: [[98, 106, 60, '255,230,140', 0.15]] },
    hall: { grade: 'rgba(60,110,120,0.10)', vignette: 0.5, sun: 0.0, tubes: [[380, 97], [760, 97]] },
    prison_road: { grade: 'rgba(255,150,80,0.10)', vignette: 0.4, sun: 0.9, rays: [320, 470], fog: '255,225,190', birds: true },
    museum_ext: { grade: 'rgba(40,50,120,0.16)', vignette: 0.55, sun: -0.4, glows: [[140, 462, 70, '255,234,160', 0.2], [1140, 462, 70, '255,234,160', 0.2]] },
    gallery: { grade: 'rgba(120,80,30,0.08)', vignette: 0.5, sun: 0.2, shafts: [[[560, 30], [720, 30], [860, 600], [420, 600]]], motes: [[460, 40, 360, 540]] },
    roof: { grade: 'rgba(40,40,120,0.16)', vignette: 0.55, sun: -0.5, blink: [[1186, 40], [946, 466]], clouds: 0.25 },
    deck: { grade: 'rgba(255,240,200,0.05)', vignette: 0.3, sun: -0.8, clouds: 1, speed: 60 },
    cargo: { grade: 'rgba(120,70,20,0.12)', vignette: 0.6, sun: 0.3, swing: [640, 90], glows: [[300, 200, 90, '200,230,255', 0.12], [1000, 200, 90, '200,230,255', 0.12]] },
    bridge: { grade: 'rgba(120,80,40,0.08)', vignette: 0.5, sun: 0.4, shafts: [[[260, 100], [460, 100], [600, 600], [200, 600]], [[820, 100], [1000, 100], [1140, 600], [760, 600]]], clouds: 0.6, speed: 50 },
    bank_ext: { grade: 'rgba(255,240,210,0.04)', vignette: 0.3, sun: -0.7, clouds: 0.6, birds: true },
    vault_room: { grade: 'rgba(80,90,110,0.10)', vignette: 0.6, sun: 0.0, glows: [[820, 300, 220, '255,240,200', 0.08]], beacons: [[420, 170], [1030, 170]] },
    interrogation: { grade: 'rgba(30,40,60,0.18)', vignette: 0.75, sun: 0.0, smoke: true },
    lab_hall: { grade: 'rgba(80,140,170,0.08)', vignette: 0.45, sun: 0.0, tubes: [[400, 91], [800, 91]], monitors: [[265, 230]] },
    hangar: { grade: 'rgba(120,150,180,0.06)', vignette: 0.4, sun: -0.5, shafts: [[[720, 120], [1140, 120], [1100, 600], [560, 600]]], motes: [[620, 140, 500, 440]], clouds: 0.5 },
    final_deck: { grade: 'rgba(255,110,60,0.10)', vignette: 0.45, sun: 1.0, rays: [200, 470], clouds: 0.5, speed: 30 },
  };

  function layer() { const cv = document.createElement('canvas'); cv.width = W + 2 * M; cv.height = H + 2 * M; const c = cv.getContext('2d'); c.translate(M, M); return { cv, c }; }
  function get(name) {
    if (cache[name]) return cache[name];
    const made = {}, L = {};
    for (const k of Object.keys(DEPTH)) Object.defineProperty(L, k, { get: () => (made[k] = made[k] || layer()).c });
    (DRAW[name] || DRAW.title)(L);
    const layers = Object.keys(DEPTH).filter(k => made[k]).map(k => ({ name: k, p: DEPTH[k], cv: made[k].cv }));
    // a flat composite at rest, for masks and thumbnails
    const flat = document.createElement('canvas'); flat.width = W; flat.height = H;
    const fc = flat.getContext('2d'); for (const l of layers) if (l.name !== 'fg') fc.drawImage(l.cv, -M, -M);
    return (cache[name] = { layers, flat, light: LIGHT[name] || LIGHT.title, M });
  }
  function thumb(name, w = 320, h = 180) { const s = get(name), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(s.flat, 0, 0, w, h); for (const l of s.layers) if (l.name === 'fg') c.drawImage(l.cv, M, M, W, H, 0, 0, w, h); return cv.toDataURL('image/jpeg', 0.82); }
  return { get, thumb, lightOf: n => LIGHT[n] || LIGHT.title, names: () => Object.keys(DRAW), M, DEPTH };
})();
