import type {Notes} from "./catalog";
import { useSyncExternalStore } from "react";
import { toast } from "./toast";
import type { Game } from "./types";
import { originalOf } from "./originals";

export type Entry = { id: string; title: string; end: number; seconds: number };
export type Folder = {
  id: string;
  name: string;
  ids: string[];
  cover?: string;
};
export type TrackList = { id: string; name: string; ids: string[] };
export type Notice = {
  time: number;
  message: string;
  type: string;
  trophy?: string;
};
const empty = {
  history: [] as Entry[],
  folders: [] as Folder[],
  notes:{} as Record<string,Notes>,
  widget:"index" as "index"|"week"|"award"|"off",
  view:"grid" as "grid"|"list"|"shelf",
  banner: 7,
  goal: 120,
  challenge: 5,
  unlocked: {} as Record<string, number>,
  tracked: "",
  rows: ["recent", "favorites", "collection"],
  order: [] as string[],
  pin: "",
  blocked: [] as string[],
  restricted: false,
};
type Book = typeof empty;
const defaults = {
  theme: "normal",
  scale: 100,
  contrast: false,
  vision: "normal",
  ring: 3,
  focus: "auto",
  speech: false,
  soft: false,
  speed: 100,
  single: false,
  hold: false,
  margin: 0,
  levels: {} as Record<string, number>,
  rotation: [] as number[],
  clock: "default",
  weather: false,
  spectrum: false,
  video: false,
  wallpaper: false,
  lists: [] as TrackList[],
  playlist: "",
  news: [] as Notice[],
  detected: [] as string[],
  baseline: {} as Record<
    string,
    { last_played: number | null; playtime_secs: number }
  >,
  books: {} as Record<string, Book>,
};
const key = "xeeron.system.v2";
let state = defaults;
try {
  state = { ...defaults, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
} catch {
  toast.error("Préférences Xeeron indisponibles");
}
const listeners = new Set<() => void>();
export const system = () => state;
export const useSystem = () =>
  useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, system);
export function patch(data: Partial<typeof defaults>) {
  const next = { ...state, ...data };
  try {
    const books = { ...next.books };
    delete books.guest;
    localStorage.setItem(key, JSON.stringify({ ...next, books }));
  } catch {
    toast.error("Enregistrement impossible. Vérifiez le stockage local.");
    return false;
  }
  state = next;
  listeners.forEach((f) => f());
  return true;
}
export const book = (id?: string) => state.books[id ?? "guest"] ?? empty;
export function record(id: string, data: Partial<Book>) {
  return patch({ books: { ...state.books, [id]: { ...book(id), ...data } } });
}
export function notify(message: string, type = "info", trophy?: string) {
  const item = { message, type, trophy, time: Date.now() };
  patch({ news: [item, ...state.news].slice(0, 100) });
  window.dispatchEvent(new CustomEvent("xeeron:notice", { detail: item }));
}
export function elapsed(seconds: number) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60);
  if (!h) return seconds && seconds < 60 ? seconds + " s" : m + " min";
  return h + " h" + (m ? " " + m + " min" : "");
}
export function weekStart(now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return +d;
}
export const sum = (entries: Entry[]) =>
  entries.reduce((a, b) => a + b.seconds, 0);
export function trophies(b: Book) {
  const start = weekStart(),
    h = b.history,
    week = h.filter((e) => e.end >= start);
  const items = [
    {
      name: "Premier pas",
      description: "Terminer une session",
      value: h.length,
      target: 1,
      unit: "session",
    },
    {
      name: "Explorateur",
      description: "Jouer à cinq jeux différents",
      value: new Set(h.map((e) => e.id)).size,
      target: 5,
      unit: "jeu",
    },
    {
      name: "Endurance",
      description: "Cumuler dix heures de jeu",
      value: Math.floor(sum(h) / 60),
      target: 600,
      unit: "min",
    },
    {
      name: "Rendez-vous",
      description: "Jouer sept jours différents",
      value: new Set(h.map((e) => new Date(e.end).toDateString())).size,
      target: 7,
      unit: "jour",
    },
    {
      name: "À ton rythme",
      description: "Atteindre ton objectif de temps de jeu",
      value: Math.floor(sum(week) / 60),
      target: b.goal,
      unit: "min",
      goal: "time",
    },
    {
      name: "En série",
      description: "Atteindre ton objectif de sessions",
      value: week.length,
      target: b.challenge,
      unit: "session",
      goal: "sessions",
    },
  ];
  return items.map((item) => ({
    ...item,
    won: b.unlocked[item.name],
    tracked: b.tracked === item.name && !b.unlocked[item.name],
    ratio: Math.min(1, item.value / item.target),
  }));
}
export type Trophy = ReturnType<typeof trophies>[number];
export function nextTrophy(list: Trophy[]) {
  return (
    list.find((item) => item.tracked) ??
    list.filter((item) => !item.won).sort((a, b) => b.ratio - a.ratio)[0]
  );
}
export function trophyProgress({ value: actual, target, unit }: Trophy) {
  const value = Math.min(actual, target);
  return unit === "min"
    ? elapsed(value * 60) + " / " + elapsed(target * 60)
    : value +
        " / " +
        target +
        " " +
        (target === 1 ? unit : unit === "jeu" ? "jeux" : unit + "s");
}
// Native counters predate the profile journal. Freeze their shared starting point
// before adding any new sessions, including temporary guest sessions.
export function rememberTotal(games: Game[]) {
  const baseline = { ...state.baseline };
  let changed = false;
  for (const game of games) {
    if (baseline[game.id]) continue;
    baseline[game.id] = {
      last_played: game.last_played,
      playtime_secs: game.playtime_secs,
    };
    changed = true;
  }
  if (changed) patch({ baseline });
}
export function localTimes(games: Game[], profile: string) {
  const times = new Map<
    string,
    { last_played: number | null; playtime_secs: number }
  >();
  for (const e of book(profile).history) {
    const value = times.get(e.id) ?? {
      last_played: Math.floor(e.end / 1000),
      playtime_secs: 0,
    };
    value.playtime_secs += e.seconds;
    times.set(e.id, value);
  }
  return games.map((g) => {
    const base = state.baseline[g.id] ?? g,
      entry = times.get(g.id);
    return {
      ...g,
      last_played:
        entry?.last_played ?? (profile === "guest" ? null : base.last_played),
      playtime_secs:
        (entry?.playtime_secs ?? 0) +
        (profile === "guest" ? 0 : base.playtime_secs),
    };
  });
}
export function finish(profile: string, game: Game, seconds: number) {
  if (!seconds || seconds < 0) return;
  const b = book(profile),
    unlocked = { ...b.unlocked };
  const history = [
    { id: game.id, title: game.title, seconds, end: Date.now() },
    ...b.history,
  ];
  const awards = trophies({ ...b, history }),
    won = awards.filter((item) => !item.won && item.ratio === 1);
  for (const { name } of won) unlocked[name] = history[0].end;
  if (
    record(profile, {
      history,
      unlocked,
      tracked: unlocked[b.tracked] ? "" : b.tracked,
    }) &&
    profile !== "guest"
  )
    won.forEach(({ name }, i) =>
      setTimeout(
        () => notify("Succès débloqué · " + name, "award", name),
        2300 + i * 3700,
      ),
    );
  const focus =
    awards.find((item) => item.tracked) ??
    awards.find((item) => item.goal === "time");
  if (focus)
    return {
      label: focus.tracked ? focus.name : "Objectif hebdomadaire",
      percent: Math.floor(100 * focus.ratio),
    };
}
export const RECENT_WINDOW = 14 * 86400;
export function lastPlayedFirst(games: Game[]) {
  return [...games].sort((a, b) => (b.last_played ?? 0) - (a.last_played ?? 0));
}
export function recentlyPlayed(ordered: Game[], now: number) {
  return ordered
    .filter(
      (g) =>
        g.last_played != null &&
        g.last_played > 0 &&
        (g.last_played + RECENT_WINDOW) * 1000 > now,
    )
    .slice(0, 8);
}
// Games chosen by hand keep their place. An original nobody has opened yet
// comes first, so that a new one is seen without looking for it.
export function manualOrder(games: Game[], ids: string[]) {
  const ranks = new Map(ids.map((id, i) => [id, i]));
  const rank = (g: Game) =>
    ranks.get(g.id) ?? (originalOf(g) && !g.last_played ? -1 : ids.length);
  return [...games].sort((a, b) => rank(a) - rank(b));
}
