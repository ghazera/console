import type { NativeDevice } from "./nativeControllers";
import { idle } from "./idle";
import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  EmulatorProfile,
  Game,
  GameInfo,
  GamepadEvent,
  LibraryData,
  Profile,
  ScannedItem,
  NativeGamepad,
} from "./types";

// Données démo avec de vrais assets Steam pour prévisualiser l'interface.
const DEMO_INFO: Record<string, GameInfo> = {
  "Halo Infinite": {
    description:
      "Halo Infinite est un FPS futuriste. Le Master Chief affronte les Écorchés sur Zeta Halo dans une campagne ouverte, avec un multijoueur gratuit compétitif.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1240440/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1240440/library_hero.jpg",
    trailer: null,
    rating: 79,
    released: "2021-12-08",
    genres: ["Shooter", "Aventure", "Science-fiction"],
  },
  "Cyberpunk 2077": {
    description:
      "Cyberpunk 2077 est un RPG d'action en monde ouvert situé à Night City. Incarne V, un mercenaire en quête d'un implant légendaire.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_hero.jpg",
    trailer: null,
    rating: 86,
    released: "2020-12-10",
    genres: ["RPG", "Monde ouvert", "Cyberpunk"],
  },
  "Forza Horizon 5": {
    description:
      "Explore les paysages dynamiques du Mexique dans ce festival automobile en monde ouvert. Des centaines de voitures, des courses sans fin.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_hero.jpg",
    trailer: null,
    rating: 91,
    released: "2021-11-09",
    genres: ["Course", "Monde ouvert"],
  },
  "Super Smash Bros Melee": {
    description:
      "Le jeu de combat GameCube culte. Les plus grands combattants Nintendo s'affrontent dans des arènes déchaînées, seul ou à 4 joueurs.",
    cover: null,
    hero: null,
    trailer: null,
    rating: 92,
    released: "2001-11-21",
    genres: ["Combat", "Party"],
  },
  "God of War II": {
    description:
      "Kratos, le fantôme de Sparte, remonte le temps pour changer son destin dans l'un des meilleurs action-aventure de la PS2.",
    cover: null,
    hero: null,
    trailer: null,
    rating: 93,
    released: "2007-03-13",
    genres: ["Action", "Aventure", "Mythologie"],
  },
};

// Hors de Tauri (npm run dev dans un navigateur), on bascule sur des données
// de démo pour pouvoir prévisualiser l'interface sans compiler le backend.
export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

const DEMO_EMULATORS: EmulatorProfile[] = [
  {
    id: "dolphin",
    name: "Dolphin (GameCube/Wii)",
    exe_path: "",
    args: "-b -e {rom}",
    extensions: ["iso", "gcm", "wbfs"],
  },
  {
    id: "pcsx2",
    name: "PCSX2 (PS2)",
    exe_path: "",
    args: "{rom}",
    extensions: ["iso", "chd"],
  },
  {
    id: "ppsspp",
    name: "PPSSPP (PSP)",
    exe_path: "",
    args: "{rom}",
    extensions: ["iso", "cso", "pbp"],
  },
];

function demoGames(): Game[] {
  const titles: [string, Game["kind"], number, boolean][] = [
    ["Halo Infinite", "native", 4, true],
    ["Forza Horizon 5", "native", 2, false],
    ["Cyberpunk 2077", "native", 1, true],
    ["Super Smash Bros Melee", "emulated", 4, true],
    ["Mario Kart Wii", "emulated", 4, false],
    ["God of War II", "emulated", 1, false],
    ["GTA San Andreas", "emulated", 2, false],
    ["Monster Hunter Freedom Unite", "emulated", 4, false],
  ];
  const now = Math.floor(Date.now() / 1000);
  return titles.map(([title, kind, players, favorite], i) => ({
    id: `demo-${i}`,
    title,
    path:
      kind === "native"
        ? `C:\\Jeux\\${title}\\${title}.exe`
        : `D:\\ROMs\\${title}.iso`,
    kind,
    emulator: kind === "emulated" ? DEMO_EMULATORS[i % 3].id : null,
    cover: DEMO_INFO[title]?.cover ?? null,
    hero: DEMO_INFO[title]?.hero ?? null,
    trailer: DEMO_INFO[title]?.trailer ?? null,
    description: DEMO_INFO[title]?.description ?? null,
    genres: DEMO_INFO[title]?.genres ?? [],
    rating: DEMO_INFO[title]?.rating ?? null,
    players,
    favorite,
    playtime_secs: [8422, 1300, 0, 30000, 5400, 7200, 18000, 950][i],
    last_played: i < 5 ? now - i * 86400 : null,
    added_at: now - (i + 1) * 86400 * 3,
  }));
}

let demoLibrary: LibraryData = {
  games: demoGames(),
  emulators: DEMO_EMULATORS,
  profiles: [
    { id: "p-slyker", name: "Slyker", avatar: 0, created_at: 0 },
    { id: "p-lea", name: "Léa", avatar: 3, created_at: 0 },
  ],
  last_profile_id: null,
  settings: { rawg_api_key: null, sound_enabled: true },
};

const DEMO_STORAGE = "homeconsole.library.v1";
if (!isTauri) {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE) ?? "null");
    if (
      saved &&
      Array.isArray(saved.games) &&
      Array.isArray(saved.profiles) &&
      Array.isArray(saved.emulators) &&
      saved.settings
    )
      demoLibrary = saved;
  } catch {
    /* Keep the initial library if browser storage is unavailable or corrupt. */
  }
}
async function demo<T>(fn: () => T, persist = true): Promise<T> {
  await new Promise((r) => setTimeout(r, 80));
  const previous = structuredClone(demoLibrary);
  const result = fn();
  try {
    if (persist)
      localStorage.setItem(DEMO_STORAGE, JSON.stringify(demoLibrary));
  } catch (error) {
    demoLibrary = previous;
    throw error;
  }
  return structuredClone(result);
}

export const api = {
  nativeGamepads: () => isTauri ? invoke<NativeGamepad[]>('get_native_gamepads') : Promise.resolve([]),
  getLibrary: () =>
    isTauri
      ? invoke<LibraryData>("get_library")
      : demo(() => demoLibrary, false),
  saveGame: (game: Game) =>
    isTauri
      ? invoke<void>("save_game", { game })
      : demo(() => {
          const idx = demoLibrary.games.findIndex((g) => g.id === game.id);
          if (idx >= 0) demoLibrary.games[idx] = game;
          else demoLibrary.games.push(game);
        }),
  removeGame: (id: string) =>
    isTauri
      ? invoke<void>("remove_game", { id })
      : demo(() => {
          demoLibrary.games = demoLibrary.games.filter((g) => g.id !== id);
        }),
  scanFolder: (_path: string) =>
    isTauri
      ? invoke<ScannedItem[]>("scan_folder", { path: _path })
      : demo<ScannedItem[]>(() => [], false),
  controllerDevices: () => invoke<NativeDevice[]>("controller_devices"),
  ledDevices: () => isTauri ? invoke<{path:string;name:string;transport?:string;rumble?:boolean}[]>("led_devices") : Promise.resolve([]),
  rumbleController: (path:string,pulse:{duration:number;strongMagnitude:number;weakMagnitude:number}) => invoke<void>("rumble_controller",{path,duration:Math.round(pulse.duration),strong:Math.round(Math.max(0,Math.min(1,pulse.strongMagnitude))*255),weak:Math.round(Math.max(0,Math.min(1,pulse.weakMagnitude))*255)}),
  setControllerLed: (path:string,rgb:number[]) => invoke<void>("set_controller_led",{path,rgb}),
  launchGame: (id: string) => invoke<void>("launch_game", { id }),
  stopGame: (id: string) => invoke<boolean>("stop_game", { id }),
  getRunning: () =>
    isTauri ? invoke<string[]>("get_running") : Promise.resolve([]),
  saveEmulator: (emulator: EmulatorProfile) =>
    isTauri
      ? invoke<void>("save_emulator", { emulator })
      : demo(() => {
          const idx = demoLibrary.emulators.findIndex(
            (e) => e.id === emulator.id,
          );
          if (idx >= 0) demoLibrary.emulators[idx] = emulator;
          else demoLibrary.emulators.push(emulator);
        }),
  pickFolder: () =>
    isTauri ? invoke<string | null>("pick_folder") : Promise.resolve(null),
  pickFile: (kind: "image" | "exe" | "any" = "any") =>
    isTauri
      ? invoke<string | null>("pick_file", { kind })
      : Promise.resolve(null),
  fetchGameInfo: (title: string, rawgKey: string | null = null) =>
    isTauri
      ? invoke<GameInfo>("fetch_game_info", { title, rawgKey })
      : demo(() => DEMO_INFO[title] ?? null, false),
  saveSettings: (rawgKey: string | null, soundEnabled?: boolean) =>
    isTauri
      ? invoke<void>("save_settings", { rawgKey, soundEnabled })
      : demo(() => {
          demoLibrary.settings.rawg_api_key = rawgKey;
          if (soundEnabled !== undefined)
            demoLibrary.settings.sound_enabled = soundEnabled;
        }),
  saveProfile: (profile: Profile) =>
    isTauri
      ? invoke<void>("save_profile", { profile })
      : demo(() => {
          const idx = demoLibrary.profiles.findIndex(
            (p) => p.id === profile.id,
          );
          if (idx >= 0) demoLibrary.profiles[idx] = profile;
          else demoLibrary.profiles.push(profile);
        }),
  removeProfile: (id: string) =>
    isTauri
      ? invoke<void>("remove_profile", { id })
      : demo(() => {
          demoLibrary.profiles = demoLibrary.profiles.filter(
            (p) => p.id !== id,
          );
          if (demoLibrary.last_profile_id === id)
            demoLibrary.last_profile_id = null;
        }),
  selectProfile: (id: string) =>
    isTauri
      ? invoke<void>("select_profile", { id })
      : demo(() => {
          demoLibrary.last_profile_id = id;
        }),
};

export function onGamepad(cb: (e: GamepadEvent) => void): Promise<UnlistenFn> {
  if (!isTauri) return Promise.resolve(() => {});
  return listen<GamepadEvent>("gamepad", (event) => cb(event.payload)).then(async unlisten => {
    try {
      const pads = await invoke<{id: number; name: string}[]>("get_native_gamepads");
      pads.forEach(p => cb({event_type: "connected", name: p.name, gamepad_id: p.id, pressed: false, value: 0}));
    } catch { /* An older backend may only supply events. */ }
    return unlisten;
  });
}

async function invoke<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const blocking = !["get_running", "get_library", "get_native_gamepads", "rumble_controller", "controller_devices", "set_controller_led"].includes(command);
  if (blocking) idle.pending++;
  try { return await tauriInvoke<T>(command, args); }
  finally { if (blocking) { idle.pending--; idle.last = Date.now(); } }
}
