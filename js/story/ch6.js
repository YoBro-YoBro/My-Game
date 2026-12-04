'use strict';
// The finale reads flags set in chapters 1-5 (rita, syndicate, airship, hero, decoy, style_*, space)
// and "run flags" (app_*) set earlier in this chapter.
Story.chapter(6, { thumb: 'final_deck', title: 'The Final Mission', start: 'c6_brief', music: 'final', amb: 'wind', steps: 3,
  blurb: 'The Syndicate has built a diamond-powered Mega Laser. Every vault in the city, opened at once. Everyone Milo ever met is here.' });

const memo = f => [
  f.rita && 'Rita is on speed-dial',
  f.syndicate && 'you still have your Syndicate badge',
  f.airship && 'you know airship controls',
  f.hero && 'the city loves you',
  f.decoy && 'you kept a fake diamond',
  f.style_gadget && 'the Shrinkotron is charged',
  f.style_stealth && 'your laser-dancing is legendary',
  f.space && 'your rocket pod still works',
].filter(Boolean);

D('c6_brief', {
  step: 1, bg: 'roof', amb: 'night',
  cast: { milo: { look: 'milo', x: 300 }, agent: { look: 'agent', x: 1400, face: -1 } },
  props: { ship: { type: 'airship', x: 760, y: 330, label: 'THE CROWNED COLOSSUS', color: '#7a5aa0' } },
  intro: [['snd', 'engine'], ['s', 'milo', 'That is the biggest airship I have ever seen. And I owned one. Briefly.'], ['w', 'agent', 700],
    ['s', 'agent', 'Quickstep.'], ['f', 'milo', 1], ['e', 'milo', 'shock'], ['s', 'milo', 'Sterling! I swear I only borrowed the hover-bike.'],
    ['s', 'agent', 'Not why I\'m here. The Syndicate bolted the Glimmerheart into a Mega Laser. Target: every bank vault in the city. At once.'],
    ['s', 'agent', 'I hate this. But we need a professional thief.'], ['e', 'milo', 'grin']],
  text: c => { const m = memo(c.flags); return 'The Crowned Colossus hangs over the city, its Mega Laser charging. Everything you\'ve done comes down to this.' + (m.length ? ' Remember: ' + m.join(', ') + '.' : ''); },
  choices: [
    { label: 'Team Up With the Bureau', icon: '🕴️', to: 'c6_s_bureau' },
    { label: 'Syndicate Badge', icon: '👑', to: 'c6_s_badge', req: 'syndicate', reqText: 'Join the Syndicate in Chapter 3' },
    { label: "Rita's Plane", icon: '✈️', to: 'c6_s_plane', req: 'rita', reqText: 'Needs Rita as your partner' },
    { label: 'Rocket Pod', icon: '🚀', to: 'c6_s_rocket', req: 'space', reqText: 'Escape by rocket in Chapter 5' },
    { label: 'Grapple Solo', icon: '🪝', to: 'c6_s_solo' },
    { label: 'Ask for Directions', icon: '🗺️', to: 'c6_f_directions' },
  ],
});

S('c6_s_bureau', { from: 'c6_brief', next: 'c6_core', run: ['app_bureau'],
  anim: [['s', 'milo', 'Fine. Partners. Temporary partners. Very temporary.'], ['a', 'agent', 'hold'], ['s', 'agent', 'Agreed. Try not to steal anything on the way up.'],
    ['snd', 'engine'], ['P', 'heli', { type: 'plane', x: -400, y: 300 }], ['p', 'heli', { x: 500, y: 330 }, 1, 'out'], ['||', [['j', 'milo', 480, 120, 0.6, GY - 230]], [['j', 'agent', 560, 100, 0.6, GY - 230]]],
    ['h', 'milo'], ['h', 'agent'], ['p', 'heli', { x: 900, y: 120 }, 1, 'in']] });

S('c6_s_badge', { from: 'c6_brief', next: 'c6_core', run: ['app_badge'],
  anim: [['hold', 'milo', '👑'], ['a', 'milo', 'holdup'], ['s', 'milo', 'Sorry, Sterling. I have a VIP pass.'], ['s', 'agent', "You're still in the Syndicate?!"],
    ['s', 'milo', 'I never cancelled. The paperwork was SO long.'], ['P', 'basket', { type: 'crate', x: 300, y: 150, w: 100, h: 70, label: 'MEMBERS' }],
    ['p', 'basket', { y: GY }, 1.2, 'out'], ['j', 'milo', 300, 60, 0.4, GY - 70], ['||', [['p', 'basket', { y: 120 }, 1.4, 'in']], [['m', 'milo', { y: 50 }, 1.4, 'in']]]] });

S('c6_s_plane', { from: 'c6_brief', next: 'c6_core', run: ['app_rita'],
  anim: [['hold', 'milo', '📱'], ['s', 'milo', 'Rita. Giant evil airship. You in?'], ['hold', 'milo', null], ['snd', 'engine'], ['P', 'plane', { type: 'plane', x: -400, y: 360 }],
    ['p', 'plane', { x: 300, y: 420 }, 1, 'out'], ['j', 'milo', 300, 80, 0.5, GY - 180], ['a', 'milo', 'hang'], ['s', 'agent', 'Who is THAT?'],
    ['||', [['p', 'plane', { x: 900, y: 150 }, 1.2, 'in']], [['m', 'milo', { x: 900, y: 330 }, 1.2, 'in']]], ['S', 'milo', "(far away) She's with me!", 1.4], ['t', 1]] });

S('c6_s_rocket', { from: 'c6_brief', next: 'c6_core', run: ['app_solo'],
  anim: [['s', 'milo', 'Hold that thought.'], ['P', 'rocket', { type: 'rocket', x: 160, fire: true }], ['snd', 'boom'], ['shake', 10, 1], ['j', 'milo', 160, 200, 0.6, GY - 180], ['h', 'milo'],
    ['p', 'rocket', { y: -300 }, 1.2, 'in'], ['s', 'agent', 'He kept the ROCKET?']] });

S('c6_s_solo', { from: 'c6_brief', next: 'c6_core', run: ['app_solo'],
  anim: [['s', 'milo', "Thanks, but I work alone."], ['hold', 'milo', 'hook'], ['a', 'milo', 'throw'], ['snd', 'whoosh'], ['t', 0.4], ['hold', 'milo', null],
    ['P', 'rope', { type: 'rope', x: 620, y: GY, len: 420 }], ['snd', 'clang'], ['w', 'milo', 620], ['a', 'milo', 'climb'], ['m', 'milo', { y: 260 }, 1.6, 'linear'], ['h', 'milo'],
    ['s', 'agent', 'He works alone. Of course he works alone.']] });

F('c6_f_directions', { from: 'c6_brief', title: 'Lost and Found',
  text: 'Milo asked a Syndicate guard for directions to the Mega Laser. To be fair, the guard did give excellent directions. Straight into a cell.',
  anim: [['A', 'crew', { look: 'crew', x: -100 }], ['w', 'crew', 140], ['w', 'milo', 240], ['f', 'milo', -1], ['s', 'milo', 'Excuse me! Which way to the giant evil laser?'],
    ['s', 'crew', 'Oh, easy. Up the rope, second left, past the—'], ['s', 'crew', '...wait.'], ['e', 'crew', 'angry'], ['a', 'crew', 'angry'],
    ['s', 'crew', "You're Milo Quickstep!"], ['e', 'milo', 'worried'], ['s', 'agent', 'He was doing so well, too.']] });

// ---- The laser core
D('c6_core', {
  step: 2, bg: 'final_deck', music: 'final',
  cast: c => Object.assign({ milo: { look: 'milo', x: -60 }, baron: { look: 'baron', x: 900, face: -1 }, crew: { look: 'crew', x: 1150, face: -1 } },
    c.run.app_bureau ? { agent: { look: 'agent', x: -160 } } : {},
    c.run.app_rita ? { rita: { look: 'rita', x: -220 } } : {}),
  props: { cannon: { type: 'cannon', x: 1080, charge: 0.3 }, btn: { type: 'button', x: 760 } },
  intro: c => [['||', [['r', 'milo', 260]], c.run.app_bureau ? [['r', 'agent', 150]] : [], c.run.app_rita ? [['r', 'rita', 70]] : []],
    ['e', 'baron', 'smug'], ['s', 'baron', c.flags.syndicate ? 'Junior Associate Quickstep! You never did hand in your timesheets.' : 'Mister Quickstep. We meet again.'],
    ['s', 'baron', 'In three minutes, every vault in the city opens. Every coin flies up to MY ship.'], ['p', 'cannon', { charge: 0.55 }, 1],
    ...(c.run.app_bureau ? [['s', 'agent', 'Bureau of Very Serious Business. You are under very serious arrest.']] : []),
    ...(c.run.app_rita ? [['s', 'rita', "Remember me? You owe me a cage door."]] : []),
    ['s', 'milo', 'One problem, Baron. That diamond is mine.']],
  text: c => 'The Mega Laser is charging, the Glimmerheart glowing in its core. Baron Von Gearhart stands in the way.' + (c.flags.hero ? ' Far below, a crowd is chanting your name.' : ''),
  choices: [
    { label: 'Fight the Baron', icon: '🥊', to: 'c6_s_fight', fail: 'c6_f_fight', act: { type: 'qte', keys: ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'], time: 3.6, prompt: 'Final showdown! Hit the combo!' } },
    { label: 'Shrink Ray', icon: '🔫', to: 'c6_s_shrink', req: 'style_gadget', reqText: 'Use the Shrink Ray in Chapter 2' },
    { label: 'Swap With Decoy', icon: '💎', to: 'c6_s_swap', req: 'decoy', reqText: 'Keep a decoy diamond (Chapter 2)' },
    { label: 'Laser Dance', icon: '💃', to: 'c6_s_dance', req: 'style_stealth', reqText: 'Dance through lasers in Chapter 2' },
    { label: 'Talk Him Down', icon: '🗣️', cond: { flag: 'hero', to: 'c6_s_talk', else: 'c6_f_talk' } },
    { label: 'Bribe the Baron', icon: '💰', to: 'c6_f_bribe' },
  ],
});

const grabGem = [['w', 'milo', 1000], ['a', 'milo', 'holdup'], ['p', 'cannon', { gem: false, charge: 0.8 }], ['hold', 'milo', '💎'], ['snd', 'chime'], ['e', 'milo', 'grin'], ['a', 'milo', 'idle']];

S('c6_s_fight', { from: 'c6_core', next: 'c6_final',
  anim: [['r', 'milo', 800], ['a', 'milo', 'punch'], ['snd', 'punch'], ['x', 'text', 860, 380, { text: 'POW!' }], ['a', 'baron', 'flail'], ['m', 'baron', { x: 980 }, 0.3],
    ['a', 'milo', 'kick'], ['snd', 'punch'], ['x', 'text', 940, 360, { text: 'KA-BLAM!' }], ['m', 'baron', { x: 1180, y: GY, rot: 1.57 }, 0.5, 'out'], ['a', 'baron', 'lie'],
    ['x', 'stars', 1250, 570], ['a', 'crew', 'scared'], ['r', 'crew', 1500], ['a', 'milo', 'flex'], ['t', 0.5], ...grabGem] });

F('c6_f_fight', { from: 'c6_core', title: 'Cane Fu',
  text: 'Baron Von Gearhart is a black belt in Cane Fu, an ancient and extremely posh martial art. Milo was not.',
  anim: [['r', 'milo', 800], ['a', 'milo', 'punch'], ['snd', 'whoosh'], ['t', 0.3], ['a', 'milo', 'idle'], ['a', 'baron', 'swing'], ['snd', 'punch'], ['x', 'text', 830, 380, { text: 'BONK' }],
    ['a', 'milo', 'flail'], ['m', 'milo', { x: 400, rot: -1.57 }, 0.5, 'out'], ['a', 'milo', 'lie'], ['x', 'stars', 330, 570], ['a', 'baron', 'idle'],
    ['s', 'baron', 'Cane Fu, darling. Thirty years of practice.']] });

S('c6_s_shrink', { from: 'c6_core', next: 'c6_final',
  anim: [['hold', 'milo', 'ray'], ['a', 'milo', 'point'], ['s', 'milo', 'Remember the Shrinkotron? It remembers you.'], ['snd', 'zap'], ['flash', '#b8f2ff', 0.3],
    ['m', 'baron', { scale: 0.2 }, 0.5, 'back'], ['S', 'baron', '(tiny voice) This is OUTRAGEOUS!', 1.6], ['snd', 'squeak'], ['r', 'baron', 1450, 1.6], ['hold', 'milo', null],
    ['a', 'crew', 'scared'], ['r', 'crew', 1500], ...grabGem] });

S('c6_s_swap', { from: 'c6_core', next: 'c6_final',
  anim: [['hold', 'milo', '💎'], ['a', 'milo', 'holdup'], ['s', 'milo', 'Baron! Is THIS what you\'re looking for?'], ['e', 'baron', 'shock'], ['a', 'milo', 'throw'], ['hold', 'milo', null],
    ['P', 'fake', { type: 'gem', x: 300, y: 380, size: 20 }], ['p', 'fake', { x: 60, y: GY }, 0.6, 'out'], ['||', [['r', 'baron', 90]], [['r', 'crew', 140]]],
    ['x', 'dust', 100, 560, { n: 30 }], ['snd', 'punch'], ['S', 'baron', 'Mine! MINE!', 1.4], ...grabGem, ['s', 'milo', 'Still works every time.']] });

S('c6_s_dance', { from: 'c6_core', next: 'c6_final',
  anim: [['P', 'las', { type: 'lasers', beams: [[500, 440, 980, 400], [520, 540, 960, 560], [560, 330, 940, 600]] }], ['snd', 'laser'], ['s', 'baron', 'Security lasers! Try dancing through THOSE!'],
    ['e', 'milo', 'smug'], ['s', 'milo', 'Funny you should say that.'], ['snd', 'whistle'], ['a', 'milo', 'dance'], ['j', 'milo', 520, 100, 0.5], ['a', 'milo', 'crouch'],
    ['m', 'milo', { x: 650 }, 0.4], ['j', 'milo', 780, 150, 0.6], ['m', 'milo', { rot: 6.28 }, 0.01], ['a', 'milo', 'dance'], ['m', 'milo', { x: 860 }, 0.4], ['p', 'las', { off: true }],
    ['e', 'baron', 'shock'], ['s', 'baron', "That's... actually beautiful."], ['a', 'crew', 'cheer'], ...grabGem] });

S('c6_s_talk', { from: 'c6_core', next: 'c6_final',
  anim: [['a', 'milo', 'point'], ['s', 'milo', "Baron, listen. Hear that? That's the whole city down there."], ['x', 'notes', 640, 680], ['snd', 'laugh'],
    ['s', 'milo', "They don't want a sky full of their money. They want a nice day."], ['e', 'baron', 'sad'], ['a', 'baron', 'facepalm'],
    ['s', 'baron', 'I just wanted to be... appreciated.'], ['s', 'milo', 'Try a hobby. Pottery is nice.'], ['a', 'milo', 'idle'], ...grabGem] });

F('c6_f_talk', { from: 'c6_core', title: 'Who Are You Again?',
  text: 'Inspiring speeches work best when somebody, anybody, actually cares about you. Maybe do something nice for the city first?',
  anim: [['a', 'milo', 'point'], ['s', 'milo', "Baron, think of the people! They're counting on me!"], ['t', 0.6], ['s', 'baron', '...Are they, though?'],
    ['s', 'baron', 'Nobody down there even knows your name, darling.'], ['e', 'milo', 'sad'], ['a', 'baron', 'point'], ['a', 'crew', 'punch'], ['r', 'crew', 300],
    ['snd', 'punch'], ['a', 'milo', 'flail'], ['m', 'milo', { rot: -1.57 }, 0.3], ['a', 'milo', 'lie']] });

F('c6_f_bribe', { from: 'c6_core', title: 'Market Rate',
  text: 'Milo offered the Baron $40 and a gift card. The Baron was, at that moment, three minutes away from owning every dollar in the city.',
  anim: [['hold', 'milo', '💵'], ['a', 'milo', 'hold'], ['s', 'milo', "Forty dollars. And a gift card. It's for a nice restaurant."], ['a', 'baron', 'laugh'], ['snd', 'laugh'],
    ['s', 'baron', 'I am about to own EVERY dollar in the city.'], ['s', 'milo', 'The gift card has eight dollars on it, though.'], ['e', 'baron', 'angry'], ['a', 'baron', 'point'],
    ['snd', 'clang'], ['P', 'cage', { type: 'cage', x: 260, y: -200 }], ['p', 'cage', { y: GY }, 0.3, 'in'], ['shake', 8, 0.3]] });

// ---- The final choice
D('c6_final', {
  step: 3, bg: 'final_deck', music: 'final',
  cast: c => Object.assign({ milo: { look: 'milo', x: 960, hold: '💎' }, baron: { look: 'baron', x: 1190, face: -1, rot: 1.57, anim: 'lie', expr: 'dizzy' } },
    c.run.app_bureau ? { agent: { look: 'agent', x: 420 } } : {}, c.run.app_rita ? { rita: { look: 'rita', x: 300 } } : {}),
  props: { cannon: { type: 'cannon', x: 1080, charge: 0.8, gem: false }, btn: { type: 'button', x: 760 } },
  intro: [['snd', 'alarm'], ['p', 'cannon', { charge: 0.95 }, 1.2], ['shake', 5, 1], ['f', 'milo', -1], ['e', 'milo', 'worried'], ['s', 'milo', "It's still overloading! Even without the diamond!"]],
  text: c => 'The Glimmerheart is in Milo\'s hands. The Mega Laser is still overloading. The whole city is watching. How does this story end?',
  choices: [
    { label: 'Smash the Diamond', icon: '💥', to: 'c6_e_hero' },
    { label: 'Join the Bureau', icon: '🕴️', to: 'c6_e_agent', req: 'app_bureau', reqText: 'Team up with the Bureau in this chapter' },
    { label: 'Take Over the Syndicate', icon: '🎩', to: 'c6_e_baron', req: 'syndicate', reqText: 'Join the Syndicate in Chapter 3' },
    { label: 'Fly Off With Rita', icon: '🌅', to: 'c6_e_rita', req: 'rita', reqText: 'Needs Rita as your partner' },
    { label: 'Captain the Colossus', icon: '🛳️', to: 'c6_e_captain', req: 'airship', reqText: 'Captain an airship in Chapter 3' },
    { label: 'Press the Big Red Button', icon: '🔴', to: 'c6_f_moon' },
    { label: 'Run With the Diamond', icon: '🏃', to: 'c6_f_run' },
  ],
});

E('c6_e_hero', { from: 'c6_final',
  ending: { title: 'Legend of Quickstep', text: 'The Glimmerheart shattered into a million harmless sparkles. The Mega Laser fizzled into the best fireworks show the city has ever seen. Milo was never caught. He was, however, finally thanked.' },
  anim: [['s', 'milo', 'You know what? Nobody should have this much power. Not even me.'], ['a', 'milo', 'holdup'], ['t', 0.4], ['a', 'milo', 'throw'], ['hold', 'milo', null],
    ['P', 'gem', { type: 'gem', x: 980, y: 380, size: 22 }], ['p', 'gem', { y: GY }, 0.4, 'in'], ['snd', 'crash'], ['x', 'spark', 980, 580, { n: 40 }], ['flash', '#bff', 0.5], ['p', 'gem', { hidden: true }],
    ['snd', 'zap'], ['p', 'cannon', { charge: 0 }, 0.5], ['snd', 'boom'], ['x', 'confetti', 640, 100, { n: 100 }], ['x', 'boom', 1080, 200, { text: 'FWOOSH!' }], ['shake', 10, 0.8],
    ['a', 'milo', 'cheer'], ['e', 'milo', 'grin'], ['snd', 'fanfare'], ['x', 'confetti', 640, 60, { n: 100 }], ['s', 'milo', 'Best. Heist. Ever.']] });

E('c6_e_agent', { from: 'c6_final',
  ending: { title: 'Agent Quickstep', text: 'Sterling handed over a badge and a pair of sunglasses. Milo Quickstep, master thief, is now Special Agent Quickstep. He still borrows bicycles. For official purposes.' },
  anim: [['p', 'cannon', { charge: 0 }, 0.8], ['snd', 'zap'], ['s', 'agent', 'Quickstep. The Bureau could use someone with your... talents.'],
    ['w', 'agent', 700], ['a', 'agent', 'hold'], ['hold', 'agent', '🕶️'], ['s', 'milo', 'Is there a dental plan?'], ['s', 'agent', 'Excellent dental.'],
    ['hold', 'agent', null], ['snd', 'pop'], ['set', 'milo', { look: 'milo_agent' }], ['a', 'milo', 'salute'], ['a', 'agent', 'salute'], ['snd', 'fanfare'], ['s', 'milo', 'Special Agent Quickstep, reporting for duty.']] });

E('c6_e_baron', { from: 'c6_final',
  ending: { title: 'New Management', text: 'The crew took one look at Milo holding the Glimmerheart and switched sides instantly. The Brass Crown Syndicate has a new boss. Its first rule: no more evil lasers. Its second rule: casual Fridays.' },
  anim: [['s', 'milo', 'Crew of the Crowned Colossus! Who wants a new boss?'], ['A', 'crew2', { look: 'crew', x: 1400, face: -1 }], ['w', 'crew2', 1180], ['a', 'crew2', 'cheer'],
    ['snd', 'pop'], ['set', 'milo', { look: 'milo_baron' }], ['a', 'milo', 'flex'], ['e', 'milo', 'smug'], ['snd', 'fanfare'], ['x', 'confetti', 640, 120],
    ['s', 'milo', 'Rule one: no more evil lasers. Rule two: casual Fridays.']] });

E('c6_e_rita', { from: 'c6_final',
  ending: { title: 'Partners Forever', text: 'Rita swooped in, Milo jumped, and the Crowned Colossus drifted harmlessly into the sea. Somewhere over the horizon, two thieves split a diamond-shaped sunset fifty-fifty.' },
  anim: [['snd', 'engine'], ['P', 'plane', { type: 'plane', x: -400, y: 360 }], ['p', 'plane', { x: 640, y: 420 }, 1.2, 'out'],
    ['s', 'milo', 'RITA!'], ['r', 'milo', 640], ['j', 'milo', 640, 140, 0.6, GY - 180], ['a', 'milo', 'hang'], ['p', 'cannon', { charge: 0 }, 0.6], ['snd', 'zap'],
    ['||', [['p', 'plane', { x: 1700, y: 160 }, 2, 'in']], [['m', 'milo', { x: 1700, y: 340 }, 2, 'in']]], ['snd', 'fanfare'], ['x', 'hearts', 1100, 300]] });

E('c6_e_captain', { from: 'c6_final',
  ending: { title: 'Sky King', text: 'Milo pulled the plug on the laser and took the helm. The Crowned Colossus is now the world\'s largest flying pizza restaurant. The Baron washes dishes.' },
  anim: [['p', 'cannon', { charge: 0, aim: -0.2 }, 0.8], ['snd', 'zap'], ['s', 'milo', 'Old habits. I know my way around an airship.'], ['snd', 'pop'], ['set', 'milo', { look: 'milo_captain' }],
    ['a', 'milo', 'salute'], ['shake', 6, 1], ['snd', 'fanfare'], ['s', 'milo', 'Full speed ahead! Next stop: anywhere I like.']] });

F('c6_f_moon', { from: 'c6_final', title: 'Moonshot',
  text: 'The laser missed every vault in the city. It hit the Moon instead. The Moon now has a smiley face carved into it. NASA has questions.',
  anim: [['w', 'milo', 760], ['e', 'milo', 'smug'], ['s', 'milo', 'It literally says "do not press". Which means...'], ['a', 'milo', 'crouch'], ['snd', 'click'], ['t', 0.4],
    ['P', 'moon', { type: 'moon', x: 1180, y: 110 }], ['p', 'cannon', { aim: 0.25 }, 0.4], ['snd', 'laser'], ['P', 'beam', { type: 'beam', x: 1080, y: 240, dx: 100, dy: -120, w: 30 }],
    ['shake', 12, 1], ['snd', 'boom'], ['t', 0.8], ['p', 'beam', { hidden: true }], ['p', 'moon', { smile: true }], ['x', 'twinkle', 1180, 110], ['a', 'milo', 'idle'],
    ['e', 'baron', 'shock'], ['e', 'milo', 'shock'], ['s', 'baron', '...We are all going to be in SO much trouble.'], ['s', 'milo', 'At least it looks happy?']] });

F('c6_f_run', { from: 'c6_final', title: 'Forgot the Parachute',
  text: 'Milo had a diamond, a head start, and a dramatic exit planned. He did not have a parachute. Physics remained undefeated.',
  anim: [['e', 'milo', 'grin'], ['s', 'milo', 'So long, suckers!'], ['r', 'milo', 1220, 0.8], ['a', 'milo', 'idle'], ['m', 'milo', { y: GY + 40 }, 0.01],
    ['a', 'milo', 'hang'], ['f', 'milo', -1], ['e', 'milo', 'worried'], ['s', 'milo', '...I forgot the parachute, didn\'t I.'], ['a', 'milo', 'wave'], ['t', 0.4], ['snd', 'slide'],
    ['a', 'milo', 'flail'], ['m', 'milo', { y: 1000 }, 0.6, 'in'], ['t', 0.6]] });
