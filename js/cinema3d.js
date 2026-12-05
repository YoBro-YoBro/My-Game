'use strict';
// Fully 3D cinematic cutscenes: 3D toon-shaded characters (built from the 2D designs and driven by the same
// pose library), keyframed camera, dialogue with voice + lip flap + subtitles, physics debris, and dissolves
// in and out of 2.5D gameplay. Units match the 3D gameplay scenes (2D stage pixels).
const Cinema = (() => {
  let T = null, R = null, cam = null, K = null, def = null, t = 0, active = false, held = false, onEnd = null;
  let parts = [], rigs = {}, vehicles = [], camKeys = [], events = [], slowmo = [], shakeT = 0, shakeA = 0, quality = 'high';
  const ok = () => !!(window.THREE && World3D.ok);
  const canvas = () => document.getElementById('cine');
  const subs = () => document.getElementById('subs');
  let gradMap = null;

  function renderer() {
    if (R) return R;
    T = window.THREE;
    R = new T.WebGLRenderer({ canvas: canvas(), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.setPixelRatio(1); R.setSize(1280, 720, false); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping; R.useLegacyLights = true;
    R.shadowMap.enabled = quality === 'high'; R.shadowMap.type = T.PCFSoftShadowMap;
    cam = new T.PerspectiveCamera(40, 1280 / 720, 5, 60000);
    gradMap = new T.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, T.RedFormat); gradMap.minFilter = gradMap.magFilter = T.NearestFilter; gradMap.needsUpdate = true;
    return R;
  }
  const toon = (color, o) => new T.MeshToonMaterial(Object.assign({ color, gradientMap: gradMap }, o));

  // ---------- 3D characters
  function drawFace(r) {
    const c = r.fctx, L = r.L, e = r.expr, open = r.mouth;
    c.fillStyle = r.soot ? '#666' : '#ffffff'; c.fillRect(0, 0, 512, 256);
    const ex = [106, 150], ey = 118, ink = '#161616'; c.fillStyle = ink; c.strokeStyle = ink; c.lineWidth = 6; c.lineCap = 'round';
    const ln = (a, b, x, y) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
    if (L.shades) { c.fillRect(88, 104, 80, 26); }
    else if (e === 'dead') for (const x of ex) { ln(x - 9, ey - 9, x + 9, ey + 9); ln(x + 9, ey - 9, x - 9, ey + 9); }
    else if (e === 'shock') for (const x of ex) { c.lineWidth = 4; c.beginPath(); c.arc(x, ey, 12, 0, 6.28); c.stroke(); c.beginPath(); c.arc(x, ey, 5, 0, 6.28); c.fill(); }
    else if (e === 'happy' || e === 'grin') for (const x of ex) { c.beginPath(); c.arc(x, ey + 4, 10, Math.PI, 0); c.stroke(); }
    else if (e === 'sleep') for (const x of ex) ln(x - 9, ey, x + 9, ey);
    else if (e === 'smug') for (const x of ex) { ln(x - 10, ey - 3, x + 12, ey - 3); c.beginPath(); c.arc(x + 2, ey + 3, 5, 0, 6.28); c.fill(); }
    else for (const x of ex) { c.beginPath(); c.arc(x, ey, 8, 0, 6.28); c.fill(); }
    if (e === 'angry') { ln(92, 96, 114, 104); ln(142, 104, 164, 96); }
    if (e === 'worried' || e === 'sad') { ln(94, 102, 116, 94); ln(140, 94, 162, 102); }
    if (L.glasses) { c.lineWidth = 3; for (const x of ex) { c.beginPath(); c.arc(x, ey, 16, 0, 6.28); c.stroke(); } }
    if (L.monocle) { c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.beginPath(); c.arc(ex[1], ey, 17, 0, 6.28); c.stroke(); c.strokeStyle = ink; }
    const mx = 128, my = 152; c.lineWidth = 6;
    if (open) { c.beginPath(); c.ellipse(mx, my + 2, 12, 10, 0, 0, 6.28); c.fill(); }
    else if (e === 'happy' || e === 'grin' || e === 'smug') { c.beginPath(); c.arc(mx, my - 8, 18, 0.25, Math.PI - 0.25); if (e === 'grin') { c.closePath(); c.fill(); } else c.stroke(); }
    else if (e === 'shock') { c.beginPath(); c.ellipse(mx, my, 10, 14, 0, 0, 6.28); c.fill(); }
    else if (e === 'sad' || e === 'angry') { c.beginPath(); c.arc(mx, my + 12, 16, Math.PI + 0.4, -0.4); c.stroke(); }
    else ln(mx - 14, my, mx + 14, my);
    if (L.stache) { c.beginPath(); c.ellipse(mx, my - 12, 24, 8, 0, 0, 6.28); c.fill(); }
    r.ftex.needsUpdate = true;
  }
  function rig(id, look, o = {}) {
    const L = Stick.LOOKS[look] || {}, S = 1.3 * (o.scale || 1);
    const ink = toon(0x18181c), len = { th: 28 * S, sh: 28 * S, to: 42 * S, up: 22 * S, fo: 21 * S, hr: 20 * S, r: 2.4 * S };
    const root = new T.Group(), hip = new T.Group(); root.add(hip);
    const cast = m => { m.castShadow = true; m.receiveShadow = true; return m; };
    const seg = (l, parent) => { const g = new T.Group(), m = cast(new T.Mesh(new T.CylinderGeometry(len.r, len.r, l, 8), ink)); m.position.y = -l / 2; g.add(m, new T.Mesh(new T.SphereGeometry(len.r * 1.1, 8, 6), ink)); parent.add(g); return g; };
    const torso = new T.Group(); hip.add(torso); const tm = cast(new T.Mesh(new T.CylinderGeometry(len.r * 1.15, len.r * 1.15, len.to, 8), ink)); tm.position.y = len.to / 2; torso.add(tm);
    const limbs = {};
    for (const s of ['A', 'B']) {
      limbs['arm' + s] = seg(len.up, hip); limbs['fore' + s] = seg(len.fo, limbs['arm' + s]); limbs['fore' + s].position.y = -len.up;
      const hand = cast(new T.Mesh(new T.SphereGeometry(3.4 * S, 10, 8), ink)); hand.position.y = -len.fo; limbs['fore' + s].add(hand);
      limbs['leg' + s] = seg(len.th, hip); limbs['leg' + s].position.x = (s === 'A' ? 5 : -5) * S; limbs['shin' + s] = seg(len.sh, limbs['leg' + s]); limbs['shin' + s].position.y = -len.th;
      const foot = cast(new T.Mesh(new T.SphereGeometry(4 * S, 10, 8), ink)); foot.scale.set(1.1, 0.7, 1.7); foot.position.set(0, -len.sh, 3 * S); limbs['shin' + s].add(foot);
    }
    const head = new T.Group(); hip.add(head);
    const fcv = document.createElement('canvas'); fcv.width = 512; fcv.height = 256; const ftex = new T.CanvasTexture(fcv); ftex.colorSpace = T.SRGBColorSpace;
    const hm = cast(new T.Mesh(new T.SphereGeometry(len.hr, 40, 28), toon(0xffffff, { map: ftex }))); head.add(hm);
    const outline = new T.Mesh(new T.SphereGeometry(len.hr * 1.07, 32, 20), new T.MeshBasicMaterial({ color: 0x111114, side: T.BackSide })); head.add(outline);
    const hr = len.hr, acc = (m, x, y, z) => { m.position.set(x, y, z); cast(m); head.add(m); return m; };
    if (L.hair === 'tuft') for (const [x, rz, rx] of [[-5, 0.35, -0.4], [0, 0, -0.55], [5, -0.35, -0.4]]) { const m = acc(new T.Mesh(new T.ConeGeometry(1.8 * S, 14 * S, 6), ink), x * S, hr + 4 * S, -3 * S); m.rotation.set(rx, 0, rz); }
    if (L.hair === 'pony') { const m = acc(new T.Mesh(new T.CapsuleGeometry(4 * S, 22 * S, 4, 8), toon(0x6b3a1e)), 0, 2 * S, -hr - 6 * S); m.rotation.x = -0.6; }
    if (L.hair === 'flat') acc(new T.Mesh(new T.SphereGeometry(hr * 1.03, 24, 12, 0, Math.PI * 2, 0, 1.1), ink), 0, 0, 0);
    if (L.goggles) { for (const x of [-6, 6]) { const g = acc(new T.Mesh(new T.TorusGeometry(4.6 * S, 1.6 * S, 8, 16), toon(0xf08c1a)), x * S, hr * 0.6, hr * 0.78); g.rotation.x = -0.6; } acc(new T.Mesh(new T.TorusGeometry(hr * 1.01, 1.4 * S, 6, 32), toon(0xf08c1a)), 0, hr * 0.55, 0).rotation.x = Math.PI / 2 - 0.25; }
    if (L.hat === 'cap' || L.hat === 'bigcap') { const k = L.hat === 'bigcap' ? 1.15 : 1, col = toon(new T.Color(L.hatColor)); acc(new T.Mesh(new T.SphereGeometry(hr * 1.05 * k, 24, 12, 0, Math.PI * 2, 0, 0.85), col), 0, 3 * S, 0).userData.hat = true; const b = acc(new T.Mesh(new T.CylinderGeometry(hr * 0.75 * k, hr * 0.75 * k, 1.6 * S, 20, 1, false, -Math.PI / 2, Math.PI), col), 0, hr * 0.62, hr * 0.42); b.rotation.x = 0.15; b.userData.hat = true; }
    if (L.hat === 'top') { const col = toon(new T.Color(L.hatColor)); acc(new T.Mesh(new T.CylinderGeometry(hr * 0.62, hr * 0.62, hr * 1.5, 24), col), 0, hr * 1.55, 0); acc(new T.Mesh(new T.CylinderGeometry(hr * 1.05, hr * 1.05, 2 * S, 28), col), 0, hr * 0.85, 0); }
    if (L.hat === 'bandana') acc(new T.Mesh(new T.SphereGeometry(hr * 1.04, 24, 12, 0, Math.PI * 2, 0, 1.0), toon(new T.Color(L.hatColor))), 0, 0, 0);
    if (L.hat === 'crown') acc(new T.Mesh(new T.CylinderGeometry(hr * 0.7, hr * 0.62, 12 * S, 8), toon(0xe8c23a)), 0, hr + 2 * S, 0);
    let scarf = null;
    if (L.scarf) { scarf = new T.Group(); const sc = toon(new T.Color(L.scarf)); const ring = cast(new T.Mesh(new T.TorusGeometry(6 * S, 2.6 * S, 8, 18), sc)); ring.rotation.x = Math.PI / 2; scarf.add(ring); scarf.tail = []; let p = scarf; for (let i = 0; i < 4; i++) { const g = new T.Group(); g.position.set(i ? 0 : 0, 0, i ? -8 * S : -6 * S); const m = cast(new T.Mesh(new T.BoxGeometry(8 * S, 2 * S, 9 * S), sc)); m.position.z = -4 * S; g.add(m); p.add(g); scarf.tail.push(g); p = g; } hip.add(scarf); }
    if (L.tie || L.bow) { const m = cast(new T.Mesh(new T.BoxGeometry(4 * S, 14 * S, 2 * S), toon(L.bow ? 0xc0392b : 0xb3202a))); m.position.set(0, len.to - 12 * S, 3 * S); torso.add(m); }
    if (L.cape) { const m = new T.Mesh(new T.PlaneGeometry(26 * S, 44 * S), toon(new T.Color(L.cape), { side: T.DoubleSide })); m.position.set(0, len.to - 22 * S, -5 * S); m.rotation.x = 0.12; torso.add(m); }
    K.scene.add(root);
    const r = { id, root, hip, torso, head, scarf, len, S, L, fctx: fcv.getContext('2d'), ftex, expr: o.expr || 'n', mouth: false, anim: o.anim || 'idle', animT0: 0, talkUntil: 0, keys: [], hold: null, faceKey: '' };
    Object.assign(r, limbs);
    if (o.hold) holdItem(r, o.hold);
    r.root.position.set(o.x || 0, o.y || 0, o.z || 0); r.root.rotation.y = o.yaw || 0;
    rigs[id] = r; return r;
  }
  function holdItem(r, kind) {
    if (r.item) { r.item.parent.remove(r.item); r.item = null; }
    if (!kind) return;
    const S = r.S, g = new T.Group();
    if (kind === 'phone') { const m = new T.Mesh(new T.BoxGeometry(5 * S, 10 * S, 2 * S), toon(0x333a44)); g.add(m); }
    if (kind === 'flashlight') { const m = new T.Mesh(new T.CylinderGeometry(2 * S, 2.6 * S, 12 * S, 10), toon(0x444444)); m.rotation.x = Math.PI / 2; g.add(m); const l = new T.SpotLight(0xfff4d0, 1.4, 1600, 0.35, 0.6, 1); l.position.set(0, 0, 6 * S); l.target.position.set(0, -40, 200); g.add(l, l.target); }
    if (kind === 'cap') { const m = new T.Mesh(new T.SphereGeometry(10 * S, 16, 8, 0, Math.PI * 2, 0, 1.3), toon(0x2b4f9e)); g.add(m); }
    g.position.y = -r.len.fo; r.foreA.add(g); r.item = g;
  }
  function pose(r, tt) {
    const anim = r.anim === 'idle' && r.L.idle ? r.L.idle : r.anim;
    const P = (Stick.ANIMS[anim] || Stick.ANIMS.idle)(Math.max(0, tt - r.animT0)), l = r.len, k = 0.01 * r.S * 100 / 1.3 / 100 * 1.3;
    const fa = Math.cos(P.c) * l.th + Math.cos(P.c + P.ck) * l.sh, fb = Math.cos(P.d) * l.th + Math.cos(P.d + P.dk) * l.sh;
    r.hip.position.y = (P.air ? l.th + l.sh : Math.max(fa, fb)) - P.dy * r.S;
    r.torso.rotation.x = P.lean;
    const nY = Math.cos(P.lean) * l.to, nZ = Math.sin(P.lean) * l.to, ha = P.lean + P.tilt;
    r.head.position.set(0, nY + Math.cos(ha) * (l.hr + 1), nZ + Math.sin(ha) * (l.hr + 1)); r.head.rotation.x = ha * 0.6;
    for (const [s, a, e, sx] of [['A', P.a, P.ae, 1], ['B', P.b, P.be, -1]]) { r['arm' + s].position.set(sx * 6 * r.S, nY - 3 * r.S, nZ); r['arm' + s].rotation.set(-a, 0, sx * 0.14); r['fore' + s].rotation.x = -e; }
    r.legA.rotation.x = -P.c; r.shinA.rotation.x = -P.ck; r.legB.rotation.x = -P.d; r.shinB.rotation.x = -P.dk;
    if (r.scarf) { r.scarf.position.set(0, nY - 1 * r.S, nZ); r.scarf.tail.forEach((g, i) => { g.rotation.x = 0.35 + Math.sin(tt * 9 + i) * 0.25; g.rotation.y = Math.sin(tt * 6 + i * 0.7) * 0.2; }); }
    const talking = tt < r.talkUntil; r.mouth = talking && Math.floor(tt * 11) % 2 === 0;
    const key = r.expr + r.mouth + !!r.soot; if (key !== r.faceKey) { r.faceKey = key; drawFace(r); }
    return k;
  }

  // ---------- vehicles
  function truck(o = {}) {
    const g = new T.Group(), body = toon(o.color || 0xe04a2b), dark = toon(0x222226), glass = new T.MeshStandardMaterial({ color: 0x9fd3ff, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.55 });
    const box = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    box(200, 60, 400, dark, 0, 120, 0); box(220, 90, 380, body, 0, 175, -10);
    box(190, 110, 150, body, 0, 270, 80); box(176, 70, 4, glass, 0, 285, 156);
    for (const x of [-80, 80]) { const r = new T.Mesh(new T.CylinderGeometry(4, 4, 120, 8), dark); r.position.set(x, 280, -80); g.add(r); } box(170, 8, 8, dark, 0, 340, -80);
    if (o.label) { const t = Scenes3D.ctex('trk' + o.label, 256, 64, c => { c.fillStyle = '#e04a2b'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#fff'; c.font = '900 44px Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.label, 128, 34); }); for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(200, 50), new T.MeshBasicMaterial({ map: t })); p.position.set(s * 111, 175, -40); p.rotation.y = s * Math.PI / 2; g.add(p); } }
    const wheels = [];
    for (const [x, z] of [[-115, 130], [115, 130], [-115, -130], [115, -130]]) { const w = new T.Group(); const tire = new T.Mesh(new T.CylinderGeometry(o.wheel || 85, o.wheel || 85, 60, 24), dark); tire.rotation.z = Math.PI / 2; tire.castShadow = true; w.add(tire); const hub = new T.Mesh(new T.CylinderGeometry(30, 30, 62, 12), toon(0x9a9a9a)); hub.rotation.z = Math.PI / 2; w.add(hub); for (let i = 0; i < 6; i++) { const lug = new T.Mesh(new T.BoxGeometry(64, 10, 18), dark); lug.rotation.x = (i / 6) * Math.PI * 2; lug.position.set(0, Math.sin((i / 6) * 6.28) * 82, Math.cos((i / 6) * 6.28) * 82); w.add(lug); } w.position.set(x, o.wheel || 85, z); g.add(w); wheels.push(w); }
    for (const x of [-70, 70]) { const hl = new T.Mesh(new T.SphereGeometry(12, 12, 8), new T.MeshBasicMaterial({ color: 0xfff6d0 })); hl.position.set(x, 200, 200); g.add(hl); }
    if (o.lights !== false) for (const x of [-70, 70]) { const l = new T.SpotLight(0xfff2d0, 1.6, 2600, 0.42, 0.5, 1); l.position.set(x, 200, 205); l.target.position.set(x, 0, 1200); g.add(l, l.target); }
    K.scene.add(g);
    const v = { obj: g, wheels, keys: [], last: null }; vehicles.push(v); return v;
  }

  // ---------- keyframe helpers
  const lerp = U.lerp, ease = U.ease.inOut;
  function sample(keys, tt) { // [{t, x, z, y, yaw, anim, jump, ease}] -> state at tt
    if (!keys.length) return null;
    let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= tt) i++;
    const a = keys[i], b = keys[i + 1];
    if (!b || tt <= a.t) return { x: a.x, y: a.y || 0, z: a.z, yaw: a.yaw, anim: a.anim, moving: false, key: a };
    const p = U.clamp((tt - a.t) / (b.t - a.t)), q = b.ease === 'linear' ? p : b.ease === 'out' ? U.ease.out(p) : b.ease === 'in' ? U.ease.in(p) : a.anim === 'walk' || a.anim === 'run' ? p : ease(p);
    return { x: lerp(a.x, b.x, q), z: lerp(a.z, b.z, q), y: lerp(a.y || 0, b.y || 0, q) + (b.jump ? Math.sin(Math.PI * p) * b.jump : 0), yaw: b.yaw ?? (Math.hypot(b.x - a.x, b.z - a.z) > 1 ? Math.atan2(b.x - a.x, b.z - a.z) : a.yaw), anim: a.anim, moving: true, key: a, rot: b.rot ? [lerp(a.rot ? a.rot[0] : 0, b.rot[0], q), lerp(a.rot ? a.rot[1] : 0, b.rot[1], q)] : a.rot };
  }
  function camAt(tt) {
    let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1].t <= tt) i++;
    const a = camKeys[i], b = camKeys[i + 1];
    const p = !b || b.cut ? 0 : U.clamp((tt - a.t) / (b.t - a.t)), q = b && b.ease === 'linear' ? p : ease(p), B = b && !b.cut ? b : a;
    const v = k => [0, 1, 2].map(j => lerp(a[k][j], B[k][j], q));
    return { p: v('p'), l: v('l'), fov: lerp(a.fov || 40, B.fov || 40, q) };
  }

  // ---------- particles
  function burst(kind, pos, n = 20, o = {}) {
    const [x, y, z] = pos;
    for (let i = 0; i < n; i++) {
      const R = Math.random;
      if (kind === 'debris') { const s = 14 + R() * 26, m = new T.Mesh(new T.BoxGeometry(s * 1.6, s, s), o.mat || toon(0x8a7e6c)); m.position.set(x + (R() - 0.5) * (o.w || 120), y + R() * (o.h || 120), z); m.castShadow = true; K.scene.add(m); const d = o.dir || [0, 0, 1]; parts.push({ m, v: [d[0] * 900 * R() + (R() - 0.5) * 700, 300 + R() * 700, d[2] * (700 + R() * 900) + (R() - 0.5) * 300], spin: [(R() - 0.5) * 12, (R() - 0.5) * 12], g: 2000, life: 6, solid: true }); }
      else { const col = { dust: 0xb8ae9a, smoke: 0x777777, fire: 0xffa030, spark: 0xffe080 }[kind]; const add = kind === 'fire' || kind === 'spark';
        const sp = new T.Sprite(new T.SpriteMaterial({ map: Scenes3D.TX().dot(), color: col, transparent: true, opacity: add ? 1 : 0.55, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending }));
        const s0 = kind === 'spark' ? 10 : kind === 'fire' ? 80 : 90; sp.scale.set(s0, s0, 1); sp.position.set(x + (R() - 0.5) * 60, y + (R() - 0.5) * 60, z + (R() - 0.5) * 60); K.scene.add(sp);
        const sp0 = kind === 'spark' ? 900 : kind === 'fire' ? 300 : 220;
        parts.push({ m: sp, v: [(R() - 0.5) * sp0, (kind === 'spark' ? 200 : 60) + R() * sp0 * 0.6, (R() - 0.5) * sp0], g: kind === 'spark' ? 1600 : -30, life: kind === 'spark' ? 0.7 : kind === 'fire' ? 0.8 : 2.6, max: kind === 'spark' ? 0.7 : kind === 'fire' ? 0.8 : 2.6, grow: kind === 'spark' ? 0 : kind === 'fire' ? 340 : 260, sprite: true }); }
    }
    if (kind === 'fire') { const l = new T.PointLight(0xffa040, 4, 2600, 1); l.position.set(x, y + 80, z); K.scene.add(l); parts.push({ light: l, life: 0.6, max: 0.6 }); }
  }
  function updateParts(dt) {
    for (const p of parts) {
      p.life -= dt;
      if (p.light) { p.light.intensity = Math.max(0, p.life / p.max) * 4; continue; }
      p.v[1] -= p.g * dt; p.m.position.x += p.v[0] * dt; p.m.position.y += p.v[1] * dt; p.m.position.z += p.v[2] * dt;
      if (p.solid) { p.m.rotation.x += p.spin[0] * dt; p.m.rotation.z += p.spin[1] * dt; if (p.m.position.y < 8) { p.m.position.y = 8; p.v[1] *= -0.3; p.v[0] *= 0.6; p.v[2] *= 0.6; p.spin[0] *= 0.6; p.spin[1] *= 0.6; } }
      if (p.sprite) { const s = p.m.scale.x + p.grow * dt; p.m.scale.set(s, s, 1); p.m.material.opacity = Math.max(0, p.life / p.max) * (p.m.material.blending === T.AdditiveBlending ? 1 : 0.55); }
    }
    parts = parts.filter(p => { if (p.life > 0 || p.solid) return true; const o = p.m || p.light; K.scene.remove(o); return false; });
  }

  // ---------- director API handed to each cinematic
  function director() {
    const D = {
      K, rig, truck, burst,
      cam: list => { camKeys = list; },
      ride: (id, v, off, from = 0) => { const r = rigs[id]; K.updates.push(tt => { if (tt < from) return; r.keys = []; r.root.visible = true; r.root.position.copy(v.obj.position).add(new T.Vector3(...off).applyAxisAngle(new T.Vector3(0, 1, 0), v.obj.rotation.y)); r.root.rotation.y = v.obj.rotation.y; }); },
      keys: (id, list) => { rigs[id].keys = list.map(([t, x, z, anim, o]) => Object.assign({ t, x, z, anim }, o)); },
      vkeys: (v, list) => { v.keys = list.map(([t, x, z, o]) => Object.assign({ t, x, z }, o)); },
      at: (tt, fn) => events.push({ t: tt, fn }),
      say: (tt, id, text, dur) => events.push({ t: tt, fn: () => {
        const r = rigs[id], d = dur || Math.max(1.6, 0.7 + text.length * 0.055), name = (Stick.LOOKS[lookOf(id)] || {}).name || '';
        if (r) r.talkUntil = t + d;
        subs().innerHTML = `<b>${esc(name)}</b>${esc(text)}`; subs().classList.remove('hidden');
        Sound.voice(lookOf(id), text, d);
        events.push({ t: t + d, fn: () => subs().classList.add('hidden') });
      } }),
      expr: (tt, id, e) => events.push({ t: tt, fn: () => { rigs[id].expr = e; } }),
      sfx: (tt, name) => events.push({ t: tt, fn: () => { Sound.play(name); if (name === 'alarm' || name === 'siren') D.alarmT = t + 3; } }),
      shake: (tt, a, d) => events.push({ t: tt, fn: () => { shakeA = a; shakeT = d; } }),
      slow: (t0, t1, s) => slowmo.push([t0, t1, s]),
      title: (tt, big, small, dur = 3.2) => events.push({ t: tt, fn: () => { const el = document.getElementById('cinetitle'); el.innerHTML = `<small>${small || ''}</small>${big}`; el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = `titlein ${dur}s ease both`; events.push({ t: t + dur, fn: () => el.classList.add('hidden') }); } }),
      burstAt: (tt, kind, pos, n, o) => events.push({ t: tt, fn: () => burst(kind, pos, n, o) }),
      alarmT: 0,
    };
    return D;
  }
  const looks = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lookOf = id => looks[id] || id;

  // ---------- lifecycle
  function play(name, ctx, done, opts = {}) {
    renderer();
    const snap = held ? copyOf(canvas()) : Render.snapshot();
    cleanup();
    K = Scenes3D.kit(); rigs = {}; parts = []; vehicles = []; camKeys = []; events = []; slowmo = []; t = 0; shakeT = 0;
    const D = director(); D.look = (id, look) => (looks[id] = look);
    const rigFn = D.rig; D.rig = (id, look, o) => { looks[id] = look; return rigFn(id, look, o); };
    def = CINE[name](D, ctx);
    for (const r of Object.values(rigs)) r.root.traverse(o => (o.userData.noInk = true));
    Scenes3D.ink(K.scene);
    def.D = D;
    canvas().classList.remove('hidden'); active = true; held = false; onEnd = done; def.hold = !!opts.hold;
    events.sort((a, b) => a.t - b.t);
    frame(0);
    Render.dissolve(snap, 1.0);
  }
  function copyOf(cv) { const s = document.createElement('canvas'); s.width = 1280; s.height = 720; s.getContext('2d').drawImage(cv, 0, 0); return s; }
  function frame(dt) {
    let sc = 1; for (const [a, b, s] of slowmo) if (t >= a && t < b) sc = s;
    t += dt * sc;
    while (events.length && events[0].t <= t) { events.shift().fn(); events.sort((a, b) => a.t - b.t); }
    for (const r of Object.values(rigs)) {
      const s = sample(r.keys, t);
      if (s) { r.root.position.set(s.x, s.y, s.z); if (s.yaw !== undefined) r.root.rotation.y = s.yaw; if (s.anim && s.anim !== r.anim) { r.anim = s.anim; r.animT0 = t; } r.root.rotation.x = s.rot ? s.rot[0] : 0; r.root.rotation.z = s.rot ? s.rot[1] : 0; if (s.key && s.key.hidden !== undefined) r.root.visible = !s.key.hidden; }
      pose(r, t);
    }
    for (const v of vehicles) { const s = sample(v.keys, t); if (!s) continue; const prev = v.obj.position.clone(); v.obj.position.set(s.x, s.y, s.z); if (s.yaw !== undefined) v.obj.rotation.y = s.yaw; if (s.rot) { v.obj.rotation.x = s.rot[0]; v.obj.rotation.z = s.rot[1]; } const d = prev.distanceTo(v.obj.position); const fwd = new T.Vector3(Math.sin(v.obj.rotation.y), 0, Math.cos(v.obj.rotation.y)); const sign = Math.sign(v.obj.position.clone().sub(prev).dot(fwd)) || 1; for (const w of v.wheels) w.rotation.x += (sign * d) / 85; }
    updateParts(dt * sc);
    for (const u of K.updates) u(t, dt * sc);
    K.alarmLight.intensity = def.D.alarmT > t ? (0.5 + 0.5 * Math.sin(t * 12)) * 1.6 : 0;
    const c = camAt(t);
    cam.position.set(...c.p);
    if (shakeT > 0) { shakeT -= dt; cam.position.x += (Math.random() - 0.5) * shakeA; cam.position.y += (Math.random() - 0.5) * shakeA; }
    cam.lookAt(...c.l); if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
    R.render(K.scene, cam);
    if (t >= def.dur) finish();
  }
  function update(dt) { if (active) frame(dt); }
  function finish() {
    if (!active) return;
    active = false; subs().classList.add('hidden'); document.getElementById('cinetitle').classList.add('hidden');
    if (def.hold) held = true; else { const s = copyOf(canvas()); canvas().classList.add('hidden'); Render.dissolve(s, 0.9); }
    cleanup(true);
    const cb = onEnd; onEnd = null; if (cb) cb();
  }
  function skip() { if (!active) return; events.length = 0; t = def.dur; frame(0); }
  // Free GPU memory used by the finished cutscene (the last frame stays on the canvas until released).
  function cleanup(keepCanvas) {
    if (!K) return;
    K.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map && !m.map.isCanvasTexture) m.map.dispose(); m.dispose(); }); });
    K = null; rigs = {}; parts = []; vehicles = [];
  }
  function release() { if (!held) return; held = false; const s = copyOf(canvas()); canvas().classList.add('hidden'); Render.dissolve(s, 1.0); }
  function setQuality(q) { quality = q; if (R) R.shadowMap.enabled = q === 'high'; }

  // =====================================================================================
  // Sets shared by the Chapter 1 cinematics
  function nightSky() { K.sky(['#050a1c', '#101a3c', '#26355f'], { stars: 1200 }); K.disc(0xfff6d6, 240, [-6000, 5200, -16000]); K.fog(0x141c34, 0.00009); K.hemi(0x4a5a90, 0x141810, 0.8); K.dir(0xaabfff, 1.1, [-3000, 4000, 2000], [0, 0, -1600], true, 3000); }
  function prison(o = {}) {
    const M = Scenes3D.mats(), std = Scenes3D.std, TX = Scenes3D.TX(), rep = Scenes3D.rep;
    K.mesh(new T.PlaneGeometry(30000, 30000), std({ map: rep(TX.grass('#3f5530'), 90, 90), roughness: 1 }), 0, 0, -3000, { rx: -Math.PI / 2, cast: false });
    const brick = std({ map: rep(TX.bricks('#8a7e6c', '#5e564b'), 10, 2), roughness: 0.95 });
    // the cell block (front face at z = -1500)
    const blockMat = std({ map: rep(TX.blocks('#9aa39f', 'rgba(30,35,34,0.5)'), 12, 4), roughness: 0.9 });
    K.box(2600, 760, 900, blockMat, 0, 0, -1950);
    K.box(2700, 40, 960, std({ color: 0x4d5552 }), 0, 760, -1950);
    const winLit = Scenes3D.ctex('cellwin', 64, 64, c => { c.fillStyle = '#ffd98a'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#2a2a2a'; for (let i = 1; i < 4; i++) c.fillRect(i * 16 - 3, 0, 6, 64); });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) { const lit = (k + r * 3) % 4 !== 0 || (r === 1 && k === 6); const x = -1100 + k * 220, y = 120 + r * 220; K.plane(110, 70, lit ? new T.MeshBasicMaterial({ map: winLit, fog: true }) : std({ color: 0x1a1e24 }), x, y, -1499, {}); }
    // perimeter wall with gate, barbed wire and two towers
    const wallL = K.box(1600, 420, 70, brick, -1100, 0, -800), wallR = K.box(1600, 420, 70, brick, 1100, 0, -800);
    for (let x = -1900; x < 1900; x += 52) if (Math.abs(x) > 310) K.mesh(new T.TorusGeometry(19, 2.2, 6, 16), M.steel, x, 440, -800, { ry: Math.PI / 2, cast: false });
    const gate = [K.box(300, 380, 16, std({ color: 0x3a3f46, metalness: 0.6, roughness: 0.4 }), -150, 0, -800), K.box(300, 380, 16, std({ color: 0x3a3f46, metalness: 0.6, roughness: 0.4 }), 150, 0, -800)];
    const towers = [];
    for (const x of [-1800, 1800]) {
      K.box(180, 900, 180, std({ map: rep(TX.bricks('#7a6e5c', '#4e463b'), 1, 5), roughness: 0.95 }), x, 0, -820);
      K.box(280, 20, 280, std({ color: 0x5d5448 }), x, 900, -820); K.box(310, 24, 310, std({ color: 0x3f3932 }), x, 1110, -820); // open watch platform + roof
      for (const [dx, dz] of [[-130, -130], [130, -130], [-130, 130], [130, 130]]) K.box(14, 190, 14, M.ink, x + dx, 920, -820 + dz);
      for (const dz of [-130, 130]) K.box(270, 8, 8, M.ink, x, 980, -820 + dz); K.box(8, 8, 270, M.ink, x + (x > 0 ? -130 : 130), 980, -820);
      const l = new T.SpotLight(0xfff2c0, 2.4, 5200, 0.12, 0.4, 1); l.position.set(x, 1000, -700); l.castShadow = quality === 'high'; l.shadow.mapSize.set(1024, 1024); K.scene.add(l, l.target);
      const beam = new T.Mesh(new T.CylinderGeometry(10, 260, 1, 28, 1, true), new T.MeshBasicMaterial({ color: 0xfff4c8, map: Scenes3D.TX().beam(), transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }));
      K.scene.add(beam); towers.push({ x, l, beam, aim: null });
    }
    K.updates.push(tt => { for (const [i, w] of towers.entries()) { const src = w.l.position, tgt = w.aim ? w.aim() : new T.Vector3(w.x * 0.25 + Math.sin(tt * 0.5 + i * 2) * 1200, 0, -200 + Math.cos(tt * 0.4 + i) * 900); w.l.target.position.copy(tgt); const len = src.distanceTo(tgt); w.beam.scale.set(1, len, 1); w.beam.position.copy(src).add(tgt).multiplyScalar(0.5); w.beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), tgt.clone().sub(src).normalize()); } });
    for (let i = 0; i < 80; i++) { const a = U.hash(i) * 6.28, d = 5000 + U.hash(i * 3) * 6000, h = 200 + U.hash(i * 7) * 400; K.mesh(new T.ConeGeometry(h * 0.3, h, 7), std({ color: 0x14203a }), Math.cos(a) * d, h / 2, -2000 + Math.sin(a) * d, { cast: false }); }
    return { gate, towers, wallL, wallR };
  }
  // A cell interior set: x0..x0+960, back wall at z -700 (window), front (camera side) open.
  function cellSet(x0, o = {}) {
    const std = Scenes3D.std, TX = Scenes3D.TX(), M = Scenes3D.mats();
    const blocks = std({ map: TX.blocks('#a3b0ab', 'rgba(40,52,50,0.5)'), roughness: 0.9 });
    K.room({ x0, x1: x0 + 960, z0: -700, z1: 500, h: 640, wall: blocks, floor: std({ map: TX.tiles('#7d847e', 'rgba(30,35,32,0.45)', 2), roughness: 0.55 }), ceil: std({ map: TX.concrete('#4d585c', 1) }), back: false });
    K.wallHole(-700, x0, x0 + 960, 640, { x0: x0 + 560, x1: x0 + 760, y0: 430, y1: 580 }, blocks);
    for (let i = 1; i < 4; i++) K.cyl(7, 7, 150, M.ink, x0 + 560 + i * 50, 430, -705);
    K.plane(900, 600, new T.MeshBasicMaterial({ color: 0x1a2a50, fog: false }), x0 + 660, 500, -900, {});
    K.spot(0xbfd0ff, 1.4, [x0 + 760, 1100, -1300], [x0 + 420, 0, -80], 0.3, 0.5, 3600, true);
    K.shaft([x0 + 660, 505, -720], [x0 + 420, 0, -80], 80, 230, 0xcfe0ff, 0.12);
    const bed = Scenes3D.PROPS.bed.make(K, {}); bed.obj.position.set(x0 + 220, 0, -380); bed.obj.rotation.y = Math.PI / 2;
    const bars = Scenes3D.PROPS.bars.make(K, {}); bars.obj.position.set(x0 + 960, 0, 0); K.scene.add(bars.fobj); bars.fobj.position.set(x0 + 960, 0, 0);
    K.motes([x0 + 300, x0 + 700, 30, 520, -600, 0], 50, 0xdfe8ff, 5, 0.4);
    return { bars };
  }

  // =====================================================================================
  // The cinematics. Each sets up its set, cast, camera keys, dialogue and sound, and returns its duration.
  const CINE = {
    // 1. Opening: establishing flyover of the prison, the tower guard, then into Milo's cell.
    c1_intro: (D) => {
      nightSky(); const P = prison(); const CX = 20000; cellSet(CX);
      Sound.setMusic('sneak'); Sound.setAmbient('wind');
      D.rig('tg', 'guard', { x: 1800, y: 920, z: -760, yaw: Math.PI });
      D.keys('tg', [[0, 1800, -760, 'idle', { yaw: Math.PI * 0.85, y: 920 }], [6.4, 1800, -760, 'idle', { yaw: Math.PI * 0.85, y: 920 }], [7.2, 1800, -760, 'point', { yaw: Math.PI * 1.15, y: 920 }], [9, 1800, -760, 'point', { yaw: Math.PI * 1.15, y: 920 }]]);
      D.rig('milo', 'milo', { x: CX + 220, z: -330, yaw: Math.PI / 2 });
      D.keys('milo', [[0, CX + 220, -330, 'sitchair', { yaw: 0.65, y: 10 }], [16.8, CX + 220, -330, 'sitchair', { yaw: 0.65, y: 10 }], [17.3, CX + 330, -260, 'idle', { yaw: 0.45 }], [21, CX + 330, -260, 'idle', { yaw: 0.45 }]]);
      D.rig('guard', 'guard', { x: CX + 1200, z: 200, yaw: -Math.PI / 2, hold: 'flashlight' });
      D.keys('guard', [[0, CX + 1250, 700, 'idle'], [12.5, CX + 1250, 700, 'walk'], [16.5, CX + 1200, -600, 'idle', { yaw: -Math.PI * 0.7 }], [21, CX + 1200, -600, 'idle', { yaw: -Math.PI * 0.7 }]]);
      D.cam([
        { t: 0, p: [-3200, 160, 2600], l: [0, 500, -1600], fov: 38 },
        { t: 6.2, p: [-900, 1000, 300], l: [300, 400, -1500], fov: 44 },
        { t: 6.2, cut: true, p: [1420, 1120, -380], l: [1800, 1040, -780], fov: 34 },
        { t: 9.6, p: [1560, 1090, -480], l: [1800, 1040, -780], fov: 28 },
        { t: 9.6, cut: true, p: [-60, 420, -300], l: [-120, 340, -1500], fov: 40 },
        { t: 12.4, p: [-110, 345, -1380], l: [-120, 340, -1600], fov: 46 },
        { t: 12.4, cut: true, p: [CX + 700, 300, 380], l: [CX + 240, 140, -330], fov: 40 },
        { t: 16.6, p: [CX + 560, 240, 120], l: [CX + 240, 150, -330], fov: 36 },
        { t: 18.0, p: [CX + 520, 180, 60], l: [CX + 330, 150, -260], fov: 36 },
        { t: 21, p: [CX + 470, 170, -20], l: [CX + 330, 155, -260], fov: 32 },
      ]);
      D.title(0.8, 'ESCAPING THE PRISON', 'CHAPTER 1', 4.2);
      D.sfx(2.5, 'rumble');
      D.say(7.0, 'tg', 'Cell Block C! Lights out in ten!');
      D.sfx(10.2, 'whoosh');
      D.say(13.6, 'guard', 'Sweet dreams, Quickstep.');
      D.expr(14.6, 'milo', 'sad');
      D.say(15.2, 'milo', 'Day three. Grey food. Grey walls. Grey soap.');
      D.expr(17.4, 'milo', 'smug');
      D.say(18.2, 'milo', '...Time to leave.');
      return { dur: 21 };
    },

    // 2. Action: Rita's monster truck smashes through the cell block, Milo jumps in, they crash the gate and escape.
    c1_truck: (D) => {
      nightSky(); const P = prison();
      Sound.setMusic('action'); Sound.setAmbient('wind');
      const std = Scenes3D.std, TX = Scenes3D.TX();
      // Milo's cell, opened up behind a breakable section of the block's front wall (x -500..-260)
      K.box(320, 760, 10, std({ color: 0x0c0e12 }), -380, 0, -1520);
      K.room({ x0: -560, x1: -200, z0: -1900, z1: -1505, h: 400, wall: std({ map: TX.blocks('#a3b0ab', 'rgba(40,52,50,0.5)') }), floor: std({ color: 0x7d847e }), ceil: std({ color: 0x4d585c }) });
      K.point(0xffe0a8, 1.2, [-380, 360, -1700], 900);
      const bricks = []; const bm = std({ map: TX.blocks('#9aa39f', 'rgba(30,35,34,0.5)'), roughness: 0.9 });
      for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) bricks.push(K.box(72, 68, 40, bm, -500 + k * 72 + 36, r * 68, -1490));
      D.rig('milo', 'milo', { x: -380, z: -1700 });
      D.keys('milo', [[0, -380, -1700, 'idle', { yaw: 0 }], [4.6, -380, -1700, 'shock', { yaw: 0 }], [8.2, -380, -1700, 'idle', { yaw: 0 }], [8.6, -380, -1580, 'run'], [9.3, -330, -1230, 'jump', { jump: 180, y: 222 }], [9.4, -330, -1230, 'idle', { y: 222, hidden: true }]]);
      D.rig('milo2', 'milo', { expr: 'grin' }); rigs.milo2.root.visible = false;
      const tr = D.truck({ label: 'RITA' }); Scenes3D.ink(tr.obj);
      D.rig('rita', 'rita', { x: 0, z: 0 }); rigs.rita.root.visible = false;
      D.vkeys(tr, [[0, -1600, 2600, { yaw: Math.PI * 0.95 }], [3.9, -390, -1280, { yaw: Math.PI, ease: 'in' }], [4.25, -385, -1330, { yaw: Math.PI }], [9.6, -385, -1330, { yaw: Math.PI }], [11.0, -200, -400, { yaw: Math.PI * 1.05, ease: 'in' }], [11.6, -40, -380, { yaw: 0 }], [13.4, 0, -820, { yaw: 0, ease: 'in' }], [14.2, 40, 400, { yaw: 0, jump: 260 }], [17.5, 300, 4800, { yaw: 0.05, ease: 'linear' }]]);
      // Rita and (after his jump) Milo ride standing in the open truck bed
      D.ride('rita', tr, [-45, 222, -110], 4.3); D.ride('milo2', tr, [55, 222, -150], 9.4);
      D.at(4.3, () => { rigs.rita.anim = 'wave'; rigs.rita.animT0 = 4.3; });
      D.at(9.8, () => { rigs.rita.anim = 'point'; rigs.milo2.anim = 'cheer'; rigs.milo2.animT0 = 9.8; });
      D.at(13.6, () => { rigs.rita.anim = 'cheer'; rigs.rita.animT0 = 13.6; });
      D.at(4.0, () => { for (const b of bricks) b.visible = false; burst('debris', [-380, 200, -1470], 40, { mat: bm, w: 360, h: 380, dir: [0, 0, 1] }); burst('dust', [-380, 200, -1420], 22); burst('spark', [-380, 200, -1420], 24); });
      D.sfx(0.2, 'engine'); D.sfx(1.6, 'engine'); D.sfx(3.0, 'rumble'); D.sfx(4.0, 'crash'); D.sfx(4.05, 'boom'); D.shake(4.0, 34, 0.7);
      D.slow(4.0, 4.9, 0.3);
      D.expr(4.6, 'milo', 'shock');
      D.say(5.4, 'rita', 'Somebody order a jailbreak?', 1.8);
      D.expr(7.0, 'milo', 'grin'); D.say(7.2, 'milo', "Rita! You're the best!", 1.4);
      D.say(8.4, 'rita', 'I know. Get in!', 1.2);
      D.sfx(9.8, 'alarm'); D.sfx(10.4, 'siren');
      D.at(9.8, () => { for (const w of P.towers) w.aim = () => tr.obj.position.clone(); });
      // guards at the gate dive out of the way
      D.rig('g1', 'guard', { x: -120, z: -620 }); D.rig('g2', 'guard', { x: 140, z: -640 });
      D.keys('g1', [[0, -120, -620, 'idle', { yaw: Math.PI }], [10.8, -120, -620, 'shock', { yaw: Math.PI }], [11.2, -420, -560, 'flail', { y: 80, jump: 120, rot: [0, 1.2] }], [11.6, -520, -540, 'lie', { rot: [0, 1.57] }]]);
      D.keys('g2', [[0, 140, -640, 'idle', { yaw: Math.PI }], [10.9, 140, -640, 'scared', { yaw: Math.PI }], [11.3, 460, -580, 'flail', { y: 80, jump: 120, rot: [0, -1.2] }], [11.7, 560, -560, 'lie', { rot: [0, -1.57] }]]);
      D.at(12.6, () => { P.gate.forEach((g, i) => { g.visible = false; }); burst('debris', [0, 180, -800], 26, { mat: std({ color: 0x3a3f46, metalness: 0.6 }), w: 600, h: 300, dir: [0, 0, 1] }); burst('spark', [0, 200, -800], 30); burst('dust', [0, 120, -780], 14); });
      D.sfx(12.6, 'crash'); D.shake(12.6, 22, 0.5);
      D.say(13.0, 'g1', 'HEY! That wall was load-bearing!', 1.8);
      D.slow(14.0, 14.9, 0.4);
      D.cam([
        { t: 0, p: [-1100, 120, 2300], l: [-1600, 160, 2000], fov: 46 },
        { t: 3.0, cut: true, p: [520, 220, -900], l: [-390, 260, -1480], fov: 44 },
        { t: 4.9, p: [420, 260, -1000], l: [-390, 280, -1480], fov: 40 },
        { t: 4.9, cut: true, p: [-20, 430, -980], l: [-380, 220, -1560], fov: 40 },
        { t: 6.8, p: [-60, 400, -1040], l: [-380, 220, -1520], fov: 34 },
        { t: 6.8, cut: true, p: [240, 330, -1350], l: [-380, 220, -1420], fov: 42 },
        { t: 9.8, p: [200, 380, -1150], l: [-340, 240, -1300], fov: 40 },
        { t: 9.8, cut: true, p: [700, 260, -300], l: [-200, 200, -600], fov: 44 },
        { t: 12.8, p: [500, 220, -150], l: [0, 220, -700], fov: 44 },
        { t: 12.8, cut: true, p: [900, 700, 1400], l: [40, 200, 300], fov: 40 },
        { t: 17.5, p: [700, 1300, 2600], l: [300, 100, 4200], fov: 44 },
      ]);
      return { dur: 17.5 };
    },

    // 3. Ending: sunrise on the open road. How Milo arrives depends on the escape route; then the same finale.
    c1_dawn: (D, ctx) => {
      const run = (ctx && ctx.run) || {}, std = Scenes3D.std, TX = Scenes3D.TX(), rep = Scenes3D.rep;
      K.sky(['#2a3b6e', '#8a6aa0', '#f0a070', '#ffd59a']); const sun = K.disc(0xffe9a8, 520, [0, 300, -18000], 4);
      K.fog(0xf0b890, 0.00008); K.hemi(0xffd6b0, 0x4a5a30, 0.75);
      K.dir(0xffc890, 1.5, [0, 700, -6000], [0, 0, 0], true, 3000);
      // rolling hills (displaced plane), a road into the sunrise, fences, trees, the prison far behind on a hill
      const g = new T.PlaneGeometry(40000, 40000, 120, 120); const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), d = Math.abs(x) / 300; pos.setZ(i, Math.max(0, d - 1.2) * 30 * (0.6 + 0.4 * Math.sin(y * 0.0007 + x * 0.0004)) + Math.sin(x * 0.0009) * Math.cos(y * 0.0006) * 220 * Math.min(1, d / 8)); }
      g.computeVertexNormals(); K.mesh(g, std({ map: rep(TX.grass('#7a9a50'), 120, 120), roughness: 1 }), 0, 0, 0, { rx: -Math.PI / 2, cast: false });
      K.mesh(new T.PlaneGeometry(420, 40000), std({ map: rep(TX.asphalt(), 2, 140), roughness: 0.9 }), 0, 2, 0, { rx: -Math.PI / 2, cast: false });
      for (let z = -20000; z < 20000; z += 260) K.box(8, 4, 120, new T.MeshBasicMaterial({ color: 0xf4e9a0 }), 0, 3, z, { cast: false });
      for (let z = -9000; z < 3000; z += 300) for (const x of [-420, 420]) { K.box(12, 110, 12, std({ color: 0x6b4a2a }), x, 0, z); }
      for (let i = 0; i < 160; i++) { const s = U.hash(i) > 0.5 ? 1 : -1, x = s * (700 + U.hash(i * 3) * 7000), z = -16000 + U.hash(i * 5) * 19000, h = 220 + U.hash(i * 7) * 420; K.mesh(new T.ConeGeometry(h * 0.28, h, 8), std({ color: 0x3f5a2c }), x, h / 2 - 20, z, {}); K.cyl(10, 14, 40, std({ color: 0x5a3e22 }), x, -20, z, {}); }
      const pm = std({ color: 0x5a5070 }); K.box(900, 260, 400, pm, 2600, 380, 6400); for (const x of [2200, 3000]) K.box(80, 420, 80, pm, x, 380, 6400);
      K.mesh(new T.SphereGeometry(1400, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x6a8a48 }), 2600, -1020, 6400, { cast: false });
      const birds = []; for (let i = 0; i < 7; i++) { const b = new T.Group(); for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(28, 2, 8), new T.MeshBasicMaterial({ color: 0x2a2230 })); w.position.x = s * 14; b.add(w); b['w' + s] = w; } b.position.set(-1500 + i * 260, 900 + (i % 3) * 80, -2400 - i * 160); K.scene.add(b); birds.push(b); }
      K.updates.push((tt, dt) => { birds.forEach((b, i) => { b.position.x += 160 * dt; const f = Math.sin(tt * 10 + i) * 0.6; b['w-1'].rotation.z = f; b.w1.rotation.z = -f; }); sun.position.y = 300 + tt * 22; });
      Sound.setMusic('calm'); Sound.setAmbient('wind');
      const look = run.route_uniform ? 'milo_guard' : 'milo';
      D.rig('milo', look, { x: 0, z: 1400 });
      const after = 6.0; // arrival beats take ~6s, then the shared finale
      if (run.route_truck) {
        const tr = D.truck({ label: 'RITA', lights: false });
        D.vkeys(tr, [[0, -60, 3400, { yaw: Math.PI }], [3.2, -60, 300, { yaw: Math.PI, ease: 'out' }]]);
        D.rig('rita', 'rita', { x: -150, z: 300 });
        D.keys('milo', [[0, -60, 3400, 'sit', { hidden: true }], [3.4, 60, 260, 'jump', { y: 260, hidden: false }], [4.0, 140, 60, 'idle', { jump: 120 }]]);
        D.keys('rita', [[0, -60, 3400, 'idle', { hidden: true }], [3.6, -200, 300, 'jump', { y: 200, hidden: false }], [4.2, -170, 90, 'idle', { jump: 100 }], [13, -170, 90, 'idle', { yaw: Math.PI }], [13.4, -170, 60, 'walk', { yaw: Math.PI }], [18, -120, -900, 'walk']]);
        D.say(4.4, 'rita', 'Not bad for a Thursday.', 1.6);
        D.sfx(0.3, 'engine'); D.sfx(3.0, 'honk');
      } else if (run.route_trash) {
        const tr = D.truck({ color: 0x5b8c3a, lights: false });
        D.vkeys(tr, [[0, 60, 3600, { yaw: Math.PI }], [2.6, 60, 400, { yaw: Math.PI }], [3.4, 60, 0, { yaw: Math.PI }], [7, 60, -4000, { yaw: Math.PI, ease: 'in' }]]);
        D.keys('milo', [[0, 60, 3600, 'idle', { hidden: true }], [2.8, 60, 560, 'flail', { y: 280, hidden: false, rot: [0.6, 0] }], [3.5, 140, 180, 'dizzy', { rot: [0, 0] }]]);
        D.expr(2.8, 'milo', 'dizzy'); D.expr(4.6, 'milo', 'n'); D.say(4.0, 'milo', 'Note to self: never again.', 1.6);
        D.sfx(0.3, 'engine'); D.sfx(2.9, 'crash');
      } else if (run.route_uniform) {
        D.keys('milo', [[0, 80, 1400, 'walk'], [3.8, 120, 160, 'salute', { yaw: Math.PI }], [5.0, 120, 160, 'throw', { yaw: Math.PI }]]);
        D.say(3.9, 'milo', 'Gary is officially off duty.', 1.4);
        D.at(5.1, () => { const r = rigs.milo; r.L = Stick.LOOKS.milo; r.faceKey = ''; r.head.children.forEach(m => { if (m.userData.hat) m.visible = false; }); burst('dust', [r.root.position.x + 80, 200, r.root.position.z + 40], 4); });
        D.sfx(5.1, 'whoosh');
      } else {
        D.keys('milo', [[0, 60, 2200, 'run'], [3.4, 120, 160, 'crouch', { yaw: Math.PI * 0.9 }], [5.6, 120, 160, 'idle', { yaw: Math.PI * 0.9 }]]);
        D.say(3.8, 'milo', '*pant* ...I made it.', 1.6);
      }
      // shared finale: look back at the prison, then face the sunrise and celebrate
      const mk = rigs.milo.keys, base = mk.length ? mk[mk.length - 1] : { x: 120, z: 160 };
      mk.push({ t: after + 0.2, x: base.x, z: base.z, anim: 'idle', yaw: 0.55 }, { t: after + 3.2, x: base.x, z: base.z, anim: 'idle', yaw: 0.55 }, { t: after + 3.6, x: base.x, z: base.z, anim: 'idle', yaw: Math.PI });
      mk.push({ t: after + 7.0, x: base.x, z: base.z, anim: 'cheer', yaw: Math.PI }, { t: after + 8.6, x: base.x, z: base.z, anim: 'walk', yaw: Math.PI }, { t: after + 14, x: base.x - 40, z: base.z - 1700, anim: 'walk' });
      D.sfx(after + 0.8, 'siren'); D.expr(after + 0.4, 'milo', 'worried');
      D.expr(after + 3.6, 'milo', 'grin');
      D.say(after + 4.0, 'milo', 'Goodbye, grey soap. Goodbye, grey everything.', 2.6);
      D.sfx(after + 7.0, 'fanfare');
      D.title(after + 9.0, 'JAILBREAK COMPLETE', 'CHAPTER 1 COMPLETE', 4.4);
      const bx = base.x, bz = base.z;
      D.cam([
        { t: 0, p: [700, 200, -600], l: [0, 180, 900], fov: 40 },
        { t: after, p: [520, 200, -260], l: [bx, 190, bz], fov: 38 },
        { t: after, cut: true, p: [bx - 140, 230, bz - 300], l: [2600, 380, 6400], fov: 40 },
        { t: after + 3.3, p: [bx - 170, 240, bz - 340], l: [2600, 400, 6400], fov: 34 },
        { t: after + 3.3, cut: true, p: [bx + 90, 175, bz - 460], l: [bx, 145, bz], fov: 34 },
        { t: after + 6.8, p: [bx + 60, 165, bz - 360], l: [bx, 150, bz], fov: 30 },
        { t: after + 6.8, cut: true, p: [bx + 500, 260, bz + 700], l: [bx, 160, bz - 400], fov: 42 },
        { t: after + 14, p: [bx + 200, 1500, bz + 1800], l: [bx, 100, bz - 2600], fov: 46 },
      ]);
      return { dur: after + 14 };
    },
  };

  return { play, update, skip, release, setQuality, has: n => !!CINE[n],
    get ok() { return ok(); }, get active() { return active; }, get held() { return held; } };
})();
