import { clearDesktopTarget, expectDesktopTarget } from "./inputPads";
import { controllers } from "./controllers";
import {controllerModel} from "./controllerIdentity";
import presets from "./emulatorPresets.json";
import { steamId } from "./catalog";
import { gameControllerRoutes, sourceFor, sonyPlayer, type XboxSupport, type LaunchInput } from "./gameControllerRoutes";
import type { NativeDevice } from "./nativeControllers";
import { idle } from "./idle";
import { Channel, invoke as tauriInvoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  LaunchCheck,
  EmulatorProfile,
  Game,
  GameInfo,
  GamepadEvent,
  LibraryData,
  Profile,
  ScannedItem,
  NativeGamepad,
} from "./types";

export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

let browserLibrary: LibraryData = {
  games: [], profiles: [], emulators: [], last_profile_id: null,
  settings: { rawg_api_key: null, sound_enabled: true },
};

const BROWSER_STORAGE = "homeconsole.library.v1";
if (!isTauri) {
  try {
    const saved = JSON.parse(localStorage.getItem(BROWSER_STORAGE) ?? "null");
    if (
      saved &&
      Array.isArray(saved.games) &&
      Array.isArray(saved.profiles) &&
      (saved.emulators === undefined || Array.isArray(saved.emulators)) &&
      saved.settings
    )
      browserLibrary = { ...saved, emulators: saved.emulators ?? [] };
  } catch {
    /* Keep the initial library if browser storage is unavailable or corrupt. */
  }
  const savedIds = new Set(browserLibrary.emulators.map((emulator) => emulator.id));
  const missing = presets.filter((preset) => !savedIds.has(preset.id));
  browserLibrary.emulators.push(...structuredClone(missing));
}
async function browserStore<T>(fn: () => T, persist = true): Promise<T> {
  const previous = structuredClone(browserLibrary);
  const result = fn();
  try {
    if (persist)
      localStorage.setItem(BROWSER_STORAGE, JSON.stringify(browserLibrary));
  } catch (error) {
    browserLibrary = previous;
    throw error;
  }
  return structuredClone(result);
}

export type BluetoothRadio = "on" | "off" | "absent" | "blocked";
export type BluetoothDevice = { key: number; name: string; ble: boolean; paired: boolean };

interface DriverReport {
  bus: "ready" | "missing" | "inactive" | "restart";
  bytes: number;
  version: string;
  bluetooth: boolean;
  usb: number | null;
  xinput: number;
  external: boolean;
}

export interface DesktopOptions {
  installEmulators?: boolean;
  windows: boolean;
  startup: boolean | null;
  fullscreen: boolean;
  startFullscreen: boolean;
}
export const api = {
  bluetoothRadio: (enable = false) => invoke<BluetoothRadio>("bluetooth_radio", { enable }),
  bluetoothScan: (session: string, receive: (list: BluetoothDevice[]) => void) => {
    const updates = new Channel<BluetoothDevice[]>();
    updates.onmessage = receive;
    return invoke<void>("bluetooth_scan", { session, updates });
  },
  bluetoothStop: (session: string) => invoke<void>("bluetooth_stop", { session }),
  bluetoothPair: (session: string, key: number) => invoke<void>("bluetooth_pair", { session, key }),
  driverReport: () => invoke<DriverReport>("driver_report"),
  installMissingDrivers: () => invoke<DriverReport>("install_missing_drivers"),
  driverWebsite: () => invoke<void>("open_xbox_driver"),
  driverSettings: (page:"bluetooth"|"updates"|"apps") => invoke<void>("open_driver_settings",{page}),
  desktopOptions: () => invoke<DesktopOptions>("desktop_options"),
  setWindowsStartup: (enabled: boolean) => invoke<void>("set_windows_startup", {enabled}),
  setStartFullscreen: (enabled: boolean) => invoke<void>("set_start_fullscreen", {enabled}),
  setFullscreenNow: (enabled: boolean) => invoke<void>("set_fullscreen_now", {enabled}),
  openStreaming: (service: import("./streamingServices").StreamingService["id"], setup=false, dedicated=false) => invoke<"missing"|"returned">("open_streaming",{service,setup,...(dedicated?{dedicated}: {})}),
  installStreaming: (service: import("./streamingServices").StreamingService["id"], website=false) => invoke<void>("install_streaming",{service,website}),
  selectKodi: (path:string) => invoke<void>("select_kodi",{path}),
  youtubePath: ()=>invoke<string|null>("youtube_tv_path"),
  selectYoutube: (path:string)=>invoke<void>("select_youtube_tv",{path}),
  openYoutube: (downloads=false)=>invoke<void>("open_youtube_tv",{downloads}),
  quitConsole: () => invoke<void>("quit_console"),
  shutdownPC: () => invoke<void>("shutdown_pc"),
  emulatorPaths: () => invoke<Record<string, "unset" | "found" | "missing" | "unavailable">>("emulator_paths"),
  rumbleNative: (source:number,strong:number,weak:number,duration:number)=>invoke<void>("rumble_native",{source,strong,weak,duration}),
  identifyNative: (source:number,gain:number)=>invoke<void>("identify_native",{source,gain}),
  openEmulatorSetup: (id:string)=>invoke<void>("open_emulator_setup",{id}),
  installEmulator: (id:string)=>invoke<string>("install_emulator",{id}),
  desktopXboxActive: () => invoke<boolean>("desktop_xbox_active"),
  setDesktopXbox: async (controller?: import("./controllers").Controller) => {
    const route = controller
      ? (await gameControllerRoutes(() => api.nativeGamepads(), {mode:"virtual"}, controller))[0]
      : null;
    if (route) expectDesktopTarget();
    try {
      await invoke<void>("set_desktop_xbox", {route});
    } catch (e) {
      if (route) clearDesktopTarget();
      throw e;
    }
  },
  nativeGamepads: () => isTauri ? invoke<NativeGamepad[]>('get_native_gamepads') : Promise.resolve([]),
  getLibrary: () =>
    isTauri
      ? invoke<LibraryData>("get_library")
      : browserStore(() => browserLibrary, false),
  saveGame: (game: Game) =>
    isTauri
      ? invoke<void>("save_game", { game })
      : browserStore(() => {
          const idx = browserLibrary.games.findIndex((g) => g.id === game.id);
          if (idx >= 0) browserLibrary.games[idx] = game;
          else browserLibrary.games.push(game);
        }),
  removeGame: (id: string) =>
    isTauri
      ? invoke<void>("remove_game", { id })
      : browserStore(() => {
          browserLibrary.games = browserLibrary.games.filter((g) => g.id !== id);
        }),
  scanFolder: (_path: string) =>
    isTauri
      ? invoke<ScannedItem[]>("scan_folder", { path: _path })
      : browserStore<ScannedItem[]>(() => [], false),
  controllerDevices: () => invoke<NativeDevice[]>("controller_devices"),
  ledDevices: () => isTauri ? invoke<{path:string;name:string;transport?:string;rumble?:boolean}[]>("led_devices") : Promise.resolve([]),
  rumbleController: (path:string,pulse:{duration:number;strongMagnitude:number;weakMagnitude:number},alternate=false) => invoke<void>("rumble_controller",{path,...(alternate ? {alternate:true} : {}),duration:Math.round(pulse.duration),strong:Math.round(Math.max(0,Math.min(1,pulse.strongMagnitude))*255),weak:Math.round(Math.max(0,Math.min(1,pulse.weakMagnitude))*255)}),
  setControllerLed: (path:string,rgb:number[]) => invoke<void>("set_controller_led",{path,rgb}),
  xboxSupport: async (game: Game): Promise<XboxSupport | undefined> => {
    if (!isTauri || game.kind !== "native" || !controllers.get().pads.some(p=>p.connected && sonyPlayer(p))) return;
    const support = await invoke<Omit<XboxSupport,"automatic">>("xbox_support");
    if (support) return {...support, automatic: !steamId(game) && !/[\\/]steamapps[\\/]common[\\/]/i.test(game.path)};
  },
  checkGame: (id:string,virtualOutput:boolean) => invoke<LaunchCheck[]>("check_game",{id,virtualOutput}),
  scanSteam: (choose = false) => invoke<ScannedItem[] | null>("scan_steam", {choose}),
  steamHeader: (id: number,logo=false) => tauriInvoke<ArrayBuffer>("steam_header", { id,logo }),
  launchGame: async (game: Game, prepared?:(direct:import("./types").DirectSeat[])=>void, emulator?:string | null, choice: LaunchInput = "all", emulatorLayout?:import("./types").EmulatorLayout) => {
    const id = game.id;
    const support = typeof choice === "object" || choice === "all" ? await api.xboxSupport(game) : undefined;
    const outputs=await gameControllerRoutes(()=>api.nativeGamepads(),game.controller,choice,support);
    const mapsControllers = ["dolphin","melonds","rpcs3","pcsx2","cemu","ryujinx"].includes(emulator ?? "");
    const players = controllers.get().pads.filter(p => p.connected);
    const selected = choice === "all" ? players : typeof choice === "object" ? [choice] : [];
    const direct = selected.filter(p => !outputs.some(r => r.player === (choice === "all" ? p.player : 1)));
    const directPads = mapsControllers ? direct.filter(p => p.nativePath).map(p => [choice === "all" ? p.player : 1,p.nativePath]) : [];
    let xboxSource: number | undefined;
    if (mapsControllers && typeof choice === "object" && direct.includes(choice) && !choice.nativePath && controllerModel(choice.name) === "Xbox") {
      xboxSource = sourceFor(choice, await api.nativeGamepads(), players);
    }
    if (selected.some(p => !p.connected)) throw Error("La manette choisie a été déconnectée.");
    prepared?.(direct.flatMap(p => p.nativePath ? [{
      player: choice === "all" ? p.player : 1, path: p.nativePath, model: controllerModel(p.name)
    }] : []));
    return invoke<void>("launch_game",{id,
      ...(emulatorLayout ? {emulatorLayout} : {}),
      ...(emulator && choice === "keyboard" ? {keyboard:true} : {}),
      ...(mapsControllers && typeof choice === "object" ? {configurePad:true} : {}),
      ...(xboxSource !== undefined ? {xboxSource} : {}),
      ...(outputs.length ? {outputs, ...(direct.length ? {mixedInputs:true} : {})} : {}), ...(directPads.length ? {directPads} : {})});
  },
  sessionMenu: () => invoke<string | null>("get_session_menu"),
  stopGame: (id: string) => invoke<boolean>("stop_game", { id }),
  getRunning: () =>
    isTauri ? invoke<string[]>("get_running") : Promise.resolve([]),
  saveEmulator: (emulator: EmulatorProfile) =>
    isTauri
      ? invoke<void>("save_emulator", { emulator })
      : browserStore(() => {
          const idx = browserLibrary.emulators.findIndex(
            (e) => e.id === emulator.id,
          );
          if (idx >= 0) browserLibrary.emulators[idx] = emulator;
          else browserLibrary.emulators.push(emulator);
        }),
  pickFolder: () =>
    isTauri ? invoke<string | null>("pick_folder") : Promise.resolve(null),
  pickFile: (kind: "image" | "exe" | "core" | "any" = "any") =>
    isTauri
      ? invoke<string | null>("pick_file", { kind })
      : Promise.resolve(null),
  fetchGameInfo: (title: string, rawgKey: string | null = null) =>
    isTauri
      ? invoke<GameInfo>("fetch_game_info", { title, rawgKey })
      : Promise.reject(new Error("La recherche de métadonnées nécessite l’application PC.")),
  saveSettings: (rawgKey: string | null, soundEnabled?: boolean) =>
    isTauri
      ? invoke<void>("save_settings", { rawgKey, soundEnabled })
      : browserStore(() => {
          browserLibrary.settings.rawg_api_key = rawgKey;
          if (soundEnabled !== undefined)
            browserLibrary.settings.sound_enabled = soundEnabled;
        }),
  saveProfile: (profile: Profile) =>
    isTauri
      ? invoke<void>("save_profile", { profile })
      : browserStore(() => {
          const idx = browserLibrary.profiles.findIndex(
            (p) => p.id === profile.id,
          );
          if (idx >= 0) browserLibrary.profiles[idx] = profile;
          else browserLibrary.profiles.push(profile);
        }),
  removeProfile: (id: string) =>
    isTauri
      ? invoke<void>("remove_profile", { id })
      : browserStore(() => {
          browserLibrary.profiles = browserLibrary.profiles.filter(
            (p) => p.id !== id,
          );
          if (browserLibrary.last_profile_id === id)
            browserLibrary.last_profile_id = null;
        }),
  selectProfile: (id: string) =>
    isTauri
      ? invoke<void>("select_profile", { id })
      : browserStore(() => {
          browserLibrary.last_profile_id = id;
        }),
};

export function onGamepad(cb: (e: GamepadEvent) => void): Promise<UnlistenFn> {
  if (!isTauri) return Promise.resolve(() => {});
  const changed = new Set<number>();
  let reading = true;
  return listen<GamepadEvent>("gamepad", ({payload}) => {
    if (reading && (payload.event_type==="connected" || payload.event_type==="disconnected")) changed.add(payload.gamepad_id);
    cb(payload);
  }).then(async unlisten => {
    try {
      const pads = await api.nativeGamepads();
      for (const pad of pads) {
        if (changed.has(pad.id) || pad.is_connected===false) continue;
        const name = pad.vendor != null && pad.product != null
          ? `${pad.name} (Vendor: ${pad.vendor.toString(16).padStart(4,"0")} Product: ${pad.product.toString(16).padStart(4,"0")})` : pad.name;
        cb({event_type:"connected", name, gamepad_id:pad.id, pressed:false, value:0});
      }
    } catch { /* An older backend may only supply events. */ }
    reading=false; changed.clear();
    return unlisten;
  });
}

async function invoke<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const blocking = !["desktop_xbox_active", "desktop_options", "emulator_paths", "get_running", "get_library", "get_native_gamepads", "rumble_controller", "rumble_native", "controller_devices", "set_controller_led"].includes(command);
  if (blocking) idle.pending++;
  try { return await tauriInvoke<T>(command, args); }
  finally { if (blocking) { idle.pending--; idle.last = Date.now(); } }
}
