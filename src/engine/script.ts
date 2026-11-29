/**
 * Custom rule scripts: small pieces of JavaScript in a scene file that run on
 * an event (rules) or on a schedule (timeline). They let a scene do things the
 * built-in actions can't, while staying deterministic.
 *
 *   { "on": "hit", "script": "if (ctx.other) ctx.ball.color = ctx.other.color" }
 *
 * What a script gets (`ctx`):
 *   ctx.event      'bounce' | 'escape' | 'hit' | 'eliminate' | 'strike' | 'wake' | 'break' | 'teleport'
 *                  | 'swallow' | 'capture' | 'merge' | 'convert' | 'corner' | 'finish' | 'zone' | 'respawn' | 'timeline'
 *   ctx.zone       the zone index for a 'zone' event (and a score action or world.score() inside it), else -1
 *   ctx.solid      the wall / peg / brick / spinner index a 'bounce' hit (world.solids()[i]), else -1
 *   A script may move a solid itself: set its x1, y1, x2, y2 (cx, cy for bricks and spinners) and also
 *   mvx, mvy (its velocity, px/s) so balls it meets are pushed, not just shoved aside.
 *   ctx.time       seconds since the start
 *   ctx.ball       the ball the event happened to (mutable: x, y, vx, vy, r, color, hp, label…), or null
 *   ctx.other      the other ball in a hit / strike / wake, or null
 *   ctx.container  the ring or polygon involved (mutable: spin, radius, gaps…), or null
 *   ctx.world      balls(), spawn({x,y,speed,direction,radius,color}), do(action), gravity(x, y), end(), time, bounces,
 *                  kill(ball) (eliminate it: counts for lastStanding; a ball with lives respawns instead),
 *                  setVelocity(ball, vx, vy) (set and keep it, for any ball, e.g. from a timeline script),
 *                  score(ball, n) (add points to it and its team), teamScore(name),
 *                  respawn(ball) (back to its spawn point, full hp; works on a dead ball too),
 *                  freeze(ball) (stop it dead: it wakes when another ball hits it hard enough),
 *                  zone(i) (the balls inside zone i right now), zones() (every zone: set .off = true to take one away,
 *                  or change .label, .points), solids() (walls, pegs, bricks, spinners: .alive, .color…)
 *                  (do() takes any action, V2 ones included: split, clone, moveGap, addSide, growForce, freezeAll…)
 *   ctx.rng        seeded randomness: next(), range(min, max), int(n)
 *   ctx.state      an object that persists between calls (counters, flags)
 *
 * Determinism: Math.random, Date, timers and network access are not available.
 * This is not a security sandbox: scene scripts are code, so only open scene
 * files you trust. The studio runs every scripted scene headless in a Worker
 * first, so a script that loops forever is caught instead of freezing the page.
 */
import * as D from './dmath';
import type { Ball, Container, Solid, Zone } from './world';

export interface ScriptWorld {
  balls(): Ball[];
  spawn(opts?: { x?: number; y?: number; speed?: number; direction?: number; radius?: number; color?: string; spread?: number }): Ball | null;
  do(action: unknown): void;
  gravity(x: number, y: number): void;
  end(): void;
  /** Eliminate a ball (as if it ran out of hp). */
  kill(ball: Ball): void;
  /** Set a ball's velocity and keep it (re-bases its energy budget). */
  setVelocity(ball: Ball, vx: number, vy: number): void;
  /** Add points to a ball (and its team). */
  score(ball: Ball, n?: number): void;
  /** A team's points. */
  teamScore(name: string): number;
  /** Send a ball back to its spawn point at its launch speed, with full hp (a dead one comes back to life). */
  respawn(ball: Ball): void;
  /** Stop a ball dead (frozen): another ball hitting it hard enough wakes it (a 'wake' rule). */
  freeze(ball: Ball): void;
  /** The balls inside zone i right now. */
  zone(i: number): Ball[];
  /** Every zone (mutable: off, label, points, perSecond). */
  zones(): Zone[];
  /** Every wall, peg, brick and spinner (mutable: alive, color, deadly, boost). */
  solids(): Solid[];
  readonly time: number;
  readonly bounces: number;
}

export interface ScriptContext {
  event: string;
  zone: number;
  solid: number;
  time: number;
  ball: Ball | null;
  other: Ball | null;
  container: Container | null;
  world: ScriptWorld;
  rng: { next(): number; range(min: number, max: number): number; int(n: number): number };
  state: Record<string, unknown>;
}

export type ScriptFn = (ctx: ScriptContext) => void;

/**
 * Math without Math.random, with the transcendental functions swapped for the
 * engine's deterministic ones (dmath.ts), so scripts give the same results in
 * every browser and in Node.
 */
const SAFE_MATH: Readonly<Record<string, unknown>> = Object.freeze({
  ...Object.fromEntries(Object.getOwnPropertyNames(Math).filter((k) => k !== 'random').map((k) => [k, (Math as unknown as Record<string, unknown>)[k]])),
  sin: D.sin,
  cos: D.cos,
  tan: D.tan,
  atan: D.atan,
  atan2: D.atan2,
  asin: D.asin,
  acos: D.acos,
  exp: D.exp,
  log: D.log,
  pow: D.pow,
  hypot: (...xs: number[]) => Math.sqrt(xs.reduce((a, x) => a + x * x, 0)),
});

/** Names shadowed (set to undefined) inside scripts. */
const SHADOWED = ['Date', 'window', 'document', 'globalThis', 'self', 'fetch', 'XMLHttpRequest', 'WebSocket', 'setTimeout', 'setInterval', 'performance', 'crypto', 'process', 'require'];

/** Compile a script. Throws a scene-style error if it doesn't parse. */
export function compileScript(src: string, where: string): ScriptFn {
  let fn: (...args: unknown[]) => unknown;
  try {
    fn = new Function('ctx', 'Math', ...SHADOWED, `"use strict";\n${src}`) as (...args: unknown[]) => unknown;
  } catch (err) {
    throw new Error(`Invalid scene:\n${where}: script does not compile: ${(err as Error).message}`);
  }
  return (ctx) => void fn(ctx, SAFE_MATH);
}
