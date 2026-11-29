/**
 * Modifiers: named, stackable tweaks that turn one format into another.
 * A scene lists them as "modifiers": ["multiply", { "use": "grow-on-bounce", "amount": 3 }].
 * Each one edits the raw scene (before defaults are filled in). A modifier sets
 * whatever its format needs (e.g. "multiply" forces endOn: never), even if a
 * parent scene set something else; list your own overrides after it if needed.
 */

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Params = Record<string, unknown>;

interface ModifierDef {
  description: string;
  params: Record<string, { default: number | boolean | string; description: string }>;
  apply: (scene: Raw, p: Record<string, any>) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const obj = (scene: Raw, key: string): Raw => (scene[key] ??= {});
const list = (scene: Raw, key: string): unknown[] => (scene[key] ??= []);
const balls = (scene: Raw): Raw[] => (scene.entities ?? []).filter((e: Raw) => e.type === 'ball');

/** Named palettes for the "palette" modifier: rings and balls get their own lists. */
export const PALETTES: Record<string, { bg: string; ring: string; rings: string[]; balls: string[]; text: string; font?: string; style?: Raw }> = {
  neon: { bg: '#05050a', ring: '#ffffff', rings: ['#00f0ff', '#ff00e5', '#39ff14', '#fff200', '#ff3d00'], balls: ['#ffffff', '#00f0ff', '#ff00e5', '#39ff14', '#fff200', '#ff3d00'], text: '#ffffff', style: { glow: true, bloom: true } },
  pastel: { bg: '#fff4f8', ring: '#5c5470', rings: ['#ff8fab', '#a2d2ff', '#ffc971', '#8fe3a0', '#cdb4db'], balls: ['#ff5d8f', '#4ea8ff', '#f4a300', '#3fbf6e', '#9b6bd3', '#ff7b54'], text: '#3d3551', font: 'rounded', style: { glow: false, ballStyle: 'glossy' } },
  sunset: { bg: '#1a0b1e', ring: '#ffb48f', rings: ['#ff6b6b', '#ff9e5e', '#ffd166', '#f78fb3', '#c56cf0'], balls: ['#fff3b0', '#ffd166', '#ff6b6b', '#f78fb3', '#c56cf0', '#ff9e5e'], text: '#ffe8d6', style: { backdrop: 'gradient' } },
  ocean: { bg: '#031a2b', ring: '#9be7ff', rings: ['#00b4d8', '#48cae4', '#90e0ef', '#0077b6', '#ade8f4'], balls: ['#ffffff', '#ffd166', '#ff8fab', '#90e0ef', '#06d6a0', '#ffb703'], text: '#e0fbfc' },
  mono: { bg: '#0a0a0a', ring: '#f2f2f2', rings: ['#f2f2f2', '#bdbdbd', '#8a8a8a', '#5e5e5e'], balls: ['#ffffff', '#d0d0d0', '#9a9a9a', '#ff2e55'], text: '#ffffff', style: { glow: false, grain: true } },
  gold: { bg: '#0d0a05', ring: '#f5d27a', rings: ['#f5d27a', '#e0b250', '#c9973a', '#ffe9a8'], balls: ['#fff4d1', '#ffd75e', '#ffb300', '#e0b250', '#fff9e6', '#c9973a'], text: '#ffe9a8', font: 'serif', style: { ballStyle: '3d', glow: true } },
  toxic: { bg: '#071006', ring: '#b6ff3b', rings: ['#b6ff3b', '#7cff6b', '#39ff14', '#d4ff00'], balls: ['#f4ff61', '#39ff14', '#ff2bd6', '#00ffd0', '#d4ff00', '#ffffff'], text: '#d4ff9a', style: { glow: true } },
  sakura: { bg: '#fff0f5', ring: '#d16b8f', rings: ['#ffb7c5', '#ff8fab', '#f7a8c4', '#e5989b', '#ffcad4'], balls: ['#d6336c', '#f783ac', '#9c36b5', '#e8590c', '#5c7cfa', '#2b8a3e'], text: '#7a2048', font: 'rounded', style: { glow: false, ballStyle: 'glossy' } },
  ice: { bg: '#06141f', ring: '#dff6ff', rings: ['#dff6ff', '#a9def9', '#7cc6fe', '#c4f1ff'], balls: ['#ffffff', '#a9def9', '#e4c1f9', '#7cc6fe', '#d0f4de', '#fcf6bd'], text: '#e8f7ff', style: { ballStyle: 'glass', glow: true } },
  lava: { bg: '#120402', ring: '#ff5a1f', rings: ['#ff2e00', '#ff5a1f', '#ff9500', '#ffcc00'], balls: ['#fff1a8', '#ffcc00', '#ff5a1f', '#ffe6d5', '#ff9500', '#ff2e00'], text: '#ffd2a6', style: { glow: true, bloom: true } },
  vaporwave: { bg: '#1a0b2e', ring: '#ff71ce', rings: ['#ff71ce', '#01cdfe', '#05ffa1', '#b967ff', '#fffb96'], balls: ['#fffb96', '#01cdfe', '#ff71ce', '#05ffa1', '#b967ff', '#ffffff'], text: '#fffb96', font: 'condensed', style: { backdrop: 'grid' } },
  candy: { bg: '#2b0a3d', ring: '#ffe3f1', rings: ['#ff4d9d', '#ffd23f', '#7cff6b', '#4dd4ff', '#c77dff'], balls: ['#ff4d9d', '#ffd23f', '#4dd4ff', '#7cff6b', '#c77dff', '#ff9f1c'], text: '#ffffff', font: 'rounded', style: { ballStyle: 'glossy' } },
  paper: { bg: '#f4efe6', ring: '#1b1b1b', rings: ['#1d3557', '#e63946', '#2a9d8f', '#f4a261', '#264653'], balls: ['#e63946', '#1d3557', '#2a9d8f', '#f4a261', '#6d597a', '#264653'], text: '#1b1b1b', font: 'serif', style: { glow: false, grain: true } },
  midnight: { bg: '#070a1a', ring: '#c9d6ff', rings: ['#7b8cff', '#a6b4ff', '#5865f2', '#c9d6ff'], balls: ['#ffe066', '#ffffff', '#ff8fab', '#7bffd0', '#a6b4ff', '#ffb86b'], text: '#e6ebff', style: { backdrop: 'stars' } },
  forest: { bg: '#0b1a12', ring: '#cfe8c4', rings: ['#52b788', '#74c69d', '#95d5b2', '#2d6a4f', '#b7e4c7'], balls: ['#ffd166', '#f4a261', '#ffffff', '#e76f51', '#b7e4c7', '#ffb4a2'], text: '#e9f5db' },
  retro: { bg: '#0b0f0b', ring: '#33ff66', rings: ['#33ff66', '#ffcc33', '#ff3366', '#33ccff'], balls: ['#ffcc33', '#ff3366', '#33ccff', '#33ff66', '#cc66ff', '#ff9933'], text: '#33ff66', font: 'mono', style: { scanlines: true, glow: false } },
  matrix: { bg: '#020a04', ring: '#39ff14', rings: ['#39ff14', '#00c853', '#b9ff9e', '#1f8a3a'], balls: ['#e8ffe0', '#39ff14', '#b9ff9e', '#00e676', '#c6ff00', '#69f0ae'], text: '#b9ff9e', font: 'mono', style: { glow: true, backdrop: 'matrix' } },
  bubblegum: { bg: '#ffd6ec', ring: '#ff3d9a', rings: ['#ff3d9a', '#ff85c0', '#c74bff', '#ffb3d9', '#ff5fa8'], balls: ['#ff1f8e', '#ffffff', '#c74bff', '#ff85c0', '#7c4dff', '#ffe066'], text: '#a1005a', font: 'rounded', style: { glow: false, ballStyle: 'glossy' } },
  cyberpunk: { bg: '#0d0221', ring: '#fcee0a', rings: ['#fcee0a', '#00f0ff', '#ff003c', '#fcee0a', '#711c91'], balls: ['#00f0ff', '#fcee0a', '#ff003c', '#ffffff', '#ea00d9', '#0abdc6'], text: '#fcee0a', font: 'condensed', style: { glow: true, chromatic: true, backdrop: 'grid' } },
  western: { bg: '#2b1a0e', ring: '#e9c46a', rings: ['#e9c46a', '#d4a373', '#bc6c25', '#f4e3c1'], balls: ['#f4e3c1', '#bc6c25', '#e9c46a', '#9c2c13', '#faedcd', '#6b4423'], text: '#f4e3c1', font: 'serif', style: { glow: false, grain: true, vignette: true } },
  meadow: { bg: '#cfe8ff', ring: '#3a7d44', rings: ['#3a7d44', '#7cb518', '#f5cb5c', '#5fa8d3', '#f28482'], balls: ['#ffffff', '#f28482', '#f5cb5c', '#3a7d44', '#5fa8d3', '#ff9f1c'], text: '#24476b', font: 'rounded', style: { glow: false, ballStyle: 'glossy' } },
  blood: { bg: '#080000', ring: '#b3001b', rings: ['#b3001b', '#7a0010', '#ff1f3d', '#4d000a'], balls: ['#ffffff', '#ff1f3d', '#d6d6d6', '#b3001b', '#ff6b6b', '#ffccd5'], text: '#ff4d5e', font: 'serif', style: { glow: true, vignette: true, grain: true } },
  abyss: { bg: '#000814', ring: '#1b98e0', rings: ['#1b98e0', '#00f5d4', '#3a0ca3', '#4cc9f0', '#13315c'], balls: ['#e0fbfc', '#00f5d4', '#f72585', '#4cc9f0', '#ffd60a', '#b5179e'], text: '#bde0fe', style: { glow: true, vignette: true, backdrop: 'bokeh' } },
  autumn: { bg: '#1f130b', ring: '#e76f51', rings: ['#e76f51', '#f4a261', '#e9c46a', '#bc4749', '#a3b18a'], balls: ['#ffd6a5', '#e76f51', '#f4a261', '#e9c46a', '#bc4749', '#fefae0'], text: '#fefae0', font: 'serif', style: { glow: false, grain: true } },
  festive: { bg: '#0b1d13', ring: '#f1faee', rings: ['#d62828', '#2a9d8f', '#f1faee', '#e9c46a', '#c1121f'], balls: ['#d62828', '#f1faee', '#2a9d8f', '#e9c46a', '#ff595e', '#8ac926'], text: '#f1faee', font: 'rounded', style: { glow: true, backdrop: 'snow' } },
  aurora: { bg: '#020617', ring: '#7cffcb', rings: ['#7cffcb', '#4ade80', '#a78bfa', '#22d3ee', '#f0abfc'], balls: ['#ffffff', '#7cffcb', '#a78bfa', '#22d3ee', '#f0abfc', '#4ade80'], text: '#e0fff4', style: { glow: true, bloom: true, backdrop: 'stars' } },
};

/** Racers for "versus": names, colors and (optionally) emoji. */
const RACERS: { labels: string[]; colors: string[]; emojis?: string[] }[] = [
  { labels: ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'White'], colors: ['#ff3b5c', '#3b8bff', '#2ee66b', '#ffd23f', '#b25cff', '#ff9f1c', '#ff7ac8', '#f2f2f2'] },
  { labels: ['Cat', 'Dog', 'Frog', 'Fox', 'Panda', 'Tiger', 'Pig', 'Monkey'], colors: ['#ffb3c6', '#ffd6a5', '#b9fbc0', '#ffc09f', '#e5e5e5', '#ffe066', '#ffc8dd', '#d4a373'], emojis: ['🐱', '🐶', '🐸', '🦊', '🐼', '🐯', '🐷', '🐵'] },
  { labels: ['Apple', 'Orange', 'Lemon', 'Grape', 'Peach', 'Melon', 'Cherry', 'Kiwi'], colors: ['#ff5c5c', '#ffa94d', '#ffe066', '#b197fc', '#ffc9a8', '#8ce99a', '#ff8787', '#a9e34b'], emojis: ['🍎', '🍊', '🍋', '🍇', '🍑', '🍉', '🍒', '🥝'] },
  { labels: ['1', '2', '3', '4', '5', '6', '7', '8'], colors: ['#ff4d6d', '#4dd4ff', '#ffd23f', '#7cff6b', '#c77dff', '#ff9f1c', '#ff7ac8', '#f2f2f2'], emojis: ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣'] },
];

/** Repaint a raw scene in a named palette: style colors, text, and every entity's own colors (teams keep theirs). */
function repaint(s: Raw, name: string): void {
  const pal = PALETTES[name];
  if (!pal) throw new Error(`palette: unknown palette "${name}". Available: ${Object.keys(PALETTES).join(', ')}`);
  const style = obj(s, 'style');
  Object.assign(style, { background: pal.bg, ringColor: pal.ring, palette: [...pal.balls] }, structuredClone(pal.style ?? {}));
  delete style.theme;
  const overlay = obj(s, 'overlay');
  overlay.textColor = pal.text;
  if (pal.font) overlay.font = pal.font;
  let ring = 0;
  let ball = 0;
  const nextRing = () => pal.rings[ring++ % pal.rings.length];
  for (const e of (s.entities ?? []) as Raw[]) {
    if (e.type === 'ball' || e.type === 'emitter' || e.type === 'pendulum') {
      if (e.team || e.teams) continue;
      if (e.colors) e.colors = e.colors.map(() => pal.balls[ball++ % pal.balls.length]);
      else if (e.color) e.color = pal.balls[ball++ % pal.balls.length];
    } else if (e.type === 'nested' || e.type === 'strata' || e.type === 'brickwall') {
      e.colors = e.type === 'strata' ? pal.rings.slice(0, 4) : [...pal.rings];
      if (e.type === 'strata' && e.fadeTo) e.fadeTo = pal.bg;
    } else if (e.type === 'ring' || e.type === 'polygon') {
      if (e.color) e.color = nextRing();
    } else if (e.type === 'stalker' || e.type === 'zone' || e.type === 'territory' || e.type === 'force' || e.type === 'portal') {
      continue;
    } else if (e.colors) e.colors = e.colors.map(() => nextRing());
    else if (e.color) e.color = nextRing();
  }
}

export const MODIFIERS: Record<string, ModifierDef> = {
  'grow-on-bounce': {
    description: 'The ball grows a little with every wall bounce. Ends when it fills its ring.',
    params: { amount: { default: 2, description: 'px of radius per bounce' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'grow', amount: p.amount }] }),
  },
  'shrinking-gap': {
    description: 'The exit gets narrower with every bounce.',
    params: { amount: { default: 1.5, description: 'degrees per bounce' }, min: { default: 3, description: 'smallest gap in degrees' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'shrinkGap', amount: p.amount, min: p.min }] }),
  },
  'speed-up': {
    description: 'Every bounce makes the ball a little faster.',
    params: { factor: { default: 1.03, description: 'speed multiplier per bounce' }, max: { default: 2600, description: 'top speed px/s' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'speedUp', factor: p.factor, max: p.max }] }),
  },
  'spin-up': {
    description: 'Every bounce spins the container faster.',
    params: { factor: { default: 1.04, description: 'spin multiplier per bounce' }, max: { default: 6, description: 'top spin rad/s' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'spinUp', factor: p.factor, max: p.max }] }),
  },
  multiply: {
    description: 'Every escape spawns new balls back inside. Runs to the time limit.',
    params: { count: { default: 2, description: 'balls spawned per escape' } },
    apply: (s, p) => {
      list(s, 'rules').push({ on: 'escape', do: [{ do: 'spawn', count: p.count }] });
      obj(s, 'duration').endOn = 'never';
      obj(s, 'overlay').counter = 'balls';
    },
  },
  'zero-g': {
    description: 'No gravity: balls fly in straight lines.',
    params: {},
    apply: (s) => (obj(s, 'world').gravity = 0),
  },
  'gravity-flip': {
    description: 'Gravity reverses on a timer.',
    params: { every: { default: 5, description: 'seconds between flips' } },
    apply: (s, p) => list(s, 'timeline').push({ every: p.every, start: p.every, do: [{ do: 'flipGravity' }] }),
  },
  'gravity-spin': {
    description: 'Gravity rotates a quarter turn on a timer.',
    params: { every: { default: 4, description: 'seconds between turns' }, degrees: { default: 90, description: 'degrees per turn' } },
    apply: (s, p) => list(s, 'timeline').push({ every: p.every, start: p.every, do: [{ do: 'rotateGravity', degrees: p.degrees }] }),
  },
  paint: {
    description: 'Balls leave permanent paint instead of fading trails.',
    params: {},
    apply: (s) => {
      obj(s, 'style').paint = true;
      obj(s, 'style').trail = 0;
    },
  },
  battle: {
    description: 'Balls lose hp when they collide; the last one standing wins.',
    params: { hp: { default: 10, description: 'starting hp per ball' }, damage: { default: 1, description: 'hp lost per hit' } },
    apply: (s, p) => {
      for (const b of balls(s)) b.hp ??= p.hp;
      list(s, 'rules').push({ on: 'hit', do: [{ do: 'damage', amount: p.damage, when: 'defending' }] });
      obj(s, 'duration').endOn = 'lastStanding';
      obj(s, 'overlay').counter = 'balls';
    },
  },
  race: {
    description: 'First ball out wins.',
    params: {},
    apply: (s) => {
      obj(s, 'duration').endOn = 'firstEscape';
      obj(s, 'overlay').winner = true;
    },
  },
  // ---- V2 ----------------------------------------------------------------------
  'break-rings': {
    description: 'Rings are cut into segments that break when hit: the ball smashes its way out.',
    params: { segments: { default: 24, description: 'segments per ring' }, hp: { default: 1, description: 'bounces each segment takes' } },
    apply: (s, p) => {
      for (const e of s.entities ?? []) if (e.type === 'ring' || e.type === 'nested') Object.assign(e, { segments: p.segments, segmentHp: p.hp });
      obj(s, 'style').ringStyle ??= 'segments';
    },
  },
  'hp-ring': {
    description: 'Each ring has hit points and shatters when they run out.',
    params: { hp: { default: 60, description: 'bounces to break a ring' } },
    apply: (s, p) => {
      for (const e of s.entities ?? []) if (e.type === 'ring' || e.type === 'nested') e.hp = p.hp;
      obj(s, 'overlay').counter = 'hp';
    },
  },
  split: {
    description: 'Every bounce splits the ball in two (until they get tiny).',
    params: { min: { default: 7, description: 'smallest radius that still splits' }, max: { default: 400, description: 'max balls' } },
    apply: (s, p) => {
      list(s, 'rules').push({ on: 'bounce', do: [{ do: 'split', min: p.min }] });
      obj(s, 'world').maxBalls = p.max;
      obj(s, 'duration').endOn = 'never';
      obj(s, 'overlay').counter = 'balls';
    },
  },
  absorb: {
    description: 'Bigger eats smaller: on contact the bigger ball swallows the smaller one. Last one wins.',
    params: {},
    apply: (s) => {
      list(s, 'rules').push({ on: 'hit', do: [{ do: 'absorb' }] });
      obj(s, 'duration').endOn = 'lastStanding';
      obj(s, 'overlay').counter = 'balls';
    },
  },
  merge: {
    description: 'Two balls of the same level merge into a bigger one.',
    params: { growth: { default: 1.25, description: 'radius multiplier per level' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'hit', do: [{ do: 'merge', growth: p.growth }] }),
  },
  infection: {
    description: 'One zombie, everyone else human: a zombie hit turns a human. Ends when everyone has turned.',
    params: { chance: { default: 0.35, description: 'chance a hit infects' } },
    apply: (s, p) => {
      if (!s.teams?.length) {
        s.teams = [
          { name: 'zombie', color: '#7cff6b', emoji: '🧟', beats: ['human'] },
          { name: 'human', color: '#4dd4ff', emoji: '🙂', beats: [] },
        ];
        for (const b of balls(s)) b.teams ??= ['zombie', ...Array.from({ length: Math.max(0, (b.count ?? 1) - 1) }, () => 'human')];
      }
      list(s, 'rules').push({ on: 'hit', do: [{ do: 'convert', chance: p.chance }] });
      obj(s, 'duration').endOn = 'oneTeam';
      obj(s, 'overlay').counter = 'teams';
    },
  },
  rps: {
    description: 'Rock, paper, scissors: every hit converts the loser. Ends when one side owns the arena.',
    params: {},
    apply: (s) => {
      if (!s.teams?.length) {
        s.teams = [
          { name: 'rock', color: '#b8b8c8', emoji: '🪨', beats: ['scissors'] },
          { name: 'paper', color: '#f4f1de', emoji: '📄', beats: ['rock'] },
          { name: 'scissors', color: '#ff4d6d', emoji: '✂️', beats: ['paper'] },
        ];
        for (const b of balls(s)) b.teams ??= ['rock', 'paper', 'scissors'];
      }
      list(s, 'rules').push({ on: 'hit', do: [{ do: 'convert' }] });
      obj(s, 'duration').endOn = 'oneTeam';
      obj(s, 'overlay').counter = 'teams';
    },
  },
  'black-hole': {
    description: 'A black hole in the middle pulls everything in and swallows what gets too close.',
    params: {
      strength: { default: 1400, description: 'pull at 100 px (px/s²)' },
      swallow: { default: 34, description: 'event horizon radius (px)' },
      grow: { default: 1.04, description: 'it gets this much stronger every second (1 = never)' },
    },
    apply: (s, p) => {
      const c = (s.entities ?? []).find((e: Raw) => e.type === 'ring' || e.type === 'polygon' || e.type === 'nested');
      list(s, 'entities').push({ type: 'force', kind: 'attract', x: c?.x ?? 540, y: c?.y ?? 960, strength: p.strength, swallow: p.swallow });
      if (p.grow !== 1) list(s, 'timeline').push({ every: 1, start: 1, do: [{ do: 'growForce', factor: p.grow, swallow: 0.6 }] });
      obj(s, 'overlay').counter = 'balls';
    },
  },
  storm: {
    description: 'The arena shrinks steadily (battle royale storm).',
    params: { rate: { default: 8, description: 'px per second' }, min: { default: 140, description: 'smallest radius' } },
    apply: (s, p) => list(s, 'timeline').push({ every: 0.1, start: 2, do: [{ do: 'shrinkContainer', amount: p.rate / 10, min: p.min }] }),
  },
  'add-side': {
    description: 'Every bounce adds a side to the polygon: triangle to circle.',
    params: { max: { default: 24, description: 'most sides' } },
    apply: (s, p) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'addSide', max: p.max }] }),
  },
  'gap-jump': {
    description: 'The exit jumps to a new random spot on every bounce.',
    params: {},
    apply: (s) => list(s, 'rules').push({ on: 'bounce', do: [{ do: 'moveGap' }] }),
  },
  'clone-trail': {
    description: 'Every bounce leaves a frozen clone behind; the ring slowly jams up.',
    params: { max: { default: 260, description: 'max balls' } },
    apply: (s, p) => {
      list(s, 'rules').push({ on: 'bounce', do: [{ do: 'clone' }] });
      obj(s, 'world').maxBalls = p.max;
      obj(s, 'overlay').counter = 'balls';
    },
  },
  butterfly: {
    description: 'Butterfly effect: ghost copies of each ball launched a millionth of a degree apart. They never touch, and slowly drift apart.',
    params: { copies: { default: 10, description: 'copies per ball' } },
    apply: (s, p) => {
      for (const b of balls(s)) b.copies = p.copies;
      obj(s, 'duration').endOn = obj(s, 'duration').endOn === 'firstEscape' ? 'allEscaped' : obj(s, 'duration').endOn;
    },
  },
  'string-art': {
    description: 'Every bounce draws a line to the last bounce point: string art.',
    params: {},
    apply: (s) => {
      obj(s, 'style').lines = 'web';
      obj(s, 'style').trail = 0.6;
    },
  },
  slowmo: {
    description: 'Slow motion around the climax.',
    params: { seconds: { default: 2, description: 'seconds of slow motion' }, factor: { default: 0.25, description: 'speed during slow motion' } },
    apply: (s, p) => Object.assign(obj(s, 'camera'), { slowmo: p.seconds, slowmoFactor: p.factor }),
  },
  meow: {
    description: 'Every bounce meows (in tune).',
    params: {},
    apply: (s) => (obj(s, 'audio').instrument = 'meow'),
  },
  rainbow: {
    description: 'Colors drift through the rainbow, with rainbow trails.',
    params: {},
    apply: (s) => Object.assign(obj(s, 'style'), { colorMode: 'rainbow', trailStyle: 'rainbow' }),
  },
  shake: {
    description: 'Screen shake on breaks, escapes and knockouts.',
    params: { amount: { default: 1, description: '0–3' } },
    apply: (s, p) => (obj(s, 'camera').shake = p.amount),
  },
  portals: {
    description: 'A pair of linked portals inside the arena.',
    params: { radius: { default: 42, description: 'portal size (px)' } },
    apply: (s, p) => {
      const c = (s.entities ?? []).find((e: Raw) => e.type === 'ring' || e.type === 'polygon' || e.type === 'nested');
      const x = c?.x ?? 540;
      const y = c?.y ?? 960;
      const R = (c?.type === 'nested' ? c.inner : c?.radius) ?? 420;
      list(s, 'entities').push({ type: 'portal', a: [x - R * 0.45, y - R * 0.25], b: [x + R * 0.4, y + R * 0.35], radius: p.radius });
    },
  },
  clock: {
    description: 'A countdown: beat it or "Time’s up". The final stretch turns red, ticks, and escalates (the exit widens, or balls speed up) so the climax tends to land just before zero.',
    params: {
      seconds: { default: 30, description: 'countdown length' },
      final: { default: 5, description: 'seconds of red, ticking final stretch' },
      rush: { default: true, description: 'escalate through the final stretch' },
    },
    apply: (s, p) => {
      const clock: Raw = { seconds: p.seconds, final: p.final };
      if (p.rush) {
        // Escape formats with ring gaps: the exit widens a little each second. Everything else: more speed, more hits.
        const endOn = s.duration?.endOn ?? 'firstEscape';
        const gapped = (s.entities ?? []).some((e: Raw) => (e.type === 'ring' && e.gaps?.length) || e.type === 'nested');
        clock.rush =
          gapped && (endOn === 'firstEscape' || endOn === 'allEscaped' || endOn === 'firstOut')
            ? [{ do: 'shrinkGap', amount: -3 }]
            : [{ do: 'speedUp', factor: 1.06, max: 3200 }];
      }
      s.clock = clock;
    },
  },
  // ---- weird: looks and sounds from analog horror, dreamcore and weirdcore ------------------
  vhs: {
    description: 'Analog horror: a camcorder tape at 3 a.m. Scanlines, grain, color fringing, glitch tears on big moments, a PLAY ▶ stamp and a mains-hum drone.',
    params: {},
    apply: (s) => {
      Object.assign(obj(s, 'style'), { scanlines: true, grain: true, vignette: true, chromatic: true, glitch: true });
      Object.assign(obj(s, 'overlay'), { vhs: true, font: 'mono' });
      Object.assign(obj(s, 'audio'), { drone: 'hum' });
    },
  },
  dreamcore: {
    description: 'Slowed + reverb: everything a few semitones down in a huge, washed-out hall, soft bloom, long hazy trails and pastel colors.',
    params: { semitones: { default: 5, description: 'how far down the sound goes' } },
    apply: (s, p) => {
      Object.assign(obj(s, 'style'), {
        bloom: true,
        trail: 0.9,
        trailStyle: 'ribbon',
        palette: ['#ffc6ff', '#bde0fe', '#caffbf', '#fdffb6', '#ffd6a5'],
        background: '#1b1530',
        ringColor: '#f5e6ff',
      });
      const audio = obj(s, 'audio');
      Object.assign(audio, { reverb: 0.8, instrument: 'glass', transpose: (audio.transpose ?? 0) - p.semitones });
    },
  },
  stutter: {
    description: 'Every escape restarts one short clip of a voice, cutting itself off, so a run of escapes stutters (a-a-a-a-ah); a streak of them drops into an endless falling swoop.',
    params: { at: { default: 4, description: 'escapes within 0.4 s that count as a streak' } },
    apply: (s, p) => Object.assign(obj(s, 'audio'), { escapeStyle: 'voice', burst: 'dive', burstAt: p.at, escapeSound: true }),
  },
  shepard: {
    description: 'A Shepard tone under everything: a pitch that seems to fall forever and never lands, swelling as the clock runs down.',
    params: { volume: { default: 0.5, description: 'drone volume 0–1' } },
    apply: (s, p) => Object.assign(obj(s, 'audio'), { drone: 'shepard', droneVolume: p.volume }),
  },
  glitch: {
    description: 'Digital glitch: the frame tears into shifted, color-split slices on every big moment, with a bass drop on streaks.',
    params: {},
    apply: (s) => {
      Object.assign(obj(s, 'style'), { glitch: true, chromatic: true });
      obj(s, 'camera').shake = Math.max(1, obj(s, 'camera').shake ?? 0);
      Object.assign(obj(s, 'audio'), { burst: 'drop', burstAt: 3 });
    },
  },
  mirror: {
    description: 'The playfield is mirrored: the left half reflected onto the right (or a four-way kaleidoscope). Text stays readable.',
    params: { quad: { default: false, description: 'four-way kaleidoscope instead of left-right' } },
    apply: (s, p) => (obj(s, 'style').mirror = p.quad ? 'quad' : 'x'),
  },
  eyes: {
    description: 'Every ball becomes an eye.',
    params: {},
    apply: (s) => {
      for (const b of balls(s)) {
        if (b.image || b.images || b.emoji || b.emojis || b.team || b.teams) continue;
        b.emoji = '👁️';
        b.radius = Math.max(b.radius ?? 22, 16);
      }
    },
  },
  whisper: {
    description: 'An out-of-place sentence appears one word per bounce (weirdcore text).',
    params: { line: { default: 0, description: 'which sentence (0–7)' } },
    apply: (s, p) => {
      const lines = [
        'you have been here before',
        'it is not a ring it is a door',
        'do not count the rings',
        'the ball remembers you',
        'nobody is coming to let it out',
        'this is the last time it escapes',
        'the room is bigger on the inside',
        'it was always this way',
      ];
      Object.assign(obj(s, 'overlay'), { reveal: lines[Math.abs(Math.round(p.line)) % lines.length], revealBy: 'words' });
    },
  },
  breathe: {
    description: 'The walls breathe: every ring and polygon slowly swells and shrinks.',
    params: { amount: { default: 18, description: 'px in and out' }, rate: { default: 0.4, description: 'breaths per second' } },
    apply: (s, p) => {
      // A sine wave of radius changes: each firing moves the walls by the slope, so the radius traces amount × cos.
      const w = 2 * Math.PI * p.rate;
      const step = 0.05;
      list(s, 'timeline').push({
        every: step,
        start: step,
        script: `ctx.world.do({ do: 'shrinkContainer', amount: ${round4(p.amount * w * step)} * Math.sin(${round4(w)} * ctx.time), min: 40 })`,
      });
    },
  },
  backrooms: {
    description: 'The backrooms: damp yellow wallpaper, buzzing fluorescent hum, a camcorder grain.',
    params: {},
    apply: (s) => {
      Object.assign(obj(s, 'style'), {
        background: '#b9a95a',
        ringColor: '#4a3f1c',
        palette: ['#f4ecc2', '#6b5a24', '#2b2410', '#e6d58a'],
        grain: true,
        vignette: true,
        backdrop: 'none',
        glow: false,
      });
      Object.assign(obj(s, 'overlay'), { textColor: '#2b2410' });
      Object.assign(obj(s, 'audio'), { drone: 'hum', reverb: Math.max(0.45, obj(s, 'audio').reverb ?? 0) });
    },
  },
  'tunnel-vision': {
    description: 'The camera locks onto the ball up close, so you never see the whole arena.',
    params: { zoom: { default: 2.4, description: 'how close' } },
    apply: (s, p) => {
      Object.assign(obj(s, 'camera'), { mode: 'chase', zoom: p.zoom });
      obj(s, 'style').vignette = true;
    },
  },
  descent: {
    description: 'The ring falls away: gravity points outward from the center (balls fall out through the walls) and the camera follows the ball down.',
    params: { gravity: { default: 2200, description: 'outward pull (px/s²)' } },
    apply: (s, p) => {
      const c = (s.entities ?? []).find((e: Raw) => e.type === 'ring' || e.type === 'polygon' || e.type === 'nested' || e.type === 'strata');
      list(s, 'entities').push({ type: 'force', kind: 'radial', x: c?.x ?? 540, y: c?.y ?? 960, strength: p.gravity, visible: false });
      obj(s, 'world').gravity = 0;
      Object.assign(obj(s, 'camera'), { mode: 'chase', orient: 'down', zoom: Math.max(1.6, obj(s, 'camera').zoom ?? 1) });
    },
  },
  // ---- weird: horror (something follows you) ----------------------------------------------
  'lights-out': {
    description: 'Lights out: pitch black but a pool of light around each ball, from a failing fluorescent tube that stutters and cuts out.',
    params: { light: { default: 190, description: 'radius of the light (px)' }, flicker: { default: true, description: 'the light stutters and cuts out' } },
    apply: (s, p) => Object.assign(obj(s, 'style'), { darkness: 0.97, light: p.light, flicker: p.flicker, vignette: true }),
  },
  stalker: {
    description: 'Something wakes up in the middle and drifts toward the ball, through the walls, faster and faster. Touch it and you are caught; get out of every ring and you are safe.',
    params: {
      speed: { default: 40, description: 'starting speed (px/s)' },
      accel: { default: 9, description: 'speed gained per second' },
      start: { default: 2.5, description: 'seconds before it moves' },
      outside: { default: false, description: 'it starts just outside the outermost wall and comes in, instead of waking in the middle' },
      harmless: { default: false, description: 'touching it only scares (a flash, a shriek), so the scene keeps its own ending' },
    },
    apply: (s, p) => {
      const ents: Raw[] = s.entities ?? [];
      const c = ents.find((e: Raw) => e.type === 'ring' || e.type === 'polygon' || e.type === 'nested' || e.type === 'strata');
      const x = c?.x ?? 540;
      let y = c?.y ?? 960;
      if (p.outside) {
        // The outermost wall: ring and polygon radius, nested rings' outer.
        const reach = Math.max(0, ...ents.map((e: Raw) => (e.type === 'ring' || e.type === 'polygon' ? (e.radius ?? 0) : e.type === 'nested' ? (e.outer ?? 0) : 0)));
        y += Math.min(reach + 90, 900);
      }
      list(s, 'entities').push({ type: 'stalker', mode: 'chase', x, y, speed: p.speed, accel: p.accel, start: p.start, deadly: !p.harmless });
      obj(s, 'style').chromatic = true;
      obj(s, 'camera').shake = Math.max(0.6, obj(s, 'camera').shake ?? 0);
    },
  },
  shadow: {
    description: 'The ball’s own shadow retraces its path a few seconds behind and slowly closes the gap. Stop moving, or cross your own path, and it catches you.',
    params: { delay: { default: 3, description: 'seconds behind at the start' }, catchUp: { default: 0.06, description: 'seconds it wins back each second' } },
    apply: (s, p) => {
      list(s, 'entities').push({ type: 'stalker', mode: 'shadow', delay: p.delay, catchUp: p.catchUp, start: p.delay, radius: 22 });
      obj(s, 'style').chromatic = true;
    },
  },
  watchers: {
    description: 'A circle of eyes just outside the arena that follow the ball wherever it goes. They never move, but brush past one and it shrieks and vanishes (only to come back).',
    params: { count: { default: 14, description: 'how many pairs of eyes' }, gap: { default: 70, description: 'px outside the outermost wall' } },
    apply: (s, p) => {
      const ents: Raw[] = s.entities ?? [];
      const c = ents.find((e: Raw) => e.type === 'ring' || e.type === 'polygon' || e.type === 'nested');
      const reach = Math.max(120, ...ents.map((e: Raw) => (e.type === 'ring' || e.type === 'polygon' ? (e.radius ?? 0) : e.type === 'nested' ? (e.outer ?? 0) : 0)));
      list(s, 'entities').push({ type: 'stalker', mode: 'chase', x: c?.x ?? 540, y: c?.y ?? 960, count: Math.max(2, Math.round(p.count)), circle: reach + p.gap, speed: 0, accel: 0, start: 0, radius: 22, deadly: false });
    },
  },
  heartbeat: {
    description: 'A heartbeat under everything that races as the stalker closes in (or as the clock runs down).',
    params: { volume: { default: 0.8, description: 'volume 0–1' } },
    apply: (s, p) => Object.assign(obj(s, 'audio'), { drone: 'heartbeat', droneVolume: p.volume }),
  },
  backmask: {
    description: 'Backmasked: each escape is a voice played backwards that restarts on the next one; a streak of escapes is a tape sucked into rewind.',
    params: { at: { default: 4, description: 'escapes within 0.4 s that count as a streak' } },
    apply: (s, p) => Object.assign(obj(s, 'audio'), { escapeStyle: 'reverse', burst: 'rewind', burstAt: p.at, escapeSound: true }),
  },
  'music-box': {
    description: 'A worn-out music box: bounces ring high and glassy in a big room, escapes are a warbling tine that restarts each time.',
    params: {},
    apply: (s) => {
      const audio = obj(s, 'audio');
      Object.assign(audio, { instrument: 'bell', transpose: (audio.transpose ?? 0) + 12, escapeStyle: 'musicbox', escapeSound: true, reverb: Math.max(0.5, audio.reverb ?? 0) });
    },
  },
  subliminal: {
    description: 'Single frames of words flash by, easy to miss (and on every big moment).',
    params: { set: { default: 0, description: 'which words (0–3)' } },
    apply: (s, p) => {
      const sets = [
        ['wake up', 'behind you', 'it sees you', 'not real'],
        ['look away', 'don’t blink', 'stay', 'it knows'],
        ['help', 'let me out', 'again', 'why'],
        ['run', 'closer', 'now', 'sorry'],
      ];
      obj(s, 'style').subliminal = sets[Math.abs(Math.round(p.set)) % sets.length];
    },
  },
  droste: {
    description: 'The room repeats: the frame shows inside itself, again and again, each copy smaller and turned a little.',
    params: { levels: { default: 3, description: 'how many times (1–6)' } },
    apply: (s, p) => (obj(s, 'style').droste = Math.max(1, Math.min(6, Math.round(p.levels)))),
  },
  liar: {
    description: 'The countdown lies: for a split second it skips back, or flashes 0:00.',
    params: {},
    apply: (s) => (obj(s, 'overlay').clockLies = true),
  },
  unease: {
    description: 'The camera is never quite level: it slowly tilts, drifts and breathes.',
    params: { amount: { default: 0.6, description: '0–1' } },
    apply: (s, p) => (obj(s, 'camera').unease = Math.max(0, Math.min(1, p.amount))),
  },
  // ---- quick-setting looks, sounds and twists ---------------------------------------------
  palette: {
    description: 'Repaint everything in a named palette (background, rings, balls, text), over the scene’s own colors: neon, pastel, sunset, ocean, mono, gold, toxic, sakura, ice, lava, vaporwave, candy, paper, midnight, forest, retro, matrix, bubblegum, cyberpunk, western, meadow, blood, abyss, autumn, festive, aurora.',
    params: { name: { default: 'neon', description: 'which palette' } },
    apply: (s, p) => repaint(s, String(p.name)),
  },
  versus: {
    description: 'Which one gets out first? The scene’s ball becomes a race between named, colored balls (or animals, fruit, numbers). The first ball out of every ring wins.',
    params: { count: { default: 2, description: 'how many balls race (2–8)' }, set: { default: 0, description: '0 colors, 1 animals, 2 fruit, 3 numbers' } },
    apply: (s, p) => {
      const ball = balls(s).find((b) => (b.count ?? 1) > 0 && !b.team && !b.teams);
      if (!ball) return;
      const n = Math.max(2, Math.min(8, Math.round(p.count)));
      const set = RACERS[Math.abs(Math.round(p.set)) % RACERS.length];
      ball.count = n;
      ball.colors = set.colors.slice(0, n);
      ball.labels = set.labels.slice(0, n);
      if (set.emojis) ball.emojis = set.emojis.slice(0, n);
      ball.spread = Math.max(ball.spread ?? 0, (ball.radius ?? 22) * 3);
      delete ball.color;
      delete ball.direction;
      const duration = obj(s, 'duration');
      const ringCount = (s.entities ?? []).filter((e: Raw) => e.type === 'ring' || e.type === 'polygon').length + (s.entities ?? []).reduce((n: number, e: Raw) => n + (e.type === 'nested' || e.type === 'strata' ? 2 : 0), 0);
      if (duration.endOn === 'allEscaped' || duration.endOn === undefined || (duration.endOn === 'firstEscape' && ringCount > 1)) duration.endOn = ringCount > 1 ? 'firstOut' : 'firstEscape';
      obj(s, 'overlay').winner = true;
      const audio = obj(s, 'audio');
      if (audio.rhythmLock) audio.rhythmLock = false;
    },
  },
  'ball-size': {
    description: 'Every ball (and the template for spawned ones) grows or shrinks by a factor. Bigger balls fit through fewer gaps.',
    params: { factor: { default: 1.5, description: 'radius multiplier' } },
    apply: (s, p) => {
      for (const b of balls(s)) b.radius = Math.max(2, Math.round((b.radius ?? 22) * p.factor * 10) / 10);
    },
  },
  hype: {
    description: 'A big finish: a 3-2-1 intro, slow motion into the climax, a bass drop, confetti, bloom and screen shake.',
    params: { slowmo: { default: 1.6, description: 'seconds of slow motion at the climax' } },
    apply: (s, p) => {
      Object.assign(obj(s, 'camera'), { countdown: 3, slowmo: p.slowmo, slowmoFactor: 0.3, shake: Math.max(1.2, obj(s, 'camera').shake ?? 0) });
      Object.assign(obj(s, 'style'), { confetti: true, bloom: true, chromatic: true });
      obj(s, 'audio').climax = 'drop';
    },
  },
  asmr: {
    description: 'ASMR: soft, close, wooden and glassy taps in a small room, no music bed or big hits, long silky trails.',
    params: { instrument: { default: 'kalimba', description: 'kalimba, marimba, glass, pop or bell' } },
    apply: (s, p) => {
      const audio = obj(s, 'audio');
      Object.assign(audio, { instrument: p.instrument, reverb: 0.22, drone: 'none', climax: 'none', escapeStyle: 'classic', burst: 'none', volume: Math.min(audio.volume ?? 0.7, 0.62), bounceSpacing: Math.max(audio.bounceSpacing ?? 0, 0.05) });
      Object.assign(obj(s, 'style'), { trail: 0.9, trailStyle: 'ribbon', glitch: false, chromatic: false, scanlines: false });
      obj(s, 'camera').shake = 0;
    },
  },
  arcade: {
    description: '8-bit arcade: chiptune bleeps, a green-screen palette, scanlines, blocky dots for trails and a mono font.',
    params: {},
    apply: (s) => {
      repaint(s, 'retro');
      const audio = obj(s, 'audio');
      Object.assign(audio, { instrument: 'chip', reverb: 0.1 });
      Object.assign(obj(s, 'style'), { trailStyle: 'dots', ballStyle: 'flat', glow: false, bloom: false, scanlines: true, ringStyle: 'segments' });
      obj(s, 'overlay').font = 'mono';
    },
  },
  lofi: {
    description: 'Lo-fi: a soft, slightly flat piano in a warm room, record crackle (or the scene’s rain), dusky colors, film grain and a vignette. Beats to escape to.',
    params: {},
    apply: (s) => {
      repaint(s, 'sunset');
      const audio = obj(s, 'audio');
      // Record crackle under it, unless the scene already has rain.
      const rain = audio.drone === 'rain';
      Object.assign(audio, { instrument: 'piano', transpose: (audio.transpose ?? 0) - 3, reverb: 0.45, volume: Math.min(audio.volume ?? 0.7, 0.65), climax: 'none', drone: rain ? 'rain' : 'vinyl', droneVolume: rain ? (audio.droneVolume ?? 0.5) : 0.35 });
      const style = obj(s, 'style');
      // Weather stays (rain on the window suits it); other backdrops go.
      const weather = ['rain', 'snow', 'bokeh'].includes(style.backdrop);
      Object.assign(style, { grain: true, vignette: true, bloom: true, glow: false, trailStyle: 'ribbon', backdrop: weather ? style.backdrop : 'none' });
      obj(s, 'overlay').font = 'serif';
    },
  },
  countdown: {
    description: 'A 3-2-1-GO intro with the run frozen.',
    params: { count: { default: 3, description: 'counts' } },
    apply: (s, p) => (obj(s, 'camera').countdown = p.count),
  },
};

const round4 = (x: number) => Math.round(x * 1e4) / 1e4;

/** Apply a "modifiers" list to a raw scene, in order. */
export function applyModifiers(scene: Raw, mods: unknown): void {
  if (mods === undefined) return;
  if (!Array.isArray(mods)) throw new Error('modifiers: must be a list');
  mods.forEach((m, i) => {
    const name = typeof m === 'string' ? m : (m as Params)?.use;
    const def = typeof name === 'string' ? MODIFIERS[name] : undefined;
    if (!def) throw new Error(`modifiers.${i}: unknown modifier "${String(name)}". Available: ${Object.keys(MODIFIERS).join(', ')}`);
    const given = typeof m === 'string' ? {} : { ...(m as Params) };
    delete given.use;
    for (const k of Object.keys(given)) {
      if (!(k in def.params)) throw new Error(`modifiers.${i} (${name}): unknown option "${k}". Options: ${Object.keys(def.params).join(', ') || 'none'}`);
    }
    const params = Object.fromEntries(Object.entries(def.params).map(([k, v]) => [k, given[k] ?? v.default]));
    def.apply(scene, params);
  });
}
