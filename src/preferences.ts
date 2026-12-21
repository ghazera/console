import { consoleTheme, type ConsoleTheme } from "./consoleThemes";
import type { NavAction } from "./navBus";
import { useSyncExternalStore } from "react";
import { saverThemes } from "./saverThemes";

export interface Preferences {
  theme: ConsoleTheme;
  glass: "performance" | "balanced" | "ultra";
  tvDisplay: boolean;
  saverEnabled: boolean;
  saverDelay: number;
  saverTheme: number;
  saverSpeed: number;
  saverBrightness: number;
  saverClock: boolean;
  saverAnimation: boolean;
  saverDate: boolean;
  saverSong: boolean;
  saverRotate: boolean;
  wakeOnPress: boolean;
  saverClockStyle: "digital" | "dial" | "pixel";
  saverMusicTimer: number;
  saverFirstTrack: string;
  saverMusicSource: "console" | "personal" | "mixed";
  musicEnabled: boolean;
  homeMusicVolume: number;
  saverMusicVolume: number;
  musicFade: number;
  musicGap: number;
  saverHold: number;
  previews: boolean;
  intro: boolean;
  reducedMotion: boolean;
  effects: boolean;
  volume: number;
  deadzone: number;
  repeatDelay: number;
  repeatRate: number;
  primaryPad: string;
  buttonMap: Record<NavAction, number>;
  axisX: number;
  axisY: number;
  scrollAxis: number;
  sort: "recent" | "alpha";
  rememberProfile: boolean;
}
const defaults: Preferences = {
  theme: "original",
  glass: "balanced",
  tvDisplay: false,
  saverEnabled: true,
  saverDelay: 5,
  saverTheme: 0,
  saverSpeed: 1,
  saverBrightness: 70,
  saverClock: true,
  saverAnimation: true,
  saverDate: true,
  saverSong: true,
  saverRotate: false,
  wakeOnPress: false,
  saverClockStyle: "digital",
  saverMusicTimer: 0,
  saverFirstTrack: "",
  saverMusicSource: "console",
  musicEnabled: true,
  homeMusicVolume: 25,
  saverMusicVolume: 30,
  musicFade: 2,
  musicGap: 0.7,
  saverHold: 1.5,
  previews:true,
  intro: true,
  reducedMotion: false,
  effects: true,
  volume: 40,
  deadzone: 0.5,
  repeatDelay: 350,
  repeatRate: 140,
  primaryPad: "",
  buttonMap: {
    confirm: 0,
    back: 1,
    erase: 2,
    menu: 3,
    prev: 4,
    next: 5,
    home: 9,
    up: 12,
    down: 13,
    left: 14,
    right: 15,
  },
  axisX: 0,
  axisY: 1,
  scrollAxis: 3,
  sort: "recent",
  rememberProfile: true,
};
const storageKey = "homeconsole.preferences.v1";
function read(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const result = { ...defaults, theme:consoleTheme(saved.theme).value };
    if (["performance", "balanced", "ultra"].includes(saved.glass))
      result.glass = saved.glass;
    for (const key of [
      "tvDisplay", "saverEnabled", "saverClock", "saverAnimation",
      "musicEnabled", "saverDate", "saverSong", "saverRotate", "wakeOnPress",
      "previews","intro",
      "reducedMotion",
      "effects",
      "rememberProfile",
    ] as const)
      if (typeof saved[key] === "boolean") result[key] = saved[key];
    for (const [key, min, max] of [
      ["saverDelay", 1, 30],
      ["saverTheme", 0, saverThemes.length - 1],
      ["saverSpeed", 0.5, 2],
      ["saverBrightness", 20, 100],
      ["homeMusicVolume", 0, 100],
      ["saverMusicVolume", 0, 100],
      ["musicFade", 0.5, 5],
      ["musicGap", 0, 3],
      ["saverHold", 1, 3],
      ["volume", 0, 100],
      ["deadzone", 0.2, 0.85],
      ["repeatDelay", 150, 1000],
      ["repeatRate", 60, 500],
      ["axisX", 0, 7],
      ["axisY", 0, 7],
      ["scrollAxis", 0, 7],
    ] as const) {
      if (Number.isFinite(saved[key]))
        result[key] = Math.max(min, Math.min(max, saved[key]));
    }
    // Previous versions shared this choice between the home and night players.
    const source = saved.saverMusicSource ?? saved.musicSource;
    if (source === "personal" || source === "mixed") result.saverMusicSource = source;
    if (typeof saved.saverFirstTrack === "string") result.saverFirstTrack = saved.saverFirstTrack;
    if ([15, 30, 60, 90].includes(saved.saverMusicTimer)) result.saverMusicTimer = saved.saverMusicTimer;
    if (saved.saverClockStyle === "dial" || saved.saverClockStyle === "pixel")
      result.saverClockStyle = saved.saverClockStyle;
    if (typeof saved.primaryPad === "string")
      result.primaryPad = saved.primaryPad;
    result.saverTheme = Math.floor(result.saverTheme);
    if (saved.sort === "recent" || saved.sort === "alpha")
      result.sort = saved.sort;
    const entries = Object.entries(saved.buttonMap ?? {});
    if (
      entries.length === Object.keys(defaults.buttonMap).length &&
      entries.every(
        ([key, value]) =>
          key in defaults.buttonMap &&
          Number.isInteger(value) &&
          Number(value) >= 0 &&
          Number(value) <= 31,
      ) &&
      new Set(entries.map(([, value]) => value)).size === entries.length
    )
      result.buttonMap = saved.buttonMap;
    return result;
  } catch {
    return defaults;
  }
}
let current = read();
const listeners = new Set<() => void>();
export const preferences = {
  get: () => current,
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  set: (patch: Partial<Preferences>) => {
    const next = { ...current, ...patch };
    // Persist before publishing state, so a storage failure can be reported by the caller.
    localStorage.setItem(storageKey, JSON.stringify(next));
    current = next;
    listeners.forEach((fn) => fn());
  },
};
export const usePreferences = () =>
  useSyncExternalStore(preferences.subscribe, preferences.get);
