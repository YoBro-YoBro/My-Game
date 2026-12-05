'use strict';
Story.chapter(1, { thumb: 'cell', introCine: 'c1_intro', title: 'Escaping the Prison', start: 'c1_cell', music: 'sneak', amb: 'hum', steps: 2,
  blurb: 'Milo is locked up for "aggressively borrowing" a bicycle. Time to check out early.' });

// ---------------- Checkpoint 1: the cell ----------------
D('c1_cell', {
  step: 1, bg: 'cell',
  cast: { milo: { look: 'milo', x: 230, y: GY - 10, anim: 'sitchair' }, guard: { look: 'guard', x: 1180, face: -1 } },
  props: {
    bed: { type: 'bed', x: 220 }, toilet: { type: 'toilet', x: 700 }, bars: { type: 'bars', x: 900, w: 220, h: 400, layer: 1 },
    cake: { type: 'emoji', ch: '🎂', x: 400, size: 44 }, vent: { type: 'vent', x: 450, y: 330, depth: 0.9 }, vent2: { type: 'vent', x: 780, y: 330, depth: 0.9 },
    cart: { type: 'cart', x: 1060 },
  },
  intro: c => c.run.cine_intro
    ? [['t', 0.3], ['a', 'milo', 'idle'], ['m', 'milo', { y: GY }, 0.25], ['w', 'milo', 520], ['f', 'milo', -1], ['e', 'milo', 'smug'], ['s', 'milo', 'Okay. Escape plan. How hard can it be?']]
    : [['||', [['t', 0.5], ['a', 'milo', 'idle'], ['m', 'milo', { y: GY }, 0.25], ['w', 'milo', 520], ['f', 'milo', 1]], [['w', 'guard', 1060, 1.4], ['t', 0.4], ['w', 'guard', 1180, 1.2], ['f', 'guard', -1]]],
    ['s', 'milo', 'Day three. The food is grey. The walls are grey. Even the soap is grey.'],
    ['s', 'guard', 'Lights out in ten, Quickstep!'], ['f', 'milo', -1], ['e', 'milo', 'smug'],
    ['s', 'milo', 'Lights out? Perfect. Time to leave.']],
  text: 'Milo Quickstep: arrested for "aggressively borrowing" a bicycle. The cell is locked tight. How does he get out?',
  choices: [
    { label: 'Spoon', icon: '🥄', to: 'c1_f_spoon' },
    { label: "Grandma's Cake", icon: '🎂', to: 'c1_s_drill' },
    { label: 'Fake Sick', icon: '🤒', to: 'c1_s_sick' },
    { label: 'Teleporter', icon: '🌀', to: 'c1_f_teleport' },
    { label: 'Bribe', icon: '🥪', to: 'c1_f_bribe' },
    { label: 'Dynamite', icon: '🧨', to: 'c1_f_dynamite' },
    { label: 'Call a Friend', icon: '📱', to: 'c1_s_truck' },
    { label: 'Laundry Cart', icon: '🧺', to: 'c1_f_laundry' },
    { label: 'Air Vent', icon: '🕳️', to: 'c1_f_vent' },
  ],
});

F('c1_f_spoon', { from: 'c1_cell', title: 'Spoon-Fed Patience',
  text: 'Milo did the maths later. The tunnel would have been finished in 41 years, 3 months and one extremely sore wrist.',
  anim: [['hold', 'milo', '🥄'], ['w', 'milo', 150], ['f', 'milo', -1], ['a', 'milo', 'dig'], ['snd', 'scrape'], ['x', 'dust', 110, 575], ['t', 1.1],
    ['x', 'dust', 110, 575], ['snd', 'scrape'], ['t', 0.8], ['cap', '6 HOURS LATER', 1.6], ['a', 'milo', 'idle'], ['e', 'milo', 'sad'],
    ['P', 'dent', { type: 'hole', x: 104, y: 594, w: 16, h: 12 }], ['s', 'milo', '...It is a dent. A very determined dent.'],
    ['f', 'milo', 1], ['s', 'guard', "At that rate you'll be out by the year 2089."], ['a', 'milo', 'facepalm'], ['t', 0.8]] });

S('c1_s_drill', { from: 'c1_cell', next: 'c1_yard',
  anim: [['w', 'milo', 360], ['f', 'milo', 1], ['a', 'milo', 'hold'], ['p', 'cake', { hidden: true }], ['hold', 'milo', '🎂'],
    ['s', 'milo', 'A cake from Grandma. "Eat the middle first, sweetie."'], ['a', 'milo', 'dig'], ['x', 'crumbs', 400, 470], ['snd', 'gulp'], ['t', 0.6],
    ['hold', 'milo', 'drill'], ['a', 'milo', 'holdup'], ['snd', 'ding'], ['e', 'milo', 'grin'], ['s', 'milo', 'Grandma, you absolute legend.'],
    ['a', 'milo', 'idle'], ['w', 'milo', 160], ['f', 'milo', -1], ['a', 'milo', 'push'],
    ['||', [['snd', 'drill'], ['t', 0.9], ['snd', 'drill'], ['t', 0.9]], [['x', 'dust', 110, 540], ['t', 0.5], ['x', 'spark', 110, 540], ['t', 0.5], ['x', 'dust', 110, 540], ['t', 0.6]]],
    ['shake', 7, 0.7], ['snd', 'crash'], ['P', 'tunnel', { type: 'hole', x: 85, y: GY, w: 110, h: 150 }], ['x', 'debris', 90, 520, { dir: 1 }],
    ['a', 'milo', 'idle'], ['hold', 'milo', null], ['f', 'milo', 1], ['s', 'milo', 'Tunnel complete. The spoon industry is in shambles.'],
    ['w', 'milo', 90], ['h', 'milo'], ['t', 0.5]] });

S('c1_s_sick', { from: 'c1_cell', next: 'c1_hall',
  anim: [['f', 'milo', 1], ['e', 'milo', 'dead'], ['a', 'milo', 'flail'], ['m', 'milo', { rot: -1.57 }, 0.4, 'in'], ['a', 'milo', 'lie'], ['snd', 'punch'],
    ['s', 'milo', 'Ohhh... my appendix! And my backup appendix!'], ['w', 'guard', 1040], ['s', 'guard', 'Ugh. Fine. Let me have a look.'],
    ['snd', 'unlock'], ['p', 'bars', { open: 1 }, 0.6], ['w', 'guard', 620], ['f', 'guard', -1], ['a', 'guard', 'crouch'], ['s', 'guard', 'Where does it hurt?'],
    ['e', 'milo', 'grin'], ['m', 'milo', { rot: 0 }, 0.25, 'out'], ['a', 'milo', 'idle'], ['f', 'milo', 1], ['s', 'milo', 'Mostly my pride. Bye!'],
    ['snd', 'whoosh'], ['r', 'milo', 1380], ['a', 'guard', 'idle'], ['e', 'guard', 'shock'], ['snd', 'clang'], ['p', 'bars', { open: 0 }, 0.2],
    ['r', 'guard', 790], ['snd', 'punch'], ['x', 'stars', 790, 400], ['e', 'guard', 'dizzy'], ['a', 'guard', 'dizzy'],
    ['s', 'guard', '...It locks automatically. I forgot it locks automatically.'], ['t', 0.3]] });

F('c1_f_teleport', { from: 'c1_cell', title: 'Wrong Coordinates',
  text: 'The teleporter was set to "FREEDOM", which, it turns out, is the brand name of the ceiling tiles.',
  anim: [['hold', 'milo', 'remote'], ['a', 'milo', 'hold'], ['s', 'milo', 'Teleporter: set coordinates to... FREEDOM.'], ['snd', 'teleport'],
    ['flash', '#bff', 0.4], ['x', 'spark', 520, 500], ['h', 'milo'], ['t', 0.8], ['s', 'guard', 'Huh?'],
    ['P', 'ceil', { type: 'mask', x: 640, y: 125, sx: 540, sy: 0, w: 200, h: 125, layer: 1 }],
    ['set', 'milo', { x: 640, y: 250, hidden: false, anim: 'stuck', hold: null }], ['snd', 'teleport'], ['flash', '#bff', 0.3], ['shake', 5, 0.3],
    ['S', 'milo', 'MMMPH!', 2], ['t', 1.4], ['w', 'guard', 1060], ['s', 'guard', 'Every. Single. Week.']] });

F('c1_f_bribe', { from: 'c1_cell', title: 'Sandwich Diplomacy',
  text: 'The guard rated the sandwich five stars on his lunch blog. The door remained a firm one star.',
  anim: [['hold', 'milo', '🥪'], ['a', 'milo', 'hold'], ['w', 'milo', 760], ['s', 'milo', 'Psst. One premium sandwich. Yours if the door "accidentally" opens.'],
    ['w', 'guard', 1000], ['hold', 'milo', null], ['a', 'milo', 'idle'], ['hold', 'guard', '🥪'], ['a', 'guard', 'hold'], ['snd', 'pop'], ['t', 0.3],
    ['a', 'guard', 'dig'], ['x', 'crumbs', 1000, 470], ['snd', 'gulp'], ['t', 0.6], ['x', 'crumbs', 1000, 470], ['snd', 'gulp'], ['t', 0.4],
    ['hold', 'guard', null], ['a', 'guard', 'idle'], ['e', 'guard', 'happy'], ['s', 'guard', 'Mmm. Delicious. Crunchy. Five stars.'],
    ['e', 'guard', 'n'], ['s', 'guard', 'Still no.'], ['w', 'guard', 1180], ['a', 'milo', 'facepalm'], ['t', 0.8]] });

F('c1_f_dynamite', { from: 'c1_cell', title: 'Short Fuse',
  text: 'The wall was reinforced concrete. Milo\'s eyebrows were not. They grew back in about six weeks.',
  anim: [['hold', 'milo', '🧨'], ['w', 'milo', 160], ['f', 'milo', -1], ['a', 'milo', 'crouch'], ['hold', 'milo', null],
    ['P', 'tnt', { type: 'emoji', ch: '🧨', x: 112, size: 44 }], ['x', 'fire', 116, 560, { n: 4 }], ['snd', 'tick'], ['a', 'milo', 'idle'],
    ['w', 'milo', 250], ['f', 'milo', -1], ['a', 'milo', 'scared'], ['s', 'milo', 'Wait. How long is the fuse on th—', 1.4],
    ['p', 'tnt', { hidden: true }], ['snd', 'boom'], ['x', 'boom', 115, 540], ['shake', 18, 0.6], ['flash', '#fff', 0.3],
    ['set', 'milo', { soot: true }], ['e', 'milo', 'dizzy'], ['a', 'milo', 'flail'], ['m', 'milo', { x: 430, rot: 0.5 }, 0.25, 'out'], ['m', 'milo', { rot: 0 }, 0.2],
    ['a', 'milo', 'dizzy'], ['x', 'smoke', 430, 450], ['t', 1], ['s', 'milo', '*cough*'], ['s', 'guard', "Reinforced walls, buddy. Your eyebrows weren't."]] });

S('c1_s_truck', { from: 'c1_cell', flags: ['rita'], run: ['route_truck'], next: 'c1_free', cineAfter: 'c1_truck',
  // with 3D available, the call plays here and the breakout itself is a full 3D cinematic
  anim3d: [['hold', 'milo', '📱'], ['a', 'milo', 'hold'], ['s', 'milo', "Rita? It's Milo. Yes, prison again. No, a different one."], ['s', 'milo', '...Bring the big one.'],
    ['hold', 'milo', null], ['a', 'milo', 'idle'], ['f', 'milo', -1], ['t', 0.3], ['snd', 'rumble'], ['shake', 4, 1.5], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['s', 'milo', 'Wait. Is the wall... humming?'], ['t', 0.4]],
  anim: [['hold', 'milo', '📱'], ['a', 'milo', 'hold'], ['s', 'milo', "Rita? It's Milo. Yes, prison again. No, a different one."],
    ['s', 'milo', '...Bring the big one.'], ['hold', 'milo', null], ['a', 'milo', 'idle'], ['w', 'milo', 600], ['f', 'milo', -1], ['t', 0.3],
    ['snd', 'rumble'], ['shake', 4, 1.5], ['e', 'milo', 'grin'], ['t', 1.1], ['P', 'truck', { type: 'truck', x: -320, rumble: true }], ['snd', 'crash'],
    ['p', 'truck', { x: 230 }, 0.45, 'out'], ['x', 'debris', 60, 450, { dir: 1, n: 30 }], ['shake', 16, 0.5], ['x', 'dust', 150, 560, { n: 20 }],
    ['A', 'rita', { look: 'rita', x: 150, y: GY - 175, face: 1 }], ['snd', 'pop'], ['s', 'rita', 'Somebody order a jailbreak?'],
    ['s', 'milo', "Rita! You're the best."], ['s', 'rita', 'I know. Get in.'], ['j', 'milo', 260, 90, 0.6, GY - 175], ['h', 'milo'], ['h', 'rita'],
    ['snd', 'honk'], ['p', 'truck', { x: -420 }, 0.8, 'in'], ['r', 'guard', 960], ['e', 'guard', 'shock'], ['a', 'guard', 'shock'],
    ['s', 'guard', 'HEY! That wall was load-bearing!']] });

F('c1_f_laundry', { from: 'c1_cell', title: 'Spin Cycle',
  text: 'Milo got out of his cell, through the laundry room, and straight back into his cell. He has never smelled better.',
  anim: [['s', 'guard', 'Laundry day! Sheets in the cart, Quickstep.'], ['snd', 'unlock'], ['p', 'bars', { open: 1 }, 0.5],
    ['||', [['w', 'guard', 840]], [['p', 'cart', { x: 740 }, 1.2]]], ['w', 'guard', 1000], ['f', 'guard', -1], ['e', 'milo', 'smug'],
    ['s', 'milo', '(whispering) Genius.', 1], ['j', 'milo', 740, 100, 0.6], ['h', 'milo'], ['snd', 'pop'], ['t', 0.4],
    ['w', 'guard', 810], ['||', [['w', 'guard', 1400, 2]], [['p', 'cart', { x: 1310 }, 2]]], ['snd', 'clang'], ['p', 'bars', { open: 0 }, 0.3],
    ['cap', 'MEANWHILE, IN THE WASHING MACHINE...', 1.4], ['snd', 'buzz'], ['shake', 6, 1.2], ['snd', 'splash'], ['t', 0.6],
    ['snd', 'unlock'], ['p', 'bars', { open: 1 }, 0.4], ['p', 'cart', { x: 700 }, 1.4], ['set', 'milo', { x: 700, y: GY - 90, hidden: false }],
    ['e', 'milo', 'dizzy'], ['a', 'milo', 'dizzy'], ['x', 'splash', 700, 500], ['snd', 'splash'], ['j', 'milo', 560, 60, 0.5, GY],
    ['a', 'milo', 'dizzy'], ['x', 'stars', 560, 430], ['s', 'milo', 'So... clean... so... dizzy...'], ['p', 'bars', { open: 0 }, 0.3],
    ['s', 'guard', 'Thanks for volunteering. Same time next week?']] });

F('c1_f_vent', { from: 'c1_cell', title: 'Ventilation Loop',
  text: 'The prison architect, it turns out, only ever designed one vent. It just goes around in a circle. Lovely airflow, though.',
  anim: [['w', 'milo', 450], ['a', 'milo', 'holdup'], ['snd', 'clang'], ['p', 'vent', { open: true }], ['e', 'milo', 'grin'],
    ['s', 'milo', 'The classic air-vent escape. Never fails.'], ['a', 'milo', 'jump'], ['m', 'milo', { y: 400, scale: 0.4 }, 0.35, 'out'], ['h', 'milo'], ['snd', 'pop'],
    ['snd', 'clang'], ['t', 0.6], ['snd', 'clang'], ['S', 'milo', '(echoing) This vent goes everywhere! Freedom awaits!', 2.2], ['t', 2.2], ['snd', 'clang'], ['t', 0.4],
    ['p', 'vent2', { open: true }], ['snd', 'clang'], ['set', 'milo', { x: 780, y: 330, scale: 1, hidden: false, anim: 'flail' }], ['e', 'milo', 'shock'],
    ['m', 'milo', { y: GY, rot: -1.57 }, 0.45, 'in'], ['a', 'milo', 'lie'], ['snd', 'punch'], ['shake', 8, 0.3], ['x', 'stars', 700, 560], ['t', 0.7],
    ['s', 'guard', 'Welcome back.'], ['s', 'milo', 'The vent only connects to... the vent.']] });

// ---------------- Checkpoint 2a: the yard ----------------
D('c1_yard', {
  step: 2, bg: 'yard', amb: 'night',
  cast: { milo: { look: 'milo', x: 150, y: GY + 170, anim: 'climb' } },
  props: {
    hole: { type: 'hole', x: 150, y: GY + 18, w: 120, h: 36 }, light: { type: 'searchlight', x: 95, y: 130, layer: 2 },
    gate: { type: 'gate', x: 1130, w: 200 }, dog: { type: 'dog', x: 960, sleep: true, face: -1 },
    ground: { type: 'mask', x: 150, y: 720, sx: 40, sy: 602, w: 220, h: 118, layer: 1 },
  },
  intro: [['m', 'milo', { y: GY }, 0.8, 'out'], ['a', 'milo', 'idle'], ['x', 'dust', 150, 590], ['w', 'milo', 300],
    ['s', 'milo', 'Fresh air! Freedom is just one twenty-foot wall away.'], ['f', 'milo', 1], ['e', 'milo', 'smug']],
  text: 'The prison yard at midnight. Searchlights, barbed wire, and one suspiciously sleepy guard dog.',
  choices: [
    { label: 'Grappling Hook', icon: '🪝', to: 'c1_s_wall' },
    { label: 'Sprint for the Gate', icon: '🏃', to: 'c1_f_dog' },
    { label: 'Garbage Truck', icon: '🚚', to: 'c1_s_trash' },
    { label: 'Pole Vault', icon: '🎋', to: 'c1_f_pole' },
    { label: 'Act Natural', icon: '😎', to: 'c1_f_natural' },
  ],
});

S('c1_s_wall', { from: 'c1_yard', run: ['route_wall'], next: 'c1_free',
  anim: [['w', 'milo', 600], ['hold', 'milo', 'hook'], ['a', 'milo', 'throw'], ['snd', 'whoosh'], ['t', 0.4], ['hold', 'milo', null],
    ['P', 'rope', { type: 'rope', x: 625, y: GY, len: 372 }], ['snd', 'clang'], ['a', 'milo', 'idle'], ['s', 'milo', 'Nailed it.'],
    ['a', 'milo', 'climb'], ['m', 'milo', { x: 622, y: 300 }, 1.6, 'linear'], ['j', 'milo', 650, 50, 0.4, 230], ['f', 'milo', 1],
    ['p', 'light', { fixed: -1.53 }], ['snd', 'ding'], ['a', 'milo', 'flex'], ['e', 'milo', 'grin'], ['s', 'milo', 'Ladies and gentlemen... I am OUT.'],
    ['a', 'milo', 'jump'], ['snd', 'whoosh'], ['m', 'milo', { x: 780, y: 200, rot: 6.28, scale: 0.8 }, 0.6], ['h', 'milo'], ['t', 0.3], ['snd', 'boing'],
    ['p', 'dog', { sleep: false, bark: true }], ['snd', 'bark'], ['t', 0.8]] });

F('c1_f_dog', { from: 'c1_yard', title: 'Good Boy, Bad Plan',
  text: 'Biscuit the guard dog has caught 47 escapees. He is a very good boy. Milo dangled from the gate until breakfast.',
  anim: [['r', 'milo', 880], ['snd', 'step'], ['p', 'dog', { sleep: false }], ['snd', 'bark'], ['p', 'dog', { bark: true }], ['a', 'milo', 'shock'],
    ['e', 'milo', 'shock'], ['t', 0.5], ['p', 'dog', { run: true, face: -1 }],
    ['||', [['r', 'milo', 220, 1.0]], [['t', 0.1], ['p', 'dog', { x: 330 }, 1.0, 'linear']]], ['snd', 'bark'], ['p', 'dog', { face: 1 }],
    ['||', [['r', 'milo', 1060, 1.3]], [['t', 0.15], ['p', 'dog', { x: 960 }, 1.3, 'linear']]],
    ['a', 'milo', 'jump'], ['m', 'milo', { x: 1125, y: 545 }, 0.4, 'out'], ['a', 'milo', 'hang'], ['p', 'dog', { x: 1100, run: false }], ['snd', 'bark'],
    ['s', 'milo', 'Good boy! ...Good boy?'], ['snd', 'bark'], ['p', 'light', { fixed: -1.25 }], ['s', 'milo', 'Biscuit, buddy, we can talk about this.']] });

S('c1_s_trash', { from: 'c1_yard', run: ['route_trash'], next: 'c1_free',
  anim: [['snd', 'engine'], ['P', 'truck', { type: 'gtruck', x: 1500 }], ['p', 'truck', { x: 760 }, 1.6, 'out'], ['snd', 'honk'],
    ['e', 'milo', 'grin'], ['s', 'milo', 'Ah. My chariot.'], ['r', 'milo', 560], ['j', 'milo', 640, 160, 0.6, GY - 150], ['h', 'milo'], ['snd', 'crash'],
    ['x', 'debris', 640, 440, { n: 8, color: '#6a9a3a' }], ['t', 0.4], ['set', 'milo', { hidden: false, y: GY - 120, x: 640, hold: '🍌' }], ['e', 'milo', 'sad'],
    ['s', 'milo', 'Freedom smells... terrible.'], ['h', 'milo'], ['snd', 'engine'], ['p', 'truck', { x: 1600 }, 2.0, 'in'], ['t', 0.4]] });

F('c1_f_pole', { from: 'c1_yard', title: 'Personal Best',
  text: 'The pole was actually a broom handle. The world record is 6.2 metres. Milo managed 1.9, then 0.',
  anim: [['hold', 'milo', 'pole'], ['s', 'milo', 'Three years of gym class. This is my moment.'], ['r', 'milo', 520], ['a', 'milo', 'jump'],
    ['m', 'milo', { y: GY - 200 }, 0.4, 'out'], ['hold', 'milo', null], ['snd', 'crash'], ['x', 'text', 560, 300, { text: 'SNAP!' }],
    ['x', 'debris', 560, 420, { n: 6, color: '#8a5a2b' }], ['a', 'milo', 'flail'], ['e', 'milo', 'shock'], ['t', 0.3],
    ['m', 'milo', { y: GY, rot: 1.57 }, 0.35, 'in'], ['a', 'milo', 'lie'], ['snd', 'punch'], ['shake', 8, 0.3], ['x', 'dust', 560, 590], ['t', 0.6],
    ['s', 'milo', 'New personal best...'], ['p', 'light', { fixed: -0.8 }], ['snd', 'alarm']] });

F('c1_f_natural', { from: 'c1_yard', title: 'Nothing to See Here',
  text: 'It turns out "acting natural" does not work when you are the only person in the prison yard at midnight. Whistling did not help.',
  anim: [['w', 'milo', 640], ['snd', 'whistle'], ['x', 'notes', 650, 420], ['S', 'milo', '♪ Just a regular guy... in a prison yard... at midnight ♪', 2.4], ['t', 1.6],
    ['p', 'light', { fixed: -0.86 }], ['snd', 'alarm'], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['t', 0.6],
    ['A', 'g1', { look: 'guard', x: -100 }], ['A', 'g2', { look: 'guard', x: 1380, face: -1 }], ['||', [['r', 'g1', 590]], [['r', 'g2', 690]]],
    ['x', 'dust', 640, 560, { n: 30 }], ['snd', 'punch'], ['shake', 8, 0.6], ['h', 'milo'], ['a', 'g1', 'punch'], ['a', 'g2', 'punch'],
    ['x', 'text', 640, 380, { text: 'POW!' }], ['t', 1], ['a', 'g1', 'idle'], ['a', 'g2', 'idle'], ['s', 'g1', 'Nothing to see here, huh?']] });

// ---------------- Checkpoint 2b: the corridor ----------------
D('c1_hall', {
  step: 2, bg: 'hall',
  cast: { milo: { look: 'milo', x: -60 }, guard: { look: 'guard', x: 1380, face: -1, scale: 1.15 } },
  props: { bucket: { type: 'bucket', x: 300 }, plant: { type: 'plant', x: 620, size: 0.7, layer: 1 }, cap: { type: 'emoji', ch: '🧢', x: 470, y: 450, size: 36 },
    door: { type: 'door', x: 1160, w: 100, h: 190, label: 'EXIT', color: '#5a7a5a' } },
  intro: [['r', 'milo', 220], ['s', 'milo', "A corridor! I'm practically free."], ['w', 'guard', 880], ['s', 'guard', "Hm? Who's down there?"], ['e', 'milo', 'worried']],
  text: 'Cell Block C. The exit is right there. So is a guard who bench-presses vending machines for fun.',
  choices: [
    { label: 'Punch Him', icon: '👊', to: 'c1_f_punch' },
    { label: 'Disguise', icon: '🧢', to: 'c1_s_uniform' },
    { label: 'Hide Behind Plant', icon: '🪴', to: 'c1_f_plant' },
    { label: 'Mop Bucket Slide', icon: '🪣', to: 'c1_f_bucket' },
  ],
});

F('c1_f_punch', { from: 'c1_hall', title: 'Glass Fist',
  text: 'Guard Dobbs teaches boxing on weekends. Beginner classes are on Tuesdays. Milo has since signed up.',
  anim: [['e', 'milo', 'angry'], ['r', 'milo', 810], ['a', 'milo', 'punch'], ['snd', 'punch'], ['t', 0.2], ['snd', 'punch'], ['t', 0.3], ['a', 'milo', 'idle'],
    ['s', 'guard', '...Was that a punch?'], ['e', 'milo', 'worried'], ['a', 'guard', 'point'], ['snd', 'punch'], ['x', 'text', 830, 400, { text: 'FLICK' }],
    ['a', 'milo', 'flail'], ['m', 'milo', { x: 120, y: GY - 80, rot: -3 }, 0.6, 'out'], ['m', 'milo', { y: GY, rot: -1.57 }, 0.25, 'in'], ['a', 'milo', 'lie'],
    ['snd', 'crash'], ['shake', 10, 0.4], ['x', 'stars', 80, 560], ['a', 'guard', 'idle'], ['s', 'guard', 'I teach boxing on weekends. You should come.']] });

S('c1_s_uniform', { from: 'c1_hall', flags: ['disguise'], run: ['route_uniform'], next: 'c1_free',
  anim: [['w', 'milo', 470], ['a', 'milo', 'holdup'], ['p', 'cap', { hidden: true }], ['snd', 'pop'], ['set', 'milo', { look: 'milo_guard' }], ['t', 0.4],
    ['a', 'milo', 'idle'], ['w', 'milo', 760], ['a', 'milo', 'salute'], ['s', 'milo', 'Evening, fellow guard. Lovely night for... guarding.'],
    ['a', 'guard', 'salute'], ['s', 'guard', 'Evening, Gary. Love the scarf.'], ['a', 'guard', 'idle'], ['a', 'milo', 'idle'], ['w', 'milo', 1150],
    ['snd', 'unlock'], ['p', 'door', { open: 1 }, 0.4], ['h', 'milo'], ['p', 'door', { open: 0 }, 0.3], ['snd', 'clang'], ['t', 0.6],
    ['e', 'guard', 'shock'], ['s', 'guard', "...Wait. Gary's on vacation."]] });

F('c1_f_plant', { from: 'c1_hall', title: 'Photosynthesis',
  text: 'The plant was eleven inches tall. Milo is not eleven inches tall. The guard noticed this almost immediately.',
  anim: [['sn', 'milo', 600], ['a', 'milo', 'crouch'], ['t', 0.6], ['w', 'guard', 770], ['s', 'guard', 'I can see you.'],
    ['s', 'milo', "No you can't. I'm a fern."], ['s', 'guard', "Ferns don't wear scarves."], ['e', 'milo', 'worried'], ['s', 'milo', '...This is a very fashionable fern.'],
    ['a', 'guard', 'angry'], ['e', 'guard', 'angry'], ['t', 0.6]] });

F('c1_f_bucket', { from: 'c1_hall', title: 'Push vs. Pull',
  text: 'A flawless slide. Perfect speed. Perfect angle. Unfortunately, it was a PULL door.',
  anim: [['w', 'milo', 300], ['j', 'milo', 300, 60, 0.4, GY - 30], ['a', 'milo', 'ride'], ['e', 'milo', 'grin'], ['s', 'milo', 'Wheeeee—', 0.9], ['snd', 'whoosh'],
    ['||', [['m', 'milo', { x: 1080 }, 1.1, 'in']], [['p', 'bucket', { x: 1080 }, 1.1, 'in']], [['t', 0.6], ['a', 'guard', 'dizzy'], ['f', 'guard', 1]]],
    ['snd', 'crash'], ['shake', 12, 0.4], ['x', 'text', 1100, 330, { text: 'THUD!' }], ['p', 'door', { label: 'PULL' }], ['a', 'milo', 'flail'],
    ['m', 'milo', { x: 980, y: GY, rot: -1.57 }, 0.35, 'out'], ['a', 'milo', 'lie'], ['x', 'stars', 900, 570], ['a', 'guard', 'idle'],
    ['w', 'guard', 900], ['s', 'guard', 'It says PULL, Quickstep.']] });

// ---------------- The single Chapter 1 ending: every successful route converges here ----------------
E('c1_free', {
  cine: 'c1_dawn',
  bg: 'prison_road', music: 'calm', amb: 'wind',
  cast: c => Object.assign({ milo: { look: c.run.route_uniform ? 'milo_guard' : 'milo', x: -80 } }, c.run.route_truck ? { rita: { look: 'rita', x: -200, hidden: true } } : {}),
  props: c => (c.run.route_truck ? { truck: { type: 'truck', x: -420, scale: 0.8, rumble: true } } : c.run.route_trash ? { truck: { type: 'gtruck', x: -420, scale: 0.8 } } : {}),
  ending: { title: 'Jailbreak Complete', text: 'However he pulled it off, Milo Quickstep watched the sun come up from the right side of the prison wall. Freedom smells like fresh air, wet grass and — depending on the route — a little bit of garbage.' },
  anim: c => [
    ...(c.run.route_truck ? [['snd', 'engine'], ['p', 'truck', { x: 380 }, 1.6, 'out'], ['snd', 'honk'], ['shake', 4, 0.4], ['set', 'milo', { x: 420, y: GY - 140 }], ['set', 'rita', { x: 300, y: GY - 140, hidden: false }],
        ['j', 'milo', 600, 90, 0.7, GY], ['j', 'rita', 470, 80, 0.7, GY], ['s', 'rita', 'Not bad for a Tuesday.'], ['s', 'milo', 'It\'s Thursday.'], ['s', 'rita', 'Not bad for a Thursday, then.']]
      : c.run.route_trash ? [['snd', 'engine'], ['p', 'truck', { x: 420 }, 1.6, 'out'], ['snd', 'crash'], ['set', 'milo', { x: 460, y: GY - 150, hold: '🍌', expr: 'dizzy' }], ['a', 'milo', 'flail'],
        ['m', 'milo', { x: 600, y: GY }, 0.5, 'in'], ['a', 'milo', 'dizzy'], ['x', 'dust', 600, 590], ['snd', 'engine'], ['p', 'truck', { x: 1700 }, 1.8, 'in'], ['e', 'milo', 'n'], ['hold', 'milo', null], ['s', 'milo', 'Note to self: next time, NOT the garbage truck.']]
      : c.run.route_uniform ? [['w', 'milo', 560], ['a', 'milo', 'salute'], ['s', 'milo', 'Gary is officially off duty.'], ['snd', 'pop'], ['set', 'milo', { look: 'milo' }], ['a', 'milo', 'throw'], ['P', 'cap', { type: 'emoji', ch: '🧢', x: 600, y: 420, size: 34 }], ['p', 'cap', { x: 760, y: GY, rot: 3 }, 0.6, 'in']]
      : [['hold', 'milo', 'hook'], ['r', 'milo', 560], ['a', 'milo', 'crouch'], ['x', 'sweat', 560, 420], ['s', 'milo', '*pant* ...Okay. Okay. I made it.'], ['hold', 'milo', null]]),
    ['a', 'milo', 'idle'], ['f', 'milo', 1], ['t', 0.3], ['snd', 'siren'], ['f', 'milo', -1], ['e', 'milo', 'worried'], ['t', 0.8], ['f', 'milo', 1], ['e', 'milo', 'grin'],
    ['s', 'milo', 'Goodbye, grey soap. Goodbye, grey food. Goodbye, grey everything.'],
    ['a', 'milo', 'cheer'], ['snd', 'fanfare'], ['x', 'confetti', 640, 120, { n: 60 }], ['t', 1.2], ['a', 'milo', 'idle'],
    ...(c.run.route_truck ? [['||', [['w', 'milo', 1500, 3.2]], [['t', 0.3], ['w', 'rita', 1450, 3.2]]]] : [['w', 'milo', 1500, 3.2]]),
  ],
});
