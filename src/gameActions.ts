import { useSyncExternalStore } from "react";
import { api, isTauri } from "./api";
import type { AppCtx } from "./ctx";
import type { Game } from "./types";
import { toast } from "./toast";
import { sfx } from "./sfx";
import type { LaunchInput } from "./gameControllerRoutes";
const pending = new Set<string>();
const listeners = new Set<() => void>();
const publish = () => listeners.forEach((notify) => notify());
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};
type Scene = {
  game: Game;
  serial: number;
  phase: "prepare" | "launch" | "steam" | "return";
  success?: boolean;
  seconds?: number;
};
let scene: Scene | null = null,
  serial = 0;
let session: { game: Game; restore: () => void } | null = null;
let choosing: {game: Game; ctx: AppCtx} | null = null;
let recalled: string | null = null;
export function sessionMenu(id: string | null) {
  recalled = id;
  if (id && scene?.game.id === id && scene.phase !== "return") show(null);
  else publish();
}
export const useRecalledGame = () => useSyncExternalStore(subscribe, () => recalled);
export const useLaunchChoice = () => useSyncExternalStore(subscribe, () => choosing);
export function chooseDevice(input?: LaunchInput) {
  const request = choosing;
  choosing = null;
  publish();
  if (request && input !== undefined) void launchGame(request.game, request.ctx, input);
}
let waitingForSession = false;
let timer: ReturnType<typeof setTimeout> | undefined;
function show(next: Scene | null, duration?: number) {
  clearTimeout(timer);
  scene = next;
  publish();
  if (duration) timer = setTimeout(() => show(null), duration);
}
export function gameOwnsController() {
  return pending.size > 0 || (!recalled && (waitingForSession || document.documentElement.dataset.gaming === "true"));
}
// A successful IPC response hands ownership to the running-process inventory.
export function syncSessionInput(ids:string[]) {
  if (session && ids.includes(session.game.id)) {
    document.documentElement.dataset.gaming="true";
    waitingForSession=false;
  } else if (!pending.size) {
    waitingForSession=false;
  }
}
export function useGameTransition() {
  return useSyncExternalStore(subscribe, () => scene);
}
export function useLaunchPending() {
  return useSyncExternalStore(subscribe, () => pending.size > 0);
}
export function steamWaiting(id: string) {
  if (scene?.game.id === id && scene.phase === "launch")
    show({ ...scene, phase: "steam" });
}
export function gameExited(id: string, success: boolean, seconds?: number) {
  if (recalled === id) sessionMenu(null);
  if (!session || session.game.id !== id) return;
  const ended = session;
  waitingForSession=false;
  session = null;
  show(
    { game: ended.game, serial: ++serial, phase: "return", success, seconds },
    2200,
  );
  ended.restore();
}
export async function launchGame(game: Game, ctx: AppCtx, choice?: LaunchInput) {
  if (!isTauri) {
    toast.error(
      "Le lancement des jeux est disponible dans l’application PC HomeConsole.",
    );
    return;
  }
  if (pending.size) return;
  const stop = ctx.running.has(game.id);
  if (!stop && ctx.running.size) {
    toast.error("Quittez le jeu en cours avant d’en lancer un autre.");
    return;
  }
  if (!stop && choice === undefined) {
    choosing = {game, ctx};
    publish();
    return;
  }
  pending.add(game.id);
  publish();
  const ticket = ++serial;
  const started = performance.now();
  try {
    if (stop) await api.stopGame(game.id);
    else {
      waitingForSession=true;
      session = { game, restore: () => ctx.returnToGame(game.id) };
      show({ game, serial: ticket, phase: "prepare" });
      sfx.launch();
      await api.launchGame(game.id, game.controller, () => {
        if (scene?.serial === ticket)
          show({ game, serial: ticket, phase: "launch" });
      }, game.kind === "emulated" ? game.emulator : null, choice);
    }
    if (!stop && scene?.serial === ticket) {
      const delay = Math.max(1, 600 - (performance.now() - started));
      timer = setTimeout(() => {
        if (scene?.serial === ticket) show(null);
      }, delay);
    }
    try {
      await ctx.refresh();
    } catch {
      toast.error("L’état de la bibliothèque n’a pas pu être actualisé.");
    }
  } catch (error) {
    if (!stop && scene?.serial === ticket) {
      session = null;
      waitingForSession=false;
      show(null);
    }
    toast.error(
      `Impossible de lancer ou d’arrêter ce jeu. Vérifiez son chemin et son émulateur dans Options du jeu. ${String(error)}`,
    );
    return;
  } finally {
    pending.delete(game.id);
    publish();
  }
}
