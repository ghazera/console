export type DirectSeat = { player: number; path: string; model: string };

export type GameKind = 'native' | 'emulated';
export interface NativeGamepad {
  vendor?:number | null;
  product?:number | null;
  id:number;
  name:string;
  is_connected:boolean;
  power?: {state:'unknown'|'wired'|'charging'|'discharging'|'charged'; percent?:number};
}

export interface GameInput {mode:"inherit"|"direct"|"virtual"; buttons?:number[] | null}

export interface EmulatorLayout {system: "gc" | "wii" | "ds"; buttons: Record<string,string>}

export interface Game {
  emulator_layouts?: Record<string,EmulatorLayout>;
  emulation?: {core?: string | null; fullscreen: boolean} | null;
  controller?: GameInput | null;
  id: string;
  title: string;
  path: string;
  kind: GameKind;
  emulator: string | null;
  cover: string | null;
  hero: string | null;
  trailer: string | null;
  description: string | null;
  genres: string[];
  rating: number | null;
  players: number;
  favorite: boolean;
  playtime_secs: number;
  last_played: number | null;
  added_at: number;
}

export interface EmulatorProfile {
  id: string;
  name: string;
  exe_path: string;
  args: string;
  extensions: string[];
}

export interface LibraryData {
  games: Game[];
  emulators: EmulatorProfile[];
  profiles: Profile[];
  last_profile_id: string | null;
  settings: Settings;
}

export interface ScannedItem {
  path: string;
  name: string;
  suggested_kind: GameKind;
  suggested_emulator: string | null;
}

export interface GamepadEvent {
  event_type: 'button' | 'axis' | 'connected' | 'disconnected';
  name: string;
  value: number;
  pressed: boolean;
  gamepad_id: number;
}

export interface GameInfo {
  description: string | null;
  cover: string | null;
  hero: string | null;
  trailer: string | null;
  rating: number | null;
  released: string | null;
  genres: string[];
}

export interface Profile {
  id: string;
  name: string;
  avatar: number;
  created_at: number;
}

export interface Settings {
  rawg_api_key: string | null;
  sound_enabled: boolean;
}

export interface LaunchCheck {title:string;ok:boolean;detail:string}
