'use strict';
// Shared math + hand-drawn ("wobbly line") drawing helpers.
const U = (() => {
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = {
    linear: t => t,
    in: t => t * t,
    out: t => 1 - (1 - t) * (1 - t),
    inOut: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    back: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    bounce: t => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    },
  };
  function hash(n) {
    n = Math.floor(n * 1000) ^ 0x9e3779b9;
    n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
    n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  // Adds a slightly bent segment to the current path.
  function seg(ctx, x1, y1, x2, y2, seed = 0, amp = 1.5) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const off = (hash(seed * 7.13 + 3.7) - 0.5) * amp * Math.min(3, len / 40 + 0.6);
    const j = amp * 0.4;
    ctx.moveTo(x1 + (hash(seed + 1.1) - 0.5) * j, y1 + (hash(seed + 2.2) - 0.5) * j);
    ctx.quadraticCurveTo((x1 + x2) / 2 - (dy / len) * off, (y1 + y2) / 2 + (dx / len) * off,
      x2 + (hash(seed + 3.3) - 0.5) * j, y2 + (hash(seed + 4.4) - 0.5) * j);
  }
  function line(ctx, x1, y1, x2, y2, o = {}) {
    ctx.beginPath(); seg(ctx, x1, y1, x2, y2, o.seed || x1 + y2, o.amp ?? 1.5);
    ctx.strokeStyle = o.color || '#161616'; ctx.lineWidth = o.lw || 3; ctx.lineCap = 'round'; ctx.stroke();
  }
  // Closed polygon with wobbly edges, optional fill.
  function poly(ctx, pts, o = {}) {
    const seed = o.seed || pts[0][0] + pts[0][1];
    ctx.beginPath();
    const amp = o.amp ?? 1.5;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - (o.open ? 1 : 0); i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const off = (hash(seed + i * 1.7) - 0.5) * amp * Math.min(3, len / 40 + 0.6);
      ctx.quadraticCurveTo((a[0] + b[0]) / 2 - (dy / len) * off, (a[1] + b[1]) / 2 + (dx / len) * off, b[0], b[1]);
    }
    if (!o.open) ctx.closePath();
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.stroke !== false) { ctx.strokeStyle = o.stroke || '#161616'; ctx.lineWidth = o.lw || 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  const rect = (ctx, x, y, w, h, o = {}) => poly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);
  function circle(ctx, x, y, r, o = {}) {
    const n = Math.max(10, Math.min(28, Math.round(r / 2))), pts = [];
    const seed = o.seed || x + y;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, rr = r + (hash(seed + i) - 0.5) * (o.amp ?? 1.2);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const b = pts[(i + 1) % n], c = pts[(i + 2) % n];
      ctx.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
    }
    ctx.closePath();
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.stroke !== false) { ctx.strokeStyle = o.stroke || '#161616'; ctx.lineWidth = o.lw || 3; ctx.stroke(); }
  }
  function text(ctx, str, x, y, o = {}) {
    ctx.font = o.font || `bold ${o.size || 22}px ${FONT}`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
    if (o.outline) { ctx.lineWidth = o.outline; ctx.strokeStyle = o.ocolor || '#161616'; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.color || '#161616'; ctx.fillText(str, x, y);
  }
  function emoji(ctx, ch, x, y, size) {
    ctx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(ch, x, y);
  }
  function wrap(ctx, str, maxW) {
    const out = [];
    for (const para of String(str).split('\n')) {
      let cur = '';
      for (const w of para.split(' ')) {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t;
      }
      out.push(cur);
    }
    return out;
  }
  const FONT = '"Comic Sans MS","Chalkboard SE","Comic Neue","Marker Felt","Segoe Print",cursive,sans-serif';
  return { clamp, lerp, ease, hash, seg, line, poly, rect, circle, text, emoji, wrap, FONT };
})();
const GY = 600; // ground line in logical pixels (canvas is 1280x720)
