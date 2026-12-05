'use strict';
// Real 3D environments for gameplay scenes (three.js / WebGL).
// World units are 2D stage pixels: the 2D story plane is z = 0, floor y = 0 (2D y = GY), x matches 2D x.
// At the rest camera, the plane z = 0 projects 1:1 onto the 1280x720 screen, so every existing timeline lines up;
// when the camera dollies, pans or orbits, the 3D world and the 2D characters move in true perspective.
// Two renderers: `back` draws the environment behind the characters, `front` draws scene parts nearer the camera
// than the characters (bars, foreground objects) on a transparent canvas above them.
const World3D = (() => {
  const W = 1280, H = 720, FOV = 50, F = 360 / Math.tan((FOV * Math.PI) / 360), EYE = 240;
  let ok = false, rb = null, rf = null, camera = null, cur = null, curName = null, quality = 'high';
  const cache = {};
  let T = null, v1, v2;

  function init(backCanvas, frontCanvas) {
    T = window.THREE;
    if (!T) return false;
    try {
      rb = new T.WebGLRenderer({ canvas: backCanvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      rf = new T.WebGLRenderer({ canvas: frontCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
      for (const r of [rb, rf]) {
        r.setPixelRatio(1); r.setSize(W, H, false); r.outputColorSpace = T.SRGBColorSpace;
        r.toneMapping = T.NoToneMapping; r.useLegacyLights = true;
      }
      rb.shadowMap.enabled = true; rb.shadowMap.type = T.PCFSoftShadowMap;
      rf.setClearColor(0x000000, 0);
      camera = new T.PerspectiveCamera(FOV, W / H, 5, 40000);
      v1 = new T.Vector3(); v2 = new T.Vector3();
      ok = true;
    } catch (e) { console.warn('WebGL unavailable, using the 2.5D renderer.', e); ok = false; }
    return ok;
  }
  function setQuality(q) {
    quality = q; if (!ok) return;
    rb.shadowMap.enabled = q === 'high';
    for (const k in cache) cache[k].scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => (m.needsUpdate = true)); });
  }
  // Select the 3D scene for a background name; false = no 3D version (the 2.5D painted layers are used instead).
  function use(name) {
    if (!ok || !Scenes3D.has(name)) { cur = null; curName = null; return false; }
    if (name !== curName) {
      try { cur = cache[name] || (cache[name] = Scenes3D.build(name)); curName = name; }
      catch (e) { console.error('3D scene failed: ' + name, e); cur = null; curName = null; return false; }
    }
    return true;
  }
  const active = () => !!cur;

  // 2D (x, y) at depth z -> world point that sits exactly under that screen pixel when the camera is at rest.
  function anchor(x, y, z = 0, out) {
    const s = F / (F - z);
    return (out || new T.Vector3()).set(640 + (x - 640) / s, EYE + (360 - y) / s, z);
  }
  // Game camera {x, y, z: zoom, yaw, fov} -> perspective camera. z dollies toward the stage instead of zooming.
  function setCamera(c) {
    const zoom = c.z || 1, yaw = c.yaw || 0, dist = F / zoom;
    const tx = c.x, ty = EYE + (360 - c.y);
    camera.position.set(tx + Math.sin(yaw) * dist, ty + (c.lift || 0), Math.cos(yaw) * dist);
    camera.lookAt(tx, ty, 0);
    const fov = c.fov || FOV;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  // Screen position and scale for a 2D sprite anchored at (x, y, z); null when behind the camera.
  function project(x, y, z = 0) {
    anchor(x, y, z, v1).project(camera);
    if (v1.z > 1) return null;
    const sx = (v1.x + 1) * 640, sy = (1 - v1.y) * 360;
    anchor(x, y - 100, z, v2).project(camera);
    const s = Math.hypot((v2.x + 1) * 640 - sx, (1 - v2.y) * 360 - sy) / 100;
    return { x: sx, y: sy, s };
  }
  // Keep 3D versions of story props (bars, beds, searchlights...) in step with the timeline state.
  function syncProps(props, t) {
    if (!cur) return;
    const seen = new Set();
    for (const [id, p] of Object.entries(props)) {
      const def = Scenes3D.PROPS[p.type]; if (!def) continue;
      let inst = cur.props[id];
      if (!inst || inst.type !== p.type) { if (inst) cur.scene.remove(inst.obj), inst.fobj && cur.front.remove(inst.fobj); inst = cur.props[id] = Object.assign({ type: p.type }, def.make(cur.K, p)); for (const o of [inst.obj, inst.fobj]) if (o) Scenes3D.ink(o); }
      seen.add(id);
      const z = p.z ?? (def.z === 'back' ? cur.K.backZ + 4 : def.z ?? 0), pos = anchor(p.x ?? 640, p.y ?? GY, z);
      for (const o of [inst.obj, inst.fobj]) if (o) { o.visible = !p.hidden; o.position.copy(pos); }
      if (def.sync) def.sync(inst, p, t, cur.K);
    }
    for (const id in cur.props) if (!seen.has(id)) { const i = cur.props[id]; for (const o of [i.obj, i.fobj]) if (o) o.visible = false; }
  }
  const is3DProp = type => ok && !!cur && !!Scenes3D.PROPS[type];
  let alarmV = 0;
  function render(t, dt, alarm) {
    if (!cur) return;
    alarmV = alarm ? 0.5 + 0.5 * Math.sin(t * 12) : 0;
    cur.K.alarmLight.intensity = alarmV * 0.7;
    if (cur.K.alarmLightF) cur.K.alarmLightF.intensity = alarmV * 0.7;
    for (const u of cur.K.updates) u(t, dt);
    rb.render(cur.scene, camera);
    rf.render(cur.front, camera);
  }
  const backZ = () => (cur ? cur.K.backZ : -700);
  return { init, use, active, setCamera, project, anchor, syncProps, is3DProp, render, setQuality, backZ,
    get ok() { return ok; }, get canvas() { return rb && rb.domElement; }, F, EYE };
})();
