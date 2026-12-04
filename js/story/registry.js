'use strict';
// Story graph. Node kinds:
//  decision: a scene with an intro animation, narration text and choices
//  fail:     a failure animation + card (title/text), then retry
//  success:  a transitional animation that leads to `next`
//  ending:   a chapter ending (sets flags, unlocks the next chapter)
// Outcome nodes inherit background, cast and props from the end of their `from` decision's intro.
const Story = (() => {
  const nodes = {}, chapters = {};
  const add = kind => (id, def) => {
    if (nodes[id]) throw new Error('Duplicate node ' + id);
    nodes[id] = Object.assign({ id, kind, ch: +id.match(/^c(\d)/)[1] }, def);
  };
  const D = add('decision'), F = add('fail'), S = add('success'), E = add('ending');
  function chapter(n, meta) { chapters[n] = Object.assign({ n }, meta); }

  const get = id => { const n = nodes[id]; if (!n) throw new Error('Missing story node ' + id); return n; };
  const resolve = (v, ctx) => (typeof v === 'function' ? v(ctx) : v);
  const bgOf = id => { const n = get(id); return n.bg || (n.from ? bgOf(n.from) : 'title'); };
  const musicOf = id => { const n = get(id); return n.music || (n.from ? musicOf(n.from) : chapters[n.ch].music); };
  const ambOf = id => { const n = get(id); return n.amb || (n.from ? ambOf(n.from) : chapters[n.ch].amb || 'none'); };

  // Initial scene state for a node given the flag context.
  function initFor(id, ctx) {
    const n = get(id);
    if (n.cast && !n.from) return TL.makeInit({ cast: resolve(n.cast, ctx), props: resolve(n.props, ctx) });
    if (n.from) {
      const base = initFor(n.from, ctx), intro = resolve(get(n.from).intro, ctx) || [];
      return TL.compile(base, intro).end;
    }
    return TL.makeInit({});
  }
  const all = () => Object.values(nodes);
  const inCh = (ch, kind) => all().filter(n => n.ch === ch && (!kind || n.kind === kind));
  return { D, F, S, E, chapter, get, resolve, initFor, bgOf, musicOf, ambOf, all, inCh, chapters, nodes };
})();
const { D, F, S, E } = Story;
