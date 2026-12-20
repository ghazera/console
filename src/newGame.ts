import type { Game } from "./types";
export function newGame(
  fields: Pick<Game, "title" | "path" | "kind" | "emulator">,
): Game {
  return {
    id: Date.now().toString(16) + Math.floor(Math.random() * 1e6).toString(16),
    ...fields,
    cover: null,
    hero: null,
    trailer: null,
    description: null,
    genres: [],
    rating: null,
    players: 1,
    favorite: false,
    playtime_secs: 0,
    last_played: null,
    added_at: Math.floor(Date.now() / 1000),
  };
}
