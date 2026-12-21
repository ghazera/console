import type { NativeGamepad } from "./types";
import { inputPads } from "./inputPads";
import { useSyncExternalStore } from "react";
import { api, isTauri } from "./api";
import { controllers, type Controller } from "./controllers";
import { controllerModel, hardwareIds, is8BitDo } from "./controllerIdentity";
import { hasAppliedColor, sendControllerColor } from "./controllerColor";

export interface NativeDevice {
  path: string;
  name: string;
  vendor: number;
  product: number;
  transport: string;
  led: boolean;
  rumble: boolean;
  power?: NativeGamepad["power"] | null;
}
let inventory: { devices: NativeDevice[]; error: string } = {
  devices: [],
  error: "",
};
const listeners = new Set<() => void>();
function publish(devices: NativeDevice[], error = "") {
  inventory = { devices, error };
  listeners.forEach((f) => f());
}
export const useNativeDevices = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    () => inventory,
  );

function applyColor(c: Controller) {
  const path = c.ledPath;
  void sendControllerColor(c, c.config.color).catch((e) => {
    if (c.connected && c.ledPath === path) {
      c.outputError = String(e);
      publish(inventory.devices, inventory.error);
    }
  });
}

export function restorePlayerLights() {
  for (const p of controllers.get().pads)
    if (p.connected && p.ledPath) applyColor(p);
}

function uniqueBrowserInput(p: Controller, pads: Controller[]) {
  const ids = hardwareIds(p.name);
  if (!ids) return false;
  return pads.every((other) => {
    if (other === p) return true;
    const peer = hardwareIds(other.name);
    if (peer) return peer.vendor !== ids.vendor || peer.product !== ids.product;
    // A named 8BitDo without VID/PID must not evict an identified Sony pad.
    // Unknown or identical devices still need a manual association.
    return ids.vendor === 0x054c && (is8BitDo(other.name) || controllerModel(other.name) === "Xbox");
  });
}

export function associate(c: Controller, d?: NativeDevice, manual = false) {
  if (!c.connected) return false;
  if (
    d &&
    controllers.get().pads.some((p) => p !== c && p.nativePath === d.path)
  )
    return false;
  if(manual)wakePaths.delete(c);
  if (manual && !controllers.update(c.index, { disableAutoAssociation: !d }))
    return false;
  controllers.attach(
    c,
    d?.path,
    d?.led,
    d?.rumble,
    manual ? (d ? "manual" : "off") : c.association,
  );
  if (c.ledPath) applyColor(c);
  return true;
}

export function enableDiscovery(c: Controller) {
  if (
    !c.connected ||
    !controllers.update(c.index, { disableAutoAssociation: false })
  )
    return false;
  controllers.attach(c, undefined, false, false, "auto");
  void discover();
  return true;
}

const wakePaths = new Map<Controller,string>();
export function rediscoverAfterSleep() {
  wakePaths.clear();
  for(const pad of controllers.get().pads){
    if(pad.connected && pad.nativePath)wakePaths.set(pad,pad.nativePath);
  }
  void discover();
}
let revision = 0;
export async function discover() {
  if (!isTauri) return;
  const request = ++revision;
  try {
    const devices = await api.controllerDevices();
    if (request !== revision || !Array.isArray(devices)) return;
    // An HID reply can arrive between unplugging a pad and the input loop's next frame.
    const live = inputPads();
    controllers.sync(live);
    if (request !== revision) return;
    const pads = controllers.get().pads.filter((p) => p.connected);
    for (const p of pads) {
      const ids = hardwareIds(p.name);
      // Only infer a missing Sony identifier from a live enhanced DS4 report.
      const wireless = !ids && /^(wireless controller|dualshock 4)$/i.test(p.name)
        && pads.every(other => other === p || is8BitDo(other.name) || controllerModel(other.name) === "Xbox");
      const candidates = wireless ? devices.filter(d => d.vendor === 0x054c && d.power) : devices.filter(
        (d) => d.vendor === ids?.vendor && d.product === ids?.product,
      );
      const unique = wireless || uniqueBrowserInput(p, pads);
      if (
        p.nativePath &&
        (!devices.some((d) => d.path === p.nativePath) ||
          (p.association !== "manual" &&
            (!unique ||
              candidates.length !== 1 ||
              candidates[0].path !== p.nativePath)))
      ) {
        controllers.attach(p);
      }
      const remembered=wakePaths.get(p);
      if(remembered){
        const exact=devices.find(d=>d.path===remembered);
        if(p.nativePath===remembered && exact){
          wakePaths.delete(p);
          if(p.ledPath)applyColor(p);
        }else if(p.association==="manual" && !p.nativePath && exact){
          if(associate(p,exact))wakePaths.delete(p);
        }else if(p.association!=="manual" || p.nativePath){
          wakePaths.delete(p);
        }
      }
      if (
        !p.nativePath &&
        p.association !== "off" &&
        p.association !== "manual" &&
        unique &&
        candidates.length === 1
      )
        associate(p, candidates[0]);
    }
    for(const pad of wakePaths.keys())if(!pads.includes(pad))wakePaths.delete(pad);
    publish(devices);
  } catch (e) {
    if (request === revision) publish(inventory.devices, String(e));
  }
}

export function startDiscovery() {
  if (!isTauri) return;
  let connected: Controller[] = [];
  const colors = new WeakMap<Controller, string>();
  const unsubscribe = controllers.subscribe(() => {
    const pads = controllers.get().pads.filter((p) => p.connected);
    for (const p of pads) {
      const previous = colors.get(p);
      colors.set(p, p.config.color);
      if (
        previous &&
        previous !== p.config.color &&
        p.ledPath &&
        !hasAppliedColor(p)
      )
        applyColor(p);
    }
    if (
      pads.length === connected.length &&
      pads.every((p, i) => p === connected[i])
    )
      return;
    connected = pads;
    for (const p of pads) {
      if (
        p.nativePath &&
        p.association !== "manual" &&
        !uniqueBrowserInput(p, pads)
      )
        controllers.attach(p);
    }
    void discover();
  });
  void discover();
  const timer = setInterval(discover, 5000);
  window.addEventListener("focus", discover);
  return () => {
    revision++;
    wakePaths.clear();
    clearInterval(timer);
    window.removeEventListener("focus", discover);
    unsubscribe();
  };
}
