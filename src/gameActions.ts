import { useSyncExternalStore } from "react";
import { api, isTauri } from "./api";
import type { AppCtx } from "./ctx";
import type { Game } from "./types";
import { toast } from "./toast";
import { sfx } from "./sfx";
const pending = new Set<string>();
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {listeners.delete(notify);};
};
export function useLaunchPending() {
  return useSyncExternalStore(subscribe, () => pending.size > 0);
}
export async function launchGame(game: Game, ctx: AppCtx) {
  if (!isTauri) {
    toast.error(
      "Le lancement des jeux est disponible dans l’application PC HomeConsole.",
    );
    return;
  }
  if (pending.has(game.id)) return;
  pending.add(game.id);
  listeners.forEach(notify=>notify());
  try {
    if (ctx.running.has(game.id)) await api.stopGame(game.id);
    else {
      toast.show(`Lancement de ${game.title}…`);
      sfx.launch();
      await api.launchGame(game.id);
    }
    await ctx.refresh();
  } catch (error) {
    toast.error(
      `Impossible de lancer ou d’arrêter ce jeu. Vérifiez son chemin et son émulateur dans Options du jeu. ${String(error)}`,
    );
  } finally {
    pending.delete(game.id);
    listeners.forEach(notify=>notify());
  }
}
