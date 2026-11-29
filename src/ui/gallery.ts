/**
 * The scene browser. Replaces the old scene picklist: a searchable, filterable
 * library of every scene with live previews.
 *
 *  - Sidebar: the current scene as a card (thumbnail, title, family), with
 *    ‹ › (or [ ]) to flip through the browser's current list one scene at a time.
 *  - Browser (B, / or ⌘K): type to search titles, hooks, descriptions, tags,
 *    songs and modifiers; arrow keys pick, Enter opens. The rail filters by
 *    Favorites, Recent, New, family or tag. Hovering a card (or picking it with
 *    the keyboard) plays it live.
 *  - Each card's ⋯ menu: New from this, Duplicate, Rename, Delete.
 */
import type { Scene } from '../engine/scene';
import { resolveScene } from '../engine/source';
import { renderStill } from '../export/still';
import { FAMILIES, type SceneEntry } from '../scenes';
import { type CatalogItem, catalogItem, favorites, getThumb, putThumb, recents, score, seen } from './catalog';
import { ask, slug } from './modal';
import { Player } from './player';

export interface GalleryHooks {
  scenes(): SceneEntry[];
  sources(): Record<string, unknown>;
  current(): string;
  /** Switch to a scene (handles unsaved changes). */
  open(name: string): void;
  /** Run a file operation on the dev server; returns the resulting scene name. */
  op(op: 'derive' | 'duplicate' | 'rename' | 'delete', name: string, to?: string): Promise<string>;
  /** How many quick settings a scene has (quick/<name>.json). */
  quickCount?(name: string): number;
}

type Filter = { kind: 'all' | 'fav' | 'recent' | 'new' | 'remix' } | { kind: 'family' | 'tag' | 'children'; value: string };
type Sort = 'family' | 'newest' | 'az' | 'length';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const pref = {
  get: (k: string) => {
    try {
      return localStorage.getItem(`bes:browser-${k}`);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(`bes:browser-${k}`, v);
    } catch {
      /* fine */
    }
  },
};

let hooks: GalleryHooks;
let filter: Filter = parseFilter(pref.get('filter'));
let sort: Sort = (pref.get('sort') as Sort) || 'family';
let view: 'grid' | 'list' = pref.get('view') === 'list' ? 'list' : 'grid';
/** Scene file dates from the dev server (Newest sort, New badges). */
let dates: Record<string, { created: number; modified: number }> = {};
/** The cards on screen, in order (keyboard navigation). */
let shown: CatalogItem[] = [];
let active = -1;
let observer: IntersectionObserver | null = null;
const NEW_FOR = 4 * 864e5;

function parseFilter(s: string | null): Filter {
  try {
    const f = JSON.parse(s ?? '');
    if (f && typeof f.kind === 'string') return f as Filter;
  } catch {
    /* default */
  }
  return { kind: 'all' };
}

export function initGallery(h: GalleryHooks): void {
  hooks = h;
  $('scene-current').addEventListener('click', () => openGallery());
  $('scene-prev').addEventListener('click', () => stepScene(-1));
  $('scene-next').addEventListener('click', () => stepScene(1));
  $('g-close').addEventListener('click', closeGallery);
  $('g-random').addEventListener('click', surprise);
  const search = $<HTMLInputElement>('g-search');
  search.addEventListener('input', () => {
    active = -1;
    build();
  });
  search.addEventListener('keydown', onSearchKey);
  const sortSel = $<HTMLSelectElement>('g-sort');
  sortSel.value = sort;
  sortSel.addEventListener('change', () => {
    sort = sortSel.value as Sort;
    pref.set('sort', sort);
    build();
  });
  for (const b of document.querySelectorAll<HTMLButtonElement>('#g-view button')) {
    b.addEventListener('click', () => {
      view = b.dataset.view === 'list' ? 'list' : 'grid';
      pref.set('view', view);
      build();
    });
  }
  $('g-groups').addEventListener('mouseleave', () => stopPreview());
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('.g-menu, .g-more')) closeMenu();
  });
  void fetch('/__studio/scene-dates')
    .then((r) => (r.ok ? r.json() : {}))
    .then((d: typeof dates) => {
      dates = d ?? {};
      // First use: what was already here more than a day ago counts as seen.
      const day = Date.now() - 864e5;
      seen.init(Object.keys(dates).filter((n) => (dates[n]?.created ?? 0) < day));
      refreshGallery();
    })
    .catch(() => undefined);
  showCurrent();
}

export function openGallery(): void {
  $('gallery').hidden = false;
  active = -1;
  build();
  const search = $<HTMLInputElement>('g-search');
  search.focus();
  search.select();
  // Start on the current scene.
  const i = shown.findIndex((s) => s.name === hooks.current());
  if (i >= 0) setActive(i, false);
}

export function closeGallery(): void {
  $('gallery').hidden = true;
  // Keys go back to the studio (Space, [ ], …), not the hidden search box.
  if (document.activeElement instanceof HTMLElement && $('gallery').contains(document.activeElement)) document.activeElement.blur();
  stopPreview();
  closeMenu();
  observer?.disconnect();
  queue.length = 0;
}

/** Rebuild after scenes changed on disk. */
export function refreshGallery(): void {
  if (!$('gallery').hidden) build();
  showCurrent();
}

// ---- The catalog ----------------------------------------------------------------------

function items(): CatalogItem[] {
  const all = hooks.scenes();
  const names = new Set(all.map((s) => s.name));
  const src = hooks.sources();
  return all.map((e) => catalogItem(e, all, src, names));
}

const isNew = (it: CatalogItem) => !seen.has(it.name) && Date.now() - (dates[it.name]?.created ?? 0) < NEW_FOR;
const famOrder = new Map(FAMILIES.map(([f], i) => [f, i]));

/** The list the current filter and sort give (what ‹ › steps through), plus search scores. */
function list(query = ''): CatalogItem[] {
  const all = items();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fav = new Set(favorites.list());
  const rec = recents.list();
  let out = all.filter((it) => {
    switch (filter.kind) {
      case 'fav':
        return fav.has(it.name);
      case 'recent':
        return rec.includes(it.name);
      case 'new':
        return isNew(it);
      case 'remix':
        return !!it.parent;
      case 'children':
        return it.parent === filter.value || it.name === filter.value;
      case 'family':
        return it.family === filter.value && (!it.parent || !!words.length);
      case 'tag':
        return it.tags.includes(filter.value);
      default:
        // Remixes and matches sit under their scene unless searched for.
        return !it.parent || !!words.length;
    }
  });
  const scores = new Map(out.map((it) => [it.name, score(it, words)]));
  out = out.filter((it) => scores.get(it.name)! > 0);
  const byTitle = (a: CatalogItem, b: CatalogItem) => a.title.localeCompare(b.title);
  const created = (it: CatalogItem) => dates[it.name]?.created ?? 0;
  out.sort((a, b) => {
    if (words.length) {
      const d = scores.get(b.name)! - scores.get(a.name)!;
      if (d) return d;
    }
    if (filter.kind === 'recent') return rec.indexOf(a.name) - rec.indexOf(b.name);
    if (sort === 'newest') return created(b) - created(a) || byTitle(a, b);
    if (sort === 'az') return byTitle(a, b);
    if (sort === 'length') return a.seconds - b.seconds || byTitle(a, b);
    return (famOrder.get(a.family) ?? 99) - (famOrder.get(b.family) ?? 99) || byTitle(a, b);
  });
  return out;
}

// ---- Sidebar: current scene, ‹ › ----------------------------------------------------------

function showCurrent(): void {
  const name = hooks.current();
  const all = items();
  const it = all.find((s) => s.name === name);
  if (!it) return;
  $('sc-title').textContent = it.title;
  $('sc-meta').textContent = `${it.familyLabel} · ${name}`;
  $('scene-current').title = `${it.title}${it.hook ? ` — “${it.hook}”` : ''}\n${it.description || name}\n\nBrowse all ${all.length} scenes (B)`;
  $('sc-star').hidden = !favorites.has(name);
  const img = $<HTMLImageElement>('sc-thumb');
  img.dataset.key = it.key;
  void thumbFor(it).then((url) => {
    if (img.dataset.key === it.key) img.src = url || '';
  });
  const l = list();
  const i = l.findIndex((s) => s.name === name);
  $('scene-pos').textContent = i >= 0 ? `${i + 1} / ${l.length}` : `${filterLabel()} · ${l.length}`;
  $('scene-pos').title = `Position in the browser's list (${filterLabel()}). ‹ › or [ ] step through it.`;
}

/** Flip to the previous / next scene in the browser's current list. */
export function stepScene(dir: number): void {
  const l = list();
  if (!l.length) return;
  const i = l.findIndex((s) => s.name === hooks.current());
  const next = l[(i < 0 ? 0 : i + dir + l.length) % l.length];
  if (next && next.name !== hooks.current()) hooks.open(next.name);
}

/** Called by the studio whenever the shown scene changes. */
export function sceneShown(name: string): void {
  recents.push(name);
  showCurrent();
}

function surprise(): void {
  const l = list($<HTMLInputElement>('g-search').value).filter((s) => s.name !== hooks.current());
  if (!l.length) return;
  const pick = l[Math.floor(Math.random() * l.length)];
  closeGallery();
  hooks.open(pick.name);
}

// ---- The browser -------------------------------------------------------------------------

function filterLabel(): string {
  switch (filter.kind) {
    case 'fav':
      return 'Favorites';
    case 'recent':
      return 'Recent';
    case 'new':
      return 'New';
    case 'remix':
      return 'Remixes & matches';
    case 'children':
      return `${filter.value} and its remixes`;
    case 'family': {
      const fam = filter.value;
      return FAMILIES.find(([f]) => f === fam)?.[1] ?? fam;
    }
    case 'tag':
      return `#${filter.value}`;
    default:
      return 'All scenes';
  }
}

function setFilter(f: Filter): void {
  filter = f;
  pref.set('filter', JSON.stringify(f));
  active = -1;
  build();
  showCurrent();
}

const sameFilter = (a: Filter, b: Filter) => a.kind === b.kind && ('value' in a ? a.value : '') === ('value' in b ? b.value : '');

function buildRail(all: CatalogItem[]): void {
  const rail = $('g-rail');
  rail.replaceChildren();
  const roots = all.filter((s) => !s.parent);
  const fav = new Set(favorites.list());
  const rec = recents.list();
  const add = (label: string, count: number, f: Filter, cls = '') => {
    if (!count && f.kind !== 'all' && f.kind !== 'fav') return;
    const b = document.createElement('button');
    b.className = `rail-item ${cls}${sameFilter(f, filter) ? ' on' : ''}`;
    const l = document.createElement('span');
    l.textContent = label;
    const c = document.createElement('em');
    c.textContent = String(count);
    b.append(l, c);
    b.onclick = () => setFilter(f);
    rail.append(b);
  };
  const head = (t: string) => {
    const h = document.createElement('h5');
    h.textContent = t;
    rail.append(h);
  };
  add('All scenes', roots.length, { kind: 'all' });
  add('★ Favorites', all.filter((s) => fav.has(s.name)).length, { kind: 'fav' });
  add('🕘 Recent', all.filter((s) => rec.includes(s.name)).length, { kind: 'recent' });
  add('✨ New', all.filter(isNew).length, { kind: 'new' });
  add('↳ Remixes & matches', all.filter((s) => s.parent).length, { kind: 'remix' });
  head('Families');
  for (const [fam, label] of FAMILIES) add(label, roots.filter((s) => s.family === fam).length, { kind: 'family', value: fam });
  head('Tags');
  const counts = new Map<string, number>();
  for (const s of roots) for (const t of s.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  const tags = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const cloud = document.createElement('div');
  cloud.className = 'rail-tags';
  for (const [t, n] of tags) {
    const b = document.createElement('button');
    b.className = `chip${filter.kind === 'tag' && filter.value === t ? ' on' : ''}`;
    b.textContent = t;
    b.title = `${n} scenes`;
    b.onclick = () => setFilter(filter.kind === 'tag' && filter.value === t ? { kind: 'all' } : { kind: 'tag', value: t });
    cloud.append(b);
  }
  rail.append(cloud);
}

function build(): void {
  stopPreview();
  const q = $<HTMLInputElement>('g-search').value.trim();
  const all = items();
  buildRail(all);
  for (const b of document.querySelectorAll<HTMLButtonElement>('#g-view button')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  $<HTMLSelectElement>('g-sort').value = sort;
  shown = list(q);
  const kids = new Map<string, number>();
  for (const s of all) if (s.parent) kids.set(s.parent, (kids.get(s.parent) ?? 0) + 1);

  observer?.disconnect();
  queue.length = 0;
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const img = e.target as HTMLImageElement;
      observer!.unobserve(img);
      const it = shown.find((s) => s.name === img.dataset.name);
      if (it) void thumbFor(it).then((url) => img.dataset.key === it.key && url && (img.src = url));
    }
  }, { root: $('g-groups') });

  const box = $('g-groups');
  box.replaceChildren();
  box.className = `b-results ${view}`;
  const info = document.createElement('p');
  info.className = 'b-info muted';
  info.textContent = `${shown.length} scene${shown.length === 1 ? '' : 's'} · ${filterLabel()}${q ? ` · “${q}”` : ''}`;
  if (filter.kind !== 'all') {
    const clear = document.createElement('button');
    clear.className = 'link';
    clear.textContent = 'Show all';
    clear.onclick = () => setFilter({ kind: 'all' });
    info.append(' ', clear);
  }
  box.append(info);
  if (!shown.length) {
    const p = document.createElement('p');
    p.className = 'b-empty';
    p.textContent = filter.kind === 'fav' ? 'No favorites yet. Click the ☆ on a card to add one.' : 'Nothing matches. Try fewer words, or Show all.';
    box.append(p);
    return;
  }
  // Sections per family when browsing everything by family; one flat list otherwise.
  const sections = sort === 'family' && !q && (filter.kind === 'all' || filter.kind === 'fav' || filter.kind === 'new' || filter.kind === 'tag' || filter.kind === 'remix');
  let grid: HTMLElement | null = null;
  let fam = '';
  shown.forEach((it, i) => {
    if (!grid || (sections && it.family !== fam)) {
      if (sections) {
        fam = it.family;
        const h = document.createElement('h4');
        h.className = 'gallery-family';
        h.textContent = `${it.familyLabel} · ${shown.filter((s) => s.family === fam).length}`;
        box.append(h);
      }
      grid = document.createElement('div');
      grid.className = view === 'grid' ? 'gallery-grid' : 'gallery-list';
      box.append(grid);
    }
    grid.append(card(it, i, kids.get(it.name) ?? 0));
  });
  if (active >= 0) setActive(Math.min(active, shown.length - 1), false);
}

function card(it: CatalogItem, i: number, kids: number): HTMLElement {
  const el = document.createElement('div');
  el.className = `g-card${it.name === hooks.current() ? ' current' : ''}`;
  el.dataset.i = String(i);
  const thumb = document.createElement('div');
  thumb.className = 'g-thumb';
  const img = document.createElement('img');
  img.alt = '';
  img.dataset.name = it.name;
  img.dataset.key = it.key;
  if (thumbMem.has(it.key)) img.src = thumbMem.get(it.key)!;
  else observer!.observe(img);
  if (it.error) img.classList.add('broken');
  const star = document.createElement('button');
  star.className = `g-star${favorites.has(it.name) ? ' on' : ''}`;
  star.textContent = favorites.has(it.name) ? '★' : '☆';
  star.title = 'Favorite';
  star.onclick = (e) => {
    e.stopPropagation();
    const on = favorites.toggle(it.name);
    star.textContent = on ? '★' : '☆';
    star.classList.toggle('on', on);
    buildRail(items());
    showCurrent();
  };
  thumb.append(img, star);
  if (isNew(it)) thumb.append(badge('NEW', 'g-new'));
  if (it.seconds) thumb.append(badge(`${Math.round(it.seconds)}s`, 'g-len'));

  const body = document.createElement('div');
  body.className = 'g-body';
  const title = document.createElement('b');
  title.textContent = it.title;
  body.append(title);
  if (it.hook) {
    const hook = document.createElement('span');
    hook.className = 'g-hook';
    hook.textContent = `“${it.hook}”`;
    body.append(hook);
  }
  if (it.description || it.error) {
    const d = document.createElement('p');
    d.className = 'g-desc';
    d.textContent = it.error ? `⚠ ${it.error.split('\n').slice(0, 2).join(' ')}` : it.description;
    body.append(d);
  }
  const chips = document.createElement('div');
  chips.className = 'g-tags';
  const fam = chip(it.familyLabel, 'fam', () => setFilter({ kind: 'family', value: it.family }));
  chips.append(fam);
  for (const t of it.tags.slice(0, view === 'grid' ? 4 : 8)) chips.append(chip(t, '', () => setFilter({ kind: 'tag', value: t })));
  if (kids) chips.append(chip(`+${kids} remix${kids === 1 ? '' : 'es'}`, 'kids', () => setFilter({ kind: 'children', value: it.name })));
  const quick = hooks.quickCount?.(it.name) ?? 0;
  if (quick) {
    const q = document.createElement('span');
    q.className = 'g-quick muted';
    q.textContent = `${quick} quick`;
    q.title = `${quick} quick settings on the Tune tab`;
    chips.append(q);
  }
  body.append(chips);

  const more = document.createElement('button');
  more.className = 'g-more';
  more.textContent = '⋯';
  more.title = 'New from this, duplicate, rename, delete';
  more.onclick = (e) => {
    e.stopPropagation();
    openMenu(it.name, more);
  };
  el.append(thumb, body, more);
  el.onclick = () => pick(it.name);
  el.onmouseenter = () => setActive(i, false, 350);
  return el;
}

function badge(text: string, cls: string): HTMLElement {
  const b = document.createElement('span');
  b.className = `g-badge ${cls}`;
  b.textContent = text;
  return b;
}

function chip(text: string, cls: string, fn: () => void): HTMLElement {
  const b = document.createElement('button');
  b.className = `chip ${cls}`;
  b.textContent = text;
  b.onclick = (e) => {
    e.stopPropagation();
    fn();
  };
  return b;
}

function pick(name: string): void {
  closeGallery();
  hooks.open(name);
}

// ---- Keyboard --------------------------------------------------------------------------------

function onSearchKey(e: KeyboardEvent): void {
  const cards = [...document.querySelectorAll<HTMLElement>('#g-groups .g-card')];
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    const s = e.target as HTMLInputElement;
    if (s.value) {
      s.value = '';
      build();
    } else closeGallery();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    const it = shown[active >= 0 ? active : 0];
    if (it) pick(it.name);
    return;
  }
  const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns(cards), ArrowUp: -columns(cards) }[e.key];
  if (move === undefined || !cards.length) return;
  // Left / right move the text cursor unless a card is already picked.
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && active < 0) return;
  e.preventDefault();
  setActive(Math.max(0, Math.min(cards.length - 1, active < 0 ? 0 : active + move)), true);
}

/** Cards per row in the grid (1 in the list). */
function columns(cards: HTMLElement[]): number {
  if (view === 'list' || !cards.length) return 1;
  const el = cards[Math.max(0, active)];
  const top = el.offsetTop;
  return Math.max(1, cards.filter((c) => c.parentElement === el.parentElement && c.offsetTop === top).length);
}

let previewTimer = 0;
function setActive(i: number, scroll: boolean, delay = 120): void {
  active = i;
  for (const c of document.querySelectorAll<HTMLElement>('#g-groups .g-card.active')) c.classList.remove('active');
  const el = document.querySelector<HTMLElement>(`#g-groups .g-card[data-i="${i}"]`);
  if (!el) return;
  el.classList.add('active');
  if (scroll) el.scrollIntoView({ block: 'nearest' });
  clearTimeout(previewTimer);
  previewTimer = window.setTimeout(() => startPreview(el, shown[i]), delay);
}

// ---- Live preview on the picked card ------------------------------------------------------------

let live: { el: HTMLElement; canvas: HTMLCanvasElement; player: Player; raf: number } | null = null;

function startPreview(el: HTMLElement, it: CatalogItem | undefined): void {
  if (!it || it.error || live?.el === el) return;
  stopPreview();
  let scene: Scene;
  try {
    scene = resolveScene(it.name, hooks.sources());
  } catch {
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.className = 'g-live';
  const thumb = el.querySelector('.g-thumb')!;
  const width = thumb.getBoundingClientRect().width || 170;
  const player = new Player(canvas, scene, Math.min(0.4, Math.max(0.12, (width * devicePixelRatio) / 1080)));
  thumb.append(canvas);
  let last = performance.now();
  const loop = (now: number) => {
    if (!live || live.player !== player) return;
    player.tick(Math.min(0.05, (now - last) / 1000));
    last = now;
    live.raf = requestAnimationFrame(loop);
  };
  live = { el, canvas, player, raf: requestAnimationFrame(loop) };
}

function stopPreview(): void {
  clearTimeout(previewTimer);
  if (!live) return;
  cancelAnimationFrame(live.raf);
  live.canvas.remove();
  live = null;
}

// ---- Thumbnails -------------------------------------------------------------------------------

const thumbMem = new Map<string, string>();
const queue: { it: CatalogItem; done: (url: string) => void }[] = [];
let rendering = false;

/** A still of the scene a few seconds in: memory, then IndexedDB, then rendered (one at a time). */
function thumbFor(it: CatalogItem): Promise<string> {
  if (thumbMem.has(it.key)) return Promise.resolve(thumbMem.get(it.key)!);
  return getThumb(it.key).then(
    (url) =>
      new Promise<string>((done) => {
        if (url) {
          thumbMem.set(it.key, url);
          return done(url);
        }
        queue.push({ it, done });
        void pump();
      }),
  );
}

async function pump(): Promise<void> {
  if (rendering) return;
  rendering = true;
  try {
    while (queue.length) {
      // The newest request first: the cards on screen now.
      const { it, done } = queue.pop()!;
      if (thumbMem.has(it.key)) {
        done(thumbMem.get(it.key)!);
        continue;
      }
      let url = '';
      try {
        const scene: Scene = resolveScene(it.name, hooks.sources());
        const t = scene.duration.trimStart > 0 ? scene.duration.trimStart + 1 : Math.min(5, scene.duration.max / 3) + scene.camera.countdown;
        const c = await renderStill(scene, t, 0.2);
        url = c.toDataURL('image/jpeg', 0.8);
        void putThumb(it.key, url);
      } catch {
        url = '';
      }
      thumbMem.set(it.key, url);
      done(url);
    }
  } finally {
    rendering = false;
  }
}

// ---- The ⋯ menu and file operations -------------------------------------------------------------

function closeMenu(): void {
  document.querySelector('.g-menu')?.remove();
}

function openMenu(name: string, anchor: HTMLElement): void {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'g-menu';
  const item = (label: string, title: string, fn: () => void, cls = '') => {
    const b = document.createElement('button');
    b.textContent = label;
    b.title = title;
    if (cls) b.className = cls;
    b.onclick = (e) => {
      e.stopPropagation();
      closeMenu();
      fn();
    };
    m.append(b);
  };
  item('Open', '', () => pick(name));
  item('New from this', 'A new scene that builds on this one (extends it): change what you like, the rest follows the original.', () => void create('derive', name));
  item('Duplicate', 'An independent copy.', () => void create('duplicate', name));
  item('Rename', 'Rename the file (scenes that build on it are updated).', () => void rename(name));
  item('Delete', 'Move to .studio/trash (recoverable).', () => void remove(name), 'danger-text');
  const r = anchor.getBoundingClientRect();
  const host = $('gallery');
  const hr = host.getBoundingClientRect();
  m.style.top = `${r.bottom - hr.top + host.scrollTop + 4}px`;
  m.style.left = `${Math.min(r.right - hr.left - 160, hr.width - 176)}px`;
  host.append(m);
}

async function create(op: 'derive' | 'duplicate', name: string): Promise<void> {
  const r = await ask({
    title: op === 'derive' ? `New scene from “${name}”` : `Duplicate “${name}”`,
    body: op === 'derive' ? 'The new scene builds on this one: anything you change is its own; everything else follows the original.' : 'An independent copy you can change freely.',
    input: { value: `${name}-${op === 'derive' ? 'new' : 'copy'}`, placeholder: 'scene name' },
    buttons: [
      { label: 'Create', value: 'ok', primary: true },
      { label: 'Cancel', value: 'cancel' },
    ],
  });
  if (r.value !== 'ok' || !slug(r.input)) return;
  try {
    const made = await hooks.op(op, name, slug(r.input));
    closeGallery();
    hooks.open(made);
  } catch (err) {
    void ask({ title: 'Could not create the scene', body: (err as Error).message, buttons: [{ label: 'OK', value: 'ok', primary: true }] });
  }
}

async function rename(name: string): Promise<void> {
  const r = await ask({
    title: `Rename “${name}”`,
    input: { value: name, placeholder: 'new name' },
    buttons: [
      { label: 'Rename', value: 'ok', primary: true },
      { label: 'Cancel', value: 'cancel' },
    ],
  });
  if (r.value !== 'ok' || !slug(r.input) || slug(r.input) === name) return;
  try {
    const made = await hooks.op('rename', name, slug(r.input));
    favorites.rename(name, made);
    if (hooks.current() === name) hooks.open(made);
  } catch (err) {
    void ask({ title: 'Could not rename', body: (err as Error).message, buttons: [{ label: 'OK', value: 'ok', primary: true }] });
  }
}

async function remove(name: string): Promise<void> {
  const r = await ask({
    title: `Delete “${name}”?`,
    body: 'The file moves to .studio/trash, so you can get it back. Its version history stays.',
    buttons: [
      { label: 'Delete', value: 'ok', danger: true },
      { label: 'Cancel', value: 'cancel', primary: true },
    ],
  });
  if (r.value !== 'ok') return;
  try {
    await hooks.op('delete', name);
  } catch (err) {
    void ask({ title: 'Could not delete', body: (err as Error).message, buttons: [{ label: 'OK', value: 'ok', primary: true }] });
  }
}
