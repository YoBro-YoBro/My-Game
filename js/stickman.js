'use strict';
// Procedural skeletal stick figures. A pose is a set of joint angles (radians, measured from
// "straight down", positive = toward the way the figure faces). Animations are pose functions of time.
const Stick = (() => {
  const L = { thigh: 28, shin: 28, torso: 42, upper: 22, fore: 21, head: 15 };
  const base = { lean: 0, a: 0.15, ae: 0.15, b: -0.15, be: 0.2, c: 0.1, ck: 0, d: -0.1, dk: 0, tilt: 0, dy: 0, air: false };
  const P = o => Object.assign({}, base, o);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;

  const ANIMS = {
    idle: t => { const b = sin(t * 2.2) * 0.04; return P({ a: 0.18 + b, b: -0.16 - b, dy: sin(t * 2.2) * 0.8 }); },
    idle_milo: t => { const w = Math.sin(t * 1.1) * 0.035, glance = Math.sin(t * 0.45) > 0.85 ? 0.18 : 0; return P({ lean: w, tilt: glance - w, a: 0.2 + Math.sin(t * 2.2) * 0.04, ae: 0.25, b: -0.12, be: 0.3, c: 0.14 + w, d: -0.14 + w, dy: Math.sin(t * 2.2) * 0.8 }); },
    idle_guard: t => P({ lean: -0.03, a: -0.45, ae: -1.05, b: -0.35, be: -1.1, c: 0.17, d: -0.17, dy: Math.sin(t * 1.8) * 0.6, tilt: Math.sin(t * 0.6) * 0.06 }),
    idle_cross: t => P({ a: 0.95, ae: 1.85, b: 0.85, be: 2.0, c: 0.12, d: -0.12, dy: Math.sin(t * 1.6) * 0.5 }),
    idle_hips: t => P({ lean: -0.04, a: 0.95, ae: -2.3, b: -0.95, be: 2.3, c: 0.22, d: -0.22, tilt: Math.sin(t * 0.8) * 0.08, dy: Math.sin(t * 2) * 0.6 }),
    walk: t => {
      const p = t * 8.5, s = sin(p);
      return P({ lean: 0.06, c: 0.5 * s, ck: -0.7 * Math.max(0, -cos(p)), d: -0.5 * s, dk: -0.7 * Math.max(0, cos(p)), a: -0.45 * s, ae: 0.35, b: 0.45 * s, be: 0.35, dy: -abs(cos(p)) * 3 });
    },
    run: t => {
      const p = t * 14, s = sin(p);
      return P({ lean: 0.32, c: 0.9 * s + 0.2, ck: -1.3 * Math.max(0, -cos(p)) - 0.2, d: -0.9 * s + 0.2, dk: -1.3 * Math.max(0, cos(p)) - 0.2, a: -1.0 * s, ae: 1.5, b: 1.0 * s, be: 1.5, dy: -abs(cos(p)) * 6 });
    },
    sneak: t => {
      const p = t * 4, s = sin(p);
      return P({ lean: 0.45, c: 0.6 + 0.4 * s, ck: -1.4, d: 0.3 - 0.4 * s, dk: -1.2, a: 1.0 + 0.2 * s, ae: 1.2, b: 0.8 - 0.2 * s, be: 1.3 });
    },
    tiptoe: t => { const p = t * 6, s = sin(p); return P({ lean: -0.1, c: 0.7 * Math.max(0, s), ck: -1.4 * Math.max(0, s), d: 0.7 * Math.max(0, -s), dk: -1.4 * Math.max(0, -s), a: 2.2, ae: -0.8, b: -2.2, be: 0.8, dy: -4 }); },
    jump: () => P({ air: true, lean: 0.15, a: 2.6, ae: 0.2, b: 2.3, be: 0.2, c: 1.0, ck: -1.7, d: 0.6, dk: -1.5 }),
    flail: t => P({ air: true, lean: sin(t * 7) * 0.2, a: 2.5 + sin(t * 21) * 0.8, ae: sin(t * 17), b: -2.5 + cos(t * 19) * 0.8, be: cos(t * 15), c: 0.6 + sin(t * 16) * 0.6, ck: -0.6, d: -0.5 + cos(t * 14) * 0.6, dk: -0.6 }),
    lie: () => P({ air: true, a: 0.35, ae: 0.1, b: -0.35, be: 0.1, c: 0.12, d: -0.12 }),
    punch: t => { const k = abs(sin(t * 9)); return P({ lean: 0.2, a: 0.6 + 1.0 * k, ae: 1.6 * (1 - k), b: 1.0, be: 2.0, c: 0.4, ck: -0.2, d: -0.4, dk: -0.1 }); },
    kick: t => { const k = abs(sin(t * 7)); return P({ lean: -0.25, a: -0.8, ae: 0.4, b: 0.9, be: 0.6, c: 0.2 + 1.5 * k, ck: -1.2 * (1 - k), d: -0.1, dk: 0 }); },
    cheer: t => P({ a: 2.7 + sin(t * 11) * 0.3, ae: 0.2, b: -2.7 + sin(t * 11 + 1) * 0.3, be: -0.2, c: 0.2, d: -0.2, dy: -abs(sin(t * 7)) * 14 }),
    shock: t => P({ lean: -0.2, tilt: -0.2, a: 2.3 + sin(t * 30) * 0.05, ae: -0.5, b: -2.3, be: 0.5, c: 0.35, d: -0.35 }),
    scared: t => P({ lean: -0.12, a: 1.3 + sin(t * 40) * 0.1, ae: 1.4, b: 1.1 + cos(t * 40) * 0.1, be: 1.5, c: 0.25, ck: -0.4, d: -0.2, dk: -0.3 }),
    sit: () => P({ c: 1.55, ck: -1.5, d: 1.45, dk: -1.45, a: 0.5, ae: 0.6, b: 0.3, be: 0.7 }),
    sitchair: () => P({ air: true, dy: 26, c: 1.55, ck: -1.5, d: 1.45, dk: -1.45, a: 0.5, ae: 0.9, b: 0.3, be: 0.9 }),
    crouch: () => P({ lean: 0.35, c: 1.3, ck: -2.2, d: 0.8, dk: -2.0, a: 0.9, ae: 0.6, b: 0.6, be: 0.8 }),
    dig: t => { const s = sin(t * 13); return P({ lean: 0.55, a: 1.3 + s * 0.5, ae: 0.5, b: 1.2 - s * 0.5, be: 0.5, c: 0.7, ck: -1.1, d: -0.1, dk: -0.4 }); },
    push: t => P({ lean: 0.5, a: 1.45 + sin(t * 20) * 0.03, ae: 0.15, b: 1.35, be: 0.2, c: 0.4, ck: -0.3, d: -0.6, dk: -0.1 }),
    dance: t => { const s = sin(t * 7); return P({ lean: s * 0.22, tilt: s * 0.2, a: 1.6 + s * 1.2, ae: 0.8, b: -1.6 + cos(t * 7) * 1.2, be: -0.8, c: 0.3 + Math.max(0, s) * 0.8, ck: -0.9 * Math.max(0, s), d: -0.3 - Math.max(0, -s) * 0.6, dk: -0.5, dy: -abs(sin(t * 14)) * 6 }); },
    climb: t => { const s = sin(t * 7); return P({ air: true, a: 2.9 + s * 0.25, ae: 0.1, b: 2.85 - s * 0.25, be: 0.1, c: 0.6 + s * 0.4, ck: -1.0, d: 0.6 - s * 0.4, dk: -1.0 }); },
    hang: t => P({ air: true, a: 3.05, ae: 0, b: 3.0, be: 0, c: 0.15 + sin(t * 9) * 0.35, ck: -0.3, d: -0.15 - sin(t * 9) * 0.35, dk: -0.3 }),
    fly: t => P({ air: true, lean: 1.45, a: 1.75, ae: 0, b: 1.6, be: 0, c: -1.45 + sin(t * 9) * 0.1, ck: 0, d: -1.35 - sin(t * 9) * 0.1, dk: -0.1 }),
    shrug: () => P({ a: 0.55, ae: 1.7, b: -0.55, be: -1.7, tilt: 0.15 }),
    think: t => P({ a: 0.5, ae: 2.35, b: 0.45, be: 1.6, tilt: 0.12 + sin(t) * 0.04 }),
    point: () => P({ a: 1.6, ae: 0, b: -0.2, be: 0.2 }),
    hold: () => P({ a: 1.15, ae: 0.45, b: 1.0, be: 0.55 }),
    holdup: () => P({ a: 2.9, ae: 0.1, b: 2.8, be: 0.1, lean: -0.05 }),
    wave: t => P({ a: 2.6 + sin(t * 10) * 0.35, ae: 0.35, b: -0.2 }),
    typing: t => P({ lean: 0.15, a: 0.95, ae: 1.05 + sin(t * 25) * 0.15, b: 0.9, be: 1.1 + cos(t * 23) * 0.15 }),
    salute: () => P({ a: 0.75, ae: 2.45, b: -0.1, be: 0.1 }),
    facepalm: () => P({ a: 0.4, ae: 2.65, b: -0.2, be: 0.3, tilt: 0.3, lean: 0.05 }),
    dizzy: t => P({ lean: sin(t * 3) * 0.18, tilt: sin(t * 3 + 1) * 0.3, a: 0.4 + sin(t * 3) * 0.3, ae: 0.3, b: -0.4 + sin(t * 3) * 0.3, be: 0.3, c: 0.25, d: -0.25 }),
    laugh: t => P({ lean: -0.15 + sin(t * 20) * 0.04, tilt: -0.25, a: 0.6, ae: 1.6, b: 0.55, be: 1.7, dy: sin(t * 20) * 1.5 }),
    angry: t => P({ lean: 0.15, a: 0.3 + sin(t * 30) * 0.05, ae: 1.2, b: -0.3, be: 1.2, c: 0.3, d: -0.3 }),
    flex: () => P({ a: 1.57, ae: 1.45, b: -1.57, be: -1.45, c: 0.3, d: -0.3 }),
    thinker: () => P({ air: true, dy: 26, lean: 0.4, c: 1.55, ck: -1.5, d: 1.4, dk: -1.4, a: 1.0, ae: 2.3, b: 0.6, be: 1.4, tilt: 0.3 }),
    swing: t => { const k = (sin(t * 6) + 1) / 2; return P({ lean: 0.1, a: -1.2 + k * 3.6, ae: 0.1, b: -1.0 + k * 3.4, be: 0.1, c: 0.3, d: -0.3 }); },
    throw: t => { const k = U.clamp(t * 3); return P({ lean: 0.2 * k, a: -2.4 + k * 4.0, ae: 0.2, b: 0.4, be: 0.4, c: 0.35, d: -0.35 }); },
    ride: () => P({ air: true, lean: 0.25, c: 1.2, ck: -1.3, d: 1.0, dk: -1.2, a: 1.3, ae: 0.3, b: 1.2, be: 0.3 }),
    sleep: () => P({ air: true, a: 0.2, b: -0.2, c: 0.1, d: -0.1 }),
    bow: () => P({ lean: 0.9, a: 0.9, ae: 0.1, b: -0.5, be: 0.6 }),
    hop: t => P({ c: 0.7, ck: -1.5, d: -0.1, a: 1.4 + sin(t * 18) * 0.4, ae: 0.4, b: -1.4 - sin(t * 18) * 0.4, be: -0.4, dy: -abs(sin(t * 9)) * 16 }),
    stuck: t => P({ air: true, a: 2.95 + sin(t * 25) * 0.1, ae: 0, b: -2.95 - sin(t * 25) * 0.1, be: 0, c: 0.3 + sin(t * 18) * 0.5, ck: -0.4, d: -0.3 - sin(t * 18) * 0.5, dk: -0.4 }),
  };

  // Accessories that make each character readable at a glance.
  const LOOKS = {
    milo: { name: 'Milo', idle: 'idle_milo', hair: 'tuft', scarf: '#d9352b' },
    milo_guard: { name: 'Milo', idle: 'idle_milo', hair: 'tuft', scarf: '#d9352b', hat: 'cap', hatColor: '#2b4f9e', stache: true },
    milo_baron: { name: 'Milo', idle: 'idle_hips', hair: 'tuft', scarf: '#d9352b', hat: 'top', hatColor: '#4b2a6e', monocle: true, cape: '#6d2f9e' },
    milo_crown: { name: 'Milo', idle: 'idle_milo', hair: 'tuft', scarf: '#d9352b', hat: 'crown' },
    milo_agent: { name: 'Milo', idle: 'idle_cross', scarf: '#d9352b', shades: true, tie: '#1a1a1a', hair: 'tuft' },
    milo_captain: { name: 'Milo', idle: 'idle_milo', hair: 'tuft', scarf: '#d9352b', hat: 'cap', hatColor: '#f4f4f4' },
    rita: { name: 'Rita', idle: 'idle_hips', hair: 'pony', goggles: '#f08c1a', hairColor: '#6b3a1e' },
    guard: { name: 'Guard', idle: 'idle_guard', hat: 'cap', hatColor: '#2b4f9e' },
    warden: { name: 'Warden', idle: 'idle_guard', hat: 'bigcap', hatColor: '#1f2f5c', stache: true },
    baron: { name: 'Baron Von Gearhart', idle: 'idle_hips', hat: 'top', hatColor: '#4b2a6e', monocle: true, stache: 'curl', cape: '#6d2f9e' },
    agent: { name: 'Agent Sterling', idle: 'idle_cross', shades: true, tie: '#1a1a1a', hair: 'flat' },
    sci: { name: 'Scientist', glasses: true, coat: true, hair: 'wild' },
    inmate: { name: 'Inmate', stubble: true },
    teller: { name: 'Teller', bow: '#c0392b', glasses: true },
    citizen: { name: 'Citizen', hat: 'beanie', hatColor: '#2e8b57' },
    citizen2: { name: 'Citizen', hair: 'bun', hairColor: '#333' },
    janitor: { name: 'Janitor', hat: 'cap', hatColor: '#7a6a3a', stache: true },
    crew: { name: 'Crew', idle: 'idle_guard', hat: 'bandana', hatColor: '#4b2a6e' },
  };

  function limb(ctx, x, y, a1, l1, a2, l2, sx) {
    const kx = x + sin(a1) * l1 * sx, ky = y + cos(a1) * l1;
    const ex = kx + sin(a2) * l2 * sx, ey = ky + cos(a2) * l2;
    return [kx, ky, ex, ey];
  }

  // Draw a figure. actor: {x,y,face,look,anim,expr,scale,rot,hold,soot,tint}; lt = time inside the current anim.
  function draw(ctx, A, lt, boil, opts = {}) {
    const look = LOOKS[A.look] || {};
    const anim = A.anim === 'idle' && look.idle ? look.idle : A.anim;
    const pose = (ANIMS[anim] || ANIMS.idle)(lt);
    const S = (A.scale ?? 1) * 1.3, f = A.face || 1;
    ctx.save();
    ctx.translate(A.x, A.y);
    if (opts.shadow) ctx.transform(1, 0, opts.skew || 0, 0.3, 0, 0); // flattened onto the floor, leaning away from the light
    else if (A.rot) ctx.rotate(A.rot);
    ctx.scale(S, S);
    // compute feet relative to hip to keep grounded poses on the floor
    const legA = limb(ctx, 0, 0, pose.c, L.thigh, pose.c + pose.ck, L.shin, f);
    const legB = limb(ctx, 0, 0, pose.d, L.thigh, pose.d + pose.dk, L.shin, f);
    let hipY = pose.air ? -(L.thigh + L.shin) : -Math.max(legA[3], legB[3]);
    hipY += pose.dy;
    const hx = 0, hy = hipY;
    const nx = hx + sin(pose.lean) * L.torso * f, ny = hy - cos(pose.lean) * L.torso;
    const ha = pose.lean + pose.tilt;
    const HR = 20, hcx = nx + sin(ha) * (HR + 1) * f, hcy = ny - cos(ha) * (HR + 1);
    const col = A.tint || '#161616';
    const lw = 3.6, seed = (boil || 0) + (A.seedOff || 0);
    const stroke = (pts) => { ctx.beginPath(); for (let i = 0; i < pts.length - 2; i += 2) U.seg(ctx, pts[i], pts[i + 1], pts[i + 2], pts[i + 3], seed + i + pts[0] * 0.01, 0.45); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

    if (look.cape) { // cape behind body
      ctx.beginPath(); ctx.moveTo(nx, ny + 4);
      const sway = sin(lt * 3) * 6;
      ctx.lineTo(hx - 24 * f + sway, hy + 34); ctx.lineTo(hx - 4 * f + sway, hy + 30); ctx.closePath();
      ctx.fillStyle = look.cape; ctx.fill(); ctx.strokeStyle = '#161616'; ctx.lineWidth = 2; ctx.stroke();
    }
    // back limbs
    const armB = limb(ctx, nx, ny + 4, pose.b, L.upper, pose.b + pose.be, L.fore, f);
    stroke([hx, hy, legB[0] + hx, legB[1] + hy, legB[2] + hx, legB[3] + hy]);
    stroke([nx, ny + 4, armB[0], armB[1], armB[2], armB[3]]);
    if (look.coat) { // lab coat
      ctx.beginPath(); ctx.moveTo(nx - 9, ny + 4); ctx.lineTo(hx - 13, hy + 14); ctx.lineTo(hx + 13, hy + 14); ctx.lineTo(nx + 9, ny + 4); ctx.closePath();
      ctx.fillStyle = '#fbfbf5'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    }
    stroke([hx, hy, nx, ny]);
    if (look.tie) { ctx.beginPath(); ctx.moveTo(nx, ny + 2); ctx.lineTo(nx + 3 * f, ny + 18); ctx.lineTo(nx, ny + 22); ctx.lineTo(nx - 3 * f, ny + 18); ctx.closePath(); ctx.fillStyle = look.tie === '#1a1a1a' ? '#b3202a' : look.tie; ctx.fill(); }
    stroke([hx, hy, legA[0] + hx, legA[1] + hy, legA[2] + hx, legA[3] + hy]);
    const armA = limb(ctx, nx, ny + 4, pose.a, L.upper, pose.a + pose.ae, L.fore, f);
    stroke([nx, ny + 4, armA[0], armA[1], armA[2], armA[3]]);
    ctx.fillStyle = col;
    for (const [x, y] of [[armA[2], armA[3]], [armB[2], armB[3]]]) { ctx.beginPath(); ctx.arc(x, y, 3.1, 0, PI * 2); ctx.fill(); }
    for (const lg of [legA, legB]) { ctx.beginPath(); ctx.ellipse(lg[2] + hx + 3 * f, lg[3] + hy, 5.2, 2.8, 0, 0, PI * 2); ctx.fill(); }

    if (look.scarf) { // scarf: ring + tail that flutters behind
      ctx.beginPath(); ctx.ellipse(nx, ny + 1, 8, 4, 0, 0, PI * 2); ctx.fillStyle = look.scarf; ctx.fill();
      ctx.beginPath(); ctx.moveTo(nx - 3 * f, ny + 1);
      const w1 = sin(lt * 9) * 4, w2 = sin(lt * 9 + 1.5) * 5;
      ctx.quadraticCurveTo(nx - 14 * f, ny + 4 + w1, nx - 26 * f, ny + 2 + w2);
      ctx.lineTo(nx - 25 * f, ny + 9 + w2); ctx.quadraticCurveTo(nx - 13 * f, ny + 10 + w1, nx - 2 * f, ny + 5);
      ctx.fill(); ctx.strokeStyle = '#161616'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (look.bow) { ctx.fillStyle = look.bow; ctx.beginPath(); ctx.moveTo(nx, ny + 3); ctx.lineTo(nx - 7, ny - 1); ctx.lineTo(nx - 7, ny + 7); ctx.lineTo(nx + 7, ny - 1); ctx.lineTo(nx + 7, ny + 7); ctx.closePath(); ctx.fill(); }

    // head
    ctx.save(); ctx.translate(hcx, hcy); ctx.rotate(ha * 0.6 * f);
    if (look.hair === 'pony') { ctx.beginPath(); ctx.moveTo(-8 * f, -10); ctx.quadraticCurveTo(-26 * f, -6 + sin(lt * 6) * 3, -22 * f, 14 + sin(lt * 6) * 4); ctx.strokeStyle = look.hairColor; ctx.lineWidth = 7; ctx.stroke(); }
    if (look.hair === 'bun') { U.circle(ctx, -10 * f, -12, 7, { fill: look.hairColor, lw: 2, seed }); }
    ctx.scale(HR / 15, HR / 15);
    { // shaded head: white with a soft grey shadow on the back side
      const g = ctx.createRadialGradient(4 * f, -5, 2, 0, 0, 16);
      g.addColorStop(0, A.soot ? '#777' : '#ffffff'); g.addColorStop(0.7, A.soot ? '#555' : '#f4f4f2'); g.addColorStop(1, A.soot ? '#3a3a3a' : '#d6d6d2');
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = col; ctx.stroke();
    }
    const talk = A.bubble && typeof A.bubble === 'object' && A.bubble.el * 42 < A.bubble.text.length;
    if (!opts.shadow) drawFace(ctx, A.expr || 'n', f, lt, look, A.soot, talk);
    drawHat(ctx, look, f, lt);
    ctx.restore();

    if (A.hold) drawHeld(ctx, A.hold, armA[2], armA[3], f, lt);
    ctx.restore();
  }

  function drawFace(ctx, e, f, t, look, soot, talk) {
    const ink = soot ? '#eee' : '#161616';
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    const ex1 = 1 * f, ex2 = 9 * f, ey = -3;
    const blink = (t % 3.7) < 0.12;
    const dot = (x, y, r = 2.2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill(); };
    const ln = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    if (look.shades) { ctx.fillStyle = '#111'; ctx.fillRect(-3 * (f > 0 ? 1 : 4), -7, 17, 7); ln(-14 * f, -4, 0, -4); }
    else if (e === 'dead') { ln(ex1 - 2, ey - 2, ex1 + 2, ey + 2); ln(ex1 + 2, ey - 2, ex1 - 2, ey + 2); ln(ex2 - 2, ey - 2, ex2 + 2, ey + 2); ln(ex2 + 2, ey - 2, ex2 - 2, ey + 2); }
    else if (e === 'dizzy') { for (const x of [ex1, ex2]) { ctx.beginPath(); ctx.arc(x, ey, 3, t * 9, t * 9 + 5); ctx.stroke(); } }
    else if (e === 'shock') { ctx.beginPath(); ctx.arc(ex1, ey - 1, 3.4, 0, PI * 2); ctx.arc(ex2, ey - 1, 3.4, 0, PI * 2); ctx.lineWidth = 1.6; ctx.stroke(); dot(ex1, ey - 1, 1.3); dot(ex2, ey - 1, 1.3); }
    else if (e === 'sleep' || blink || e === 'happy') { if (e === 'happy') { ctx.beginPath(); ctx.arc(ex1, ey + 1, 2.5, PI, 0); ctx.arc(ex2, ey + 1, 2.5, PI, 0); ctx.stroke(); } else { ln(ex1 - 2, ey, ex1 + 2, ey); ln(ex2 - 2, ey, ex2 + 2, ey); } }
    else if (e === 'smug') { ln(ex1 - 2, ey - 1, ex1 + 3, ey - 1); ln(ex2 - 2, ey - 1, ex2 + 3, ey - 1); dot(ex1 + 0.5 * f, ey + 0.5, 1.5); dot(ex2 + 0.5 * f, ey + 0.5, 1.5); }
    else { dot(ex1, ey); dot(ex2, ey); }
    if (look.glasses) { ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ex1, ey, 4.2, 0, PI * 2); ctx.moveTo(ex2 + 4.2, ey); ctx.arc(ex2, ey, 4.2, 0, PI * 2); ctx.stroke(); ctx.lineWidth = 2.2; }
    if (look.monocle) { ctx.lineWidth = 1.4; ctx.strokeStyle = '#c9a227'; ctx.beginPath(); ctx.arc(ex2, ey, 4.5, 0, PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ex2 + 3 * f, ey + 3); ctx.quadraticCurveTo(ex2 + 6 * f, ey + 12, ex2, ey + 16); ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2.2; }
    if (e === 'angry') { ln(ex1 - 3, ey - 6, ex1 + 3, ey - 4); ln(ex2 - 3, ey - 4, ex2 + 3, ey - 6); }
    if (e === 'worried' || e === 'sad') { ln(ex1 - 3, ey - 4, ex1 + 3, ey - 6); ln(ex2 - 3, ey - 6, ex2 + 3, ey - 4); }
    // mouth
    const mx = 5 * f, my = 6;
    if (talk && Math.floor(t * 12) % 2 === 0) { ctx.beginPath(); ctx.ellipse(mx, my + 1, 3.2, 3.8, 0, 0, PI * 2); ctx.fill(); }
    else if (e === 'happy' || e === 'grin' || e === 'smug') { ctx.beginPath(); ctx.arc(mx, my - 2, e === 'grin' ? 5 : 4, 0.2, PI - 0.2); if (e === 'grin') { ctx.closePath(); ctx.fill(); } else ctx.stroke(); }
    else if (e === 'shock' || e === 'scream') { ctx.beginPath(); ctx.ellipse(mx, my + 1, 3, 4.5, 0, 0, PI * 2); ctx.fill(); }
    else if (e === 'sad' || e === 'angry') { ctx.beginPath(); ctx.arc(mx, my + 3, 4, PI + 0.3, -0.3); ctx.stroke(); }
    else if (e === 'dead' || e === 'dizzy') { ctx.beginPath(); ctx.moveTo(mx - 4, my); ctx.quadraticCurveTo(mx - 2, my - 3, mx, my); ctx.quadraticCurveTo(mx + 2, my + 3, mx + 4, my); ctx.stroke(); }
    else if (e === 'worried') { ln(mx - 3, my + 1, mx + 3, my); }
    else ln(mx - 3, my, mx + 3, my);
    if (look.stache === true) { ctx.fillStyle = '#161616'; ctx.beginPath(); ctx.ellipse(mx, my - 3, 6, 2.6, 0, 0, PI * 2); ctx.fill(); }
    if (look.stache === 'curl') { ctx.strokeStyle = '#161616'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my - 3); ctx.quadraticCurveTo(mx + 7, my - 5, mx + 8, my - 9); ctx.moveTo(mx, my - 3); ctx.quadraticCurveTo(mx - 7, my - 5, mx - 8, my - 9); ctx.stroke(); }
    if (look.stubble) { ctx.fillStyle = '#777'; for (let i = 0; i < 7; i++) dot(mx - 7 + i * 2.3, my + 4 + (i % 2), 0.8); }
  }

  function drawHat(ctx, look, f, t) {
    const h = look.hat;
    if (look.hair === 'tuft') { ctx.strokeStyle = '#161616'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4 * f, -14); ctx.lineTo(-10 * f, -25); ctx.moveTo(0, -15); ctx.lineTo(-2 * f, -27); ctx.moveTo(4 * f, -14); ctx.lineTo(7 * f, -24); ctx.stroke(); }
    if (look.hair === 'flat') { ctx.fillStyle = '#161616'; ctx.beginPath(); ctx.arc(0, -3, 15.5, PI + 0.3, -0.3); ctx.fill(); }
    if (look.hair === 'wild') { ctx.strokeStyle = '#888'; ctx.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 4, -13); ctx.lineTo(i * 7 + sin(t * 5 + i) * 2, -22 - abs(i) * -1); ctx.stroke(); } }
    if (look.goggles) { ctx.fillStyle = look.goggles; ctx.fillRect(-15, -11, 30, 4); U.circle(ctx, 2 * f, -10, 5, { fill: '#9fd3ff', lw: 2 }); U.circle(ctx, 11 * f, -10, 5, { fill: '#9fd3ff', lw: 2 }); }
    if (!h) return;
    ctx.fillStyle = look.hatColor; ctx.strokeStyle = '#161616'; ctx.lineWidth = 2;
    if (h === 'cap' || h === 'bigcap') {
      const big = h === 'bigcap' ? 1.25 : 1;
      ctx.beginPath(); ctx.ellipse(0, -11, 15 * big, 9 * big, 0, PI, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(22 * f * big, -9); ctx.lineTo(18 * f * big, -6); ctx.lineTo(-2 * f, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e6c33a'; ctx.beginPath(); ctx.arc(2 * f, -15 * big, 2.5, 0, PI * 2); ctx.fill();
    } else if (h === 'top') {
      ctx.fillRect(-11, -42, 22, 30); ctx.strokeRect(-11, -42, 22, 30); ctx.fillRect(-18, -14, 36, 4); ctx.strokeRect(-18, -14, 36, 4);
      ctx.fillStyle = '#c9a227'; ctx.fillRect(-11, -20, 22, 4);
    } else if (h === 'beanie') {
      ctx.beginPath(); ctx.arc(0, -7, 15, PI, 0); ctx.fill(); ctx.stroke(); U.circle(ctx, 0, -23, 4, { fill: look.hatColor, lw: 1.5 });
    } else if (h === 'bandana') {
      ctx.beginPath(); ctx.arc(0, -5, 15.5, PI + 0.2, -0.2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14 * f, -6); ctx.lineTo(-24 * f, -2 + sin(t * 8) * 2); ctx.lineTo(-22 * f, 4); ctx.closePath(); ctx.fill();
    } else if (h === 'crown') {
      ctx.fillStyle = '#e8c23a'; ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(-12, -26); ctx.lineTo(-6, -18); ctx.lineTo(0, -28); ctx.lineTo(6, -18); ctx.lineTo(12, -26); ctx.lineTo(12, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Items held in the front hand: emoji strings or custom-drawn gadgets.
  function drawHeld(ctx, item, x, y, f, t) {
    ctx.save(); ctx.translate(x, y);
    if (f < 0) ctx.scale(-1, 1);
    const ITEMS = {
      drill: () => { U.rect(ctx, -4, -9, 26, 14, { fill: '#e0a21b', lw: 2 }); U.rect(ctx, -2, 3, 9, 16, { fill: '#555', lw: 2 }); ctx.beginPath(); ctx.moveTo(22, -2); ctx.lineTo(38, 0); ctx.lineTo(22, 1); ctx.fillStyle = '#aaa'; ctx.fill(); ctx.stroke(); },
      hook: () => { ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -14); ctx.moveTo(14, -14); ctx.arc(14, -20, 6, PI * 0.5, PI * 2.2); ctx.stroke(); },
      ray: () => { U.rect(ctx, -4, -10, 30, 12, { fill: '#6cc3e8', lw: 2 }); U.rect(ctx, -2, 0, 8, 14, { fill: '#333', lw: 2 }); U.circle(ctx, 28, -4, 5 + sin(t * 20), { fill: '#b8f2ff', lw: 2 }); },
      remote: () => { U.rect(ctx, -6, -18, 14, 24, { fill: '#888', lw: 2 }); U.circle(ctx, 1, -10, 3.5, { fill: (t % 0.5) < 0.25 ? '#ff4040' : '#600', lw: 1 }); ctx.strokeStyle = '#161616'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, -18); ctx.lineTo(10, -30); ctx.stroke(); },
      pole: () => { ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 10); ctx.lineTo(90, -20); ctx.stroke(); },
      stetho: () => { ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 10, 18, 2); ctx.stroke(); U.circle(ctx, 20, 2, 5, { fill: '#bbb', lw: 2 }); },
      pan: () => { ctx.strokeStyle = '#333'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, -12); ctx.stroke(); ctx.beginPath(); ctx.ellipse(22, -24, 14, 10, -0.6, 0, PI * 2); ctx.fillStyle = '#3a3a3a'; ctx.fill(); ctx.stroke(); },
      bags: () => { for (let i = 0; i < 2; i++) { U.circle(ctx, 4 + i * 16, 14, 12, { fill: '#c8b07a', lw: 2, seed: i }); U.text(ctx, '$', 4 + i * 16, 16, { size: 13 }); } },
    };
    if (ITEMS[item]) ITEMS[item](); else U.emoji(ctx, item, 6, -4, 30);
    ctx.restore();
  }

  return { draw, ANIMS, LOOKS, drawHeld };
})();
