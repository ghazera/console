import { useSyncExternalStore } from "react";
import type { InputPad } from "./inputPads";

// Games built into the console. While one is being played it reads the
// controllers itself, so menus must not react to the same buttons.
export type Original = "lefil" | "mortes-eaux";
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
