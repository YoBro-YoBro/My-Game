'use strict';
// Timeline compiler: turns a compact list of ops into time-stamped events.
// State at any time t = initial state + every event with t0 <= t applied in order.
//
// Ops (blocking ops advance the clock; others don't):
//  ['w',who,x,dur?] walk   ['r',who,x,dur?] run   ['sn',who,x,dur?] sneak    (blocking)
//  ['j',who,x,h=120,dur=.7,y?] jump arc            ['m',who,{x,y,rot,scale},dur,ease]  tween (blocking)
//  ['a',who,anim] ['f',who,face] ['e',who,expr] ['hold',who,item|null] ['h',who,hidden] ['set',who,{...}]
//  ['s',who,text,dur?] speech (blocking)  ['S',who,text,dur] speech (non-blocking)
//  ['t',dur] wait   ['cap',text,dur=1.8] full-screen caption card (blocking)
//  ['x',fx,x,y,opts] particles   ['snd',name]   ['shake',amt,dur]   ['flash',color,dur]
//  ['p',id,{...},dur=0,ease] prop tween/set   ['P',id,def] add prop   ['A',who,def] add actor
//  ['||',[ops],[ops],...] run tracks in parallel   ['cam',{x,y,z},dur,ease]   ['dark',alpha,dur]
const TL = (() => {
  const SPEED = { w: 230, r: 520, sn: 140 };
  const clone = o => JSON.parse(JSON.stringify(o));

  function defaultActor(d) { return Object.assign({ x: 640, y: GY, face: 1, anim: 'idle', animT0: 0, expr: 'n', scale: 1, rot: 0, hidden: false, hold: null, bubble: null }, d); }

  function makeInit(node) {
    const st = { actors: {}, props: {}, cam: { x: 640, y: 360, z: 1 }, dark: 0, caption: null };
    for (const [id, d] of Object.entries(node.cast || {})) st.actors[id] = defaultActor(d);
    for (const [id, d] of Object.entries(node.props || {})) st.props[id] = Object.assign({ x: 640, y: GY }, d);
    return st;
  }

  function compile(init, ops) {
    const st = clone(init), events = [];
    const ev = (t0, t1, fn, once) => events.push({ t0, t1, fn, once });
    const actor = (who) => { if (!st.actors[who]) throw new Error('Unknown actor "' + who + '"'); return st.actors[who]; };

    function run(list, t) {
      for (const op of list) t = step(op, t);
      return t;
    }
    function setAnim(who, anim, t) { ev(t, t, S => { const a = S.actors[who]; if (a) { a.anim = anim; a.animT0 = t; } }); actor(who).anim = anim; }

    function step(op, t) {
      const [k, who] = op;
      switch (k) {
        case 'w': case 'r': case 'sn': {
          const a = actor(who), from = a.x, to = op[2];
          const dur = op[3] || Math.max(0.25, Math.abs(to - from) / SPEED[k]);
          const face = to === from ? a.face : Math.sign(to - from);
          const anim = { w: 'walk', r: 'run', sn: 'sneak' }[k];
          ev(t, t, S => { const A = S.actors[who]; A.anim = anim; A.animT0 = t; A.face = face; });
          ev(t, t + dur, (S, p) => { S.actors[who].x = U.lerp(from, to, p); });
          ev(t + dur, t + dur, S => { const A = S.actors[who]; A.anim = 'idle'; A.animT0 = t + dur; });
          a.x = to; a.face = face; a.anim = 'idle';
          return t + dur;
        }
        case 'j': {
          const a = actor(who), fx = a.x, fy = a.y, tx = op[2], h = op[3] ?? 120, dur = op[4] ?? 0.7, ty = op[5] ?? a.y;
          const face = tx === fx ? a.face : Math.sign(tx - fx);
          ev(t, t, S => { const A = S.actors[who]; A.anim = 'jump'; A.animT0 = t; A.face = face; });
          ev(t, t + dur, (S, p) => { const A = S.actors[who]; A.x = U.lerp(fx, tx, p); A.y = U.lerp(fy, ty, p) - h * 4 * p * (1 - p); });
          ev(t + dur, t + dur, S => { const A = S.actors[who]; A.anim = 'idle'; A.animT0 = t + dur; });
          a.x = tx; a.y = ty; a.face = face; a.anim = 'idle';
          return t + dur;
        }
        case 'm': {
          const a = actor(who), to = op[2], dur = op[3] ?? 0.5, e = U.ease[op[4] || 'inOut'];
          const from = {}; for (const key in to) from[key] = a[key];
          ev(t, t + dur, (S, p) => { const A = S.actors[who], q = e(p); for (const key in to) A[key] = U.lerp(from[key], to[key], q); });
          Object.assign(a, to);
          return t + dur;
        }
        case 'a': setAnim(who, op[2], t); return t;
        case 'f': { const v = op[2]; ev(t, t, S => { S.actors[who].face = v; }); actor(who).face = v; return t; }
        case 'e': { const v = op[2]; ev(t, t, S => { S.actors[who].expr = v; }); actor(who).expr = v; return t; }
        case 'hold': { const v = op[2] ?? null; ev(t, t, S => { S.actors[who].hold = v; }); actor(who).hold = v; return t; }
        case 'h': { const v = op[2] !== false; ev(t, t, S => { S.actors[who].hidden = v; }); actor(who).hidden = v; return t; }
        case 'set': { const v = op[2]; ev(t, t, S => Object.assign(S.actors[who], v)); Object.assign(actor(who), v); return t; }
        case 's': case 'S': {
          actor(who);
          const text = op[2], dur = op[3] || Math.max(1.3, 0.6 + text.length * 0.045);
          ev(t, t + dur, (S, p) => { S.actors[who].bubble = p < 1 ? { text, el: p * dur } : null; });
          const look = actor(who).look; ev(t, t, null, g => g.voice && g.voice(look, text, dur));
          return k === 's' ? t + dur : t;
        }
        case 't': return t + op[1];
        case 'cap': { const text = op[1], dur = op[2] || 1.8; ev(t, t + dur, (S, p) => { S.caption = p < 1 ? { text, p } : null; }); return t + dur; }
        case 'x': { const o = op.slice(1); ev(t, t, null, g => g.fx(...o)); return t; }
        case 'snd': { const n = op[1]; ev(t, t, null, g => { Sound.play(n); if ((n === 'alarm' || n === 'siren') && g.alarm) g.alarm(); }); return t; }
        case 'shake': { const amt = op[1] ?? 10, d = op[2] ?? 0.4; ev(t, t, null, g => g.shake(amt, d)); return t; }
        case 'flash': { const c = op[1] || '#fff', d = op[2] ?? 0.3; ev(t, t, null, g => g.flash(c, d)); return t; }
        case 'p': {
          const id = op[1], to = op[2], dur = op[3] || 0, e = U.ease[op[4] || 'inOut'];
          if (!st.props[id]) throw new Error('Unknown prop "' + id + '"');
          const from = {}; for (const key in to) from[key] = st.props[id][key] ?? (typeof to[key] === 'number' ? 0 : undefined);
          ev(t, t + dur, (S, p) => { const P = S.props[id]; if (!P) return; const q = e(p); for (const key in to) P[key] = (typeof to[key] === 'number' && typeof from[key] === 'number') ? U.lerp(from[key], to[key], q) : (p >= 1 || dur === 0 ? to[key] : from[key]); });
          Object.assign(st.props[id], to);
          return t + dur;
        }
        case 'P': { const id = op[1], def = Object.assign({ x: 640, y: GY }, op[2]); ev(t, t, S => { S.props[id] = clone(def); }); st.props[id] = clone(def); return t; }
        case 'A': { const def = defaultActor(op[2]); ev(t, t, S => { S.actors[who] = Object.assign(clone(def), { animT0: t }); }); st.actors[who] = clone(def); return t; }
        case '||': { let end = t; for (const track of op.slice(1)) end = Math.max(end, run(track, t)); return end; }
        case 'cam': { const to = op[1], dur = op[2] ?? 0.6, e = U.ease[op[3] || 'inOut']; const from = Object.assign({}, st.cam); ev(t, t + dur, (S, p) => { const q = e(p); for (const key in to) S.cam[key] = U.lerp(from[key], to[key], q); }); Object.assign(st.cam, to); return t + dur; }
        case 'dark': { const to = op[1], dur = op[2] ?? 0.3, from = st.dark; ev(t, t + dur, (S, p) => { S.dark = U.lerp(from, to, p); }); st.dark = to; return t + dur; }
        default: throw new Error('Unknown op "' + k + '"');
      }
    }
    const dur = run(ops || [], 0);
    // stable sort by start time keeps same-time events in authoring order
    events.forEach((e, i) => (e.i = i));
    events.sort((a, b) => a.t0 - b.t0 || a.i - b.i);
    // the end state must not carry transient things
    for (const a of Object.values(st.actors)) a.bubble = null;
    st.caption = null;
    return { events, dur, end: st, init };
  }

  // Evaluate state at time t.
  function evaluate(tl, t) {
    const S = clone(tl.init);
    for (const e of tl.events) {
      if (e.t0 > t) break;
      if (!e.fn) continue;
      const p = e.t1 > e.t0 ? U.clamp((t - e.t0) / (e.t1 - e.t0)) : 1;
      e.fn(S, p);
    }
    return S;
  }
  // Fire one-shot side effects (sound, particles) crossed between t0 (exclusive) and t1 (inclusive).
  function fire(tl, from, to, game) {
    for (const e of tl.events) {
      if (e.t0 > to) break;
      if (e.once && e.t0 > from) e.once(game);
    }
  }
  return { compile, evaluate, fire, makeInit, clone };
})();
