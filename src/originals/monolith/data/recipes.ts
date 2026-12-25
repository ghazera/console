import type { ItemId } from "./items";

export type Bench = "hand" | "bench" | "forge" | "cauldron";
export type Cost = Partial<Record<ItemId, number>>;
/** What the pair has done that opens new recipes. */
export type Unlock = "glider" | "stag" | "filter";
export interface Recipe {
  out: ItemId;
  count: number;
  cost: Cost;
  at: Bench;
  era: 1 | 2 | 3;
  unlock?: Unlock;
}
const r = (out: ItemId, at: Bench, era: 1 | 2 | 3, cost: Cost, count = 1, unlock?: Unlock): Recipe => ({ out, count, cost, at, era, unlock });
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
];
