/**
 * The scene catalog behind the scene browser: what each scene is (title, family,
 * description, tags), search, and the per-browser lists (favorites, recently
 * opened, seen). Tags come from the scene file's own `tags` plus a few read off
 * the resolved scene (clock, rhythm lock, stalker, song…), so every scene is
 * findable by what it does even without hand-written tags.
 */
import type { Scene } from '../engine/scene';
import { mergeSource, resolveScene } from '../engine/source';
import { categoryOf, FAMILIES, type SceneEntry } from '../scenes';
import { songIndex } from '../songs';

const songTitle = (name: string) => songIndex[name]?.title ?? name.replace(/-/g, ' ');

export interface CatalogItem {
  name: string;
  title: string;
  /** The on-screen hook (overlay title), if different from the title. */
  hook: string;
  description: string;
  family: string;
  familyLabel: string;
  /** Shown as chips: the scene's own tags first, then derived ones. */
  tags: string[];
  /** Everything searchable, lower-case. */
  haystack: string;
  /** Remix or tournament match of another scene. */
  parent: string | null;
  /** Resolve error, if the scene is broken. */
  error: string;
  /** Hash of the resolved scene (thumbnail cache key). */
  key: string;
  seconds: number;
}

const familyLabel = new Map(FAMILIES);
const cache = new Map<string, CatalogItem>(); // name|json -> item

/** Remixes and tournament matches belong to the scene they were made from. */
export function parentOf(name: string, names: Set<string>): string | null {
  const m = /^(.+?)-(remix-\d+|cup(-[\w-]+)?)$/.exec(name);
  if (m && names.has(m[1])) return m[1];
  const cup = /^(.+?)-cup-r\d+-m\d+$/.exec(name);
  if (cup && names.has(cup[1])) return cup[1];
  return null;
}

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Tags read off what the scene does. */
function derivedTags(s: Scene, merged: Record<string, unknown>): string[] {
  const t: string[] = [];
  const types = new Set(s.entities.map((e) => e.type));
  const balls = s.entities.reduce((n, e) => n + (e.type === 'ball' ? e.count * e.copies : e.type === 'emitter' ? e.count : 0), 0);
  if (s.clock) t.push('clock');
  if (s.audio.rhythmLock) t.push('rhythm lock');
  if (s.audio.melody.startsWith('midi:')) t.push('song');
  if (types.has('stalker')) t.push('stalker');
  if (s.style.darkness > 0) t.push('dark');
  if (s.teams.length) t.push('teams');
  if (s.entities.some((e) => e.type === 'ball' && e.weapon)) t.push('weapons');
  if (s.entities.some((e) => e.type === 'ball' && (e.emoji || e.emojis?.length))) t.push('emoji');
  if (types.has('pendulum')) t.push('pendulum');
  if (types.has('portal')) t.push('portals');
  if (types.has('force')) t.push('forces');
  if (types.has('brick') || s.entities.some((e) => (e.type === 'ring' || e.type === 'polygon' || e.type === 'wall' || e.type === 'peg') && (e.hp || (e.type === 'ring' && e.segments)))) t.push('breakable');
  if (s.camera.mode === 'chase' || s.camera.mode === 'zoomOut') t.push('deep');
  if (balls >= 60 || s.world.maxBalls >= 400) t.push('crowd');
  if (s.entities.filter((e) => e.type === 'ring').length >= 20) t.push('many rings');
  if (s.style.reveal) t.push('reveal');
  if (s.duration.trimStart > 0) t.push('loop');
  if (s.rules.some((r) => r.script) || s.timeline.some((r) => r.script)) t.push('script');
  for (const m of (merged.modifiers as unknown[]) ?? []) {
    const n = typeof m === 'string' ? m : (m as { use?: string })?.use;
    if (n) t.push(n);
  }
  return t;
}

export function catalogItem(entry: SceneEntry, all: SceneEntry[], sources: Record<string, unknown>, names: Set<string>): CatalogItem {
  const ck = `${entry.name}|${JSON.stringify(entry.raw)}|${(entry.raw as { extends?: string })?.extends ? JSON.stringify(sources[(entry.raw as { extends: string }).extends]) : ''}`;
  const hit = cache.get(ck);
  if (hit) return hit;
  const raw = (entry.raw ?? {}) as { title?: string; description?: string; tags?: string[]; overlay?: { title?: string } };
  const family = categoryOf(entry, all);
  let scene: Scene | null = null;
  let merged: Record<string, unknown> = {};
  let error = '';
  try {
    merged = mergeSource(entry.name, sources);
    scene = resolveScene(entry.name, sources);
  } catch (err) {
    error = (err as Error).message;
  }
  const own = raw.tags ?? (scene?.tags ?? []);
  const derived = scene ? derivedTags(scene, merged) : ['broken'];
  const tags = [...new Set([...own.map((x) => x.toLowerCase()), ...derived])];
  const title = scene?.title && scene.title !== 'Untitled' ? scene.title : entry.name;
  const hook = scene?.overlay.title ?? raw.overlay?.title ?? '';
  const song = scene?.audio.melody.startsWith('midi:') ? songTitle(scene.audio.melody.slice(5)) : '';
  const item: CatalogItem = {
    name: entry.name,
    title,
    hook: hook && hook !== title ? hook : '',
    description: raw.description ?? '',
    family,
    familyLabel: familyLabel.get(family) ?? family,
    tags,
    haystack: [title, hook, entry.name.replace(/-/g, ' '), raw.description ?? '', familyLabel.get(family) ?? '', tags.join(' '), song, scene?.audio.instrument ?? '']
      .join(' \u0001 ')
      .toLowerCase(),
    parent: parentOf(entry.name, names),
    error,
    key: scene ? hash(JSON.stringify(scene)) : 'broken',
    seconds: scene ? (scene.clock?.seconds ?? scene.duration.max) : 0,
  };
  cache.set(ck, item);
  return item;
}

/** Search score: 0 = no match. Every word must match somewhere; title hits rank highest. */
export function score(item: CatalogItem, words: string[]): number {
  if (!words.length) return 1;
  let total = 0;
  const title = `${item.title} ${item.hook}`.toLowerCase();
  for (const w of words) {
    const at = item.haystack.indexOf(w);
    if (at < 0) return 0;
    if (title.startsWith(w)) total += 8;
    else if (new RegExp(`(^|\\W)${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) total += 5;
    else if (item.name.includes(w)) total += 4;
    else if (item.tags.some((t) => t.startsWith(w))) total += 3;
    else total += 1;
  }
  return total;
}

// ---- Per-browser lists (localStorage) --------------------------------------------------

function load(key: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(`bes:${key}`) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function save(key: string, list: string[]): void {
  try {
    localStorage.setItem(`bes:${key}`, JSON.stringify(list));
  } catch {
    /* storage unavailable: fine */
  }
}

export const favorites = {
  list: () => load('favorites'),
  has: (name: string) => load('favorites').includes(name),
  toggle(name: string): boolean {
    const l = load('favorites');
    const on = !l.includes(name);
    save('favorites', on ? [...l, name] : l.filter((n) => n !== name));
    return on;
  },
  rename(from: string, to: string): void {
    save('favorites', load('favorites').map((n) => (n === from ? to : n)));
  },
};

/** Most recent first, capped. */
export const recents = {
  list: () => load('recent'),
  push(name: string): void {
    save('recent', [name, ...load('recent').filter((n) => n !== name)].slice(0, 24));
    seen.mark(name);
  },
};

/**
 * Scenes opened (or present when the browser was first used): anything else
 * that arrived recently counts as new.
 */
export const seen = {
  has: (name: string) => load('seen').includes(name),
  mark(name: string): void {
    const l = load('seen');
    if (!l.includes(name)) save('seen', [...l, name]);
  },
  /** First use: everything there now has been seen. */
  init(names: string[]): void {
    if (localStorage.getItem('bes:seen') === null) save('seen', names);
  },
  all: () => new Set(load('seen')),
};

// ---- Thumbnails (IndexedDB, so they survive reloads) ---------------------------------------

let dbp: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  dbp ??= new Promise((ok) => {
    try {
      const req = indexedDB.open('bes-thumbs', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('t');
      req.onsuccess = () => ok(req.result);
      req.onerror = () => ok(null);
    } catch {
      ok(null);
    }
  });
  return dbp;
}

export async function getThumb(key: string): Promise<string | null> {
  const d = await db();
  if (!d) return null;
  return new Promise((ok) => {
    const r = d.transaction('t').objectStore('t').get(key);
    r.onsuccess = () => ok(typeof r.result === 'string' ? r.result : null);
    r.onerror = () => ok(null);
  });
}

export async function putThumb(key: string, url: string): Promise<void> {
  const d = await db();
  if (!d) return;
  d.transaction('t', 'readwrite').objectStore('t').put(url, key);
}
