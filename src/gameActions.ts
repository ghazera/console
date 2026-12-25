import { useSyncExternalStore } from "react";
import { api, isTauri } from "./api";
import type { AppCtx } from "./ctx";
import type { DirectSeat, EmulatorLayout, Game } from "./types";
import { toast } from "./toast";
import { sfx } from "./sfx";
import type { LaunchInput } from "./gameControllerRoutes";
import {finish,rememberTotal} from "./journal";
import { originalOf, originals } from "./originals";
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
  progress?: ReturnType<typeof finish>;
};
let scene: Scene | null = null,
  serial = 0;
let session: { profile:string;game: Game; direct: DirectSeat[]; restore: () => void } | null = null;
export function sessionDirectSeats(id: string) { return session?.game.id === id ? session.direct : []; }
let choosing: {game: Game; ctx: AppCtx} | null = null;
let recalled: string | null = null;
export type Closing = {id:string;pid:number};
let closing:Closing|null=null;
export function dolphinClosing(ticket:Closing){closing=ticket;publish();}
export const useClosing=()=>useSyncExternalStore(subscribe,()=>closing);
let menuRevision=0;
export function sessionMenu(id: string | null) {
  menuRevision++;
  recalled = id;
  if (id && scene?.game.id === id && scene.phase !== "return") show(null);
  else publish();
}
export async function reconcileAfterSleep(){
  const revision=menuRevision;
  const before=session;
  const [ids,menu]=await Promise.all([api.getRunning(),api.sessionMenu()]);
  if(menuRevision!==revision || pending.size || before!==session)return;
  sessionMenu(typeof menu==="string" && ids.includes(menu)?menu:null);
  if(before && !ids.includes(before.game.id)){
    session=null;
    waitingForSession=false;
    show(null);
    before.restore();
  }
}
export const useRecalledGame = () => useSyncExternalStore(subscribe, () => recalled);
export const useLaunchChoice = () => useSyncExternalStore(subscribe, () => choosing);
export function updateLaunchGame(game:Game) {
  if(choosing?.game.id===game.id){choosing={...choosing,game};publish();}
}
export function chooseDevice(input?: LaunchInput, game?:Game, layout?:EmulatorLayout) {
  const request = choosing;
  choosing = null;
  publish();
  if (request && input !== undefined) void launchGame(game ?? request.game, request.ctx, input, layout);
}
let waitingForSession = false;
let timer: ReturnType<typeof setTimeout> | undefined;
function show(next: Scene | null, duration?: number) {
  clearTimeout(timer);
  scene = next;
  publish();
  if (duration) timer = setTimeout(() => show(null), duration);
}
export function sessionRecalled() { return recalled !== null; }
export function gameOwnsController() {
  return document.documentElement.dataset.externalMedia==="true" || pending.size > 0 || (!recalled && (waitingForSession || document.documentElement.dataset.gaming === "true"));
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
  if (closing?.id===id){closing=null;publish();}
  if (recalled === id) sessionMenu(null);
  if (!session || session.game.id !== id) return;
  const ended = session;
  waitingForSession=false;
  session = null;
  show(
    { game: ended.game, serial: ++serial, phase: "return", success, seconds,progress:finish(ended.profile,ended.game,seconds??0) },
    2200,
  );
  ended.restore();
}
let original: { profile: string; game: Game; since: number } | null = null;
function openOriginal(game: Game, ctx: AppCtx) {
  if (pending.size || originals.get()) return;
  if (ctx.running.size) {
    toast.error("Quittez le jeu en cours avant d’en lancer un autre.");
    return;
  }
  original = { profile: ctx.currentProfile?.id ?? "guest", game, since: performance.now() };
  sfx.launch();
  show({ game, serial: ++serial, phase: "launch" }, 1500);
  originals.show(originalOf(game));
}
function closeOriginal() {
  if (!original || originals.get()) return;
  const { profile, game, since } = original;
  original = null;
  const seconds = Math.round((performance.now() - since) / 1000);
  show({ game, serial: ++serial, phase: "return", success: true, seconds, progress: finish(profile, game, seconds) }, 2200);
}
originals.subscribe(closeOriginal);
// Closing the console in the middle of a game still counts the time played.
window.addEventListener("pagehide", () => originals.show(null));
export async function launchGame(game: Game, ctx: AppCtx, choice?: LaunchInput, layout?:EmulatorLayout) {
  if (originalOf(game)) {
    openOriginal(game, ctx);
    return;
  }
  if (!isTauri) {
    toast.error(
      "Le lancement des jeux est disponible dans l’application PC Xeeron.",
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
      const original=ctx.games.find(g=>g.id===game.id);if(original&&ctx.currentProfile?.id!=="guest")rememberTotal([original]);
      waitingForSession=true;
      session = { profile:ctx.currentProfile?.id??"guest",game, direct: [], restore: () => ctx.returnToGame(game.id) };
      show({ game, serial: ticket, phase: "prepare" });
      sfx.launch();
      await api.launchGame(game, (direct) => {
        if (session?.game.id === game.id) session.direct = direct;
        if (scene?.serial === ticket)
          show({ game, serial: ticket, phase: "launch" });
      }, game.kind === "emulated" ? game.emulator : null, choice, layout);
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
      `Impossible de ${stop ? "fermer" : "lancer"} le jeu. ${String(error)}`,
    );
    return;
  } finally {
    pending.delete(game.id);
    publish();
  }
}
