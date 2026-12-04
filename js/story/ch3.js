'use strict';
Story.chapter(3, { thumb: 'deck', title: 'Infiltrating the Airship', start: 'c3_roof', music: 'sky', amb: 'wind', steps: 3,
  blurb: 'The Brass Crown Syndicate stole Milo\'s stolen diamond. Their airship is right overhead.' });

D('c3_roof', {
  step: 1, bg: 'roof', amb: 'night',
  cast: { milo: { look: 'milo', x: -60 } },
  props: { ship: { type: 'airship', x: 760, y: 330, label: 'THE GILDED GULL' } },
  intro: [['w', 'milo', 360], ['s', 'milo', 'Home sweet hideout. Now, where did I leave my diamo—'], ['snd', 'engine'], ['f', 'milo', 1], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'],
    ['s', 'milo', "The Brass Crown Syndicate took my diamond?! I stole that fair and square!"], ['a', 'milo', 'angry'], ['e', 'milo', 'angry'], ['t', 0.4]],
  text: 'The Gilded Gull, flagship of the Brass Crown Syndicate, hovers over the rooftops — with Milo\'s diamond aboard. How does he get on?',
  choices: [
    { label: 'Grappling Hook', icon: '🪝', to: 'c3_s_hook' },
    { label: 'Pizza Delivery', icon: '🍕', to: 'c3_s_pizza' },
    { label: 'Paraglider', icon: '🪂', to: 'c3_f_glider' },
    { label: 'Human Catapult', icon: '🎯', to: 'c3_f_catapult' },
    { label: 'Wish Really Hard', icon: '🌠', to: 'c3_f_wish' },
  ],
});

S('c3_s_hook', { from: 'c3_roof', next: 'c3_deck',
  anim: [['a', 'milo', 'idle'], ['e', 'milo', 'n'], ['w', 'milo', 620], ['hold', 'milo', 'hook'], ['a', 'milo', 'throw'], ['snd', 'whoosh'], ['t', 0.4], ['hold', 'milo', null],
    ['P', 'rope', { type: 'rope', x: 640, y: GY, len: 420 }], ['snd', 'clang'], ['a', 'milo', 'climb'], ['m', 'milo', { x: 638, y: 300 }, 2, 'linear'],
    ['S', 'milo', 'Never look down. Never look down.', 1.5], ['m', 'milo', { y: 220, scale: 0.8 }, 0.6], ['h', 'milo'], ['p', 'rope', { hidden: true }], ['t', 0.5]] });

S('c3_s_pizza', { from: 'c3_roof', next: 'c3_cargo',
  anim: [['a', 'milo', 'idle'], ['e', 'milo', 'smug'], ['hold', 'milo', '🍕'], ['a', 'milo', 'holdup'], ['s', 'milo', 'PIZZAAA! Large pepperoni for the Brass Crown!'],
    ['t', 0.5], ['P', 'basket', { type: 'crate', x: 640, y: 200, w: 100, h: 70, label: 'DELIVERIES' }], ['P', 'line', { type: 'rope', x: 640, y: 130, len: 0 }],
    ['p', 'basket', { y: GY }, 1.6, 'out'], ['w', 'milo', 560], ['j', 'milo', 640, 60, 0.5, GY - 70], ['a', 'milo', 'idle'], ['S', 'milo', 'Going up!', 1],
    ['||', [['p', 'basket', { y: 220 }, 1.6, 'in']], [['m', 'milo', { y: 150 }, 1.6, 'in']]], ['h', 'milo'], ['t', 0.3]] });

F('c3_f_glider', { from: 'c3_roof', title: 'Fowl Weather',
  text: 'A strong westerly wind, a flock of 300 pigeons, and a paraglider rated for "light breezes only". Milo landed in a different postcode.',
  anim: [['a', 'milo', 'idle'], ['P', 'chute', { type: 'chute', x: 360, y: GY - 40, hidden: true }], ['r', 'milo', 1000], ['j', 'milo', 1080, 80, 0.5, GY - 120],
    ['p', 'chute', { hidden: false, x: 1080, y: GY - 120 }], ['a', 'milo', 'hang'], ['snd', 'whoosh'], ['S', 'milo', 'Wheee—', 0.8], ['t', 0.6], ['snd', 'whoosh'],
    ['e', 'milo', 'shock'], ['S', 'milo', 'Wrong waaaay!', 2], ['x', 'feathers', 700, 300, { n: 20 }], ['snd', 'squeak'],
    ['||', [['m', 'milo', { x: -200, y: 260 }, 2, 'in']], [['p', 'chute', { x: -200, y: 260 }, 2, 'in']]], ['t', 0.4]] });

F('c3_f_catapult', { from: 'c3_roof', title: 'Overachiever',
  text: 'Perfect angle. Perfect power. Slightly too much perfect power. Milo was last seen passing over three airports.',
  anim: [['a', 'milo', 'idle'], ['P', 'cat', { type: 'catapult', x: 520, arm: -0.3 }], ['w', 'milo', 410], ['j', 'milo', 370, 40, 0.4, GY - 50], ['a', 'milo', 'crouch'],
    ['s', 'milo', 'Calculated. Measured. Foolproof.'], ['snd', 'boing'], ['p', 'cat', { arm: 1.4 }, 0.15], ['a', 'milo', 'flail'], ['e', 'milo', 'shock'],
    ['m', 'milo', { x: 1500, y: -200, rot: 12 }, 1.4, 'out'], ['x', 'twinkle', 1240, 40], ['snd', 'ding'], ['t', 0.8]] });

F('c3_f_wish', { from: 'c3_roof', title: 'Power of Belief',
  text: 'Milo believed with all his heart. The universe heard him, considered it carefully, and sent a pigeon.',
  anim: [['a', 'milo', 'holdup'], ['e', 'milo', 'sleep'], ['s', 'milo', 'I wish... I was on that airship.'], ['x', 'twinkle', 380, 300], ['snd', 'chime'], ['t', 1.2],
    ['P', 'bird', { type: 'emoji', ch: '🐦', x: 1400, y: 150, size: 44 }], ['snd', 'squeak'], ['p', 'bird', { x: 375, y: GY - 180 }, 1.6, 'out'], ['a', 'milo', 'idle'],
    ['e', 'milo', 'n'], ['t', 0.6], ['s', 'milo', '...Not quite what I meant.']] });

// ---- Deck
D('c3_deck', {
  step: 2, bg: 'deck',
  cast: { milo: { look: 'milo', x: 140, anim: 'crouch' }, guard: { look: 'crew', x: 860, face: -1 }, rita: { look: 'rita', x: 1080, face: -1, anim: 'sit' } },
  props: { barrel: { type: 'barrel', x: 330 }, cage: { type: 'cage', x: 1080, layer: 1 }, c1: { type: 'cloud', x: 300, y: 200, scale: 1.2 } },
  intro: c => [['p', 'c1', { x: -300 }, 6, 'linear'], ['a', 'milo', 'idle'], ['w', 'guard', 620], ['w', 'guard', 860], ['f', 'guard', -1],
    ...(c.flags.rita
      ? [['a', 'rita', 'idle'], ['s', 'rita', 'Milo! Over here! They nabbed me while I was fixing their engine.'], ['s', 'milo', 'You were fixing their engine?!'], ['s', 'rita', 'They paid in cash, Milo.']]
      : [['a', 'rita', 'idle'], ['s', 'rita', 'Psst! Scarf guy! Get me out of here and I\'ll get you to the bridge.'], ['s', 'milo', 'Who are you?'], ['s', 'rita', 'Rita Volt. Mechanic. Mostly innocent.']])],
  text: c => 'The top deck of the Gilded Gull. A guard on patrol' + (c.flags.rita ? ' — and Rita locked in a cage!' : ' — and a mechanic locked in a cage, waving at Milo.'),
  choices: [
    { label: 'Frying Pan', icon: '🍳', to: 'c3_f_pan' },
    { label: 'Hide in Barrel', icon: '🛢️', to: 'c3_s_barrel' },
    { label: 'Tell a Joke', icon: '😂', to: 'c3_s_joke' },
    { label: 'Free the Mechanic', icon: '🔓', to: 'c3_s_rita' },
    { label: 'Seagull Disguise', icon: '🪶', to: 'c3_f_gull' },
  ],
});

F('c3_f_pan', { from: 'c3_deck', title: 'Iron Head',
  text: 'Syndicate crew wear steel helmets under their bandanas. It\'s in the handbook. Page one. In bold.',
  anim: [['hold', 'milo', 'pan'], ['sn', 'milo', 780], ['a', 'milo', 'swing'], ['t', 0.25], ['snd', 'clang'], ['x', 'text', 840, 380, { text: 'CLANG!' }], ['shake', 5, 0.3],
    ['a', 'milo', 'idle'], ['e', 'milo', 'worried'], ['t', 0.8], ['f', 'guard', 1], ['e', 'guard', 'angry'], ['s', 'guard', '...Really?'],
    ['hold', 'milo', null], ['s', 'milo', 'Would you believe... a very aggressive seagull?'], ['a', 'guard', 'punch'], ['snd', 'punch'], ['a', 'milo', 'flail'],
    ['m', 'milo', { x: 200, y: GY, rot: -1.57 }, 0.5, 'out'], ['a', 'milo', 'lie'], ['x', 'stars', 140, 560]] });

S('c3_s_barrel', { from: 'c3_deck', next: 'c3_bridge',
  anim: [['sn', 'milo', 300], ['j', 'milo', 330, 80, 0.5], ['h', 'milo'], ['snd', 'pop'], ['t', 0.4], ['snd', 'step'],
    ['||', [['p', 'barrel', { x: 1450, rot: 18 }, 2.4, 'in']], [['t', 1.0], ['f', 'guard', 1], ['s', 'guard', 'Huh. Rolling barrel. Totally normal.']]], ['t', 0.2]] });

S('c3_s_joke', { from: 'c3_deck', next: 'c3_bridge',
  anim: [['w', 'milo', 650], ['s', 'milo', 'Hey. Why did the airship break up with the hot-air balloon?'], ['s', 'guard', '...Why?'],
    ['s', 'milo', 'Too much hot air. Not enough commitment. Also, it was a gas bag.'], ['a', 'guard', 'laugh'], ['e', 'guard', 'happy'], ['snd', 'laugh'], ['t', 0.8],
    ['m', 'guard', { x: 1050 }, 0.8], ['snd', 'laugh'], ['a', 'guard', 'flail'], ['m', 'guard', { x: 1230, y: 820, rot: 2 }, 0.7, 'in'], ['S', 'guard', 'HAHAHA—aaaah!', 1.4], ['t', 1.2],
    ['P', 'chute', { type: 'chute', x: 1200, y: 900 }], ['p', 'chute', { y: 820 }, 0.6, 'out'], ['S', 'guard', "(distant) I'm okay! Good one!", 1.6], ['t', 1.2], ['s', 'milo', 'Tough crowd.'],
    ['w', 'milo', 1400]] });

S('c3_s_rita', { from: 'c3_deck', next: 'c3_bridge', flags: ['rita'],
  anim: [['w', 'guard', -150], ['sn', 'milo', 980], ['hold', 'milo', '📎'], ['a', 'milo', 'typing'], ['snd', 'tick'], ['t', 0.4], ['snd', 'tick'], ['t', 0.4], ['snd', 'unlock'],
    ['p', 'cage', { open: 1 }, 0.5], ['hold', 'milo', null], ['a', 'milo', 'idle'], ['w', 'rita', 1180], ['s', 'rita', 'Took you long enough.'],
    ['s', 'rita', 'I know this ship\'s engine inside out. Partners?'], ['s', 'milo', 'Partners.'], ['||', [['r', 'milo', 1450]], [['r', 'rita', 1500]]]] });

F('c3_f_gull', { from: 'c3_deck', title: 'Birdbrain',
  text: 'Milo\'s seagull impression was genuinely excellent. Unfortunately, they were 3,000 feet up, and seagulls are not known for their mountaineering.',
  anim: [['hold', 'milo', '🪶'], ['w', 'milo', 600], ['a', 'milo', 'cheer'], ['snd', 'squeak'], ['s', 'milo', 'CAW! CAW! Just a seagull! Doing seagull business!'],
    ['a', 'guard', 'think'], ['s', 'guard', 'Seagulls don\'t fly this high, pal.'], ['a', 'milo', 'idle'], ['s', 'milo', "I'm... a very ambitious seagull."],
    ['a', 'guard', 'angry'], ['e', 'guard', 'angry'], ['s', 'guard', 'Into the cage, Ambitious.'], ['a', 'milo', 'facepalm']] });

// ---- Cargo hold
D('c3_cargo', {
  step: 2, bg: 'cargo',
  cast: { milo: { look: 'milo', x: 300, y: GY - 60, hold: '🍕', anim: 'holdup' }, guard: { look: 'crew', x: 900, face: -1, scale: 1.1 } },
  props: { crate: { type: 'crate', x: 300, w: 100, h: 70, label: 'DELIVERIES' }, c2: { type: 'crate', x: 140, w: 110, h: 110 }, trap: { type: 'trapdoor', x: 680 } },
  intro: [['j', 'milo', 420, 60, 0.5, GY], ['a', 'milo', 'idle'], ['w', 'milo', 680], ['a', 'guard', 'point'], ['s', 'guard', 'HALT. Nobody gets past without the password.'],
    ['a', 'guard', 'idle'], ['s', 'milo', 'I have... pizza?'], ['s', 'guard', 'PASSWORD.']],
  text: 'The cargo hold. The guard wants a password. Milo has a pizza and a lot of confidence. What does he say?',
  choices: [
    { label: '"Pepperoni."', icon: '🍕', to: 'c3_f_pepperoni' },
    { label: '"Long live the Crown!"', icon: '👑', to: 'c3_s_pass' },
    { label: 'Share the Pizza', icon: '🤝', to: 'c3_f_share' },
    { label: '"I\'m the new guy."', icon: '🙋', to: 'c3_f_newguy' },
  ],
});

F('c3_f_pepperoni', { from: 'c3_cargo', title: 'Extra Toppings',
  text: 'The password was actually "Extra Pepperoni". So close. Milo had a long time to think about it on the way down.',
  anim: [['s', 'milo', '...Pepperoni?'], ['s', 'guard', 'Ooh, close. It was "Extra Pepperoni".'], ['a', 'guard', 'point'], ['snd', 'clang'], ['p', 'trap', { open: 1 }, 0.2],
    ['e', 'milo', 'shock'], ['a', 'milo', 'flail'], ['t', 0.3], ['m', 'milo', { y: 900 }, 0.6, 'in'], ['snd', 'slide'], ['S', 'guard', 'Enjoy the fresh air!', 1.6], ['t', 1.5]] });

S('c3_s_pass', { from: 'c3_cargo', next: 'c3_bridge',
  anim: [['a', 'milo', 'salute'], ['s', 'milo', 'Long live the Crown!'], ['a', 'guard', 'salute'], ['s', 'guard', 'LONG LIVE THE CROWN! ...Is that pizza?'],
    ['a', 'milo', 'hold'], ['hold', 'milo', null], ['hold', 'guard', '🍕'], ['snd', 'pop'], ['a', 'guard', 'hold'], ['e', 'guard', 'happy'], ['s', 'milo', 'Keep the change.'],
    ['a', 'milo', 'idle'], ['w', 'milo', 1380]] });

F('c3_f_share', { from: 'c3_cargo', title: 'Party Size',
  text: 'There are 74 crew members on the Gilded Gull. They can smell pizza from four decks away. Milo did not get a slice.',
  anim: [['a', 'milo', 'hold'], ['s', 'milo', 'Want a slice?'], ['e', 'guard', 'shock'], ['s', 'guard', 'PIZZA?! LADS! PIZZAAA!'],
    ['A', 'c2', { look: 'crew', x: 1400, face: -1 }], ['A', 'c3', { look: 'crew', x: 1500, face: -1 }], ['A', 'c4', { look: 'crew', x: -100 }],
    ['||', [['r', 'c2', 760]], [['r', 'c3', 720]], [['r', 'c4', 620]]], ['h', 'milo'], ['x', 'dust', 680, 560, { n: 40 }], ['snd', 'punch'], ['shake', 10, 0.8], ['t', 1],
    ['set', 'milo', { hidden: false, x: 300, y: GY - 70, anim: 'dizzy', hold: null, expr: 'dizzy' }], ['x', 'crumbs', 680, 500], ['s', 'milo', 'I didn\'t even get the crust.']] });

F('c3_f_newguy', { from: 'c3_cargo', title: 'Seniority',
  text: 'Milo forgot that every gang has exactly one new guy, and it is always the guy guarding the door.',
  anim: [['s', 'milo', "I'm the new guy. First day! Very excited."], ['t', 0.4], ['s', 'guard', "No. I'M the new guy. I started this morning."], ['t', 0.8],
    ['e', 'milo', 'worried'], ['s', 'milo', '...So who\'s the old guy?'], ['A', 'boss', { look: 'crew', x: 1400, face: -1, scale: 1.4 }], ['w', 'boss', 900],
    ['s', 'boss', 'Me.'], ['a', 'boss', 'angry'], ['e', 'boss', 'angry'], ['e', 'milo', 'shock'], ['a', 'milo', 'scared']] });

// ---- Bridge
D('c3_bridge', {
  step: 3, bg: 'bridge', music: 'action',
  cast: c => Object.assign({ milo: { look: 'milo', x: -60 }, baron: { look: 'baron', x: 900, face: -1 }, crew: { look: 'crew', x: 1150, face: -1 } },
    c.flags.rita ? { rita: { look: 'rita', x: -140 } } : {}),
  props: { helm: { type: 'helm', x: 1000 }, engine: { type: 'engine', x: 560 }, trap: { type: 'trapdoor', x: 240 } },
  intro: c => [['||', [['w', 'milo', 240]], c.flags.rita ? [['w', 'rita', 120]] : []],
    ['s', 'baron', 'Ah, Mister Quickstep. Come to admire my new battery?'], ['s', 'milo', 'That diamond is MINE.'], ['s', 'baron', 'You stole it.'],
    ['s', 'milo', 'Exactly. Mine.'], ...(c.flags.rita ? [['s', 'rita', 'Give me ten seconds with that engine and this ship is a very expensive rock.']] : []),
    ['e', 'baron', 'smug'], ['s', 'baron', 'I am Baron Von Gearhart. And you are out of options.']],
  text: c => 'The bridge. Baron Von Gearhart, master of the Brass Crown Syndicate, smiles from the helm. The Glimmerheart powers the engine.' + (c.flags.rita ? ' Rita cracks her knuckles.' : ''),
  choices: [
    { label: 'Grab the Wheel', icon: '🕹️', to: 'c3_e_captain' },
    { label: 'Join the Syndicate', icon: '🤝', to: 'c3_e_join' },
    { label: 'Sabotage Engine', icon: '🔧', to: 'c3_e_crash', req: 'rita', reqText: 'Needs a mechanic (Rita)' },
    { label: 'Dance-Off', icon: '🕺', to: 'c3_f_dance' },
    { label: 'Villain Monologue', icon: '🎤', to: 'c3_f_monologue' },
  ],
});

E('c3_e_captain', { from: 'c3_bridge', flags: ['airship'],
  ending: { title: 'Captain Quickstep', text: 'Milo now owns an airship, a diamond-powered engine, and a hat. The Baron escaped on a lifeboat, swearing revenge in a very fancy accent.' },
  anim: [['r', 'milo', 700], ['j', 'milo', 1000, 160, 0.6], ['a', 'milo', 'push'], ['p', 'helm', { spin: true }], ['snd', 'whoosh'], ['shake', 16, 1.5],
    ['||', [['a', 'baron', 'flail'], ['m', 'baron', { x: 1450, rot: 1 }, 1.2, 'in']], [['a', 'crew', 'flail'], ['m', 'crew', { x: 1500, rot: 1 }, 1.0, 'in']]],
    ['S', 'baron', 'You haven\'t seen the last of meeee!', 1.8], ['t', 1], ['p', 'helm', { spin: false }], ['a', 'milo', 'idle'], ['f', 'milo', -1],
    ['snd', 'pop'], ['set', 'milo', { look: 'milo_captain' }], ['e', 'milo', 'grin'], ['a', 'milo', 'salute'], ['s', 'milo', 'Captain Quickstep. It has a ring to it.']] });

E('c3_e_join', { from: 'c3_bridge', flags: ['syndicate'],
  ending: { title: 'Corporate Ladder', text: 'Milo is now a Junior Associate of the Brass Crown Syndicate. His business cards are gold-plated. His conscience is... negotiable.' },
  anim: [['s', 'milo', 'Actually... is the Syndicate hiring?'], ['e', 'baron', 'happy'], ['a', 'baron', 'cheer'], ['s', 'baron', 'Splendid! I do adore ambition.'],
    ['a', 'baron', 'idle'], ['w', 'baron', 400], ['snd', 'chime'], ['set', 'milo', { look: 'milo_crown' }], ['x', 'confetti', 640, 200, { n: 40 }],
    ['s', 'milo', 'Do I get dental?'], ['s', 'baron', 'We have a dentist. Sort of. He\'s mostly a pirate.'], ['a', 'milo', 'shrug']] });

E('c3_e_crash', { from: 'c3_bridge', flags: ['diamond_back'],
  ending: { title: 'Going Down', text: 'Rita yanked the diamond, the Gilded Gull drifted gently into a lake, and Milo and Rita parachuted home in style. The Baron will not forget this.' },
  anim: [['s', 'milo', 'Rita?'], ['s', 'rita', 'Ten seconds.'], ['r', 'rita', 520], ['a', 'rita', 'dig'], ['snd', 'clang'], ['x', 'spark', 560, 430], ['t', 0.6],
    ['p', 'engine', { gem: false, stopped: true }], ['hold', 'rita', '💎'], ['a', 'rita', 'holdup'], ['snd', 'alarm'], ['shake', 10, 2],
    ['e', 'baron', 'shock'], ['s', 'baron', 'My ENGINE!'], ['s', 'rita', 'Six seconds. Personal best.'], ['snd', 'whoosh'],
    ['||', [['j', 'rita', 1450, 140, 1.0]], [['t', 0.2], ['j', 'milo', 1450, 160, 1.0]]], ['S', 'baron', 'Come back here with my— your— THE diamond!', 2], ['t', 1.8]] });

F('c3_f_dance', { from: 'c3_bridge', title: 'Out-Grooved',
  text: 'Nobody told Milo that the Baron was three-time Ballroom Champion of the Upper Atmosphere. Milo pulled a muscle he did not know he had.',
  anim: [['s', 'milo', 'I challenge you... to a DANCE-OFF.'], ['e', 'baron', 'smug'], ['s', 'baron', 'Oh, you poor thing.'], ['snd', 'whistle'],
    ['a', 'baron', 'dance'], ['m', 'baron', { rot: 6.28 }, 0.6], ['set', 'baron', { rot: 0 }], ['x', 'notes', 900, 400], ['t', 1.2], ['a', 'baron', 'bow'], ['snd', 'ding'],
    ['a', 'milo', 'dance'], ['t', 0.8], ['snd', 'crash'], ['a', 'milo', 'flail'], ['e', 'milo', 'shock'], ['m', 'milo', { rot: -1.57 }, 0.3, 'in'], ['a', 'milo', 'lie'],
    ['s', 'milo', 'I pulled something.'], ['a', 'baron', 'laugh'], ['snd', 'laugh']] });

F('c3_f_monologue', { from: 'c3_bridge', title: 'Trapdoor Protocol',
  text: 'Milo had a three-act speech prepared. The Baron had a trapdoor. Every villain has a trapdoor. Milo should have known.',
  anim: [['a', 'milo', 'point'], ['s', 'milo', 'You see, Baron, ever since I was a small boy, I have always dreamed of—'], ['cap', '20 MINUTES LATER', 1.4],
    ['a', 'milo', 'think'], ['s', 'milo', '...and THAT is why I prefer crunchy peanut butter. Anyway, as I was saying—'], ['a', 'baron', 'facepalm'],
    ['s', 'baron', 'Enough.'], ['a', 'baron', 'point'], ['snd', 'clang'], ['p', 'trap', { open: 1 }, 0.2], ['a', 'milo', 'flail'], ['e', 'milo', 'shock'],
    ['m', 'milo', { y: 900 }, 0.5, 'in'], ['snd', 'slide'], ['e', 'baron', 'smug'], ['s', 'baron', 'Every villain has a trapdoor, darling.']] });
