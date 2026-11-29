# Ball Escape Studio: notes for Claude Code

A browser studio for making ball-physics shorts. Scenes are JSON files in `scenes/`; the studio (`npm run dev`, http://localhost:5173) hot-reloads them.

## Making or changing a scene ("folder mode")

When the user describes a video idea:

1. **Start from the closest preset** (see the README's preset table). Prefer `"extends": "<preset>"` plus `"modifiers"` over copying. Only write a scene from scratch when nothing is close.
2. Write `scenes/<kebab-name>.json` with `"$schema": "../scene.schema.json"`, a `category`, a one-line `description` (what happens, for the scene browser; not inherited by scenes that extend it) and a few vibe `tags`. Field reference: `src/engine/scene.ts` (primitives), `src/engine/source.ts` (extends, prefabs), `src/engine/modifiers.ts` (modifiers and their options).
3. Check it: `npm run sim -- <name>`. Parse errors list every bad field by path; unknown keys are errors. `npm run sim -- <name> --resolved` shows what the engine actually runs.
4. Tune the seed with the Director: `npm run sim -- <name> --director <story> --target <seconds> [--vary 0.1]`, where story is slow-burn, last-second, beat-the-clock (scenes with a `clock`; `--target` defaults to just before zero), chaos, comeback, music-sync, underdog (teams), photo-finish (races) or destruction (breakables). It prints the best seeds with their facts and a ready-to-paste `seed` (and `world.speedScale` / `spinScale` when `--vary` is on). For a plain timing search, `--seeds 1-300 --target <s>` also works. Aim for 20–45 s unless asked otherwise.
5. To look at a frame, run in the browser page: `await studio.capture('name', 12.5)`. It saves the exact export frame at 12.5 s to `captures/name.png`; read the image to check it.
6. Run `npm test` before finishing.

7. Give a new scene quick settings: write `quick/<name>.json` with about five variations (see below) and tune them with `npm run quick -- <name> --tune`.

When you are running from the studio's prompt box, extra instructions are appended (see `server/claude.ts`): you may only edit `scenes/` and run `npm run sim` / `npm test`, and you should write the scene file first so the preview updates, then validate.

If `.studio/taste.md` exists, read it: it lists videos the user liked or disliked (with their notes). Lean toward what they liked.

When a format needs behaviour the built-in actions can't express, write a rule `script` (API in `src/engine/script.ts`) before touching engine code. Keep scripts short, deterministic (use `ctx.rng`, never `Math.random`), and set velocities directly: the engine re-bases energy after a script runs.

TikTok exports: the studio's Preset (Studio / TikTok), Frame rate (60 / 30) and "TikTok-safe style" controls, or `studio.exportTikTok({ fps, safe })` / `studio.exportAB()` in the page. The tiktok preset renders a near-lossless intermediate in the browser and the dev server re-encodes it with ffmpeg/libx264 (`server/transcode.ts`); `npm run tiktok -- <file.mp4>` does the same to any MP4. The safe style (`src/render/look.ts`) changes drawing only, never the World.

Other tools: `npm run tournament -- <battle-scene> "A,B,C,D"` writes a knockout bracket as scene files. The Director's `perfect-loop` story prints a ready-to-paste loop window. The studio's Critic panel lists problems with the current run; fix those first when asked to "improve" a scene.

Reaching for code is the last resort. If a format truly needs a new engine capability, add it as a general primitive (entity, action, rule event, or modifier), then express the format as a scene file.

## Scene conventions

- The canvas is 1080×1920. The default container center is (540, 960). Keep play areas within about x 60–1020 and y 470–1450 so the title (first line at y 320 or lower, the clock under it) and counter (y 1540 at most) stay clear. Every render keeps text in that centered band (`TEXT_BAND` in `src/render/look.ts`, 840 px wide), clear of TikTok's top bar, caption and button column, so a scene's `titleY`, `clockY` or `counterY` outside it is clamped.
- Angles in scene files are degrees (0 = right, 90 = down); `spin` is rad/s (positive = clockwise).
- A ball must fit its exit to escape: the ring gap's arc length (radius × width in radians) has to exceed the ball's diameter plus the ring thickness.
- Modifiers set what their format needs (for example `multiply` forces `endOn: never`). Later modifiers and explicit rules still apply on top.
- `extends` merges objects key by key but replaces arrays: a child that sets `entities` must list all of them.
- Overlay titles should be short hooks ("Can it escape?", "5 rings. 1 ball."). Text style lives in `overlay` (font, textColor, titleSize, titleY, counterSize, counterY, labelSize).
- Pictures live in `images/` and are referenced by file name: ball `image` / `images` (per ball, cycled), `style.backgroundImage` (+ `backgroundDim`). Emoji: ball `emoji` / `emojis` (flag emoji render on Mac; on Windows they show as letters). Never invent image file names: list `images/` first.
- Songs: `"melody": "midi:<name>"`. The songbook (`songs/songs.json` lists titles; source in `scripts/songbook.ts`, regenerate with `npm run songs`) has 27 public-domain pieces; songbook songs put the melody in part 0 and the bass in part 1, and `parts` defaults to the detected melody track anyway. Users can drop their own `.mid` files into `songs/`. With rhythm lock, `"backing": true` plays the other tracks in time (`backingParts`, `backingVolume`).
- `audio.rhythmLock: true` keeps every bounce on the beat. It needs exactly one ball and a ring or polygon (gravity is fine); `rhythmLockStatus()` in `src/engine/world.ts` says whether it applies. Pick the seed with `npm run sim -- <name> --director music-sync`, since not every seed stays in time.
- Keep `keepEnergy: true` for bouncing formats; use `keepEnergy: false` with restitution below 1 and some `friction` for things that settle (Plinko).

## Quick settings

- Each scene's ready-made variations live in `quick/<scene>.json` (schema `quick.schema.json`, code `src/director/quick.ts`). The Tune tab shows them as cards; picking one is a layer, never an unsaved change to the scene file.
- Fields:
  - `name`, `emoji`, `kind` (pace, look, sound, twist, vibe) and a one-line `note`.
  - `patch`: deep-merged like `extends`.
  - `set`: dotted paths, e.g. `"entities.1.count": 10` or `"modifiers.0.amount": 2.2`.
  - `modifiers`: appended to the scene's own.
  - `seed`, plus optional `story` and `target` for how it's judged.
- A good set mixes kinds:
  - A pace change: `story: "last-second"` with `target` = clock − 0.25 for a buzzer beater, or a shorter clock with higher `world.speedScale` / `spinScale`.
  - A twist: `versus`, more balls, a stronger force, a harder gap.
  - A look: the `palette` modifier, plus an instrument.
  - A vibe: `lofi`, `arcade`, `asmr`, `hype`, `dreamcore`, `vhs`, `lights-out` + `heartbeat`.
  - Song swaps for rhythm-lock scenes.
- Give a twist a new short hook in `patch.overlay.title`.
- `npm run quick -- <scene> --tune` picks each seed (600 candidates, never a seed the scene or a sibling already uses) and writes it back. `npm run quick` checks them all; `npm test` resolves them. Fix a WARN by changing the design (easier or harder), not by forcing a bad seed.
- Renaming, duplicating or deleting a scene in the studio takes its quick file along.
- `endOn: firstOut` is the first ball out of every ring (the `versus` race through nested rings).

## V2 building blocks

- Formats by family (`category` on the scene: escape, destruction, battle, teams, forces, surreal, horror, chaos, satisfying, music). The README's preset tables list all 211.
- Destruction: ring `hp` or `segments`/`segmentHp`, breakable `wall`/`peg` `hp`, `brick` (or the `brickwall` prefab), `endOn: cleared`.
- Teams: declare `teams` (name, color, emoji, `beats`), give balls `team`/`teams`. Conversion is the `convert` action (`chance` slows it); `endOn: oneTeam`; counter `teams`. A `territory` board repaints cells (Pong wars); team balls need a contrasting `color` because they take their team color otherwise.
- Forces and fields: `force` (attract, repel, vortex, wind; `swallow` makes a black hole, `growForce` makes it hungrier), `portal`, `spinner` (paddles; `deadly` blades), bumpers (`boost`), `zone` `kill` (drains) and `finish` (`endOn: finish`), `emitter` (pours balls; `loop` keeps a count alive).
- Ball tricks: `split`, `absorb`, `merge` (by `level`), `clone`, `moveGap`, `addGap`, `addSide`, `shrinkContainer`, `recolor`, `end` actions; `copies` + `jitter` for butterfly-effect ghosts that never touch; weapon `kind` (sword, dagger, spear, hammer, scythe, bow, unarmed) powers up per hit.
- Chaos: `pendulum` (1 or 2 arms; `count` + `spread` for chaos; `wave` for pendulum waves). A scene may have only pendulums or emitters and no balls.
- Look: `style.theme` fills unset colors and styles. Also `ballStyle`, `ringStyle`, `trailStyle`, `colorMode`, `lines` (string art), `backdrop`, `bloom`/`vignette`/`grain`/`scanlines`/`chromatic`/`confetti`.
- Clock: `clock` (`seconds`, `final`, `rush`, `rushEvery`) is a countdown to beat. It sets `duration.max` to seconds + tail, ends the run at zero with `endReason: timeUp`, and fires `rush` actions through the red, ticking final stretch so the climax tends to land just before zero (a ring exit widening with `shrinkGap` amount < 0, or `speedUp`). It draws as big countdown digits under the title with a draining bar (`overlay.clock`, `clockY`, `clockSize`; `overlay.timer` is only the elapsed timer for scenes without a clock). Most presets with something to beat have a clock; give new escape, destruction, battle and takeover scenes one too, and pick its `seconds` as a round number a little past the natural climax. The `clock` modifier picks a rush for the format. Tune with the `beat-the-clock` story; time-up runs score low in every story.
- Camera and time: `camera` (`mode`, `zoom`, `shake`, `slowmo` in video seconds, `slowmoFactor`, `slowmoLead`, `countdown`). Timing lives in `src/engine/timing.ts`; never make the physics depend on it.
- Text: overlay `endCard`, per-bounce `reveal` text, `progress`. Picture reveal is `style.reveal` (`text` or `image`); the studio fills `style.revealColors`.
- Sound: 10 instruments (meow included), `pitchBy`, `climax` (drop, swell, gong), `eventSounds`.
- Director stories for these: `underdog` (teams), `photo-finish` (races), `destruction` (breakables). Tune with `npm run sim -- <name> --director <story> --target <s>`.
- New V2 randomness uses the `act` stream in `world.ts`, separate from V1's streams, so V1 scenes keep their exact runs. Keep it that way: new state goes into `hash()` only when present.

## Atmosphere, story and media vibes

- The 57 media-inspired scenes (README: "Inspired by movies, games, music and the internet") borrow a feeling people already have (a space film's awe, a boss fight, a buzzer beater, a nature documentary, a doomscroll) and express it with the parts below. Start a new one from the closest of them.
- `style.backdrop`: `rain`, `snow` (pink `backdropColor` makes petals), `embers`, `sun` (a striped synthwave sun), `matrix`, `bokeh`, plus the older stars, grid, gradient, ripples. Drawn from the renderer clock and its own seeded motes, so the export matches.
- `audio.drone`: `organ` (slow minor progression), `rain`, `wind`, `vinyl` (crackle), plus shepard, hum, choir, heartbeat. The `lofi` modifier now keeps a scene's rain/snow/bokeh and adds vinyl crackle.
- `overlay.captions`: `[{ at, text, for? }]`, typed out on world time above the counter (`captionY`, `captionSize`). To sync a caption with an event (a reset, a break), tune the seed first, then read the time from `npm run sim -- <name> --events`; quick settings with their own seeds should drop event-timed captions.
- Palettes added for vibes: matrix, bubblegum, cyberpunk, western, meadow, blood, abyss, autumn, festive, aurora (some set a backdrop).
- Stalker `listen: <s>`: a chase stalker that moves only for that long after any wall bounce (it hunts by sound). `style.catchFlash: false` turns a catch's red flash and shriek into a splash and a gulp (animals, games).
- Scripts: `ctx.world.kill(ball)` eliminates a ball (counts for `lastStanding`); `ctx.world.setVelocity(ball, vx, vy)` sets and keeps any ball's velocity, which timeline scripts need (only the event's own balls are re-based automatically).
- Lethal obstacles in a bouncing format kill most runs: check the spread with seeds before tuning (`--seeds 1-300`), and prefer non-lethal obstacles plus a clock when deaths dominate.

## Thousands of rings and weird sound

- `strata` prefab (`source.ts`): up to 20,000 rings in strata. Gaps line up within a stratum (one gap per ring with `repeat`, so huge rings stay cheap), strata thicken outward, and `fall` / `fallDrag` lean each shaft so a ball dropping from rest stays in it. It has its own layout `seed`, separate from the scene seed, so the Director varies the run but not the geometry. Ring options it uses: `repeat` (gaps repeat evenly around the ring) and `oneWay` (no falling back in).
- The falling formats use `world.gravity: 0` with a `force` of `kind: radial` (constant outward pull, set `fall` to its strength), `keepEnergy: false`, restitution about 0.45 and `damping` about 1, so the ball settles on each floor and waits for a shaft. Pacing knobs: `gapEvery`/`speed` (the wait for a hole), `layerMin`/`layerMax`/`layerCurve` (drop sizes), `gapArc` (tolerance). Probe pacing with `--director beat-the-clock`, then read the streaks.
- Camera `mode: chase` follows the lead ball at `zoom`; `orient: down|up` turns the view so the way out points down (falling) or up. It draws only the rings and arcs in view and fades the top and bottom behind the text.
- Overlay: `counter: ringsLeft`, `streak` (the −47 counter), `vhs` (PLAY ▶ and a 3 a.m. timestamp).
- Audio: `escapeStyle` (`voice`, `glitch`, `static`, `tape` are pre-rendered clips that restart on every escape and cut themselves off), `burst` + `burstAt` (a streak sound), `drone` (`shepard`, `hum`, `choir`, swelling with the clock), `reverb`. Style: `glitch` (tears on big moments), `mirror` (`x`, `y`, `quad`).
- "Make it weird" (`weirdPick` in `src/director/remix.ts`) picks a vibe and then a look, a sound and one or two twists that suit the scene. The weird modifiers:
  - `vhs`, `dreamcore`, `stutter`, `shepard`, `glitch`, `mirror`, `eyes`, `whisper`, `breathe`, `backrooms`, `tunnel-vision`, `descent`
  - `lights-out`, `stalker`, `shadow`, `watchers`, `heartbeat`, `backmask`, `music-box`, `subliminal`, `droste`, `liar`, `unease`

  Add new ones to `MODIFIERS`, to the `ok` table and to a vibe's slots. `npm run fuzz` tries random picks.

## Horror: stalkers, darkness, subliminal frames

- `stalker` entity (`world.ts`). It moves through walls and catches a ball on touch (a `caught` event; `deadly: false` only haunts). A ball that has escaped every container is safe, and when the last ball is caught the run ends with `endReason: caught`, which the Director scores as a fail. Two modes:
  - `chase`: drifts at the nearest ball (`speed`, `accel`, `maxSpeed`, `start`).
  - `shadow`: replays the `target` ball's recorded path `delay` seconds behind and closes in by `catchUp` per second down to `minDelay`. Shadows need much shorter delays in fast-moving formats: about 1 s in a descent.
  - `blink`: a chase stalker that moves only while `lightLevel(step)` (`src/engine/flicker.ts`, integer hashing) is dark. The renderer's `flicker` reads the same schedule, so it never moves on screen; give blink scenes `style.flicker`. Blink speeds are high (100–500 px/s) because it moves about 15% of the time.
  - `count`: chase stalkers spread on a `circle` (speed 0 + `deadly: false` is a ring of watchers; the `watchers` modifier builds one), or shadows each `delay` further back.
  - An `emoji` stalker is a mimic: red eyes show on it only within about 170 px of its prey.
  - A harmless stalker (`deadly: false`) scares, vanishes for 2.5 s and comes back from where it started. Nothing is caught once the run has ended (the tail).
- Scenes with stalkers or a drone emit a `pulse` event four times a second. Its `n` is the closest any stalker came to its prey in that quarter second (px between edges, -1 = none). The `heartbeat` drone races on it, the Director counts gaps under 60 px as near misses, and drones use it to keep going through quiet stretches. Stalker state goes into `hash()` only when stalkers exist.
- Drawing only (`renderer.ts`):
  - `style.darkness` + `light` + `flicker` (+ `lightEnd`: the light shrinks to it by clock zero): a dark layer with light cut out around the balls; stalker eyes are drawn after it, so they glow. With many balls, keep `light` small or the pools cover the arena.
  - `style.subliminal`: single frames timed by world time, plus forced flashes on a catch.
  - `style.droste`: the frame drawn inside itself. It blends with `darken` on pale backgrounds and `lighten` on dark ones, then redraws the balls on top.
  - `overlay.clockLies`.
  - `camera.unease`: a tilt added to the view rotation.

  All of them depend on world time, not wall-clock time, so the export matches the preview.
- `style.mirror` redraws one half (or quarter) over the rest, so the ball disappears whenever it is in the overwritten part. Use it only with a chase camera, or with symmetric action.
- Tuning a stalker scene: sweep `speed`/`accel` (or `delay`/`catchUp`) until it catches a real share of seeds, then `--director beat-the-clock`, and check the stalker's close calls in the `pulse` events, since the near-miss count also includes ring-gap misses.

## Game rules: moving walls, score, lives, event captions

- `move` on a wall, peg, brick, spinner, zone or force: `{ dx, dy, period, phase, shape, start, stops }`, the whole travel being (dx, dy). Shapes: `sine`, `pingpong`, `saw` (snaps back with zero velocity: keep balls clear of the snap), `once` (linear, then stays: a rising flood), `ease` (doors), `stops` (an elevator pausing at `stops` floors). The path is a pure function of `stepCount` (`movePath()` in `world.ts`), and collisions add the solid's velocity, so a moving wall pushes balls. Keep travel speed under about 1500 px/s. A ball pinched between a moving solid and another solid can end up on either side; make crushers `deadly` instead of relying on a squeeze.
- Zones: `points` (on entry), `perSecond` (while inside), `once: false` (counts again after leaving), `shape: circle` (the ellipse in the rect), `look` (`fill`, `outline`, `liquid`, `target`, `hidden`; `auto` keeps the old drains / finish strip / counting bins, and only `auto` zones show bin counts), `color`. A rising flood is a `kill` zone with `look: liquid` and a `move` of shape `once`.
- Score: `ball.score`, `world.teamScores`; the `score` action (`to: ball|other`) and `ctx.world.score(ball, n)`. `overlay.counter: score` draws the top three (or team totals). `endOn: score` + `duration.target`: first to the target wins; with no target the leader at clock zero (or max − tail without a clock) wins and `racesClock()` is false. Scores freeze once the run is decided. The Director's `comeback` / `underdog` add a `lateLead` signal for score scenes.
- Lives: `ball.lives` (total, 1–9). Elimination, drains, black holes, stalkers and falling off a board with no containers take a life and respawn the ball at its spawn point (a fresh random direction unless the spec fixed one). A ball that escapes every ring is never respawned. Rule event `respawn`; `ctx.world.respawn(ball)` works on any ball, even a dead one.
- Event captions: `overlay.captions[]` with `on` (an event type) instead of `at`, plus `nth`, `every`, `after`, `zone`; `{n}`, `{label}`, `{team}`, `{left}`, `{score}` in the text; 2 s on screen by default. They are fired by the renderer from the event log (`src/render/captions.ts`), so they move with the seed: prefer them over hand-timed captions for anything tied to an event.
- Script helpers: `ctx.zone`, `world.zone(i)` (balls inside now), `world.zones()` (set `.off = true` to remove a chair), `world.solids()`, `world.freeze(ball)` (woken by a hard hit: re-freeze in a `wake` rule to filter who may wake it), `world.respawn(ball)`, `world.score(ball, n)`, `world.teamScore(name)`. Rule events `zone` and `respawn`.
- Hash: mover offsets, scores and lives enter `hash()` only when a scene has them.
- Lessons from the game formats:
  - A zone counts each ball once. Goals, coins and hills that a ball visits again need `once: false`.
  - `spread` is a half-extent in both x and y (for `arrange: grid` too), and an emitter's `jitter` moves y as well as x: keep `y ± spread` inside the walls. `pegboard` columns can overlap the side walls and squeeze balls through them.
  - `friction` drags a resting ball along with a moving platform: trapdoors and pushers that should slide out from under balls want `friction: 0`.
  - In zero gravity every ball touches the floor within seconds, so a flood that starts within reach of the floor kills everything at once: start it below the floor, or pull the balls away from it (a little upward gravity).
  - Scripts that end the run should call `ctx.world.end()` (or an alias's `.end()`): `racesClock()` looks for `.end()` to know the clock is something to beat.
  - A score tie crowns nobody, and `endOn: score` with a `target` only ends on a single leader: end ties explicitly.
  - A ball's `emoji` of one to three plain ASCII characters (lottery numbers, letters) is drawn as bold text in a color that reads on the ball.
  - Moving a solid from a script: set its coordinates and `mvx` / `mvy` each step (see `paddle-duel`). Hiding a solid: `solids()[i].alive = false`.

## Vibe scenes (a mechanic with a new mood)

- The "New moods" scenes are `extends` plus a new title, look, sound and captions. When balls need new emoji or names, copy the base's `entities` and edit them (arrays replace).
- `extends` merges objects, so a vibe inherits the base's `overlay.subtitle`, `endCard`, `captions`, `style.subliminal`, `darkness`, `theme`, `confetti` and audio `parts` unless it sets them. Check what it inherits (a name-the-tune end card naming the wrong song, a subtitle from another format).
- Looks, sounds, labels and emoji don't change the physics, so a vibe with the base's physics and seed plays the base's exact run. Tune it on a different seed range (`--seeds 301-600`) so it is its own video.
- Modifiers like `lofi` can change physics; when a modifier fights the scene, set the look by hand.
- A scene that counts down a clock with nothing to beat should end on `endOn: score` (no target) rather than run into `timeUp`, which the quick-settings check reports as a failure.

## Engine rules (don't break these)

- `src/engine/` must stay deterministic: no `Math.random`, `Date`, `performance.now`, or iteration over unordered collections in simulation code. Use `Rng` with a named stream.
- Use `src/engine/dmath.ts` (`sin`, `cos`, `atan2`, `exp`, `log`, `pow`, `ipow`, `hypot`) instead of the `Math` versions in simulation code. Browsers and Node disagree on `Math.sin` & co. in the last bit, and a run amplifies that until the CLI Director and the studio play the same seed differently. `Math.sqrt`, `floor`, `abs`, `min`/`max` are exact everywhere. Scripts get the deterministic versions as `Math.*` automatically; avoid `**` with fractional exponents in scripts (use `Math.pow`).
- After any engine change, run `npm test`. It resolves and replays every scene twice and compares state hashes. Hashes change when physics changes, which is expected; a FAIL is not. Re-tune affected preset seeds.
- After changing a schema in `scene.ts`, `source.ts` or `modifiers.ts`, run `npm run schema`.
- Visual effects in `src/render/` may only depend on the event log, the renderer's own `Rng`, and `dt`. The export re-renders from scratch and must match the preview.
- `npm run typecheck` must pass.

## Layout

- `src/engine/scene.ts`: primitive scene schema (zod, strict). `source.ts`: extends, prefabs, `resolveScene()`. `modifiers.ts`: named modifiers. `world.ts`: physics. `rng.ts`: seeded RNG. No DOM; runs in Node.
- `src/render/renderer.ts`: Canvas 2D drawing, trails, paint, particles, labels, hp, overlays.
- `src/audio/sound.ts`: event-to-sound mapping and Web Audio synth. `midi.ts`: MIDI reader.
- `src/export/`: `mp4.ts` (WebCodecs + mp4-muxer frame-by-frame export), `still.ts` (deterministic single frames).
- `src/director/score.ts`: Director scoring and story templates (shared by the studio and the CLI). `pool.ts` / `worker.ts`: Web Worker search. `critic.ts`, `remix.ts`, `tournament.ts`, `caption.ts`, `check.ts` / `preflight.ts` (script preflight).
- `src/engine/script.ts`: custom rule scripts (compile + the `ctx` API). `src/render/gl.ts`: WebGL crowd layer.
- `src/ui/`: `gallery.ts` (the scene browser and the sidebar's current-scene card: search, favorites, recent, new, family and tag filters, live previews, file operations), `catalog.ts` (titles, descriptions, derived tags, search scoring, favorites/recents in localStorage, thumbnails in IndexedDB), `sliders.ts`, `music.ts` (song picker, rhythm lock, parts, MIDI drop), `director.ts` (variant grid), `review.ts` (swipe review), `queue.ts` (export queue, persisted), `player.ts` (mini previews), `timeline.ts` (scrubber and markers), `exports.ts` (past exports), `modal.ts` (dialogs).
- Studio state: everything the user changes is an "override" (unsaved change) in `main.ts` until Save writes it to the scene file. `src/main.ts`: studio UI; `window.studio` exposes `world`, `scene`, `exportMp4()`, `capture()`.
- `scripts/`: `sim.ts` (headless runner and seed search), `determinism.ts` (`npm test`), `schema.ts`, `make-midi.ts`.
- `server/studio.ts`: dev-only endpoints (captures, Save to file, the AI prompt box, version history, ratings). `server/claude.ts`: runs `claude -p` on the user's plan and turns its stream into studio events.
- `src/scenes.ts`: scene sources with hot updates (scene edits never reload the page). `src/ui/assistant.ts`: prompt box. `src/ui/history.ts`: history panel and Like/Dislike.
- `quick/<scene>.json`: quick settings; `src/quick.ts` loads them with hot updates, `src/ui/quick.ts` draws the cards, `scripts/quick.ts` checks and tunes them.
- `.studio/` (gitignored): `history/<scene>/` snapshots of every scene version, `taste.md` likes and dislikes.
- `npm run eval:ai`: runs 10 scene requests through the prompt-box path and reports how many produce valid scenes and how fast.
