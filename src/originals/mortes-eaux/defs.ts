import type { PlaceId, Plan, RoomKind } from "./hotel";

export type ItemKind =
  | "watch" | "cutlery" | "bell" | "perfume" | "statuette" | "alarm" | "camera" | "shell" | "musicbox" | "necklace"
  | "candelabra" | "phonograph" | "painting" | "radio" | "vase" | "sextant" | "dentures" | "doll" | "waxhead"
  | "safe" | "clock" | "mermaid" | "telegraph" | "wheelchair" | "horse" | "pearl" | "key" | "helmet";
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
  /** Found there above all, rarely elsewhere. */
  home?: PlaceId;
  /** On wheels: one diver is enough, but it squeaks. */
  rolls?: boolean;
}
export const ITEMS: Record<ItemKind, ItemDef> = {
  watch: { value: 35, bulk: 1, odds: [3, 2], rooms: ["bedroom", "suite", "cabin", "dressing"] },
  cutlery: { value: 28, bulk: 1, odds: [4, 1], rooms: ["kitchen", "dining", "galley", "mess"] },
  bell: { value: 30, bulk: 1, noisy: true, odds: [2, 1], rooms: ["lobby", "corridor", "bridge"] },
  perfume: { value: 22, bulk: 1, odds: [4, 1], rooms: ["bathroom", "bedroom", "spa", "dressing"] },
  statuette: { value: 45, bulk: 2, odds: [2, 3] },
  alarm: { value: 26, bulk: 1, noisy: true, odds: [3, 1], rooms: ["bedroom", "ward", "berths"] },
  camera: { value: 40, bulk: 1, odds: [2, 2], rooms: ["storage", "suite", "bridge", "waxworks"] },
  shell: { value: 34, bulk: 1, odds: [1, 4], rooms: ["spa", "ballroom", "hold", "midway"] },
  musicbox: { value: 60, bulk: 1, noisy: true, odds: [1, 2], rooms: ["music", "suite", "ward", "train"] },
  necklace: { value: 70, bulk: 1, odds: [0.4, 2], rooms: ["suite", "ballroom", "cabin", "waxworks"] },
  candelabra: { value: 55, bulk: 2, odds: [1, 2], rooms: ["dining", "ballroom", "library", "office", "mess"] },
  phonograph: { value: 75, bulk: 3, odds: [0.5, 1.6], rooms: ["music", "library", "office", "train"] },
  painting: { value: 65, bulk: 3, odds: [0.8, 1.4], rooms: ["library", "suite", "office", "waxworks"] },
  radio: { value: 50, bulk: 2, odds: [1.2, 1.4], rooms: ["storage", "laundry", "boiler", "bridge", "engine", "backstage"] },
  vase: { value: 48, bulk: 2, fragile: true, odds: [1.5, 1.5], rooms: ["dining", "suite", "pharmacy", "midway"] },
  sextant: { value: 62, bulk: 1, odds: [1.6, 2], rooms: ["bridge", "cabin", "hold"], home: "liner" },
  dentures: { value: 38, bulk: 1, odds: [2.4, 1.6], rooms: ["ward", "pharmacy", "theatre"], home: "clinic" },
  doll: { value: 46, bulk: 1, noisy: true, odds: [2, 2], rooms: ["midway", "backstage", "ward"], home: "fair" },
  waxhead: { value: 72, bulk: 2, odds: [1.4, 2.4], rooms: ["waxworks", "train", "dressing"], home: "fair" },
  safe: { value: 180, bulk: 9, heavy: true, odds: [0, 0] },
  clock: { value: 200, bulk: 9, heavy: true, odds: [0, 0] },
  mermaid: { value: 240, bulk: 9, heavy: true, odds: [0, 0] },
  telegraph: { value: 190, bulk: 9, heavy: true, odds: [0, 0] },
  wheelchair: { value: 150, bulk: 9, heavy: true, rolls: true, odds: [0, 0] },
  horse: { value: 230, bulk: 9, heavy: true, odds: [0, 0] },
  pearl: { value: 500, bulk: 9, heavy: true, odds: [0, 0] },
  key: { value: 0, bulk: 0, odds: [0, 0] },
  helmet: { value: 0, bulk: 1, odds: [0, 0] },
};
export const NAMES: Record<ItemKind, string> = {
  watch: "Montre", cutlery: "Argenterie", bell: "Sonnette", perfume: "Parfum", statuette: "Statuette", alarm: "Réveil", camera: "Appareil photo", shell: "Conque", musicbox: "Boîte à musique",
  necklace: "Collier", candelabra: "Chandelier", phonograph: "Phonographe", painting: "Tableau", radio: "Radio", vase: "Vase", sextant: "Sextant", dentures: "Dentier en or", doll: "Poupée", waxhead: "Tête de cire", telegraph: "Télégraphe", wheelchair: "Fauteuil roulant", horse: "Cheval de bois", safe: "Coffre-fort", clock: "Horloge", mermaid: "Sirène d’or", pearl: "Perle noire", key: "Clé", helmet: "Casque",
};
export const LOOT = (Object.keys(ITEMS) as ItemKind[]).filter((k) => ITEMS[k].odds[0] + ITEMS[k].odds[1] > 0);

export type MonsterKind = "listener" | "bellboy" | "double" | "eel" | "bride" | "arms" | "watcher" | "mask" | "crab";

/** Where the boat can go. */
export interface Place {
  id: PlaceId;
  name: string;
  /** One line under the name. */
  line: string;
  /** Coins for the trip. */
  fare: number;
  /** What everything there is worth, compared with the hotel. */
  worth: number;
  /** How much more the quota asks for there. */
  toll: number;
  /** 1..3, shown as skulls. */
  risk: number;
  natives: MonsterKind[];
  heavy: ItemKind[];
}
export const PLACES: Place[] = [
  { id: "hotel", name: "Mortes-Eaux", line: "L’hôtel.", fare: 0, worth: 1, toll: 1, risk: 1, natives: ["listener", "bellboy", "double"], heavy: ["safe", "clock", "mermaid"] },
  { id: "liner", name: "Le Sirénia", line: "Paquebot. Coupé en deux.", fare: 0, worth: 1.15, toll: 1.4, risk: 2, natives: ["arms", "bride"], heavy: ["telegraph", "safe", "mermaid"] },
  { id: "clinic", name: "Saint-Elme", line: "Sanatorium. Personne n’est guéri.", fare: 40, worth: 1.4, toll: 1.2, risk: 3, natives: ["watcher", "bride"], heavy: ["wheelchair", "safe", "clock"] },
  { id: "fair", name: "Luna-Marée", line: "Fête foraine. Toujours ouverte.", fare: 70, worth: 1.6, toll: 1.5, risk: 3, natives: ["mask", "crab"], heavy: ["horse", "mermaid", "horse"] },
];
export const placeOf = (id: PlaceId) => PLACES.find((p) => p.id === id)!;

/** What the sky holds that night. Harder conditions pay better. */
export type Weather = "calm" | "spring" | "fog" | "swarm" | "dark";
export const WEATHERS: Record<Weather, { name: string; bonus: number }> = {
  calm: { name: "Mer calme", bonus: 0 },
  spring: { name: "Grande marée", bonus: 0.2 },
  fog: { name: "Brume", bonus: 0.15 },
  swarm: { name: "Méduses", bonus: 0.1 },
  dark: { name: "Nuit noire", bonus: 0.2 },
};
/** The same all evening long, so that the chart can be read before leaving. */
export function weatherOf(night: number, place: PlaceId): Weather {
  if (night < 2 || (night === STORY && place === "hotel")) return "calm";
  const k = PLACES.findIndex((p) => p.id === place), s = Math.sin(night * 12.9898 + k * 78.233) * 43758.5453, roll = s - Math.floor(s);
  return roll < 0.4 ? "calm" : roll < 0.55 ? "spring" : roll < 0.7 ? "fog" : roll < 0.85 ? "swarm" : "dark";
}

export interface Night {
  plan: Plan;
  /** Seconds before the boat leaves. */
  length: number;
  quota: number;
  loot: number;
  heavy: ItemKind[];
  /** Waking times, as a share of the night. Some come in numbers. */
  monsters: { kind: MonsterKind; at: number; count?: number }[];
  jellyfish: number;
  /** 0..1, makes everything faster and more stubborn. */
  menace: number;
  pearl?: boolean;
  weather: Weather;
  /** Multiplies what the finds are worth. */
  worth: number;
}
type Base = Omit<Night, "weather" | "worth">;
const NIGHTS: Base[] = [
  { plan: { cols: 12, verticals: 2, lowBlocks: 1, locked: 1 }, length: 340, quota: 220, loot: 16, heavy: ["safe"], monsters: [{ kind: "listener", at: 0.16 }], jellyfish: 2, menace: 0 },
  { plan: { cols: 14, verticals: 2, lowBlocks: 1, locked: 1 }, length: 370, quota: 340, loot: 19, heavy: ["clock"], monsters: [{ kind: "bellboy", at: 0.12 }, { kind: "listener", at: 0.42 }], jellyfish: 4, menace: 0.12 },
  { plan: { cols: 15, verticals: 2, lowBlocks: 2, locked: 2 }, length: 410, quota: 430, loot: 23, heavy: ["safe", "mermaid"], monsters: [{ kind: "double", at: 0.12 }, { kind: "eel", at: 0.4 }, { kind: "listener", at: 0.3 }], jellyfish: 5, menace: 0.25 },
  { plan: { cols: 17, verticals: 3, lowBlocks: 2, locked: 2 }, length: 440, quota: 570, loot: 27, heavy: ["mermaid", "clock"], monsters: [{ kind: "listener", at: 0.1 }, { kind: "bellboy", at: 0.25 }, { kind: "eel", at: 0.4 }, { kind: "double", at: 0.5 }], jellyfish: 6, menace: 0.45 },
  { plan: { cols: 18, verticals: 3, lowBlocks: 2, locked: 3 }, length: 460, quota: 440, loot: 24, heavy: ["safe"], monsters: [{ kind: "bellboy", at: 0.1 }, { kind: "listener", at: 0.2 }, { kind: "eel", at: 0.38 }, { kind: "double", at: 0.45 }], jellyfish: 7, menace: 0.6, pearl: true },
];
export const STORY = NIGHTS.length;
/** Who lives elsewhere, from the first night to the last. */
function roster(place: PlaceId, n: number): Night["monsters"] {
  const late = Math.min(n, STORY), at = (kind: MonsterKind, when: number, count = 1) => ({ kind, at: when, count });
  if (place === "liner") return [
    at("arms", 0, 3 + late), at("bride", late > 1 ? 0.12 : 0.25), ...(late > 2 ? [at("eel", 0.36), at("listener", 0.42)] : []), ...(late > 4 ? [at("double", 0.5)] : []),
  ];
  if (place === "clinic") return [
    at("watcher", 0.05), ...(late > 1 ? [at("bride", 0.22)] : []), ...(late > 2 ? [at("arms", 0, late), at("eel", 0.42)] : []), ...(late > 3 ? [at("bellboy", 0.35)] : []), ...(late > 4 ? [at("listener", 0.4)] : []),
  ];
  return [
    at("crab", 0.02, 2 + Math.min(3, late)), at("mask", 0.08), ...(late > 2 ? [at("double", 0.3), at("arms", 0, late)] : []), ...(late > 3 ? [at("listener", 0.32), at("eel", 0.4)] : []),
  ];
}
/** Nights 1..5 tell the story; after that the sea keeps coming back. */
export type Tide = 0 | 1 | 2;
export const TIDES = ["Douce", "Normale", "Cruelle"];
export function nightAt(n: number, players: number, tide: Tide = 1, place: PlaceId = "hotel", weather: Weather = "calm"): Night {
  const base = NIGHTS[Math.min(n, STORY) - 1], beyond = Math.max(0, n - STORY), where = placeOf(place);
  const night: Night = {
    ...(beyond ? { ...NIGHTS[3], quota: 580 + beyond * 40, loot: 28 + Math.min(8, beyond), length: 450 - Math.min(60, beyond * 6), menace: Math.min(1.2, 0.5 + beyond * 0.07), jellyfish: 6 + Math.min(4, beyond) } : base),
    weather, worth: where.worth * (1 + WEATHERS[weather].bonus),
  };
  night.plan = { ...night.plan, place };
  if (place !== "hotel") {
    night.monsters = roster(place, n);
    night.quota *= where.toll;
    night.heavy = night.heavy.map((_, i) => where.heavy[i % where.heavy.length]);
  }
  if (weather === "spring") night.length *= 0.86;
  if (weather === "swarm") night.jellyfish = Math.round(night.jellyfish * 2.2) + 2;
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
  bride: { name: "La Mariée", rule: "Ne la regardez pas pleurer." },
  arms: { name: "Les Bras", rule: "Au plafond. Passez dessous, baissés." },
  watcher: { name: "Le Veilleur", rule: "Il ne voit que la lumière. Éteignez." },
  mask: { name: "Grosse-Tête", rule: "Il suit le plus riche. Payez-le." },
  crab: { name: "Les Petits", rule: "Ils volent ce qui traîne." },
  pearl: { name: "La Perle noire", rule: "Portez-la à deux. La mer se fâchera." },
};
/** Who could be met tonight, the pearl included. */
export const residentsAt = (night: Night): (MonsterKind | "pearl")[] => [...new Set(night.monsters.map((m) => m.kind)), ...(night.pearl ? ["pearl" as const] : [])];

export type Upgrade = "battery" | "soles" | "bag" | "air" | "flares" | "sonar" | "kit" | "lens" | "fins" | "sled" | "charm";
export type Fancy = "garland" | "figurehead" | "cat";
export type Tool = "flare" | "monkey" | "serum" | "pass";
/** Tools bought one by one; flares come with the boat. */
export type Ware = Exclude<Tool, "flare">;
export const TOOLS: Record<Tool, string> = { flare: "Fusée", monkey: "Singe à cymbales", serum: "Sérum", pass: "Passe-partout" };
export interface Good<Id extends string> {
  id: Id;
  name: string;
  price: number;
  gain: string;
}
export const UPGRADES: Good<Upgrade>[] = [
  { id: "bag", name: "Grand sac", price: 120, gain: "4 → 6 places" },
  { id: "battery", name: "Longue pile", price: 80, gain: "Lampe ×1,7" },
  { id: "lens", name: "Lentille de phare", price: 90, gain: "Lampe plus large" },
  { id: "soles", name: "Semelles de feutre", price: 110, gain: "Pas plus discrets" },
  { id: "fins", name: "Palmes", price: 75, gain: "Nage ×1,5" },
  { id: "flares", name: "Fusées", price: 90, gain: "+2 par nuit" },
  { id: "air", name: "Bouteille d'air", price: 70, gain: "20 → 45 s" },
  { id: "sled", name: "Diable", price: 100, gain: "Pièces lourdes plus vite" },
  { id: "sonar", name: "Sonar", price: 130, gain: "L'appel révèle les trésors" },
  { id: "kit", name: "Trousse", price: 100, gain: "Relever 2× plus vite" },
  { id: "charm", name: "Œil porte-bonheur", price: 180, gain: "Repousse une prise par nuit" },
];
export const WARES: Good<Ware>[] = [
  { id: "monkey", name: "Singe à cymbales", price: 30, gain: "Attire ce qui écoute" },
  { id: "serum", name: "Sérum", price: 35, gain: "15 s sans fatigue ni noyade" },
  { id: "pass", name: "Passe-partout", price: 45, gain: "Ouvre une serrure" },
];
export const FANCIES: Good<Fancy>[] = [
  { id: "garland", name: "Guirlande", price: 40, gain: "Pour le bateau" },
  { id: "figurehead", name: "Figure de proue", price: 60, gain: "Pour le bateau" },
  { id: "cat", name: "Moussaillon", price: 90, gain: "Il sent quand on vous suit" },
];
/** How many of each ware the boat can hold. */
export const HOLD = 4;
