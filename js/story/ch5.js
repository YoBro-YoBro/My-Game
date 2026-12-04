'use strict';
Story.chapter(5, { thumb: 'lab_hall', title: 'Fleeing the Complex', start: 'c5_room', music: 'sneak', amb: 'hum', steps: 4,
  blurb: 'The Bureau of Very Serious Business has finally caught Milo. Their complex is escape-proof. Allegedly.' });

D('c5_room', {
  step: 1, bg: 'interrogation',
  cast: { milo: { look: 'milo', x: 520, y: GY - 11, anim: 'sitchair' }, agent: { look: 'agent', x: 860, face: -1 } },
  props: { chair: { type: 'chair', x: 515 }, table: { type: 'table', x: 690, w: 180 }, lamp: { type: 'lamp', x: 680, layer: 1 } },
  intro: [['t', 0.4], ['s', 'agent', 'Milo Quickstep. A prison. A museum. An airship. A bank. Busy year.'], ['s', 'milo', "I'm a people person."],
    ['w', 'agent', 820], ['s', 'agent', "Agent Sterling. Bureau of Very Serious Business. And you're going away for a very, very long time."], ['e', 'milo', 'worried']],
  text: 'An interrogation room deep inside the Bureau complex. Agent Sterling is not amused. Milo\'s hands are free. Mistake.',
  choices: [
    { label: 'Charm Him', icon: '😉', to: 'c5_f_charm' },
    { label: 'Lie Detector', icon: '🤥', to: 'c5_f_lie' },
    { label: 'Kick the Table', icon: '🦵', to: 'c5_s_kick', fail: 'c5_f_kick', act: { type: 'qte', keys: ['ArrowUp', 'ArrowRight', 'Space'], time: 2.4, prompt: 'Sterling lunges! Quick!' } },
    { label: 'Fake Faint', icon: '😵', to: 'c5_s_faint' },
    { label: 'Make a Deal', icon: '🤝', to: 'c5_f_deal' },
  ],
});

F('c5_f_charm', { from: 'c5_room', title: 'Charm Offensive',
  text: 'Agent Sterling has been immune to charm since 1997. He added "attempted flattery" to the charges. It carries a surprisingly long sentence.',
  anim: [['e', 'milo', 'smug'], ['s', 'milo', 'Has anyone ever told you that you have very trustworthy sunglasses?'], ['t', 0.6], ['hold', 'agent', '📝'], ['a', 'agent', 'typing'],
    ['s', 'agent', 'Adding "attempted flattery" to the charges.'], ['e', 'milo', 'sad'], ['s', 'milo', 'Is that a real crime?'], ['s', 'agent', 'It is now.']] });

F('c5_f_lie', { from: 'c5_room', title: 'Pants on Fire',
  text: 'The Bureau\'s polygraph has been tested on 4,000 criminals. It had never exploded before. Milo is very proud of this.',
  anim: [['P', 'poly', { type: 'polygraph', x: 690, y: GY - 80 }], ['s', 'agent', 'Answer carefully. Are you a criminal?'], ['e', 'milo', 'smug'],
    ['s', 'milo', 'I am completely and totally innocent.'], ['p', 'poly', { wild: true }], ['snd', 'buzz'], ['shake', 4, 1], ['t', 1], ['snd', 'boom'],
    ['x', 'boom', 690, 470, { text: 'LIAR!' }], ['p', 'poly', { hidden: true }], ['shake', 14, 0.5], ['set', 'agent', { soot: true }], ['t', 0.6], ['x', 'smoke', 690, 480],
    ['s', 'agent', 'The machine exploded. That has never happened before.']] });

S('c5_s_kick', { from: 'c5_room', next: 'c5_hall',
  anim: [['a', 'milo', 'kick'], ['snd', 'punch'], ['p', 'table', { x: 860, rot: -0.4 }, 0.2, 'out'], ['a', 'agent', 'flail'], ['m', 'agent', { x: 980, rot: 1.57 }, 0.3, 'out'],
    ['a', 'agent', 'lie'], ['snd', 'crash'], ['shake', 10, 0.3], ['x', 'stars', 1080, 570], ['a', 'milo', 'idle'], ['m', 'milo', { y: GY }, 0.2], ['e', 'milo', 'grin'],
    ['s', 'milo', 'Sorry! Reflex!'], ['r', 'milo', 170], ['snd', 'unlock'], ['h', 'milo'], ['t', 0.3]] });

F('c5_f_kick', { from: 'c5_room', title: 'Bolted Down',
  text: 'The Bureau bolts its furniture to the floor. Previous detainees have thrown tables, chairs, and in one case, a filing cabinet.',
  anim: [['a', 'milo', 'kick'], ['snd', 'clang'], ['t', 0.2], ['e', 'milo', 'shock'], ['m', 'milo', { y: GY }, 0.2], ['a', 'milo', 'hop'], ['x', 'text', 560, 380, { text: 'OW!' }],
    ['S', 'milo', 'OW OW OW OW', 1.6], ['t', 1.4], ['s', 'agent', "It's bolted to the floor, Quickstep."]] });

S('c5_s_faint', { from: 'c5_room', next: 'c5_cams',
  anim: [['e', 'milo', 'dizzy'], ['s', 'milo', 'Oh no... the room... is spinning...'], ['a', 'milo', 'flail'], ['m', 'milo', { y: GY, rot: -1.57 }, 0.4, 'in'], ['a', 'milo', 'lie'], ['snd', 'punch'],
    ['e', 'milo', 'dead'], ['t', 0.6], ['s', 'agent', '...Quickstep?'], ['s', 'agent', 'Oh, for— MEDIC!'], ['w', 'agent', 1400], ['t', 0.5], ['e', 'milo', 'smug'],
    ['s', 'milo', 'Amateurs.'], ['m', 'milo', { rot: 0 }, 0.3], ['a', 'milo', 'idle'], ['sn', 'milo', 160], ['h', 'milo']] });

F('c5_f_deal', { from: 'c5_room', title: 'Plea Bargain',
  text: 'The Bureau does not negotiate with people who have stolen an airship. Or, in Milo\'s case, people who have sort of stolen an airship.',
  anim: [['s', 'milo', 'What if... I worked for YOU? Inside man. Very valuable.'], ['s', 'agent', "We don't hire people who steal airships."],
    ['s', 'milo', 'Technically, I borrowed—'], ['s', 'agent', 'Quickstep.'], ['s', 'milo', 'Yes?'], ['s', 'agent', 'No.']] });

// ---- Stealth corridor
D('c5_cams', {
  step: 2, bg: 'lab_hall',
  cast: { milo: { look: 'milo', x: -60 } },
  props: { cam: { type: 'camera', x: 640, y: 90, watch: true, speed: 1.1, depth: 0.9 } },
  intro: [['dark', 0.35, 0.1], ['sn', 'milo', 180], ['a', 'milo', 'crouch'], ['s', 'milo', 'A security camera. Sweeping left... right... left...']],
  text: 'A long corridor watched by a sweeping security camera. One wrong move and every agent in the building comes running.',
  choices: [
    { label: 'Time It Right', icon: '🎯', to: 'c5_s_sneak', fail: 'c5_f_cam', act: { type: 'timing', rounds: 2, speed: 1.0, zone: 0.2, prompt: 'Move when the camera looks away — press SPACE (or click) in the green!' } },
    { label: 'Cardboard Box', icon: '📦', to: 'c5_f_box' },
    { label: 'Paint the Lens', icon: '🎨', to: 'c5_f_paint' },
  ],
});

S('c5_s_sneak', { from: 'c5_cams', next: 'c5_hall',
  anim: [['a', 'milo', 'idle'], ['sn', 'milo', 600, 1.2], ['a', 'milo', 'crouch'], ['t', 0.5], ['sn', 'milo', 1000, 1.2], ['a', 'milo', 'crouch'], ['t', 0.4],
    ['e', 'milo', 'smug'], ['s', 'milo', 'Like a shadow. A shadow wearing a scarf.'], ['sn', 'milo', 1400]] });

F('c5_f_cam', { from: 'c5_cams', title: 'Caught on Camera',
  text: 'Milo moved at exactly the wrong moment. The footage is now the Bureau\'s most-watched training video: "What NOT To Do".',
  anim: [['a', 'milo', 'sneak'], ['m', 'milo', { x: 560 }, 0.8], ['p', 'cam', { watch: false, alarm: true }], ['snd', 'alarm'], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'],
    ['P', 'net', { type: 'cage', x: 560, y: -200 }], ['p', 'net', { y: GY }, 0.3, 'in'], ['snd', 'clang'], ['shake', 10, 0.3], ['s', 'milo', '...Smile for the camera?'], ['a', 'milo', 'wave']] });

F('c5_f_box', { from: 'c5_cams', title: 'Thinking Inside the Box',
  text: 'The box was a classic. Unfortunately, Milo wrote "DEFINITELY NOT MILO" on the side, which in hindsight was a mistake.',
  anim: [['P', 'box', { type: 'box', x: 180, label: 'DEFINITELY NOT MILO' }], ['h', 'milo'], ['snd', 'pop'], ['p', 'box', { x: 400 }, 1.2], ['t', 0.3], ['p', 'box', { x: 600 }, 1.2],
    ['p', 'cam', { watch: false, alarm: true }], ['snd', 'alarm'], ['A', 'agent', { look: 'agent', x: 1400, face: -1 }], ['w', 'agent', 700], ['t', 0.4],
    ['s', 'agent', '"Definitely not Milo."'], ['p', 'box', { y: GY - 160 }, 0.4, 'out'], ['set', 'milo', { hidden: false, x: 600, anim: 'crouch', expr: 'worried' }],
    ['s', 'milo', 'Hello.']] });

F('c5_f_paint', { from: 'c5_cams', title: 'Abstract Art',
  text: 'Milo missed the camera. He did not miss Agent Sterling, who walked around the corner at precisely the worst possible time.',
  anim: [['hold', 'milo', '🎨'], ['a', 'milo', 'throw'], ['snd', 'whoosh'], ['hold', 'milo', null], ['A', 'agent', { look: 'agent', x: 1400, face: -1 }],
    ['||', [['w', 'agent', 760]], [['t', 0.6], ['snd', 'splash'], ['x', 'ink', 760, 440]]], ['set', 'agent', { tint: '#1f8a4c' }], ['t', 0.6],
    ['s', 'agent', '...'], ['s', 'milo', "It's a good look for you. Very bold."], ['a', 'agent', 'angry']] });

// ---- Puzzle door
D('c5_hall', {
  step: 3, bg: 'lab_hall',
  cast: { milo: { look: 'milo', x: -60 } },
  props: { poster: { type: 'puzzleposter', x: 360, y: 420, depth: 0.9 }, note: { type: 'note', x: 640, y: 360, depth: 0.9, text: 'DOOR CODE REMINDER: 🐈 count, then 🐟 count, then 🦆 count, then 🐈+🦆. —Steve' },
    keypad: { type: 'keypad', x: 860, y: 430, depth: 0.9 }, door: { type: 'door', x: 1010, y: 470, w: 218, h: 318, color: '#8a949c', depth: 0.9 },
    closet: { type: 'door', x: 160, w: 90, h: 170, color: '#9aa7ae', label: 'STORAGE', labelColor: '#556' } },
  intro: [['r', 'milo', 560], ['s', 'milo', 'Blast door. Keypad. And a very helpful sticky note from someone called Steve.'], ['f', 'milo', -1], ['a', 'milo', 'think'], ['t', 0.4], ['a', 'milo', 'idle']],
  text: 'Blast Door 7 needs a four-digit code. Steve, bless him, left a reminder note next to a very specific poster. Study the room carefully.',
  choices: [
    { label: 'Enter the Code', icon: '🔢', to: 'c5_s_door', fail: 'c5_f_code', act: { type: 'keypad', code: '3525', tries: 3, prompt: 'Enter the 4-digit code (look closely at the poster and the note).' } },
    { label: 'Kick the Door', icon: '🦶', to: 'c5_f_kickdoor' },
    { label: 'Banana Hack', icon: '🍌', to: 'c5_f_banana' },
  ],
});

S('c5_s_door', { from: 'c5_hall', next: 'c5_hangar',
  anim: [['w', 'milo', 820], ['f', 'milo', 1], ['a', 'milo', 'typing'], ['snd', 'beep'], ['t', 0.2], ['snd', 'beep'], ['t', 0.2], ['snd', 'beep'], ['t', 0.2], ['snd', 'beep'],
    ['p', 'keypad', { ok: true }], ['snd', 'unlock'], ['a', 'milo', 'cheer'], ['s', 'milo', 'Thanks, Steve!'], ['snd', 'rumble'], ['p', 'door', { open: 1 }, 1.2],
    ['a', 'milo', 'idle'], ['r', 'milo', 1060], ['h', 'milo']] });

F('c5_f_code', { from: 'c5_hall', title: 'Security Bees',
  text: '"TOO MANY ATTEMPTS. RELEASING THE BEES." Nobody knows why the Bureau has a bee-based security system. Steve won\'t talk about it.',
  anim: [['w', 'milo', 820], ['a', 'milo', 'typing'], ['snd', 'error'], ['t', 0.3], ['snd', 'error'], ['a', 'milo', 'idle'], ['e', 'milo', 'worried'],
    ['s', 'milo', '"TOO MANY ATTEMPTS. RELEASING THE..." ...the what?'], ['snd', 'buzz'], ['x', 'bees', 700, 380, { life: 5 }], ['e', 'milo', 'shock'], ['a', 'milo', 'scared'],
    ['s', 'milo', 'BEES?!'], ['snd', 'buzz'], ['r', 'milo', 200], ['r', 'milo', 900], ['snd', 'buzz'], ['r', 'milo', 300], ['S', 'milo', 'WHY ARE THERE BEES', 1.5], ['t', 1]] });

F('c5_f_kickdoor', { from: 'c5_hall', title: 'Blast Door Means Blast Door',
  text: 'Blast Door 7 is rated to withstand a missile strike. Milo\'s foot is rated to withstand a gentle stroll.',
  anim: [['r', 'milo', 900], ['a', 'milo', 'kick'], ['snd', 'clang'], ['shake', 4, 0.2], ['t', 0.2], ['e', 'milo', 'shock'], ['a', 'milo', 'hop'], ['x', 'text', 900, 380, { text: 'BOINNNG' }],
    ['S', 'milo', 'My foot! My beautiful foot!', 1.6], ['m', 'milo', { x: 700 }, 1.4], ['a', 'milo', 'flail'], ['m', 'milo', { rot: -1.57 }, 0.3, 'in'], ['a', 'milo', 'lie'], ['t', 0.4]] });

F('c5_f_banana', { from: 'c5_hall', title: 'Wrong Door',
  text: 'The banana did hack the system. It opened the wrong door. The janitor has worked here for 30 years and has seen worse.',
  anim: [['hold', 'milo', '🍌'], ['w', 'milo', 820], ['a', 'milo', 'push'], ['s', 'milo', 'Hacker tip #1: when in doubt, banana.'], ['snd', 'zap'], ['x', 'spark', 860, 400],
    ['hold', 'milo', null], ['a', 'milo', 'idle'], ['snd', 'ding'], ['p', 'closet', { open: 1 }, 0.5], ['A', 'jan', { look: 'janitor', x: 160 }], ['f', 'milo', -1],
    ['s', 'jan', 'Can I help you?'], ['s', 'milo', '...Is this the way out?'], ['s', 'jan', "It's a mop cupboard."], ['snd', 'alarm'], ['s', 'jan', 'Also, I pressed the alarm.']] });

// ---- Hangar escape
D('c5_hangar', {
  step: 4, bg: 'hangar', music: 'action',
  cast: { milo: { look: 'milo', x: -60 }, agent: { look: 'agent', x: 1450, face: -1 } },
  props: c => Object.assign({ bike: { type: 'hoverbike', x: 520 }, rocket: { type: 'rocket', x: 900 }, locker: { type: 'locker', x: 240, label: 'STERLING' },
    ext: { type: 'emoji', ch: '🧯', x: 360, size: 50 } }),
  intro: [['r', 'milo', 120], ['snd', 'alarm'], ['w', 'agent', 1150], ['s', 'agent', 'Quickstep! End of the line!'], ['s', 'milo', 'I love hangars. So many ways to leave.']],
  text: 'Hangar B. Experimental vehicles everywhere, and Agent Sterling closing in. Pick a ride.',
  choices: [
    { label: 'Hover-Bike', icon: '🏍️', to: 'c5_e_hover', fail: 'c5_f_hover', act: { type: 'mash', n: 12, time: 3.5, prompt: 'The engine is cold! MASH SPACE (or click) to start it!' } },
    { label: 'Rocket Test Pod', icon: '🚀', to: 'c5_e_rocket' },
    { label: 'Call Rita', icon: '📞', to: 'c5_e_rita', req: 'rita', reqText: 'Needs Rita as your partner' },
    { label: 'Hide in a Locker', icon: '🚪', to: 'c5_f_locker' },
    { label: 'Extinguisher Ride', icon: '🧯', to: 'c5_f_ext' },
  ],
});

E('c5_e_hover', { from: 'c5_hangar', flags: ['bike'],
  ending: { title: 'Hover and Out', text: 'Milo zoomed out of Hangar B at 300 km/h. The Bureau sent a strongly worded letter to the hover-bike manufacturer.' },
  anim: [['j', 'milo', 520, 60, 0.5, GY - 80], ['a', 'milo', 'ride'], ['snd', 'engine'], ['x', 'smoke', 440, 560], ['e', 'milo', 'grin'], ['S', 'milo', 'Later, Sterling!', 1.4],
    ['||', [['m', 'milo', { x: 1500, y: 260 }, 1.2, 'in']], [['p', 'bike', { x: 1500, y: 340 }, 1.2, 'in']]], ['snd', 'whoosh'],
    ['s', 'agent', 'Somebody get me a hover-bike!'], ['A', 'a2', { look: 'agent', x: 1400, face: -1 }], ['w', 'a2', 1250], ['s', 'a2', 'That WAS the hover-bike, sir.']] });

F('c5_f_hover', { from: 'c5_hangar', title: 'Flooded Engine',
  text: 'Milo flooded the engine. The hover-bike hovered approximately zero centimetres. Sterling hovered over Milo for a while, mostly to make a point.',
  anim: [['j', 'milo', 520, 60, 0.5, GY - 80], ['a', 'milo', 'ride'], ['snd', 'engine'], ['t', 0.4], ['snd', 'error'], ['x', 'smoke', 460, 540, { n: 16, color: '#333' }],
    ['e', 'milo', 'worried'], ['s', 'milo', 'Come on, come on...'], ['w', 'agent', 640], ['s', 'agent', "You flooded it, genius."], ['set', 'milo', { soot: true }], ['a', 'milo', 'facepalm']] });

E('c5_e_rocket', { from: 'c5_hangar', flags: ['space'],
  ending: { title: 'Orbital Getaway', text: 'Low orbit. Low oxygen. High spirits. Milo spent three days in space, waved at a satellite, and splashed down somewhere very warm.' },
  anim: [['r', 'milo', 840], ['j', 'milo', 900, 220, 0.8, GY - 180], ['h', 'milo'], ['snd', 'pop'], ['s', 'agent', "He wouldn't."], ['S', 'milo', '(muffled) Three! Two! One!', 1.8], ['t', 1.8],
    ['p', 'rocket', { fire: true }], ['snd', 'boom'], ['shake', 16, 2], ['x', 'smoke', 900, 600, { n: 30 }], ['p', 'rocket', { y: -500 }, 1.6, 'in'], ['snd', 'rise'],
    ['s', 'agent', 'He would.']] });

E('c5_e_rita', { from: 'c5_hangar', flags: ['team_air'],
  ending: { title: 'Air Mail', text: 'Rita flew straight through Hangar B, snatched Milo off the floor, and was out the other side before Sterling finished his sentence. The Bureau would like its roof back.' },
  anim: [['hold', 'milo', '📱'], ['a', 'milo', 'hold'], ['s', 'milo', 'Rita? Hangar B. Bring wings.'], ['hold', 'milo', null], ['a', 'milo', 'idle'], ['snd', 'engine'],
    ['P', 'plane', { type: 'plane', x: -400, y: 260 }], ['p', 'plane', { x: 200, y: 360 }, 1.0, 'out'], ['snd', 'whoosh'], ['j', 'milo', 200, 80, 0.4, GY - 140], ['a', 'milo', 'hang'],
    ['||', [['p', 'plane', { x: 1600, y: 200 }, 1.2, 'in']], [['m', 'milo', { x: 1600, y: 340 }, 1.2, 'in']]], ['s', 'agent', 'I am going to need a much bigger budget.']] });

F('c5_f_locker', { from: 'c5_hangar', title: 'Occupied',
  text: 'Out of the 200 lockers in the complex, Milo picked the one with "STERLING" written on it. In big letters. At eye level.',
  anim: [['w', 'milo', 240], ['h', 'milo'], ['snd', 'clang'], ['t', 0.6], ['w', 'agent', 330], ['t', 0.4], ['s', 'agent', '...'], ['snd', 'clang'], ['p', 'locker', { open: true }],
    ['set', 'milo', { hidden: false, x: 240, expr: 'worried' }], ['s', 'agent', 'That is MY locker.'], ['s', 'milo', 'It\'s very nice. Lovely photos.']] });

F('c5_f_ext', { from: 'c5_hangar', title: 'Pressure Situation',
  text: 'Fire extinguishers are not vehicles. Milo learned this at speed, in a series of loops, ending in Agent Sterling\'s arms.',
  anim: [['w', 'milo', 340], ['p', 'ext', { hidden: true }], ['hold', 'milo', '🧯'], ['a', 'milo', 'ride'], ['s', 'milo', 'Trust me, I saw this in a movie.'], ['snd', 'whoosh'],
    ['x', 'smoke', 340, 500, { n: 20, color: '#eee' }], ['m', 'milo', { x: 700, y: 300, rot: 3 }, 0.6], ['m', 'milo', { x: 300, y: 200, rot: 6 }, 0.6], ['x', 'smoke', 400, 300, { color: '#eee' }],
    ['m', 'milo', { x: 900, y: 400, rot: 9 }, 0.6], ['m', 'milo', { x: 1130, y: GY, rot: 12.57 }, 0.5], ['hold', 'milo', null], ['a', 'milo', 'dizzy'], ['e', 'milo', 'dizzy'],
    ['a', 'agent', 'hold'], ['s', 'agent', 'Gotcha.']] });
