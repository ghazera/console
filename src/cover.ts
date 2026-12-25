import { convertFileSrc } from "@tauri-apps/api/core";
import type { Game } from "./types";

export function assetUrl(path: string | null): string | null {
  if (!path) return null;
  if (/^(https?:|asset:|tauri:|data:|blob:)/.test(path)) return path;
  if ("__TAURI_INTERNALS__" in window) return convertFileSrc(path);
  return path.startsWith("/") ? path : null;
}
export function coverUrl(g: Game): string | null {
  return assetUrl(g.cover);
}

export function formatPlaytime(secs: number): string {
  if (secs <= 0) return "";
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h === 0) return `${m} min jouées`;
  return m === 0 ? `${h} h jouées` : `${h} h ${m} jouées`;
}

export function formatLastPlayed(ts: number | null): string {
  if (!ts) return "";
  const d = new Date(ts * 1000);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  if (sameDay) return `Dernière session aujourd'hui à ${hh}:${mm}`;
  return `Dernière session le ${d.toLocaleDateString("fr-FR")} à ${hh}:${mm}`;
}
