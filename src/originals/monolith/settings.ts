// What the players chose once and for all, on this machine: picture, sound, commands, faces.
import type { Icons } from "../common/pads";
import { LOOKS, whole } from "./data/looks";
import { DEFAULTS, type Binds } from "./input";
import type { Look } from "./sim/state";
import type { Split } from "./view/stage";

export type Grade = "auto" | "low" | "medium" | "high" | "ultra";
export interface Settings {
  grade: Grade;
  split: Split;
  swap: boolean;
  /** How many were playing last time. */
  crew: 1 | 2;
  bright: number;
  sway: number;
  /** 0..1 each. */
  sound: number;
  music: number;
  rumble: boolean;
  hints: boolean;
  icons: [Icons, Icons];
  /** Per player. */
  speed: [number, number];
  flip: [boolean, boolean];
  binds: Binds;
  looks: [Look, Look];
  /** Frames per second at most; 0 as the screen goes. */
  cap: 0 | 30;
}
const KEY = "xeeron.monolith.settings";
export const fresh = (): Settings => ({
  grade: "auto", split: "vertical", swap: false, crew: 2, bright: 1, sway: 1, sound: 0.9, music: 0.7, rumble: true, hints: true, icons: ["auto", "auto"], speed: [1, 1], flip: [false, false],
  binds: { pad: { ...DEFAULTS.pad }, keys: { ...DEFAULTS.keys } }, looks: [whole(LOOKS[0]), whole(LOOKS[1])], cap: 0,
});
export function loadSettings(): Settings {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>;
    return { ...base, ...s, binds: { pad: { ...base.binds.pad, ...s.binds?.pad }, keys: { ...base.binds.keys, ...s.binds?.keys } }, looks: [whole(s.looks?.[0] ?? base.looks[0], base.looks[0]), whole(s.looks?.[1] ?? base.looks[1], base.looks[1])] };
  } catch {
    return base;
  }
}
export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch { /* Still good for this session. */ }
}
