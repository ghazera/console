import type { Harm, ItemId } from "./items";

export type Species = "ramelin" | "ferlou" | "boutoir" | "carabe" | "rivet" | "lucarne" | "semeur" | "argentule" | "gobeur" | "rouillard" | "voile" | "avaloir";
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
  gives?: "bleed" | "poison" | "infect" | "shock";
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
  region: 0 | 1;
  /** Prefers: height above water, trees, ruins. */
  home: "meadow" | "wood" | "ruin" | "shore" | "bog" | "water";
  prey?: Species[];
  fears: boolean;
  machine?: boolean;
  flies?: number;
  swims?: boolean;
  weak: Partial<Record<Harm, number>>;
  moves: Move[];
  drops: [ItemId, number, number][];
  /** Days before a loss is made good. */
  returns: number;
}
const move = (from: number, reach: number, arc: number, damage: number, harm: Harm, windup: number, active: number, recover: number, pause: number, more: Partial<Move> = {}): Move => ({ from, reach, arc, damage, harm, windup, active, recover, pause, ...more });
export const CREATURES: Record<Species, Creature> = {
  ramelin: { name: "Ramelin", note: "Sa ramure s’éteint quand il a peur.", temper: "shy", health: 26, walk: 1.3, run: 8.2, turn: 4, radius: 0.5, height: 1.7, sight: 22, hearing: 14, smell: 8, awake: "both", group: [3, 6], groups: 6, region: 0, home: "meadow", fears: true, weak: { pierce: 1.4 }, moves: [], drops: [["meat", 1, 3], ["hide", 2, 3], ["glow", 0, 1]], returns: 2 },
  ferlou: { name: "Ferlou", note: "Chasse la nuit, en meute. Craint le feu.", temper: "hunter", health: 46, walk: 1.6, run: 7.4, turn: 5, radius: 0.5, height: 1.1, sight: 26, hearing: 20, smell: 24, awake: "night", group: [2, 4], groups: 4, region: 0, home: "wood", prey: ["ramelin", "boutoir"], fears: true, weak: { blunt: 1.35, slash: 0.75 }, moves: [move(2.3, 1.7, 0.8, 13, "slash", 0.38, 0.16, 0.5, 0.7, { rush: 5 }), move(5.6, 1.7, 0.7, 19, "pierce", 0.55, 0.42, 0.75, 2.6, { rush: 11, push: 3, gives: "bleed" })], drops: [["hide", 1, 3], ["meat", 0, 2], ["scrap", 0, 2]], returns: 2 },
  boutoir: { name: "Boutoir", note: "Une colline qui n’aime pas être dérangée.", temper: "territorial", health: 82, walk: 1, run: 7.6, turn: 2.6, radius: 0.75, height: 1.3, sight: 14, hearing: 12, smell: 16, awake: "day", group: [1, 2], groups: 6, region: 0, home: "wood", fears: false, weak: { pierce: 1.25, blunt: 0.8 }, moves: [move(2.2, 1.9, 0.9, 16, "blunt", 0.45, 0.16, 0.6, 1, { push: 5 }), move(12, 1.6, 0.7, 30, "blunt", 0.9, 1.25, 1.1, 3.2, { rush: 10.5, push: 9 })], drops: [["meat", 2, 4], ["hide", 2, 4]], returns: 2 },
  carabe: { name: "Carabe-citerne", note: "Boit les flaques d’huile. Paisible, blindé.", temper: "calm", health: 95, walk: 0.8, run: 2.6, turn: 1.8, radius: 0.85, height: 1.2, sight: 10, hearing: 8, smell: 6, awake: "both", group: [1, 3], groups: 5, region: 0, home: "ruin", fears: true, weak: { blunt: 1.5, pierce: 0.6, slash: 0.6 }, moves: [move(2.4, 2.1, 1, 20, "pierce", 0.6, 0.18, 0.8, 1.4, { push: 6 })], drops: [["chitin", 2, 4], ["resin", 1, 4]], returns: 3 },
  rivet: { name: "Rivet", note: "Oiseau ou boulon ? La nuée hésite aussi.", temper: "shy", health: 6, walk: 0.9, run: 9, turn: 5, radius: 0.18, height: 0.35, sight: 16, hearing: 14, smell: 0, awake: "day", group: [7, 12], groups: 4, region: 0, home: "meadow", fears: true, machine: true, flies: 9, weak: {}, moves: [], drops: [["scrap", 0, 1]], returns: 1 },
  lucarne: { name: "Lucarne", note: "Un œil. S’il rougit, d’autres arrivent.", temper: "guard", health: 34, walk: 2.2, run: 5.4, turn: 3, radius: 0.4, height: 0.7, sight: 22, hearing: 6, smell: 0, awake: "both", group: [1, 1], groups: 5, region: 0, home: "ruin", fears: false, machine: true, flies: 2.6, weak: { pierce: 1.3, shock: 1.8 }, moves: [move(12, 12, 0.3, 11, "shock", 0.7, 0.1, 0.6, 2.2, { shot: 17, gives: "shock" })], drops: [["wire", 1, 2], ["scrap", 1, 2]], returns: 2 },
  semeur: { name: "Semeur", note: "Il jardine encore, pour personne.", temper: "territorial", health: 130, walk: 0.9, run: 3.3, turn: 1.7, radius: 0.8, height: 2.6, sight: 13, hearing: 6, smell: 0, awake: "both", group: [1, 2], groups: 2, region: 0, home: "ruin", fears: false, machine: true, weak: { shock: 1.8, blunt: 1.25, slash: 0.6 }, moves: [move(3.2, 3.1, 1.3, 24, "slash", 0.75, 0.3, 0.9, 1.3, { push: 6 }), move(4.2, 3.6, 0.6, 32, "blunt", 1, 0.18, 1.2, 3, { push: 8 })], drops: [["scrap", 3, 6], ["wire", 2, 4], ["bulb", 1, 3]], returns: 3 },
  argentule: { name: "Argentule", note: "Remonte le courant vers la chute.", temper: "shy", health: 4, walk: 0.8, run: 4.6, turn: 5, radius: 0.2, height: 0.3, sight: 5, hearing: 5, smell: 0, awake: "both", group: [3, 5], groups: 5, region: 0, home: "water", fears: true, swims: true, weak: {}, moves: [], drops: [["fish", 1, 1]], returns: 1 },
  gobeur: { name: "Gobeur", note: "Ce que vous prenez pour une pierre.", temper: "hunter", health: 88, walk: 1, run: 5.2, turn: 3.4, radius: 0.8, height: 1.1, sight: 12, hearing: 18, smell: 6, awake: "both", group: [1, 2], groups: 7, region: 1, home: "bog", fears: true, weak: { slash: 1.3, blunt: 0.7 }, moves: [move(2.4, 2.1, 0.8, 22, "blunt", 0.45, 0.16, 0.6, 1, { push: 4, gives: "infect" }), move(7.5, 7, 0.22, 15, "blunt", 0.65, 0.18, 0.8, 3, { push: -9, gives: "poison" })], drops: [["bile", 1, 2], ["meat", 1, 2], ["hide", 0, 2]], returns: 2 },
  rouillard: { name: "Rouillard", note: "Porte sa tôle comme une coquille.", temper: "territorial", health: 120, walk: 1.1, run: 4.4, turn: 2.8, radius: 0.85, height: 1.1, sight: 13, hearing: 9, smell: 0, awake: "both", group: [1, 3], groups: 6, region: 1, home: "ruin", fears: false, machine: true, weak: { blunt: 1.4, shock: 1.7, slash: 0.55 }, moves: [move(2.6, 2.3, 0.8, 26, "slash", 0.5, 0.18, 0.7, 1.1, { push: 4, gives: "bleed" })], drops: [["verdigris", 1, 3], ["scrap", 2, 4]], returns: 2 },
  voile: { name: "Voile", note: "La brume a des dents.", temper: "hunter", health: 74, walk: 1.5, run: 6.8, turn: 4, radius: 0.5, height: 2, sight: 24, hearing: 22, smell: 10, awake: "night", group: [1, 2], groups: 4, region: 1, home: "bog", prey: ["gobeur"], fears: true, weak: { shock: 1.6, blunt: 0.8 }, moves: [move(2.8, 2.4, 1, 27, "slash", 0.42, 0.18, 0.6, 1.2, { rush: 6, push: 3, gives: "bleed" })], drops: [["crystal", 1, 2], ["fiber", 2, 5]], returns: 3 },
  avaloir: { name: "Avaloir", note: "Une fleur patiente.", temper: "rooted", health: 60, walk: 0, run: 0, turn: 2.4, radius: 0.6, height: 1.8, sight: 5, hearing: 6, smell: 0, awake: "both", group: [1, 3], groups: 8, region: 1, home: "bog", fears: false, weak: { slash: 1.6, blunt: 0.6 }, moves: [move(3.4, 3.2, 0.6, 25, "pierce", 0.5, 0.16, 0.9, 1.5, { gives: "poison" })], drops: [["bile", 1, 2], ["fiber", 2, 4]], returns: 2 },
};
export const SPECIES = Object.keys(CREATURES) as Species[];
