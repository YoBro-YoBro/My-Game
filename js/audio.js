'use strict';
// All audio is synthesized at runtime with WebAudio: no external sound files, no licensing issues.
const Sound = (() => {
  let ac = null, master, musicBus, sfxBus, ambBus, noiseBuf, ambSrc = null, ambFilter = null;
  const vol = { music: 0.5, sfx: 0.8, amb: 0.35 };
  let song = null, songName = null, step = 0, nextT = 0, timer = null;

  function init() {
    if (ac) return true;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); ambBus = ac.createGain();
    [musicBus, sfxBus, ambBus].forEach(g => g.connect(master));
    applyVol();
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(schedule, 25);
    return true;
  }
  function resume() { if (!ac) init(); if (ac && ac.state === 'suspended') ac.resume(); }
  function applyVol() {
    if (!ac) return;
    musicBus.gain.value = vol.music * 0.55; sfxBus.gain.value = vol.sfx; ambBus.gain.value = vol.amb * 0.5;
  }
  function setVolumes(v) { Object.assign(vol, v); applyVol(); }

  function tone({ f = 440, f2, type = 'square', dur = 0.15, v = 0.25, at = 0, when = 0, bus, lp, vib }) {
    if (!ac) return;
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * 0.03; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise({ dur = 0.2, v = 0.3, f = 1200, f2, type = 'lowpass', q = 1, when = 0, bus }) {
    if (!ac) return;
    const t = ac.currentTime + when, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(bus || sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const seq = (notes, gap, opts) => notes.forEach((n, i) => tone({ ...opts, f: n, when: i * gap }));

  const SFX = {
    click: () => tone({ f: 700, f2: 950, type: 'triangle', dur: 0.07, v: 0.18 }),
    hover: () => tone({ f: 520, type: 'sine', dur: 0.04, v: 0.06 }),
    back: () => tone({ f: 500, f2: 320, type: 'triangle', dur: 0.09, v: 0.15 }),
    whoosh: () => noise({ dur: 0.35, v: 0.35, f: 400, f2: 3000, type: 'bandpass', q: 2 }),
    boing: () => tone({ f: 180, f2: 620, type: 'sine', dur: 0.35, v: 0.35, vib: 18 }),
    crash: () => { noise({ dur: 0.5, v: 0.6, f: 3000, f2: 400 }); tone({ f: 90, f2: 40, type: 'sawtooth', dur: 0.3, v: 0.3, lp: 600 }); },
    boom: () => { noise({ dur: 1.2, v: 0.9, f: 900, f2: 60 }); tone({ f: 70, f2: 25, type: 'sine', dur: 0.9, v: 0.7 }); },
    fail: () => { [392, 370, 349].forEach((f, i) => tone({ f, type: 'sawtooth', dur: 0.32, v: 0.22, when: i * 0.34, lp: 900 })); tone({ f: 330, f2: 300, type: 'sawtooth', dur: 1.0, v: 0.22, when: 1.02, lp: 900, vib: 6 }); },
    success: () => seq([523, 659, 784, 1047], 0.09, { type: 'square', dur: 0.2, v: 0.14, lp: 3000 }),
    fanfare: () => { seq([523, 523, 523, 659, 784], 0.12, { type: 'square', dur: 0.16, v: 0.14, lp: 3500 }); tone({ f: 1047, type: 'square', dur: 0.8, v: 0.14, when: 0.62, lp: 3500 }); tone({ f: 262, type: 'triangle', dur: 1.2, v: 0.25, when: 0.6 }); },
    step: () => noise({ dur: 0.05, v: 0.15, f: 500 }),
    laser: () => tone({ f: 1800, f2: 200, type: 'sawtooth', dur: 0.25, v: 0.15, lp: 4000 }),
    zap: () => { tone({ f: 120, f2: 1400, type: 'square', dur: 0.3, v: 0.18 }); noise({ dur: 0.3, v: 0.2, f: 5000, type: 'highpass' }); },
    alarm: () => { for (let i = 0; i < 4; i++) tone({ f: 880, f2: 660, type: 'square', dur: 0.28, v: 0.12, when: i * 0.3, lp: 2500 }); },
    punch: () => { noise({ dur: 0.12, v: 0.6, f: 900 }); tone({ f: 160, f2: 60, type: 'sine', dur: 0.12, v: 0.5 }); },
    clang: () => { [520, 1310, 2090].forEach(f => tone({ f, type: 'triangle', dur: 1.1, v: 0.12 })); },
    splash: () => noise({ dur: 0.6, v: 0.4, f: 2500, f2: 500, type: 'bandpass', q: 0.8 }),
    ding: () => tone({ f: 1320, type: 'sine', dur: 0.6, v: 0.2 }),
    pop: () => tone({ f: 300, f2: 900, type: 'sine', dur: 0.08, v: 0.3 }),
    slide: () => tone({ f: 1400, f2: 180, type: 'sine', dur: 0.9, v: 0.18 }),
    rise: () => tone({ f: 200, f2: 1400, type: 'sine', dur: 0.9, v: 0.15 }),
    drill: () => { for (let i = 0; i < 6; i++) tone({ f: 220, f2: 260, type: 'sawtooth', dur: 0.14, v: 0.08, when: i * 0.15, lp: 1500 }); },
    beep: () => tone({ f: 990, type: 'square', dur: 0.08, v: 0.1 }),
    error: () => { tone({ f: 200, type: 'square', dur: 0.25, v: 0.15 }); tone({ f: 150, type: 'square', dur: 0.3, v: 0.15, when: 0.15 }); },
    coin: () => { tone({ f: 988, type: 'square', dur: 0.08, v: 0.12 }); tone({ f: 1319, type: 'square', dur: 0.3, v: 0.12, when: 0.08 }); },
    chime: () => seq([784, 988, 1175, 1568], 0.07, { type: 'triangle', dur: 0.4, v: 0.15 }),
    engine: () => { for (let i = 0; i < 8; i++) tone({ f: 60 + i * 6, type: 'sawtooth', dur: 0.12, v: 0.12, when: i * 0.1, lp: 500 }); },
    scrape: () => { for (let i = 0; i < 5; i++) noise({ dur: 0.12, v: 0.2, f: 2500, type: 'bandpass', q: 3, when: i * 0.2 }); },
    teleport: () => { tone({ f: 300, f2: 2400, type: 'sine', dur: 0.4, v: 0.2, vib: 30 }); },
    gulp: () => { tone({ f: 300, f2: 120, type: 'sine', dur: 0.12, v: 0.25 }); },
    honk: () => { tone({ f: 330, type: 'sawtooth', dur: 0.25, v: 0.15, lp: 1200 }); tone({ f: 415, type: 'sawtooth', dur: 0.25, v: 0.12, lp: 1200 }); },
    siren: () => { for (let i = 0; i < 3; i++) { tone({ f: 700, f2: 1000, type: 'triangle', dur: 0.4, v: 0.12, when: i * 0.8 }); tone({ f: 1000, f2: 700, type: 'triangle', dur: 0.4, v: 0.12, when: i * 0.8 + 0.4 }); } },
    bark: () => { tone({ f: 500, f2: 250, type: 'sawtooth', dur: 0.12, v: 0.2, lp: 1500 }); tone({ f: 520, f2: 240, type: 'sawtooth', dur: 0.12, v: 0.2, lp: 1500, when: 0.2 }); },
    squeak: () => tone({ f: 1800, f2: 2600, type: 'sine', dur: 0.1, v: 0.15 }),
    laugh: () => { for (let i = 0; i < 5; i++) tone({ f: 300 - i * 15, f2: 220 - i * 10, type: 'triangle', dur: 0.12, v: 0.2, when: i * 0.15 }); },
    sneeze: () => { tone({ f: 400, f2: 900, type: 'triangle', dur: 0.4, v: 0.15 }); noise({ dur: 0.3, v: 0.5, f: 3000, when: 0.45 }); },
    rumble: () => { noise({ dur: 1.5, v: 0.5, f: 200 }); tone({ f: 45, type: 'sawtooth', dur: 1.5, v: 0.2, lp: 200 }); },
    whistle: () => seq([880, 988, 880, 784], 0.15, { type: 'sine', dur: 0.15, v: 0.12 }),
    buzz: () => { for (let i = 0; i < 10; i++) tone({ f: 220 + Math.random() * 60, type: 'sawtooth', dur: 0.1, v: 0.05, when: i * 0.08, lp: 900 }); },
    unlock: () => { tone({ f: 600, type: 'square', dur: 0.06, v: 0.12 }); tone({ f: 900, type: 'square', dur: 0.15, v: 0.12, when: 0.08 }); noise({ dur: 0.15, v: 0.3, f: 800, when: 0.2 }); },
    tick: () => tone({ f: 2200, type: 'square', dur: 0.02, v: 0.08 }),
  };
  // Character "voice": a babble of vowel-shaped blips at a per-character pitch, timed to the line.
  const PITCH = { milo: 1, rita: 1.4, guard: 0.78, warden: 0.68, baron: 0.66, agent: 0.72, crew: 0.85, teller: 1.25, citizen: 1.1, citizen2: 1.4, janitor: 0.8, sci: 1.1, inmate: 0.62 };
  const FORMANT = { a: 820, e: 560, i: 340, o: 520, u: 380, y: 420 };
  function voice(look, text, dur = 3) {
    if (!ac || vol.sfx <= 0) return;
    const base = 185 * (PITCH[look] ?? PITCH[String(look).split('_')[0]] ?? 1);
    const syl = String(text).replace(/\([^)]*\)/g, '').match(/[aeiouy]+[^aeiouy\s.!?,]*|[.!?,]/gi) || [];
    let tt = 0;
    for (const s of syl) {
      if (tt > dur * 0.92) break;
      if (/[.!?,]/.test(s)) { tt += 0.13; continue; }
      const t0 = ac.currentTime + tt, o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain();
      const f = base * (0.9 + Math.random() * 0.22) * (/[!?]/.test(text) ? 1.06 : 1);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 0.94, t0 + 0.08);
      bp.type = 'bandpass'; bp.frequency.value = FORMANT[s[0].toLowerCase()] || 600; bp.Q.value = 2.5;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);
      o.connect(bp); bp.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + 0.1);
      tt += 0.078 + Math.random() * 0.03;
    }
  }
  function play(name) { if (!ac || !SFX[name]) return; try { SFX[name](); } catch (e) { /* audio is best-effort */ } }

  // ---- Music: a tiny chord-based sequencer. Each song = progression + rhythm patterns.
  const N = { C: 48, Db: 49, D: 50, Eb: 51, E: 52, F: 53, Gb: 54, G: 55, Ab: 56, A: 57, Bb: 58, B: 59 };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = {
    menu: { bpm: 116, prog: ['C', 'G', 'A-', 'F'], bass: 'x.....x.x.....x.', lead: [2, -1, 1, -1, 0, -1, 1, 2, 3, -1, 2, -1, 1, -1, -1, -1], lw: 'triangle', dr: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' } },
    sneak: { bpm: 92, prog: ['A-', 'A-', 'F', 'E'], bass: 'x...x...x...x...', lead: [0, -1, -1, 2, -1, -1, 1, -1, -1, -1, 3, -1, 2, -1, -1, -1], lw: 'square', short: true, dr: { k: 'x.......x.......', s: '........', h: 'x.x.x.x.x.x.x.x.' } },
    heist: { bpm: 108, prog: ['E-', 'C', 'D', 'B'], bass: 'x..x..x.x..x..x.', lead: [0, 2, -1, 1, 3, -1, 2, -1, 0, -1, 4, 3, -1, 1, -1, -1], lw: 'square', short: true, dr: { k: 'x..x....x..x....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' } },
    sky: { bpm: 124, prog: ['F', 'C', 'D-', 'Bb'], bass: 'x.x...x.x.x...x.', lead: [4, -1, 3, 2, -1, 1, 2, -1, 3, -1, -1, 2, 1, -1, 0, -1], lw: 'triangle', dr: { k: 'x...x...x...x...', s: '....x.......x.x.', h: '..x...x...x...x.' } },
    action: { bpm: 150, prog: ['D-', 'Bb', 'C', 'A'], bass: 'x.xxx.xxx.xxx.xx', lead: [0, 1, 2, 1, 3, 2, 1, -1, 0, 1, 2, 3, 4, -1, 3, -1], lw: 'sawtooth', dr: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' } },
    final: { bpm: 138, prog: ['C-', 'Ab', 'Bb', 'G'], bass: 'x.x.x.x.x.x.x.x.', lead: [4, -1, -1, 3, -1, -1, 2, -1, 3, -1, 2, -1, 1, -1, 0, -1], lw: 'sawtooth', dr: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' } },
    calm: { bpm: 84, prog: ['F', 'A-', 'Bb', 'C'], bass: 'x.......x.......', lead: [2, -1, -1, -1, 1, -1, -1, -1, 0, -1, 1, -1, 2, -1, -1, -1], lw: 'sine', dr: { k: 'x...............', s: '................', h: '....x.......x...' } },
  };
  function chordTones(name) {
    const minor = name.endsWith('-'), root = N[name.replace('-', '')];
    return { root, tones: (minor ? [0, 3, 7, 12, 15] : [0, 4, 7, 12, 16]).map(i => root + 12 + i) };
  }
  function setMusic(name) {
    if (name === songName) return;
    songName = name; song = SONGS[name] || null; step = 0;
    if (ac) nextT = ac.currentTime + 0.1;
  }
  function schedule() {
    if (!ac || !song || ac.state !== 'running' || vol.music <= 0) { if (ac) nextT = Math.max(nextT, ac.currentTime + 0.05); return; }
    const sp = 60 / song.bpm / 4;
    while (nextT < ac.currentTime + 0.12) {
      const s = step % 16, bar = Math.floor(step / 16) % song.prog.length;
      const { root, tones } = chordTones(song.prog[bar]);
      const when = nextT - ac.currentTime;
      if (song.bass[s] === 'x') tone({ f: mtof(root - 12 + (s % 8 === 6 ? 7 : 0)), type: 'triangle', dur: sp * 1.8, v: 0.32, when, bus: musicBus });
      const li = song.lead[s];
      // every other loop the melody climbs an octave for variety
      if (li >= 0) tone({ f: mtof(tones[li] + (Math.floor(step / 64) % 2 ? 12 : 0)), type: song.lw, dur: sp * (song.short ? 0.9 : 1.8), v: song.lw === 'sine' ? 0.14 : 0.07, when, bus: musicBus, lp: 2600 });
      if (song.dr.k[s] === 'x') tone({ f: 120, f2: 40, type: 'sine', dur: 0.15, v: 0.5, when, bus: musicBus });
      if (song.dr.s[s] === 'x') noise({ dur: 0.12, v: 0.22, f: 1800, type: 'bandpass', when, bus: musicBus });
      if (song.dr.h[s] === 'x') noise({ dur: 0.03, v: 0.08, f: 7000, type: 'highpass', when, bus: musicBus });
      nextT += sp; step++;
    }
  }

  // ---- Ambient beds: filtered looping noise.
  const AMB = { none: null, wind: [500, 0.5], hum: [140, 0.45], night: [2200, 0.12], crowd: [900, 0.3], rain: [3000, 0.25], vault: [90, 0.5] };
  function setAmbient(kind) {
    if (!ac) return;
    if (ambSrc) { try { ambSrc.stop(); } catch (e) {} ambSrc = null; }
    const a = AMB[kind]; if (!a) return;
    ambSrc = ac.createBufferSource(); ambSrc.buffer = noiseBuf; ambSrc.loop = true;
    ambFilter = ac.createBiquadFilter(); ambFilter.type = 'lowpass'; ambFilter.frequency.value = a[0];
    const g = ac.createGain(); g.gain.value = a[1];
    ambSrc.connect(ambFilter); ambFilter.connect(g); g.connect(ambBus); ambSrc.start();
  }
  return { init, resume, play, voice, setMusic, setAmbient, setVolumes, has: n => !!SFX[n], names: () => Object.keys(SFX) };
})();
