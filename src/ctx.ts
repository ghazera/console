import type { EmulatorProfile, Game, Profile, Settings } from "./types";
import type { PadKind } from "./useConsoleInput";

export type ExtraPage="explore"|"me"|"activity"|"apps"|"collections"|"awards"|"inbox"|"style"|"storage"|"system"|"search"|"random";
export type Page = ExtraPage | "home" | "library" | "add" | "settings" | "detail";

export interface AppCtx {
  games: Game[];
  emulators: EmulatorProfile[];
  profiles: Profile[];
  currentProfile: Profile | null;
  settings: Settings;
  running: Set<string>;
  gamepads: { id: number; name: string; standard?: boolean }[];
  padKind: PadKind;
  page: Page;
  detailId: string | null;
  setPage: (p: Page, source?: "steam") => void;
  returnToGame: (id:string)=>void;
  focusGame: string | null;
  clearFocusGame: ()=>void;
  openGame: (id: string) => void;
  goHome: () => void;
  /** Retourne à la page d'origine d'une fiche (bibliothèque ou accueil). */
  backFromDetail: () => void;
  refresh: () => Promise<void>;
  saveGame: (g: Game) => Promise<void>;
  removeGame: (id: string) => Promise<void>;
  saveSettings: (
    rawgKey: string | null,
    soundEnabled?: boolean,
  ) => Promise<void>;
  saveProfile: (p: Profile) => Promise<void>;
  removeProfile: (id: string) => Promise<void>;
  selectProfile: (id: string) => Promise<void>;
  openProfileSelect: () => void;
}
