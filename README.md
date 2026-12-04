# Milo Quickstep: The Getaway Collection

A comedic, branching, point-and-click stick-figure adventure with hybrid 2.5D presentation: 2D cartoon characters in layered, parallax, lit environments. It has six chapters, 103 choices, 61 unique failure scenes, 19 endings, 24 achievements (5 of them secret), and a finale shaped by what you chose earlier.

Every character, scene, line of dialogue, piece of art and sound effect is original. The art is drawn in code at runtime, and the music and sound effects are synthesized with the Web Audio API. There are no external assets and no dependencies.

## How to play

Open `index.html` in any modern desktop browser (Chrome, Edge, Firefox or Safari). It works straight from disk, with no server and no install.

| Action | Mouse | Keyboard |
|---|---|---|
| Pick a choice | Click a card | `1`–`9` |
| Skip an animation | **Skip ▸▸** button | `Space` / `Enter` |
| Pause / back | **❚❚** button | `Esc` |
| On a failure: retry / back to choices / watch again | Buttons | `R` / `C` / `W` |
| Challenges (combos, mashing, timing, keypad) | Click the on-screen buttons | Arrow keys, `Space`, digits |

## Chapters

1. **Escaping the Prison**: 18 choices and 12 failures. Four successful escape routes (Rita's truck, over the wall, the garbage truck, the disguise) all converge on **one** ending, whose cutscene adapts to the route you took.
2. **Stealing the Diamond**: stealth, brute-force or gadget routes, each with its own ending.
3. **Infiltrating the Airship**: deck or cargo-hold routes, a password dialogue and a confrontation on the bridge. You can recruit Rita here.
4. **Breaking the Bank**: a vault-cracking timing challenge and three getaways.
5. **Fleeing the Complex**: a reaction challenge, a camera-timing stealth section, a keypad logic puzzle and a hangar escape.
6. **The Final Mission**: the approach, showdown and ending options depend on flags earned in chapters 1–5. These are Rita, the Syndicate badge, your diamond-heist style, the decoy, being the city's hero, the rocket and captaining the airship. Five finales.

## 2.5D presentation

- **Layered environments**: every scene in `js/backgrounds.js` is painted into depth layers (sky 0.15, far 0.45, back wall 0.9, room 1.0, blurred foreground 1.3). The renderer offsets each layer by the camera position × (1 − depth), so near things slide past far things. Props can take a `depth` too (wall-mounted items use 0.9).
- **Camera**: an establishing dolly-out when each scene opens, Milo-tracking push-ins during cutscenes, framing on whoever is speaking, and a slow drift on the title screen (`directCamera` in `js/game.js`). Timelines can still take over with the `cam` op.
- **Lighting** (`BG.light` + `lightPass` in `js/render.js`): window light shafts with dust motes, swinging bulbs, flickering fluorescent tubes, monitor glow, ground fog, smoke, sun rays, blinking beacons, red alarm lighting (triggered by alarm/siren sounds), screen-space colour grade and vignette.
- **Characters**: projected floor shadows that follow each scene's key light, idle personalities per character, held items, and name-tagged speech bubbles that type out in time with the dialogue.

## Saving

Progress saves automatically to `localStorage` and is still there after you close and reopen the game. It stores:

- your current checkpoint
- unlocked and completed chapters
- endings and failures discovered
- per-choice results
- story flags
- achievements
- statistics
- settings

In **Settings** you can export your save as a code, import one, or reset your progress.

## Project layout

```
index.html            entry point
css/style.css         UI styling
js/util.js            maths + hand-drawn line helpers
js/audio.js           synthesized music, sound effects and ambience
js/stickman.js        procedural skeletal stick figures (poses, faces, outfits, held items)
js/props.js           scene props
js/backgrounds.js     cached hand-drawn backgrounds
js/timeline.js        animation timeline compiler/evaluator
js/render.js          scene renderer, particles, speech bubbles, transitions
js/save.js            persistent save data
js/story/*.js         story graph: registry + one file per chapter
js/achievements.js    achievement definitions
js/ui.js              menus, choice cards, result cards, challenges, toasts
js/game.js            scene manager and branching logic
js/main.js            boot, input and main loop
tools/validate.js     story-graph self-check (node tools/validate.js)
tools/playtest.js     automated browser playthrough (node tools/playtest.js [--shots])
```

### Adding content

Scenes are data. A decision node lists its cast, props, an intro timeline and its choices. An outcome node (`F` for failure, `S` for success, `E` for ending) inherits the scene from its `from` decision and adds its own animation, for example:

```js
F('c1_f_spoon', { from: 'c1_cell', title: 'Spoon-Fed Patience', text: '...',
  anim: [['hold','milo','🥄'], ['w','milo',150], ['a','milo','dig'], ['snd','scrape'], ['cap','6 HOURS LATER']] });
```

The timeline ops are documented at the top of `js/timeline.js`. After editing, run `node tools/validate.js`.
