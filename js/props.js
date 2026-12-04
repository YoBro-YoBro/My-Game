'use strict';
// Scene props. Every prop is drawn with its anchor at (x, y) = bottom-centre unless noted.
// Common fields: x, y, scale, rot, layer (0 = behind actors, 1 = in front), state.
const Props = (() => {
  const { rect, circle, poly, line, text, emoji } = U;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const ink = '#161616';

  const D = {
    emoji: (c, p) => emoji(c, p.ch, 0, -(p.size || 40) / 2, p.size || 40),
    bars: (c, p) => { // cell bars, p.w wide, p.h tall; state.open slides a door section
      const w = p.w || 220, h = p.h || 380, open = p.open || 0;
      rect(c, -w / 2, -h, w, 14, { fill: '#777', lw: 3 });
      for (let i = 0; i <= 8; i++) {
        let x = -w / 2 + (i * w) / 8; if (i >= 3 && i <= 5) x += open * 75;
        line(c, x, -h + 14, x, 0, { lw: 6, color: '#3c3c3c', seed: i });
      }
      rect(c, -w / 2, -h * 0.55, w, 8, { fill: '#666', lw: 2 });
    },
    bed: (c) => { rect(c, -90, -48, 180, 20, { fill: '#e8e3d4' }); rect(c, -88, -62, 50, 16, { fill: '#fff' }); line(c, -85, -28, -85, 0); line(c, 85, -28, 85, 0); },
    toilet: (c) => { rect(c, -22, -70, 30, 34, { fill: '#f4f4f4' }); poly(c, [[-26, -36], [30, -36], [22, -12], [-16, -12]], { fill: '#fff' }); rect(c, -12, -12, 22, 12, { fill: '#eee' }); },
    hole: (c, p) => { c.save(); c.beginPath(); c.ellipse(0, -(p.h || 100) / 2, (p.w || 80) / 2, (p.h || 100) / 2, 0, 0, PI * 2); c.fillStyle = '#1e1a16'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#5a4a3a'; c.stroke(); c.restore(); },
    wall: (c, p) => { const w = p.w || 200, h = p.h || 300; rect(c, -w / 2, -h, w, h, { fill: p.color || '#b9a58a' }); for (let y = -h + 30; y < 0; y += 30) line(c, -w / 2, y, w / 2, y, { lw: 1.5, color: '#7a6a55' }); },
    door: (c, p) => { const w = p.w || 90, h = p.h || 170, o = p.open || 0; rect(c, -w / 2, -h, w, h, { fill: '#2a2520' }); rect(c, -w / 2, -h, w * (1 - o), h, { fill: p.color || '#8a6a45' }); if (o < 0.9) circle(c, -w / 2 + w * (1 - o) - 12, -h / 2, 4, { fill: '#e2c044', lw: 2 }); if (p.label) text(c, p.label, 0, -h - 16, { size: 18, color: p.labelColor || '#c0392b' }); },
    vent: (c, p) => { rect(c, -32, -24, 64, 24, { fill: p.open ? '#222' : '#aaa', lw: 3 }); if (!p.open) for (let i = 1; i < 6; i++) line(c, -32 + i * 11, -22, -32 + i * 11, -2, { lw: 2 }); },
    truck: (c, p, t) => { // monster truck, faces right
      const b = sin(t * 18) * (p.rumble ? 2 : 0);
      for (const x of [-80, 80]) { circle(c, x, -55, 55, { fill: '#2b2b2b', lw: 4 }); circle(c, x, -55, 22, { fill: '#999', lw: 3 }); }
      rect(c, -140, -175 + b, 280, 70, { fill: '#e04a2b', lw: 4 }); poly(c, [[-40, -175 + b], [60, -175 + b], [40, -235 + b], [-30, -235 + b]], { fill: '#9fd3ff', lw: 4 });
      text(c, 'RITA', -80, -140 + b, { size: 26, color: '#fff', outline: 4 });
    },
    gtruck: (c, p) => { for (const x of [-120, 90]) circle(c, x, -30, 30, { fill: '#222', lw: 3 }); rect(c, -190, -190, 260, 160, { fill: '#5b8c3a', lw: 4 }); rect(c, 70, -150, 110, 120, { fill: '#6fa646', lw: 4 }); rect(c, 100, -140, 60, 40, { fill: '#cde', lw: 3 }); text(c, 'CITY WASTE', -60, -110, { size: 24, color: '#fff', outline: 4 }); },
    searchlight: (c, p, t) => { const a = p.fixed ?? (sin(t * (p.speed || 0.8)) * 0.6 + (p.angle || 0)); c.save(); c.rotate(a); c.globalAlpha = 0.25; c.beginPath(); c.moveTo(0, 0); c.lineTo(-110, 700); c.lineTo(110, 700); c.closePath(); c.fillStyle = '#fff6b0'; c.fill(); c.restore(); },
    rope: (c, p) => { line(c, 0, 0, 0, -(p.len || 400), { lw: 3, color: '#8a6a3a', amp: 3 }); },
    gate: (c, p) => { const w = p.w || 200; rect(c, -w / 2, -240, w, 240, { fill: 'rgba(200,200,200,0.15)', lw: 4 }); for (let i = 1; i < 8; i++) { line(c, -w / 2 + (i * w) / 8, -240, -w / 2 + ((i - 1) * w) / 8, 0, { lw: 1.4, color: '#888' }); line(c, -w / 2 + ((i - 1) * w) / 8, -240, -w / 2 + (i * w) / 8, 0, { lw: 1.4, color: '#888' }); } },
    dog: (c, p, t) => { // simple stick dog facing right (use scale -1 via face)
      const run = p.run ? sin(t * 22) * 0.5 : 0, sleep = p.sleep;
      c.save(); if (p.face < 0) c.scale(-1, 1);
      const y = sleep ? -14 : -38;
      line(c, -32, y, 30, y, { lw: 6 });
      if (!sleep) { line(c, -28, y, -34 + run * 20, 0, { lw: 5 }); line(c, -22, y, -16 - run * 20, 0, { lw: 5 }); line(c, 22, y, 16 + run * 20, 0, { lw: 5 }); line(c, 28, y, 34 - run * 20, 0, { lw: 5 }); }
      line(c, -32, y, -46, y - 14 - sin(t * 20) * 4, { lw: 4 });
      circle(c, 42, y - 14, 15, { fill: '#c98f4a', lw: 4 }); poly(c, [[34, y - 26], [28, y - 42], [42, y - 28]], { fill: '#8a5a2b', lw: 2 });
      c.fillStyle = ink; c.beginPath(); c.arc(48, y - 18, 2.3, 0, PI * 2); c.arc(57, y - 11, 3, 0, PI * 2); c.fill();
      if (sleep) text(c, 'z', 64, y - 40 - (t * 20) % 20, { size: 18 });
      if (p.bark) { c.beginPath(); c.arc(52, y - 6, 5, 0, PI); c.fillStyle = '#a33'; c.fill(); }
      c.restore();
    },
    plant: (c, p) => { const s = p.size || 1; rect(c, -16 * s, -26 * s, 32 * s, 26 * s, { fill: '#c0663a', lw: 3 }); for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * 7 * s, -40 * s - Math.abs(i) * -4 * s, 6 * s, 15 * s, i * 0.4, 0, PI * 2); c.fillStyle = '#3f8f3a'; c.fill(); c.lineWidth = 2; c.strokeStyle = ink; c.stroke(); } },
    bucket: (c) => { poly(c, [[-28, -50], [28, -50], [22, 0], [-22, 0]], { fill: '#e0c020' }); c.beginPath(); c.ellipse(0, -50, 28, 7, 0, 0, PI * 2); c.fillStyle = '#7aa7c7'; c.fill(); c.stroke(); line(c, 10, -50, 40, -150, { lw: 4, color: '#8a6a3a' }); },
    lasers: (c, p, t) => { if (p.off) return; c.save(); c.globalAlpha = 0.65 + sin(t * 30) * 0.2; c.strokeStyle = '#ff2a2a'; c.lineWidth = 3; c.shadowColor = '#f00'; c.shadowBlur = 10; for (const l of p.beams || []) { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); } c.restore(); },
    pedestal: (c, p, t) => { rect(c, -36, -110, 72, 110, { fill: '#e9e4d8' }); rect(c, -46, -120, 92, 14, { fill: '#d8d0c0' }); if (p.gem !== false) diamond(c, 0, -150, 26, t); if (p.glass) { c.save(); c.globalAlpha = 0.25; c.fillStyle = '#bfe8ff'; c.fillRect(-40, -200, 80, 80); c.restore(); rect(c, -40, -200, 80, 80, { lw: 2, stroke: '#7ab' }); } },
    gem: (c, p, t) => diamond(c, 0, -(p.size || 26), p.size || 26, t),
    case: (c, p) => { const w = p.w || 120, h = p.h || 110; c.save(); c.globalAlpha = 0.25; c.fillStyle = '#bfe8ff'; c.fillRect(-w / 2, -h, w, h); c.restore(); rect(c, -w / 2, -h, w, h, { lw: 2.5, stroke: '#6aa' }); },
    bench: (c) => { rect(c, -90, -50, 180, 14, { fill: '#8a6a45' }); line(c, -80, -36, -80, 0, { lw: 5 }); line(c, 80, -36, 80, 0, { lw: 5 }); },
    wball: (c, p) => { line(c, 0, -720, 0, -60, { lw: 4, color: '#555', amp: 0 }); circle(c, 0, -60, 60, { fill: '#3a3a3a', lw: 5 }); },
    mouse: (c, p, t) => { c.save(); if (p.face < 0) c.scale(-1, 1); const r = p.run ? sin(t * 30) * 4 : 0; c.beginPath(); c.ellipse(0, -16, 26, 15, 0, 0, PI * 2); c.fillStyle = '#9a9a9a'; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); circle(c, 20, -28, 9, { fill: '#c4a0a0', lw: 2 }); c.fillStyle = ink; c.beginPath(); c.arc(30, -18, 2.5, 0, PI * 2); c.fill(); line(c, -26, -14, -50, -22 + r, { lw: 2 }); line(c, -10, -3, -12 + r, 2, { lw: 3 }); line(c, 10, -3, 12 - r, 2, { lw: 3 }); c.restore(); },
    airship: (c, p, t) => { // balloon + gondola
      const b = sin(t * 1.2) * 6;
      c.save(); c.translate(0, b);
      c.beginPath(); c.ellipse(0, -330, 330, 110, 0, 0, PI * 2); c.fillStyle = p.color || '#b8863b'; c.fill(); c.lineWidth = 5; c.strokeStyle = ink; c.stroke();
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, -330, Math.abs(i) * 80 + 20, 110, 0, -PI / 2, PI / 2); c.lineWidth = 2; c.stroke(); }
      poly(c, [[300, -340], [380, -420], [390, -330], [380, -250]], { fill: '#7a4f1f' });
      rect(c, -180, -200, 360, 70, { fill: '#6b4a2a', lw: 4 }); for (let i = 0; i < 6; i++) circle(c, -150 + i * 60, -165, 13, { fill: '#ffe9a0', lw: 2 });
      for (const x of [-140, 140]) line(c, x, -228, x * 1.2, -200, { lw: 2 });
      emoji(c, '👑', 0, -340, 70);
      if (p.label) text(c, p.label, 0, -255, { size: 26, color: '#fff', outline: 5 });
      c.restore();
    },
    barrel: (c) => { c.beginPath(); c.ellipse(0, -45, 34, 45, 0, 0, PI * 2); c.fillStyle = '#9a6a35'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = ink; c.stroke(); line(c, -33, -62, 33, -62, { lw: 3 }); line(c, -33, -28, 33, -28, { lw: 3 }); },
    crate: (c, p) => { const w = p.w || 90, h = p.h || 80; rect(c, -w / 2, -h, w, h, { fill: '#c9a26a' }); line(c, -w / 2, -h, w / 2, 0, { lw: 2 }); line(c, w / 2, -h, -w / 2, 0, { lw: 2 }); if (p.label) text(c, p.label, 0, -h / 2, { size: 16, color: '#fff', outline: 4 }); },
    helm: (c, p, t) => { line(c, 0, 0, 0, -90, { lw: 8 }); c.save(); c.translate(0, -120); c.rotate(p.spin ? t * 8 : 0); circle(c, 0, 0, 38, { fill: 'none', stroke: '#7a4f1f', lw: 7 }); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; line(c, 0, 0, cos(a) * 52, sin(a) * 52, { lw: 5, color: '#7a4f1f', amp: 0 }); } c.restore(); },
    engine: (c, p, t) => { rect(c, -90, -200, 180, 200, { fill: '#8c8c8c', lw: 4 }); for (const [x, y, r] of [[-40, -140, 34], [40, -70, 30]]) { c.save(); c.translate(x, y); c.rotate((p.stopped ? 0 : t * 3) * (x < 0 ? 1 : -1)); circle(c, 0, 0, r, { fill: '#c9a227', lw: 3 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; rect(c, cos(a) * r - 5, sin(a) * r - 5, 10, 10, { fill: '#c9a227', lw: 2 }); } c.restore(); } if (p.gem !== false) diamond(c, 30, -150, 20, t); },
    cage: (c, p) => { const o = p.open || 0; rect(c, -60, -170, 120, 10, { fill: '#555' }); for (let i = 0; i <= 6; i++) { const x = -60 + i * 20; line(c, x, -160 - (i > 1 && i < 5 ? o * 160 : 0), x, 0 - (i > 1 && i < 5 ? o * 160 : 0), { lw: 4, color: '#444' }); } },
    vault: (c, p, t) => { // round door, p.open 0..1 swings it aside
      const o = p.open || 0;
      circle(c, 0, -170, 165, { fill: '#2a2a2a', lw: 5 });
      if (o > 0) { c.save(); c.globalAlpha = o; emoji(c, '💰', -40, -150, 60); emoji(c, '💰', 40, -120, 50); emoji(c, '💰', 0, -210, 54); c.restore(); }
      c.save(); c.translate(-o * 330, 0); c.scale(1 - o * 0.6, 1);
      circle(c, 0, -170, 160, { fill: '#a9b2ba', lw: 5 }); circle(c, 0, -170, 120, { fill: '#bfc8cf', lw: 3 });
      c.save(); c.translate(0, -170); c.rotate(p.dial || 0); circle(c, 0, 0, 40, { fill: '#7d868d', lw: 4 }); for (let i = 0; i < 12; i++) line(c, cos(i * PI / 6) * 30, sin(i * PI / 6) * 30, cos(i * PI / 6) * 38, sin(i * PI / 6) * 38, { lw: 2, amp: 0 }); line(c, 0, 0, 0, -30, { lw: 4, amp: 0, color: '#c0392b' }); c.restore();
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; line(c, cos(a) * 60, -170 + sin(a) * 60, cos(a) * 105, -170 + sin(a) * 105, { lw: 7, amp: 0 }); }
      c.restore();
    },
    bag: (c) => { circle(c, 0, -28, 28, { fill: '#c8b07a', lw: 3 }); text(c, '$', 0, -26, { size: 26 }); line(c, -10, -54, 10, -54, { lw: 4 }); },
    car: (c, p, t) => { const b = p.rumble ? sin(t * 30) * 1.5 : 0; for (const x of [-85, 85]) circle(c, x, -28, 28, { fill: '#222', lw: 3 }); poly(c, [[-160, -40 + b], [160, -40 + b], [160, -100 + b], [90, -110 + b], [50, -160 + b], [-70, -160 + b], [-110, -110 + b], [-160, -100 + b]], { fill: p.color || '#e0a21b', lw: 4 }); poly(c, [[-60, -150 + b], [40, -150 + b], [70, -110 + b], [-90, -110 + b]], { fill: '#bfe3ff', lw: 3 }); if (p.police) { text(c, 'POLICE', 0, -72 + b, { size: 22, color: '#fff', outline: 4 }); circle(c, -10, -168 + b, 9, { fill: (t % 0.5) < 0.25 ? '#f33' : '#33f', lw: 2 }); } },
    table: (c, p) => { rect(c, -(p.w || 160) / 2, -80, p.w || 160, 14, { fill: '#9a9aa0' }); line(c, -(p.w || 160) / 2 + 12, -66, -(p.w || 160) / 2 + 12, 0, { lw: 5 }); line(c, (p.w || 160) / 2 - 12, -66, (p.w || 160) / 2 - 12, 0, { lw: 5 }); },
    chair: (c) => { line(c, -20, -50, 22, -50, { lw: 5 }); line(c, -18, -50, -18, 0, { lw: 4 }); line(c, 18, -50, 18, 0, { lw: 4 }); line(c, -20, -50, -24, -110, { lw: 5 }); },
    lamp: (c) => { line(c, 0, -720, 0, -560, { lw: 2, amp: 0 }); poly(c, [[-30, -520], [30, -520], [12, -560], [-12, -560]], { fill: '#5a5a5a', lw: 3 }); c.save(); c.globalAlpha = 0.12; c.beginPath(); c.moveTo(-30, -520); c.lineTo(-170, 0); c.lineTo(170, 0); c.lineTo(30, -520); c.fillStyle = '#fff4b0'; c.fill(); c.restore(); },
    keypad: (c, p) => { rect(c, -26, -60, 52, 72, { fill: '#555', lw: 3 }); rect(c, -20, -54, 40, 14, { fill: p.ok ? '#3c3' : '#1a3a1a', lw: 2 }); for (let i = 0; i < 9; i++) rect(c, -18 + (i % 3) * 13, -34 + Math.floor(i / 3) * 13, 10, 10, { fill: '#ccc', lw: 1 }); },
    camera: (c, p, t) => { const a = p.watch ? sin(t * (p.speed || 1.1)) * 0.7 : 0.5; line(c, 0, 0, 0, 30, { lw: 5 }); c.save(); c.translate(0, 30); c.rotate(a + PI / 2 - 0.4); rect(c, -8, -14, 60, 28, { fill: '#ddd', lw: 3 }); circle(c, 54, 0, 8, { fill: '#c33', lw: 2 }); c.globalAlpha = 0.18; c.beginPath(); c.moveTo(56, 0); c.lineTo(520, -140); c.lineTo(520, 140); c.closePath(); c.fillStyle = p.alarm ? '#f00' : '#ffe680'; c.fill(); c.restore(); },
    hoverbike: (c, p, t) => { const h = sin(t * 4) * 4; c.save(); c.translate(0, h); poly(c, [[-110, -50], [90, -50], [130, -80], [40, -95], [-90, -85]], { fill: '#3a7bd5', lw: 4 }); rect(c, 60, -120, 10, 40, { fill: '#333', lw: 2 }); c.globalAlpha = 0.5 + sin(t * 30) * 0.2; c.fillStyle = '#8ff'; c.beginPath(); c.ellipse(-60, -40, 30, 6, 0, 0, PI * 2); c.ellipse(60, -40, 30, 6, 0, 0, PI * 2); c.fill(); c.restore(); },
    rocket: (c, p, t) => { poly(c, [[-40, -40], [40, -40], [40, -260], [0, -340], [-40, -260]], { fill: '#eee', lw: 4 }); circle(c, 0, -230, 18, { fill: '#9fd3ff', lw: 3 }); poly(c, [[-40, -40], [-75, 0], [-40, -110]], { fill: '#d33', lw: 3 }); poly(c, [[40, -40], [75, 0], [40, -110]], { fill: '#d33', lw: 3 }); text(c, 'TEST POD', 0, -150, { size: 15, color: '#c33' }); if (p.fire) { c.save(); c.globalAlpha = 0.85; c.fillStyle = '#ffb030'; c.beginPath(); c.moveTo(-30, -40); c.lineTo(0, 60 + sin(t * 50) * 25); c.lineTo(30, -40); c.fill(); c.restore(); } },
    cannon: (c, p, t) => { rect(c, -110, -120, 220, 120, { fill: '#5b5f66', lw: 4 }); c.save(); c.translate(0, -120); c.rotate(p.aim ?? -0.9); rect(c, -30, -360, 60, 360, { fill: '#7b8088', lw: 4 }); rect(c, -42, -380, 84, 30, { fill: '#4b4f56', lw: 4 }); c.restore(); circle(c, 0, -60, 34, { fill: '#1a1a1a', lw: 3 }); if (p.gem !== false) diamond(c, 0, -46, 22, t); const ch = p.charge || 0; rect(c, -90, -20, 180 * ch, 10, { fill: '#f33', stroke: false }); rect(c, -90, -20, 180, 10, { lw: 2, fill: false }); },
    beam: (c, p, t) => { c.save(); c.strokeStyle = p.color || '#ff3355'; c.shadowColor = c.strokeStyle; c.shadowBlur = 25; c.lineWidth = (p.w || 26) + sin(t * 50) * 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(p.dx, p.dy); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = (p.w || 26) * 0.35; c.stroke(); c.restore(); },
    button: (c) => { rect(c, -36, -40, 72, 40, { fill: '#555' }); c.beginPath(); c.ellipse(0, -44, 28, 12, 0, 0, PI * 2); c.fillStyle = '#e22'; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); text(c, 'DO NOT PRESS', 0, -18, { size: 11, color: '#fff' }); },
    balloons: (c, p, t) => { const cols = ['#e44', '#4a4', '#48e', '#ec3', '#c4c']; for (let i = 0; i < (p.n || 5); i++) { const x = (i - 2) * 22 + sin(t * 2 + i) * 4, y = -150 - (i % 2) * 30; line(c, 0, 0, x, y + 24, { lw: 1.2, amp: 2 }); c.beginPath(); c.ellipse(x, y, 18, 23, 0, 0, PI * 2); c.fillStyle = cols[i % 5]; c.fill(); c.lineWidth = 2.5; c.strokeStyle = ink; c.stroke(); } },
    chute: (c, p) => { c.beginPath(); c.arc(0, -150, 80, PI, 0); c.fillStyle = p.color || '#e8e8e8'; c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(); for (const x of [-78, -30, 30, 78]) line(c, x, -150, 0, -40, { lw: 1.5 }); },
    cloud: (c) => { c.save(); c.globalAlpha = 0.9; for (const [x, y, r] of [[-50, -20, 40], [0, -40, 52], [55, -22, 38], [20, -10, 40], [-25, -5, 35]]) { c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fillStyle = '#fff'; c.fill(); } c.restore(); },
    sign: (c, p) => { rect(c, -(p.w || 160) / 2, -(p.h || 60), p.w || 160, p.h || 60, { fill: p.color || '#fff7d6' }); text(c, p.text || '', 0, -(p.h || 60) / 2, { size: p.size || 20, color: p.tcolor || ink }); },
    note: (c, p) => { c.save(); c.rotate(-0.05); rect(c, -70, -70, 140, 70, { fill: '#fff27a', lw: 2 }); c.font = `bold 13px ${U.FONT}`; c.fillStyle = ink; c.textAlign = 'center'; U.wrap(c, p.text, 125).forEach((l, i) => c.fillText(l, 0, -55 + i * 15)); c.restore(); },
    puzzleposter: (c) => { rect(c, -150, -170, 300, 170, { fill: '#fdfaf0' }); text(c, 'BUREAU WILDLIFE CLUB', 0, -152, { size: 15, color: '#2a4' });
      const items = [['🐈', -110, -110], ['🐟', -60, -120], ['🦆', -10, -100], ['🐟', 50, -118], ['🐈', 100, -98], ['🐟', -95, -55], ['🦆', -30, -45], ['🐟', 25, -60], ['🐈', 80, -42], ['🐟', 125, -60]];
      for (const [e, x, y] of items) emoji(c, e, x, y, 30); },
    poster: (c, p) => { rect(c, -60, -150, 120, 150, { fill: '#f4ecd8' }); text(c, p.title || 'WANTED', 0, -130, { size: 20, color: '#8a2a1a' }); circle(c, 0, -80, 26, { fill: '#fff', lw: 3 }); if (p.tuft) { line(c, -4, -106, -10, -118, { lw: 3 }); line(c, 2, -107, 0, -120, { lw: 3 }); } text(c, p.sub || '', 0, -30, { size: 13 }); },
    catapult: (c, p) => { rect(c, -70, -30, 140, 30, { fill: '#8a5a2b' }); c.save(); c.translate(40, -30); c.rotate(p.arm ?? -0.3); line(c, 0, 0, -150, 0, { lw: 8, color: '#6a3a1b' }); c.beginPath(); c.arc(-150, -10, 18, 0, PI); c.lineWidth = 4; c.stroke(); c.restore(); },
    plane: (c, p, t) => { c.save(); if (p.face < 0) c.scale(-1, 1); poly(c, [[-150, -60], [110, -60], [150, -40], [110, -20], [-150, -30]], { fill: '#f08c1a', lw: 4 }); poly(c, [[-30, -50], [40, -50], [10, 20], [-10, 20]], { fill: '#d86f0a', lw: 3 }); poly(c, [[-150, -60], [-180, -110], [-130, -60]], { fill: '#d86f0a', lw: 3 }); c.save(); c.translate(152, -40); c.scale(1, sin(t * 60)); line(c, 0, -40, 0, 40, { lw: 4, amp: 0 }); c.restore(); text(c, 'R.V.', -60, -42, { size: 18, color: '#fff', outline: 3 }); c.restore(); },
    washer: (c, p, t) => { const sh = p.spin ? sin(t * 40) * 3 : 0; c.save(); c.translate(sh, 0); rect(c, -70, -160, 140, 160, { fill: '#f2f2f2' }); circle(c, 0, -80, 46, { fill: '#9fd3ff', lw: 4 }); if (p.spin) { c.save(); c.translate(0, -80); c.rotate(t * 15); line(c, -30, 0, 30, 0, { lw: 5 }); line(c, 0, -30, 0, 30, { lw: 5, color: '#d9352b' }); c.restore(); } c.restore(); },
    cart: (c) => { rect(c, -60, -90, 120, 70, { fill: '#d8d2c0' }); for (let i = 0; i < 4; i++) circle(c, -40 + i * 26, -95, 14, { fill: ['#fff', '#cde', '#fdd', '#eee'][i], lw: 2 }); circle(c, -45, -10, 10, { fill: '#333', lw: 2 }); circle(c, 45, -10, 10, { fill: '#333', lw: 2 }); },
    box: (c, p) => { rect(c, -55, -80, 110, 80, { fill: '#c9a26a' }); line(c, -55, -80, -40, -96, { lw: 3 }); line(c, 55, -80, 40, -96, { lw: 3 }); if (p.label) text(c, p.label, 0, -40, { size: 12 }); },
    mask: (c, p) => { // re-draws part of the current background on top of actors so they appear to go "behind" it
      const bg = Render.bgCanvas(); if (!bg) return;
      c.drawImage(bg, p.sx, p.sy, p.w, p.h, -p.w / 2, -p.h, p.w, p.h);
    },
    trapdoor: (c, p) => { const o = p.open || 0; rect(c, -60, -4, 120, 8, { fill: '#222' }); c.save(); c.translate(-60, 0); c.rotate(o * 1.5); rect(c, 0, -6, 120, 10, { fill: '#8a6a45', lw: 2 }); c.restore(); },
    moon: (c, p) => { circle(c, 0, 0, 70, { fill: '#fdf6c8', lw: 3 }); if (p.smile) { c.beginPath(); c.arc(0, 0, 40, 0.3, PI - 0.3); c.lineWidth = 6; c.strokeStyle = '#8a7a40'; c.stroke(); } circle(c, -25, -20, 9, { fill: '#e8dca0', lw: 1 }); circle(c, 20, -25, 6, { fill: '#e8dca0', lw: 1 }); },
    polygraph: (c, p, t) => { rect(c, -60, -70, 120, 70, { fill: '#cfcfc0' }); rect(c, -50, -60, 100, 40, { fill: '#fff', lw: 2 }); c.beginPath(); for (let i = 0; i < 50; i++) { const x = -48 + i * 2, y = -40 + sin(i * 0.6 + t * 10) * (p.wild ? 16 : 4); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = '#c33'; c.lineWidth = 1.5; c.stroke(); },
    locker: (c, p) => { rect(c, -40, -200, 80, 200, { fill: '#7a8a9a' }); if (p.open) rect(c, -40, -200, 18, 200, { fill: '#5a6a7a' }); for (let i = 0; i < 4; i++) line(c, -20, -180 + i * 8, 20, -180 + i * 8, { lw: 2 }); if (p.label) text(c, p.label, 0, -120, { size: 12, color: '#fff' }); },
    bulldozer: (c, p) => { const sq = p.squash || 0; c.save(); c.scale(1 - sq * 0.55, 1); rect(c, -120, -70, 230, 40, { fill: '#333' }); rect(c, -80, -170, 140, 100, { fill: '#e6b800' }); rect(c, -40, -160, 70, 50, { fill: '#cde', lw: 3 }); rect(c, 110, -120, 30, 120, { fill: '#999' }); c.restore(); },
    pogo: (c) => { line(c, 0, 0, 0, -120, { lw: 4, color: '#c33' }); line(c, -18, -60, 18, -60, { lw: 4 }); },
  };

  function diamond(c, x, y, s, t) {
    c.save(); c.translate(x, y);
    c.shadowColor = '#7fe3ff'; c.shadowBlur = 18 + Math.sin(t * 4) * 8;
    poly(c, [[-s, -s * 0.3], [-s * 0.5, -s * 0.8], [s * 0.5, -s * 0.8], [s, -s * 0.3], [0, s]], { fill: '#9fe9ff', lw: 3, amp: 0.5 });
    c.shadowBlur = 0;
    line(c, -s, -s * 0.3, s, -s * 0.3, { lw: 1.5, amp: 0 }); line(c, -s * 0.5, -s * 0.8, 0, s, { lw: 1.2, amp: 0 }); line(c, s * 0.5, -s * 0.8, 0, s, { lw: 1.2, amp: 0 });
    if (Math.sin(t * 3) > 0.7) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * 0.3, -s * 0.45, 3, 0, PI * 2); c.fill(); }
    c.restore();
  }

  function draw(c, p, t) {
    const fn = D[p.type]; if (!fn || p.hidden) return;
    c.save(); c.translate(p.x || 0, p.y ?? GY);
    if (p.rot) c.rotate(p.rot);
    if (p.scale && p.scale !== 1) c.scale(p.scale, p.scale);
    if (p.alpha !== undefined) c.globalAlpha = U.clamp(p.alpha);
    fn(c, p, t);
    c.restore();
  }
  return { draw, types: D, diamond };
})();
