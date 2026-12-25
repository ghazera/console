import { useSyncExternalStore } from "react";
import type { InputPad } from "./inputPads";
import type { Game } from "./types";
import filCover from "./originals/art/lefil-cover.webp";
import filHero from "./originals/art/lefil-hero.webp";
import eauxCover from "./originals/art/mortes-eaux-cover.webp";
import eauxHero from "./originals/art/mortes-eaux-hero.webp";
import monoCover from "./originals/art/monolith-cover.webp";
import monoHero from "./originals/art/monolith-hero.webp";

// Games built into the console. While one is being played it reads the
// controllers itself, so menus must not react to the same buttons.
export type Original = "lefil" | "mortes-eaux" | "monolith";

// They sit in the library like any other game, but never reach library.json.
const SCHEME = "xeeron://";
const here = (asset: string) => new URL(asset, window.location.href).href;
const entry = (id: Original, title: string, genres: string[], description: string, cover: string, hero: string): Game => ({
  id: "original-" + id, title, path: SCHEME + id, kind: "native", emulator: null, cover: here(cover), hero: here(hero), trailer: null,
  description, genres, rating: null, players: 2, favorite: false, playtime_secs: 0, last_played: null, added_at: 0,
});
export const originalGames: readonly Game[] = [
  entry("monolith", "Monolith", ["Survie", "Monde ouvert", "Coopération"], "Une ville verticale abandonnée, reprise par la forêt, sous des soleils artificiels. Explorez, bâtissez, survivez à deux, chacun de son côté. Quelque chose de très vieux garde la porte du Nord.", monoCover, monoHero),
  entry("mortes-eaux", "Mortes-Eaux", ["Horreur", "Coopération"], "La mer se retire et rend ce qu’elle a pris. Choisissez un lieu sur la carte, videz-le à deux et repartez avant la marée. Quelque chose écoute.", eauxCover, eauxHero),
  entry("lefil", "Le Fil", ["Plateforme", "Coopération"], "Deux lumières, un seul fil. Six chapitres et trois gardiens pour réveiller la Lune.", filCover, filHero),
];
export const originalOf = (game: Pick<Game, "path">) =>
  game.path.startsWith(SCHEME) ? (game.path.slice(SCHEME.length) as Original) : null;
let open: Original | null = null;
let playing = false;
let draining = false;
const listeners = new Set<() => void>();
export const originals = {
  get: () => open,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  show(value: Original | null) {
    open = value;
    listeners.forEach((fn) => fn());
  },
  play(value: boolean) {
    if (playing && !value) draining = true;
    playing = value;
  },
  capture(pads: InputPad[]) {
    if (playing) return true;
    if (!draining) return false;
    // Buttons held while leaving the game must not act on the menu.
    draining = pads.some((p) => p.buttons.some((b) => b.pressed) || p.axes.slice(0, 4).some((v) => Math.abs(v) > 0.4));
    return true;
  },
};
export const useOriginalOpen = () => useSyncExternalStore(originals.subscribe, originals.get);
