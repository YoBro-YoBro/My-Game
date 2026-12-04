'use strict';
Story.chapter(4, { thumb: 'bank_ext', title: 'Breaking the Bank', start: 'c4_ext', music: 'heist', amb: 'crowd', steps: 3,
  blurb: 'Ironclad Savings & Loan: the biggest vault in the country. Zero successful robberies. So far.' });

D('c4_ext', {
  step: 1, bg: 'bank_ext',
  cast: c => Object.assign({ milo: { look: 'milo', x: -60 }, g1: { look: 'guard', x: 560 }, g2: { look: 'guard', x: 720, face: -1 } },
    c.flags.rita ? { rita: { look: 'rita', x: 1120, face: -1 } } : {}),
  props: c => (c.flags.rita ? { car: { type: 'car', x: 1150, color: '#f08c1a' } } : {}),
  intro: c => [['w', 'milo', 260], ['hold', 'milo', '📜'], ['a', 'milo', 'hold'], ['s', 'milo', 'Ironclad Savings & Loan. Zero successful robberies in 140 years.'],
    ['hold', 'milo', null], ['a', 'milo', 'idle'], ['e', 'milo', 'smug'], ['s', 'milo', "Today we change that statistic."],
    ...(c.flags.rita ? [['s', 'rita', "I'll keep the engine running. Don't take forever."]] : [])],
  text: 'Ironclad Savings & Loan: walls two metres thick, guards at every door. What\'s the plan?',
  choices: [
    { label: 'Dig a Tunnel', icon: '⛏️', to: 'c4_s_tunnel' },
    { label: 'Jetpack', icon: '🚀', to: 'c4_s_jet' },
    { label: 'Ask Nicely', icon: '🙋', to: 'c4_f_ask' },
    { label: 'Bulldozer', icon: '🚜', to: 'c4_f_dozer' },
    { label: 'Get a Job There', icon: '💼', to: 'c4_f_job' },
  ],
});

S('c4_s_tunnel', { from: 'c4_ext', next: 'c4_vault',
  anim: [['hold', 'milo', '⛏️'], ['w', 'milo', 160], ['a', 'milo', 'dig'], ['snd', 'scrape'], ['x', 'dust', 180, 590, { n: 20 }], ['t', 0.8], ['m', 'milo', { y: GY + 60 }, 0.6],
    ['P', 'hole', { type: 'hole', x: 160, y: GY + 20, w: 120, h: 40 }], ['x', 'dust', 160, 590, { n: 20 }], ['m', 'milo', { y: GY + 200 }, 0.5], ['h', 'milo'],
    ['snd', 'scrape'], ['t', 0.5], ['s', 'g1', 'Did you hear digging?'], ['s', 'g2', 'Nah. Probably moles.']] });

S('c4_s_jet', { from: 'c4_ext', next: 'c4_vault',
  anim: [['hold', 'milo', '🎒'], ['s', 'milo', 'Jetpack. Rented. Please return by Tuesday.'], ['hold', 'milo', null], ['snd', 'engine'], ['x', 'fire', 260, 560, { n: 20 }],
    ['a', 'milo', 'fly'], ['m', 'milo', { y: 150, rot: -1.2 }, 1.2, 'in'], ['x', 'smoke', 260, 560], ['m', 'milo', { x: 640, y: 60 }, 0.7], ['m', 'milo', { y: 260, rot: 0 }, 0.5, 'in'],
    ['snd', 'crash'], ['shake', 10, 0.4], ['x', 'debris', 640, 230, { n: 20, color: '#e2ddd0' }], ['h', 'milo'], ['s', 'g1', '...Was that a guy?'], ['s', 'g2', 'With a jetpack?'], ['s', 'g1', 'Nah.']] });

F('c4_f_ask', { from: 'c4_ext', title: 'Insufficient Funds',
  text: 'The teller was very polite. She asked for ID, an account number, and whether Milo would like to speak to the police directly or via the alarm.',
  anim: [['w', 'milo', 640], ['h', 'milo'], ['cap', 'INSIDE THE BANK', 1.2], ['set', 'milo', { hidden: false, x: 640 }], ['A', 'teller', { look: 'teller', x: 860, face: -1 }],
    ['s', 'teller', 'Good morning! How can I help?'], ['s', 'milo', "I'd like to make a withdrawal."], ['s', 'teller', 'Of course! How much?'], ['s', 'milo', 'All of it.'],
    ['s', 'teller', 'From which account?'], ['e', 'milo', 'smug'], ['s', 'milo', "...Everyone's?"], ['t', 0.4], ['a', 'teller', 'typing'], ['snd', 'beep'], ['s', 'teller', 'Lovely. One moment.'],
    ['snd', 'alarm'], ['a', 'teller', 'idle'], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['||', [['r', 'g1', 560]], [['r', 'g2', 720]]]] });

F('c4_f_dozer', { from: 'c4_ext', title: 'Built Different',
  text: 'Ironclad Savings & Loan is called that for a reason. The bulldozer is now called "Ironclad Accordion".',
  anim: [['P', 'dozer', { type: 'bulldozer', x: -300 }], ['a', 'milo', 'idle'], ['s', 'milo', 'Brute force. The classic.'], ['h', 'milo'], ['snd', 'engine'],
    ['||', [['r', 'g1', 900]], [['r', 'g2', 1000]]], ['p', 'dozer', { x: 330 }, 1.2, 'in'], ['snd', 'crash'], ['shake', 18, 0.6], ['x', 'text', 300, 300, { text: 'CRUNCH!' }],
    ['p', 'dozer', { squash: 1, x: 260 }, 0.3, 'out'], ['x', 'smoke', 260, 450], ['set', 'milo', { hidden: false, x: 380, expr: 'dizzy', anim: 'dizzy' }],
    ['t', 0.6], ['s', 'milo', 'The bank... is fine. The bulldozer... is not.']] });

F('c4_f_job', { from: 'c4_ext', title: 'Career Change',
  text: 'Milo got hired, got promoted, got a pension plan and a nice mug. He forgot about the robbery entirely. He is, honestly, very happy.',
  anim: [['w', 'milo', 640], ['h', 'milo'], ['cap', 'MILO APPLIES FOR A JOB...', 1.4], ['cap', '3 YEARS LATER', 1.4],
    ['set', 'milo', { hidden: false, x: 640, look: 'teller', hold: '☕' }], ['A', 'boss', { look: 'teller', x: 900, face: -1, scale: 1.1 }],
    ['s', 'boss', 'Quickstep! Employee of the Month again!'], ['e', 'milo', 'happy'], ['a', 'milo', 'cheer'], ['snd', 'chime'], ['x', 'confetti', 640, 200],
    ['s', 'milo', "Wasn't I here for... something? Eh. Who cares! Dental!"]] });

// ---- The vault
D('c4_vault', {
  step: 2, bg: 'vault_room', amb: 'vault',
  cast: { milo: { look: 'milo', x: 200, y: 0, anim: 'flail' } },
  props: { vault: { type: 'vault', x: 820 } },
  intro: [['m', 'milo', { y: GY }, 0.5, 'in'], ['a', 'milo', 'crouch'], ['snd', 'punch'], ['x', 'dust', 200, 590], ['a', 'milo', 'idle'], ['w', 'milo', 430],
    ['s', 'milo', 'Hello, gorgeous.'], ['snd', 'beep']],
  text: 'The vault door. Two metres of steel, a combination dial, and a tiny speaker grille that blinks at you.',
  choices: [
    { label: 'Stethoscope', icon: '🩺', to: 'c4_s_crack', fail: 'c4_f_crack', act: { type: 'timing', rounds: 3, speed: 1.2, zone: 0.16, prompt: 'Listen for the click — press SPACE (or click) in the green zone!' } },
    { label: 'Blow It Open', icon: '💣', to: 'c4_f_blow' },
    { label: 'Ask the Vault AI', icon: '🤖', to: 'c4_f_ai' },
    { label: 'Giant Magnet', icon: '🧲', to: 'c4_f_magnet' },
  ],
});

S('c4_s_crack', { from: 'c4_vault', next: 'c4_escape',
  anim: [['hold', 'milo', 'stetho'], ['w', 'milo', 640], ['a', 'milo', 'hold'], ['p', 'vault', { dial: 2 }, 0.6], ['snd', 'tick'], ['p', 'vault', { dial: -1 }, 0.6], ['snd', 'tick'],
    ['p', 'vault', { dial: 3.5 }, 0.6], ['snd', 'unlock'], ['t', 0.3], ['snd', 'rumble'], ['p', 'vault', { open: 1 }, 1.4], ['snd', 'chime'], ['hold', 'milo', null],
    ['e', 'milo', 'grin'], ['a', 'milo', 'cheer'], ['s', 'milo', 'Hello, retirement fund!'], ['r', 'milo', 820], ['hold', 'milo', 'bags'], ['t', 0.3], ['snd', 'alarm'],
    ['e', 'milo', 'shock'], ['s', 'milo', 'Aaand that would be the alarm.'], ['r', 'milo', -100]] });

F('c4_f_crack', { from: 'c4_vault', title: 'Ink Blot',
  text: 'Wrong number, and the dial was booby-trapped with a dye pack. Milo will be bright blue until at least next Thursday.',
  anim: [['hold', 'milo', 'stetho'], ['w', 'milo', 640], ['a', 'milo', 'hold'], ['p', 'vault', { dial: 2 }, 0.5], ['snd', 'tick'], ['p', 'vault', { dial: 5 }, 0.5], ['snd', 'error'],
    ['e', 'milo', 'worried'], ['s', 'milo', 'That click sounded... wrong.'], ['snd', 'pop'], ['x', 'ink', 700, 440], ['set', 'milo', { tint: '#1a237e', soot: true }], ['hold', 'milo', null],
    ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['snd', 'alarm'], ['s', 'milo', 'Is it permanent? Tell me it\'s not permanent.']] });

F('c4_f_blow', { from: 'c4_vault', title: 'Two Metres Thick',
  text: 'The explosion left a scratch on the vault, about the size of a fingernail. Milo was found three rooms away, embedded in a filing cabinet.',
  anim: [['hold', 'milo', '💣'], ['w', 'milo', 650], ['a', 'milo', 'crouch'], ['hold', 'milo', null], ['P', 'bomb', { type: 'emoji', ch: '💣', x: 680, size: 50 }], ['x', 'fire', 690, 545, { n: 4 }],
    ['a', 'milo', 'idle'], ['r', 'milo', 300], ['f', 'milo', 1], ['a', 'milo', 'scared'], ['t', 0.8], ['p', 'bomb', { hidden: true }], ['snd', 'boom'], ['x', 'boom', 690, 520],
    ['shake', 22, 0.7], ['flash', '#fff', 0.4], ['set', 'milo', { soot: true }], ['a', 'milo', 'flail'], ['m', 'milo', { x: -150, rot: -2 }, 0.4, 'out'], ['h', 'milo'], ['x', 'smoke', 690, 480, { n: 20 }],
    ['t', 1.2], ['P', 'scratch', { type: 'sign', x: 820, y: 420, w: 14, h: 4, text: '', color: '#666' }], ['S', 'milo', '(from far away) Did it work?', 2], ['t', 1.4]] });

F('c4_f_ai', { from: 'c4_vault', title: 'Artificial Intelligence',
  text: 'VAULTY-9000 has a sense of humour, a perfect memory, and direct access to the riot shutters. Milo has a sense of humour.',
  anim: [['w', 'milo', 650], ['s', 'milo', 'Hello, Mister Vault. Open up, please?'], ['P', 'spk', { type: 'emoji', ch: '🤖', x: 820, y: 360, size: 50 }], ['snd', 'beep'],
    ['s', 'milo', '(robot voice) "HELLO. PLEASE STATE THE PASSPHRASE."'], ['e', 'milo', 'smug'], ['s', 'milo', '...password?'], ['snd', 'ding'],
    ['s', 'milo', '(robot voice) "CORRECT."'], ['e', 'milo', 'grin'], ['a', 'milo', 'cheer'], ['t', 0.8], ['snd', 'error'], ['a', 'milo', 'idle'],
    ['s', 'milo', '(robot voice) "JUST KIDDING. INITIATING LOCKDOWN. HA. HA. HA."'], ['P', 'shutter', { type: 'cage', x: 650, y: -200 }], ['p', 'shutter', { y: GY }, 0.3, 'in'],
    ['snd', 'clang'], ['shake', 10, 0.3], ['e', 'milo', 'sad']] });

F('c4_f_magnet', { from: 'c4_vault', title: 'Magnetic Personality',
  text: 'The magnet was strong enough to pull the vault door. Unfortunately, Milo was standing between the magnet and the vault door.',
  anim: [['P', 'mag', { type: 'emoji', ch: '🧲', x: 400, size: 80 }], ['w', 'milo', 500], ['s', 'milo', 'Industrial magnet. One flick and that door comes right to me.'],
    ['a', 'milo', 'point'], ['snd', 'zap'], ['e', 'milo', 'shock'], ['a', 'milo', 'flail'], ['m', 'milo', { x: 680, y: GY - 120, rot: 0.3 }, 0.2, 'in'], ['snd', 'clang'],
    ['a', 'milo', 'stuck'], ['shake', 8, 0.3], ['p', 'mag', { x: 640, y: GY - 120 }, 0.2, 'in'], ['snd', 'clang'], ['t', 0.6], ['s', 'milo', 'My belt buckle is very strong, apparently.']] });

// ---- Escape
D('c4_escape', {
  step: 3, bg: 'bank_ext', music: 'action',
  cast: c => Object.assign({ milo: { look: 'milo', x: 640, hold: 'bags' }, c1: { look: 'citizen', x: 300 }, c2: { look: 'citizen2', x: 420 }, c3: { look: 'citizen', x: 900, face: -1 } },
    c.flags.rita ? { rita: { look: 'rita', x: -200 } } : {}),
  props: c => Object.assign({ police: { type: 'car', x: 1500, police: true, color: '#fff' }, mail: { type: 'sign', x: 140, y: GY, w: 70, h: 90, text: '📮', size: 40, color: '#c0392b' } },
    c.flags.rita ? { car: { type: 'car', x: -300, color: '#f08c1a' } } : {}),
  intro: [['snd', 'siren'], ['p', 'police', { x: 1120 }, 1.4, 'out'], ['e', 'milo', 'worried'], ['a', 'c1', 'shock'], ['a', 'c2', 'shock'], ['a', 'c3', 'shock'],
    ['s', 'milo', 'Okay. Bags: full. Plan for leaving: ...pending.']],
  text: 'Milo has the money. The police have Milo surrounded (mostly). A crowd of confused citizens is watching. Time to leave.',
  choices: [
    { label: "Rita's Getaway Car", icon: '🚗', to: 'c4_e_getaway', req: 'rita', reqText: 'Needs Rita as your partner' },
    { label: 'Toss Cash to Crowd', icon: '💸', to: 'c4_e_robin' },
    { label: 'Mail Yourself', icon: '📦', to: 'c4_e_mail' },
    { label: 'Money Balloon', icon: '🎈', to: 'c4_f_balloon' },
    { label: 'Just Run', icon: '🏃', to: 'c4_f_run' },
  ],
});

E('c4_e_getaway', { from: 'c4_escape', flags: ['rich'],
  ending: { title: 'Getaway Queen', text: 'Rita drove backwards through four red lights, two car washes and a farmers\' market. The police are still in the car wash.' },
  anim: [['snd', 'honk'], ['p', 'car', { x: 400, rumble: true }, 1.0, 'out'], ['set', 'rita', { x: 420, y: GY - 150, hidden: false }], ['s', 'rita', 'Get in! Seatbelts optional!'],
    ['s', 'milo', 'Since when?!'], ['s', 'rita', 'Since NOW!'], ['h', 'rita'], ['j', 'milo', 400, 120, 0.6, GY - 100], ['h', 'milo'], ['snd', 'engine'],
    ['p', 'car', { x: 1700 }, 1.0, 'in'], ['x', 'dust', 400, 580, { n: 20 }], ['snd', 'siren'], ['p', 'police', { x: 1700 }, 1.2, 'in'], ['t', 0.4]] });

E('c4_e_robin', { from: 'c4_escape', flags: ['hero'],
  ending: { title: "People's Champion", text: 'Milo threw the money to the crowd. The crowd loved him. The crowd also stood in front of the police car for about three hours. The city remembers.' },
  anim: [['a', 'milo', 'throw'], ['x', 'money', 640, 420], ['snd', 'coin'], ['t', 0.4], ['x', 'money', 640, 420], ['snd', 'coin'], ['hold', 'milo', null], ['a', 'milo', 'cheer'],
    ['s', 'milo', 'FREE MONEY FOR EVERYONE!'], ['A', 'c4', { look: 'citizen2', x: 1400, face: -1 }], ['A', 'c5', { look: 'citizen', x: 1500, face: -1 }],
    ['||', [['a', 'c1', 'cheer'], ['r', 'c1', 1000]], [['a', 'c2', 'cheer'], ['r', 'c2', 1080]], [['r', 'c4', 1150]], [['r', 'c5', 1000]], [['a', 'c3', 'cheer']]],
    ['a', 'c1', 'cheer'], ['a', 'c2', 'cheer'], ['a', 'c4', 'cheer'], ['a', 'c5', 'cheer'], ['snd', 'laugh'], ['S', 'c1', 'MI-LO! MI-LO!', 2], ['sn', 'milo', -100, 2], ['t', 0.5]] });

E('c4_e_mail', { from: 'c4_escape',
  ending: { title: 'Return to Sender', text: 'Milo posted himself to a tropical island, second class. He arrived nine days later, slightly crumpled, very rich, and marked "FRAGILE".' },
  anim: [['P', 'box', { type: 'box', x: 230, label: 'FRAGILE' }], ['w', 'milo', 230], ['j', 'milo', 230, 60, 0.5], ['h', 'milo'], ['snd', 'pop'], ['t', 0.4],
    ['P', 'stamp', { type: 'emoji', ch: '🏝️', x: 230, y: 540, size: 40 }], ['snd', 'ding'],
    ['P', 'van', { type: 'car', x: -300, color: '#e8e2d2' }], ['snd', 'honk'], ['p', 'van', { x: 230 }, 1, 'out'], ['p', 'box', { hidden: true }], ['p', 'stamp', { hidden: true }],
    ['p', 'van', { x: -400 }, 1, 'in'], ['s', 'c1', "Did that box just... say 'bye'?"]] });

F('c4_f_balloon', { from: 'c4_escape', title: 'Weight Limit',
  text: 'Each bag of money weighs about 11kg. Each balloon can lift about 14 grams. Milo got approximately four centimetres off the ground.',
  anim: [['P', 'bal', { type: 'balloons', x: 640, y: GY - 100, n: 5 }], ['a', 'milo', 'holdup'], ['s', 'milo', 'Up, up and away!'], ['snd', 'rise'],
    ['||', [['m', 'milo', { y: GY - 6 }, 1.5]], [['p', 'bal', { y: GY - 106 }, 1.5]]], ['t', 0.8], ['e', 'milo', 'worried'], ['s', 'milo', 'Any second now.'],
    ['A', 'cop', { look: 'guard', x: 1100, face: -1 }], ['w', 'cop', 760], ['s', 'cop', "Sir, you're under arrest. Also, that's adorable."]] });

F('c4_f_run', { from: 'c4_escape', title: 'Cardio Day',
  text: 'Milo made it eleven metres before needing a sit-down. The police officer who caught him was on a bicycle. Slowly.',
  anim: [['e', 'milo', 'angry'], ['r', 'milo', 300, 1.4], ['a', 'milo', 'crouch'], ['e', 'milo', 'sad'], ['x', 'sweat', 300, 440], ['s', 'milo', '*wheeze* Money... is... heavy...'],
    ['A', 'cop', { look: 'guard', x: 1400, face: -1, hold: '🚲' }], ['w', 'cop', 400, 2.5], ['s', 'cop', 'Take your time, buddy.']] });
