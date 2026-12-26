import type { ItemId } from "./items";

export type Bench = "hand" | "bench" | "forge" | "cauldron";
export type Cost = Partial<Record<ItemId, number>>;
/** What the pair has done that opens new recipes. */
export type Unlock = "glider" | "stag" | "filter" | "mother" | "titan" | "king" | "leviathan" | "colosse";
export type Era = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export interface Recipe {
  out: ItemId;
  count: number;
  cost: Cost;
  at: Bench;
  era: Era;
  unlock?: Unlock;
}
const r = (out: ItemId, at: Bench, era: Era, cost: Cost, count = 1, unlock?: Unlock): Recipe => ({ out, count, cost, at, era, unlock });
/** Shown as soon as one of the ingredients has been held. */
export const RECIPES: Recipe[] = [
  r("axe", "hand", 1, { wood: 4, stone: 3 }), r("pick", "hand", 1, { wood: 4, stone: 4 }), r("hammer", "hand", 1, { wood: 3, stone: 2 }),
  r("club", "hand", 1, { wood: 6 }), r("torch", "hand", 1, { wood: 1, resin: 1 }), r("spear", "hand", 1, { wood: 5, stone: 3 }), r("bandage", "hand", 1, { fiber: 4 }), r("splint", "hand", 1, { wood: 2, fiber: 3 }),
  r("bow", "bench", 1, { wood: 10, fiber: 6 }), r("arrow", "bench", 1, { wood: 4, stone: 2 }, 16), r("emberarrow", "bench", 1, { wood: 4, resin: 4 }, 16), r("buckler", "bench", 1, { wood: 10, hide: 3, resin: 2 }),
  r("hidesuit", "bench", 1, { hide: 8, fiber: 6 }), r("hood", "bench", 1, { hide: 4, fiber: 3 }), r("flask", "bench", 1, { hide: 3, resin: 2 }),
  r("ironaxe", "forge", 2, { ingot: 4, wood: 4, hide: 1 }), r("ironpick", "forge", 2, { ingot: 5, wood: 4, hide: 1 }), r("sword", "forge", 2, { ingot: 7, wood: 2, hide: 2 }), r("mace", "forge", 2, { ingot: 8, wood: 4, hide: 2 }), r("pike", "forge", 2, { ingot: 6, wood: 6, hide: 2 }),
  r("recurve", "forge", 2, { ingot: 4, wood: 8, wire: 3 }), r("ironarrow", "forge", 2, { ingot: 1, wood: 4, fiber: 2 }, 16), r("targe", "forge", 2, { ingot: 7, wood: 6 }), r("ironsuit", "forge", 2, { ingot: 10, hide: 6, chitin: 2 }), r("helm", "forge", 2, { ingot: 5, hide: 2 }),
  r("glider", "bench", 2, { hide: 8, wood: 6, wire: 3 }, 1, "glider"),
  r("maul", "forge", 3, { ingot: 14, glow: 4, wood: 8 }, 1, "stag"), r("mask", "forge", 3, { ingot: 3, fiber: 8, coal: 6 }, 1, "stag"),
  r("alloypick", "forge", 3, { alloy: 6, ingot: 3, wood: 4 }, 1, "stag"), r("arcblade", "forge", 3, { alloy: 8, crystal: 4, wire: 6 }, 1, "stag"), r("sealsuit", "forge", 3, { alloy: 8, chitin: 6, bile: 6 }, 1, "filter"),
  r("soup", "cauldron", 1, { cap: 2, bulb: 2 }), r("stew", "cauldron", 2, { steak: 2, cap: 1, bulb: 1 }), r("tonic", "cauldron", 2, { cap: 2, resin: 2, berry: 2 }), r("broth", "cauldron", 3, { grilled: 1, bulb: 2, bile: 1 }),
  r("tether", "bench", 1, { hide: 2, fiber: 6 }), r("raftkit", "bench", 1, { wood: 16, resin: 6, fiber: 8 }), r("cartkit", "bench", 2, { wood: 18, ingot: 4, hide: 2 }),
  r("stinger", "forge", 4, { alloy: 8, bile: 6, chitin: 4 }, 1, "mother"), r("ashsuit", "forge", 4, { scale: 10, alloy: 4, fiber: 8 }), r("ashhood", "forge", 4, { scale: 5, hide: 3 }),
  r("blacksword", "forge", 4, { steel: 8, cinder: 2, hide: 2 }), r("blackpike", "forge", 4, { steel: 7, wood: 6, cinder: 2 }), r("nailer", "forge", 4, { steel: 6, gear: 4, wire: 4 }), r("nail", "forge", 4, { steel: 1 }, 24), r("buggykit", "forge", 4, { steel: 10, gear: 8, wire: 10, cinder: 2 }),
  r("cleaver", "forge", 5, { steel: 16, gear: 6, cinder: 6 }, 1, "titan"), r("silksuit", "bench", 5, { silk: 12, chitin: 4, pearl: 1 }), r("lamphelm", "forge", 5, { steel: 4, glow: 2, wire: 4, crystal: 1 }),
  r("roast", "cauldron", 4, { steak: 2, pepper: 2, coal: 1 }), r("velvet", "cauldron", 5, { bloom: 3, grilled: 1, spore: 1 }),
  r("boatkit", "bench", 6, { wood: 30, kelp: 10, fiber: 12, ingot: 4 }), r("bellhelm", "forge", 6, { alloy: 5, nacre: 4, kelp: 6 }), r("divesuit", "bench", 6, { veil: 5, kelp: 12, nacre: 3 }), r("harpoon", "forge", 6, { steel: 8, nacre: 4, kelp: 4 }), r("chowder", "cauldron", 6, { mussels: 2, bulb: 1, salt: 1 }),
  r("rebreather", "forge", 6, { steel: 6, nacre: 6, oil: 3, crystal: 2 }, 1, "leviathan"), r("leviafang", "forge", 6, { steel: 10, nacre: 8, oil: 4 }, 1, "leviathan"),
  r("woolsuit", "bench", 7, { wool: 14, hide: 6, silk: 4 }), r("woolhood", "bench", 7, { wool: 6, hide: 2 }), r("hotpot", "cauldron", 7, { steak: 1, snowberry: 3, pepper: 1 }),
  r("thermsuit", "forge", 7, { circuit: 8, cryogen: 4, wool: 10, steel: 6 }, 1, "colosse"), r("frostaxe", "forge", 7, { steel: 12, cryogen: 8, ice: 6 }, 1, "colosse"),
];
