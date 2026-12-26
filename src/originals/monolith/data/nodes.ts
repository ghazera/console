// What grows or lies about, and what it gives.
import type { ItemId } from "./items";

export type NodeKind = "oak" | "filin" | "pine" | "elder" | "bush" | "rock" | "boulder" | "heap" | "crystal" | "stick" | "pebble" | "cap" | "flax" | "bulb" | "deadwood" | "mangrove" | "crust" | "peat" | "reed" | "lume" | "slagheap" | "wreckage" | "charwood" | "vein" | "cinderbush" | "gill" | "glowcap" | "silkweb" | "blackrock" | "palefern" | "kelp" | "coral" | "mussel" | "driftwood" | "palm" | "frostpine" | "iceblock" | "cryo" | "cabinet" | "snowberry";
export interface NodeDef {
  name: string;
  /** "hand" is picked up in one go. */
  tool: "chop" | "mine" | "hand";
  tier: number;
  health: number;
  drops: [ItemId, number, number][];
  /** Trunk or rock, for bodies to bump into. */
  radius: number;
  tall: number;
  /** Days before it is back; 0 never. */
  back: number;
  tree?: boolean;
}
const n = (name: string, tool: NodeDef["tool"], tier: number, health: number, radius: number, tall: number, back: number, drops: NodeDef["drops"], tree = false): NodeDef => ({ name, tool, tier, health, radius, tall, back, drops, tree });
export const NODES: Record<NodeKind, NodeDef> = {
  oak: n("Chêne-dalle", "chop", 1, 70, 0.42, 11, 5, [["wood", 9, 13], ["resin", 0, 2]], true),
  filin: n("Filin", "chop", 1, 42, 0.2, 9, 4, [["wood", 5, 8], ["fiber", 1, 3]], true),
  pine: n("Aiguille", "chop", 1, 60, 0.34, 15, 5, [["wood", 8, 12], ["resin", 1, 3]], true),
  elder: n("Ancien", "chop", 2, 320, 1.25, 26, 0, [["wood", 34, 44], ["resin", 6, 9]], true),
  bush: n("Buisson à baies", "hand", 0, 1, 0, 1, 1.5, [["berry", 2, 4]]),
  rock: n("Roche", "mine", 1, 40, 0.75, 1, 6, [["stone", 6, 10]]),
  boulder: n("Bloc", "mine", 1, 120, 1.7, 2.6, 0, [["stone", 18, 26]]),
  heap: n("Amas de ferraille", "mine", 1, 60, 0.95, 1.2, 4, [["scrap", 5, 8], ["wire", 0, 2]]),
  crystal: n("Cristal", "mine", 2, 60, 0.5, 1.5, 6, [["crystal", 2, 4]]),
  stick: n("Branche", "hand", 0, 1, 0, 0.2, 1, [["wood", 1, 2]]),
  pebble: n("Cailloux", "hand", 0, 1, 0, 0.2, 1, [["stone", 1, 3]]),
  cap: n("Bolet", "hand", 0, 1, 0, 0.4, 1.5, [["cap", 1, 2]]),
  flax: n("Lin sauvage", "hand", 0, 1, 0, 0.9, 1.2, [["fiber", 2, 4]]),
  bulb: n("Rave-lune", "hand", 0, 1, 0, 0.5, 2, [["bulb", 1, 2]]),
  deadwood: n("Arbre mort", "chop", 1, 50, 0.32, 8, 5, [["wood", 6, 9]], true),
  mangrove: n("Palétuvier", "chop", 2, 90, 0.5, 9, 5, [["wood", 10, 14], ["fiber", 2, 4]], true),
  crust: n("Croûte de vert-de-gris", "mine", 2, 80, 0.95, 1.3, 4, [["verdigris", 3, 5], ["scrap", 1, 3]]),
  peat: n("Butte de tourbe", "mine", 1, 40, 0.8, 0.7, 4, [["peat", 3, 5]]),
  reed: n("Roseaux", "hand", 0, 1, 0, 1.6, 1.2, [["fiber", 2, 5]]),
  lume: n("Lumignon", "hand", 0, 1, 0, 0.6, 1.5, [["cap", 1, 3]]),
  slagheap: n("Croûte de laitier", "mine", 2, 110, 1, 1.4, 4, [["slag", 4, 7], ["coal", 1, 3]]),
  wreckage: n("Carcasse", "mine", 1, 80, 1.05, 1.5, 4, [["scrap", 6, 10], ["wire", 1, 3], ["gear", 0, 2]]),
  charwood: n("Mât brûlé", "chop", 1, 70, 0.3, 8, 5, [["wood", 6, 9], ["coal", 2, 4]], true),
  vein: n("Veine de braise", "mine", 3, 120, 0.7, 1.6, 5, [["cinder", 3, 5], ["crystal", 0, 1]]),
  cinderbush: n("Braisette", "hand", 0, 1, 0, 0.7, 1.5, [["pepper", 1, 3]]),
  gill: n("Grand lamelleux", "chop", 2, 130, 0.6, 9, 5, [["wood", 8, 12], ["bloom", 1, 3], ["spore", 0, 2]], true),
  glowcap: n("Chair luisante", "hand", 0, 1, 0, 0.6, 1.5, [["bloom", 1, 3]]),
  silkweb: n("Voile de fil", "hand", 0, 1, 0, 1.8, 2, [["silk", 2, 4]]),
  blackrock: n("Roche noire", "mine", 3, 130, 0.9, 1.7, 5, [["pearl", 1, 2], ["stone", 6, 10]]),
  palefern: n("Fougère blanche", "hand", 0, 1, 0, 0.9, 1.2, [["fiber", 3, 6]]),
  kelp: n("Varech", "hand", 0, 1, 0, 5, 1.2, [["kelp", 2, 4]]),
  coral: n("Corail-tuyau", "mine", 2, 90, 0.6, 1.4, 5, [["nacre", 1, 3], ["salt", 1, 3]]),
  mussel: n("Moules", "hand", 0, 1, 0, 0.4, 1.5, [["mussel", 2, 4]]),
  driftwood: n("Bois flotté", "chop", 1, 60, 0.4, 0.8, 2, [["wood", 6, 10], ["salt", 0, 2]]),
  palm: n("Palme-antenne", "chop", 1, 80, 0.26, 9, 5, [["wood", 7, 11], ["fiber", 2, 5]], true),
  frostpine: n("Pin de givre", "chop", 2, 120, 0.36, 13, 5, [["wood", 10, 14], ["resin", 1, 3]], true),
  iceblock: n("Bloc de glace", "mine", 1, 70, 0.85, 1.5, 3, [["ice", 4, 7]]),
  cryo: n("Fleur de froid", "mine", 3, 140, 0.6, 1.5, 5, [["cryogen", 2, 4]]),
  cabinet: n("Armoire éteinte", "mine", 2, 110, 0.62, 2.2, 6, [["circuit", 1, 3], ["wire", 2, 4], ["scrap", 2, 5]]),
  snowberry: n("Airelle de neige", "hand", 0, 1, 0, 0.6, 1.5, [["snowberry", 2, 4]]),
};
export const KINDS = Object.keys(NODES) as NodeKind[];
