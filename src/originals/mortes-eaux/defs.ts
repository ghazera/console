import type { Plan, RoomKind } from "./hotel";

export type ItemKind =
  | "watch" | "cutlery" | "bell" | "perfume" | "statuette" | "alarm" | "camera" | "shell" | "musicbox" | "necklace"
  | "candelabra" | "phonograph" | "painting" | "radio" | "vase" | "safe" | "clock" | "mermaid" | "pearl" | "key" | "helmet";
export interface ItemDef {
  value: number;
  /** Room taken in the bag; heavy pieces are dragged instead. */
  bulk: number;
  heavy?: boolean;
  /** Rings when you run with it, and for a while once dropped. */
  noisy?: boolean;
  /** Loses value when dropped or when its carrier is hit. */
  fragile?: boolean;
  /** Relative odds on the upper and lower levels. */
  odds: [number, number];
  rooms?: RoomKind[];
}
export const ITEMS: Record<ItemKind, ItemDef> = {
  watch: { value: 35, bulk: 1, odds: [3, 2], rooms: ["bedroom", "suite"] },
  cutlery: { value: 28, bulk: 1, odds: [4, 1], rooms: ["kitchen", "dining"] },
  bell: { value: 30, bulk: 1, noisy: true, odds: [2, 1], rooms: ["lobby", "corridor"] },
  perfume: { value: 22, bulk: 1, odds: [4, 1], rooms: ["bathroom", "bedroom", "spa"] },
  statuette: { value: 45, bulk: 2, odds: [2, 3] },
  alarm: { value: 26, bulk: 1, noisy: true, odds: [3, 1], rooms: ["bedroom"] },
  camera: { value: 40, bulk: 1, odds: [2, 2], rooms: ["storage", "suite"] },
  shell: { value: 34, bulk: 1, odds: [1, 4], rooms: ["spa", "ballroom"] },
  musicbox: { value: 60, bulk: 1, noisy: true, odds: [1, 2], rooms: ["music", "suite"] },
  necklace: { value: 70, bulk: 1, odds: [0.4, 2], rooms: ["suite", "ballroom"] },
  candelabra: { value: 55, bulk: 2, odds: [1, 2], rooms: ["dining", "ballroom", "library"] },
  phonograph: { value: 75, bulk: 3, odds: [0.5, 1.6], rooms: ["music", "library"] },
  painting: { value: 65, bulk: 3, odds: [0.8, 1.4], rooms: ["library", "suite"] },
  radio: { value: 50, bulk: 2, odds: [1.2, 1.4], rooms: ["storage", "laundry", "boiler"] },
  vase: { value: 48, bulk: 2, fragile: true, odds: [1.5, 1.5], rooms: ["dining", "suite"] },
  safe: { value: 180, bulk: 9, heavy: true, odds: [0, 0] },
  clock: { value: 200, bulk: 9, heavy: true, odds: [0, 0] },
  mermaid: { value: 240, bulk: 9, heavy: true, odds: [0, 0] },
  pearl: { value: 500, bulk: 9, heavy: true, odds: [0, 0] },
  key: { value: 0, bulk: 0, odds: [0, 0] },
  helmet: { value: 0, bulk: 1, odds: [0, 0] },
};
export const NAMES: Record<ItemKind, string> = {
  watch: "Montre", cutlery: "Argenterie", bell: "Sonnette", perfume: "Parfum", statuette: "Statuette", alarm: "Réveil", camera: "Appareil photo", shell: "Conque", musicbox: "Boîte à musique",
  necklace: "Collier", candelabra: "Chandelier", phonograph: "Phonographe", painting: "Tableau", radio: "Radio", vase: "Vase", safe: "Coffre-fort", clock: "Horloge", mermaid: "Sirène d’or", pearl: "Perle noire", key: "Clé", helmet: "Casque",
};
export const LOOT = (Object.keys(ITEMS) as ItemKind[]).filter((k) => ITEMS[k].odds[0] + ITEMS[k].odds[1] > 0);

export type MonsterKind = "listener" | "bellboy" | "double" | "eel";
export interface Night {
  plan: Plan;
  /** Seconds before the boat leaves. */
  length: number;
  quota: number;
  loot: number;
  heavy: ItemKind[];
  /** Waking times, as a share of the night. */
  monsters: { kind: MonsterKind; at: number }[];
  jellyfish: number;
  /** 0..1, makes everything faster and more stubborn. */
  menace: number;
  pearl?: boolean;
}
const NIGHTS: Night[] = [
  { plan: { cols: 12, verticals: 2, lowBlocks: 1, locked: 1 }, length: 340, quota: 220, loot: 16, heavy: ["safe"], monsters: [{ kind: "listener", at: 0.16 }], jellyfish: 2, menace: 0 },
  { plan: { cols: 14, verticals: 2, lowBlocks: 1, locked: 1 }, length: 370, quota: 340, loot: 19, heavy: ["clock"], monsters: [{ kind: "bellboy", at: 0.12 }, { kind: "listener", at: 0.42 }], jellyfish: 4, menace: 0.12 },
  { plan: { cols: 15, verticals: 2, lowBlocks: 2, locked: 2 }, length: 410, quota: 430, loot: 23, heavy: ["safe", "mermaid"], monsters: [{ kind: "double", at: 0.12 }, { kind: "eel", at: 0.4 }, { kind: "listener", at: 0.3 }], jellyfish: 5, menace: 0.25 },
  { plan: { cols: 17, verticals: 3, lowBlocks: 2, locked: 2 }, length: 440, quota: 600, loot: 27, heavy: ["mermaid", "clock"], monsters: [{ kind: "listener", at: 0.1 }, { kind: "bellboy", at: 0.25 }, { kind: "eel", at: 0.4 }, { kind: "double", at: 0.5 }], jellyfish: 6, menace: 0.45 },
  { plan: { cols: 18, verticals: 3, lowBlocks: 2, locked: 3 }, length: 460, quota: 440, loot: 24, heavy: ["safe"], monsters: [{ kind: "bellboy", at: 0.1 }, { kind: "listener", at: 0.2 }, { kind: "eel", at: 0.38 }, { kind: "double", at: 0.45 }], jellyfish: 7, menace: 0.6, pearl: true },
];
export const STORY = NIGHTS.length;
/** Nights 1..5 tell the story; after that the hotel keeps coming back. */
export type Tide = 0 | 1 | 2;
export const TIDES = ["Douce", "Normale", "Cruelle"];
export function nightAt(n: number, players: number, tide: Tide = 1): Night {
  const base = NIGHTS[Math.min(n, STORY) - 1], beyond = Math.max(0, n - STORY);
  const night: Night = beyond ? { ...NIGHTS[3], quota: 580 + beyond * 40, loot: 28 + Math.min(8, beyond), length: 450 - Math.min(60, beyond * 6), menace: Math.min(1.2, 0.5 + beyond * 0.07), jellyfish: 6 + Math.min(4, beyond) } : { ...base };
  if (players === 1) {
    // Alone, half the hands and nobody to help: the pearl itself is the quota.
    night.quota = Math.round((night.quota * (night.pearl ? 1 : 0.6)) / 10) * 10;
    night.length *= 1.08;
    night.menace *= 0.7;
  }
  night.length *= [1.22, 1, 0.92][tide];
  night.menace = Math.max(0, night.menace + [-0.25, 0, 0.25][tide]);
  night.quota = Math.round((night.quota * [0.75, 1, 1.15][tide]) / 10) * 10;
  return night;
}
/** One line each: enough to survive, not enough to feel safe. */
export const RESIDENTS: Record<MonsterKind | "pearl", { name: string; rule: string }> = {
  listener: { name: "L’Écouteur", rule: "Il entend tout. Baissez-vous." },
  bellboy: { name: "Le Groom", rule: "Ne le quittez jamais des yeux." },
  double: { name: "Le Double", rule: "Il siffle à l’envers. La lumière le brûle." },
  eel: { name: "L’Anguille", rule: "Dans l’eau, ne courez pas." },
  pearl: { name: "La Perle noire", rule: "Portez-la à deux. La mer se fâchera." },
};
/** Who is met for the first time on a given night. */
export const arrivals = (n: number): (MonsterKind | "pearl")[] => (n === 1 ? ["listener"] : n === 2 ? ["bellboy"] : n === 3 ? ["double", "eel"] : n === 5 ? ["pearl"] : []);

export type Upgrade = "battery" | "soles" | "bag" | "air" | "flares" | "sonar" | "kit";
export const UPGRADES: { id: Upgrade; name: string; price: number; gain: string }[] = [
  { id: "bag", name: "Grand sac", price: 120, gain: "4 → 6 places" },
  { id: "battery", name: "Longue pile", price: 80, gain: "Lampe ×1,7" },
  { id: "soles", name: "Semelles de feutre", price: 110, gain: "Pas plus discrets" },
  { id: "flares", name: "Fusées", price: 90, gain: "+2 par nuit" },
  { id: "air", name: "Bouteille d'air", price: 70, gain: "20 → 45 s" },
  { id: "sonar", name: "Sonar", price: 130, gain: "L'appel révèle les trésors" },
  { id: "kit", name: "Trousse", price: 100, gain: "Relever 2× plus vite" },
];
