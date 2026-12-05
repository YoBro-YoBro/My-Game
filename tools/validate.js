// Story graph self-check: node tools/validate.js
// Loads the story in a sandbox and verifies every node compiles, every link resolves,
// every asset name used by a timeline exists, and each chapter can be finished with no flags.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sandbox = { console, Math, JSON, Object, Array, String, Number, Error, performance: { now: () => 0 }, document: { createElement: () => ({ getContext: () => ({}) }) } };
vm.createContext(sandbox);
const files = ['util', 'audio', 'stickman', 'props', 'backgrounds', 'timeline', 'story/registry', 'story/ch1', 'story/ch2', 'story/ch3', 'story/ch4', 'story/ch5', 'story/ch6'];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const (\w+) =/gm, 'var $1 =').replace(/^const \{ D, F, S, E \} =/m, 'var { D, F, S, E } ='), sandbox, { filename: f });
const { Story, TL, Stick, Props, BG, Sound } = sandbox;
const FX = ['boom', 'smoke', 'dust', 'spark', 'debris', 'splash', 'stars', 'hearts', 'sweat', 'confetti', 'money', 'feathers', 'zzz', 'text', 'crumbs', 'bees', 'notes', 'twinkle', 'ink', 'fire'];
const errs = [], warn = [];
const flagSets = [{}, { rita: 1, syndicate: 1, airship: 1, hero: 1, decoy: 1, style_gadget: 1, style_stealth: 1, space: 1 }];
const runSets = [{}, { app_bureau: 1, app_rita: 1 }];

function checkOps(id, ops) {
  for (const op of ops) {
    if (op[0] === '||') { op.slice(1).forEach(t => checkOps(id, t)); continue; }
    if (op[0] === 'snd' && !Sound.has(op[1])) errs.push(`${id}: unknown sound ${op[1]}`);
    if (op[0] === 'x' && !FX.includes(op[1])) errs.push(`${id}: unknown fx ${op[1]}`);
    if (op[0] === 'a' && !Stick.ANIMS[op[2]]) errs.push(`${id}: unknown anim ${op[2]}`);
    if (op[0] === 'P' && !Props.types[op[2].type]) errs.push(`${id}: unknown prop type ${op[2].type}`);
    if ((op[0] === 'A') && !Stick.LOOKS[op[2].look]) errs.push(`${id}: unknown look ${op[2].look}`);
    if (op[0] === 'set' && op[2].look && !Stick.LOOKS[op[2].look]) errs.push(`${id}: unknown look ${op[2].look}`);
  }
}
// nodes behind a requirement are only ever played with that flag set
const gate = {};
for (const n of Story.all()) for (const ch of n.choices || []) if (ch.req) gate[ch.to] = ch.req;
let counts = { decision: 0, fail: 0, success: 0, ending: 0, choices: 0 };
for (const n of Story.all()) {
  counts[n.kind]++;
  for (const flags of flagSets) for (const run of runSets) {
    const c = { flags, run };
    if (gate[n.id] && !flags[gate[n.id]] && !run[gate[n.id]]) continue;
    try {
      const init = Story.initFor(n.id, c);
      for (const a of Object.values(init.actors)) if (!Stick.LOOKS[a.look]) errs.push(`${n.id}: unknown look ${a.look}`);
      for (const p of Object.values(init.props)) if (!Props.types[p.type]) errs.push(`${n.id}: unknown prop ${p.type}`);
      const ops = (n.kind === 'decision' ? Story.resolve(n.intro, c) : Story.resolve(n.anim, c)) || [];
      checkOps(n.id, ops); if (n.anim3d) { checkOps(n.id, n.anim3d); TL.compile(init, n.anim3d); }
      const tl = TL.compile(init, ops);
      TL.evaluate(tl, tl.dur / 2); TL.evaluate(tl, tl.dur);
      if (n.kind !== 'decision' && tl.dur < 1) warn.push(`${n.id}: very short animation (${tl.dur.toFixed(1)}s)`);
      if (n.kind === 'decision') Story.resolve(n.text, c);
    } catch (e) { errs.push(`${n.id} [${JSON.stringify(flags).length > 2 ? 'flags' : 'noflags'}/${Object.keys(run).join(',') || '-'}]: ${e.message}`); }
  }
  if (n.from && !Story.nodes[n.from]) errs.push(`${n.id}: missing from ${n.from}`);
  if (n.next && !Story.nodes[n.next]) errs.push(`${n.id}: missing next ${n.next}`);
  if (n.kind === 'fail' && (!n.title || !n.text)) errs.push(`${n.id}: fail without title/text`);
  if (n.kind === 'ending' && !n.ending) errs.push(`${n.id}: ending without card`);
  if (n.kind === 'decision') for (const ch of n.choices) {
    counts.choices++;
    for (const t of [ch.to, ch.fail, ch.cond && ch.cond.to, ch.cond && ch.cond.else].filter(Boolean)) if (!Story.nodes[t]) errs.push(`${n.id}: choice "${ch.label}" -> missing ${t}`);
    if (ch.act && !ch.fail) errs.push(`${n.id}: act choice "${ch.label}" has no fail node`);
    if (!ch.to && !ch.cond) errs.push(`${n.id}: choice "${ch.label}" has no target`);
  }
}
// Every outcome node must be reachable from some choice.
const targets = new Set();
for (const n of Story.all()) { if (n.next) targets.add(n.next); for (const ch of n.choices || []) [ch.to, ch.fail, ch.cond && ch.cond.to, ch.cond && ch.cond.else].forEach(t => t && targets.add(t)); }
for (const n of Story.all()) if (!targets.has(n.id) && Story.chapters[n.ch].start !== n.id) errs.push(`${n.id}: unreachable`);
// Each chapter must be finishable with no flags at all.
for (const ch of Object.values(Story.chapters)) {
  const seen = new Set(), q = [ch.start]; let ok = false;
  while (q.length) { const id = q.shift(); if (seen.has(id)) continue; seen.add(id); const n = Story.nodes[id];
    if (n.kind === 'ending') ok = true; if (n.next) q.push(n.next);
    for (const c of n.choices || []) if (!c.req) [c.to, c.cond && c.cond.else].forEach(t => t && q.push(t)); }
  if (!ok) errs.push(`chapter ${ch.n}: cannot be completed without flags`);
}
const c1 = Story.nodes.c1_cell.choices.length + Story.nodes.c1_yard.choices.length + Story.nodes.c1_hall.choices.length;
console.log(`Nodes: ${JSON.stringify(counts)} | chapter 1 choices: ${c1}`);
for (let i = 1; i <= 6; i++) console.log(`  ch${i}: ${Story.inCh(i, 'ending').length} endings, ${Story.inCh(i, 'fail').length} failures`);
warn.forEach(w => console.log('warn:', w));
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('Story OK');
