/**
 * Captions (overlay.captions): timed ones (`at`) and event ones (`on`). Event
 * captions are fired from the world's event log, so they follow the run (a new
 * seed moves them with the events) and the export matches the preview. Drawing
 * only: nothing here touches the World.
 */
import { PHYSICS_HZ, type Scene } from '../engine/scene';
import type { SimEvent, World } from '../engine/world';

type CaptionSpec = NonNullable<Scene['overlay']['captions']>[number];

export interface ShownCaption {
  /** Seconds (world time) it appears. */
  start: number;
  /** Seconds (world time) it is gone. */
  end: number;
  text: string;
}

/** Default seconds on screen for an event caption. */
const EVENT_FOR = 2;

export class CaptionTrack {
  private readonly timed: CaptionSpec[];
  private readonly onEvent: { spec: CaptionSpec; n: number }[];
  private fired: { start: number; for: number; text: string }[] = [];
  /** Balls in play, tallied from the event log ({left}). */
  private live = 0;

  constructor(scene: Scene) {
    const list = scene.overlay.captions ?? [];
    this.timed = list.filter((c) => c.at !== undefined).sort((a, b) => a.at! - b.at!);
    this.onEvent = list.filter((c) => c.on !== undefined).map((spec) => ({ spec, n: 0 }));
  }

  get empty(): boolean {
    return !this.timed.length && !this.onEvent.length;
  }

  /** Feed one event from the log (in order). */
  feed(e: SimEvent, world: World): void {
    const ball = e.ball >= 0 ? world.balls[e.ball] : undefined;
    if (ball && !ball.projectile) {
      if (e.type === 'spawn') this.live++;
      else if (e.type === 'eliminate' || e.type === 'swallow' || e.type === 'exit' || e.type === 'merge') this.live = Math.max(0, this.live - 1);
    }
    if (!this.onEvent.length) return;
    const t = e.step / PHYSICS_HZ;
    for (const c of this.onEvent) {
      const s = c.spec;
      if (s.on !== e.type) continue;
      if (ball?.projectile) continue;
      if (s.zone !== undefined && e.zone !== s.zone) continue;
      if (s.after !== undefined && t < s.after) continue;
      c.n++;
      if (s.nth !== undefined && c.n !== s.nth) continue;
      if (s.every !== undefined && c.n % s.every !== 0) continue;
      const teamIdx = e.type === 'convert' || e.type === 'capture' ? (e.n ?? -1) : world.teamOf(ball?.team);
      const team = world.teams[teamIdx]?.name ?? '';
      const text = s.text
        .replace(/\{n\}/g, String(c.n))
        .replace(/\{label\}/g, ball?.label ?? ball?.emoji ?? 'ball')
        .replace(/\{team\}/g, team ? team[0].toUpperCase() + team.slice(1) : '')
        .replace(/\{left\}/g, String(this.live))
        .replace(/\{score\}/g, String(e.type === 'score' ? (e.n ?? 0) : Math.floor(ball?.score ?? 0)));
      this.fired.push({ start: t, for: s.for ?? EVENT_FOR, text });
      if (this.fired.length > 8) this.fired.shift();
    }
  }

  /** The caption on screen at world time t, or null. */
  at(t: number): ShownCaption | null {
    let best: { start: number; for: number; text: string } | null = null;
    for (const c of this.timed) if (c.at! <= t && (!best || c.at! >= best.start)) best = { start: c.at!, for: c.for ?? 4, text: c.text };
    for (const f of this.fired) if (f.start <= t && (!best || f.start >= best.start)) best = f;
    if (!best) return null;
    let next = Infinity;
    for (const c of this.timed) if (c.at! > best.start && c.at! < next) next = c.at!;
    const end = Math.min(next, best.start + best.for);
    return t < end ? { start: best.start, end, text: best.text } : null;
  }
}
