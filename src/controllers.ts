import type { InputPad } from "./inputPads";
import { useSyncExternalStore } from "react";
import { preferences, type Preferences } from "./preferences";
import { toast } from "./toast";
export interface ControllerConfig {
  virtualXbox: boolean;
  preferDirect?: boolean;
  disableAutoAssociation: boolean;
  profile: string;
  color: string;
  deadzone: number;
  repeatDelay: number;
  repeatRate: number;
  sensitivity: number;
  invertX: boolean;
  invertY: boolean;
  centerX: number;
  centerY: number;
  axisX: number;
  axisY: number;
  scrollAxis: number;
  vibration: boolean;
  rumbleDriver: "auto" | "gamepad" | "bluetooth";
  rumbleStrength: number;
  rumbleDuration: number;
  navigationHaptics: number;
  buttonMap: Preferences["buttonMap"];
}
export interface Controller {
  index: number;
  name: string;
  player: number;
  connected: boolean;
  outputError?: string;
  gameSource?: number;
  nativePath?: string;
  association?: "manual" | "off" | "auto";
  ledPath?: string;
  ledRumble?: boolean;
  config: ControllerConfig;
}
const key = "homeconsole.controllers.v1";
let slots: Record<string, ControllerConfig> = {};
try {
  const raw = JSON.parse(localStorage.getItem(key) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) slots = raw;
} catch {
  /* local fallback */
}
let state: { pads: Controller[]; host: number | null; pairing: number | null; profilePrompt: number | null } =
  { pads: [], host: null, pairing: null, profilePrompt: null };
const listeners = new Set<() => void>();
const publish = () => {
  state = { ...state };
  listeners.forEach((f) => f());
};
function defaults(): ControllerConfig {
  const p = preferences.get();
  return {
    virtualXbox: false,
    disableAutoAssociation: false,
    profile: "",
    color: "#b9ee64",
    deadzone: p.deadzone,
    repeatDelay: p.repeatDelay,
    repeatRate: p.repeatRate,
    axisX: p.axisX,
    axisY: p.axisY,
    scrollAxis: p.scrollAxis,
    buttonMap: { ...p.buttonMap },
    sensitivity: 1,
    invertX: false,
    invertY: false,
    centerX: 0,
    centerY: 0,
    vibration: true,
    rumbleDriver: "auto",
    rumbleStrength: 30,
    rumbleDuration: 200,
    navigationHaptics: 15,
  };
}
function restored(player: number | string): ControllerConfig {
  const base = defaults(),
    saved = slots[player];
  if (!saved || typeof saved !== "object") return base;
  for (const k of ["profile", "color"] as const)
    if (typeof saved[k] === "string") base[k] = saved[k];
  if (saved.rumbleDriver === "gamepad" || saved.rumbleDriver === "bluetooth") base.rumbleDriver = saved.rumbleDriver;
  if (!/^#[0-9a-f]{6}$/i.test(base.color)) base.color = "#b9ee64";
  for (const k of ["invertX", "invertY", "vibration", "disableAutoAssociation", "virtualXbox", "preferDirect"] as const)
    if (typeof saved[k] === "boolean") base[k] = saved[k];
  for (const [k, lo, hi] of [
    ["deadzone", 0.1, 0.8],
    ["repeatDelay", 150, 1000],
    ["repeatRate", 60, 500],
    ["sensitivity", 0.5, 2],
    ["centerX", -0.3, 0.3],
    ["centerY", -0.3, 0.3],
    ["axisX", 0, 7],
    ["axisY", 0, 7],
    ["scrollAxis", 0, 7],
    ["rumbleStrength", 0, 100],
    ["rumbleDuration", 100, 1000],
    ["navigationHaptics", 0, 50],
  ] as const)
    if (Number.isFinite(saved[k]))
      base[k] = Math.max(lo, Math.min(hi, saved[k]));
  const map = saved.buttonMap;
  if (
    map &&
    Object.keys(base.buttonMap).every(
      (k) =>
        Number.isInteger(map[k as keyof typeof map]) &&
        map[k as keyof typeof map] >= 0 &&
        map[k as keyof typeof map] < 32,
    ) &&
    new Set(Object.values(map)).size === Object.keys(base.buttonMap).length
  )
    base.buttonMap = { ...map };
  return base;
}
export const controllers = {
  get: () => state,
  subscribe: (f: () => void) => {
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  },
  sync(pads: InputPad[]) {
    let changed = false;
    for (const c of state.pads) {
      if (
        c.connected &&
        !pads.some((p) => p.index === c.index && p.id === c.name)
      ) {
        c.connected = false;
        c.gameSource = undefined;
        c.nativePath = undefined;
        c.ledPath = undefined;
        c.ledRumble = false;
        changed = true;
      }
    }
    if (
      state.host !== null &&
      !state.pads.some((c) => c.connected && c.index === state.host)
    ) {
      state.host = null;
      changed = true;
    }
    for (const p of pads)
      if (
        !state.pads.some(
          (c) => c.connected && c.index === p.index && c.name === p.id,
        )
      ) {
        const old = state.pads.find(
          (c) => !c.connected && c.index === p.index && c.name === p.id,
        );
        const used = new Set(state.pads.filter(c => c.connected).map(c => c.player));
        let player = old?.player ?? 1;
        if (used.has(player)) {
          player = 1;
          while (used.has(player)) player++;
        }
        const {disableAutoAssociation,preferDirect} = restored(player);
        const next: Controller = {
          index: p.index, name: p.id, connected: true, player,
          association: disableAutoAssociation ? "off" : "auto",
          config: { ...defaults(), disableAutoAssociation, preferDirect },
        };
        // A new connection has its own lifetime, even at the same browser index.
        if (old) state.pads[state.pads.indexOf(old)] = next;
        else state.pads.push(next);
        // Only the very first device becomes host automatically. A lost host never hands control to another pad.
        if (!old && state.pads.length === 1) state.host = p.index;
        changed = true;
      }

    if (changed) publish();
  },
  assignProfile(index:number, profile:string) {
    const c=state.pads.find(p=>p.connected && p.index===index);
    if (!c) return false;
    const slot = restored(c.player);
    const profileKey = `profile:${profile}`;
    // Existing unassigned slots keep their calibration on first association.
    let saved = slot;
    if (slot.profile !== profile && slots[profileKey]) saved = restored(profileKey);
    else if (slot.profile && slot.profile !== profile) saved = defaults();
    return controllers.update(index,{...saved,profile,disableAutoAssociation:c.config.disableAutoAssociation});
  },
  prompt(index: number | null) {
    if(state.profilePrompt === index) return;
    state.profilePrompt=index; publish();
  },
  attach(c: Controller, path?: string, led = false, rumble = false, policy = c.association) {
    if (!c.connected || !state.pads.includes(c)) return;
    c.outputError = undefined;
    c.nativePath = path;
    c.ledPath = led ? path : undefined;
    c.ledRumble = !!path && rumble;
    c.association = policy;
    publish();
  },
  setGameSource(c: Controller, source?: number, enabled = source !== undefined, preferDirect = false) {
    if (!c.connected || !state.pads.includes(c)) return false;
    if (source !== undefined && state.pads.some(p=>p!==c && p.connected && p.gameSource===source)) return false;
    if (!controllers.update(c.index,{virtualXbox:enabled,preferDirect})) return false;
    c.gameSource=source;
    publish();
    return true;
  },
  host(index: number) {
    if (!state.pads.some(p => p.connected && p.index === index)) return false;
    if (state.host !== index) {
      state.host = index;
      state.pairing = null;
      publish();
    }
    return true;
  },
  pair(player: number | null) {
    state.pairing = player;
    publish();
  },
  claim(index: number) {
    const c = state.pads.find((c) => c.index === index && c.connected);
    if (!c || state.pairing === null) return false;
    const player = state.pairing;
    const other = state.pads.find((p) => p !== c && p.player === player);
    if (other) {
      other.player = c.player;
      other.config = restored(other.player);
    }
    c.player = player;
    c.config = restored(player);
    state.pairing = null;
    publish();
    return true;
  },
  update(index: number, patch: Partial<ControllerConfig>) {
    const c = state.pads.find((p) => p.index === index && p.connected);
    if (!c) return false;
    const next = { ...c.config, ...patch };
    const saved: typeof slots = { ...slots, [c.player]: next };
    if (next.profile) saved[`profile:${next.profile}`] = next;
    try {
      localStorage.setItem(key, JSON.stringify(saved));
      slots = saved;
      if (!next.virtualXbox || (patch.profile !== undefined && patch.profile !== c.config.profile)) c.gameSource=undefined;
      c.config = next;
      publish();
      return true;
    } catch {
      toast.error("Réglage non enregistré. Stockage indisponible.");
      return false;
    }
  },
};
export const useControllers = () =>
  useSyncExternalStore(controllers.subscribe, controllers.get);
export function correctedAxis(
  value: number,
  center: number,
  sensitivity: number,
  inverted: boolean,
) {
  return Math.max(
    -1,
    Math.min(1, (value - center) * sensitivity * (inverted ? -1 : 1)),
  );
}
