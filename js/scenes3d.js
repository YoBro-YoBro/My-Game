'use strict';
// 3D environments built procedurally with three.js: geometry, canvas-painted textures, real lights and shadows,
// fog, light shafts, dust, and fake ambient occlusion along every room corner. Units: 2D stage pixels
// (see world3d.js). K.at(x, y, z) converts a 2D screen position at depth z to world space.
const Scenes3D = (() => {
  let T = null;
  const texCache = {};
  const H = (n) => U.hash(n);

  // ---------- canvas textures
  function ctex(key, w, h, paint) {
    if (!texCache[key]) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      paint(cv.getContext('2d'), w, h);
      const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      texCache[key] = t;
    }
    return texCache[key];
  }
  const rep = (tex, rx, ry) => { const t = tex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
  function grain(c, w, h, base, amt = 26, seed = 1) {
    amt *= 0.35; // cartoon look: flat colour, only a hint of texture
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 22; i++) { const v = (H(i * 1.7 + seed) - 0.5) * amt; c.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`; c.fillRect(H(i * 3.1 + seed) * w, H(i * 5.3 + seed) * h, 2, 2); }
    for (let i = 0; i < 5; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${0.03 + H(i + seed) * 0.04})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(H(i * 7 + seed) * w, H(i * 11 + seed) * h); const r = 20 + H(i * 13 + seed) * 70; c.scale(r, r * (0.5 + H(i) * 0.8)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 6.28); c.fill(); c.restore(); }
  }
  const TX = {
    concrete: (base, seed = 3) => ctex('conc' + base + seed, 256, 256, (c, w, h) => { grain(c, w, h, base, 30, seed); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); let x = H(i + seed) * w, y = H(i * 2 + seed) * h; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (H(i * 9 + k) - 0.5) * 40; y += H(i * 5 + k) * 30; c.lineTo(x, y); } c.stroke(); } }),
    blocks: (base, line) => ctex('blk' + base, 256, 256, (c, w, h) => { grain(c, w, h, base, 28, 5); c.strokeStyle = line; c.lineWidth = 3; for (let r = 0; r < 4; r++) { const y = r * 64; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (r % 2) * 64; x <= w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,30,20,0.12)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    bricks: (base, mortar) => ctex('brk' + base, 256, 256, (c, w, h) => { grain(c, w, h, mortar, 20, 7); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { const x = k * 72 + (r % 2) * 36, y = r * 32; c.fillStyle = base; c.fillRect(x + 3, y + 3, 66, 26); c.fillStyle = `rgba(0,0,0,${H(r * 10 + k) * 0.25})`; c.fillRect(x + 3, y + 3, 66, 26); } }),
    tiles: (base, line, n = 4) => ctex('til' + base + n, 256, 256, (c, w, h) => { grain(c, w, h, base, 18, 9); c.strokeStyle = line; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo((i * w) / n, 0); c.lineTo((i * w) / n, h); c.moveTo(0, (i * h) / n); c.lineTo(w, (i * h) / n); c.stroke(); } }),
    planks: (base, dark) => ctex('plk' + base, 256, 256, (c, w, h) => { grain(c, w, h, base, 22, 11); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(0,0,0,${H(i) * 0.18})`; c.fillRect(0, i * 32, w, 32); c.fillStyle = dark; c.fillRect(0, i * 32, w, 2); c.fillRect(((H(i * 3) * w) | 0), i * 32, 2, 32); for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, i * 32 + 4 + k * 5, w, 1); } } }),
    grass: (base) => ctex('grs' + base, 256, 256, (c, w, h) => { grain(c, w, h, base, 40, 13); for (let i = 0; i < 1400; i++) { c.strokeStyle = H(i) > 0.5 ? 'rgba(160,200,110,0.35)' : 'rgba(20,40,10,0.35)'; c.beginPath(); const x = H(i * 2.3) * w, y = H(i * 4.1) * h; c.moveTo(x, y); c.lineTo(x + (H(i) - 0.5) * 6, y - 6); c.stroke(); } }),
    asphalt: () => ctex('asph', 256, 256, (c, w, h) => grain(c, w, h, '#55585e', 40, 17)),
    metal: (base) => ctex('mtl' + base, 256, 256, (c, w, h) => { grain(c, w, h, base, 14, 19); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = 'rgba(0,0,0,0.35)'; for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.beginPath(); c.arc(x, y, 4, 0, 6.28); c.fill(); } }),
    twotone: (top, bot, split) => ctex('two' + top + bot, 256, 256, (c, w, h) => { grain(c, w, h, top, 16, 23); c.fillStyle = bot; c.fillRect(0, h * split, w, h * (1 - split)); grain; c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, h * split - 3, w, 6); }),
    facade: (wall, lit, seed) => ctex('fac' + wall + seed, 128, 256, (c, w, h) => { c.fillStyle = wall; c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 26) for (let x = 8; x < w; x += 30) { const on = H(x * 3 + y * 7 + seed) > 0.55; c.fillStyle = on ? lit : 'rgba(20,24,40,0.85)'; c.fillRect(x, y, 18, 16); } }),
    crate: () => ctex('crate', 128, 128, (c, w, h) => { grain(c, w, h, '#b48a55', 24, 29); c.strokeStyle = '#6b4a22'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.lineWidth = 8; c.beginPath(); c.moveTo(8, 8); c.lineTo(w - 8, h - 8); c.stroke(); }),
    gradient: (stops) => ctex('grad' + stops.join(), 4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    fade: () => ctex('fade', 4, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    beam: () => ctex('beam', 4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
    dot: () => ctex('dot', 64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }),
    cloud: () => ctex('cloud', 256, 128, (c) => { for (let i = 0; i < 9; i++) { const x = 40 + H(i) * 176, y = 60 + (H(i * 3) - 0.5) * 40, r = 28 + H(i * 5) * 30; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); } }),
    sign: (text, bg, fg, w = 256, h = 64, size = 34) => ctex('sign' + text + bg, w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `900 ${size}px ${U.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2); c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 6; c.strokeRect(0, 0, w, h); }),
    art: (seed) => ctex('art' + seed, 128, 128, (c) => { const cols = ['#e3a06a', '#8fb8de', '#9ad08f', '#d36a6a', '#f1d48a', '#6a5aa0']; c.fillStyle = cols[seed % 6]; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { c.fillStyle = cols[(seed + i + 1) % 6]; c.beginPath(); c.arc(H(seed * 9 + i) * 128, H(seed * 7 + i) * 128, 10 + H(i + seed) * 30, 0, 6.28); c.fill(); } }),
  };

  // ---------- materials
  // Toon shading: three flat light bands, like a coloured cartoon drawing. (roughness/metalness are ignored on purpose.)
  let grad = null;
  const gradMap = () => { if (!grad) { grad = new T.DataTexture(new Uint8Array([105, 175, 255]), 3, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true; } return grad; };
  const std = (o = {}) => { const { roughness, metalness, ...rest } = o; return new T.MeshToonMaterial(Object.assign({ gradientMap: gradMap() }, rest)); };
  // Ink: black outlines on the hard edges of every solid object, so 3D sets read as an illustrated cartoon.
  const edgeCache = new Map();
  let inkMat = null;
  function ink(root) {
    inkMat = inkMat || new T.LineBasicMaterial({ color: 0x17161c });
    root.traverse(m => {
      if (!m.isMesh || m.userData.noInk || m.userData.inked) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material, g = m.geometry, p = g.parameters || {};
      if (!mat || mat.transparent || mat.side === T.BackSide || mat.blending === T.AdditiveBlending || (p.width || 0) > 5000 || (p.radius || 0) > 5000) return;
      let e = edgeCache.get(g.uuid); if (!e) { e = new T.EdgesGeometry(g, 28); edgeCache.set(g.uuid, e); }
      const l = new T.LineSegments(e, inkMat); l.raycast = () => {}; m.add(l); m.userData.inked = true;
    });
  }
  const basic = (o) => new T.MeshBasicMaterial(o);

  function kit() {
    const scene = new T.Scene(), front = new T.Scene();
    const K = { scene, front, updates: [], backZ: -700, props: {} };
    K.at = (x, y, z) => World3D.anchor(x, y, z);
    K.add = (o, f) => { (f ? front : scene).add(o); return o; };
    K.mesh = (geo, mat, x, y, z, o = {}) => {
      const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
      m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; if (o.parent) o.parent.add(m); else K.add(m, o.front); return m;
    };
    K.box = (w, h, d, mat, x, y, z, o) => K.mesh(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, o);
    K.cyl = (r1, r2, h, mat, x, y, z, o = {}) => K.mesh(new T.CylinderGeometry(r1, r2, h, o.seg || 20), mat, x, y + h / 2, z, o);
    K.ball = (r, mat, x, y, z, o) => K.mesh(new T.SphereGeometry(r, 20, 14), mat, x, y, z, o);
    K.plane = (w, h, mat, x, y, z, o) => K.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, Object.assign({ cast: false }, o));
    K.rod = (a, b, r, mat, o = {}) => { // cylinder between two points
      const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B);
      const m = K.mesh(new T.CylinderGeometry(r, r, len, o.seg || 10), mat, 0, 0, 0, o);
      m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m;
    };
    // Room shell with textures sized to the world and dark gradient strips in every corner (fake AO).
    K.room = (o) => {
      const { x0, x1, z0, z1, h } = o, w = x1 - x0, d = z1 - z0, ts = o.ts || 260;
      const m = (mat, rx, ry) => { const c = mat.clone(); if (c.map) { c.map = rep(c.map, rx, ry); } return c; };
      K.plane(w, d, m(o.floor, w / ts, d / ts), x0 + w / 2, 0, z0 + d / 2, { rx: -Math.PI / 2 });
      if (o.ceil) K.plane(w, d, m(o.ceil, w / ts, d / ts), x0 + w / 2, h, z0 + d / 2, { rx: Math.PI / 2 });
      if (o.back !== false) K.plane(w, h, m(o.back || o.wall, w / ts, h / ts), x0 + w / 2, h / 2, z0, {});
      if (o.left !== false) K.plane(d, h, m(o.wall, d / ts, h / ts), x0, h / 2, z0 + d / 2, { ry: Math.PI / 2 });
      if (o.right !== false) K.plane(d, h, m(o.wall, d / ts, h / ts), x1, h / 2, z0 + d / 2, { ry: -Math.PI / 2 });
      const ao = basic({ map: TX.fade(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const strip = (W, x, y, z, rx, ry, rz) => { const p = K.plane(W, 90, ao, x, y, z, { rx, ry, rz, recv: false }); p.renderOrder = 1; };
      // floor edges
      strip(w, x0 + w / 2, 0.6, z0 + 45, -Math.PI / 2, 0, 0);
      if (o.left !== false) strip(d, x0 + 45, 0.6, z0 + d / 2, -Math.PI / 2, 0, -Math.PI / 2);
      if (o.right !== false) strip(d, x1 - 45, 0.6, z0 + d / 2, -Math.PI / 2, 0, Math.PI / 2);
      // wall bottoms and wall corners
      if (o.back !== false) strip(w, x0 + w / 2, 45, z0 + 0.6, 0, 0, Math.PI);
      if (o.ceil) { if (o.back !== false) strip(w, x0 + w / 2, h - 45, z0 + 0.6, 0, 0, 0); strip(w, x0 + w / 2, h - 0.6, z0 + 45, Math.PI / 2, 0, Math.PI); }
      if (o.left !== false) { strip(d, x0 + 0.6, 45, z0 + d / 2, 0, Math.PI / 2, Math.PI); if (o.back !== false) { const p = K.plane(90, h, ao, x0 + 45, h / 2, z0 + 0.6, { rz: Math.PI / 2, recv: false }); p.renderOrder = 1; } }
      if (o.right !== false) { strip(d, x1 - 0.6, 45, z0 + d / 2, 0, -Math.PI / 2, Math.PI); if (o.back !== false) { const p = K.plane(90, h, ao, x1 - 45, h / 2, z0 + 0.6, { rz: -Math.PI / 2, recv: false }); p.renderOrder = 1; } }
    };
    // A wall plane at depth z with a rectangular opening (for windows and doorways).
    K.wallHole = (z, x0, x1, h, hole, mat, ts = 260) => {
      const parts = [[x0, hole.x0, 0, h], [hole.x1, x1, 0, h], [hole.x0, hole.x1, 0, hole.y0], [hole.x0, hole.x1, hole.y1, h]];
      for (const [a, b, c, d] of parts) if (b > a && d > c) { const m = mat.clone(); if (m.map) m.map = rep(m.map, (b - a) / ts, (d - c) / ts); K.plane(b - a, d - c, m, (a + b) / 2, (c + d) / 2, z, {}); }
    };
    // lights go in both scenes so the front layer is lit the same way
    K.light = (l, shadow, size = 1600) => {
      if (shadow && l.shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 1.5; if (l.shadow.camera.isOrthographicCamera) Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 9000 }); else { l.shadow.camera.near = 10; l.shadow.camera.far = 6000; } }
      scene.add(l); const f = l.clone(); f.castShadow = false; front.add(f);
      if (l.target) { scene.add(l.target); const ft = l.target.clone(); f.target = ft; front.add(ft); }
      return l;
    };
    K.hemi = (sky, ground, i) => K.light(new T.HemisphereLight(sky, ground, i));
    K.dir = (col, i, pos, tgt, shadow = true, size) => { const l = new T.DirectionalLight(col, i); l.position.set(...pos); l.target.position.set(...tgt); return K.light(l, shadow, size); };
    K.point = (col, i, pos, dist, shadow = false) => { const l = new T.PointLight(col, i, dist, 1); l.position.set(...pos); return K.light(l, shadow); };
    K.spot = (col, i, pos, tgt, angle, pen, dist, shadow = true) => { const l = new T.SpotLight(col, i, dist, angle, pen, 1); l.position.set(...pos); l.target.position.set(...tgt); return K.light(l, shadow); };
    K.fog = (col, density) => { scene.fog = new T.FogExp2(col, density); front.fog = scene.fog; };
    // Volumetric-looking light cone between two points (additive, fades with distance from the source).
    K.shaft = (a, b, r0, r1, col, alpha, o = {}) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B);
      const mat = basic({ color: col, map: TX.beam(), transparent: true, opacity: alpha, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
      const m = new T.Mesh(new T.CylinderGeometry(r0, r1, len, 32, 1, true), mat);
      m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), B.clone().sub(A).normalize());
      K.add(m, o.front); return m;
    };
    // Drifting dust motes inside a box.
    K.motes = (bx, n, col, size = 4, op = 0.6) => {
      const g = new T.BufferGeometry(), pos = new Float32Array(n * 3), base = [];
      for (let i = 0; i < n; i++) base.push([bx[0] + H(i * 1.3) * (bx[1] - bx[0]), bx[2] + H(i * 2.7) * (bx[3] - bx[2]), bx[4] + H(i * 3.9) * (bx[5] - bx[4])]);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const p = new T.Points(g, new T.PointsMaterial({ color: col, size, map: TX.dot(), transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      K.add(p);
      K.updates.push(t => { for (let i = 0; i < n; i++) { const b = base[i], hgt = bx[3] - bx[2]; pos[i * 3] = b[0] + Math.sin(t * 0.3 + i) * 18; pos[i * 3 + 1] = bx[2] + ((b[1] - bx[2] - t * (6 + (i % 5) * 3)) % hgt + hgt) % hgt; pos[i * 3 + 2] = b[2] + Math.cos(t * 0.25 + i) * 18; } g.attributes.position.needsUpdate = true; });
      return p;
    };
    K.sky = (stops, o = {}) => {
      const m = new T.Mesh(new T.SphereGeometry(20000, 32, 16), basic({ map: TX.gradient(stops), side: T.BackSide, fog: false, depthWrite: false }));
      m.position.set(640, 0, 0); scene.add(m);
      if (o.stars) { const n = o.stars, g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = H(i) * 6.28, e = 0.08 + H(i * 3) * 1.3; p[i * 3] = 640 + Math.cos(a) * Math.cos(e) * 18000; p[i * 3 + 1] = Math.sin(e) * 18000; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 18000; } g.setAttribute('position', new T.BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }))); }
      return m;
    };
    K.disc = (col, r, pos, glow = 2.6) => { const s = new T.Sprite(new T.SpriteMaterial({ map: TX.dot(), color: col, fog: false, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(r * glow, r * glow, 1); s.position.set(...pos); scene.add(s); const d = new T.Mesh(new T.CircleGeometry(r, 40), basic({ color: col, fog: false })); d.position.set(...pos); d.lookAt(640, 240, 772); scene.add(d); return d; };
    K.clouds = (n, area, o = {}) => { // drifting cloud billboards; o.speed > 0 simulates flying past
      const list = [];
      for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: TX.cloud(), color: o.tint || 0xffffff, transparent: true, opacity: o.opacity ?? 0.9, depthWrite: false, fog: o.fog ?? true })); const sc = (o.size || 900) * (0.6 + H(i * 5) * 0.8); s.scale.set(sc, sc * 0.5, 1); s.position.set(area[0] + H(i * 2) * (area[1] - area[0]), area[2] + H(i * 3) * (area[3] - area[2]), area[4] + H(i * 4) * (area[5] - area[4])); scene.add(s); list.push(s); }
      K.updates.push((t, dt) => { for (const s of list) { s.position.x += (o.speed || 12) * dt; if (s.position.x > area[1]) s.position.x = area[0]; } });
    };
    K.city = (n, z0, z1, yBase, hMin, hMax, wall, lit, xr = [-4000, 5300]) => {
      for (let i = 0; i < n; i++) { const w = 220 + H(i * 3) * 380, d = 220 + H(i * 5) * 300, h = hMin + H(i * 7) * (hMax - hMin); const mat = std({ map: rep(TX.facade(wall, lit, i % 4), w / 120, h / 240), roughness: 0.9, emissive: 0xffffff, emissiveIntensity: 0.0 }); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.35; K.box(w, h, d, mat, xr[0] + H(i * 11) * (xr[1] - xr[0]), yBase, z0 + H(i * 13) * (z1 - z0), { cast: false, recv: false }); }
    };
    K.alarmLight = new T.PointLight(0xff2a1a, 0, 2600, 1); K.alarmLight.position.set(640, 560, -100); scene.add(K.alarmLight);
    K.alarmLightF = K.alarmLight.clone(); front.add(K.alarmLightF);
    return K;
  }

  // ---------- reusable set pieces
  const MAT = {};
  function mats() {
    if (MAT.ink) return MAT;
    Object.assign(MAT, {
      ink: std({ color: 0x1c1c22, roughness: 0.5, metalness: 0.6 }), steel: std({ color: 0x8a939b, roughness: 0.4, metalness: 0.7 }),
      white: std({ color: 0xf2f2ee, roughness: 0.25 }), mattress: std({ color: 0x9aa9b8, roughness: 0.95 }), pillow: std({ color: 0xf4f1e6, roughness: 1 }),
      wood: std({ map: TX.planks('#8a6237', '#4a3016'), roughness: 0.7 }), crate: std({ map: TX.crate(), roughness: 0.85 }),
      glowWarm: basic({ color: 0xfff1c8 }), glowCool: basic({ color: 0xeaf6ff }), glowRed: basic({ color: 0xff3a2a }), glowGreen: basic({ color: 0x5fe0b0 }),
    });
    return MAT;
  }
  function bulb(K, x, y, z, col = 0xffdca0, i = 1.0, shadow = true) {
    const M = mats(); const cord = K.rod([x, y + 140, z], [x, y + 12, z], 1.2, M.ink, { cast: false });
    const g = K.ball(11, M.glowWarm, x, y, z, { cast: false }); K.cyl(9, 12, 14, M.ink, x, y + 6, z, { cast: false });
    const l = K.point(col, i, [x, y - 16, z], 1500, shadow);
    K.updates.push(t => { const a = Math.sin(t * 1.3) * 0.06; for (const o of [g, l]) o.position.x = x + Math.sin(a) * 130; cord.rotation.z = -a; cord.position.x = x + Math.sin(a) * 65; });
    return l;
  }
  function tube(K, x, y, z, len = 180, i = 0.55) { const M = mats(); K.box(len + 20, 10, 34, M.steel, x, y - 4, z, { cast: false }); K.box(len, 6, 24, M.glowCool, x, y - 9, z, { cast: false }); const l = K.point(0xe6f4ff, i, [x, y - 30, z], 1300); K.updates.push(t => { l.intensity = U.hash(Math.floor(t * 14) + x) > 0.975 ? i * 0.2 : i; }); return l; }
  function columns(K, x0, x1, n, z, h, r, mat) { for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / (n - 1); K.cyl(r, r * 1.08, h, mat, x, 0, z); K.box(r * 2.6, 16, r * 2.6, mat, x, 0, z); K.box(r * 2.6, 18, r * 2.6, mat, x, h - 18, z); } }
  function pediment(K, cx, y, z, w, h, d, mat) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); K.mesh(g, mat, cx, y, z - d / 2, {}); }
  function temple(K, o) { // classical building front with real volume: steps, columns, entablature, pediment, doors
    const M = mats(), stone = std({ map: rep(TX.concrete(o.stone || '#e2dac6', 31), 4, 4), roughness: 0.8 });
    const z = o.z, w = o.w, cx = 640, h = o.h;
    K.box(w, h, 700, stone, cx, 0, z - 380);
    for (let i = 0; i < 3; i++) K.box(w + 120 - i * 40, 16, 140 - i * 40, stone, cx, i * 16, z + 30 - i * 20);
    columns(K, cx - w / 2 + 60, cx + w / 2 - 60, o.cols || 6, z - 10, h - 60, 26, stone);
    K.box(w + 40, 60, 160, stone, cx, h - 60, z - 60);
    pediment(K, cx, h, z - 60, w + 40, 150, 150, stone);
    K.box(170, 210, 20, std({ color: o.door || 0x4b3426, roughness: 0.6 }), cx, 48, z - 60);
    if (o.sign) { const s = K.plane(420, 52, basic({ map: TX.sign(o.sign, o.signBg || '#d8cfb6', o.signFg || '#3a2f1a', 512, 64, 30) }), cx, h - 30, z + 22, {}); s.renderOrder = 2; }
    return stone;
  }
  function rooftop(K, o) {
    const M = mats(), conc = std({ map: rep(TX.concrete(o.roof || '#5a5d6a', 41), 10, 6), roughness: 0.9 });
    K.box(3600, 40, 1700, conc, 640, -40, 100);
    K.box(3600, 70, 40, conc, 640, 0, -620);
    K.box(130, 90, 110, std({ color: 0x777b88, roughness: 0.6, metalness: 0.4 }), 165, 0, -200); for (let i = 0; i < 4; i++) K.box(110, 4, 4, M.ink, 165, 20 + i * 18, -144, { cast: false });
    K.box(150, 120, 120, std({ color: 0x5b5f6c, roughness: 0.7 }), 970, 0, -260);
    const tankX = 1280, tankZ = -460; for (const [dx, dz] of [[-60, -60], [60, -60], [-60, 60], [60, 60]]) K.rod([tankX + dx, 0, tankZ + dz], [tankX + dx * 0.7, 300, tankZ + dz * 0.7], 6, M.ink);
    K.cyl(90, 90, 200, M.wood, tankX, 300, tankZ); K.mesh(new T.ConeGeometry(100, 70, 20), M.wood, tankX, 535, tankZ, {});
    K.rod([1150, 0, -520], [1150, 760, -520], 4, M.ink); const blink = K.ball(7, M.glowRed, 1150, 760, -520, { cast: false });
    K.updates.push(t => { blink.visible = (t * 1.2) % 1 < 0.5; });
    K.rod([200, 560, -300], [1100, 560, -300], 7, std({ color: 0x777b88, metalness: 0.5, roughness: 0.4 }));
  }

  // ---------- scenes
  const SCENES = {
    cell: K => {
      const M = mats(); K.backZ = -700;
      const blocks = std({ map: TX.blocks('#a3b0ab', 'rgba(40,52,50,0.5)'), roughness: 0.9 });
      const floor = std({ map: TX.tiles('#7d847e', 'rgba(30,35,32,0.45)', 2), roughness: 0.55, metalness: 0.05 });
      const ceil = std({ map: TX.concrete('#4d585c', 1), roughness: 1 });
      K.room({ x0: -60, x1: 900, z0: -700, z1: 900, h: 640, wall: blocks, floor, ceil, back: false, right: false });
      // back wall with a barred window
      const win = { x0: 490, x1: 715, y0: 465, y1: 600 };
      K.wallHole(-700, -60, 900, 640, win, blocks);
      for (const [x0, x1, y0, y1, ax] of [[win.x0, win.x0 + 1, win.y0, win.y1, 1], [win.x1 - 1, win.x1, win.y0, win.y1, -1]]) K.box(2, win.y1 - win.y0, 46, blocks, x0, win.y0, -723);
      K.box(win.x1 - win.x0, 2, 46, blocks, (win.x0 + win.x1) / 2, win.y0, -723); K.box(win.x1 - win.x0, 2, 46, blocks, (win.x0 + win.x1) / 2, win.y1, -723);
      K.box(win.x1 - win.x0 + 30, 14, 40, std({ color: 0x5d6668, roughness: 0.6 }), (win.x0 + win.x1) / 2, win.y0 - 14, -690);
      for (let i = 1; i < 4; i++) K.cyl(7, 7, win.y1 - win.y0, M.ink, win.x0 + ((win.x1 - win.x0) * i) / 4, win.y0, -725);
      K.plane(800, 500, basic({ map: TX.gradient(['#7cb8e6', '#d8efff']), fog: false }), 600, 560, -900, {});
      K.spot(0xdcecff, 1.9, [760, 1300, -1500], [420, 0, -40], 0.32, 0.5, 4200, true);
      K.shaft([602, 532, -730], [430, 0, -40], 95, 230, 0xfff4d8, 0.17);
      K.motes([330, 640, 20, 520, -600, -20], 70, 0xfff6dc, 5, 0.5);
      // room details
      K.rod([-60, 585, -560], [900, 585, -560], 9, std({ color: 0x6d7579, roughness: 0.4, metalness: 0.6 }));
      const sinkP = K.at(390, 405, -690); K.box(120, 34, 70, M.white, sinkP.x, sinkP.y, -665); K.box(18, sinkP.y, 18, M.white, sinkP.x, 0, -675); K.rod([sinkP.x, sinkP.y + 34, -690], [sinkP.x, sinkP.y + 60, -672], 4, M.steel);
      const pst = K.at(430, 230, -698); const doodle = ctex('doodle', 128, 96, c => { c.fillStyle = '#f2ecdb'; c.fillRect(0, 0, 128, 96); c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(36, 64, 16, 0, 6.28); c.moveTo(108, 64); c.arc(92, 64, 16, 0, 6.28); c.moveTo(36, 64); c.lineTo(62, 36); c.lineTo(92, 64); c.moveTo(62, 36); c.lineTo(52, 28); c.stroke(); });
      K.plane(170, 128, std({ map: doodle, roughness: 1 }), pst.x, pst.y, -697, { rz: -0.06 });
      const tally = ctex('tally', 128, 64, c => { c.strokeStyle = '#222'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20 + i * 16, 12); c.lineTo(20 + i * 16, 52); c.stroke(); } c.beginPath(); c.moveTo(10, 46); c.lineTo(88, 18); c.stroke(); c.fillStyle = '#222'; c.font = 'bold 18px sans-serif'; c.fillText('DAY', 92, 40); });
      const tp = K.at(310, 300, -698); K.plane(150, 75, basic({ map: tally, transparent: true }), tp.x, tp.y, -697, {});
      K.box(14, 10, 220, M.wood, -50, 330, -420); for (let i = 0; i < 5; i++) K.box(12, 36 + (i % 3) * 8, 26, std({ color: [0xa4472f, 0x3f6e8a, 0xc9a227, 0x5a7d4a, 0x8a4a8a][i] }), -46, 340, -500 + i * 30);
      K.mesh(new T.CylinderGeometry(34, 34, 2, 24), std({ color: 0x2c302e, roughness: 0.4, metalness: 0.6 }), 420, 1, 70, {});
      // corridor beyond the bars
      const cblocks = std({ map: TX.blocks('#6f7a76', 'rgba(20,25,24,0.55)'), roughness: 0.9 });
      K.room({ x0: 900, x1: 1560, z0: -700, z1: 900, h: 640, wall: cblocks, floor, ceil, left: false });
      bulb(K, 330, 520, -170, 0xffd9a0, 0.85, true);
      K.point(0xffe2b0, 0.55, [1230, 560, -260], 1400);
      K.hemi(0x9fb4c8, 0x2a2825, 0.6);
      K.fog(0x1b232b, 0.00018);
      // foreground: a stool close to the camera
      K.cyl(40, 34, 8, M.wood, 140, 92, 200, { front: true }); for (const [dx, dz] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) K.rod([140 + dx, 0, 200 + dz], [140 + dx * 0.7, 92, 200 + dz * 0.7], 4, M.ink, { front: true });
    },
    yard: K => {
      const M = mats(); K.backZ = -260;
      K.sky(['#060b1e', '#121d40', '#2c3c6c'], { stars: 900 });
      K.disc(0xfff6d6, 220, [5200, 4200, -15000]);
      K.mesh(new T.PlaneGeometry(14000, 14000), std({ map: rep(TX.grass('#3f5530'), 40, 40), roughness: 1 }), 640, 0, -3000, { rx: -Math.PI / 2, cast: false });
      const brick = std({ map: rep(TX.bricks('#8a7e6c', '#5e564b'), 1, 1), roughness: 0.95 });
      const wall = K.box(4200, 420, 70, brick, 640, 0, -300); wall.material = brick.clone(); wall.material.map = rep(TX.bricks('#8a7e6c', '#5e564b'), 16, 2);
      for (let x = -1400; x < 2700; x += 52) K.mesh(new T.TorusGeometry(19, 2.2, 6, 16), M.steel, x, 440, -300, { ry: Math.PI / 2, cast: false });
      for (let x = -1400; x < 2700; x += 400) K.box(14, 50, 14, M.ink, x, 420, -300, { cast: false });
      const tw = K.at(98, 600, -330).x;
      K.box(130, 620, 130, std({ map: rep(TX.bricks('#7a6e5c', '#4e463b'), 1, 4), roughness: 0.95 }), tw, 0, -360);
      K.box(200, 120, 200, std({ color: 0x6d6458, roughness: 0.8 }), tw, 620, -360); K.box(240, 22, 240, std({ color: 0x3f3932 }), tw, 740, -360);
      K.box(120, 50, 4, M.glowWarm, tw, 660, -258, { cast: false }); K.point(0xffe08a, 0.6, [tw, 680, -230], 900);
      for (let i = 0; i < 60; i++) { const x = -3000 + H(i * 3) * 7000, z = -1600 - H(i * 5) * 3000, h = 160 + H(i) * 260; K.mesh(new T.ConeGeometry(h * 0.3, h, 7), std({ color: 0x14203a, roughness: 1 }), x, h / 2, z, { cast: false }); }
      K.box(120, 60, 120, std({ color: 0x6a4a2a, roughness: 0.9 }), -10, 0, -180); K.cyl(40, 40, 90, std({ color: 0x5a6a7a, roughness: 0.5, metalness: 0.4 }), 1250, 0, -200);
      K.dir(0xaabfff, 1.35, [2600, 2600, 1600], [640, 0, -200], true, 1600);
      K.hemi(0x5a6aa0, 0x1a2014, 0.95);
      K.fog(0x1c2644, 0.00012);
      K.point(0xffe08a, 0.5, [640, 380, -150], 1400);
      K.clouds(10, [-2500, 3800, 0, 140, -1200, 300], { size: 900, speed: 14, opacity: 0.16, tint: 0xbfd0ff });
      blurFence(K);
    },
    hall: K => {
      const M = mats(); K.backZ = -450;
      const wall = std({ map: TX.twotone('#d8dcd2', '#7f9aac', 0.55), roughness: 0.8 });
      const floor = std({ map: TX.tiles('#a39c88', 'rgba(60,55,40,0.4)', 2), roughness: 0.28, metalness: 0.1 });
      const ceil = std({ map: TX.concrete('#6a7680', 43), roughness: 1 });
      K.room({ x0: -120, x1: 1450, z0: -450, z1: 900, h: 620, wall, floor, ceil, back: false });
      const op = { x0: K.at(830, 0, -450).x, x1: K.at(1010, 0, -450).x, y0: 0, y1: K.at(0, 270, -450).y };
      K.wallHole(-450, -120, 1450, 620, op, wall);
      // the long side corridor disappearing into the distance
      const cw = op.x1 - op.x0;
      K.room({ x0: op.x0, x1: op.x1, z0: -3600, z1: -450, h: op.y1, wall, floor, ceil });
      for (let z = -700, k = 0; z > -3500; z -= 420, k++) { tube(K, (op.x0 + op.x1) / 2, op.y1, z, 120, 0.42); for (const side of [op.x0 + 4, op.x1 - 4]) K.box(6, 200, 110, std({ color: 0x76838c, roughness: 0.5, metalness: 0.4 }), side, 0, z - 160); }
      K.plane(cw * 0.5, 40, basic({ map: TX.sign('EXIT', '#0f5a2e', '#bfffd6', 128, 40, 26) }), (op.x0 + op.x1) / 2, op.y1 - 50, -3590, {});
      for (const x2 of [340, 530]) { const p = K.at(x2, 470, -450); const dw = 120 / 0.63, dh = 200 / 0.63; K.box(dw, dh, 18, std({ map: rep(TX.metal('#76838c'), 1, 2), roughness: 0.45, metalness: 0.55 }), p.x, 0, -446); K.box(dw * 0.45, 30 / 0.63, 6, M.ink, p.x, dh * 0.72, -436); for (let i = 0; i < 4; i++) K.cyl(3, 3, 30 / 0.63, M.steel, p.x - dw * 0.18 + i * dw * 0.12, dh * 0.72, -432); }
      const sg = K.at(820, 230, -450); K.plane(330, 76, basic({ map: TX.sign('BLOCK C', '#c9ced0', '#3d4b55', 256, 60, 40), transparent: true }), sg.x, sg.y, -449, {});
      const ns = K.at(775, 320, -450); K.plane(235, 62, basic({ map: TX.sign('NO RUNNING', '#ffffff', '#c0392b', 256, 64, 30) }), ns.x, ns.y, -449, {});
      const ck = K.at(950, 200, -450); K.cyl(40, 40, 10, M.white, ck.x, ck.y, -446, { rx: Math.PI / 2 });
      for (const [x, z] of [[380, -200], [760, -200], [380, 100], [760, 100]]) tube(K, x, 620, z, 200, 0.42);
      K.hemi(0xcfe0e8, 0x3a3428, 0.5);
      K.fog(0x2a3236, 0.00012);
      K.box(70, 620, 70, std({ color: 0x2a3036, roughness: 0.7 }), -10, 0, 260, { front: true });
    },
    title: K => { K.backZ = -600; K.sky(['#14103a', '#4b2f6e', '#e07a5f', '#f6be7f']); K.disc(0xffd98a, 260, [2200, 400, -15000], 4); rooftop(K, { roof: '#3a3348' }); K.city(70, -1200, -8000, -1600, 900, 3800, '#3a2c50', 'rgba(255,214,140,0.9)'); K.dir(0xffb27a, 0.9, [3000, 900, -3000], [640, 0, 0], true, 1800); K.hemi(0x8a6aa8, 0x1e1a27, 0.6); K.fog(0x6a4a78, 0.00011); },
    roof: K => { K.backZ = -600; K.sky(['#070c24', '#1f2654', '#4a3f76'], { stars: 900 }); K.disc(0xf4f2ff, 160, [-4800, 4200, -15000]); rooftop(K, {}); K.city(80, -1200, -9000, -1600, 900, 4200, '#1c2142', 'rgba(255,214,120,0.95)'); K.dir(0xa8b4ff, 0.55, [-2600, 2600, -2000], [640, 0, 0], true, 1800); K.hemi(0x3a4378, 0x10111c, 0.55); K.fog(0x161a38, 0.0001); K.clouds(8, [-3000, 4000, 900, 1800, -3000, -800], { size: 1400, speed: 10, opacity: 0.25, tint: 0xaab4e0 }); },
    museum_ext: K => {
      const M = mats(); K.backZ = -420;
      K.sky(['#060c26', '#1b2552', '#423f74'], { stars: 700 });
      K.mesh(new T.PlaneGeometry(9000, 9000), std({ map: rep(TX.tiles('#4a4f5c', 'rgba(0,0,0,0.35)', 4), 30, 30), roughness: 0.4, metalness: 0.1 }), 640, 0, -2000, { rx: -Math.PI / 2, cast: false });
      temple(K, { z: -420, w: 900, h: 470, cols: 6, sign: 'PEMBERTON MUSEUM' });
      K.city(50, -1600, -7000, 0, 700, 2600, '#141a36', 'rgba(255,220,130,0.9)');
      for (const x of [60, 1220]) { K.rod([x, 0, -60], [x, 260, -60], 6, M.ink); K.ball(18, M.glowWarm, x, 268, -60, { cast: false }); K.point(0xffe6a0, 0.8, [x, 250, -60], 900); }
      K.spot(0xfff0d0, 1.2, [640, 60, 400], [640, 300, -420], 0.6, 0.6, 2400, true);
      K.dir(0x8fa0ff, 0.45, [-2000, 2400, 1200], [640, 0, -300], true, 1600);
      K.hemi(0x2a3466, 0x0c0e16, 0.5); K.fog(0x101530, 0.00014);
    },
    bank_ext: K => {
      const M = mats(); K.backZ = -440;
      K.sky(['#5aa6e6', '#a9d6f8', '#eef8ff']); K.disc(0xfffbe8, 300, [-6000, 7000, -14000], 3);
      K.mesh(new T.PlaneGeometry(9000, 9000), std({ map: rep(TX.asphalt(), 30, 30), roughness: 0.85 }), 640, 0, -2000, { rx: -Math.PI / 2, cast: false });
      K.box(4000, 10, 380, std({ map: rep(TX.tiles('#b9b9b4', 'rgba(0,0,0,0.25)', 2), 16, 2), roughness: 0.7 }), 640, 0, -300);
      for (let x = -1600; x < 3000; x += 200) K.box(110, 3, 18, basic({ color: 0xf4f4f4 }), x, 0.5, 60, { cast: false });
      temple(K, { z: -440, w: 900, h: 470, cols: 7, sign: 'IRONCLAD SAVINGS & LOAN', stone: '#ece6d8', door: 0x34465a, signBg: '#e6e1d2', signFg: '#25365a' });
      K.city(50, -1700, -7000, 0, 900, 3000, '#9aa8bc', 'rgba(220,235,255,0.9)');
      for (const x of [-140, 1420]) { K.cyl(20, 26, 160, std({ color: 0x5a4030 }), x, 0, -120); K.ball(110, std({ color: 0x3f7a3a, roughness: 1 }), x, 230, -120); }
      K.dir(0xfff2dc, 1.15, [-2200, 3000, 1600], [640, 0, -300], true, 1800);
      K.hemi(0xbfdcff, 0x6a6a60, 0.6); K.fog(0xcfe4f8, 0.00007);
      K.clouds(12, [-4000, 5000, 1800, 3200, -9000, -3000], { size: 2200, speed: 8, opacity: 0.85, fog: false });
    },
    gallery: K => {
      const M = mats(); K.backZ = -560;
      const wall = std({ map: TX.concrete('#efe4cd', 51), roughness: 0.95 }), floor = std({ map: TX.planks('#b98b58', '#5e3e1c'), roughness: 0.32, metalness: 0.05 });
      K.room({ x0: -160, x1: 1440, z0: -560, z1: 900, h: 700, wall, floor, ceil: std({ map: TX.concrete('#8a7a62', 53) }), ts: 300 });
      K.box(1600, 60, 4, std({ color: 0x7c3b3b, roughness: 0.9 }), 640, 0, -556, { cast: false });
      K.box(600, 1, 1400, std({ color: 0x8a1c1c, roughness: 1 }), 640, 0.5, 100, { cast: false });
      const frames = [[315, 250, 170, 140, 1], [525, 245, 130, 170, 2], [995, 250, 150, 140, 3]];
      for (const [x2, y2, w2, h2, s] of frames) { const p = K.at(x2, y2, -556), k = 1.4; K.box(w2 * k + 30, h2 * k + 30, 14, std({ color: 0xb4832f, roughness: 0.35, metalness: 0.6 }), p.x, p.y - (h2 * k) / 2 - 15, -552); K.plane(w2 * k, h2 * k, std({ map: TX.art(s), roughness: 0.9 }), p.x, p.y, -544, {}); K.spot(0xffe8c0, 0.9, [p.x, 640, -380], [p.x, p.y, -556], 0.42, 0.6, 1400, false); }
      K.plane(380, 380, M.glowCool, 640, 699, -160, { rx: Math.PI / 2 }); K.shaft([640, 700, -160], [640, 0, 40], 180, 320, 0xfff6e0, 0.14); K.motes([440, 840, 0, 680, -300, 120], 60, 0xfff6dc, 5, 0.45);
      K.spot(0xfff6e0, 1.0, [640, 1400, -300], [640, 0, 40], 0.45, 0.6, 3000, true);
      K.box(220, 44, 70, M.wood, 120, 0, -240); K.hemi(0xfff0d8, 0x4a3420, 0.55); K.fog(0x3a2e22, 0.0001);
      K.box(60, 700, 60, std({ color: 0x3a2a1a, roughness: 0.6 }), 1340, 0, 240, { front: true });
    },
    deck: K => {
      const M = mats(); K.backZ = -200;
      K.sky(['#3f8fd2', '#9fd1f2', '#eaf7ff']); K.disc(0xfffbe8, 300, [-5000, 6500, -14000], 3);
      K.mesh(new T.PlaneGeometry(40000, 40000), std({ color: 0x5f8a4a, roughness: 1 }), 640, -5000, -6000, { rx: -Math.PI / 2, cast: false });
      K.box(3400, 40, 1300, std({ map: rep(TX.planks('#a56f3c', '#4a2a10'), 12, 5), roughness: 0.75 }), 640, -40, 300);
      for (let x = -1000; x < 2400; x += 110) K.box(12, 96, 12, std({ color: 0x6b4420 }), x, 0, -210); K.box(3400, 12, 18, std({ color: 0x7a4f26 }), 640, 96, -210);
      K.cyl(18, 22, 1600, M.wood, 640, 0, -330);
      const sail = new T.Shape(); sail.moveTo(0, 0); sail.lineTo(440, 220); sail.lineTo(0, 560); sail.lineTo(0, 0);
      K.mesh(new T.ShapeGeometry(sail), std({ color: 0xf6efdc, side: T.DoubleSide, roughness: 1 }), 660, 760, -330, {});
      for (const x of [-200, 1480]) K.rod([640, 1500, -330], [x, 96, -210], 2, M.ink, { cast: false });
      K.clouds(30, [-6000, 7000, -2600, 1400, -9000, -900], { size: 1600, speed: 160, opacity: 0.95 });
      K.dir(0xfff2dc, 1.2, [-1800, 3200, 1200], [640, 0, -100], true, 1800); K.hemi(0xcfe8ff, 0x6a5a40, 0.65); K.fog(0xcfe8ff, 0.00004);
      K.rod([-200, 900, 300], [300, 1500, 300], 5, M.ink, { front: true });
    },
    cargo: K => {
      const M = mats(); K.backZ = -560;
      const planks = std({ map: TX.planks('#8a6844', '#3a2616'), roughness: 0.85 });
      K.room({ x0: -160, x1: 1440, z0: -560, z1: 900, h: 640, wall: planks, floor: std({ map: TX.planks('#6b4a2a', '#2f1d0c'), roughness: 0.8 }), ceil: planks, ts: 240 });
      for (const x2 of [300, 1000]) { const p = K.at(x2, 200, -556); K.mesh(new T.TorusGeometry(70, 12, 10, 28), std({ color: 0xb08a40, metalness: 0.8, roughness: 0.3 }), p.x, p.y, -552, {}); K.mesh(new T.CircleGeometry(62, 28), basic({ color: 0xcfe8ff }), p.x, p.y, -553, { cast: false }); }
      const dp = K.at(965, 480, -556); K.box(240, 330, 16, std({ color: 0x3a2614, roughness: 0.7 }), dp.x, 0, -550); K.plane(220, 40, basic({ map: TX.sign('CREW ONLY', '#3a2614', '#ffe9b0', 256, 48, 30) }), dp.x, 360, -540, {});
      for (const [x, z, s] of [[-60, -380, 140], [-60, -240, 120], [80, -420, 110], [1340, -300, 150], [1240, -420, 120], [1340, -300 + 0, 150]]) K.box(s, s, s, M.crate, x, 0, z);
      K.box(110, 110, 110, M.crate, -60, 140, -380);
      bulb(K, 640, 520, -260, 0xffb86a, 0.9, true);
      K.rod([-160, 600, -100], [1440, 600, -100], 10, std({ color: 0x7a6a50, metalness: 0.5, roughness: 0.5 }));
      K.hemi(0xa88a60, 0x2a1a0c, 0.45); K.fog(0x24160a, 0.00018);
      K.box(220, 220, 220, M.crate, -40, 0, 260, { front: true });
    },
    bridge: K => {
      const M = mats(); K.backZ = -520;
      K.sky(['#4a9ae0', '#bfe3ff']); K.clouds(24, [-5000, 6000, -800, 1600, -7000, -1400], { size: 1400, speed: 140, opacity: 0.95 });
      const wood = std({ map: TX.planks('#7a5838', '#3a2412'), roughness: 0.75 });
      K.room({ x0: -160, x1: 1440, z0: -520, z1: 900, h: 640, wall: wood, floor: std({ map: TX.planks('#5a3d22', '#24160a'), roughness: 0.5 }), ceil: wood, back: false });
      const holes = [];
      for (let i = 0; i < 5; i++) holes.push([K.at(214 + i * 176, 0, -520).x, K.at(194 + (i + 1) * 176, 0, -520).x]);
      const y0 = K.at(0, 384, -520).y, y1 = K.at(0, 108, -520).y;
      K.box(1600, y0, 20, wood, 640, 0, -526); K.box(1600, 640 - y1, 20, wood, 640, y1, -526);
      let last = -160; for (const [a, b] of holes) { K.box(a - last, y1 - y0, 20, wood, (a + last) / 2, y0, -526); last = b; } K.box(1440 - last, y1 - y0, 20, wood, (1440 + last) / 2, y0, -526);
      K.box(1500, 150, 120, std({ color: 0x6a4a2c, roughness: 0.6 }), 640, 0, -440); for (let i = 0; i < 9; i++) K.ball(10, [M.glowRed, M.glowGreen, M.glowWarm][i % 3], 120 + i * 130, 150, -385, { cast: false });
      K.dir(0xfff2dc, 1.1, [400, 1800, -2600], [640, 0, 0], true, 1600); K.hemi(0xcfe8ff, 0x3a2614, 0.55); K.fog(0xbfe3ff, 0.00005);
      K.box(80, 640, 80, std({ color: 0x21160a, roughness: 0.7 }), -100, 0, 260, { front: true });
    },
    vault_room: K => {
      const M = mats(); K.backZ = -480;
      const metal = std({ map: TX.metal('#aab2ba'), roughness: 0.35, metalness: 0.6 });
      K.room({ x0: -160, x1: 1440, z0: -480, z1: 900, h: 640, wall: metal, floor: std({ map: TX.tiles('#6d737a', 'rgba(0,0,0,0.4)', 2), roughness: 0.22, metalness: 0.4 }), ceil: std({ map: TX.metal('#6a7078'), roughness: 0.5, metalness: 0.5 }), ts: 200 });
      K.mesh(new T.TorusGeometry(205, 26, 16, 60), std({ color: 0x3a3e44, metalness: 0.8, roughness: 0.35 }), 820, 430, -474, {});
      for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) K.box(60, 40, 8, std({ color: 0x9aa3ab, metalness: 0.7, roughness: 0.3 }), -150, 120 + r * 50, -300 + k * 70, { ry: Math.PI / 2 });
      for (const x of [380, 900]) tube(K, x, 640, -150, 200, 0.5);
      K.plane(560, 40, basic({ map: TX.sign('VAULT 1 — DO NOT EVEN THINK ABOUT IT', '#b7bdc3', '#5a1a1a', 512, 40, 22) }), 640, 590, -478, {});
      K.hemi(0xdfe6ee, 0x3a3e44, 0.5); K.fog(0x2a2e34, 0.00012);
      K.box(70, 640, 70, std({ color: 0x22262b, roughness: 0.6 }), 1340, 0, 240, { front: true });
    },
    interrogation: K => {
      const M = mats(); K.backZ = -480;
      const wall = std({ map: TX.concrete('#555a63', 61), roughness: 0.95 });
      K.room({ x0: -160, x1: 1440, z0: -480, z1: 900, h: 640, wall, floor: std({ map: TX.tiles('#3a3d43', 'rgba(0,0,0,0.45)', 2), roughness: 0.35 }), ceil: std({ map: TX.concrete('#24262c', 63) }) });
      const mp = K.at(955, 265, -480); K.box(520, 360, 10, std({ color: 0x0c0f16, roughness: 0.05, metalness: 0.9 }), mp.x, mp.y - 180, -474); K.box(540, 380, 6, M.steel, mp.x, mp.y - 190, -478);
      const dp = K.at(255, 480, -480); K.box(200, 400, 12, std({ map: TX.metal('#30343b'), metalness: 0.5, roughness: 0.4 }), dp.x, 0, -472);
      const rp = K.at(480, 240, -480); K.plane(230, 150, basic({ map: TX.sign('RULE 1: NO JOKES', '#d8d4c6', '#a22', 256, 160, 26) }), rp.x, rp.y, -479, {});
      K.spot(0xfff4c8, 2.2, [680, 600, -40], [680, 0, -40], 0.42, 0.5, 1800, true);
      K.shaft([680, 600, -40], [680, 0, -40], 30, 260, 0xfff4c8, 0.12);
      K.hemi(0x40485a, 0x101114, 0.32); K.fog(0x0e1016, 0.00022);
      K.motes([500, 860, 260, 600, -200, 120], 40, 0xbbbbbb, 9, 0.18);
    },
    lab_hall: K => {
      const M = mats(); K.backZ = -470;
      const wall = std({ map: TX.concrete('#e6ecef', 71), roughness: 0.6 });
      const floor = std({ map: TX.tiles('#b2bcc2', 'rgba(40,50,60,0.25)', 2), roughness: 0.18, metalness: 0.15 });
      K.room({ x0: -160, x1: 1440, z0: -470, z1: 900, h: 640, wall, floor, ceil: std({ map: TX.concrete('#c4ccd2', 73) }), back: false });
      const op = { x0: K.at(40, 0, -470).x, x1: K.at(190, 0, -470).x, y0: 0, y1: K.at(0, 250, -470).y };
      K.wallHole(-470, -160, 1440, 640, op, wall);
      K.room({ x0: op.x0, x1: op.x1, z0: -3200, z1: -470, h: op.y1, wall, floor, ceil: std({ color: 0xc4ccd2 }) });
      for (let z = -700; z > -3100; z -= 500) tube(K, (op.x0 + op.x1) / 2, op.y1, z, 100, 0.35);
      K.box(1600, 18, 6, std({ color: 0xe0b020 }), 640, K.at(0, 414, -470).y, -466);
      const mon = K.at(265, 230, -470); K.box(150, 100, 14, M.ink, mon.x, mon.y - 50, -462); const scr = K.plane(130, 80, basic({ color: 0x5fe0b0 }), mon.x, mon.y, -454, {}); K.point(0x5fe0b0, 0.4, [mon.x, mon.y, -380], 700);
      K.updates.push(t => scr.material.color.setHSL(0.45, 0.6, 0.45 + 0.05 * Math.sin(t * 13)));
      for (const x of [400, 800]) for (const z of [-200, 120]) tube(K, x, 640, z, 220, 0.4);
      K.hemi(0xe8f4ff, 0x6a747a, 0.55); K.fog(0xd8e2e8, 0.00008);
      K.box(70, 640, 70, std({ color: 0x2a3036, roughness: 0.5 }), -80, 0, 240, { front: true });
    },
    hangar: K => {
      const M = mats(); K.backZ = -700;
      K.sky(['#5aa3e6', '#d6ecff']); K.clouds(10, [-3000, 5000, 600, 2000, -9000, -3000], { size: 2000, speed: 20, opacity: 0.9, fog: false });
      K.mesh(new T.PlaneGeometry(20000, 20000), std({ color: 0x6f8a5a, roughness: 1 }), 640, -1, -9000, { rx: -Math.PI / 2, cast: false });
      const wall = std({ map: TX.metal('#b4b9be'), roughness: 0.5, metalness: 0.5 });
      K.room({ x0: -300, x1: 1600, z0: -700, z1: 900, h: 900, wall, floor: std({ map: TX.concrete('#8f949b', 81), roughness: 0.6 }), ceil: std({ color: 0x6a7178 }), back: false, ts: 320 });
      const op = { x0: K.at(720, 0, -700).x, x1: K.at(1140, 0, -700).x, y0: 0, y1: K.at(0, 120, -700).y };
      K.wallHole(-700, -300, 1600, 900, op, wall);
      K.box(op.x1 - op.x0 + 40, 30, 40, std({ color: 0xe0b020 }), (op.x0 + op.x1) / 2, op.y1, -700);
      K.mesh(new T.PlaneGeometry(op.x1 - op.x0, 6000), std({ map: rep(TX.asphalt(), 4, 30) }), (op.x0 + op.x1) / 2, 0.5, -3700, { rx: -Math.PI / 2, cast: false });
      for (let x = -200; x < 1600; x += 260) { K.box(20, 20, 1600, std({ color: 0x4a5056, metalness: 0.6, roughness: 0.4 }), x, 860, 100, { cast: false }); }
      K.box(1900, 6, 30, basic({ color: 0xe0b020 }), 640, 0.5, 120, { cast: false });
      for (const [x, z] of [[-150, -400], [-150, -250], [1450, -450]]) K.box(150, 150, 150, M.crate, x, 0, z);
      K.dir(0xfff2dc, 1.3, [(op.x0 + op.x1) / 2, 2200, -4000], [640, 0, 0], true, 1800);
      K.hemi(0xd6ecff, 0x4a4e54, 0.5); K.fog(0xcfe0ee, 0.00006);
      K.shaft([(op.x0 + op.x1) / 2, op.y1, -700], [560, 0, 100], 260, 520, 0xfff6e0, 0.08);
      K.box(80, 900, 80, std({ color: 0x1d2126, roughness: 0.6 }), 1480, 0, 260, { front: true });
    },
    final_deck: K => {
      const M = mats(); K.backZ = -200;
      K.sky(['#2a2060', '#ff7f5a', '#ffae6e', '#ffd9a0']); K.disc(0xffe27a, 420, [-3500, 900, -14000], 3);
      K.clouds(26, [-6000, 7000, -2600, 700, -9000, -1200], { size: 1700, speed: 60, opacity: 0.85, tint: 0xffd0b0 });
      K.city(90, -3000, -12000, -4200, 600, 2400, '#a85a50', 'rgba(255,240,180,0.9)', [-6000, 7300]);
      K.box(3400, 40, 1300, std({ map: rep(TX.metal('#62666f'), 14, 6), roughness: 0.45, metalness: 0.6 }), 640, -40, 300);
      for (let x = -1000; x < 2400; x += 90) K.box(10, 70, 10, std({ color: 0x3d4148, metalness: 0.6 }), x, 0, -210); K.box(3400, 10, 14, std({ color: 0x4a4e56, metalness: 0.6 }), 640, 70, -210);
      K.dir(0xffb27a, 1.25, [-3000, 900, -2600], [640, 0, 0], true, 1800); K.hemi(0xffc8a0, 0x3a2a3a, 0.55); K.fog(0xd88a6a, 0.00006);
      K.rod([1200, 0, 300], [1200, 900, 300], 8, M.ink, { front: true });
    },
  };
  function blurFence(K) { const M = mats(); for (const x of [-30, 1300]) K.box(14, 420, 14, M.ink, x, 0, 230, { front: true }); const fence = ctex('fence', 64, 64, c => { c.strokeStyle = 'rgba(20,24,30,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke(); }); K.plane(300, 420, basic({ map: rep(fence, 6, 8), transparent: true, depthWrite: false }), -120, 210, 230, { front: true, ry: 0.35 }); }

  // ---------- 3D versions of story props (state comes from the timeline every frame)
  const PROPS = {
    bed: { make: (K) => { const M = mats(), g = new T.Group(); const add = (m) => g.add(m);
        const mk = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
        for (const [x, z] of [[-95, -60], [95, -60], [-95, 40], [95, 40]]) mk(new T.CylinderGeometry(4, 4, 300, 10), M.ink, x, 150, z);
        for (const y of [30, 230]) { mk(new T.BoxGeometry(196, 8, 104), M.ink, 0, y, -10); mk(new T.BoxGeometry(186, 18, 96), M.mattress, 0, y + 13, -10); mk(new T.BoxGeometry(60, 14, 70), M.pillow, -62, y + 29, -10); }
        K.scene.add(g); return { obj: g }; } },
    toilet: { z: -40, make: (K) => { const M = mats(), g = new T.Group(); const mk = (geo, x, y, z) => { const m = new T.Mesh(geo, M.white); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
        mk(new T.CylinderGeometry(24, 16, 34, 20), 0, 17, 0); mk(new T.CylinderGeometry(30, 26, 12, 24), 0, 40, 0); mk(new T.BoxGeometry(54, 50, 22), 0, 72, -34); K.scene.add(g); return { obj: g }; } },
    bars: { make: (K) => { // a wall of bars running into the room along z; the door section slides toward the camera
        const M = mats(), back = new T.Group(), front = new T.Group(), door = new T.Group();
        const bar = (grp, z) => { const m = new T.Mesh(new T.CylinderGeometry(5, 5, 640, 8), M.ink); m.position.set(0, 320, z); m.castShadow = true; grp.add(m); };
        for (let z = -700; z <= 520; z += 34) if (z < -70 || z > 70) bar(z > 70 ? front : back, z); else bar(door, z);
        for (const y of [380, 626]) { for (const [grp, a, b] of [[back, -700, -70], [front, 70, 520]]) { const m = new T.Mesh(new T.BoxGeometry(10, 12, b - a), M.ink); m.position.set(0, y, (a + b) / 2); grp.add(m); } const d = new T.Mesh(new T.BoxGeometry(10, 12, 150), M.ink); d.position.set(0, y, 0); door.add(d); }
        back.add(door); K.scene.add(back); K.front.add(front); return { obj: back, fobj: front, door };
      }, sync: (inst, p) => { inst.door.position.z = (p.open || 0) * 145; } },
    cart: { z: -20, make: (K) => { const M = mats(), g = new T.Group(); const mk = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
        mk(new T.BoxGeometry(130, 72, 80), std({ color: 0xd8d2c0, roughness: 0.9 }), 0, 56, 0); for (let i = 0; i < 5; i++) mk(new T.SphereGeometry(20, 14, 10), std({ color: [0xffffff, 0xcce0ee, 0xffdddd, 0xeeeeee, 0xdde8cc][i] }), -44 + i * 22, 96, (i % 2) * 18 - 9);
        for (const [x, z] of [[-50, -30], [50, -30], [-50, 30], [50, 30]]) mk(new T.CylinderGeometry(9, 9, 6, 12), M.ink, x, 9, z); K.scene.add(g); return { obj: g }; } },
    vent: { z: 'back', make: (K, p, k) => { const M = mats(), g = new T.Group(); const grate = new T.Mesh(new T.BoxGeometry(64 * k, 24 * k, 6), std({ color: 0xa8aeb0, metalness: 0.6, roughness: 0.4 })); grate.position.y = 12 * k; g.add(grate);
        const hole = new T.Mesh(new T.PlaneGeometry(64 * k, 24 * k), basic({ color: 0x101214 })); hole.position.set(0, 12 * k, 1); g.add(hole); for (let i = 1; i < 6; i++) { const s = new T.Mesh(new T.BoxGeometry(3, 20 * k, 8), M.ink); s.position.set(-32 * k + i * 11 * k, 0, 2); grate.add(s); }
        K.scene.add(g); return { obj: g, grate, hole }; }, sync: (inst, p) => { inst.grate.visible = !p.open; } },
    searchlight: { z: -330, make: (K) => { // a real spotlight on the tower with a visible beam; aims where the 2D cone would point
        const l = new T.SpotLight(0xfff2c0, 2.2, 3200, 0.16, 0.45, 1); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 10; l.shadow.camera.far = 4000;
        K.scene.add(l); K.scene.add(l.target);
        const beam = new T.Mesh(new T.CylinderGeometry(14, 190, 1, 32, 1, true), basic({ color: 0xfff4c8, map: TX.beam(), transparent: true, opacity: 0.22, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }));
        K.scene.add(beam); const g = new T.Group(); K.scene.add(g); return { obj: g, l, beam };
      }, sync: (inst, p, t) => {
        const a = p.fixed ?? (Math.sin(t * (p.speed || 0.8)) * 0.6 + (p.angle || 0));
        const L = (600 - 130) / Math.max(0.2, Math.cos(a)), tgt = World3D.anchor(95 - Math.sin(a) * L, 600, 0);
        const src = inst.obj.position.clone().add(new T.Vector3(0, 40, 40));
        inst.l.position.copy(src); inst.l.target.position.copy(tgt); inst.l.visible = inst.beam.visible = inst.obj.visible;
        const len = src.distanceTo(tgt); inst.beam.scale.set(1, len, 1); inst.beam.position.copy(src).add(tgt).multiplyScalar(0.5);
        inst.beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), tgt.clone().sub(src).normalize());
      } },
  };

  function build(name) {
    T = window.THREE;
    const K = kit(); SCENES[name](K); ink(K.scene); ink(K.front);
    return { scene: K.scene, front: K.front, K, props: K.props };
  }
  // vents and other wall-mounted props sit on the current scene's back wall
  for (const k in PROPS) if (PROPS[k].z === 'back') { const mk = PROPS[k].make; PROPS[k].make = (K, p) => { const z = K.backZ + 4, s = World3D.F / (World3D.F - z); return mk(K, p, 1 / s); }; }
  return { build, ink, has: n => !!SCENES[n], PROPS, names: () => Object.keys(SCENES), TX: () => TX, kit, mats, std, basic, ctex, rep };
})();
