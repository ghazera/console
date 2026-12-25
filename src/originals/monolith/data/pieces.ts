// The building set. Sizes are in metres, on a two metre grid; the origin of a
// piece is the centre of its foot. Snap points are where two pieces may meet.
import type { Cost } from "./recipes";

export type Matter = "wood" | "stone" | "metal";
export type Tab = "Structure" | "Pierre" | "Métal" | "Atelier" | "Maison" | "Dehors" | "Courant";
export type Role = "door" | "fire" | "bench" | "furnace" | "forge" | "cauldron" | "chest" | "bed" | "seat" | "light" | "planter" | "collector" | "beacon" | "ladder" | "trough" | "solar" | "windmill" | "wheel" | "generator" | "battery" | "pylon" | "heater" | "pump" | "turret" | "drill" | "belt" | "sensor" | "keeper";
/** A solid part: centre of its foot, size, and how much it climbs along z. */
export interface Part {
  x?: number;
  y?: number;
  z?: number;
  w: number;
  h: number;
  d: number;
  rise?: number;
}
export interface Piece {
  name: string;
  tab: Tab;
  matter: Matter;
  cost: Cost;
  parts: Part[];
  snaps: [number, number, number][];
  health: number;
  role?: Role;
  comfort?: number;
  /** Needs a bench nearby. */
  bench?: boolean;
  /** Does not hold anything up. */
  loose?: boolean;
  /** Metres of light. */
  glow?: number;
  /** Current: what it makes at best (+) or needs (−), and what it can keep. */
  watts?: number;
  stores?: number;
}
const square = (y: number, h = 1): [number, number, number][] => [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h]];
const upright = (tall: number): [number, number, number][] => [[-1, 0, 0], [1, 0, 0], [-1, tall, 0], [1, tall, 0]];
const T = 0.16;
const frame = (tall = 2): Part[] => [{ x: -0.86, w: 0.28, h: tall, d: T }, { x: 0.86, w: 0.28, h: tall, d: T }, { y: tall - 0.18, w: 2, h: 0.18, d: T }];
const lone: [number, number, number][] = [];
export const PIECES = {
  floor: { name: "Plancher", tab: "Structure", matter: "wood", cost: { wood: 2 }, parts: [{ y: -0.14, w: 2, h: 0.14, d: 2 }], snaps: square(0), health: 200 },
  wall: { name: "Mur", tab: "Structure", matter: "wood", cost: { wood: 2 }, parts: [{ w: 2, h: 2, d: T }], snaps: upright(2), health: 200 },
  low: { name: "Demi-mur", tab: "Structure", matter: "wood", cost: { wood: 1 }, parts: [{ w: 2, h: 1, d: T }], snaps: upright(1), health: 150 },
  window: { name: "Fenêtre", tab: "Structure", matter: "wood", cost: { wood: 2 }, parts: [{ w: 2, h: 0.8, d: T }, { y: 1.6, w: 2, h: 0.4, d: T }, { x: -0.8, y: 0.8, w: 0.4, h: 0.8, d: T }, { x: 0.8, y: 0.8, w: 0.4, h: 0.8, d: T }], snaps: upright(2), health: 160 },
  door: { name: "Porte", tab: "Structure", matter: "wood", cost: { wood: 4 }, parts: frame(2.2), snaps: [[-1, 0, 0], [1, 0, 0], [-1, 2, 0], [1, 2, 0]], health: 200, role: "door" },
  pole: { name: "Poteau", tab: "Structure", matter: "wood", cost: { wood: 1 }, parts: [{ w: 0.22, h: 2, d: 0.22 }], snaps: [[0, 0, 0], [0, 2, 0]], health: 200 },
  beam: { name: "Poutre", tab: "Structure", matter: "wood", cost: { wood: 1 }, parts: [{ w: 2, h: 0.22, d: 0.22 }], snaps: [[-1, 0, 0], [1, 0, 0]], health: 200 },
  stairs: { name: "Escalier", tab: "Structure", matter: "wood", cost: { wood: 3 }, parts: [{ y: -0.1, w: 2, h: 0.16, d: 2, rise: 2 }], snaps: [[-1, 0, -1], [1, 0, -1], [-1, 2, 1], [1, 2, 1]], health: 200 },
  ladder: { name: "Échelle", tab: "Structure", matter: "wood", cost: { wood: 2 }, parts: [{ w: 0.7, h: 3, d: 0.12 }], snaps: [[0, 0, 0], [0, 3, 0]], health: 120, role: "ladder" },
  roof: { name: "Toit", tab: "Structure", matter: "wood", cost: { wood: 2 }, parts: [{ y: -0.06, w: 2.06, h: 0.14, d: 2.06, rise: 2 }], snaps: [[-1, 0, -1], [1, 0, -1], [-1, 2, 1], [1, 2, 1]], health: 160 },
  gable: { name: "Pignon", tab: "Structure", matter: "wood", cost: { wood: 1 }, parts: [{ x: 0.5, w: 1, h: 1, d: T }, { x: 0.75, y: 1, w: 0.5, h: 0.6, d: T }], snaps: [[-1, 0, 0], [1, 0, 0], [1, 2, 0]], health: 150 },
  rail: { name: "Garde-corps", tab: "Structure", matter: "wood", cost: { wood: 1 }, parts: [{ w: 2, h: 1, d: 0.1 }], snaps: [[-1, 0, 0], [1, 0, 0]], health: 100 },

  slab: { name: "Fondation", tab: "Pierre", matter: "stone", cost: { stone: 5 }, parts: [{ y: -1, w: 2, h: 1, d: 2 }], snaps: [...square(0), ...square(-1)], health: 900 },
  stonewall: { name: "Mur de pierre", tab: "Pierre", matter: "stone", cost: { stone: 5 }, parts: [{ w: 2, h: 2, d: 0.44 }], snaps: upright(2), health: 900, bench: true },
  pillar: { name: "Pilier", tab: "Pierre", matter: "stone", cost: { stone: 4 }, parts: [{ w: 0.6, h: 2, d: 0.6 }], snaps: [[0, 0, 0], [0, 2, 0]], health: 900, bench: true },
  stonestairs: { name: "Marches", tab: "Pierre", matter: "stone", cost: { stone: 5 }, parts: [{ y: -0.5, w: 2, h: 0.5, d: 2, rise: 1 }], snaps: [[-1, 0, -1], [1, 0, -1], [-1, 1, 1], [1, 1, 1]], health: 900, bench: true },
  arch: { name: "Arche", tab: "Pierre", matter: "stone", cost: { stone: 6 }, parts: [{ x: -0.86, w: 0.28, h: 2.4, d: 0.5 }, { x: 0.86, w: 0.28, h: 2.4, d: 0.5 }, { y: 2.2, w: 2, h: 0.4, d: 0.5 }], snaps: [[-1, 0, 0], [1, 0, 0], [-1, 2, 0], [1, 2, 0]], health: 900, bench: true },

  grate: { name: "Caillebotis", tab: "Métal", matter: "metal", cost: { ingot: 1 }, parts: [{ y: -0.1, w: 2, h: 0.1, d: 2 }], snaps: square(0), health: 600, bench: true },
  plate: { name: "Tôle", tab: "Métal", matter: "metal", cost: { ingot: 1, scrap: 1 }, parts: [{ w: 2, h: 2, d: 0.1 }], snaps: upright(2), health: 600, bench: true },
  mast: { name: "Mât", tab: "Métal", matter: "metal", cost: { ingot: 2 }, parts: [{ w: 0.26, h: 4, d: 0.26 }], snaps: [[0, 0, 0], [0, 2, 0], [0, 4, 0]], health: 700, bench: true },
  glass: { name: "Verrière", tab: "Métal", matter: "metal", cost: { ingot: 1, resin: 2 }, parts: [{ w: 2, h: 2, d: 0.08 }], snaps: upright(2), health: 200, bench: true },
  glassroof: { name: "Toit de verre", tab: "Métal", matter: "metal", cost: { ingot: 1, resin: 2 }, parts: [{ y: -0.05, w: 2.04, h: 0.1, d: 2.04, rise: 2 }], snaps: [[-1, 0, -1], [1, 0, -1], [-1, 2, 1], [1, 2, 1]], health: 200, bench: true },

  fire: { name: "Feu de camp", tab: "Atelier", matter: "stone", cost: { wood: 2, stone: 5 }, parts: [{ w: 1, h: 0.25, d: 1 }], snaps: lone, health: 150, role: "fire", loose: true, comfort: 1, glow: 13 },
  bench: { name: "Établi", tab: "Atelier", matter: "wood", cost: { wood: 10 }, parts: [{ w: 1.8, h: 0.9, d: 0.8 }], snaps: lone, health: 200, role: "bench", loose: true },
  furnace: { name: "Four", tab: "Atelier", matter: "stone", cost: { stone: 20, resin: 5 }, parts: [{ w: 1.5, h: 2.1, d: 1.5 }], snaps: lone, health: 600, role: "furnace", loose: true, bench: true, glow: 7 },
  forge: { name: "Forge", tab: "Atelier", matter: "stone", cost: { stone: 8, wood: 6, ingot: 4 }, parts: [{ w: 1.9, h: 1, d: 1 }], snaps: lone, health: 600, role: "forge", loose: true, bench: true, glow: 5 },
  cauldron: { name: "Marmite", tab: "Atelier", matter: "metal", cost: { ingot: 4, stone: 4 }, parts: [{ w: 1, h: 1, d: 1 }], snaps: lone, health: 300, role: "cauldron", loose: true, bench: true, comfort: 1, glow: 6 },

  chest: { name: "Coffre", tab: "Maison", matter: "wood", cost: { wood: 8 }, parts: [{ w: 1.1, h: 0.75, d: 0.65 }], snaps: lone, health: 200, role: "chest", loose: true },
  bed: { name: "Lit", tab: "Maison", matter: "wood", cost: { wood: 8, fiber: 8 }, parts: [{ w: 1, h: 0.45, d: 2 }], snaps: lone, health: 150, role: "bed", loose: true, comfort: 1 },
  table: { name: "Table", tab: "Maison", matter: "wood", cost: { wood: 6 }, parts: [{ w: 1.8, h: 0.8, d: 0.95 }], snaps: lone, health: 150, loose: true, comfort: 1, bench: true },
  chair: { name: "Chaise", tab: "Maison", matter: "wood", cost: { wood: 3 }, parts: [{ w: 0.5, h: 0.48, d: 0.5 }], snaps: lone, health: 80, role: "seat", loose: true, comfort: 1, bench: true },
  rug: { name: "Tapis", tab: "Maison", matter: "wood", cost: { hide: 4 }, parts: [], snaps: lone, health: 60, loose: true, comfort: 1, bench: true },
  lantern: { name: "Lanterne de ramure", tab: "Maison", matter: "wood", cost: { wood: 2, glow: 1 }, parts: [{ w: 0.2, h: 1.7, d: 0.2 }], snaps: lone, health: 80, role: "light", loose: true, comfort: 1, bench: true, glow: 10 },

  brazier: { name: "Torche plantée", tab: "Dehors", matter: "wood", cost: { wood: 2, resin: 2 }, parts: [{ w: 0.16, h: 1.4, d: 0.16 }], snaps: lone, health: 80, role: "light", loose: true, glow: 9 },
  stakes: { name: "Palissade", tab: "Dehors", matter: "wood", cost: { wood: 4 }, parts: [{ w: 2, h: 2.4, d: 0.5 }], snaps: [[-1, 0, 0], [1, 0, 0]], health: 320 },
  planter: { name: "Bac de culture", tab: "Dehors", matter: "wood", cost: { wood: 6, stone: 2 }, parts: [{ w: 1.9, h: 0.45, d: 0.95 }], snaps: lone, health: 120, role: "planter", loose: true },
  collector: { name: "Récupérateur de pluie", tab: "Dehors", matter: "wood", cost: { wood: 6, hide: 2 }, parts: [{ w: 1.1, h: 1.1, d: 1.1 }], snaps: lone, health: 120, role: "collector", loose: true, bench: true },
  beacon: { name: "Fanal", tab: "Dehors", matter: "wood", cost: { wood: 4, glow: 1, resin: 2 }, parts: [{ w: 0.3, h: 4, d: 0.3 }], snaps: lone, health: 150, role: "beacon", loose: true, bench: true, glow: 18 },
  trough: { name: "Mangeoire", tab: "Dehors", matter: "wood", cost: { wood: 6, stone: 2 }, parts: [{ w: 1.8, h: 0.6, d: 0.7 }], snaps: lone, health: 150, role: "trough", loose: true, bench: true },
  fence: { name: "Clôture", tab: "Dehors", matter: "wood", cost: { wood: 2 }, parts: [{ w: 2, h: 1.3, d: 0.16 }], snaps: [[-1, 0, 0], [1, 0, 0]], health: 160 },

  pylon: { name: "Relais", tab: "Courant", matter: "metal", cost: { ingot: 2, wire: 2 }, parts: [{ w: 0.3, h: 4.4, d: 0.3 }], snaps: lone, health: 300, role: "pylon", loose: true, bench: true },
  solar: { name: "Panneau", tab: "Courant", matter: "metal", cost: { ingot: 3, wire: 3, crystal: 1 }, parts: [{ w: 1.9, h: 1.3, d: 1 }], snaps: lone, health: 200, role: "solar", loose: true, bench: true, watts: 4 },
  windmill: { name: "Éolienne", tab: "Courant", matter: "metal", cost: { ingot: 4, wire: 3, wood: 8 }, parts: [{ w: 0.5, h: 6, d: 0.5 }], snaps: lone, health: 260, role: "windmill", loose: true, bench: true, watts: 7 },
  wheel: { name: "Roue à eau", tab: "Courant", matter: "wood", cost: { wood: 14, ingot: 3, wire: 3 }, parts: [{ w: 1.4, h: 2.4, d: 2.4 }], snaps: lone, health: 260, role: "wheel", loose: true, bench: true, watts: 6 },
  generator: { name: "Génératrice", tab: "Courant", matter: "metal", cost: { ingot: 6, wire: 5, stone: 4 }, parts: [{ w: 1.6, h: 1.2, d: 0.9 }], snaps: lone, health: 400, role: "generator", loose: true, bench: true, watts: 9 },
  battery: { name: "Accumulateur", tab: "Courant", matter: "metal", cost: { ingot: 4, wire: 4, crystal: 1 }, parts: [{ w: 0.9, h: 1.2, d: 0.6 }], snaps: lone, health: 300, role: "battery", loose: true, bench: true, stores: 900 },
  bulblamp: { name: "Ampoule", tab: "Courant", matter: "metal", cost: { ingot: 1, wire: 1 }, parts: [{ w: 0.24, h: 2.2, d: 0.24 }], snaps: lone, health: 80, role: "light", loose: true, bench: true, comfort: 1, glow: 14, watts: -0.5 },
  heater: { name: "Radiateur", tab: "Courant", matter: "metal", cost: { ingot: 3, wire: 3 }, parts: [{ w: 1, h: 0.8, d: 0.35 }], snaps: lone, health: 200, role: "heater", loose: true, bench: true, comfort: 1, watts: -2 },
  pump: { name: "Pompe", tab: "Courant", matter: "metal", cost: { ingot: 4, wire: 2, hide: 2 }, parts: [{ w: 0.9, h: 1.3, d: 0.9 }], snaps: lone, health: 250, role: "pump", loose: true, bench: true, watts: -1.5 },
  belt: { name: "Tapis roulant", tab: "Courant", matter: "metal", cost: { ingot: 1, hide: 1 }, parts: [{ w: 0.9, h: 0.5, d: 2 }], snaps: [[0, 0, -1], [0, 0, 1]], health: 200, role: "belt", loose: true, bench: true, watts: -0.2 },
  drill: { name: "Foreuse", tab: "Courant", matter: "metal", cost: { ingot: 10, wire: 6, crystal: 2 }, parts: [{ w: 1.7, h: 2.6, d: 1.7 }], snaps: lone, health: 600, role: "drill", loose: true, bench: true, watts: -4 },
  sensor: { name: "Veilleuse", tab: "Courant", matter: "metal", cost: { ingot: 2, wire: 3, crystal: 1 }, parts: [{ w: 0.3, h: 2.6, d: 0.3 }], snaps: lone, health: 120, role: "sensor", loose: true, bench: true, watts: -0.5 },
  turret: { name: "Tourelle", tab: "Courant", matter: "metal", cost: { ingot: 8, wire: 5, gear: 2 }, parts: [{ w: 0.9, h: 1.5, d: 0.9 }], snaps: lone, health: 500, role: "turret", loose: true, bench: true, watts: -1.5 },
  keeper: { name: "Soigneur", tab: "Courant", matter: "metal", cost: { ingot: 6, wire: 6, gear: 3 }, parts: [{ w: 0.8, h: 0.9, d: 0.8 }], snaps: lone, health: 300, role: "keeper", loose: true, bench: true, watts: -2 },
} satisfies Record<string, Piece>;
export type PieceId = keyof typeof PIECES;
export const piece = (id: PieceId): Piece => PIECES[id];
export const PIECE_IDS = Object.keys(PIECES) as PieceId[];
export const TABS: Tab[] = ["Structure", "Pierre", "Métal", "Atelier", "Maison", "Dehors", "Courant"];
/** How far each material carries: full support, least support, share lost per metre up and sideways. */
export const STRENGTH: Record<Matter, { most: number; least: number; up: number; side: number }> = {
  wood: { most: 100, least: 10, up: 0.07, side: 0.17 },
  stone: { most: 220, least: 60, up: 0.05, side: 0.34 },
  metal: { most: 260, least: 14, up: 0.035, side: 0.08 },
};
