import type { Game } from "./types";
// Separate namespace: never migrate or overwrite the shared library or game saves.
const key = "homeconsole.player-library.v1";
type Entry = { favorite?: boolean; last_played?: number; playtime_secs?: number };
type Data = Record<string, Record<string, Entry>>;
function read(): Data { return JSON.parse(localStorage.getItem(key) ?? "{}"); }
let guestFavorites:Record<string,Entry>={}
export const playerLibrary = {
  apply(profile: string | null, games: Game[]): Game[] {
    if (!profile) return games;
    try { const entries = profile==="guest"?guestFavorites:read()[profile] ?? {}; return games.map(g => ({...g, ...entries[g.id]})); }
    catch { return games; }
  },
  favorite(profile: string, game: string, favorite: boolean) {
    if(profile==="guest"){guestFavorites={...guestFavorites,[game]:{favorite}};return}
    const data = read();
    data[profile] ??= {};
    data[profile][game] = {...data[profile][game], favorite};
    localStorage.setItem(key, JSON.stringify(data));
  },
};
