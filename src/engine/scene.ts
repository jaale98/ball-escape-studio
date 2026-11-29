import { z } from 'zod';

/** Output frame size (vertical 9:16). World units are output pixels. */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const PHYSICS_HZ = 240;
export const FPS = 60;
export const STEPS_PER_FRAME = PHYSICS_HZ / FPS;

// Every object is strict: an unknown key (usually a typo) is an error, not silently ignored.

/**
 * Kinematic motion for walls, pegs, bricks, spinners, zones and forces: a fixed path that is a
 * pure function of the step count (deterministic), with its velocity used in collisions so a
 * moving wall pushes balls.
 */
export const MoveSchema = z
  .object({
    dx: z.number().default(0).describe('Full travel in x (px).'),
    dy: z.number().default(0).describe('Full travel in y (px).'),
    period: z.number().positive().default(4).describe('Seconds for one cycle (once / ease: seconds to travel the whole way).'),
    phase: z.number().default(0).describe('0–1: where in the cycle it starts.'),
    shape: z
      .enum(['sine', 'pingpong', 'saw', 'once', 'ease', 'stops'])
      .default('sine')
      .describe('sine: smoothly there and back. pingpong: there and back at constant speed. saw: there at constant speed, then snaps back (pistons; it teleports, so keep balls clear of the snap). once: there once at constant speed, then stays (a rising flood, a closing wall). ease: once, eased (doors). stops: an elevator, stopping at `stops` evenly spaced floors on the way there and back.'),
    start: z.number().nonnegative().default(0).describe('Seconds before it starts moving.'),
    stops: z.number().int().min(2).max(20).default(3).describe('stops: how many floors (including both ends).'),
  })
  .strict()
  .describe('Move along a path: dx/dy is the whole travel. Keep speeds under about 1500 px/s so balls never tunnel through.');

/** A gap in a ring. Angles in degrees: 0 = right, 90 = down. */
const GapSchema = z
  .object({
    at: z.number().default(0).describe('Center of the gap in degrees (0 = right, 90 = down), relative to the ring rotation.'),
    width: z.number().min(0).max(360).default(30).describe('Angular width of the gap in degrees.'),
  })
  .strict();

export const RingSchema = z
  .object({
    type: z.literal('ring'),
    x: z.number().default(WIDTH / 2),
    y: z.number().default(HEIGHT / 2),
    radius: z.number().positive().default(420),
    thickness: z.number().positive().default(12),
    spin: z.number().default(0.8).describe('Rotation speed in radians per second. Positive = clockwise.'),
    angle: z.number().default(0).describe('Starting rotation in degrees.'),
    gaps: z.array(GapSchema).default([{ at: 0, width: 30 }]).describe('Openings in the ring. [] = closed ring.'),
    repeat: z.number().int().min(1).max(20000).default(1).describe('The gaps repeat this many times, evenly, around the ring (so a huge ring can have hundreds of gaps). Give gap angles within the first 360/repeat degrees.'),
    color: z.string().optional(),
    hp: z.number().int().positive().optional().describe('Breakable: the ring shatters after this many bounces (every ball inside escapes).'),
    segments: z.number().int().min(2).max(360).optional().describe('Cut the ring into this many segments that break one by one (each after segmentHp bounces).'),
    segmentHp: z.number().int().min(1).default(1).describe('With segments: bounces each segment takes before it breaks.'),
    deadly: z.boolean().default(false).describe('Touching the ring eliminates the ball.'),
    oneWay: z.boolean().default(false).describe('Once a ball is out it stays out: from outside, the gaps are solid (no falling back in).'),
  })
  .strict()
  .describe('A circular wall the balls start inside. Escaping = leaving through a gap.');

export const PolygonSchema = z
  .object({
    type: z.literal('polygon'),
    x: z.number().default(WIDTH / 2),
    y: z.number().default(HEIGHT / 2),
    radius: z.number().positive().default(430).describe('Distance from center to each corner.'),
    sides: z.number().int().min(3).max(24).default(6),
    thickness: z.number().positive().default(12),
    spin: z.number().default(0.8),
    angle: z.number().default(0),
    open: z.array(z.number().int().min(0)).default([0]).describe('Indices of sides with an exit. [] = closed.'),
    gap: z.number().positive().optional().describe('Width (px) of the exit in each open side, centered. Default: the whole side is missing.'),
    color: z.string().optional(),
    hp: z.number().int().positive().optional().describe('Breakable: the polygon shatters after this many bounces.'),
    deadly: z.boolean().default(false).describe('Touching a side eliminates the ball.'),
  })
  .strict()
  .describe('A spinning regular polygon the balls start inside. Missing sides are exits.');

export const WallSchema = z
  .object({
    type: z.literal('wall'),
    x1: z.number(),
    y1: z.number(),
    x2: z.number(),
    y2: z.number(),
    thickness: z.number().positive().default(10),
    color: z.string().optional(),
    deadly: z.boolean().default(false).describe('Touching it eliminates the ball (spikes, lava).'),
    boost: z.number().min(0).max(3).default(1).describe('Bumper: ball speed is multiplied by this on each bounce (1 = normal).'),
    hp: z.number().int().positive().optional().describe('Breakable: disappears after this many bounces.'),
    move: MoveSchema.optional().describe('Slide along a path (doors, elevators, pistons, crushers). Pushes the balls it meets.'),
  })
  .strict()
  .describe('A straight wall (two-sided). Static unless it has a `move`.');

export const PegSchema = z
  .object({
    type: z.literal('peg'),
    x: z.number(),
    y: z.number(),
    radius: z.number().positive().default(9),
    color: z.string().optional(),
    deadly: z.boolean().default(false),
    boost: z.number().min(0).max(3).default(1).describe('Bumper: ball speed is multiplied by this on each bounce (pinball bumpers use ~1.3).'),
    hp: z.number().int().positive().optional().describe('Breakable: disappears after this many bounces.'),
    move: MoveSchema.optional().describe('Slide along a path (a moving bumper, a goalkeeper).'),
  })
  .strict()
  .describe('A round peg. Static unless it has a `move`.');

export const ZoneSchema = z
  .object({
    type: z.literal('zone'),
    x: z.number().describe('Left edge.'),
    y: z.number().describe('Top edge.'),
    width: z.number().positive(),
    height: z.number().positive(),
    label: z.string().optional(),
    kill: z.boolean().default(false).describe('A drain: balls entering it are removed.'),
    finish: z.boolean().default(false).describe('A finish line: the first ball in wins (use with endOn: finish).'),
    points: z.number().default(0).describe('Score a ball gets on entering (see overlay.counter: score, duration.endOn: score). Team balls score for their team too.'),
    perSecond: z.number().default(0).describe('Score per second a ball gets while inside (king of the hill).'),
    once: z.boolean().default(true).describe('Count (and score, drain) each ball once. Off: a ball that leaves and comes back counts again.'),
    shape: z.enum(['rect', 'circle']).default('rect').describe('circle: the ellipse inside the rectangle (targets, chairs, cups).'),
    look: z
      .enum(['auto', 'hidden', 'fill', 'outline', 'liquid', 'target'])
      .default('auto')
      .describe('How it is drawn. auto: drains as holes, finish lines checkered, other zones as counting bins. fill: a tinted area with its label. outline: a dashed outline (chairs, pads). liquid: a flood with a wavy surface (lava, water: pair with kill). target: rings like a dartboard.'),
    color: z.string().optional().describe('Color for fill, outline, liquid and target looks.'),
    move: MoveSchema.optional().describe('Move along a path: a rising flood (a kill zone with shape once), a sliding goal, a wandering hill.'),
  })
  .strict()
  .describe('A region that counts each ball entering it (once per ball unless once is off). Drains, finish lines, scoring areas.');

export const BrickSchema = z
  .object({
    type: z.literal('brick'),
    x: z.number().describe('Center x.'),
    y: z.number().describe('Center y.'),
    width: z.number().positive().default(90),
    height: z.number().positive().default(44),
    angle: z.number().default(0).describe('Rotation in degrees.'),
    hp: z.number().int().positive().default(3).describe('Bounces it takes before breaking. Shown on the brick.'),
    color: z.string().optional(),
    move: MoveSchema.optional().describe('Slide along a path (a pusher, a moving block).'),
  })
  .strict()
  .describe('A breakable rectangle with a hit counter (brick breaker).');

export const SpinnerSchema = z
  .object({
    type: z.literal('spinner'),
    x: z.number().default(WIDTH / 2).describe('Pivot x.'),
    y: z.number().default(HEIGHT / 2).describe('Pivot y.'),
    length: z.number().positive().default(300),
    width: z.number().positive().default(18),
    spin: z.number().default(2).describe('rad/s, positive = clockwise.'),
    angle: z.number().default(0).describe('Starting angle in degrees.'),
    pivot: z.enum(['center', 'end']).default('center').describe('Turn about the bar’s middle (a propeller) or one end (a paddle / sweeper).'),
    deadly: z.boolean().default(false).describe('A blade: touching it eliminates the ball.'),
    color: z.string().optional(),
    move: MoveSchema.optional().describe('The pivot slides along a path.'),
  })
  .strict()
  .describe('A rotating bar: paddles, propellers, sweepers, saw blades.');

export const PortalSchema = z
  .object({
    type: z.literal('portal'),
    a: z.tuple([z.number(), z.number()]).describe('First mouth [x, y].'),
    b: z.tuple([z.number(), z.number()]).describe('Second mouth [x, y].'),
    radius: z.number().positive().default(46),
    color: z.string().optional().describe('Default: orange (a) and blue (b).'),
  })
  .strict()
  .describe('Two linked holes: a ball entering one comes out of the other at the same speed and direction.');

export const ForceSchema = z
  .object({
    type: z.literal('force'),
    kind: z.enum(['attract', 'repel', 'vortex', 'wind', 'radial']).default('attract'),
    x: z.number().default(WIDTH / 2),
    y: z.number().default(HEIGHT / 2),
    strength: z.number().default(900).describe('attract/repel/vortex: acceleration (px/s²) at 100 px away, falling with distance. wind: acceleration everywhere. radial: the same push away from (x, y) at every distance, like gravity pointing outward (negative pulls inward).'),
    direction: z.number().default(0).describe('wind: direction in degrees.'),
    radius: z.number().nonnegative().default(0).describe('Only acts within this distance (0 = everywhere).'),
    swallow: z.number().nonnegative().default(0).describe('attract: balls closer than this are swallowed (a black hole). 0 = none.'),
    inward: z.number().default(0.25).describe('vortex: how much of the pull is inward (0 = pure swirl, 1 = mostly inward).'),
    visible: z.boolean().default(true),
    color: z.string().optional(),
    move: MoveSchema.optional().describe('The center drifts along a path (a wandering black hole, a passing planet).'),
  })
  .strict()
  .describe('A force field: a black hole / sun (attract), repeller, whirlpool (vortex), wind, or radial (gravity that points away from a center: balls "fall" outward through rings).');

export const EmitterSchema = z
  .object({
    type: z.literal('emitter'),
    x: z.number().default(WIDTH / 2),
    y: z.number().default(450),
    rate: z.number().positive().default(10).describe('Balls per second.'),
    count: z.number().int().positive().default(100).describe('Total balls it makes.'),
    start: z.number().nonnegative().default(0).describe('Seconds before it starts.'),
    speed: z.number().nonnegative().default(300),
    direction: z.number().default(90).describe('Degrees (90 = down).'),
    cone: z.number().nonnegative().default(20).describe('Random spread of the direction, degrees.'),
    jitter: z.number().nonnegative().default(6).describe('Random spread of the position, px.'),
    radius: z.number().positive().default(14),
    radiusJitter: z.number().nonnegative().default(0).describe('Random ± px on each ball’s radius.'),
    colors: z.array(z.string()).optional().describe('Cycled per ball. Default: the palette.'),
    rainbow: z.boolean().default(false).describe('Color balls along a smooth rainbow as they come out.'),
    team: z.string().optional(),
    level: z.number().int().min(0).optional().describe('Merge level of each ball (random 0..level when levels is on).'),
    levels: z.boolean().default(false).describe('Each ball gets a random merge level from 0 to level.'),
    loop: z.boolean().default(false).describe('Keep emitting forever, replacing balls removed by drains (count = how many at once).'),
  })
  .strict()
  .describe('A spawner: pours balls over time (sand, droppers, refills).');

export const TerritorySchema = z
  .object({
    type: z.literal('territory'),
    x: z.number().default(90).describe('Left edge.'),
    y: z.number().default(420).describe('Top edge.'),
    cols: z.number().int().min(2).max(120).default(20),
    rows: z.number().int().min(2).max(120).default(24),
    cell: z.number().positive().default(45).describe('Cell size in px.'),
    layout: z.enum(['halves', 'quadrants', 'stripes', 'columns', 'random', 'paint']).default('halves').describe('Initial ownership. Paint starts blank and awards cells under a moving ball to its team without reflecting it.'),
  })
  .strict()
  .describe('A tiled board for territory battles: a team ball passes through its own color, bounces off other colors and repaints them.');

export const PendulumSchema = z
  .object({
    type: z.literal('pendulum'),
    x: z.number().default(WIDTH / 2).describe('Pivot x.'),
    y: z.number().default(700).describe('Pivot y.'),
    arms: z.union([z.literal(1), z.literal(2)]).default(2).describe('1 = simple pendulum, 2 = double (chaotic).'),
    lengths: z.array(z.number().positive()).default([230, 230]).describe('Arm lengths in px.'),
    angles: z.array(z.number()).default([120, 150]).describe('Starting angles in degrees from straight down.'),
    count: z.number().int().min(1).max(200).default(1).describe('How many copies.'),
    spread: z.number().default(0.001).describe('Degrees added to the last arm’s angle for each copy (chaos: 0.001).'),
    wave: z.number().nonnegative().default(0).describe('Pendulum wave: > 0 = copies hang side by side with lengths tuned so the pattern repeats every this many seconds.'),
    waveBase: z.number().int().positive().default(18).describe('Pendulum wave: swings of the longest pendulum per pattern.'),
    gravity: z.number().positive().default(1400).describe('px/s².'),
    bob: z.number().positive().default(16).describe('Bob radius in px.'),
    colors: z.array(z.string()).optional().describe('Per copy, cycled. Default: a rainbow.'),
    chime: z.boolean().default(true).describe('Play a note when a bob swings through the bottom.'),
  })
  .strict()
  .describe('Pendulums: chaos (double pendulums a hair apart) or a pendulum wave. Drawn with trails; they don’t collide with balls.');

export const BallSchema = z
  .object({
    type: z.literal('ball'),
    x: z.number().optional().describe('Spawn position. Defaults to the first container center.'),
    y: z.number().optional(),
    radius: z.number().positive().default(22),
    speed: z.number().nonnegative().default(800).describe('Launch speed in px/s.'),
    direction: z.number().optional().describe('Launch direction in degrees. Random (from the seed) when omitted.'),
    count: z.number().int().min(0).default(1).describe('How many to spawn. 0 = template only (for spawn actions).'),
    spread: z.number().nonnegative().optional().describe('Random position jitter in px. Defaults to 40 when count > 1.'),
    color: z.string().optional(),
    colors: z.array(z.string()).optional().describe('Per-ball colors, cycled.'),
    labels: z.array(z.string()).optional().describe('Per-ball names (teams, countries), cycled. Shown under each ball.'),
    image: z.string().optional().describe('A picture from images/ (file name, e.g. "cat.png") cropped into the ball.'),
    images: z.array(z.string()).optional().describe('Per-ball pictures from images/, cycled.'),
    emoji: z.string().optional().describe('An emoji drawn on the ball (e.g. "🍕"; flags like "🇧🇷" work on Mac).'),
    emojis: z.array(z.string()).optional().describe('Per-ball emoji, cycled.'),
    hp: z.number().positive().optional().describe('Hit points. Balls without hp cannot be damaged.'),
    frozen: z.boolean().optional().describe('Starts still and weightless; wakes up when another ball hits it (chain reactions).'),
    lives: z.number().int().min(1).max(9).optional().describe('Lives: when it is knocked out (hp, a deadly wall, a drain, a stalker, off-screen) with lives left, it loses one and comes back at its spawn point. Shown as hearts.'),
    arrange: z.enum(['random', 'grid']).default('random').describe('With count > 1: scatter randomly within spread, or lay out in a tidy grid that never overlaps.'),
    shape: z.enum(['circle', 'square', 'triangle', 'hexagon', 'star']).optional().describe('How the ball is drawn (it spins as it moves). Collisions still use its circle.'),
    team: z.string().optional().describe('Team name (from the scene’s teams). Sets the color and emoji unless given.'),
    teams: z.array(z.string()).optional().describe('Per-ball teams, cycled.'),
    level: z.number().int().min(0).optional().describe('Merge level (balls of the same level merge into the next one).'),
    copies: z.number().int().min(1).max(64).default(1).describe('Butterfly effect: spawn this many ghost copies of each ball that never touch each other.'),
    jitter: z.number().default(0.000001).describe('With copies: degrees added to the launch direction of each copy.'),
    weapon: z
      .object({
        kind: z
          .enum(['blade', 'sword', 'dagger', 'spear', 'hammer', 'scythe', 'bow', 'unarmed'])
          .default('blade')
          .describe('blade: plain. sword: +damage per hit. dagger: spins faster per hit. spear: longer per hit. hammer: huge knockback. scythe: long and fast. bow: fires arrows (more per hit). unarmed: no blade, body hits do damage and it speeds up per hit.'),
        grow: z
          .object({
            damage: z.number().default(0),
            spin: z.number().default(1).describe('Spin multiplier per hit.'),
            length: z.number().default(0),
            speed: z.number().default(1).describe('Ball speed multiplier per hit.'),
            arrows: z.number().default(0),
          })
          .strict()
          .optional()
          .describe('How the weapon powers up with each hit it lands. Default: set by kind.'),
        fireEvery: z.number().positive().default(1.1).describe('bow: seconds between volleys.'),
        knockback: z.number().positive().default(1).describe('Multiplier on the push a strike gives.'),
        length: z.number().positive().default(70).describe('px beyond the ball’s edge.'),
        width: z.number().positive().default(8),
        spin: z.number().default(4).describe('rad/s. Weapons that clash reverse direction.'),
        damage: z.number().nonnegative().default(1).describe('hp taken from a ball the weapon strikes.'),
        angle: z.number().default(0).describe('Starting angle in degrees.'),
        color: z.string().optional(),
      })
      .strict()
      .optional()
      .describe('A spinning blade attached to the ball: strikes damage and knock back other balls.'),
  })
  .strict();

const Vec = z.tuple([z.number(), z.number()]);

/** Events a caption can follow (overlay.captions[].on). */
export const CAPTION_EVENTS = ['escape', 'bounce', 'hit', 'eliminate', 'strike', 'wake', 'break', 'teleport', 'swallow', 'capture', 'merge', 'convert', 'corner', 'finish', 'caught', 'zone', 'score', 'respawn', 'spawn', 'exit', 'timeUp', 'clock'] as const;

export const ActionSchema = z.discriminatedUnion('do', [
  z.object({ do: z.literal('grow'), amount: z.number().default(1.5).describe('px of radius (negative shrinks).'), max: z.number().positive().default(380), min: z.number().positive().default(3) }).strict(),
  z.object({ do: z.literal('shrinkGap'), amount: z.number().default(1), min: z.number().min(0).default(0) }).strict(),
  z.object({ do: z.literal('speedUp'), factor: z.number().positive().default(1.02), max: z.number().positive().default(3000) }).strict(),
  z
    .object({
      do: z.literal('spawn'),
      count: z.number().int().min(1).default(1),
      x: z.number().optional().describe('Spawn point. In a rule, defaults to the container the event happened at.'),
      y: z.number().optional(),
      spread: z.number().nonnegative().default(30),
      speed: z.number().nonnegative().optional(),
      direction: z.number().optional(),
    })
    .strict(),
  z
    .object({
      do: z.literal('damage'),
      amount: z.number().default(1),
      perSpeed: z.number().default(0).describe('Extra damage per 1000 px/s of impact.'),
      when: z.enum(['always', 'defending']).default('always').describe('On a hit: "defending" damages only the ball that was struck (the one coming in slower), so two equal balls never trade damage.'),
    })
    .strict(),
  z.object({ do: z.literal('setGravity'), gravity: z.union([z.number(), Vec]) }).strict(),
  z.object({ do: z.literal('flipGravity') }).strict(),
  z.object({ do: z.literal('rotateGravity'), degrees: z.number().default(90) }).strict(),
  z.object({ do: z.literal('spinUp'), factor: z.number().default(1.05), max: z.number().positive().default(8) }).strict(),
  z.object({ do: z.literal('reverseSpin') }).strict(),
  z
    .object({
      do: z.literal('split'),
      min: z.number().positive().default(6).describe('Balls smaller than this stop splitting.'),
      angle: z.number().default(25).describe('Degrees between the two halves’ directions.'),
      recolor: z.boolean().default(true).describe('The new half takes the next palette color.'),
    })
    .strict()
    .describe('The ball splits into two, each with half the area.'),
  z.object({ do: z.literal('absorb'), max: z.number().positive().default(400) }).strict().describe('On a hit: the bigger ball swallows the smaller and gains its area.'),
  z
    .object({ do: z.literal('merge'), growth: z.number().min(1).default(1.25).describe('Radius multiplier per level.'), maxLevel: z.number().int().min(1).default(10) })
    .strict()
    .describe('On a hit: two balls of the same level fuse into one of the next level.'),
  z
    .object({
      do: z.literal('convert'),
      mode: z.enum(['beats', 'always']).default('beats').describe('beats: only if this ball’s team beats the other’s (teams[].beats). always: the hit ball always switches.'),
      chance: z.number().min(0).max(1).default(1).describe('Probability a hit converts (lower = slower spread).'),
    })
    .strict()
    .describe('On a hit: the other ball joins this ball’s team.'),
  z.object({ do: z.literal('clone') }).strict().describe('Leave a frozen, immovable copy of the ball where it is.'),
  z.object({ do: z.literal('moveGap') }).strict().describe('Every gap of the ring jumps to a new random angle.'),
  z.object({ do: z.literal('addGap'), width: z.number().positive().default(20), max: z.number().int().positive().default(8) }).strict().describe('Open another gap at a random angle.'),
  z.object({ do: z.literal('addSide'), max: z.number().int().min(3).max(24).default(24) }).strict().describe('A polygon gains a side.'),
  z.object({ do: z.literal('shrinkContainer'), amount: z.number().default(2).describe('px per firing (negative grows).'), min: z.number().positive().default(80) }).strict(),
  z.object({ do: z.literal('recolor') }).strict().describe('The ball takes the next palette color.'),
  z
    .object({ do: z.literal('growForce'), factor: z.number().positive().default(1.05).describe('Strength multiplier.'), swallow: z.number().default(1).describe('px added to the swallow radius.'), max: z.number().positive().default(200) })
    .strict()
    .describe('Every force field gets stronger (a black hole that grows).'),
  z.object({ do: z.literal('end') }).strict().describe('End the run now (the climax); the tail plays on.'),
  z.object({ do: z.literal('freezeAll') }).strict().describe('Lock every ball where it is (a settled pile holds its picture).'),
  z
    .object({ do: z.literal('score'), amount: z.number().default(1), to: z.enum(['ball', 'other']).default('ball').describe('Who scores: the event’s ball, or the other ball in a hit / strike.') })
    .strict()
    .describe('Add to a ball’s score (and its team’s). See overlay.counter: score.'),
]);

export const RuleSchema = z
  .object({
    on: z
      .enum(['bounce', 'escape', 'hit', 'eliminate', 'strike', 'wake', 'break', 'teleport', 'swallow', 'capture', 'merge', 'convert', 'corner', 'finish', 'zone', 'respawn'])
      .describe(
        'bounce = ball hits a wall; hit = two balls collide; eliminate = a ball runs out of hp; strike = a weapon hits a ball; wake = a frozen ball is woken; break = a ball breaks a brick, ring segment or ring; teleport = through a portal; swallow = eaten by a black hole, drain or bigger ball; capture = repaints a territory cell; merge = two balls fused; convert = a ball switched team; corner = a polygon bounce right in a corner; finish = a ball crossed a finish zone; zone = a ball entered any zone (ctx.zone is its index); respawn = a ball lost a life and came back.',
      ),
    do: z.array(ActionSchema).min(1).optional(),
    script: z
      .string()
      .optional()
      .describe('JavaScript run on each event, with `ctx` (see src/engine/script.ts): ctx.ball, ctx.other, ctx.container, ctx.world, ctx.rng, ctx.state. Must be deterministic.'),
  })
  .strict();

export const TimelineSchema = z
  .object({
    at: z.number().nonnegative().optional().describe('Fire once at this time (seconds).'),
    every: z.number().positive().optional().describe('Fire repeatedly with this period (seconds).'),
    start: z.number().nonnegative().default(0).describe('With every: first firing time.'),
    until: z.number().nonnegative().optional().describe('With every: stop after this time.'),
    do: z.array(ActionSchema).min(1).optional().describe('Ball actions (grow, speedUp, damage) apply to every live ball.'),
    script: z.string().optional().describe('JavaScript run each time this fires, with `ctx` (ctx.ball is null).'),
  })
  .strict();

export const StalkerSchema = z
  .object({
    type: z.literal('stalker'),
    mode: z
      .enum(['chase', 'shadow'])
      .default('chase')
      .describe('chase: drifts straight at the nearest ball, through walls, faster and faster. shadow: retraces the ball’s exact path a few seconds behind it and slowly closes the gap, so a ball that stops (or doubles back) gets caught.'),
    x: z.number().optional().describe('chase: where it starts. Default: the first container center.'),
    y: z.number().optional(),
    radius: z.number().positive().default(26),
    speed: z.number().nonnegative().default(40).describe('chase: starting speed (px/s).'),
    accel: z.number().default(8).describe('chase: speed gained per second (px/s).'),
    maxSpeed: z.number().positive().default(900).describe('chase: top speed (px/s).'),
    start: z.number().nonnegative().default(1.5).describe('Seconds before it moves (chase) or appears (shadow).'),
    delay: z.number().positive().default(3).describe('shadow: how many seconds behind the ball it starts.'),
    catchUp: z.number().nonnegative().default(0.05).describe('shadow: seconds of that lead it wins back every second.'),
    minDelay: z.number().nonnegative().default(0.35).describe('shadow: the closest it gets, in seconds behind.'),
    target: z.number().int().min(0).default(0).describe('shadow: which starting ball it follows (0 = the first).'),
    deadly: z.boolean().default(true).describe('Touching it eliminates the ball. Off: it only haunts (the "caught" moment still plays).'),
    blink: z.boolean().default(false).describe('chase: it only moves while the lights are out (the flicker schedule; give the scene style.flicker so you see it). Every time they come back on, it is closer.'),
    listen: z.number().min(0).max(5).default(0).describe('chase: it hunts by sound. It only moves for this many seconds after a ball hits a wall (0 = always moves). Quiet stretches are safe; every bounce gives the ball away.'),
    count: z.number().int().min(1).max(64).default(1).describe('chase: this many, spaced evenly on a circle of radius `circle` around (x, y) (a ring of watchers). shadow: this many, each `delay` further behind (a line of them).'),
    circle: z.number().nonnegative().default(0).describe('chase with count > 1: radius of the circle they start on (px).'),
    emoji: z.string().optional().describe('Draw it as this emoji instead of a shadow with eyes (a mimic): red eyes show on it only when it gets close.'),
    color: z.string().default('#000000'),
    eyes: z.string().default('#ff2a2a').describe('Eye color (the eyes glow even in the dark).'),
  })
  .strict()
  .describe('Something that follows the ball (horror formats). A ball that has escaped every container is safe from it.');

export const EntitySchema = z.discriminatedUnion('type', [
  RingSchema,
  PolygonSchema,
  WallSchema,
  PegSchema,
  ZoneSchema,
  BallSchema,
  BrickSchema,
  SpinnerSchema,
  PortalSchema,
  ForceSchema,
  EmitterSchema,
  TerritorySchema,
  PendulumSchema,
  StalkerSchema,
]);

export const SceneSchema = z
  .object({
    version: z.literal(1).default(1),
    title: z.string().default('Untitled'),
    category: z.enum(['escape', 'destruction', 'teams', 'battle', 'forces', 'surreal', 'horror', 'chaos', 'satisfying', 'music']).optional().describe('Gallery family.'),
    description: z.string().max(200).optional().describe('One line for the scene browser: what happens and why it is watchable. Not inherited by scenes that extend this one.'),
    tags: z.array(z.string().max(30)).max(12).optional().describe('Vibe words for the scene browser’s search and filters ("cozy", "liminal", "anime", "sports").'),
    teams: z
      .array(
        z
          .object({
            name: z.string(),
            color: z.string().optional(),
            emoji: z.string().optional(),
            beats: z.array(z.string()).default([]).describe('Teams this one converts on a hit (rock beats scissors).'),
          })
          .strict(),
      )
      .default([])
      .describe('Teams for territory, conversion and team battles.'),
    camera: z
      .object({
        mode: z
          .enum(['fixed', 'follow', 'zoomOut', 'chase'])
          .default('fixed')
          .describe('follow: gently keep the action centered. zoomOut: frame the innermost ring the ball is still inside (for dozens of nested rings). chase: lock onto the lead ball up close (use zoom 2–4), so only the rings around it are in view (for hundreds or thousands of rings).'),
        orient: z
          .enum(['none', 'down', 'up'])
          .default('none')
          .describe('chase: turn the view so the way out (away from the rings’ center) points down (the ball falls through floor after floor) or up (it climbs).'),
        aperture: z.number().positive().optional().describe('Clip the playfield to a circular window of this radius in screen pixels, keeping text clear during zooms.'),
        zoom: z.number().min(0.2).max(4).default(1),
        shake: z.number().min(0).max(3).default(0).describe('Screen shake on breaks, knockouts and escapes, and on streaks of escapes (0 = off).'),
        slowmo: z.number().min(0).max(10).default(0).describe('Seconds of slow motion starting just before the climax (0 = off).'),
        slowmoFactor: z.number().min(0.05).max(1).default(0.25),
        slowmoLead: z.number().min(0).max(3).default(0.6).describe('Seconds of the run before the climax that are already slowed.'),
        countdown: z.number().int().min(0).max(5).default(0).describe('A 3-2-1-GO intro: this many counts with the run frozen.'),
        unease: z.number().min(0).max(1).default(0).describe('The view is never quite level: it slowly drifts, tilts and breathes (0 = off, 1 = seasick). Drawing only.'),
      })
      .strict()
      .default({}),
    seed: z.number().int().default(1),
    duration: z
      .object({
        max: z.number().positive().default(60).describe('Hard cap in seconds.'),
        endOn: z
          .enum(['firstEscape', 'allEscaped', 'firstOut', 'lastStanding', 'never', 'oneTeam', 'finish', 'cleared', 'mostTerritory', 'score'])
          .default('firstEscape')
          .describe('firstOut = the first ball out of every container wins (a race through nested rings); oneTeam = every ball left is on one team; finish = a ball reaches a finish zone; cleared = every brick and breakable ring is gone; mostTerritory = lock the board at max minus tail and show who owns the most cells; score = the first ball (or team) to duration.target points wins, or (no target) the highest score at clock zero / max minus tail.'),
        target: z.number().positive().optional().describe('endOn score: points to win.'),
        tail: z.number().nonnegative().default(2).describe('Seconds to keep rolling after the ending event.'),
        trimStart: z.number().nonnegative().default(0).describe('Export skips this many seconds (the simulation still runs from 0). Perfect loops use it.'),
      })
      .strict()
      .default({}),
    clock: z
      .object({
        seconds: z.number().min(3).max(300).describe('Countdown length. The run must reach its ending before zero, or it ends there with "Time’s up". Sets duration.max to seconds + tail.'),
        final: z.number().min(0).max(30).default(5).describe('The final stretch (seconds before zero): the clock turns red, pulses and ticks, and rush actions fire.'),
        rush: z
          .array(ActionSchema)
          .optional()
          .describe('Actions fired every rushEvery seconds through the final stretch (e.g. shrinkGap with a negative amount widens the exit; speedUp for battles), so the climax tends to land right before zero.'),
        rushEvery: z.number().positive().default(1).describe('Seconds between rush firings.'),
        ticks: z.boolean().default(true).describe('A tick each second of the final stretch and a buzzer at zero.'),
        timeUpText: z.string().default('TIME’S UP').describe('Banner when the clock hits zero first.'),
      })
      .strict()
      .optional()
      .describe('A countdown: urgency on screen, an escalating final stretch, and a hard stop at zero.'),
    world: z
      .object({
        gravity: z.union([z.number(), Vec]).default(900).describe('px/s². A number pulls down; [x, y] is a vector.'),
        keepEnergy: z.boolean().default(true).describe('Hold each ball’s energy constant so bounces never die out.'),
        restitution: z.number().min(0).max(1.5).default(1),
        friction: z.number().min(0).max(1).default(0).describe('Share of sliding speed lost on each wall/peg contact. 0 = frictionless.'),
        damping: z.number().min(0).max(20).default(0).describe('Velocity lost per second (air drag). Helps piles settle; 0 = none.'),
        maxBalls: z.number().int().positive().default(300),
        speedScale: z.number().positive().default(1).describe('Multiplies every ball launch speed. The Director tunes this.'),
        spinScale: z.number().default(1).describe('Multiplies every container spin. The Director tunes this.'),
      })
      .strict()
      .default({}),
    entities: z.array(EntitySchema).min(1),
    rules: z.array(RuleSchema).default([]),
    timeline: z.array(TimelineSchema).default([]),
    style: z
      .object({
        background: z.string().default('#06060b'),
        palette: z.array(z.string()).min(1).default(['#ff4d6d', '#4dd4ff', '#ffd23f', '#7cff6b', '#c77dff', '#ff9f1c']),
        ringColor: z.string().default('#ffffff'),
        trail: z.number().min(0).max(0.99).default(0.82).describe('0 = no trail, 0.95 = long trail.'),
        glow: z.boolean().default(true),
        paint: z.boolean().default(false).describe('Balls leave permanent paint on the background.'),
        showHp: z.boolean().default(true),
        renderer: z.enum(['auto', 'canvas', 'webgl']).default('auto').describe('Ball drawing: webgl handles thousands of balls; auto picks it for crowd scenes.'),
        backgroundImage: z.string().optional().describe('A picture from images/ filling the background (cropped to fit).'),
        backgroundDim: z.number().min(0).max(1).default(0.45).describe('How much to darken the background picture so balls stand out.'),
        theme: z.enum(['neon', 'pastel', 'paper', 'retro', 'vaporwave', 'noir', 'blueprint', 'candy']).optional().describe('A look: fills in colors and styles you haven’t set.'),
        ballStyle: z.enum(['flat', 'glossy', '3d', 'outline', 'glass']).default('flat'),
        ringStyle: z.enum(['solid', 'dashed', 'double', 'rainbow', 'segments']).default('solid'),
        trailStyle: z.enum(['dots', 'ribbon', 'comet', 'rainbow']).default('dots'),
        colorMode: z.enum(['fixed', 'bounce', 'rainbow', 'speed']).default('fixed').describe('bounce: new color every bounce; rainbow: hue drifts; speed: blue when slow, white-hot when fast.'),
        lines: z.enum(['none', 'center', 'web', 'star', 'tether']).default('none').describe('String art: center = each bounce point to the ring center; web = to the previous bounce point; star = to the bounce 5 back; tether = a live line from ball to center.'),
        lineAlpha: z.number().min(0).max(1).default(0.35),
        backdrop: z
          .enum(['none', 'stars', 'grid', 'gradient', 'ripples', 'rain', 'snow', 'embers', 'sun', 'matrix', 'bokeh'])
          .default('none')
          .describe('Behind the playfield: rain (slanted streaks), snow (drifting flakes; pink makes petals), embers (rising sparks), sun (a striped synthwave sun on a horizon), matrix (falling code), bokeh (soft out-of-focus lights).'),
        backdropColor: z.string().optional().describe('Color for rain, snow, embers, matrix and bokeh. Default: one that suits each.'),
        vignette: z.boolean().default(false),
        grain: z.boolean().default(false),
        scanlines: z.boolean().default(false),
        chromatic: z.boolean().default(false).describe('Color fringing on big hits.'),
        glitch: z.boolean().default(false).describe('Digital glitch: the frame tears into shifted slices with split colors on big moments (streaks of escapes, breaks, knockouts).'),
        mirror: z.enum(['none', 'x', 'y', 'quad']).default('none').describe('Mirror the playfield: x = left half reflected onto the right, y = top onto bottom, quad = a four-way kaleidoscope. Drawing only; text stays readable.'),
        bloom: z.boolean().default(false),
        darkness: z.number().min(0).max(1).default(0).describe('Lights out: the frame goes dark except a pool of light around each ball (1 = pitch black outside it). Stalker eyes still glow.'),
        light: z.number().positive().default(190).describe('darkness: radius of the light around each ball (px).'),
        lightEnd: z.number().positive().optional().describe('darkness: the light shrinks (or grows) to this radius by the time the clock hits zero (or duration.max). The light is dying.'),
        catchFlash: z.boolean().default(true).describe('A red flash, a shake and a forced subliminal frame when a stalker catches a ball. Off: just a small splash (animals, games).'),
        flicker: z.boolean().default(false).describe('Failing fluorescent tube: the light stutters, and now and then cuts out for a moment.'),
        subliminal: z.array(z.string().max(40)).max(12).optional().describe('Words flashed for a single frame now and then (and on big moments), easy to miss.'),
        droste: z.number().int().min(0).max(6).default(0).describe('The frame repeats inside itself this many times, shrinking toward the middle (the room repeats).'),
        confetti: z.boolean().default(false).describe('Confetti on escapes and wins.'),
        reveal: z
          .object({ text: z.string().optional(), image: z.string().optional().describe('A picture from images/.'), at: z.number().nonnegative().optional().describe('Sample landing spots at this time (default: the end).') })
          .strict()
          .optional()
          .describe('Picture reveal: each ball is colored by where it will land, so the run ends in this word or picture.'),
        revealColors: z.array(z.string()).optional().describe('Filled in by the studio for a reveal: color per ball id.'),
      })
      .strict()
      .default({}),
    audio: z
      .object({
        melody: z
          .string()
          .regex(/^(pentatonic|ode-to-joy|fur-elise|midi:[\w.-]+)$/, 'melody must be pentatonic, ode-to-joy, fur-elise, or midi:<file in songs/>')
          .default('pentatonic'),
        notes: z
          .array(z.union([z.number(), z.array(z.number())]))
          .optional()
          .describe('Inline melody as MIDI note numbers; an array is a chord. Overrides melody.'),
        chords: z.boolean().default(false).describe('With a MIDI melody: play every note struck together, not just the top one.'),
        parts: z.array(z.number().int().min(0)).optional().describe('With a MIDI melody: which parts (track/channel pairs, numbered from 0) play on bounces. Default: the detected melody part.'),
        noteTimes: z.array(z.number()).optional().describe('Filled in by the studio from the MIDI file: when each melody note falls in the song (seconds). Used for rhythm sync.'),
        backing: z.boolean().default(false).describe('With rhythm lock: play the rest of the song (the parts not on bounces) in time underneath.'),
        backingParts: z.array(z.number().int().min(0)).optional().describe('Which parts play as backing. Default: every part not on bounces.'),
        backingVolume: z.number().min(0).max(1).default(0.5),
        backingNotes: z.array(z.tuple([z.number(), z.number()])).optional().describe('Filled in by the studio: [time, note] of every backing note.'),
        rhythmLock: z
          .boolean()
          .default(false)
          .describe('Keep bounces in time with the MIDI song: after each bounce the ball’s speed is set so it reaches the wall exactly on the next note. Needs zero gravity, one ball and a ring.'),
        tempo: z.number().positive().optional().describe('With rhythmLock: song speed multiplier. Default: chosen so the ball keeps roughly its launch speed.'),
        transpose: z.number().int().default(0),
        instrument: z.enum(['pluck', 'bell', 'marimba', 'glass', 'chip', 'piano', 'kalimba', 'pop', 'synth', 'meow']).default('pluck'),
        climax: z.enum(['none', 'drop', 'swell', 'gong']).default('none').describe('A big sound at the climax.'),
        pitchBy: z.enum(['melody', 'size', 'height', 'speed']).default('melody').describe('size: bigger balls play lower; height: higher on screen plays higher; speed: faster plays higher.'),
        eventSounds: z.boolean().default(true).describe('Sounds for breaks, portals, merges, captures and swallows.'),
        volume: z.number().min(0).max(1).default(0.7),
        bounceSpacing: z.number().min(0).default(0).describe('Minimum seconds between audible bounce notes. Useful for dense pours.'),
        escapeSound: z.boolean().default(true),
        escapeStyle: z
          .enum(['classic', 'voice', 'glitch', 'static', 'tape', 'reverse', 'musicbox'])
          .default('classic')
          .describe('The escape sound. classic: thump, whoosh and chord (spaced out). voice / glitch / static / tape / reverse (a backmasked voice) / musicbox (a detuned music-box tine): one short clip that restarts on every escape, cutting itself off, so a streak of escapes stutters (a-a-a-a-ah).'),
        burst: z
          .enum(['none', 'dive', 'drop', 'choir', 'rewind'])
          .default('none')
          .describe('A sound on a streak of escapes (burstAt or more within 0.4 s): dive = a falling, endless-seeming swoop and sub; drop = a bass drop; choir = a dissonant choir swell; rewind = a tape being sucked backwards.'),
        burstAt: z.number().int().min(2).max(100).default(6).describe('Escapes within 0.4 s that count as a streak (burst sound, shake, glitch, streak counter).'),
        drone: z
          .enum(['none', 'shepard', 'hum', 'choir', 'heartbeat', 'organ', 'rain', 'wind', 'vinyl'])
          .default('none')
          .describe('A bed under everything. shepard: a tone that seems to fall forever; hum: mains hum and tape hiss (analog horror); choir: a low, slowly shifting vowel cluster; heartbeat: a heartbeat that races as a stalker closes in (or as the clock runs down); organ: a slow pipe-organ progression (space, awe); rain: steady rain on a window; wind: a cold, gusting wind; vinyl: record crackle and a warm hiss (lo-fi). It swells as the clock runs down.'),
        droneVolume: z.number().min(0).max(1).default(0.5),
        reverb: z.number().min(0).max(1).default(0).describe('Room: 0 = dry, 1 = a huge, washed-out hall (slowed + reverb, dreamcore).'),
        hitSound: z.boolean().default(true).describe('Click when balls hit each other.'),
      })
      .strict()
      .default({}),
    overlay: z
      .object({
        title: z.string().optional(),
        subtitle: z.string().optional(),
        font: z.enum(['sans', 'rounded', 'serif', 'mono', 'condensed']).default('sans'),
        textColor: z.string().default('#ffffff'),
        titleSize: z.number().min(20).max(200).default(76),
        subtitleSize: z.number().min(14).max(120).default(40),
        titleY: z.number().min(60).max(1800).default(320).describe('Where the title sits (px from the top of the 1920 frame). Never drawn above 320, so TikTok’s top bar doesn’t cover it.'),
        counterSize: z.number().min(16).max(160).default(52),
        counterY: z.number().min(100).max(1900).optional().describe('Where the counter and timer sit. Default (and lowest): 1540, just above TikTok’s caption.'),
        labelSize: z.number().min(10).max(80).default(26).describe('Size of the names under balls.'),
        timer: z.boolean().default(true).describe('Elapsed time on the counter line (scenes without a clock).'),
        clock: z.boolean().default(true).describe('Show the clock’s countdown (big digits and a draining bar under the title). Needs a scene clock.'),
        clockY: z.number().min(100).max(1900).optional().describe('Where the countdown digits sit. Default: just under the title.'),
        clockSize: z.number().min(30).max(240).default(96),
        counter: z
          .enum(['none', 'bounces', 'balls', 'escaped', 'teams', 'rings', 'ringsLeft', 'bricks', 'hp', 'sides', 'gap', 'gravity', 'diameter', 'level', 'swallowed', 'score'])
          .default('bounces')
          .describe('ringsLeft: rings the lead ball still has to escape, counting down. score: the top three scores (or every team’s total).'),
        streak: z.boolean().default(false).describe('Pop a running count (−47) next to the ball while it escapes ring after ring in one go.'),
        vhs: z.boolean().default(false).describe('A camcorder stamp: PLAY ▶ and a running tape timestamp in the corners (analog horror).'),
        clockLies: z.boolean().default(false).describe('The countdown sometimes shows the wrong number for a split second (it skips back, or flashes 0:00).'),
        endCard: z.string().optional().describe('Text shown over the tail after the climax ("Follow for part 2").'),
        captions: z
          .array(
            z
              .object({
                at: z.number().nonnegative().optional().describe('Run time (seconds) it appears. Give either at or on.'),
                on: z
                  .enum(CAPTION_EVENTS)
                  .optional()
                  .describe('Show it when this event happens instead of at a time (it follows the run, so it survives seed changes). {n} in the text becomes the running count of these events, {label} the ball’s name, {team} its team, {left} the balls still in play.'),
                nth: z.number().int().positive().optional().describe('With on: only the nth such event (1 = the first).'),
                every: z.number().int().positive().optional().describe('With on: every nth such event (every: 3 = the 3rd, 6th, 9th…).'),
                after: z.number().nonnegative().optional().describe('With on: ignore events before this time (seconds).'),
                zone: z.number().int().min(0).optional().describe('With on: zone, finish or score: only events at this zone index.'),
                text: z.string().max(90),
                for: z.number().positive().optional().describe('Seconds on screen. Default: until the next caption, at most 4 s (event captions: 2 s).'),
              })
              .strict(),
          )
          .max(40)
          .optional()
          .describe('Timed lines, typed out like subtitles or a narrator (“Day 1.”, “Day 400.”, “POV: you’re the last ball”). They run on world time, so the export matches the preview.'),
        captionY: z.number().min(300).max(1700).optional().describe('Where captions sit (baseline). Default: just above the counter.'),
        captionSize: z.number().min(20).max(100).default(44),
        reveal: z.string().optional().describe('A message revealed one word (or letter) per bounce.'),
        revealBy: z.enum(['words', 'letters']).default('words'),
        progress: z.enum(['none', 'bar', 'ring']).default('none').describe('Time left, as a bar under the title or a ring around the counter.'),
        teamBar: z.boolean().default(true).describe('Show each team’s share as a bar (team formats).'),
        resultPosition: z.enum(['center', 'title']).default('center').describe('Place the result in the title area to keep the final play visible.'),
        winner: z.boolean().default(true).describe('Show a winner banner when a race or battle ends.'),
        zones: z.boolean().default(true).describe('Show zone counts.'),
      })
      .strict()
      .default({}),
  })
  .strict();

export type Scene = z.output<typeof SceneSchema>;
export type RingSpec = z.output<typeof RingSchema>;
export type PolygonSpec = z.output<typeof PolygonSchema>;
export type BallSpec = z.output<typeof BallSchema>;
export type Action = z.output<typeof ActionSchema>;
export type TimelineEntry = z.output<typeof TimelineSchema>;
export type TeamSpec = Scene['teams'][number];
export type MoveSpec = z.output<typeof MoveSchema>;

/** Parse and fill defaults. Throws an Error listing every problem by path. */
export function parseScene(input: unknown): Scene {
  const result = SceneSchema.safeParse(input);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);
    throw new Error(`Invalid scene:\n${lines.join('\n')}`);
  }
  if (!result.data.entities.some((e) => e.type === 'ball' || e.type === 'emitter' || e.type === 'pendulum')) {
    throw new Error('Invalid scene:\nentities: needs at least one ball, emitter or pendulum (a ball with count 0 is fine as a spawn template)');
  }
  const teamNames = new Set(result.data.teams.map((t) => t.name));
  for (const [i, e] of result.data.entities.entries()) {
    const used = e.type === 'ball' ? [e.team, ...(e.teams ?? [])] : e.type === 'emitter' ? [e.team] : [];
    for (const t of used) if (t !== undefined && !teamNames.has(t)) throw new Error(`Invalid scene:\nentities.${i}: unknown team "${t}" (add it to "teams")`);
  }
  for (const [i, t] of result.data.timeline.entries()) {
    if ((t.at === undefined) === (t.every === undefined)) throw new Error(`Invalid scene:\ntimeline.${i}: set exactly one of "at" or "every"`);
    if (!t.do && !t.script) throw new Error(`Invalid scene:\ntimeline.${i}: needs "do" or "script"`);
  }
  for (const [i, r] of result.data.rules.entries()) {
    if (!r.do && !r.script) throw new Error(`Invalid scene:\nrules.${i}: needs "do" or "script"`);
  }
  for (const [i, c] of (result.data.overlay.captions ?? []).entries()) {
    if ((c.at === undefined) === (c.on === undefined)) throw new Error(`Invalid scene:\noverlay.captions.${i}: set exactly one of "at" or "on"`);
  }
  const { clock, duration } = result.data;
  if (clock) {
    if (clock.final > clock.seconds) throw new Error('Invalid scene:\nclock.final: must not be longer than clock.seconds');
    // The clock is the run's length: zero is the hard stop, then the tail plays.
    duration.max = clock.seconds + duration.tail;
  }
  return result.data;
}

/**
 * How long one pass through a song's notes lasts (seconds), for looping: from
 * the first note to the last, plus the last note's own length. Rhythm lock and
 * the backing track both use this, so they stay aligned on every loop.
 */
export function songLoopLength(noteTimes: number[]): number {
  const n = noteTimes.length;
  if (n < 2) return 1;
  return noteTimes[n - 1] - noteTimes[0] + Math.max(0.25, noteTimes[n - 1] - noteTimes[n - 2]);
}

/**
 * The scene has a clock and an ending that can beat it (an endOn other than
 * never / mostTerritory, or a rule or timeline that ends the run), rather
 * than a contest that always runs the clock down.
 */
export function racesClock(scene: Scene): boolean {
  if (!scene.clock || scene.duration.endOn === 'mostTerritory') return false;
  // Highest score at the buzzer: the clock is the ending, not something to beat.
  if (scene.duration.endOn === 'score' && scene.duration.target === undefined) return false;
  if (scene.duration.endOn !== 'never') return true;
  return /world\.end\(|"do":"end"/.test(JSON.stringify(scene.rules) + JSON.stringify(scene.timeline));
}

/** Gravity as a vector. */
export function gravityVec(g: number | [number, number]): [number, number] {
  return typeof g === 'number' ? [0, g] : g;
}
