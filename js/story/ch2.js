'use strict';
Story.chapter(2, { thumb: 'museum_ext', title: 'Stealing the Diamond', start: 'c2_ext', music: 'heist', amb: 'night', steps: 2,
  blurb: 'The Glimmerheart Diamond: 40 guards, 300 lasers, one extremely shiny rock.' });

D('c2_ext', {
  step: 1, bg: 'museum_ext',
  cast: { milo: { look: 'milo', x: -60 } },
  props: { banner: { type: 'sign', x: 640, y: 450, w: 300, h: 44, text: '✦ THE GLIMMERHEART DIAMOND ✦', size: 18, color: '#3a2f6a', tcolor: '#ffe680' },
    sign: { type: 'sign', x: 790, y: 560, w: 110, h: 40, text: 'CLOSED', color: '#c0392b', tcolor: '#fff' } },
  intro: [['w', 'milo', 420], ['f', 'milo', 1], ['s', 'milo', 'The Glimmerheart Diamond. Worth more than this entire city block.'],
    ['e', 'milo', 'smug'], ['s', 'milo', "Let's do a little window shopping."]],
  text: 'The Pemberton Museum. 40 guards, 300 lasers, one extremely shiny rock. How does Milo get in?',
  choices: [
    { label: 'Skylight Rope', icon: '🪢', to: 'c2_s_sky', tag: 'Stealth' },
    { label: 'Wrecking Ball', icon: '🏗️', to: 'c2_s_ball', tag: 'Brute force' },
    { label: 'Shrink Ray', icon: '🔫', to: 'c2_s_shrink', tag: 'Gadget' },
    { label: 'Buy a Ticket', icon: '🎟️', to: 'c2_f_ticket' },
    { label: 'Balloons', icon: '🎈', to: 'c2_f_balloon' },
    { label: 'Pogo Stick', icon: '🦘', to: 'c2_f_pogo' },
  ],
});

S('c2_s_sky', { from: 'c2_ext', next: 'c2_lasers',
  anim: [['hold', 'milo', 'hook'], ['a', 'milo', 'throw'], ['snd', 'whoosh'], ['t', 0.4], ['hold', 'milo', null], ['P', 'rope', { type: 'rope', x: 600, y: GY, len: 510 }],
    ['snd', 'clang'], ['w', 'milo', 600], ['a', 'milo', 'climb'], ['m', 'milo', { y: 160 }, 1.6, 'linear'], ['j', 'milo', 640, 40, 0.4, 90], ['a', 'milo', 'sneak'],
    ['s', 'milo', "Skylight. Unlocked. Honestly, who designs these places?"], ['snd', 'pop'], ['a', 'milo', 'jump'], ['m', 'milo', { y: 120, scale: 0.6 }, 0.3], ['h', 'milo'], ['t', 0.4]] });

S('c2_s_ball', { from: 'c2_ext', next: 'c2_guards',
  anim: [['P', 'ball', { type: 'wball', x: -300, y: 470, rot: 0 }], ['s', 'milo', 'Front door it is. The LOUD front door.'], ['snd', 'whoosh'],
    ['p', 'ball', { x: 640 }, 0.7, 'in'], ['snd', 'boom'], ['x', 'debris', 640, 470, { n: 40, color: '#ddd6c4' }], ['x', 'dust', 640, 560, { n: 30 }], ['shake', 20, 0.6],
    ['P', 'gap', { type: 'hole', x: 640, y: GY, w: 220, h: 200 }], ['p', 'ball', { x: -300 }, 0.6, 'out'], ['snd', 'alarm'], ['e', 'milo', 'grin'],
    ['s', 'milo', 'Knock knock.'], ['r', 'milo', 640], ['h', 'milo'], ['t', 0.4]] });

S('c2_s_shrink', { from: 'c2_ext', next: 'c2_tiny',
  anim: [['hold', 'milo', 'ray'], ['a', 'milo', 'hold'], ['s', 'milo', 'The Shrinkotron 3000. Bought it online. Zero reviews.'], ['f', 'milo', -1],
    ['a', 'milo', 'facepalm'], ['snd', 'zap'], ['flash', '#b8f2ff', 0.3], ['x', 'spark', 420, 450], ['m', 'milo', { scale: 0.2 }, 0.5, 'back'], ['hold', 'milo', null],
    ['a', 'milo', 'cheer'], ['S', 'milo', '(tiny voice) It works!', 1.5], ['t', 1], ['f', 'milo', 1], ['r', 'milo', 610, 1.5], ['h', 'milo'], ['t', 0.4]] });

F('c2_f_ticket', { from: 'c2_ext', title: 'Opening Hours',
  text: 'The museum opens at 9am. So do the police, who were very excited to see the face from their WANTED poster at the front of the queue.',
  anim: [['w', 'milo', 700], ['s', 'milo', 'One adult, please.'], ['s', 'milo', '...Closed? Fine. I can wait.'], ['a', 'milo', 'sit'], ['t', 0.5], ['e', 'milo', 'sleep'], ['x', 'zzz', 720, 470],
    ['cap', '8 HOURS LATER', 1.6], ['P', 'poster', { type: 'poster', x: 900, y: 560, title: 'WANTED', sub: 'Milo Quickstep', tuft: true }], ['p', 'sign', { text: 'OPEN', color: '#2e8b57' }],
    ['A', 'guard', { look: 'guard', x: 640, face: 1 }], ['e', 'milo', 'n'], ['a', 'milo', 'idle'], ['s', 'guard', 'Welcome to the museum! Oh hey—'],
    ['f', 'guard', 1], ['t', 0.6], ['f', 'guard', -1], ['e', 'guard', 'shock'], ['s', 'guard', "You're on the poster!"], ['e', 'milo', 'shock'], ['snd', 'alarm']] });

F('c2_f_balloon', { from: 'c2_ext', title: 'Lighter Than Air',
  text: 'Milo successfully reached the roof. And the clouds. And, eventually, a very confused weather station in the next country.',
  anim: [['P', 'bal', { type: 'balloons', x: 440, y: 450, n: 5 }], ['hold', 'milo', '🎈'], ['a', 'milo', 'holdup'], ['s', 'milo', 'Up to the skylight, nice and gentle.'],
    ['snd', 'rise'], ['||', [['m', 'milo', { y: 300 }, 2.0, 'in']], [['p', 'bal', { y: 150 }, 2.0, 'in']]], ['a', 'milo', 'hang'], ['e', 'milo', 'worried'],
    ['s', 'milo', 'Okay. Stop. Down please.'], ['||', [['m', 'milo', { y: -100 }, 1.8, 'in']], [['p', 'bal', { y: -250 }, 1.8, 'in']]],
    ['S', 'milo', 'How do I go DOWN?!', 1.5], ['t', 1.3]] });

F('c2_f_pogo', { from: 'c2_ext', title: 'Boing',
  text: 'Each bounce was higher than the last. This is not how physics works, but it is exactly how cartoons work.',
  anim: [['hold', 'milo', 'pogo'], ['s', 'milo', 'Maximum bounce. Over the wall, through the skylight.'],
    ['j', 'milo', 480, 60, 0.4], ['snd', 'boing'], ['j', 'milo', 520, 140, 0.55], ['snd', 'boing'], ['j', 'milo', 560, 280, 0.7], ['snd', 'boing'],
    ['e', 'milo', 'shock'], ['j', 'milo', 600, 520, 0.9], ['snd', 'boing'], ['a', 'milo', 'flail'], ['m', 'milo', { y: -200 }, 0.5, 'out'], ['t', 0.6],
    ['hold', 'milo', null], ['set', 'milo', { x: 900 }], ['m', 'milo', { y: GY, rot: 1.57 }, 0.6, 'in'], ['snd', 'crash'], ['shake', 14, 0.4], ['a', 'milo', 'lie'],
    ['x', 'dust', 900, 580, { n: 20 }], ['x', 'stars', 980, 570], ['t', 0.6], ['S', 'milo', '...boing.', 1.4], ['t', 1.2]] });

// ---- Stealth: laser room
D('c2_lasers', {
  step: 2, bg: 'gallery',
  cast: { milo: { look: 'milo', x: 260, y: 0, anim: 'hang' } },
  props: {
    rope: { type: 'rope', x: 262, y: GY, len: 700 },
    lasers: { type: 'lasers', y: 0, x: 0, beams: [[420, 420, 920, 380], [420, 520, 920, 560], [460, 300, 880, 600], [460, 600, 880, 300], [520, 470, 860, 470]] },
    ped: { type: 'pedestal', x: 1060 },
  },
  intro: [['m', 'milo', { y: GY }, 1.5, 'out'], ['a', 'milo', 'idle'], ['s', 'milo', "Lasers. Of course it's lasers."], ['f', 'milo', 1]],
  text: 'The Glimmerheart sits behind a criss-cross of security lasers. Touch one and every alarm in the city goes off.',
  choices: [
    { label: 'Dance Through', icon: '💃', to: 'c2_e_dance' },
    { label: 'Mirror Trick', icon: '🪞', to: 'c2_f_mirror' },
    { label: 'Unplug It', icon: '🔌', to: 'c2_f_unplug' },
    { label: 'Hold Breath & Sprint', icon: '💨', to: 'c2_f_sprint' },
  ],
});

E('c2_e_dance', { from: 'c2_lasers', flags: ['diamond', 'style_stealth'],
  ending: { title: 'Ghost of the Gallery', text: 'Not a single beam touched. The guards found an empty pedestal and a small note: "Thanks for the dance." Milo is now a smooth operator. Literally.' },
  anim: [['e', 'milo', 'smug'], ['s', 'milo', 'Music, maestro.'], ['snd', 'whistle'], ['x', 'notes', 300, 420], ['a', 'milo', 'dance'], ['t', 0.8],
    ['j', 'milo', 470, 90, 0.5], ['a', 'milo', 'crouch'], ['m', 'milo', { x: 560 }, 0.4], ['j', 'milo', 650, 160, 0.6], ['m', 'milo', { rot: 6.28 }, 0.01],
    ['a', 'milo', 'dance'], ['m', 'milo', { x: 720 }, 0.5], ['a', 'milo', 'sneak'], ['m', 'milo', { x: 800 }, 0.4], ['j', 'milo', 940, 130, 0.6],
    ['a', 'milo', 'idle'], ['w', 'milo', 1010], ['a', 'milo', 'holdup'], ['p', 'ped', { gem: false }], ['hold', 'milo', '💎'], ['snd', 'chime'], ['e', 'milo', 'grin'],
    ['a', 'milo', 'bow'], ['s', 'milo', 'Thank you, thank you. No autographs.'], ['t', 0.4]] });

F('c2_f_mirror', { from: 'c2_lasers', title: 'Angle of Embarrassment',
  text: 'Angle of incidence equals angle of reflection. Milo slept through that physics lesson, and now his hair is on fire.',
  anim: [['hold', 'milo', '🪞'], ['a', 'milo', 'hold'], ['w', 'milo', 380], ['s', 'milo', 'Simple physics. Bounce the beam away...'], ['snd', 'laser'],
    ['P', 'b1', { type: 'beam', x: 420, y: 470, dx: -40, dy: -110, w: 6, color: '#ff2a2a' }], ['t', 0.3], ['e', 'milo', 'shock'], ['snd', 'zap'],
    ['x', 'fire', 360, 400, { n: 18 }], ['x', 'smoke', 360, 400], ['p', 'b1', { hidden: true }], ['hold', 'milo', null], ['a', 'milo', 'flail'],
    ['set', 'milo', { soot: true }], ['snd', 'alarm'], ['r', 'milo', 160], ['r', 'milo', 360], ['r', 'milo', 160], ['a', 'milo', 'dizzy'], ['e', 'milo', 'dizzy'],
    ['s', 'milo', 'Why is it always the hair?']] });

F('c2_f_unplug', { from: 'c2_lasers', title: 'Wrong Plug',
  text: 'Milo unplugged the lights. The lasers run on a completely separate system. The velvet ropes, however, run on revenge.',
  anim: [['w', 'milo', 160], ['f', 'milo', -1], ['a', 'milo', 'crouch'], ['s', 'milo', 'Every security system has a plug. Aaaand...'], ['snd', 'pop'],
    ['dark', 0.92, 0.2], ['s', 'milo', '...the lasers are still on. Great. And now I can\'t see my feet.'], ['snd', 'crash'], ['shake', 6, 0.3], ['S', 'milo', 'Ow.', 0.8], ['t', 0.7],
    ['snd', 'crash'], ['S', 'milo', 'OW. Who puts a bench there?!', 1.4], ['t', 1.2], ['snd', 'zap'], ['snd', 'alarm'],
    ['A', 'guard', { look: 'guard', x: 1100, face: -1, hold: '🔦' }], ['set', 'milo', { x: 500, rot: 1.57, anim: 'lie' }], ['dark', 0, 0.3],
    ['s', 'guard', "Tangled in a velvet rope. That's a new one."]] });

F('c2_f_sprint', { from: 'c2_lasers', title: 'Speed Is Not a Strategy',
  text: 'Lasers travel at the speed of light. Milo travels at the speed of Milo. The maths did not work out.',
  anim: [['s', 'milo', "If I'm fast enough, they can't see me."], ['e', 'milo', 'angry'], ['snd', 'whoosh'], ['r', 'milo', 620, 0.5], ['snd', 'zap'], ['snd', 'alarm'],
    ['flash', '#f33', 0.3], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['P', 'cage', { type: 'cage', x: 620, y: -200 }], ['p', 'cage', { y: GY }, 0.35, 'bounce'],
    ['snd', 'clang'], ['shake', 10, 0.3], ['t', 0.5], ['a', 'milo', 'facepalm'], ['s', 'milo', 'In my defence, I was VERY fast.']] });

// ---- Brute force: guards rush in
D('c2_guards', {
  step: 2, bg: 'gallery', music: 'action',
  cast: { milo: { look: 'milo', x: 300 }, g1: { look: 'guard', x: 1400, face: -1 }, g2: { look: 'guard', x: 1500, face: -1, scale: 1.1 } },
  props: { ped: { type: 'pedestal', x: 1060 }, statue: { type: 'sign', x: 520, y: GY, w: 90, h: 40, text: '', color: '#d8d0c0' }, wax: { type: 'sign', x: 760, y: GY, w: 110, h: 30, text: '⚠ WET FLOOR', size: 13, color: '#ffde3a' } },
  intro: [['snd', 'alarm'], ['x', 'dust', 200, 560], ['r', 'milo', 300, 0.3], ['||', [['r', 'g1', 880]], [['r', 'g2', 1000]]],
    ['s', 'g1', 'FREEZE!'], ['s', 'milo', "Hi! I'm here about the diamond?"]],
  text: 'Alarms blaring. Two guards between Milo and the Glimmerheart. Subtlety has left the building.',
  choices: [
    { label: 'Fight!', icon: '🥋', to: 'c2_e_brawl', fail: 'c2_f_brawl', act: { type: 'qte', keys: ['ArrowRight', 'ArrowUp', 'ArrowRight', 'Space'], time: 3.2, prompt: 'Combo time! Hit the keys in order!' } },
    { label: 'Pose as Statue', icon: '🗿', to: 'c2_f_statue' },
    { label: 'Throw a Decoy', icon: '💎', to: 'c2_e_decoy' },
    { label: 'Run For It', icon: '🏃', to: 'c2_f_run' },
  ],
});

E('c2_e_brawl', { from: 'c2_guards', flags: ['diamond', 'style_brute'],
  ending: { title: 'Bull in a Gallery', text: 'Two guards, one combo, zero broken paintings (one broken vase, but it was ugly). Milo leaves with the diamond and a new respect for cardio.' },
  anim: [['r', 'milo', 800], ['a', 'milo', 'punch'], ['snd', 'punch'], ['x', 'text', 860, 380, { text: 'POW!' }], ['a', 'g1', 'flail'], ['m', 'g1', { x: 1250, rot: 1.57 }, 0.5, 'out'],
    ['a', 'g1', 'lie'], ['snd', 'crash'], ['a', 'milo', 'kick'], ['snd', 'punch'], ['x', 'text', 960, 380, { text: 'WHAM!' }], ['a', 'g2', 'flail'],
    ['m', 'g2', { x: 1220, y: GY - 100, rot: -6 }, 0.5], ['m', 'g2', { y: GY, rot: -1.57 }, 0.3], ['a', 'g2', 'lie'], ['x', 'stars', 1150, 560], ['snd', 'crash'],
    ['a', 'milo', 'idle'], ['w', 'milo', 1010], ['a', 'milo', 'holdup'], ['p', 'ped', { gem: false }], ['hold', 'milo', '💎'], ['snd', 'chime'],
    ['a', 'milo', 'flex'], ['e', 'milo', 'grin'], ['s', 'milo', 'Tell your boss I said hi.']] });

F('c2_f_brawl', { from: 'c2_guards', title: 'Dog Pile',
  text: 'Milo had the moves. He just had them in the wrong order. Six more guards arrived to help with the hugging.',
  anim: [['r', 'milo', 800], ['a', 'milo', 'punch'], ['snd', 'punch'], ['t', 0.3], ['a', 'milo', 'idle'], ['e', 'milo', 'worried'], ['s', 'g1', 'Was that... supposed to hurt?'],
    ['A', 'g3', { look: 'guard', x: 1400, face: -1 }], ['A', 'g4', { look: 'guard', x: -100 }], ['||', [['r', 'g3', 840]], [['r', 'g4', 760]]],
    ['x', 'dust', 800, 560, { n: 40 }], ['h', 'milo'], ['snd', 'punch'], ['shake', 10, 0.8], ['x', 'text', 800, 380, { text: 'DOG PILE!' }], ['t', 1.2],
    ['S', 'g2', 'Got him!', 1.2], ['t', 1]] });

F('c2_f_statue', { from: 'c2_guards', title: 'Bless You',
  text: 'Milo held perfectly still for 47 seconds, which is a personal record. The museum has never had a statue with allergies.',
  anim: [['j', 'milo', 520, 60, 0.5, GY - 40], ['a', 'milo', 'thinker'], ['t', 0.4], ['||', [['w', 'g1', 600]], [['w', 'g2', 700]]], ['s', 'g1', 'Where did he go?'],
    ['s', 'g2', 'Was that statue always there?'], ['s', 'g1', '"The Thinker With A Scarf". Yeah, it\'s a classic.'], ['t', 0.6], ['e', 'milo', 'worried'],
    ['x', 'dust', 540, 440, { n: 6 }], ['snd', 'sneeze'], ['t', 0.4], ['e', 'milo', 'shock'], ['a', 'milo', 'shock'], ['x', 'text', 540, 340, { text: 'ACHOO!' }],
    ['shake', 6, 0.3], ['t', 0.4], ['s', 'g2', '...Bless you.'], ['s', 'milo', 'Thank you.'], ['e', 'g1', 'angry'], ['s', 'g1', 'GET HIM.']] });

E('c2_e_decoy', { from: 'c2_guards', flags: ['diamond', 'decoy'],
  ending: { title: 'The Old Switcheroo', text: 'Milo always carries a fake diamond. You never know. The guards are still arguing over who gets to hand it in. Milo kept a spare decoy — it might come in handy someday.' },
  anim: [['hold', 'milo', '💎'], ['a', 'milo', 'holdup'], ['s', 'milo', 'Looking for THIS?'], ['e', 'g1', 'shock'], ['e', 'g2', 'shock'], ['a', 'milo', 'throw'],
    ['hold', 'milo', null], ['snd', 'whoosh'], ['P', 'fake', { type: 'gem', x: 300, y: 380, size: 20 }], ['p', 'fake', { x: 80, y: GY }, 0.6, 'out'],
    ['||', [['r', 'g1', 90]], [['r', 'g2', 120]]], ['x', 'dust', 100, 560, { n: 30 }], ['snd', 'punch'], ['shake', 6, 0.4], ['a', 'g1', 'punch'], ['a', 'g2', 'punch'],
    ['S', 'g1', "It's mine!", 1.5], ['S', 'g2', 'I touched it first!', 1.5], ['w', 'milo', 1010], ['a', 'milo', 'holdup'], ['p', 'ped', { gem: false }], ['hold', 'milo', '💎'],
    ['snd', 'chime'], ['e', 'milo', 'smug'], ['s', 'milo', 'Works every time.']] });

F('c2_f_run', { from: 'c2_guards', title: 'Freshly Waxed',
  text: 'The janitor had waxed the floor that evening. He also put up a sign. Milo saw the sign. Milo ran anyway.',
  anim: [['e', 'milo', 'angry'], ['r', 'milo', 700, 0.6], ['snd', 'slide'], ['e', 'milo', 'shock'], ['a', 'milo', 'flail'], ['m', 'milo', { x: 870, rot: -0.6 }, 0.6, 'out'],
    ['a', 'g1', 'hold'], ['m', 'milo', { x: 860, rot: 0 }, 0.2], ['a', 'milo', 'scared'], ['s', 'g1', "Gotcha. Didn't you see the sign?"], ['s', 'milo', "I thought it was a suggestion."]] });

// ---- Gadget: tiny Milo
D('c2_tiny', {
  step: 2, bg: 'gallery',
  cast: { milo: { look: 'milo', x: 160, scale: 0.2 } },
  props: { ped: { type: 'pedestal', x: 1060, glass: true }, bench: { type: 'bench', x: 560 }, mouse: { type: 'mouse', x: 330, face: -1 } },
  intro: [['w', 'milo', 240, 1.2], ['S', 'milo', 'Everything is SO big.', 1.6], ['t', 1.4], ['p', 'mouse', { face: 1 }], ['snd', 'squeak'], ['S', 'milo', 'Hello there, big fella.', 1.6], ['t', 1.4]],
  text: 'Milo is two inches tall. The pedestal is a mountain. There is a mouse. The mouse is looking at him.',
  choices: [
    { label: 'Ride the Mouse', icon: '🐭', to: 'c2_e_mouse' },
    { label: 'Grow Back Now', icon: '📈', to: 'c2_f_grow' },
    { label: 'Climb the Pedestal', icon: '🧗', to: 'c2_f_climb' },
  ],
});

E('c2_e_mouse', { from: 'c2_tiny', flags: ['diamond', 'style_gadget'],
  ending: { title: 'Small-Time Crook', text: 'Milo rode a mouse named Gerald to the top of the pedestal and returned to full size with the diamond in hand. Gerald got a lifetime supply of cheese.' },
  anim: [['j', 'milo', 330, 30, 0.5, GY - 32], ['a', 'milo', 'ride'], ['S', 'milo', 'Giddy-up!', 1], ['snd', 'squeak'], ['p', 'mouse', { run: true }],
    ['||', [['m', 'milo', { x: 1000 }, 1.6, 'inOut']], [['p', 'mouse', { x: 1000 }, 1.6, 'inOut']]], ['p', 'mouse', { run: false }], ['j', 'milo', 1060, 180, 0.8, GY - 120],
    ['a', 'milo', 'idle'], ['hold', 'milo', 'ray'], ['snd', 'zap'], ['flash', '#b8f2ff', 0.3], ['m', 'milo', { scale: 1, y: GY, x: 960 }, 0.5, 'back'],
    ['hold', 'milo', '💎'], ['p', 'ped', { gem: false, glass: false }], ['snd', 'chime'], ['a', 'milo', 'cheer'], ['e', 'milo', 'grin'], ['s', 'milo', 'Gerald, you magnificent beast!'], ['snd', 'squeak']] });

F('c2_f_grow', { from: 'c2_tiny', title: 'Growing Pains',
  text: 'Note to self: check what you are standing under BEFORE returning to full size. The bench did not survive. Neither did Milo\'s dignity.',
  anim: [['w', 'milo', 560, 1.4], ['S', 'milo', 'Okay, back to normal size!', 1.4], ['t', 1.2], ['hold', 'milo', 'ray'], ['snd', 'zap'], ['flash', '#b8f2ff', 0.3],
    ['||', [['m', 'milo', { scale: 1 }, 0.5]], [['t', 0.25], ['p', 'bench', { y: GY - 170, rot: 0.2 }, 0.25]]], ['snd', 'crash'], ['shake', 10, 0.4],
    ['hold', 'milo', null], ['e', 'milo', 'dizzy'], ['a', 'milo', 'dizzy'], ['snd', 'alarm'], ['s', 'milo', 'I am wearing a bench.'], ['s', 'milo', 'I am stuck in a bench.']] });

F('c2_f_climb', { from: 'c2_tiny', title: 'Sticky Situation',
  text: 'Milo was halfway up when a guard stepped in some gum. Then on Milo. Then he walked home. Milo spent the night on the bottom of a size-11 shoe.',
  anim: [['w', 'milo', 1010, 2], ['a', 'milo', 'climb'], ['m', 'milo', { y: GY - 30 }, 1.2, 'linear'], ['S', 'milo', 'Nearly... there...', 1.3],
    ['A', 'guard', { look: 'guard', x: 1400, face: -1 }], ['w', 'guard', 1010], ['snd', 'punch'], ['x', 'text', 1010, 450, { text: 'SQUISH' }], ['h', 'milo'], ['t', 0.4],
    ['s', 'guard', 'Ugh. Did I step in gum?'], ['w', 'guard', -200], ['S', 'guard', '(tiny voice from shoe) Help...', 1.5], ['t', 0.4]] });
