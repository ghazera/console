// Everything that fits in a bag. Adding an item here is enough for it to exist:
// crafting, chests, saves and icons all read this table.
export type Slot = "body" | "head" | "back";
export type Swing = "chop" | "slash" | "smash" | "thrust";
export type Harm = "blunt" | "slash" | "pierce" | "shock";
export interface Weapon {
  damage: number;
  harm: Harm;
  /** Metres in front of the hero, and half-angle of the arc in radians. */
  reach: number;
  arc: number;
  swing: Swing;
  /** Seconds before the blow lands, and before the next one. */
  windup: number;
  recover: number;
  cost: number;
  push: number;
  /** Bite on trees and on rock; the number is also the tier it can cut. */
  chop?: number;
  mine?: number;
  two?: boolean;
}
export interface Meal {
  health: number;
  stamina: number;
  /** Seconds. */
  lasts: number;
  heal: number;
  /** Degrees it keeps inside, as long as it lasts. */
  hot?: number;
}
export interface Item {
  name: string;
  /** What it is for, in a few words. */
  note: string;
  stack: number;
  weapon?: Weapon;
  /** Uses before it breaks. Repairs are free at a bench. */
  wear?: number;
  bow?: { damage: number; speed: number; draw: number };
  arrow?: { damage: number; fire?: boolean };
  shield?: { block: number; parry: number };
  gear?: { slot: Slot; armour: number; warm: number; cool?: number; filter?: number; glide?: boolean; lamp?: boolean; air?: number; fins?: number };
  meal?: Meal;
  /** What using it does, besides food. */
  cure?: "bleed" | "poison" | "sprain";
  drink?: number;
  light?: boolean;
  build?: boolean;
  seed?: boolean;
  /** Set down in front of oneself, it becomes a vehicle. */
  rig?: "raft" | "cart" | "buggy" | "boat";
  fuel?: number;
  /** Turns into this over a fire, or in a furnace. */
  cooks?: { into: string; time: number };
  smelts?: { into: string; time: number };
  /** Kept for the story: never lost, never thrown away. */
  key?: boolean;
}
const raw = (name: string, note: string, more: Partial<Item> = {}): Item => ({ name, note, stack: 50, ...more });
const arm = (name: string, note: string, wear: number, weapon: Weapon, more: Partial<Item> = {}): Item => ({ name, note, stack: 1, wear, weapon, ...more });
const w = (damage: number, harm: Harm, reach: number, arc: number, swing: Swing, windup: number, recover: number, cost: number, push: number, more: Partial<Weapon> = {}): Weapon => ({ damage, harm, reach, arc, swing, windup, recover, cost, push, ...more });

export const ITEMS = {
  wood: raw("Bois", "Construire, brûler", { fuel: 40 }),
  stone: raw("Pierre", "Outils et fondations"),
  fiber: raw("Fibre", "Liens et tissus"),
  resin: raw("Résine", "Brûle longtemps", { fuel: 90 }),
  coal: raw("Charbon", "Nourrit les fours", { fuel: 120 }),
  scrap: raw("Ferraille", "À fondre", { smelts: { into: "ingot", time: 9 } }),
  ingot: raw("Lingot", "Métal propre"),
  wire: raw("Câble", "Conduit encore"),
  hide: raw("Cuir", "Tenues et lanières"),
  chitin: raw("Chitine", "Légère et dure"),
  glow: raw("Ramure", "Garde la lumière"),
  crystal: raw("Cristal", "Vibre dans la main"),
  heart: raw("Cœur de Fer", "Il bat encore", { stack: 1, key: true }),
  cell: raw("Cellule", "Réveille ce qui dort", { stack: 3, key: true }),
  peat: raw("Tourbe", "Brûle sous la pluie", { fuel: 200 }),
  verdigris: raw("Vert-de-gris", "À fondre avec du métal", { smelts: { into: "alloy", time: 14 } }),
  alloy: raw("Alliage", "Ne rouille plus"),
  bile: raw("Bile", "Ronge, puis soigne"),
  slag: raw("Laitier", "À fondre deux fois", { smelts: { into: "steel", time: 18 } }),
  steel: raw("Acier noir", "Boit la lumière"),
  cinder: raw("Braise", "Ne s’éteint pas", { fuel: 420 }),
  scale: raw("Écaille de fonte", "Froide au toucher"),
  gear: raw("Rouage", "Tourne encore, seul"),
  silk: raw("Fil pâle", "Ne casse pas"),
  spore: raw("Spore lente", "Elle pousse quand on ne regarde pas"),
  pearl: raw("Perle noire", "On s’y voit de dos"),
  gullet: raw("Gorge de la Mère", "Elle respire encore un peu", { stack: 1, key: true }),
  pulse: raw("Battement", "Toutes les quatre secondes", { stack: 1, key: true }),
  crown: raw("Couronne", "Trop petite", { stack: 1, key: true }),
  kelp: raw("Varech", "Long, solide, salé"),
  salt: raw("Sel", "Garde ce qu’on lui confie"),
  nacre: raw("Nacre", "Une couche par question"),
  veil: raw("Peau de raie", "Prend le vent, pas l’eau"),
  oil: raw("Huile de fond", "Brûle sans lumière", { fuel: 300 }),
  wool: raw("Laine", "Encore tiède"),
  ice: raw("Glace", "Il y a quelque chose dedans. Non."),
  cryogen: raw("Cryogène", "Plus froid que le froid"),
  circuit: raw("Circuit", "Une seule idée, bien rangée"),
  lens: raw("Cristallin", "On y voit les deux rives", { stack: 1, key: true }),
  zerocore: raw("Noyau", "Il ne fond pas. Il hésite", { stack: 1, key: true }),

  berry: raw("Baies", "Un peu d’élan", { stack: 20, meal: { health: 8, stamina: 26, lasts: 420, heal: 0.4 } }),
  cap: raw("Bolet", "Un peu de vie", { stack: 20, meal: { health: 16, stamina: 14, lasts: 420, heal: 0.5 } }),
  meat: raw("Viande crue", "À cuire", { stack: 20, cooks: { into: "steak", time: 22 } }),
  steak: raw("Viande grillée", "De la vie", { stack: 20, meal: { health: 38, stamina: 12, lasts: 780, heal: 1 } }),
  fish: raw("Argentule", "À cuire", { stack: 20, cooks: { into: "grilled", time: 16 } }),
  grilled: raw("Argentule grillée", "Du souffle", { stack: 20, meal: { health: 22, stamina: 30, lasts: 780, heal: 0.8 } }),
  bulb: raw("Rave-lune", "Se plante, se cuisine", { stack: 20, seed: true, meal: { health: 10, stamina: 18, lasts: 420, heal: 0.4 } }),
  soup: raw("Soupe de lune", "Du souffle, longtemps", { stack: 10, meal: { health: 26, stamina: 48, lasts: 1200, heal: 1.2 } }),
  stew: raw("Ragoût des Jardins", "Beaucoup de vie", { stack: 10, meal: { health: 62, stamina: 22, lasts: 1200, heal: 1.8 } }),
  broth: raw("Bouillon noir", "Le marais apprivoisé", { stack: 10, meal: { health: 52, stamina: 52, lasts: 1500, heal: 2 } }),
  pepper: raw("Braisette", "Réchauffe d’un coup", { stack: 20, seed: true, meal: { health: 14, stamina: 24, lasts: 420, heal: 0.5 } }),
  bloom: raw("Chair luisante", "Froide, un peu sucrée", { stack: 20, seed: true, meal: { health: 20, stamina: 20, lasts: 480, heal: 0.7 } }),
  roast: raw("Rôti du Creuset", "Beaucoup, beaucoup de vie", { stack: 10, meal: { health: 92, stamina: 34, lasts: 1500, heal: 2.4 } }),
  velvet: raw("Velours d’en bas", "Tout, longtemps", { stack: 10, meal: { health: 78, stamina: 78, lasts: 1800, heal: 2.8 } }),
  mussel: raw("Moules", "À cuire", { stack: 20, cooks: { into: "mussels", time: 14 } }),
  mussels: raw("Moules grillées", "Du souffle", { stack: 20, meal: { health: 34, stamina: 44, lasts: 900, heal: 1.2 } }),
  chowder: raw("Soupe de mer", "Du souffle, très longtemps", { stack: 10, meal: { health: 64, stamina: 96, lasts: 1800, heal: 2.4 } }),
  snowberry: raw("Airelle de neige", "Pique la langue", { stack: 20, seed: true, meal: { health: 22, stamina: 28, lasts: 480, heal: 0.7 } }),
  hotpot: raw("Marmite brûlante", "Tient chaud, longtemps", { stack: 10, meal: { health: 104, stamina: 52, lasts: 1800, heal: 2.8, hot: 13 } }),
  flask: raw("Gourde", "Se remplit à l’eau claire", { stack: 1, drink: 6 }),
  bandage: raw("Bandage", "Arrête le sang", { stack: 10, cure: "bleed" }),
  tonic: raw("Antidote", "Chasse le poison", { stack: 10, cure: "poison" }),
  splint: raw("Attelle", "Remet la cheville", { stack: 10, cure: "sprain" }),

  hammer: { name: "Marteau", note: "Construire", stack: 1, wear: 300, build: true },
  torch: arm("Torche", "Les bêtes n’aiment pas", 240, w(9, "blunt", 2, 0.7, "slash", 0.2, 0.32, 7, 1), { light: true }),
  club: arm("Massue", "Simple et franche", 130, w(15, "blunt", 2.1, 0.85, "smash", 0.26, 0.36, 10, 3)),
  axe: arm("Hache de pierre", "Abattre", 130, w(14, "slash", 2.1, 0.75, "chop", 0.28, 0.36, 10, 1.6, { chop: 1 })),
  pick: arm("Pic de pierre", "Miner", 130, w(12, "pierce", 2.2, 0.5, "smash", 0.32, 0.4, 11, 1.4, { mine: 1 })),
  spear: arm("Épieu", "Tient à distance", 130, w(17, "pierce", 3, 0.35, "thrust", 0.2, 0.34, 9, 1.6)),
  bow: { name: "Arc", note: "Viser puis relâcher", stack: 1, wear: 160, bow: { damage: 16, speed: 38, draw: 0.95 } },
  arrow: raw("Flèche", "Pointe de pierre", { stack: 60, arrow: { damage: 8 } }),
  emberarrow: raw("Flèche de braise", "Met le feu", { stack: 60, arrow: { damage: 10, fire: true } }),
  ironarrow: raw("Flèche ferrée", "Perce les plaques", { stack: 60, arrow: { damage: 18 } }),
  buckler: { name: "Rondache", note: "Parer renverse", stack: 1, wear: 180, shield: { block: 18, parry: 1.6 } },
  ironaxe: arm("Hache ferrée", "Abattre le bois dur", 320, w(27, "slash", 2.2, 0.8, "chop", 0.27, 0.34, 11, 2, { chop: 2 })),
  ironpick: arm("Pic ferré", "Entamer le métal", 320, w(22, "pierce", 2.3, 0.5, "smash", 0.3, 0.38, 12, 1.6, { mine: 2 })),
  sword: arm("Lame", "Vive, trois coups", 320, w(28, "slash", 2.4, 1, "slash", 0.19, 0.27, 9, 1.8)),
  mace: arm("Masse", "Fait plier les plaques", 320, w(32, "blunt", 2.2, 0.8, "smash", 0.3, 0.38, 13, 4)),
  pike: arm("Pique", "Loin et droit", 320, w(31, "pierce", 3.3, 0.35, "thrust", 0.2, 0.33, 10, 2)),
  recurve: { name: "Arc à ressort", note: "Tend vite, frappe loin", stack: 1, wear: 380, bow: { damage: 30, speed: 50, draw: 0.8 } },
  targe: { name: "Pavois ferré", note: "Encaisse", stack: 1, wear: 420, shield: { block: 34, parry: 1.8 } },
  maul: arm("Battant du Cerf", "Chaque coup sonne", 600, w(58, "blunt", 2.9, 1.05, "smash", 0.46, 0.5, 20, 8, { two: true })),
  arcblade: arm("Lame d’arc", "La foudre au poing", 600, w(43, "shock", 2.6, 1.05, "slash", 0.17, 0.26, 10, 2.4)),
  alloypick: arm("Pic d’alliage", "Rien ne lui résiste", 700, w(34, "pierce", 2.3, 0.55, "smash", 0.27, 0.34, 11, 2, { mine: 3, chop: 2 })),

  blacksword: arm("Lame noire", "Silencieuse", 700, w(54, "slash", 2.5, 1, "slash", 0.18, 0.26, 10, 2)),
  blackpike: arm("Pique noire", "Loin, sans bruit", 700, w(58, "pierce", 3.4, 0.35, "thrust", 0.19, 0.32, 11, 2.4)),
  stinger: arm("Dard de la Mère", "Elle ne le reconnaît pas", 800, w(63, "pierce", 2.9, 0.5, "thrust", 0.17, 0.28, 10, 2)),
  cleaver: arm("Fendoir du Titan", "Il faut deux mains et une raison", 900, w(94, "blunt", 3.1, 1.15, "smash", 0.52, 0.55, 24, 10, { two: true, mine: 3 })),
  harpoon: arm("Harpon", "Va plus loin que le bras", 800, w(68, "pierce", 3.7, 0.36, "thrust", 0.19, 0.32, 11, 3)),
  leviafang: arm("Croc du Léviathan", "Plus lourd dans l’eau que dehors", 1000, w(88, "slash", 2.8, 1.05, "slash", 0.2, 0.28, 12, 3)),
  frostaxe: arm("Hache du Colosse", "Ce qu’elle touche ralentit", 1000, w(112, "slash", 3, 1.1, "chop", 0.42, 0.48, 21, 7, { two: true, chop: 3, mine: 3 })),
  nailer: { name: "Cloueur", note: "Tire vite", stack: 1, wear: 700, bow: { damage: 44, speed: 66, draw: 0.42 } },
  nail: raw("Clous d’acier", "Traversent", { stack: 90, arrow: { damage: 24 } }),
  tether: raw("Longe", "Suivre, ne plus suivre", { stack: 1 }),
  raftkit: raw("Radeau", "Poser au bord de l’eau", { stack: 1, rig: "raft" }),
  cartkit: raw("Chariot", "Se tire, se remplit", { stack: 1, rig: "cart" }),
  buggykit: raw("Buggy", "Deux places. Se recharge", { stack: 1, rig: "buggy" }),

  boatkit: raw("Voilier", "Poser sur l’eau. Deux places, du vent", { stack: 1, rig: "boat" }),

  hidesuit: { name: "Tenue de cuir", note: "Chaude", stack: 1, wear: 400, gear: { slot: "body", armour: 7, warm: 10 } },
  hood: { name: "Capuche", note: "Garde la chaleur", stack: 1, wear: 300, gear: { slot: "head", armour: 2, warm: 5 } },
  ironsuit: { name: "Plastron ferré", note: "Lourd et sûr", stack: 1, wear: 700, gear: { slot: "body", armour: 17, warm: 5 } },
  helm: { name: "Heaume ferré", note: "Lourd et sûr", stack: 1, wear: 600, gear: { slot: "head", armour: 6, warm: 3 } },
  mask: { name: "Masque filtrant", note: "Respirer au marais", stack: 1, wear: 500, gear: { slot: "head", armour: 3, warm: 2, filter: 0.85 } },
  sealsuit: { name: "Tenue étanche", note: "Rien ne passe", stack: 1, wear: 900, gear: { slot: "body", armour: 21, warm: 9, filter: 0.35 } },
  ashsuit: { name: "Tenue de fondeur", note: "Garde au frais", stack: 1, wear: 1000, gear: { slot: "body", armour: 26, warm: 4, cool: 15 } },
  ashhood: { name: "Cagoule de fondeur", note: "Garde au frais", stack: 1, wear: 800, gear: { slot: "head", armour: 8, warm: 2, cool: 7 } },
  silksuit: { name: "Tenue de fil", note: "Chaude, légère", stack: 1, wear: 1000, gear: { slot: "body", armour: 28, warm: 17, filter: 0.35 } },
  lamphelm: { name: "Casque-lampe", note: "Voir sans les mains", stack: 1, wear: 900, gear: { slot: "head", armour: 9, warm: 5, filter: 0.6, lamp: true } },
  divesuit: { name: "Tenue de plongée", note: "Nager vite", stack: 1, wear: 1000, gear: { slot: "body", armour: 30, warm: 12, fins: 1.45 } },
  bellhelm: { name: "Casque à cloche", note: "Emporter de l’air", stack: 1, wear: 900, gear: { slot: "head", armour: 10, warm: 4, air: 3 } },
  rebreather: { name: "Recycleur", note: "Respirer en bas", stack: 1, wear: 1200, gear: { slot: "head", armour: 13, warm: 7, air: 40, filter: 0.7, lamp: true } },
  woolsuit: { name: "Tenue de laine", note: "Très chaude", stack: 1, wear: 1000, gear: { slot: "body", armour: 29, warm: 31 } },
  woolhood: { name: "Bonnet de laine", note: "Très chaud", stack: 1, wear: 800, gear: { slot: "head", armour: 8, warm: 13 } },
  thermsuit: { name: "Tenue thermique", note: "Le froid ne la voit pas", stack: 1, wear: 1400, gear: { slot: "body", armour: 40, warm: 42, cool: 10 } },
  glider: { name: "Planeur", note: "Sauter, puis maintenir", stack: 1, gear: { slot: "back", armour: 0, warm: 0, glide: true } },
} satisfies Record<string, Item>;
export type ItemId = keyof typeof ITEMS;
export const item = (id: ItemId): Item => ITEMS[id];
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
export const isItem = (id: unknown): id is ItemId => typeof id === "string" && Object.hasOwn(ITEMS, id);
