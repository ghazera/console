import type { Harm, ItemId } from "./items";

export type Species = "ramelin" | "ferlou" | "boutoir" | "carabe" | "rivet" | "lucarne" | "semeur" | "argentule" | "gobeur" | "rouillard" | "voile" | "avaloir"
  | "braisier" | "escarbille" | "convoyeur" | "vigie" | "fondeur" | "lanterne" | "fileuse" | "chuchoteur" | "ombelle" | "aveugle"
  | "raie" | "bernard" | "murene" | "virgule" | "corne" | "scaphandre" | "grandlaine" | "blanchard" | "fendeur" | "frigoriste" | "flocon";
export type Temper = "shy" | "calm" | "territorial" | "hunter" | "guard" | "rooted";
export interface Move {
  /** Metres at which it is started, and at which it still touches. */
  from: number;
  reach: number;
  arc: number;
  damage: number;
  harm: Harm;
  windup: number;
  active: number;
  recover: number;
  /** Speed of the leap or charge while the blow is out. */
  rush?: number;
  push?: number;
  gives?: "bleed" | "poison" | "infect" | "shock" | "chill";
  /** Shoots instead of touching. */
  shot?: number;
  pause: number;
}
export interface Creature {
  name: string;
  /** One line for the journal, once met. */
  note: string;
  temper: Temper;
  health: number;
  walk: number;
  run: number;
  /** Turning speed, in radians per second. */
  turn: number;
  radius: number;
  height: number;
  /** Metres. */
  sight: number;
  hearing: number;
  smell: number;
  awake: "day" | "night" | "both";
  group: [number, number];
  /** How many groups live in the region. */
  groups: number;
  region: 0 | 1 | 2 | 3 | 4 | 5;
  /** Prefers: height above water, trees, ruins. */
  home: "meadow" | "wood" | "ruin" | "shore" | "bog" | "water";
  prey?: Species[];
  fears: boolean;
  machine?: boolean;
  /** What wins it over, how many times, and what it does once won. */
  tame?: { eats: ItemId[]; times: number; rides?: number; gives?: [ItemId, number, number]; carries?: boolean; guards?: boolean };
  flies?: number;
  swims?: boolean;
  /** Hunts whoever is in the water, and only there. */
  lurks?: boolean;
  /** Walks on the bottom as if nothing were above it. */
  wades?: boolean;
  weak: Partial<Record<Harm, number>>;
  moves: Move[];
  drops: [ItemId, number, number][];
  /** Days before a loss is made good. */
  returns: number;
}
const move = (from: number, reach: number, arc: number, damage: number, harm: Harm, windup: number, active: number, recover: number, pause: number, more: Partial<Move> = {}): Move => ({ from, reach, arc, damage, harm, windup, active, recover, pause, ...more });
export const CREATURES: Record<Species, Creature> = {
  ramelin: { name: "Ramelin", note: "Sa ramure s’éteint quand il a peur.", temper: "shy", health: 26, walk: 1.3, run: 8.2, turn: 4, radius: 0.5, height: 1.7, sight: 22, hearing: 14, smell: 8, awake: "both", group: [3, 6], groups: 6, region: 0, home: "meadow", fears: true, weak: { pierce: 1.4 }, moves: [], drops: [["meat", 1, 3], ["hide", 2, 3], ["glow", 0, 1]], returns: 2, tame: { eats: ["berry", "bulb"], times: 3, gives: ["glow", 1, 3] } },
  ferlou: { name: "Ferlou", note: "Chasse la nuit, en meute. Craint le feu.", temper: "hunter", health: 46, walk: 1.6, run: 7.4, turn: 5, radius: 0.5, height: 1.1, sight: 26, hearing: 20, smell: 24, awake: "night", group: [2, 4], groups: 4, region: 0, home: "wood", prey: ["ramelin", "boutoir"], fears: true, weak: { blunt: 1.35, slash: 0.75 }, moves: [move(2.3, 1.7, 0.8, 13, "slash", 0.38, 0.16, 0.5, 0.7, { rush: 5 }), move(5.6, 1.7, 0.7, 19, "pierce", 0.55, 0.42, 0.75, 2.6, { rush: 11, push: 3, gives: "bleed" })], drops: [["hide", 1, 3], ["meat", 0, 2], ["scrap", 0, 2]], returns: 2, tame: { eats: ["meat", "steak"], times: 4, guards: true } },
  boutoir: { name: "Boutoir", note: "Une colline qui n’aime pas être dérangée.", temper: "territorial", health: 82, walk: 1, run: 7.6, turn: 2.6, radius: 0.75, height: 1.3, sight: 14, hearing: 12, smell: 16, awake: "day", group: [1, 2], groups: 6, region: 0, home: "wood", fears: false, weak: { pierce: 1.25, blunt: 0.8 }, moves: [move(2.2, 1.9, 0.9, 16, "blunt", 0.45, 0.16, 0.6, 1, { push: 5 }), move(12, 1.6, 0.7, 30, "blunt", 0.9, 1.25, 1.1, 3.2, { rush: 10.5, push: 9 })], drops: [["meat", 2, 4], ["hide", 2, 4]], returns: 2, tame: { eats: ["cap", "bulb"], times: 4, rides: 9.5, guards: true } },
  carabe: { name: "Carabe-citerne", note: "Boit les flaques d’huile. Paisible, blindé.", temper: "calm", health: 95, walk: 0.8, run: 2.6, turn: 1.8, radius: 0.85, height: 1.2, sight: 10, hearing: 8, smell: 6, awake: "both", group: [1, 3], groups: 5, region: 0, home: "ruin", fears: true, weak: { blunt: 1.5, pierce: 0.6, slash: 0.6 }, moves: [move(2.4, 2.1, 1, 20, "pierce", 0.6, 0.18, 0.8, 1.4, { push: 6 })], drops: [["chitin", 2, 4], ["resin", 1, 4]], returns: 3, tame: { eats: ["cap", "resin"], times: 3, gives: ["chitin", 1, 2.5], carries: true } },
  rivet: { name: "Rivet", note: "Oiseau ou boulon ? La nuée hésite aussi.", temper: "shy", health: 6, walk: 0.9, run: 9, turn: 5, radius: 0.18, height: 0.35, sight: 16, hearing: 14, smell: 0, awake: "day", group: [7, 12], groups: 4, region: 0, home: "meadow", fears: true, machine: true, flies: 9, weak: {}, moves: [], drops: [["scrap", 0, 1]], returns: 1 },
  lucarne: { name: "Lucarne", note: "Un œil. S’il rougit, d’autres arrivent.", temper: "guard", health: 34, walk: 2.2, run: 5.4, turn: 3, radius: 0.4, height: 0.7, sight: 22, hearing: 6, smell: 0, awake: "both", group: [1, 1], groups: 5, region: 0, home: "ruin", fears: false, machine: true, flies: 2.6, weak: { pierce: 1.3, shock: 1.8 }, moves: [move(12, 12, 0.3, 11, "shock", 0.7, 0.1, 0.6, 2.2, { shot: 17, gives: "shock" })], drops: [["wire", 1, 2], ["scrap", 1, 2]], returns: 2 },
  semeur: { name: "Semeur", note: "Il jardine encore, pour personne.", temper: "territorial", health: 130, walk: 0.9, run: 3.3, turn: 1.7, radius: 0.8, height: 2.6, sight: 13, hearing: 6, smell: 0, awake: "both", group: [1, 2], groups: 2, region: 0, home: "ruin", fears: false, machine: true, weak: { shock: 1.8, blunt: 1.25, slash: 0.6 }, moves: [move(3.2, 3.1, 1.3, 24, "slash", 0.75, 0.3, 0.9, 1.3, { push: 6 }), move(4.2, 3.6, 0.6, 32, "blunt", 1, 0.18, 1.2, 3, { push: 8 })], drops: [["scrap", 3, 6], ["wire", 2, 4], ["bulb", 1, 3]], returns: 3 },
  argentule: { name: "Argentule", note: "Remonte le courant vers la chute.", temper: "shy", health: 4, walk: 0.8, run: 4.6, turn: 5, radius: 0.2, height: 0.3, sight: 5, hearing: 5, smell: 0, awake: "both", group: [3, 5], groups: 5, region: 0, home: "water", fears: true, swims: true, weak: {}, moves: [], drops: [["fish", 1, 1]], returns: 1 },
  gobeur: { name: "Gobeur", note: "Ce que vous prenez pour une pierre.", temper: "hunter", health: 88, walk: 1, run: 5.2, turn: 3.4, radius: 0.8, height: 1.1, sight: 12, hearing: 18, smell: 6, awake: "both", group: [1, 2], groups: 7, region: 1, home: "bog", fears: true, weak: { slash: 1.3, blunt: 0.7 }, moves: [move(2.4, 2.1, 0.8, 22, "blunt", 0.45, 0.16, 0.6, 1, { push: 4, gives: "infect" }), move(7.5, 7, 0.22, 15, "blunt", 0.65, 0.18, 0.8, 3, { push: -9, gives: "poison" })], drops: [["bile", 1, 2], ["meat", 1, 2], ["hide", 0, 2]], returns: 2 },
  rouillard: { name: "Rouillard", note: "Porte sa tôle comme une coquille.", temper: "territorial", health: 120, walk: 1.1, run: 4.4, turn: 2.8, radius: 0.85, height: 1.1, sight: 13, hearing: 9, smell: 0, awake: "both", group: [1, 3], groups: 6, region: 1, home: "ruin", fears: false, machine: true, weak: { blunt: 1.4, shock: 1.7, slash: 0.55 }, moves: [move(2.6, 2.3, 0.8, 26, "slash", 0.5, 0.18, 0.7, 1.1, { push: 4, gives: "bleed" })], drops: [["verdigris", 1, 3], ["scrap", 2, 4]], returns: 2 },
  voile: { name: "Voile", note: "La brume a des dents.", temper: "hunter", health: 74, walk: 1.5, run: 6.8, turn: 4, radius: 0.5, height: 2, sight: 24, hearing: 22, smell: 10, awake: "night", group: [1, 2], groups: 4, region: 1, home: "bog", prey: ["gobeur"], fears: true, weak: { shock: 1.6, blunt: 0.8 }, moves: [move(2.8, 2.4, 1, 27, "slash", 0.42, 0.18, 0.6, 1.2, { rush: 6, push: 3, gives: "bleed" })], drops: [["crystal", 1, 2], ["fiber", 2, 5]], returns: 3 },
  avaloir: { name: "Avaloir", note: "Une fleur patiente.", temper: "rooted", health: 60, walk: 0, run: 0, turn: 2.4, radius: 0.6, height: 1.8, sight: 5, hearing: 6, smell: 0, awake: "both", group: [1, 3], groups: 8, region: 1, home: "bog", fears: false, weak: { slash: 1.6, blunt: 0.6 }, moves: [move(3.4, 3.2, 0.6, 25, "pierce", 0.5, 0.16, 0.9, 1.5, { gives: "poison" })], drops: [["bile", 1, 2], ["fiber", 2, 4]], returns: 2 },
  // --- New kinds are always added at the end: herds of older worlds are found by their rank.
  braisier: { name: "Braisier", note: "Il dort dans les cendres. Il en a gardé le caractère.", temper: "territorial", health: 170, walk: 1.2, run: 7.8, turn: 3.6, radius: 0.7, height: 1.5, sight: 17, hearing: 14, smell: 18, awake: "both", group: [2, 3], groups: 6, region: 2, home: "wood", fears: false, weak: { pierce: 1.25, blunt: 0.85 }, moves: [move(2.6, 2.1, 0.9, 30, "slash", 0.4, 0.16, 0.55, 0.9, { rush: 5, push: 4 }), move(10, 1.8, 0.7, 36, "blunt", 0.7, 0.6, 0.8, 2, { rush: 11.5, push: 8 })], drops: [["scale", 2, 4], ["meat", 2, 3], ["cinder", 0, 2]], returns: 2.5, tame: { eats: ["pepper", "coal"], times: 4, rides: 11, guards: true } },
  escarbille: { name: "Escarbille", note: "Une étincelle qui a appris à se poser.", temper: "shy", health: 8, walk: 0.9, run: 8, turn: 5, radius: 0.18, height: 0.35, sight: 14, hearing: 10, smell: 0, awake: "both", group: [8, 13], groups: 5, region: 2, home: "meadow", fears: false, flies: 7, weak: {}, moves: [], drops: [["cinder", 0, 1]], returns: 1 },
  convoyeur: { name: "Convoyeur", note: "Il porte. Il n’a jamais su quoi.", temper: "calm", health: 240, walk: 1.1, run: 4.6, turn: 1.6, radius: 1.05, height: 1.9, sight: 11, hearing: 8, smell: 0, awake: "both", group: [1, 2], groups: 5, region: 2, home: "ruin", fears: false, machine: true, weak: { shock: 1.6, blunt: 1.2, slash: 0.55 }, moves: [move(2.8, 2.5, 1.2, 34, "blunt", 0.7, 0.2, 0.9, 1.6, { push: 9 })], drops: [["slag", 2, 4], ["wire", 2, 4], ["gear", 1, 2]], returns: 3, tame: { eats: ["cinder", "coal"], times: 3, rides: 8.5, carries: true } },
  vigie: { name: "Vigie", note: "Elle compte encore les ouvriers. Il en manque.", temper: "guard", health: 90, walk: 2, run: 5, turn: 2.6, radius: 0.5, height: 0.9, sight: 25, hearing: 8, smell: 0, awake: "both", group: [1, 1], groups: 6, region: 2, home: "ruin", fears: false, machine: true, flies: 3, weak: { pierce: 1.25, shock: 1.8 }, moves: [move(16, 16, 0.3, 24, "shock", 0.8, 0.1, 0.5, 2, { shot: 21, gives: "shock" })], drops: [["gear", 1, 2], ["wire", 2, 3], ["crystal", 0, 1]], returns: 2 },
  fondeur: { name: "Fondeur", note: "Il cherche quelque chose à mettre dans le moule.", temper: "territorial", health: 380, walk: 1, run: 4.2, turn: 1.7, radius: 0.95, height: 2.9, sight: 15, hearing: 9, smell: 0, awake: "both", group: [1, 1], groups: 5, region: 2, home: "ruin", fears: false, machine: true, weak: { shock: 1.5, blunt: 1.2, slash: 0.6, pierce: 0.85 }, moves: [move(3.6, 3.3, 1.2, 44, "blunt", 0.8, 0.24, 0.9, 1.2, { push: 8 }), move(4.2, 3.7, 0.5, 58, "blunt", 1.15, 0.2, 1.2, 1.8, { push: 10 }), move(15, 14, 0.3, 26, "blunt", 0.9, 0.1, 0.8, 3, { shot: 15 })], drops: [["slag", 4, 7], ["gear", 2, 4], ["cinder", 1, 3]], returns: 3.5 },
  lanterne: { name: "Lanterne", note: "Elle éclaire pour qu’on la suive. On ne sait pas où.", temper: "shy", health: 70, walk: 1.2, run: 8.4, turn: 4, radius: 0.5, height: 1.8, sight: 18, hearing: 24, smell: 6, awake: "both", group: [2, 4], groups: 5, region: 3, home: "meadow", fears: false, weak: { pierce: 1.3 }, moves: [], drops: [["meat", 1, 3], ["glow", 1, 2], ["silk", 0, 2]], returns: 2, tame: { eats: ["bloom", "bulb"], times: 3, rides: 10.5, gives: ["glow", 1, 1.6] } },
  fileuse: { name: "Fileuse", note: "Le fil va toujours d’elle à vous.", temper: "hunter", health: 210, walk: 1.4, run: 6.6, turn: 4.4, radius: 0.85, height: 1.2, sight: 11, hearing: 30, smell: 0, awake: "both", group: [1, 2], groups: 6, region: 3, home: "wood", prey: ["lanterne"], fears: true, weak: { slash: 1.25, blunt: 1.1 }, moves: [move(2.8, 2.4, 0.8, 38, "pierce", 0.42, 0.16, 0.6, 1, { rush: 5, gives: "poison" }), move(9, 8, 0.25, 18, "pierce", 0.6, 0.1, 0.7, 3, { shot: 18, gives: "poison" })], drops: [["silk", 3, 5], ["chitin", 2, 4], ["bile", 0, 2]], returns: 2.5 },
  chuchoteur: { name: "Chuchoteur", note: "Il répète la dernière phrase qu’il a entendue. Avec votre voix.", temper: "hunter", health: 180, walk: 1.3, run: 7.2, turn: 4, radius: 0.5, height: 2.2, sight: 9, hearing: 34, smell: 0, awake: "both", group: [1, 1], groups: 5, region: 3, home: "bog", fears: true, weak: { shock: 1.4, blunt: 0.8 }, moves: [move(3, 2.6, 1, 42, "slash", 0.5, 0.18, 0.7, 1.4, { rush: 6, push: 3, gives: "bleed" })], drops: [["spore", 1, 3], ["pearl", 0, 1]], returns: 3 },
  ombelle: { name: "Ombelle", note: "Elle monte, elle descend. Personne ne lui a dit qu’il n’y avait pas de mer.", temper: "shy", health: 14, walk: 0.5, run: 3, turn: 2, radius: 0.35, height: 0.8, sight: 9, hearing: 8, smell: 0, awake: "both", group: [5, 9], groups: 6, region: 3, home: "meadow", fears: false, flies: 5, weak: {}, moves: [], drops: [["bloom", 0, 2]], returns: 1 },
  aveugle: { name: "Aveugle", note: "Il n’a pas perdu ses yeux. Il les a rendus.", temper: "shy", health: 10, walk: 0.7, run: 4.4, turn: 5, radius: 0.24, height: 0.35, sight: 3, hearing: 9, smell: 0, awake: "both", group: [3, 6], groups: 3, region: 3, home: "water", fears: false, swims: true, weak: {}, moves: [], drops: [["fish", 1, 2]], returns: 1 },
  raie: { name: "Raie-voile", note: "Elle ne nage pas. Elle ne vole pas. Personne n’a osé lui demander.", temper: "shy", health: 90, walk: 2.6, run: 9.6, turn: 2.2, radius: 0.8, height: 0.6, sight: 13, hearing: 8, smell: 0, awake: "both", group: [2, 3], groups: 5, region: 4, home: "water", fears: false, flies: 1.5, weak: { pierce: 1.4 }, moves: [], drops: [["veil", 1, 3], ["meat", 1, 2]], returns: 2, tame: { eats: ["mussel", "fish"], times: 3, rides: 13 } },
  bernard: { name: "Bernard-caisse", note: "Il a gardé l’étiquette : FRAGILE.", temper: "calm", health: 280, walk: 0.8, run: 3.2, turn: 1.8, radius: 1, height: 1.5, sight: 10, hearing: 8, smell: 6, awake: "both", group: [1, 2], groups: 7, region: 4, home: "shore", fears: true, weak: { blunt: 1.5, pierce: 0.6, slash: 0.6 }, moves: [move(2.6, 2.3, 1, 38, "pierce", 0.6, 0.18, 0.8, 1.3, { push: 6 })], drops: [["chitin", 2, 4], ["nacre", 1, 2], ["scrap", 2, 5]], returns: 2 },
  murene: { name: "Murène de gaine", note: "Elle habitait les câbles. Elle en a gardé le courant.", temper: "hunter", health: 210, walk: 1.6, run: 8.2, turn: 3.4, radius: 0.5, height: 0.6, sight: 15, hearing: 26, smell: 0, awake: "both", group: [1, 1], groups: 6, region: 4, home: "water", fears: false, swims: true, lurks: true, weak: { pierce: 1.3 }, moves: [move(3, 2.4, 0.8, 34, "shock", 0.4, 0.18, 0.6, 1.8, { rush: 8, push: 2, gives: "shock" })], drops: [["oil", 1, 3], ["meat", 1, 2]], returns: 2 },
  virgule: { name: "Virgule", note: "Elles écrivent quelque chose. Elles vont trop vite.", temper: "shy", health: 5, walk: 1.1, run: 5.4, turn: 5, radius: 0.2, height: 0.3, sight: 4, hearing: 6, smell: 0, awake: "both", group: [7, 11], groups: 6, region: 4, home: "water", fears: false, swims: true, weak: {}, moves: [], drops: [["fish", 1, 1]], returns: 1 },
  corne: { name: "Corne", note: "Elle sonne pour prévenir. Elle ne sait plus de quoi.", temper: "guard", health: 130, walk: 1.8, run: 4.8, turn: 2.4, radius: 0.55, height: 1, sight: 26, hearing: 8, smell: 0, awake: "both", group: [1, 1], groups: 5, region: 4, home: "ruin", fears: false, machine: true, flies: 2.8, weak: { pierce: 1.25, shock: 1.8 }, moves: [move(17, 17, 0.3, 31, "shock", 0.9, 0.1, 0.5, 2.2, { shot: 22, gives: "shock" })], drops: [["gear", 1, 2], ["wire", 1, 3], ["crystal", 0, 1]], returns: 2 },
  scaphandre: { name: "Scaphandrier", note: "Il n’y a personne dedans. Il respire quand même.", temper: "hunter", health: 260, walk: 1, run: 4.6, turn: 2.2, radius: 0.6, height: 2.1, sight: 11, hearing: 30, smell: 0, awake: "both", group: [1, 2], groups: 5, region: 4, home: "water", fears: false, machine: true, wades: true, weak: { blunt: 1.3, shock: 1.5, slash: 0.6 }, moves: [move(3, 2.6, 1, 46, "blunt", 0.65, 0.2, 0.8, 1.4, { push: 9 }), move(6, 1.9, 0.6, 38, "blunt", 0.7, 0.35, 0.9, 1.8, { rush: 9, push: 7 })], drops: [["alloy", 1, 2], ["nacre", 1, 2], ["kelp", 1, 3]], returns: 2.5 },
  grandlaine: { name: "Grand-laine", note: "Il fait chaud à deux pas de lui. Il le sait.", temper: "calm", health: 340, walk: 1.1, run: 7.2, turn: 2, radius: 1.05, height: 2.4, sight: 15, hearing: 14, smell: 14, awake: "both", group: [3, 5], groups: 5, region: 5, home: "meadow", fears: false, weak: { pierce: 1.2, blunt: 0.7 }, moves: [move(3, 2.6, 0.9, 42, "blunt", 0.6, 0.2, 0.9, 1.4, { push: 10 })], drops: [["wool", 5, 8], ["meat", 3, 5], ["hide", 2, 4]], returns: 2.5, tame: { eats: ["snowberry"], times: 4, rides: 8.8, carries: true, gives: ["wool", 5, 1] } },
  blanchard: { name: "Blanchard", note: "On compte trois paires d’yeux. Il y a toujours une quatrième.", temper: "hunter", health: 170, walk: 1.7, run: 8.4, turn: 5, radius: 0.55, height: 1.25, sight: 24, hearing: 22, smell: 30, awake: "both", group: [3, 4], groups: 5, region: 5, home: "wood", fears: true, weak: { blunt: 1.25, slash: 0.85 }, moves: [move(2.5, 1.9, 0.8, 34, "slash", 0.36, 0.16, 0.45, 0.8, { rush: 6 }), move(6.5, 1.8, 0.6, 42, "pierce", 0.55, 0.36, 0.7, 1.6, { rush: 13, push: 4, gives: "bleed" })], drops: [["hide", 2, 3], ["wool", 1, 2], ["meat", 1, 2]], returns: 2 },
  fendeur: { name: "Fendeur", note: "Sous la glace, il suit les pas. Les vôtres, en général.", temper: "hunter", health: 320, walk: 2, run: 7.4, turn: 3, radius: 0.8, height: 0.9, sight: 4, hearing: 34, smell: 0, awake: "both", group: [1, 1], groups: 3, region: 5, home: "water", fears: false, swims: true, lurks: true, weak: { pierce: 1.3 }, moves: [move(3, 2.6, 1, 40, "pierce", 0.4, 0.2, 0.7, 2, { rush: 6, push: 5 })], drops: [["oil", 1, 2], ["cryogen", 1, 2], ["meat", 2, 4]], returns: 2.5 },
  frigoriste: { name: "Frigoriste", note: "Il vérifie que tout est froid. Vous n’êtes pas froids.", temper: "territorial", health: 440, walk: 1, run: 4, turn: 1.9, radius: 0.85, height: 2.7, sight: 15, hearing: 9, smell: 0, awake: "both", group: [1, 1], groups: 6, region: 5, home: "ruin", fears: false, machine: true, weak: { shock: 1.5, blunt: 1.25, slash: 0.65 }, moves: [move(3.4, 3.1, 1.1, 48, "blunt", 0.75, 0.22, 0.9, 1.4, { push: 9 }), move(8, 7, 0.45, 20, "pierce", 0.8, 0.5, 0.7, 2.4, { gives: "chill" })], drops: [["cryogen", 1, 2], ["circuit", 1, 2], ["gear", 0, 2]], returns: 2.5 },
  flocon: { name: "Flocon", note: "Il en tombe toujours un de trop. Celui-là repart.", temper: "shy", health: 8, walk: 0.9, run: 9, turn: 5, radius: 0.18, height: 0.35, sight: 14, hearing: 12, smell: 0, awake: "both", group: [8, 13], groups: 5, region: 5, home: "meadow", fears: false, flies: 7, weak: {}, moves: [], drops: [["ice", 0, 1]], returns: 1 },
};
export const SPECIES = Object.keys(CREATURES) as Species[];
