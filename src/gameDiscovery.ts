import { useSyncExternalStore } from "react";
import { invoke } from "@tauri-apps/api/core";
import { isTauri } from "./api";
import { notify, system, patch } from "./journal";
import type { Game } from "./types";
type Found = { name: string; path: string; source: string; folder?: boolean };
const pathKey = (s: string) =>
  s.replaceAll("\\", "/").toLowerCase().replace(/\/$/, "");
let found: Found[] = [];
const watchers = new Set<() => void>();
function watch(fn: () => void) {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}
export function useFound() {
  return useSyncExternalStore(watch, () => found);
}
let scanning = false;
export async function scan(games: Game[]) {
  if (scanning || !isTauri) return;
  scanning = true;
  try {
    const items = await invoke<Found[]>("detect_titles");
    if (!Array.isArray(items)) return;
    const installed = games.map((g) => pathKey(g.path));
    found = items.filter(
      (g, i) =>
        items.findIndex((v) => pathKey(v.path) === pathKey(g.path)) === i &&
        !installed.some((p) =>
          g.folder
            ? p.startsWith(pathKey(g.path) + "/")
            : p === pathKey(g.path),
        ),
    );
    const detected = items.map((v) => pathKey(v.path)),
      fresh = found.filter((v) => !system().detected.includes(pathKey(v.path)));
    if (fresh.length)
      notify(
        fresh.length === 1
          ? "Jeu détecté · " + fresh[0].name
          : fresh.length + " nouveaux jeux détectés",
        "game",
      );
    if (JSON.stringify(detected) !== JSON.stringify(system().detected))
      patch({ detected });
    watchers.forEach((f) => f());
  } finally {
    scanning = false;
  }
}
