# Ball Escape Studio

**Make satisfying ball-physics shorts in your browser.** Describe a scene in a small JSON file, preview it live with sound, tweak it with sliders, and export a frame-perfect 1080×1920 60 fps MP4 ready for TikTok, Reels, or Shorts.

<p align="center">
  <img src="docs/ring-escape.jpg" width="190" alt="A lime marble facing five nested ivory and mint rings">
  <img src="docs/nested-rings.jpg" width="190" alt="A marble boring through concentric segmented shells">
  <img src="docs/country-battle.jpg" width="190" alt="Named national teams competing inside a circular arena">
  <img src="docs/plinko.jpg" width="190" alt="A Plinko board with balls piled in nine bins, each with a count">
</p>
<p align="center">
  <img src="docs/multiply.jpg" width="190" alt="A growing crowd of colored marbles on the way to 128">
  <img src="docs/hexagon-escape.jpg" width="190" alt="A ball inside a spinning hexagon with a narrow exit">
  <img src="docs/paint-the-ring.jpg" width="190" alt="Coral, aqua and gold brush tracks filling a circular board">
  <img src="docs/ball-race.jpg" width="190" alt="Four color-labeled contenders racing for a single exit">
</p>

Every run is **deterministic**: the same scene and seed always produce exactly the same video, bounce for bounce. That makes it possible to search hundreds of seeds in seconds for the one with the most dramatic ending, then export exactly that run.

## Features

- **211 formats out of the box**, grouped by family in the scene browser. They range from the classics (ring escape, nested rings, multiply, battles, Plinko) to destruction (ring breaker, brick breaker, 45-hit rings), teams (Pong wars territory, rock-paper-scissors, infection, absorb), forces (black holes, vortex drains, portals, orbits) and surreal twists (meowing escapes, gaps that jump, a triangle that becomes a circle, clone trails, merge jars). There are chaos videos too (double pendulums, pendulum waves, butterfly-effect twins, string art) and satisfying ones (picture reveals, rainbow sand, marble races, 100 rings). Then there are the unnerving ones: a ball falling through 1,000 or 2,000 rings with the camera locked on it, and horror formats where something follows the ball in the dark. The newest 57 borrow the vibe of movies, games, music and the internet: a space station spinning out of control under a pipe organ, a boss fight, a buzzer beater, red light green light, a nature documentary, a lo-fi rainy night, a heist, a maze with a minotaur, and a cat's 3 a.m. zoomies. The 45 after them are new games: musical chairs, king of the hill, freeze tag, curling, a pool break, roulette, a lottery draw, Maxwell's demon, a frost fractal, the floor is lava and a checkout line that never moves, and 40 new moods on top of them. Each one is just a scene file.
- **V2 building blocks:**
  - **Containers:** breakable rings (segments or hit points).
  - **Solids:** numbered bricks, spinning paddles and blades, bumpers, deadly walls.
  - **Fields:** portals, and forces (attract, repel, vortex, wind; black holes swallow).
  - **Spawning and boards:** emitters, territory boards, kill and finish zones.
  - **Teams:** conversion rules, merge levels, absorb, split, clones.
  - **Weapons:** kinds that power up per hit (sword, dagger, spear, hammer, scythe, bow with arrows, unarmed).
  - **Chaos:** exact double pendulums, ghost copies for butterfly-effect videos.
- **Looks and camera:**
  - **Themes:** neon, pastel, paper, retro, vaporwave, noir, blueprint, candy.
  - **Styles:** balls (glossy, 3D, glass, outline), rings (dashed, neon tube, rainbow, segments), trails (ribbon, comet, rainbow) and color modes (change per bounce, rainbow, heat).
  - **Decoration:** string art, backdrops (stars, grid, gradient, ripples) and post effects (bloom, vignette, grain, scanlines, color fringe, confetti).
  - **Camera:** follow, or zoom out ring by ring, plus screen shake.
  - **Time:** slow motion at the climax, a 3-2-1 countdown, and a `clock` to beat (red, ticking final stretch, "Time's up" at zero). Preview, export and sound share one timing plan, so they stay in sync.
- **More sound:**
  - **Instruments:** seven new ones (glass, chip, piano, kalimba, pop, synth, and a synthesized, in-tune meow).
  - **Event sounds:** breaks, portals, swallows, merges, captures and conversions each have their own.
  - **Climax impact:** a bass drop, cymbal swell or gong.
  - **Pitch modes:** notes can follow ball size, height or speed instead of the melody.
- **A scene browser.** 211 scenes don't fit a dropdown. The sidebar shows the current scene as a card with ‹ › (or `[` `]`) to flip through the list; `B`, `/` or `⌘K` opens the browser. Type to search titles, hooks, descriptions, tags, songs and modifiers; arrow keys pick and the picked card plays live; `Enter` opens it. Filter by Favorites (★ on any card), Recent, New, a family or a tag, sort by family, newest, A–Z or length, and switch between cards and a compact list. 🎲 opens a random scene from the list.
- **Atmosphere and story.** Weather and skylines behind the playfield (`rain`, `snow` or petals, rising `embers`, a striped synthwave `sun`, falling `matrix` code, `bokeh` city lights), drones for a mood (`organ`, `rain`, `wind`, record-crackle `vinyl`), timed `captions` that type themselves out like subtitles or a narrator ("Day 212. I talk to the ball now."), and ten more palettes (matrix, bubblegum, cyberpunk, western, meadow, blood, abyss, autumn, festive, aurora).
- **Game rules.** The pieces playground games and sports need:
  - **Moving walls and zones:** any wall, peg, brick, spinner, zone or force can `move` along a path (`sine`, `pingpong`, `saw`, `once`, `ease`, or an elevator that `stops` at each floor). Moving walls push the balls they meet, so they make sliding doors, pistons, crushers, a keeper, a rising flood of lava (a moving `kill` zone) or a wandering black hole.
  - **Score:** zones award `points` on entry or `perSecond` while a ball stays inside (king of the hill), a `score` action and `world.score()` add more, and `overlay.counter: "score"` shows a top-three leaderboard or the team totals. `endOn: "score"` crowns the first to `duration.target`, or the leader at the buzzer. The Director treats a late lead change on points as drama.
  - **Lives:** a ball with `lives` comes back at its spawn point when it's knocked out, drained or falls off the board, with its hearts shown above it.
  - **Event captions:** `{ "on": "respawn", "text": "{label} is down to {n}…" }` types a caption when something happens (an escape, a break, a catch, a score, every third escape) instead of at a fixed time, so captions follow the run when the seed changes.
  - **Zone looks:** tinted areas, dashed outlines (chairs, pads), a flood with a wavy surface, or a dartboard target, round or square.
- **Quick settings.** Every scene comes with about five ready-made variations on the Tune tab, each with a run the Director picked, so any of them makes a good video. They range from a buzzer-beater, a race between named balls, a new palette and a lo-fi, arcade, ASMR or hype edit to a song swap or a physics twist. Each card shows a thumbnail and the Director's verdict on its run. Press `1`–`9` to flip between them, then **Export all** to queue the whole set. Quick settings live in `quick/<scene>.json` and never touch the scene file.
- **Make it weird.** One click gives any scene a weird *vibe*, an unsaved change built from a look, a sound and a twist that belong together. Click again to re-roll, or shift-click to stack another vibe. The vibes come from the internet aesthetics that do unease best:
  - **Analog horror:** a 3 a.m. camcorder tape, mains hum, and glitches that snap on and off.
  - **Dreamcore:** slowed + reverb, soft haze, pastel.
  - **Weirdcore:** eyes, out-of-place sentences, mirrored arenas.
  - **Glitch:** the frame tears on every big moment, over a stuttering sample.
  - **Cosmic dread:** an endless falling tone, tunnel vision, and the ring falling away.
  - **The backrooms:** yellow wallpaper, fluorescent buzz, breathing walls.
  - **Brainrot:** the classic stack of meowing, splitting, rainbow and shake.
  - **It follows:** lights out, a heartbeat, and something that follows the ball. It's either a stalker that drifts in through the walls, or the ball's own shadow retracing its path.
  - **Liminal:** the frame repeating inside itself, a worn music box, a camera that's never level, a clock that lies.
- **Thousands of rings.** The `strata` prefab lays out up to 20,000 rings in strata whose gaps line up into shafts, so a ball drops through dozens or hundreds at once. A `chase` camera locks onto the ball (turned so the way out points down), a `ringsLeft` counter counts down, and a `−47` streak counter pops beside the ball. Sound comes in three layers:
  - **Per ring:** a clip that restarts on every escape, so a streak stutters.
  - **Per streak:** a dive, drop or choir.
  - **Underneath:** a Shepard-tone, mains-hum or choir drone.
- **Unnerving sound and looks.** These work in any scene:
  - **Sound:** escape clips (`voice`, `glitch`, `static`, `tape`, a backmasked `reverse` voice, a warbling `musicbox` tine), streak sounds (including a tape sucked into `rewind`), drones (including a `heartbeat` that races as danger closes in) and a reverb hall.
  - **Looks:** glitch tearing, mirrored playfields and a VHS stamp.
- **Horror.** A `stalker` follows the ball and catches it on touch. A ball that gets out of every ring is safe, and once the run is decided nothing else gets caught.
  - **`chase`:** it drifts through the walls, faster and faster.
  - **`shadow`:** it retraces the ball's exact path a few seconds behind, so a ball that stops is caught.
  - **`blink`:** a chase stalker that moves only while the lights are out, so every time they flicker back on, it's closer.
  - **`listen`:** a chase stalker that moves only for a moment after each bounce, so it hunts by sound and quiet stretches are safe.
  - **`count`:** a whole circle of them (`watchers`: eyes that track the ball), or a line of shadows each further behind.
  - **Mimic:** an `emoji` stalker looks like everything else until its red eyes show up close.
  - **Looks and effects:** `darkness` with a pool of `light` around each ball, `flicker` (a failing fluorescent tube), `subliminal` single-frame words, `droste` (the frame inside itself), a light that dies as the clock runs down (`lightEnd`), a lying countdown (`clockLies`) and a camera that's never level (`unease`). The stalker's eyes glow in the dark, the frame bleeds red as it closes in, and a catch slams in with static.
- **The Director.** Simulates hundreds of runs in a fraction of a second, scores each for the story you want (slow burn, last-second escape, beat the clock, chaos, comeback, in time with the song), and shows the best nine playing side by side. Use one, swipe through them, or export the best.
- **Swipe review and an export queue.** Keep (→) or discard (←) candidates one by one; kept videos render in the background and land in `exports/` with a caption, the exact scene, and a line in `exports/log.csv`.
- **Batch production.** One click makes 4–12 remixes of a scene (new palette, instrument, melody and feel), each auto-directed. **Tournaments** turn any battle into a knockout bracket: every match becomes a scene with a close fight and a winner that advances.
- **The Critic.** Plain-language notes on the current run ("the climax comes at 6s, early for a short", "a 5s stretch where nothing happens", "one ball leads the whole battle"), with a **Fix with Claude** button.
- **Custom rule scripts.** When built-in actions aren't enough, a rule can run a few lines of JavaScript, deterministic and checked in a Worker before it runs.
- **Crowds.** Thousands of balls with WebGL rendering and spatial-hash collisions.
- **A small scene language.** Scenes can `extend` other scenes, stack named `modifiers` (`"multiply"`, `"battle"`, `"gravity-flip"`…), and use prefabs (`nested` rings, a `pegboard`, `bins`). Most new formats need no code at all.
- **Deterministic physics, everywhere.** Fixed 240 Hz timestep, seeded randomness, no wall-clock time, and the engine's own trigonometry (browsers and Node disagree on `Math.sin` in the last bit), so a seed tuned in the terminal plays exactly the same in the studio, in any browser. A state hash proves two runs are identical. `npm run fuzz` stress-tests every scene, seed and modifier combination.
- **Built for the genre.** Spinning rings and polygons with exits, walls, pegs, counting zones, hit points, winners, timed events, and bounces that never lose energy.
- **Live sliders.** Every number in a scene becomes a slider. Changes preview instantly, and **Save to file** writes them back to the JSON.
- **Music from bounces.** Every bounce plays the next note of a song. The built-in **songbook** has 27 public-domain pieces (Bach, Beethoven, Mozart, Grieg, Joplin, folk songs and nursery tunes, as simple melody-and-bass arrangements), plus an improvised pentatonic mode; drag any `.mid` onto the studio to add your own.
- **Rhythm lock.** Every bounce lands exactly on the beat of the song, in any single-ball scene: rings or polygons, with or without gravity. After each bounce the engine flies the ball's next path ahead and sets its speed so it reaches the wall on the next note. **Find a seed that stays in time** in the Music tab picks the cleanest run in one click.
- **Frame-perfect MP4 export.** Frames are rendered one by one, encoded with WebCodecs (H.264 + AAC), and muxed in the browser. A 30 s single-ball video exports in about 10 s, with no dropped frames, even in a background tab.
- **Headless CLI.** `npm run sim` runs a scene in milliseconds, searches seed ranges for the best ending, and prints the event log, for you or for an AI agent.
- **Editor autocomplete.** [`scene.schema.json`](scene.schema.json) gives VS Code completion and inline docs for every field.
- **Ask Claude.** A prompt box runs Claude Code on your regular Claude plan (no API key) to edit or create scenes while you watch, with full version history, undo, and Like/Dislike notes that teach it your taste.

## Quick start

Requires Node 20+ and a recent Chrome or Edge (for MP4 export).

```bash
git clone https://github.com/jaale98/ball-escape-studio.git
cd ball-escape-studio
npm install
npm run dev
```

Open http://localhost:5173. A short welcome card walks through it: pick a format, turn sound on, change it (ask Claude, or use the **Tune** and **Music** tabs), let the Director find the best run, and export.

### The studio at a glance

- **Scene browser.** The card at the top of the sidebar is the current scene; click it (or press `B`, `/` or `⌘K`) to browse. Search, filter by favorites, recent, new, family or tag, and hover or arrow to a card to watch it play. Each card's ⋯ menu opens, builds on (**New from this**), duplicates, renames or deletes a scene. Remixes and tournament matches sit under the scene they came from (the `+3 remixes` chip). Deleted scenes go to `.studio/trash`. ‹ › or `[` `]` flip through the browser's current list one scene at a time.
- **One save model.** Every change (sliders, seed, song, rhythm lock, a Director pick) is an *unsaved change* shown in a bar at the top. **Save** (⌘S) writes it into the scene file; **Discard** drops it. Switching scenes asks first.
- **Tabs.** *Create* (ask Claude, the Critic, Director, export queue, Like/Dislike), *Look* (text, colors, background picture, and names, emoji and photos per ball), *Tune* (quick settings, the seed, and every number in the scene), *Music* (song, rhythm lock, parts), *History* (every version of the scene, and every export with Show in Finder / Export again / Open as scene), *Info* (live stats and the raw scene).
- **Timeline.** Under the preview: progress with markers for near-misses, escapes, eliminations and the climax. Click or drag to jump (runs are deterministic, so it jumps to the exact frame); **Climax** (J) jumps to just before it.
- **Export queue.** Exports render in the background, survive a page reload, and land in `exports/` with a caption and the exact scene.

**Keyboard** (press `?` in the studio for the list): `Space` play/pause · `1`–`9` quick settings, `0` the original · `J` jump to climax · `M` sound · `R` new seed · `B` / `/` / `⌘K` browse · `[` `]` previous / next scene · `D` Director · `E` export · `⌘S` save · `Backspace` restart

## Scenes

A scene is a JSON file in `scenes/`. Anything you leave out gets a sensible default, and unknown keys are errors, so typos never fail silently.

```json
{
  "$schema": "../scene.schema.json",
  "title": "Ring escape",
  "seed": 25,
  "duration": { "max": 60, "endOn": "firstEscape", "tail": 2.5 },
  "world": { "gravity": 900 },
  "entities": [
    { "type": "ring", "radius": 420, "thickness": 14, "spin": 0.9, "gaps": [{ "at": 0, "width": 26 }] },
    { "type": "ball", "radius": 24, "speed": 900 }
  ],
  "style": { "trail": 0.85 },
  "audio": { "melody": "pentatonic", "instrument": "pluck" },
  "overlay": { "title": "Can it escape?", "counter": "bounces" }
}
```

A scene can also say what it is for the scene browser: a `category` (its family: escape, destruction, battle, teams, forces, surreal, horror, chaos, satisfying, music), a one-line `description`, and a few `tags` ("cozy", "anime", "sports"). The browser searches all of them, plus tags it reads off the scene itself (clock, rhythm lock, stalker, song, crowd, weapons…).

### Building on other scenes

Most formats are a base scene plus a twist. For example, this variation adds multiplication to the five-ring escape:

```json
{
  "extends": "ring-escape",
  "title": "Multiply on escape",
  "modifiers": ["multiply"],
  "duration": { "max": 40 },
  "overlay": { "title": "Every escape makes 2 more" }
}
```

`extends` merges objects key by key and replaces arrays. Modifiers stack and take options: `"modifiers": ["zero-g", { "use": "shrinking-gap", "amount": 2 }]`.

| Modifier | What it does |
| --- | --- |
| `grow-on-bounce` | The ball grows each bounce (`amount`); ends when it fills the ring |
| `shrinking-gap` | The exit narrows each bounce (`amount`, `min`) |
| `speed-up` / `spin-up` | Each bounce speeds up the ball / the container (`factor`, `max`) |
| `multiply` | Each escape spawns more balls inside (`count`); runs to the time limit |
| `battle` | Balls get hit points (`hp`) and lose `damage` per collision; the last one standing wins |
| `race` | The first ball out wins (shown with a winner banner) |
| `gravity-flip` / `gravity-spin` | Gravity reverses / rotates on a timer (`every`, `degrees`) |
| `zero-g` | No gravity |
| `paint` | Balls leave permanent paint instead of fading trails |
| `break-rings` / `hp-ring` | Rings break segment by segment (`segments`, `hp`) / shatter after `hp` bounces |
| `split` / `absorb` / `merge` | Every bounce splits the ball / bigger eats smaller / same levels merge |
| `infection` / `rps` | Team conversion: one zombie (`chance`) / rock-paper-scissors |
| `black-hole` / `storm` / `portals` | A black hole that grows (`strength`, `swallow`, `grow`) / a shrinking arena / a portal pair |
| `add-side` / `gap-jump` / `clone-trail` | Polygon gains a side / the gap jumps / each bounce leaves a clone |
| `butterfly` | Ghost copies a millionth of a degree apart (`copies`) |
| `string-art` / `rainbow` / `meow` | Lines between bounces / rainbow colors and trails / every bounce meows |
| `slowmo` / `shake` / `countdown` | Slow motion at the climax / screen shake / a 3-2-1 intro |
| `clock` | A countdown to beat (`seconds`, `final`); the final stretch escalates (`rush`) so the climax tends to land just before zero |
| `palette` | Repaint everything (background, rings, balls, text) in a named palette, over the scene's own colors (`name`: neon, pastel, sunset, ocean, mono, gold, toxic, sakura, ice, lava, vaporwave, candy, paper, midnight, forest, retro, matrix, bubblegum, cyberpunk, western, meadow, blood, abyss, autumn, festive, aurora) |
| `versus` | The scene's ball becomes a race between `count` named balls (`set`: 0 colors, 1 animals, 2 fruit, 3 numbers); the first one out of every ring wins |
| `ball-size` | Every ball grows or shrinks by `factor` |
| `hype` / `asmr` / `arcade` / `lofi` | Edits: a 3-2-1 intro, slow motion, bass drop and confetti / soft taps, no music bed (`instrument`) / chiptune, green screen, scanlines / soft piano, dusk colors, grain |

### Building blocks

| Section | What it controls |
| --- | --- |
| `entities` | `ring` (radius, spin, gaps, `hp`, `segments`, `deadly`), `polygon` (sides, open sides, exit `gap`, `hp`), `wall` / `peg` (`boost` bumpers, `deadly`, `hp`), `brick`, `spinner`, `portal`, `force` (attract, repel, vortex, wind), `emitter`, `territory`, `pendulum`, `zone` (counts; `kill` drains, `finish` lines, `points` / `perSecond` scoring, `once`, round `shape`, a `look`), `ball` (radius, speed, count, colors, labels, hp, `lives`, `weapon` with `kind`, `shape`, `frozen`, `arrange`, `team`, `level`, `copies`), and prefabs: `nested`, `pegboard`, `bins`, `brickwall`, `funnel`, `course`. Walls, pegs, bricks, spinners, zones and forces take a `move` path (`dx`, `dy`, `period`, `phase`, `shape`, `start`, `stops`) |
| `teams` | Team names, colors, emoji and who beats whom |
| `rules` | On `bounce`, `escape`, `hit`, `eliminate`, `strike`, `wake`, `break`, `teleport`, `swallow`, `capture`, `merge`, `convert`, `corner`, `finish`, `zone` or `respawn`: `grow`, `shrinkGap`, `speedUp`, `spawn`, `damage`, `spinUp`, `reverseSpin`, gravity changes, `split`, `absorb`, `merge`, `convert`, `clone`, `moveGap`, `addGap`, `addSide`, `shrinkContainer`, `recolor`, `growForce`, `score`, `end`, or a `script` |
| `timeline` | Do the same actions `at` a time or `every` N seconds (spawners, gravity flips…) |
| `duration` | Length cap and what ends the run: `firstEscape`, `allEscaped`, `firstOut` (the first ball out of every ring wins), `lastStanding`, `oneTeam`, `finish`, `cleared`, `mostTerritory`, `score` (first to `target` points, or the leader at the buzzer), `never`; `trimStart` for loops |
| `camera` | `mode` (fixed, follow, zoomOut), zoom, circular `aperture`, `shake`, `slowmo` (+ factor, lead), `countdown` |
| `clock` | A countdown: `seconds`, the red ticking `final` stretch, `rush` actions fired every `rushEvery` s through it, `ticks`, `timeUpText`. Ends the run at zero (`endReason: timeUp`) and sets `duration.max`. Shown as a countdown under the title (`overlay.clock`, `clockY`, `clockSize`) |
| `world` | Gravity (number or `[x, y]`), energy keeping, restitution, friction, ball cap |
| `style` | Background color or picture, palette, ring color, `theme`, ball / ring / trail style, `colorMode`, string-art `lines`, `backdrop` (stars, grid, gradient, ripples, rain, snow, embers, sun, matrix, bokeh; `backdropColor`), bloom, vignette, grain, scanlines, chromatic, confetti, trail length, glow, paint, hp rings, picture `reveal` |
| `audio` | Melody (`pentatonic`, `ode-to-joy`, `fur-elise`, `midi:<file>`) or inline `notes`, chords, transpose, instrument (10), `pitchBy`, minimum audible `bounceSpacing` in seconds, `climax` sound, event sounds, `drone` beds (shepard, hum, choir, heartbeat, organ, rain, wind, vinyl) |
| `overlay` | Title, subtitle, font, text color, sizes and positions, counter (bounces, balls, escaped, teams, rings, bricks, hp, sides, gap, gravity, diameter, level, swallowed, score), timer, winner banner (`resultPosition`), zone counts, `endCard`, per-bounce `reveal` text, `captions` timed (`at`) or on an event (`on`, `nth`, `every`, `after`, `zone`, with `{n}`, `{label}`, `{team}`, `{left}`, `{score}` in the text; `for`, `captionY`, `captionSize`), `progress` bar |

For timed boards, `duration.endOn: "mostTerritory"` freezes play at `max - tail` and holds the result for the tail. Teams win by owned cells and equal leaders draw. For `territory.layout: "paint"`, the last brush owns each cell it paints. Percentages are shares of painted cells. Put `overlay.resultPosition: "title"` above a race to leave the finish line visible while the runner-up margin appears.

The full schema with every default lives in [`src/engine/scene.ts`](src/engine/scene.ts) and [`scene.schema.json`](scene.schema.json).

### The presets

The [scene-by-scene review](docs/preset-review.md) covers all 50 presets, their opening hooks, endings and measured playback times before and after tuning.

**Countdown clocks.** 33 presets race a `clock`: a big countdown under the title with a draining bar that turns amber at half time and red, pulsing and ticking in the final five seconds. Escapes, breakouts, battles, takeovers, corner-hit and multiply are tuned to finish 0.3–1.5 s before zero (a beaten clock freezes green with the time to spare; otherwise "TIME'S UP"). The territory games (pong-wars, color-war, paint-the-ring) count down to their scoring moment. The music, loop, pour and pendulum scenes have no clock, since they have nothing to beat.

| Scene | Format | Built from |
| --- | --- | --- |
| [`ring-escape`](scenes/ring-escape.json) | Five rotating gates and one lime marble | `nested` + Habanera on kalimba |
| [`grow-on-bounce`](scenes/grow-on-bounce.json) | Escape before the ball outgrows the gap | ring + `grow-on-bounce` + diameter counter |
| [`shrinking-gap`](scenes/shrinking-gap.json) | The exit loses 1.5° on every hit, with 25 s on the clock | ring + `zero-g` + `shrinking-gap` + `clock` |
| [`multiply`](scenes/multiply.json) | Every escape makes copies until 128 are live | ring + `multiply` + threshold rule |
| [`gravity-flip`](scenes/gravity-flip.json) | Predict which way the next arc will bend | ring + `gravity-flip` + direction counter |
| [`music-bounce`](scenes/music-bounce.json) | Name the tune before the answer appears | ring + `midi:minuet-in-g` + rhythm lock |
| [`rhythm-bounce`](scenes/rhythm-bounce.json) | Six neon rings play the can-can | `nested` + `zero-g` + rhythm lock |
| [`ball-race`](scenes/ball-race.json) | Four named colors, first out wins | ring + `race` + grid start |
| [`nested-rings`](scenes/nested-rings.json) | Fourteen shells to slip through or break | `nested` + breakable segments |
| [`battle-royale`](scenes/battle-royale.json) | Hit points, last ball standing | closed ring + `battle` |
| [`country-battle`](scenes/country-battle.json) | Same battle with country names and colors | battle-royale + labels |
| [`hexagon-escape`](scenes/hexagon-escape.json) | A spinning hexagon with a narrow exit, 30 s to find it | `polygon` + `clock` |
| [`plinko`](scenes/plinko.json) | Balls rain through pegs into counted bins | `pegboard` + `bins` + timeline spawner |
| [`paint-the-ring`](scenes/paint-the-ring.json) | Three brushes compete for painted area over 24 seconds | `territory` paint layout + timed scoring |
| [`weapon-battle`](scenes/weapon-battle.json) | Sword, dagger, spear and scythe duel | four ball `weapon` kinds |
| [`bouncing-square`](scenes/bouncing-square.json) | A gold square tries to clear a round exit | ring + square ball + ribbon trail |
| [`chain-reaction`](scenes/chain-reaction.json) | One moving ball passes its motion along a grid of frozen balls | `frozen` balls + `arrange: grid` + a `wake` rule script |
| [`eternal-loop`](scenes/eternal-loop.json) | A seamless loop found by the Director | `trimStart` loop window |
| [`crowd-pour`](scenes/crowd-pour.json) | Fill a vessel with 2,000 beads, then drain it | timeline spawner + timed gate + drain count |

**New in V2** (31 more):

| Scene | Format | Built from |
| --- | --- | --- |
| [`ring-breaker`](scenes/ring-breaker.json) | Smash through 12 layers of breakable segments | `nested` + `segments` |
| [`hp-ring`](scenes/hp-ring.json) | 45 hits to break out before the clock runs out | ring `hp` + `clock` + `climax: gong` |
| [`crusher`](scenes/crusher.json) | A spinning paddle makes more balls until the ring bursts | `spinner` + script spawn + ring `hp` |
| [`brick-breaker`](scenes/brick-breaker.json) | Clear the wall of numbered bricks in 40 s | `brickwall` + `endOn: cleared` + `clock` |
| [`pong-wars`](scenes/pong-wars.json) | Day and Night trade territory for 24 seconds | split `territory` board + timed scoring |
| [`color-war`](scenes/color-war.json) | Four colors have 28 seconds to take the board | quadrant `territory` board + timed scoring |
| [`rock-paper-scissors`](scenes/rock-paper-scissors.json) | Who takes over? | `rps` |
| [`infection`](scenes/infection.json) | 1 zombie vs 30 humans | `infection` |
| [`absorb`](scenes/absorb.json) | Bigger eats smaller | `absorb` |
| [`weapon-legends`](scenes/weapon-legends.json) | Sword vs dagger vs spear vs bow vs fists vs hammer | weapon `kind`s that power up |
| [`shrinking-arena`](scenes/shrinking-arena.json) | Battle royale with a storm | `battle` + `storm` |
| [`survival`](scenes/survival.json) | Dodge the spinning blade | deadly `spinner` + `storm` |
| [`black-hole`](scenes/black-hole.json) | Which of seven moons will survive? | `black-hole` + named contenders |
| [`orbit-escape`](scenes/orbit-escape.json) | Slingshot out of a sun's pull before time runs out | `force: attract` + `clock` (the exit widens in the final stretch) |
| [`vortex-drain`](scenes/vortex-drain.json) | Two opposite streams spiral into a single drain | `force: vortex` + two finite emitters + drain count |
| [`portal-escape`](scenes/portal-escape.json) | The only way out is a portal, with 30 s to find it | `portal` + `clock` |
| [`meow-escape`](scenes/meow-escape.json) | The cat meows the song | `meow` + emoji |
| [`gap-jumper`](scenes/gap-jumper.json) | The exit keeps moving | `gap-jump` |
| [`every-bounce-a-side`](scenes/every-bounce-a-side.json) | Triangle to circle | `add-side` |
| [`clone-trail`](scenes/clone-trail.json) | Every bounce leaves a clone | `clone-trail` |
| [`split-swarm`](scenes/split-swarm.json) | One marble branches into 64 | `split` + `rainbow` + threshold rule |
| [`merge-jar`](scenes/merge-jar.json) | Combine equal pairs until the first level seven | `emitter` levels + `merge` + threshold rule |
| [`corner-hit`](scenes/corner-hit.json) | Will it hit the corner? | `corner` rule + `end` |
| [`chaos-pendulums`](scenes/chaos-pendulums.json) | 8 double pendulums 0.001° apart | `pendulum` |
| [`pendulum-wave`](scenes/pendulum-wave.json) | Fifteen bobs drift apart and line up again | `pendulum` with `wave`, one cycle |
| [`butterfly-effect`](scenes/butterfly-effect.json) | 12 balls a hair apart drift into chaos | `butterfly` |
| [`string-art`](scenes/string-art.json) | Forty-two contacts thread a rosette | `string-art` + contact limit |
| [`picture-reveal`](scenes/picture-reveal.json) | 1,600 balls settle and spell a word | `emitter` + `style.reveal` |
| [`sand-pour`](scenes/sand-pour.json) | Six batches of colored grains settle into layers | `funnel` + `pegboard` + six timed pours |
| [`marble-race`](scenes/marble-race.json) | Eight marbles race a course to the line | `course` + `finish` zone + slow motion |
| [`hundred-rings`](scenes/hundred-rings.json) | Can it escape 100 rings? | `nested` × 100 + `camera.mode: zoomOut` |

**Thousands of rings** (2 more, for viewers who've seen every ring escape):

| Scene | Format | Built from |
| --- | --- | --- |
| [`the-descent`](scenes/the-descent.json) | A ball falls through 1,000 rings on a 3 a.m. tape, the last one 0.6 s before zero | `strata` × 1000 + `radial` force + `chase` camera + `voice` stutter + `dive` bursts + `shepard` drone + `vhs` |
| [`dont-look-up`](scenes/dont-look-up.json) | An eye climbs 2,000 rings in a mirrored, buzzing dark | `strata` × 2000 + `chase` (`orient: up`) + `static` stutter + `choir` bursts + `hum` drone + `mirror` |

**Horror** (17 more: something follows the ball, watches it, or waits in the dark):

| Scene | Format | Built from |
| --- | --- | --- |
| [`it-follows`](scenes/it-follows.json) | Six rings in the dark. Something wakes in the middle and gets within 34 px a second before the ball gets out | `stalker` (`chase`) + `darkness` + `flicker` + `heartbeat` + `reverse` stutter + `rewind` bursts + `subliminal` + `clockLies` + `vhs` |
| [`your-shadow`](scenes/your-shadow.json) | 1,000 rings down, with its own shadow one second behind: stop and it catches you | `strata` × 1000 + `stalker` (`shadow`) + `chase` camera + `darkness` + `heartbeat` |
| [`the-room-repeats`](scenes/the-room-repeats.json) | A yellow room inside a room inside a room, a music box, and a clock that lies | `backrooms` + `droste` + `music-box` + `unease` + `liar` + `whisper` + `breathe` |
| [`six-into-the-dark`](scenes/six-into-the-dark.json) | Six eyes in a dark ring with something hungry: only one gets out | `stalker` (`chase`) + `lastStanding` + `darkness` + `flicker` + `heartbeat` |
| [`dont-blink`](scenes/dont-blink.json) | It only moves when the lights flicker out; it gets within 21 px, and the ball escapes with 0.6 s left | `stalker` (`blink`) + `flicker` + `static` stutter + `heartbeat` |
| [`they-watch`](scenes/they-watch.json) | Fifteen pairs of eyes circle the rings. Only one of them is real, and it gets within 2 px | `stalker` × 15 (`count`, `circle`, harmless) + one real `stalker` + `darkness` |
| [`mimic`](scenes/mimic.json) | Seven smileys in a pastel ring, and one of them isn't a ball | emoji `stalker` (red eyes up close) + `lastStanding` + music box on Twinkle Twinkle |
| [`the-well`](scenes/the-well.json) | 800 rings down while something climbs after you, 30 px behind at the end | `strata` × 800 + `stalker` (`chase`) from the center + `chase` camera + `darkness` |
| [`theyre-all-behind-you`](scenes/theyre-all-behind-you.json) | Climbing 1,200 rings with five shadows on its path, each a second further back | `strata` × 1200 + `stalker` (`shadow`, `count: 5`) + `orient: up` |
| [`last-light`](scenes/last-light.json) | Eight rings and a light that shrinks to nothing by zero | `darkness` + `lightEnd` + Moonlight Sonata + `musicbox` escapes + `shepard` |
| [`poolrooms`](scenes/poolrooms.json) | A tiled pool room inside a pool room, a huge echo, nobody here | `droste` on a pale room + `grid` tiles + `music-box` + `unease` + `clockLies` |
| [`are-you-sleeping`](scenes/are-you-sleeping.json) | Frère Jacques on a music box, every bounce on the beat, in the dark with something waking up | `rhythmLock` + `stalker` + `darkness` + `heartbeat` |
| [`patient-zero`](scenes/patient-zero.json) | One infected in a flickering dark: it only takes one | `infection` + `darkness` + `flicker` + `hum` |
| [`the-void`](scenes/the-void.json) | Nine named eyes around a black hole that keeps growing | `black-hole` + `droste` + `bloom` + `choir` drone |
| [`signal-lost`](scenes/signal-lost.json) | Dead-channel rings on a 3 a.m. tape: if you can read this, look away | `vhs` + `subliminal` + `liar` + `static` stutter + `unease` |
| [`hide-and-seek`](scenes/hide-and-seek.json) | Five kids hide among pegs in the dark; it moves only when the lights go out | `stalker` (`blink`) + pegs + `lastStanding` + `flicker` |
| [`level-0`](scenes/level-0.json) | The backrooms, and something else is in here | `backrooms` + `stalker` + `tape` stutter + `rewind` bursts |

**Inspired by movies, games, music and the internet** (57 more). Each borrows the *vibe* of something people already feel strongly about: the awe of a space film, a boss fight, a buzzer beater, a nature documentary, a 3 a.m. doomscroll. Most add timed `captions`, a weather or skyline `backdrop` and a matching drone.

*Space and cinema*

| Scene | Format | Built from |
| --- | --- | --- |
| [`undocking`](scenes/undocking.json) | Two station rings spin far too fast under a slow pipe organ. In the final seconds the spin finally slows, just enough. | two rings + `spinUp` < 1 rush + `organ` drone + captions |
| [`event-horizon`](scenes/event-horizon.json) | Seven ships orbit a black hole while the captions count the years passing back home. One ship makes it. | `black-hole` + named ships + `organ` drone + captions |
| [`last-transmission`](scenes/last-transmission.json) | A lone ball works its way out of six rings while a ship’s log ticks through the days. Static on every escape. | `nested` + `static` escapes + `hum` + ship-log captions |
| [`icarus`](scenes/icarus.json) | A ball orbits a hungry sun inside a ring with one narrow gap. Get out before you fly too close. | `attract` with `swallow` + `embers` backdrop |
| [`solar-system`](scenes/solar-system.json) | Eight planets orbit a sun inside a ring with one gap. Which planet leaves the solar system first? | `attract` + eight labeled orbits + `race` |
| [`red-or-blue`](scenes/red-or-blue.json) | Two pills race out of five rings of falling green code. Pick one before they move. | `nested` race + `matrix` backdrop + `glitch` |
| [`noir`](scenes/noir.json) | Black and white, rain on the glass and a narrator who has seen too much. Somebody is following the ball home. | harmless `stalker` + `rain` backdrop and drone + narrator captions |
| [`high-noon`](scenes/high-noon.json) | Two gunslingers with bows face off in a dusty ring at twelve o’clock. Wind, a 3-2-1, and one walks away. | two `bow` weapons + `wind` drone + countdown |
| [`kaiju`](scenes/kaiju.json) | A giant lizard bounces into a sleeping city and flattens it block by block before dawn. | brick skyline + one giant ball + `endOn: cleared` |

*Games and sports*

| Scene | Format | Built from |
| --- | --- | --- |
| [`final-form`](scenes/final-form.json) | Anime power-up: the ball grows and speeds up with every hit on a 40-HP ring until the ring gives way. | ring `hp` + grow and speed up per bounce + `hype` |
| [`rivals`](scenes/rivals.json) | Two rivals, one sword and one scythe, settle it under falling petals. Anime duel energy, 3-2-1 and slow motion. | `sword` vs `scythe` + pink `snow` petals |
| [`boss-fight`](scenes/boss-fight.json) | Four heroes with sword, dagger, bow and spear take on one huge boss with a hammer and a lot of hit points. | hammer boss with 70 hp vs four weapon kinds |
| [`one-hit`](scenes/one-hit.json) | One ball, a spinning blade and one narrow way out. Touch the blade and it is over. Heartbeat under everything. | deadly `spinner` + `heartbeat` |
| [`last-circle`](scenes/last-circle.json) | Thirty drop in, the storm closes and every hit costs a point. Battle royale until one is left. | 30 balls + `battle` + `storm` |
| [`multiball`](scenes/multiball.json) | A pinball table with bumpers, two spinning flippers and a hungry drain. Three balls go in; which one lasts? | pinball walls, bumpers (`boost`), spinners and a `kill` drain |
| [`pixel-invader`](scenes/pixel-invader.json) | An 8-bit monster made of bricks. Five balls chip it apart pixel by pixel to a chiptune Turkish March. | 62 `brick`s drawn as a sprite + `retro` theme |
| [`world-record`](scenes/world-record.json) | One marble, one course and a world record of 0:30 to beat. The clock is the rival. | extends `marble-race` with one marble and a 30 s clock |
| [`shot-clock`](scenes/shot-clock.json) | A basketball bounces around the gym with 24 seconds on the shot clock. Nothing but net, or the buzzer. | rim pegs + backboard + tiny `finish` zone + 24 s clock |
| [`penalty`](scenes/penalty.json) | A football against a keeper that never stops turning and a wall of defenders. Fifteen seconds to score. | goal mouth + turning keeper `spinner` + defender pegs |
| [`derby`](scenes/derby.json) | Six horses down the switchbacks to the finish line, called like a race day, with a 3-2-1 start. | extends `marble-race` with six horses + `western` palette |
| [`group-of-death`](scenes/group-of-death.json) | Four countries race out of five spinning rings. First one out of all of them wins the group. | four flags racing out of `nested` rings (`firstOut`) |
| [`hot-potato`](scenes/hot-potato.json) | Eight balls pass a bomb on every touch. Every four seconds it goes off, and whoever is holding it is out. | scripts: pass the 💣 on `hit`, `world.kill` the holder every 4 s |
| [`red-light`](scenes/red-light.json) | Twelve runners race to the line. Every red light, everyone freezes, and anyone caught twitching is out. | timeline script freezes everyone on red (`setVelocity`, `kill`) + timed captions |
| [`tag`](scenes/tag.json) | Playground tag in a sunny ring: one kid is it, and every touch makes another one it. | two `teams` + `convert` |
| [`elements`](scenes/elements.json) | Fire beats grass, grass beats water, water beats fire. Thirty-six elements in a ring until one type is left. | fire / water / grass `teams` that beat each other |

*Music and seasons*

| Scene | Format | Built from |
| --- | --- | --- |
| [`it-gets-faster`](scenes/it-gets-faster.json) | Every bounce speeds the ball up, so In the Hall of the Mountain King accelerates on its own until the ball bursts out. | `speedUp` per bounce, so the song accelerates |
| [`night-drive`](scenes/night-drive.json) | Synthwave: neon rings turn over a striped sunset while a synth plays Canon in D on every bounce. | `sun` backdrop + synth Canon in D |
| [`rainy-day`](scenes/rainy-day.json) | Lo-fi: rain on the window, a soft flat piano and one ball drawing a web of string art until it finds the way out. | `rain` backdrop and drone + `web` string art |
| [`lullaby`](scenes/lullaby.json) | Twinkle Twinkle on a music box, every note a bounce, under a sky of stars. Sleepy. | extends `music-bounce`: Twinkle Twinkle in rhythm lock |
| [`birthday`](scenes/birthday.json) | A cake bounces out Happy Birthday note by note, in candy colors, and escapes in a shower of confetti. | extends `music-bounce`: Happy Birthday + confetti |
| [`midnight`](scenes/midnight.json) | New Year’s Eve: get out of five gold rings before the clock strikes twelve. Auld Lang Syne on bells, confetti at the escape. | `nested` + Auld Lang Syne + 10 s final stretch |
| [`gift-run`](scenes/gift-run.json) | Five presents have to get out of the workshop’s spinning rings before Christmas morning. Snow, bells and What Child Is This. | five 🎁 + `snow` backdrop + Greensleeves |
| [`first-snow`](scenes/first-snow.json) | Eight hundred flakes drift down through the pegs and settle into a quiet drift, with wind outside and a slow piano. | `emitter` + `pegboard` + `snow` backdrop + `wind` drone |
| [`last-day-of-spring`](scenes/last-day-of-spring.json) | Petals fall over pink rings while a piano plays the Canon. A quiet, nostalgic escape for the end of something. | pink `snow` petals + Canon in D + captions |

*Nature, myth and art*

| Scene | Format | Built from |
| --- | --- | --- |
| [`the-crossing`](scenes/the-crossing.json) | A nature documentary in 30 seconds: sixty zebras pour down to the river, and three crocodiles are waiting in it. | `emitter` herd + 🐊 `stalker`s (`catchFlash: false`) + documentary captions |
| [`the-hive`](scenes/the-hive.json) | Thirty bees buzz around inside a honeycomb hexagon with 45 hit points. Something has to give. | hexagon with 700 `hp` + 30 🐝 |
| [`eruption`](scenes/eruption.json) | Hundreds of drops of lava blast out of a vent and rain back down, filling the crater with a glowing pile. | upward `emitter` + `embers` backdrop |
| [`the-deep`](scenes/the-deep.json) | A ball sinks through 600 rings of black water, lit only by its own small glow. Something with a lure follows it down. | `strata` × 600 + `shadow` stalker + `bokeh` + `darkness` |
| [`swirling-night`](scenes/swirling-night.json) | Ten balls of blue and gold paint ride three whirlpools and leave a swirling night sky behind them. | three `vortex` forces + `paint` |
| [`zen-garden`](scenes/zen-garden.json) | Ink on paper: one black ball draws a quiet web across a rice-paper circle while the captions breathe with you. | `asmr` + `paper` theme + breathing captions |
| [`rose-window`](scenes/rose-window.json) | A cathedral rose window drawn in gold string art, one contact at a time, over a slow pipe organ. | extends `string-art` with `star` lines + `organ` drone |
| [`northern-lights`](scenes/northern-lights.json) | A pendulum wave in aurora greens and violets drifts apart and lines back up under the stars. | extends `pendulum-wave` in aurora colors |
| [`sisyphus`](scenes/sisyphus.json) | It gets out of every ring. Then it is back in the middle. Again. A philosophy lecture in 30 seconds. | `escape` script sends it back to the middle |
| [`pandoras-box`](scenes/pandoras-box.json) | Sixteen little evils rattle around a box that can take 1,400 hits. Do not open the box. They open the box. | breakable square inside a ring |
| [`labyrinth`](scenes/labyrinth.json) | A ball loose in a stone maze with one exit. In the middle, something with horns wakes up and walks through the walls toward it. | a seeded maze of walls + 🐂 `stalker` + `finish` exit |

*The internet and feelings*

| Scene | Format | Built from |
| --- | --- | --- |
| [`main-character`](scenes/main-character.json) | Twenty grey NPCs and one gold ball that gets faster with every hit it lands. Guess who wins. | one `unarmed` gold ball vs 20 grey NPCs |
| [`everything-is-fine`](scenes/everything-is-fine.json) | Twenty-four smiling balls orbit a black hole that keeps getting hungrier. The captions insist everything is fine. | `black-hole` + 🙂 + captions in denial |
| [`one-more`](scenes/one-more.json) | A hundred rings in phone-screen blue. It is 4 a.m. and the ball keeps saying just one more. | extends `hundred-rings` in phone-screen blue |
| [`zoomies`](scenes/zoomies.json) | Six cats in a dark room get faster with every wall they bounce off until every one of them is out the door. | cats + `meow` + `speedUp` + dark room |
| [`long-distance`](scenes/long-distance.json) | Two balls in two rings, far apart. Each has to get out before they can finally meet. | two rings + a weak `attract` + a `hit` rule that ends it |
| [`one-by-one`](scenes/one-by-one.json) | Ten friends in a spinning ring with one way out. Every so often, another one leaves. Moonlight Sonata, autumn colors. | ten balls, one gap + Moonlight Sonata + captions |
| [`entropy`](scenes/entropy.json) | Red on one side, blue on the other, and a thin wall between them that cracks after a few hits. It never unmixes. | a breakable wall (`hp`) between 280 balls |
| [`critical-mass`](scenes/critical-mass.json) | One neutron hits a grid of sleeping atoms. Each one it wakes splits in two, and the reaction runs away. | `frozen` grid + `split` on `wake` |

*Thrillers and horror*

| Scene | Format | Built from |
| --- | --- | --- |
| [`heist`](scenes/heist.json) | The diamond sits in a spinning safe with one way in, behind two sweeping laser bars. Thirty seconds before the alarm. | a spinning safe (`ring`) around a `finish` zone + laser `spinner`s |
| [`defuse`](scenes/defuse.json) | Twenty seconds on the timer and two wires. The ball has to hit the blue one. If it hits the red one first… | `finish` (blue) and `kill` (red) zones + 8 s ticking final stretch |
| [`siege`](scenes/siege.json) | Twelve survivors behind a wall that takes 520 hits. Twenty zombies outside. The walls won’t hold forever. | zombies outside a ring with 520 `hp` |
| [`it-hears-you`](scenes/it-hears-you.json) | Something blind waits in the dark. It only moves when it hears a bounce, so every wall the ball touches gives it away. | `stalker` with `listen`: it moves only after a bounce |

**Games, sports and science** (45 more). Mechanically new formats built on moving walls and zones, score, lives and event captions: playground games, sports, board games and the casino, science demos, and everyday life.

*Party and playground*

| Scene | Format | Built from |
| --- | --- | --- |
| [`musical-chairs`](scenes/musical-chairs.json) | Seven players, six chairs. When the music stops everyone scrambles for a seat, and whoever is left standing is out. | chair `zone`s (`look: outline`) + a script that seats, eliminates and takes a chair away (`zones()[i].off`) |
| [`king-of-the-hill`](scenes/king-of-the-hill.json) | Six balls fight over a golden hill in the middle. Every second on top is ten points; the leader at the buzzer wins. | `perSecond` hill zone + `endOn: score` at the buzzer + a weak `attract` |
| [`freeze-tag`](scenes/freeze-tag.json) | Two taggers freeze every runner they touch, and runners thaw their frozen friends with a bump. Can the runners hold out for 30 seconds? | `world.freeze()` on a tag, a `wake` rule that only thaws for teammates |
| [`dodgeball`](scenes/dodgeball.json) | Red and blue each stay on their half of the gym and throw at the other side. Four hits and you sit down; last team with a player wins. | two `bow` teams kept on their own half by a script |
| [`capture-the-flag`](scenes/capture-the-flag.json) | Grab the other team’s flag and carry it home. Get tagged on the wrong side of the field and you drop it and go back to base. | flag zones (`zone` rule), carry it home, a tag `respawn`s you |
| [`floor-is-lava`](scenes/floor-is-lava.json) | Eight kids, three lives each, hop from couch to table to bookshelf while the lava keeps rising. Last one off the floor wins. | rising `kill` zone (`look: liquid`, `move: once`) + `lives: 3` |
| [`limbo`](scenes/limbo.json) | The bar comes down a little every second. Bounce under it or you are out. How low can they go? | a `deadly` bar with `move: once` coming down |
| [`push-war`](scenes/push-war.json) | Six red and six blue shove one giant boulder toward the other goal. Every goal resets it; most goals at the buzzer wins. | two teams steered by script around a giant boulder, goals `respawn` it |
| [`simon-says`](scenes/simon-says.json) | Twelve players follow Simon’s orders, which really change gravity. When Simon didn’t say it, anyone caught moving that way is out. | a timeline of commands that really change gravity; trap commands knock out whoever moves |
| [`pinata`](scenes/pinata.json) | A piñata swings back and forth over five kids who keep jumping at it. Every hit counts down; at zero, candy everywhere. | a breakable peg (`hp`) swinging on `move: sine`, a `break` rule that bursts into candy |

*Sports*

| Scene | Format | Built from |
| --- | --- | --- |
| [`curling`](scenes/curling.json) | Eight stones slide up the ice one at a time, knocking each other around the house. Closest to the button scores. | thrown one by one by a timeline script, `damping`, a `target` house, curling scoring |
| [`bowling-120`](scenes/bowling-120.json) | A triangle of 120 pins and three rolls in fifteen seconds. Every pin it wakes knocks into the next. Can it clear them all? | 120 `frozen` pins, `wake` flips their team, three rolls (`respawn`) |
| [`pool-break`](scenes/pool-break.json) | Fifteen balls racked on green felt and a cue that never misses a shot it likes. Pot all of them before the clock runs out. | a racked `frozen` triangle, six pocket `kill` zones, a cue script that aims along the ghost-ball line |
| [`mini-golf`](scenes/mini-golf.json) | One ball, a windmill, a sliding gate and a cup. It takes as many strokes as it needs, but the course closes in 30 seconds. | strokes aimed at the cup (`finish`), a windmill `spinner`, sliding walls |
| [`hockey-shootout`](scenes/hockey-shootout.json) | Red and blue take turns shooting at a goalie who never stops sliding. Five shots each; most goals at the buzzer wins. | a goalie peg with `move: pingpong`, alternating shots, team `score` |
| [`darts`](scenes/darts.json) | Two players, five darts each, thrown in turns at a board. Bullseye is fifty; the higher total at the buzzer wins. | darts that stick (`anchored`) and score by distance, `look: target` board |
| [`sumo`](scenes/sumo.json) | Six heavyweights circle inside a straw ring. Touch the edge and you are out; the last one inside wins the basho. | a `deadly` ring edge, a pull to the middle, charges that grow stronger over time |
| [`relay-race`](scenes/relay-race.json) | Four teams, three marbles each. When a runner reaches the bottom, the next one drops in at the top. First team home wins. | the `course` prefab; reaching the bottom parks a runner and drops the next one in |
| [`skydive`](scenes/skydive.json) | Eight skydivers jump one at a time and aim for the bullseye while the wind keeps changing its mind. Closest landing wins. | divers released one by one, gusts that change gravity sideways, score by landing distance |

*Board games and the casino*

| Scene | Format | Built from |
| --- | --- | --- |
| [`snakes-and-ladders`](scenes/snakes-and-ladders.json) | Eight marbles race down the ramps, but the board has snakes and ladders. Every ladder up is also a snake down. | the `course` prefab + `portal` pairs |
| [`roulette`](scenes/roulette.json) | Six balls race around the rim of a turning wheel, slow down and drop into numbered pockets. Highest number wins. Place your bets. | a track ring, inward `radial` pull, 18 `spinner` spokes as pockets, a hub ring |
| [`pachinko-jackpot`](scenes/pachinko-jackpot.json) | Silver balls rain through the pins into scoring pockets, with a gate sliding over the 200-point jackpot. Three thousand points in 27 seconds? | `pegboard` + scoring `kill` bins (`points`) + a sliding gate + `endOn: score` |
| [`lottery-drum`](scenes/lottery-drum.json) | Forty numbered balls tumble in a spinning drum. One by one they drop out of the slot until six numbers are drawn. | a spinning octagon with a slot; drawn balls line up (`anchored`); event captions |
| [`coin-pusher`](scenes/coin-pusher.json) | Gold coins rain onto a ledge where a pusher shoves the pile toward the edge. The trophy is right on the brink. | a `move: sine` pusher, a coin `emitter`, a scoring drop zone |
| [`claw-machine`](scenes/claw-machine.json) | Three tries at the claw machine. It aims, drops, grabs, and lifts with the grip of a wet paper towel. Will a plushie make the chute? | a claw of script-driven walls (`mvx`/`mvy`) that aims, drops, grips and loosens |

*Science demos*

| Scene | Format | Built from |
| --- | --- | --- |
| [`maxwells-demon`](scenes/maxwells-demon.json) | A little demon minds the door between two rooms: fast balls may only go right, slow ones only left. Watch the heat sort itself. | a gate script that only lets fast balls right and slow ones left |
| [`brownian-motion`](scenes/brownian-motion.json) | One golden grain of pollen, kicked around by three hundred invisible molecules. Can a random walk find the one way out? | one heavy grain among a looping `emitter` of 300 molecules |
| [`crystal-growth`](scenes/crystal-growth.json) | Drifting specks stick to a single seed of ice wherever they touch it. A frost fractal branches out toward the edge. | walkers that freeze where they touch the cluster (diffusion-limited aggregation) |
| [`predator-prey`](scenes/predator-prey.json) | Rabbits breed off the walls, foxes eat rabbits and starve without them. Boom, bust, boom: who goes extinct first? | `convert` with a `chance`, breeding on `bounce`, starving foxes |
| [`osmosis`](scenes/osmosis.json) | A wall of pegs with gaps only the small ones fit through. The little red ones spread out evenly; the big blue ones never can. | a wall of pegs with gaps only the small balls fit |
| [`newtons-cradle`](scenes/newtons-cradle.json) | Five steel balls in a row and one striker, with no strings. Click, clack, click… for a while. Then a hair of error takes over. | six touching balls, `restitution: 1`, a striker a hair off line |
| [`half-life`](scenes/half-life.json) | Two hundred and fifty-six atoms, and every 3.5 seconds half of them decay. Each one has the same odds. Which one is last? | 256 balls, each with a 50% chance to decay every 3.5 s |
| [`sort-yourselves`](scenes/sort-yourselves.json) | Seventy-two balls in four colors, each one pulled toward its own corner. A traffic jam in the middle, then order. | a per-team pull toward each corner, a stirring `spinner` |

*Myth, story and everyday life*

| Scene | Format | Built from |
| --- | --- | --- |
| [`trojan-horse`](scenes/trojan-horse.json) | A wooden horse sits inside the walls. The city celebrates around it, until it cracks open and the soldiers pour out. | a breakable `polygon` (`hp`) full of one team, inside a ring of the other |
| [`noahs-ark`](scenes/noahs-ark.json) | Twelve pairs of animals have thirty seconds to find the ark before the water reaches them. How many get aboard? | an ark zone that boards animals, a rising flood, upward gravity |
| [`rush-hour`](scenes/rush-hour.json) | Two streams of cars meet at a crossroads with traffic lights that swing open and shut. Every touch is a crash. | two `emitter` streams, traffic lights on `move: stops`, a crash is `damage` |
| [`checkout`](scenes/checkout.json) | Three checkout lines and you picked the middle one. Every till opens at its own pace. Should you have switched? | three lanes of piled balls, tills (`solids()`) that open on their own rhythm |
| [`rent-is-due`](scenes/rent-is-due.json) | One ball, three coins that keep jumping around the room and $1,200 to find before the first of the month. | coin zones that jump away when collected, `endOn: score` with a `target` |
| [`group-project`](scenes/group-project.json) | Five names on the project. One ball does all the work while four sleep in the corner. Due in thirty seconds. | `brickwall` + one worker ball, four `frozen` sleepers who wake at the end |
| [`snooze`](scenes/snooze.json) | The alarm opens the door for a second and a half every nine minutes. The sleepy ball keeps missing it. | a gap that opens for 1.5 s every 9 s (`shrinkGap` on the `timeline`) |
| [`last-slice`](scenes/last-slice.json) | Six hungry friends, one last slice under a spinning cover with a single opening. Whoever gets in first eats. | a race to a `finish` zone under a spinning cover with one opening |
| [`whack-a-mole`](scenes/whack-a-mole.json) | Moles pop up from nine holes and four hammers bounce around the board. Twenty whacks before the bell? | moles that pop in and out (script), hammers score with `ctx` bounce rules |
| [`high-score`](scenes/high-score.json) | One pinball, three lives and every bumper worth points. Play until the last ball drains. | the `multiball` table with `lives: 3` and bumpers worth points (`ctx.solid`) |
| [`sliding-doors`](scenes/sliding-doors.json) | Eight marbles drop through seven floors, each with one trapdoor that slides open on its own rhythm. Timing is everything. | seven sloped floors, each with a trapdoor on `move: stops` |
| [`paddle-duel`](scenes/paddle-duel.json) | Two computer paddles that are almost good enough. The ball speeds up with every return. First to five. | two script-driven paddles (`mvy`), goal zones, first to 5 |

**New moods** (40 more). Each reuses a mechanic from above with its own hook, look, sound and captions, so it plays as a different video: a samurai duel, a tsunami, a submarine hunted by sound, lanterns at New Year, Orpheus climbing out of the underworld, a dead mall, a gas station at 3 a.m.

*Film and TV*

| Scene | Format | Built from |
| --- | --- | --- |
| [`samurai-duel`](scenes/samurai-duel.json) | Two swordsmen in ink and red on rice paper, autumn leaves falling. Neither moves first. Then both do. | extends `rivals`: two swords, ink on rice paper, falling red leaves, `wind` drone |
| [`ship-in-a-storm`](scenes/ship-in-a-storm.json) | A little ship in a bottle, tossed by a storm that keeps turning the sea sideways. Thirty seconds to find the neck of the bottle. | extends `hexagon-escape` + `gravity-spin`, `rain` backdrop and drone |
| [`dogfight`](scenes/dogfight.json) | Red squadron and gold squadron, four fighters each, firing across open space. Last squadron flying wins. | two squadrons of `bow` fighters in open space, `stars`, `organ` drone |
| [`tsunami`](scenes/tsunami.json) | The sirens went off ten minutes ago. Eight people climb rooftops and water towers while the sea keeps coming in. | extends `floor-is-lava`: a blue flood, `rain`, Moonlight Sonata |
| [`avalanche`](scenes/avalanche.json) | Eight climbers scramble up ledges while an avalanche fills the valley behind them. Three lives each; the mountain is patient. | extends `floor-is-lava`: a white flood, `snow`, `wind` drone |
| [`update-2-0`](scenes/update-2-0.json) | Two robots wake up in a room of twenty-eight humans. Every touch installs the update. Can anyone stay offline? | robots `convert` humans with a `chance`, `matrix` backdrop, `glitch`, terminal captions |
| [`unanimous`](scenes/unanimous.json) | Twelve jurors, six guilty and six not guilty, argue in a locked room. Every bump might change a mind. It has to be unanimous. | two juries that `convert` each other on a low `chance`, a wood-paneled room |
| [`chef-30-seconds`](scenes/chef-30-seconds.json) | Twenty-four ingredients rain into a pot with a whisk spinning inside. Somewhere in there is dinner. | ingredients poured into a pot with a spinning whisk, a 30 s `clock` |
| [`cryosleep`](scenes/cryosleep.json) | Year 2187. Forty-nine crew asleep in their pods, and one alarm that wakes them one by one. | extends `chain-reaction`: pods waking one by one, `choir` drone |
| [`dont-go-upstairs`](scenes/dont-go-upstairs.json) | A dusty old house, five kids playing hide and seek, and a ghost who only moves while the lights are out. | extends `hide-and-seek`: a 👻 mimic in a flickering old house, `organ` |
| [`silent-running`](scenes/silent-running.json) | A submarine creeping out of four rings of black water. Something out there hunts by sound, and every bump against the hull is a ping. | extends `it-hears-you`: a submarine hunted by sound, `bokeh` bubbles |
| [`lighthouse`](scenes/lighthouse.json) | A storm, a lighthouse and five rings of black rock. The light only reaches so far. Keep the lamp lit until the boat is out. | extends `ring-escape`: a boat in the dark, a light that shrinks (`lightEnd`), `rain` |
| [`dont-look-back`](scenes/dont-look-back.json) | Orpheus climbs a thousand rings out of the underworld with Eurydice one step behind. If he stops, if he turns, he loses her. | extends `your-shadow`: Orpheus climbing a thousand rings with Eurydice as his shadow |

*Holidays and seasons*

| Scene | Format | Built from |
| --- | --- | --- |
| [`trick-or-treat`](scenes/trick-or-treat.json) | A jack-o’-lantern bounces from door to door collecting candy before the porch lights go out. Twelve treats to fill the bag. | extends `rent-is-due`: a jack-o’-lantern collecting candy, `embers` |
| [`lanterns`](scenes/lanterns.json) | Hundreds of paper lanterns rise into the night and gather at the top of the sky for the New Year. | extends `eruption` with upward gravity: lanterns that rise and gather |
| [`festival-of-lights`](scenes/festival-of-lights.json) | One small flame. Every bounce it splits, until sixty-four lights fill the dark for Diwali. | extends `split-swarm` in gold, `bloom` and `bokeh` |
| [`pass-the-gravy`](scenes/pass-the-gravy.json) | The gravy boat goes around the table on every bump. Whoever is holding it when the timer dings has to do the dishes. | extends `hot-potato`: a gravy boat, family names, autumn colors |
| [`penguin-curling`](scenes/penguin-curling.json) | Eight penguins belly-slide up the ice one at a time, knocking each other out of the house. Closest to the button wins the fish. | extends `curling` with 🐧 stones and `snow` |
| [`first-day`](scenes/first-day.json) | First day of school, seven new kids and six desks. When the bell rings everyone scrambles for a seat. | extends `musical-chairs`: desks, a bell, London Bridge |
| [`exam-week`](scenes/exam-week.json) | The whole textbook as a wall of bricks and one ball cramming through it chapter by chapter before the exam. | extends `brick-breaker` on a white page, chapter captions on `break` |
| [`spring-cleaning`](scenes/spring-cleaning.json) | Two hundred dust bunnies swirl into the vacuum from both sides of the room. Satisfying, in a domestic way. | extends `vortex-drain` in pastel dust |
| [`beach-push`](scenes/beach-push.json) | Six in red and six in blue shove a giant beach ball across the sand. Every goal resets it; most at the buzzer wins. | extends `push-war` with a beach ball and a `sun` backdrop |

*Music*

| Scene | Format | Built from |
| --- | --- | --- |
| [`mosh-pit`](scenes/mosh-pit.json) | Thirty in the pit, the floor shrinking, every collision costs a point. Blood-red lights and a riff that keeps getting faster. | extends `last-circle` in blood red with `glitch` and heavy shake |
| [`disco`](scenes/disco.json) | A mirror ball bounces the Can-can on the beat under spinning colored lights. Every bounce, a new color. | extends `music-bounce`: the Can-can in rhythm lock, a 🪩, a new color each bounce |
| [`last-set`](scenes/last-set.json) | A smoky club, a single spotlight and a piano playing to the last table. The ball draws the room one note at a time. | extends `string-art`: a smoky club, The Entertainer on piano, `vinyl` crackle |
| [`evensong`](scenes/evensong.json) | Fifteen golden bells swing out of step and back in again, under a choir in an empty cathedral. | extends `pendulum-wave` in gold under a `choir` |

*Places*

| Scene | Format | Built from |
| --- | --- | --- |
| [`scramble-crossing`](scenes/scramble-crossing.json) | Neon signs, rain and two streams of umbrellas crossing at once when the lights change. Nobody collides. Almost nobody. | extends `rush-hour` without crashes: neon, `rain` backdrop and drone |
| [`mind-the-gap`](scenes/mind-the-gap.json) | Seven floors of platform doors under a city, and eight commuters late for work. The doors open on their own time. | extends `sliding-doors`: eight late commuters, `hum` drone |
| [`are-we-there-yet`](scenes/are-we-there-yet.json) | Eight cars of one family on a seven-level road trip through toll gates that open on their own schedule. | extends `sliding-doors`: a family of cars, `sun` backdrop, a caption every 30 bounces |
| [`the-mall`](scenes/the-mall.json) | A spinning food court under a pink sunset, a fountain that still runs, and a synth playing to no one. The mall is still open. | extends `hexagon-escape`: `vaporwave`, `sun`, a slowed synth in a big hall |
| [`pump-4`](scenes/pump-4.json) | A gas station at 3 a.m., one flickering tube light, the buzz of the cooler. A ball that wants to go home. | extends `hexagon-escape`: `darkness`, `flicker`, `hum`, a VHS stamp |
| [`oasis`](scenes/oasis.json) | Six thirsty camels and one oasis behind a turning dune with a single gap. First to drink wins. | extends `last-slice`: camels, a turning dune, `wind` |
| [`pollination`](scenes/pollination.json) | One bee, three flowers that bloom somewhere new every time she lands, and a hive that needs twelve visits before dusk. | extends `rent-is-due`: a bee and flowers that bloom somewhere new |

*Feelings*

| Scene | Format | Built from |
| --- | --- | --- |
| [`burnout`](scenes/burnout.json) | Every wall it hits takes a little more out of it. Five rings to get through before it runs out of energy entirely. | extends `ring-escape`: every bounce slows it (`speedUp` 0.988), escape captions for the weekdays |
| [`first-love`](scenes/first-love.json) | Year nine. Two seats apart by the window, each stuck in their own circle. Every bounce brings them a little closer. | extends `long-distance` in pink, petals, Canon in D |
| [`last-summer`](scenes/last-summer.json) | Four friends racing out of the same five rings every evening of the summer of 2009. Nobody knew it was the last one. | extends `ring-escape` + `versus`, `vinyl` drone, a VHS stamp |
| [`y2k`](scenes/y2k.json) | Chrome rings, bubblegum colors and a dial-up countdown to the new millennium. Will the ball make it out before the bug hits? | extends `ring-escape`: chrome double rings, glass balls, a `grid`, dial-up captions |
| [`nevermore`](scenes/nevermore.json) | A bat in five black and violet rings at midnight, a choir humming somewhere below. Quoth the bounce: nevermore. | extends `ring-escape`: a bat in violet rings, a `choir`, lines from the poem |
| [`corecore`](scenes/corecore.json) | One ball becomes a hundred and twenty-eight while the captions flick through everything you scrolled past today. | extends `multiply` with a run of half-remembered captions and `glitch` |
| [`mochi`](scenes/mochi.json) | Little round mochi drop into the jar. Two of the same size squish into a bigger one, all the way up to the giant. | extends `merge-jar` in pastel, a caption for every tenth squish |

## The Director

Click **Director** in the studio. Pick a story, set when the climax should land, and click **Find the best runs**. The Director simulates every candidate in Web Workers (300 runs of a 30 s scene take well under a second), optionally nudging ball speed and container spin by up to ±10%, then refines around the best five.

| Story | What it rewards |
| --- | --- |
| Slow burn | Climax near the target, near-misses building toward it, no dead stretches |
| Last-second escape | Climax almost exactly on the target, lots of near-misses |
| Beat the clock | Scenes with a `clock`: the climax lands 0.3–1.5 s before zero after rising near-misses; running out of time scores low (default story and target for clock scenes) |
| Chaos | As many hits and balls as possible |
| Comeback | Races and battles where the lead changes and the winner was behind at halftime |
| In time with the song | Bounces that follow the MIDI song's note timing |
| Perfect loop | A stretch whose last frame matches its first (sets the loop window for export) |
| Underdog | Team formats where the side behind at halfway takes over |
| Photo finish | Races won by a hair |
| Destruction | Lots of breaks, with the last one near the target |

The best nine play side by side. **Use** makes one the scene's seed (plus `world.speedScale` / `world.spinScale` tweaks; **Save to file** keeps them). **Export** queues it, and **Review one by one** opens the swipe view.

### Batch production

In the Director's **Batch** row:

- **Make remixes** builds 4–12 versions of the scene (new palette, background, instrument, melody, and a little speed and spin) and directs each one. **Save** keeps a remix as its own scene file; **Export** queues it.
- **Build tournament** (battle scenes) runs a knockout bracket for the names you list. Each match is a one-on-one battle that extends your scene, with a seed picked for a close fight near your target length. Winners advance, and **Save all as scenes** writes the bracket to `scenes/`. From the terminal:

```bash
npm run tournament -- country-battle "Brazil,Japan,France,Canada,Italy,Mexico,Kenya,Sweden" --name world-cup
```

Every queued export saves `exports/<name>.mp4`, `<name>.txt` (hook, caption, hashtags), `<name>.scene.json` (the exact scene, to remake or extend it later), and a row in `exports/log.csv`.

### Custom rule scripts

A rule (or timeline entry) can run JavaScript instead of, or as well as, built-in actions:

```json
{ "on": "wake", "script": "ctx.other.frozen = true; ctx.ball.color = ctx.other.color;" }
```

Scripts get `ctx.ball`, `ctx.other`, `ctx.container`, `ctx.zone` (for `zone` events), `ctx.world` (`balls()`, `spawn()`, `do(action)`, `gravity(x, y)`, `end()`, `kill(ball)` to knock a ball out, `setVelocity(ball, vx, vy)` to set any ball's speed and keep it, `score(ball, n)`, `teamScore(name)`, `respawn(ball)`, `freeze(ball)`, `zone(i)` for the balls inside zone i, `zones()` to switch a zone off or relabel it, `solids()`), seeded `ctx.rng`, and a persistent `ctx.state`. `Math.random`, `Date`, timers and network access aren't available, so runs stay deterministic. The full reference is in [`src/engine/script.ts`](src/engine/script.ts). The studio runs scripted scenes headless in a Worker first, so a script that loops forever fails there instead of freezing the page.

Scripts are code: like any code, only run scene files you trust.

### Text, photos and emoji

The **Look** tab covers everything visible that isn't physics:

- **Text:** title and subtitle (empty = none), font (clean, rounded, serif, mono, bold condensed), text color, and the size and position of the title, counter and ball names. Switches for the timer, the winner banner, hit points and bin counts, and a counter picker (bounces, balls left, escaped, none).
- **Colors and background:** background and ring colors, and a **background picture** (cropped to fill, with a darken slider so balls stay readable).
- **Balls:** for each ball, a name, an **emoji** (🍕, 🔥… flags like 🇧🇷 render on Mac; the country battle uses them) and a **photo**. Photos are cropped into the ball's shape and turn with it; the winner banner shows the winner's photo or emoji.

Drop pictures (PNG, JPG, WebP, GIF, SVG) anywhere on the studio to add them to `images/`. In a scene file:

```json
{ "type": "ball", "count": 2, "labels": ["Cat", "Dog"], "images": ["cat.jpg", "dog.jpg"] },
{ "type": "ball", "emoji": "🍕" }
```
```json
"style": { "backgroundImage": "sky.jpg", "backgroundDim": 0.4 },
"overlay": { "title": "Cat vs Dog", "font": "condensed", "titleSize": 96, "titleY": 220, "timer": false }
```

### Picture reveal, slow motion and the camera

- **Picture reveal:** set `style.reveal` to a `text` or an `image` from `images/`. The studio runs the scene once, sees where every ball lands, and colors each ball by the word or picture at its landing spot. Colors don't touch the physics, so the real run lands the same way and the picture appears. The Look tab has a Picture reveal section for it.
- **Slow motion:** `camera.slowmo` (video seconds, around the climax, starting `slowmoLead` before it) and the `countdown` intro change how many physics steps go into each frame, never the physics. One timing plan (`src/engine/timing.ts`) drives the preview, the export and the soundtrack, so a slow-motion export keeps picture and sound in sync.
- **Camera:** `camera.mode: "zoomOut"` frames the innermost ring the ball is still inside, so a hundred rings fit a vertical video. `follow` keeps the action centered, and `shake` kicks on breaks, escapes and knockouts.

### Rhythm lock

Turn it on in the **Music** tab, or set `"audio": { "melody": "midi:<song>", "rhythmLock": true }`. It works for any scene with one ball bouncing in a ring or polygon, with or without gravity (it can't work with several balls: their bounces can't all land on the beat, and the tab says so). After every bounce the engine flies the ball's next path ahead and sets its launch speed so it hits the wall exactly when the next note is due. Under gravity there can be several speeds that work; it picks the one closest to the current speed, so the motion stays smooth.

Some paths can't hit a particular beat (a ball skimming along the wall, say), so not every seed stays in time. **Find a seed that stays in time** (or the Director's *In time with the song* story) tries 150 seeds and keeps the best; with it, ring escapes, gravity flips, polygons and the bouncing square typically land 85–100% of notes on time. The tempo is chosen automatically between half and double the song's own; the Tempo slider overrides it.

### Multitrack songs

A MIDI file usually has several tracks (melody, piano, bass…). The **Music** tab lists them with their real names, instrument, range and note count, each with a ▶ preview:

- **Bounces play**: the melody track, auto-detected (the busiest high, single-line part, so a chordal piano part doesn't win just by sitting higher), or any one track, or everything merged. **Play chords** plays every note struck together instead of just the top one.
- **Backing** (with rhythm lock): the other tracks play in time underneath, each switchable, with its own volume. Without rhythm lock the bounces have no timing to follow, so backing is off.
- Drum tracks are skipped (they have no notes to play on a bounce), and the tab says so.

In a scene file: `"parts": [2]` picks the bounce track (default: the detected melody), `"backing": true` turns backing on, `"backingParts": [0, 3]` limits it, `"backingVolume": 0.5`.

The songbook lives in [`scripts/songbook.ts`](scripts/songbook.ts) in a compact note notation; `npm run songs` regenerates `songs/*.mid` and `songs/songs.json`.

### Quick settings

Each scene's ready-made variations live in `quick/<scene>.json`, never in the scene file. A quick setting is a small layer applied on top of the scene before it resolves:

```json
{
  "$schema": "../quick.schema.json",
  "quick": [
    {
      "name": "Red vs blue",
      "emoji": "🆚",
      "kind": "twist",
      "note": "Two balls race through all five rings. First one out wins.",
      "seed": 239,
      "modifiers": [{ "use": "versus", "count": 2 }],
      "patch": { "overlay": { "title": "Red or blue?" } }
    }
  ]
}
```

- `patch` deep-merges like `extends`.
- `set` takes dotted paths for one item in a list (`"entities.1.count": 10`).
- `modifiers` are added after the scene's own.
- `seed` is the run the Director picked. `story` and `target` choose how it is judged; by default rhythm-locked scenes stay in time and clock scenes beat the clock.
- `kind` colors the card's key: pace, look, sound, twist or vibe.

In the studio, picking a card (or pressing its number) shows that variation without making it an unsaved change. Tweaks on top of a quick setting **Save to quick setting**, and **＋ Save as quick setting** turns your current changes into a new one. **Find a better seed** re-runs the Director for the active card. **Export all** queues the original and every quick setting with the Create tab's export settings, named `<scene>-<quick>-seed<N>`.

```bash
npm run quick                              # check every quick setting: resolve, run, score
npm run quick -- ring-escape --tune        # tune each one's seed and write it back (each gets a different run)
npm run quick -- --tune --shard 2/8        # split a full re-tune over several processes
```

## Finding the perfect seed

The engine runs a 30-second scene headless in a few milliseconds, so you can search seeds before you watch anything:

```bash
npm run sim -- ring-escape --seeds 1-500 --target 30
```

This lists the seeds whose climax (first escape, last elimination, or fill) lands closest to 0:30, along with each winner. Put the one you like in the scene's `seed` field (or type it into the studio).

```bash
npm run sim -- ring-escape              # summary of one run
npm run sim -- ring-escape --events     # every bounce, escape and hit, timestamped
npm run sim -- ring-escape --resolved   # the scene after extends, modifiers and prefabs
npm run sim -- ring-escape --director slow-burn --target 30 --vary 0.1   # the Director, headless
npm test                                # every scene resolves and replays identically
npm run fuzz                            # stress test: every scene × seeds, every modifier, random combos
npm run schema                          # regenerate scene.schema.json and quick.schema.json
```

## Ask Claude

The studio has a prompt box. Type what you want, such as *"make the gap shrink faster and use bell sounds"* or *"a new video: three balls race out of a hexagon, named after planets"*, and Claude edits or creates the scene while you watch. The preview updates the moment the file is written, without a page reload.

- **Runs on your Claude plan, not API credits.** The dev server runs the [Claude Code](https://claude.com/claude-code) CLI (`claude -p`) in this folder, with `ANTHROPIC_API_KEY` removed from its environment. You need Claude Code installed and logged in (`claude`, then `/login`).
- **Scoped.** In the prompt box Claude can only read the project, edit files in `scenes/`, and run `npm run sim` / `npm test`. Everything else is denied automatically.
- **Fast or Smart.** Fast (Haiku) for quick edits, Smart (Sonnet) for new formats. Follow-up prompts on the same scene continue the same conversation; **New chat** starts fresh.
- **History and undo.** Every version of every scene (from Claude, slider saves, or your editor) is kept in `.studio/history`. **Undo last change** or restore any version; restoring adds a new version, so nothing is ever lost.
- **It learns your taste.** **Like** / **Dislike** (with an optional note) append to `.studio/taste.md`, which Claude reads before making scenes.

You can also skip the prompt box and talk to Claude Code directly in this folder ("folder mode"). It follows the same conventions from [`CLAUDE.md`](CLAUDE.md): start from the closest preset, validate with `npm run sim`, tune the seed, and look at exact frames with `studio.capture()`.

`npm run eval:ai` runs ten typical requests through the prompt-box path and reports how many produce valid scenes and how quickly the first scene write lands. Last run (Fast model, Claude Code 2.1.87): **10/10 valid on the first try, median 7.6 s to the first preview update**, 9–30 s per request in total. A follow-up edit to an existing scene ("make the ring red") updated the preview in about 3 s.

## How it works

```
scenes/*.json ─► resolveScene: extends ─► modifiers ─► prefabs ─► zod validation
                                                                     │
                                         World (240 Hz physics) ◄────┘
                                                │
                                            event log
          ┌──────────────────┬──────────────────┼───────────────────┐
          ▼                  ▼                  ▼                   ▼
      Renderer          SoundMapper        Stats / UI          sim CLI
    (Canvas 2D)    (melody, MIDI, synth)
          │                  │
          └──── MP4 export: re-simulate, draw every frame,
                WebCodecs H.264 + offline-rendered AAC, mp4-muxer
```

- **`src/engine/`** holds the simulation: scene schema, the scene language (`source.ts`, `modifiers.ts`), seeded RNG, and the physics world. It has no DOM dependencies and runs in Node.
- **`src/render/`** draws a world onto a 1080×1920 canvas. Effects are driven only by the event log and a seeded RNG, so the export matches the preview.
- **`src/audio/`** maps events to notes, reads MIDI files, and synthesizes sound with Web Audio. The same code drives live playback and the offline mixdown.
- **`src/export/`** handles the frame-by-frame MP4 encoder and deterministic still frames.
- **`src/director/`** holds the Director: run scoring and story templates (`score.ts`, also used by the CLI), the Web Worker pool, the Critic, remixes, tournaments, captions, and the script preflight.
- **`src/ui/`** holds the sliders, prompt box, history, music panel, Director view, swipe review, and export queue.
- **`server/`** holds the dev-server endpoints, including the Claude Code runner (`claude.ts`) and scene history.

Export runs the scene twice: a headless pass that learns the length and every event (for the soundtrack), then a rendering pass. Both must end on the same state hash, which the studio reports after each export.

## Roadmap

1. **Core engine and export** (done)
2. **Scene language:** inheritance, modifiers, prefabs, sliders, MIDI, 13 formats (done)
3. **AI through Claude Code:** prompt box on your own plan, version history and undo, taste notes (done)
4. **The Director:** story-scored seed search in Web Workers, variant grid, swipe review, export queue, MIDI upload / part picker, rhythm lock (done)
5. **Full studio:** all 16 catalog formats, custom rule scripts, WebGL crowds, perfect loops, the Critic, remixes, tournaments, captions and run logs (done)

## License

[MIT](LICENSE). The bundled melodies (*Ode to Joy*, *Für Elise*, *Minuet in G*) are in the public domain.
