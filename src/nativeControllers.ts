import { toast } from "./toast";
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
  sticks?: boolean | null;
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
    if (other === p || other.nativePath) return true;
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
  const same = d && c.nativePath === d.path && hasAppliedColor(c);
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
  if (c.ledPath && !same) applyColor(c);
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
    // Keep an established connection for its lifetime. A newly connected
    // identical controller must not evict the host from its physical path.
    for (const p of pads) {
      if (p.nativePath && !devices.some(d => d.path === p.nativePath)) controllers.attach(p);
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
    }
    const available = (d: NativeDevice) => !pads.some(p => p.nativePath === d.path);
    // Exact IDs first, then unlabelled WebView inputs corroborated by
    // a live Sony stream. Never assign two identical paths by list order.
    for (const p of [...pads].sort((a,b) => Number(!!hardwareIds(b.name)) - Number(!!hardwareIds(a.name)))) {
      if (p.nativePath || p.association !== "auto") continue;
      const ids = hardwareIds(p.name);
      const wireless = !ids && /^(wireless controller|dualshock 4|dualsense wireless controller)$/i.test(p.name)
        && pads.every(other => other === p || other.nativePath || is8BitDo(other.name) || controllerModel(other.name) === "Xbox");
      if (!wireless && !uniqueBrowserInput(p, pads)) continue;
      const candidates = devices.filter(d => available(d) && (wireless
        ? d.vendor === 0x054c && d.led && compatibleSony(p,d)
        : d.vendor === ids?.vendor && d.product === ids?.product));
      if (candidates.length === 1 && (!wireless || candidates[0].power || candidates[0].sticks != null)) {
        associate(p, candidates[0]);
      }
    }
    for(const pad of wakePaths.keys())if(!pads.includes(pad))wakePaths.delete(pad);
    publish(devices);
  } catch (e) {
    if (request === revision) publish(inventory.devices, String(e));
  }
}

function compatibleSony(p: Controller, d: NativeDevice) {
  const ids = hardwareIds(p.name);
  if (ids) return ids.vendor === d.vendor && ids.product === d.product;
  const model = controllerModel(p.name);
  if (model === "DualShock 4") return [0x05c4,0x09cc].includes(d.product);
  if (model === "DualSense") return [0x0ce6,0x0df2].includes(d.product);
  return !is8BitDo(p.name) && model !== "Xbox";
}

// Confirm the physical path using a simultaneous click of both sticks.
// Sample both backends before and after the asynchronous inventory request.
function watchSonyPairing() {
  let stopped = false, pending = false;
  function held() {
    const down = inputPads().filter(p => p.buttons[10]?.pressed && p.buttons[11]?.pressed);
    if (down.length !== 1) return;
    return controllers.get().pads.find(p => p.connected && p.index === down[0].index && p.name === down[0].id);
  }
  const enabled = () => document.hasFocus() && document.querySelector(
    ":is(.controller-manager, .quick-modal [role=dialog]):not([inert], [inert] *)",
  );
  async function sample() {
    if (pending || !inventory.devices.some(d => d.led) || !enabled()) return;
    const player = held();
    if (!player || player.nativePath || player.association === "off") return;
    pending = true;
    try {
      const devices = await api.controllerDevices();
      if (stopped || !enabled() || held() !== player || player.nativePath || player.config.disableAutoAssociation) return;
      const active = devices.filter(d => d.sticks && d.vendor === 0x054c && d.led);
      if (active.length !== 1 || !compatibleSony(player,active[0])) return;
      if (associate(player, active[0])) {
        toast.show("J" + player.player + " · Manette PlayStation associée");
        await discover();
      }
    } catch { /* The regular inventory reports access errors. */ }
    finally { pending = false; }
  }
  const timer = setInterval(sample, 250);
  return () => { stopped = true; clearInterval(timer); };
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
    void discover();
  });
  void discover();
  const stopPairing = watchSonyPairing();
  const timer = setInterval(discover, 5000);
  window.addEventListener("focus", discover);
  return () => {
    revision++;
    stopPairing();
    wakePaths.clear();
    clearInterval(timer);
    window.removeEventListener("focus", discover);
    unsubscribe();
  };
}
