'use strict';
const Achievements = (() => {
  const cnt = o => Object.keys(o || {}).filter(id => Story.nodes[id]).length; // ignore ids from older save versions
  const allFails = () => Story.all().filter(n => n.kind === 'fail').length;
  const allEnds = () => Story.all().filter(n => n.kind === 'ending').length;
  const chEnds = ch => Story.inCh(ch, 'ending');
  const LIST = [
    { id: 'first_fail', icon: '💥', name: 'Oops', desc: 'Fail for the very first time.', check: d => d.stats.fails >= 1 },
    { id: 'fail10', icon: '🤕', name: 'Professional Faceplanter', desc: 'Discover 10 different failures.', check: d => cnt(d.failures) >= 10 },
    { id: 'fail30', icon: '🚑', name: 'Disaster Enthusiast', desc: 'Discover 30 different failures.', check: d => cnt(d.failures) >= 30 },
    { id: 'fail_all', icon: '🏆', name: 'Connoisseur of Catastrophe', desc: 'Discover every single failure.', check: d => cnt(d.failures) >= allFails() },
    { id: 'ch1', icon: '🔓', name: 'Jailbird No More', desc: 'Escape the prison.', check: d => !!d.completed[1] },
    { id: 'ch2', icon: '💎', name: 'Shiny!', desc: 'Steal the Glimmerheart Diamond.', check: d => !!d.completed[2] },
    { id: 'ch3', icon: '🎈', name: 'Sky Pirate', desc: 'Survive the Gilded Gull.', check: d => !!d.completed[3] },
    { id: 'ch4', icon: '💰', name: 'Withdrawal Complete', desc: 'Break the bank.', check: d => !!d.completed[4] },
    { id: 'ch5', icon: '🏃', name: 'Off the Grid', desc: 'Flee the Bureau complex.', check: d => !!d.completed[5] },
    { id: 'ch6', icon: '🎆', name: 'Happily Ever Heist', desc: 'Finish the final mission.', check: d => !!d.completed[6] },
    { id: 'rita', icon: '🔧', name: 'Better Together', desc: 'Team up with Rita Volt.', check: d => !!d.flags.rita },
    { id: 'styles', icon: '🎭', name: 'Jack of All Trades', desc: 'Steal the diamond with stealth, force AND gadgets.', check: d => d.flags.style_stealth && d.flags.style_brute && d.flags.style_gadget },
    { id: 'qte', icon: '⚡', name: 'Reflexes of a Cat', desc: 'Win a reaction challenge.', check: d => d.stats.qteWins >= 1 },
    { id: 'code_first', icon: '🔢', name: 'Thanks, Steve', desc: 'Open Blast Door 7 on the first try.', check: () => false },
    { id: 'retry20', icon: '🔁', name: 'Never Give Up', desc: 'Retry 20 times.', check: d => d.stats.retries >= 20 },
    { id: 'speed', icon: '⏱️', name: 'Speedrunner', desc: 'Finish a chapter in under 45 seconds.', check: () => false },
    { id: 'end10', icon: '📖', name: 'Choose Your Own Misadventure', desc: 'Discover 10 endings.', check: d => cnt(d.endings) >= 10 },
    { id: 'end_all', icon: '👑', name: 'Completionist', desc: 'Discover every ending in the game.', check: d => cnt(d.endings) >= allEnds() },
    { id: 'finales', icon: '🌌', name: 'Every Possible Future', desc: 'See all five finales.', check: d => chEnds(6).every(n => d.endings[n.id]) },
    // secret achievements: hidden until unlocked
    { id: 'spoon', icon: '🥄', name: 'Spoon Destiny', desc: 'Choose the spoon three times. It will work eventually. (It won\'t.)', secret: true, check: d => d.stats.spoon >= 3 },
    { id: 'moon', icon: '🌝', name: 'Moonshot', desc: 'Press the button that says DO NOT PRESS.', secret: true, check: d => !!d.failures.c6_f_moon },
    { id: 'bees', icon: '🐝', name: 'Not the Bees', desc: 'Release the Bureau\'s security bees.', secret: true, check: d => !!d.failures.c5_f_code },
    { id: 'job', icon: '☕', name: 'Honest Living', desc: 'Get an actual job.', secret: true, check: d => !!d.failures.c4_f_job },
    { id: 'poke', icon: '👉', name: 'Stop Poking Me', desc: 'Poke Milo on the title screen 10 times.', secret: true, check: d => d.stats.poke >= 10 },
  ];
  function unlock(id) {
    const d = Save.d; if (d.achievements[id]) return;
    const a = LIST.find(x => x.id === id); if (!a) return;
    d.achievements[id] = Date.now(); Save.write();
    UI.toast(a.icon, 'Achievement unlocked', a.name); Sound.play('chime');
  }
  function check() { const d = Save.d; for (const a of LIST) if (!d.achievements[a.id] && a.check(d)) unlock(a.id); }
  return { LIST, check, unlock };
})();
