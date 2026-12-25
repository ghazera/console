import type { Game } from "./types";
import { originalOf } from "./originals";
export function steamId(game: Game) {
  const id = Number(
    /^steam:\/\/(?:rungameid|run)\/(\d+)$/.exec(game.path)?.[1],
  );
  return game.kind === "native" && id > 0 && id <= 4294967295 ? id : null;
}
export function platform(game: Game) {
  if (steamId(game)) return "Steam";
  if (originalOf(game)) return "Original Xeeron";
  if (game.kind === "emulated") return "Émulé";
  if (/[/\\]EA Games[/\\]|[/\\]Origin Games[/\\]/i.test(game.path)) return "EA";
  if (/[/\\]Ubisoft( Game Launcher)?[/\\]/i.test(game.path)) return "Ubisoft";
  if (/[/\\]Epic Games[/\\]/i.test(game.path)) return "Epic Games";
  if (/[/\\]GOG (Galaxy|Games)[/\\]/i.test(game.path)) return "GOG";
  return "PC";
}
export const statuses = [
  "À commencer",
  "En cours",
  "Terminé",
  "En pause",
] as const;
export type Notes = {
  hidden?: boolean;
  status?: (typeof statuses)[number];
  note?: string;
};
export function stage(g: Game, notes?: Notes) {
  return (
    notes?.status ??
    (g.last_played || g.playtime_secs ? "En cours" : "À commencer")
  );
}
export function steamArt(game: Game) {
  const id = steamId(game);
  return id
    ? "https://cdn.cloudflare.steamstatic.com/steam/apps/" + id + "/"
    : null;
}
export function panorama(game: Game) {
  const root = steamArt(game);
  return game.hero || (root ? root + "library_hero.jpg" : null);
}
